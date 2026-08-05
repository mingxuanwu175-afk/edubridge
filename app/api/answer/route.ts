import { NextResponse } from "next/server";

// P1 stub — exists to verify the Vercel plan accepts maxDuration=30 before any AI code.
// Real single-point path lands in P7 (see docs/TECH_SPEC.md §3).
export const maxDuration = 30;
export const runtime = "nodejs";

export async function POST() {
  return NextResponse.json({ stub: "answer", ready: false });
}
