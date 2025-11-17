import { createClient } from "@supabase/supabase-js";
import type { DCState, DCSendRecord } from "./types";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function getState(): Promise<DCState> {
  const { data, error } = await supabase
    .from("dc_state")
    .select("*")
    .eq("id", "singleton")
    .single();

  if (error) throw error;
  return data;
}

export async function updateState(updates: Partial<DCState>): Promise<void> {
  const { error } = await supabase
    .from("dc_state")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", "singleton");

  if (error) throw error;
}

export async function incrementSendCount(): Promise<number> {
  const state = await getState();
  const newCount = state.sends_today + 1;

  await updateState({
    sends_today: newCount,
    last_send_at: new Date().toISOString(),
  });

  return newCount;
}

export async function resetDailyCycle(): Promise<void> {
  await updateState({
    sends_today: 0,
    current_cycle_start: new Date().toISOString(),
    last_error: null,
  });
}

export async function logSend(record: Omit<DCSendRecord, "id" | "sent_at">): Promise<void> {
  const { error } = await supabase.from("dc_sends").insert({
    fid: record.fid,
    message: record.message,
    idempotency_key: record.idempotency_key,
    success: record.success,
    error_message: record.error_message,
    retry_count: record.retry_count,
  });

  if (error) {
    console.error("[DC] Failed to log send:", error);
  }
}

// Distributed lock using database
export async function acquireLock(): Promise<boolean> {
  const state = await getState();

  if (state.is_running) {
    return false; // Already running
  }

  await updateState({ is_running: true });
  return true;
}

export async function releaseLock(): Promise<void> {
  await updateState({ is_running: false });
}
