import { NextResponse } from "next/server";
import { getContentPack } from "@/content/registry";
import { getTeacherPack } from "@/content/tasks/loader";
import { TeacherRequestSchema, type TeacherResponse } from "@/lib/types";
import { isMockForced } from "@/lib/env";
import { inputCharLimit, truncateInput } from "@/lib/limits";
import { HINT_TIMEOUT_MS, answerableItem, runTeacherAnswerCheck, runTeacherCheck, runTeacherHint, type TeacherAnswerCheck } from "@/lib/ai/teacher";
import { TEACHER_ANSWER_DEADLINE_MS, hintBudgetMs } from "@/lib/teacher-timing";

export const maxDuration = 30;
export const runtime = "nodejs";

/**
 * The teacher layer's own endpoint (round 4, step 5). The official routes are
 * untouched: this one is called by the browser only AFTER the official scan
 * has answered (never alongside it, so it cannot take the official call's
 * place in a shared rate limit), and changing teacher re-sends only this.
 *
 * Two modes, one contract:
 * - draft (default): judges the text the last SCAN judged — the browser sends
 *   that, not the live draft — against every machine-judgeable item.
 * - answer (D5): judges one answer to one teacher item's question. The stem
 *   comes from the pack by itemId, never from the client; the scanned text is
 *   background only. Nothing of it ever reaches an official call.
 *
 * Neither mode writes anything official: no statuses, no degraded flag, no
 * priority. Business failures answer 200 with state "unavailable"; only
 * malformed requests get 400 — in answer mode that includes an item that is
 * not a machine-judgeable item of the pack, and an empty answer.
 */
export async function POST(req: Request) {
  // T1 addendum 3: the answer request's clock starts at entry, so its deadline
  // counts everything the browser is waiting through.
  const started = Date.now();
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
  const mock = isMockForced() || parsed.data.mock === true;

  if (parsed.data.mode === "answer") {
    const { itemId, answer } = parsed.data;
    if (!answerableItem(pack, itemId)) {
      return NextResponse.json({ error: "unknown item" }, { status: 400 });
    }
    const verdict = await runTeacherAnswerCheck({
      pack,
      itemId,
      answer,
      // the board's own cap, as its scan reads (G10: A3, C1, D1 read 20,000; A1 has none, so 4,000 as before)
      scannedText: truncateInput(parsed.data.scannedText, inputCharLimit(official.criterion)).text,
      mock,
      signal: req.signal,
    });
    const judgeMs = Date.now() - started;
    // T1: only a real judgment of not met earns a hint, and only AFTER the
    // verdict exists — the hint call can neither see nor move it. met, mock and
    // unavailable make no second call. A null hint (no part named, a failed
    // call, a broken reply) leaves the fixed sentence in place; the verdict is
    // the same either way. Since T1 addendum 4 the hint is the product owner's
    // own words for the missing parts, in a fixed frame.
    // T1 addendum 3: and only inside what is left before the deadline, so a slow
    // verdict still reaches the browser as a verdict. Too little left: no call.
    let hint: string | null = null;
    let hintNote = "none";
    if (verdict.state === "judged" && verdict.item?.status === "not_met") {
      const budget = hintBudgetMs(started + TEACHER_ANSWER_DEADLINE_MS, Date.now(), HINT_TIMEOUT_MS);
      if (budget === null) {
        hintNote = "skipped";
      } else {
        const t = Date.now();
        hint = await runTeacherHint({ pack, itemId, answer, lang: parsed.data.lang ?? "en", signal: req.signal, timeoutMs: budget });
        hintNote = `${Date.now() - t}ms/${budget}ms`;
      }
    }
    // Times only — ids and milliseconds, never the answer. This is the line that
    // shows whether the judgment itself runs long enough to crowd the hint out.
    console.info("[teacher] answer timing", `item=${itemId.slice(itemId.lastIndexOf(".") + 1)}`, `until-verdict=${judgeMs}ms`, `hint=${hintNote}`);
    const check: TeacherAnswerCheck = { ...verdict, hint };
    const reply: TeacherResponse = { state: check.state, items: check.item ? [check.item] : [], hint: check.hint ?? null };
    return NextResponse.json(reply);
  }

  // the board's own cap: the blue ticks read what the green ones read, never less
  const { text } = truncateInput(parsed.data.text, inputCharLimit(official.criterion));
  const check = await runTeacherCheck({
    criterion: official.criterion,
    pack,
    text,
    mock,
    signal: req.signal,
  });
  const reply: TeacherResponse = { state: check.state, items: check.items };
  return NextResponse.json(reply);
}
