import { NextResponse } from "next/server";
import { getContentPack } from "@/content/registry";
import { getTeacherPack } from "@/content/tasks/loader";
import { TeacherRequestSchema, type TeacherResponse } from "@/lib/types";
import { isMockForced } from "@/lib/env";
import { truncateInput } from "@/lib/limits";
import { runTeacherCheck } from "@/lib/ai/teacher";

export const maxDuration = 30;
export const runtime = "nodejs";

/**
 * The teacher layer's own endpoint (round 4, step 5). The official routes are
 * untouched: this one is called by the browser only AFTER the official scan
 * has answered (never alongside it, so it cannot take the official call's
 * place in a shared rate limit), and changing teacher re-sends only this.
 *
 * It judges the text the last SCAN judged — the browser sends that, not the
 * live draft — and never writes anything official: no statuses, no degraded
 * flag, no priority. Business failures answer 200 with state "unavailable";
 * only malformed requests get 400.
 */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid JSON" }, { status: 400 });
  }
  const parsed = TeacherRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }
  const official = getContentPack(parsed.data.criterionId);
  if (!official) {
    return NextResponse.json({ error: "unknown criterion" }, { status: 400 });
  }

  const pack = getTeacherPack(parsed.data.teacherTaskId, parsed.data.criterionId);
  if (!pack) {
    // The browser decides this from the catalog first; this is the backstop.
    const reply: TeacherResponse = { state: "no_pack", items: [] };
    return NextResponse.json(reply);
  }

  const { text } = truncateInput(parsed.data.text);
  const check = await runTeacherCheck({
    criterion: official.criterion,
    pack,
    text,
    mock: isMockForced() || parsed.data.mock === true,
    signal: req.signal,
  });
  const reply: TeacherResponse = { state: check.state, items: check.items };
  return NextResponse.json(reply);
}
