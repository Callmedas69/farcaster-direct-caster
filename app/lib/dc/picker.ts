import { createClient } from "@supabase/supabase-js";
import { DC_CONFIG } from "./config";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// Proper Fisher-Yates shuffle - O(n) uniform distribution
function fisherYatesShuffle<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// Get FIDs that haven't been messaged recently
async function getAvailableFids(allFids: number[]): Promise<number[]> {
  const cooldownDate = new Date();
  cooldownDate.setDate(cooldownDate.getDate() - DC_CONFIG.FID_COOLDOWN_DAYS);

  const { data, error } = await supabase
    .from("dc_sends")
    .select("fid")
    .eq("success", true)
    .gte("sent_at", cooldownDate.toISOString());

  if (error) {
    console.error("[DC] Error fetching recent sends:", error);
    return allFids; // Fallback to all FIDs
  }

  const recentFids = new Set(data.map((r) => r.fid));
  return allFids.filter((fid) => !recentFids.has(fid));
}

export async function pickRandomFids(
  allFids: number[],
  count: number
): Promise<number[]> {
  const availableFids = await getAvailableFids(allFids);

  if (availableFids.length === 0) {
    console.warn("[DC] No available FIDs after cooldown filter");
    return fisherYatesShuffle(allFids).slice(0, count);
  }

  const shuffled = fisherYatesShuffle(availableFids);
  return shuffled.slice(0, Math.min(count, shuffled.length));
}
