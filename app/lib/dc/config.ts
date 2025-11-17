export const DC_CONFIG = {
  DAILY_LIMIT: 50,
  MIN_DELAY_MINUTES: 20,
  MAX_DELAY_MINUTES: 40,
  MAX_RETRIES: 3,
  INITIAL_RETRY_DELAY_MS: 1000,
  FID_COOLDOWN_DAYS: 30, // Don't message same FID within 30 days
  MAX_MESSAGE_LENGTH: 1024, // Warpcast API limit (UTF-8 encoded)
  API_ENDPOINT: "https://api.warpcast.com/v2/ext-send-direct-cast",
} as const;

export function validateConfig() {
  if (!process.env.WARPCAST_API_KEY) {
    throw new Error("WARPCAST_API_KEY is required");
  }
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL is required");
  }
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is required");
  }
}
