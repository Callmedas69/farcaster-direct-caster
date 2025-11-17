import { DC_CONFIG, validateConfig } from "./config";
import { pickRandomFids } from "./picker";
import { sendDC, replaceTemplate, getRandomDelay } from "./sender";
import {
  getState,
  updateState,
  incrementSendCount,
  resetDailyCycle,
  acquireLock,
  releaseLock,
} from "./state";

let schedulerRunning = false;
let shutdownRequested = false;

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function startScheduler(
  allFids: number[],
  messageTemplate: string
): Promise<{ success: boolean; error?: string }> {
  try {
    // Validate environment
    validateConfig();

    // Check if already running
    if (schedulerRunning) {
      return { success: false, error: "Scheduler already running" };
    }

    // Acquire distributed lock
    const lockAcquired = await acquireLock();
    if (!lockAcquired) {
      return { success: false, error: "Another instance is running" };
    }

    schedulerRunning = true;
    shutdownRequested = false;

    console.log("[DC] Starting production scheduler...");

    // Run scheduler loop
    runSchedulerLoop(allFids, messageTemplate).catch(async (error) => {
      console.error("[DC] Scheduler crashed:", error);
      await updateState({ last_error: error.message });
      await releaseLock();
      schedulerRunning = false;
    });

    return { success: true };
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    return { success: false, error: errorMsg };
  }
}

async function runSchedulerLoop(
  allFids: number[],
  messageTemplate: string
): Promise<void> {
  while (!shutdownRequested) {
    try {
      const state = await getState();
      const now = new Date();
      const cycleStart = state.current_cycle_start
        ? new Date(state.current_cycle_start)
        : now;

      // Check if we need to reset daily cycle (24 hours passed)
      const hoursSinceCycleStart =
        (now.getTime() - cycleStart.getTime()) / (1000 * 60 * 60);

      if (hoursSinceCycleStart >= 24 || state.sends_today >= DC_CONFIG.DAILY_LIMIT) {
        console.log(
          `[DC] Daily cycle complete. Sent: ${state.sends_today}/${DC_CONFIG.DAILY_LIMIT}`
        );

        // Calculate sleep time to next 24h mark
        const msUntilNextCycle = Math.max(
          0,
          24 * 60 * 60 * 1000 - (now.getTime() - cycleStart.getTime())
        );

        if (msUntilNextCycle > 0) {
          console.log(
            `[DC] Sleeping for ${(msUntilNextCycle / 1000 / 60).toFixed(1)} minutes until next cycle...`
          );
          await sleep(msUntilNextCycle);
        }

        await resetDailyCycle();
        console.log("[DC] Starting new daily cycle");
      }

      // Get fresh state after potential reset
      const currentState = await getState();
      const remaining = DC_CONFIG.DAILY_LIMIT - currentState.sends_today;

      if (remaining <= 0) {
        console.log("[DC] Daily limit reached, waiting for next cycle...");
        await sleep(60 * 60 * 1000); // Check again in 1 hour
        continue;
      }

      // Pick FIDs for today (only if starting fresh)
      const fidsToMessage =
        currentState.sends_today === 0
          ? await pickRandomFids(allFids, DC_CONFIG.DAILY_LIMIT)
          : await pickRandomFids(allFids, remaining);

      console.log(`[DC] Selected ${fidsToMessage.length} FIDs for today`);

      // Send messages
      for (let i = 0; i < fidsToMessage.length && !shutdownRequested; i++) {
        const fid = fidsToMessage[i];
        const message = replaceTemplate(messageTemplate, fid);

        console.log(
          `[DC] Sending ${currentState.sends_today + 1}/${DC_CONFIG.DAILY_LIMIT} to FID ${fid}...`
        );

        const result = await sendDC(fid, message);

        if (result.success) {
          const newCount = await incrementSendCount();
          console.log(
            `[DC] ✓ Sent to FID ${fid} (${newCount}/${DC_CONFIG.DAILY_LIMIT})`
          );
        } else {
          console.error(`[DC] ✗ Failed to send to FID ${fid}:`, result.error);
          await updateState({ last_error: result.error });
        }

        // Check if we hit limit
        const updatedState = await getState();
        if (updatedState.sends_today >= DC_CONFIG.DAILY_LIMIT) {
          console.log("[DC] Daily limit reached!");
          break;
        }

        // Random delay before next send
        if (i < fidsToMessage.length - 1 && !shutdownRequested) {
          const delayMs = getRandomDelay();
          console.log(
            `[DC] Waiting ${(delayMs / 1000 / 60).toFixed(1)} minutes before next send...`
          );
          await sleep(delayMs);
        }
      }

      // Check state again
      const finalState = await getState();
      if (finalState.sends_today >= DC_CONFIG.DAILY_LIMIT) {
        console.log("[DC] Daily sends complete, waiting for next cycle...");
        await sleep(60 * 60 * 1000); // Check again in 1 hour
      }

    } catch (error) {
      console.error("[DC] Error in scheduler loop:", error);
      await updateState({
        last_error: error instanceof Error ? error.message : String(error),
      });
      // Wait before retrying
      await sleep(5 * 60 * 1000); // 5 minutes
    }
  }

  console.log("[DC] Scheduler stopped gracefully");
  await releaseLock();
  schedulerRunning = false;
}

export async function stopScheduler(): Promise<{ success: boolean }> {
  if (!schedulerRunning) {
    return { success: false };
  }

  console.log("[DC] Requesting graceful shutdown...");
  shutdownRequested = true;

  // Wait for scheduler to stop (max 30 seconds)
  for (let i = 0; i < 30; i++) {
    if (!schedulerRunning) {
      return { success: true };
    }
    await sleep(1000);
  }

  // Force release lock if still running
  await releaseLock();
  schedulerRunning = false;

  return { success: true };
}

export function getSchedulerStatus(): { running: boolean } {
  return { running: schedulerRunning };
}
