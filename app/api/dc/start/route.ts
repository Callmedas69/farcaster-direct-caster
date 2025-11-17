import { NextResponse } from "next/server";
import { startScheduler } from "@/app/lib/dc/scheduler";

export async function POST(request: Request) {
  try {
    const { fids, template } = await request.json();

    if (!Array.isArray(fids) || fids.length === 0) {
      return NextResponse.json(
        { error: "Invalid FIDs array" },
        { status: 400 }
      );
    }

    if (!template || typeof template !== "string") {
      return NextResponse.json(
        { error: "Invalid template" },
        { status: 400 }
      );
    }

    const result = await startScheduler(fids, template);

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
