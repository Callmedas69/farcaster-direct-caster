import { NextResponse } from "next/server";
import { stopScheduler } from "@/app/lib/dc/scheduler";

export async function POST() {
  const result = await stopScheduler();
  return NextResponse.json(result);
}
