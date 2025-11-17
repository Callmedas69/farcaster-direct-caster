import { randomUUID } from "crypto";
import { DC_CONFIG } from "./config";
import { logSend } from "./state";
import type { SendResult } from "./types";

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function sendDC(
  fid: number,
  message: string
): Promise<SendResult> {
  // Validate message length (Warpcast API spec)
  if (message.length > DC_CONFIG.MAX_MESSAGE_LENGTH) {
    return {
      success: false,
      error: `Message exceeds ${DC_CONFIG.MAX_MESSAGE_LENGTH} character limit`,
      retries: 0,
    };
  }

  const idempotencyKey = randomUUID();
  let lastError: string = "";

  for (let attempt = 0; attempt < DC_CONFIG.MAX_RETRIES; attempt++) {
    try {
      const response = await fetch(DC_CONFIG.API_ENDPOINT, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.WARPCAST_API_KEY}`,
        },
        body: JSON.stringify({
          recipientFid: fid,
          message,
          idempotencyKey,
        }),
      });

      const responseData = await response.json();

      if (!response.ok) {
        throw new Error(
          `API error ${response.status}: ${JSON.stringify(responseData)}`
        );
      }

      // Success - log and return
      await logSend({
        fid,
        message,
        idempotency_key: idempotencyKey,
        success: true,
        error_message: null,
        retry_count: attempt,
      });

      return { success: true, retries: attempt };

    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
      console.error(
        `[DC] Send attempt ${attempt + 1}/${DC_CONFIG.MAX_RETRIES} failed for FID ${fid}:`,
        lastError
      );

      // Exponential backoff: 1s, 2s, 4s
      if (attempt < DC_CONFIG.MAX_RETRIES - 1) {
        const delayMs = DC_CONFIG.INITIAL_RETRY_DELAY_MS * Math.pow(2, attempt);
        await sleep(delayMs);
      }
    }
  }

  // All retries failed - log failure
  await logSend({
    fid,
    message,
    idempotency_key: idempotencyKey,
    success: false,
    error_message: lastError,
    retry_count: DC_CONFIG.MAX_RETRIES,
  });

  return { success: false, error: lastError, retries: DC_CONFIG.MAX_RETRIES };
}

export function replaceTemplate(template: string, fid: number): string {
  return template
    .replaceAll("{fid}", String(fid))
    .replaceAll("{timestamp}", new Date().toISOString())
    .replaceAll("{date}", new Date().toLocaleDateString());
}

export function getRandomDelay(): number {
  const minMs = DC_CONFIG.MIN_DELAY_MINUTES * 60 * 1000;
  const maxMs = DC_CONFIG.MAX_DELAY_MINUTES * 60 * 1000;
  return minMs + Math.random() * (maxMs - minMs);
}
