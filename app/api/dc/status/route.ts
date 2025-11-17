import { NextResponse } from "next/server";
import { getSchedulerStatus } from "@/app/lib/dc/scheduler";
import { getState } from "@/app/lib/dc/state";

export async function GET() {
  try {
    const schedulerStatus = getSchedulerStatus();
    const dbState = await getState();

    return NextResponse.json({
      scheduler: schedulerStatus,
      state: dbState,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
