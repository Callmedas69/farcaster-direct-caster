import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function GET() {
  try {
    // Check Supabase connection
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const { error } = await supabase
      .from("dc_state")
      .select("id")
      .eq("id", "singleton")
      .single();

    if (error) throw error;

    // Check env vars
    const hasApiKey = !!process.env.WARPCAST_API_KEY;

    return NextResponse.json({
      status: "healthy",
      database: "connected",
      warpcast_api_key: hasApiKey ? "present" : "missing",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json(
      {
        status: "unhealthy",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
