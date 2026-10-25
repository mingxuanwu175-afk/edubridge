import { describe, expect, it } from "vitest";
import { getContentPack, getUiCopy } from "@/content/registry";
import { allClearForDraft, answerStillInDraft } from "@/lib/insert";
import { runMockScan } from "@/lib/mock";
import { buildScanViewModel } from "@/lib/viewmodel";
import { buildSubmitReport } from "@/lib/submit";
import type { PointStatus } from "@/lib/types";

/**
 * A2 fix round 2, V7 (R25): the all-confirmed close sends the draft back into
 * the student's own document only while an answer of this session is still in
 * the draft word for word (the insert's own test, lib/insert.ts). Otherwise the
 * live close stays. The celebration reads only the lead (lib/celebrate.ts).
 * A1's pack has no such close and is unchanged. Test text only.
 */

const ANSWER = "I will measure ten desks in my classroom with a tape measure.";
const DRAFT = "Research plan for a desk organiser.\nWhat I need to find out: how much space pupils have.";

describe("the all-confirmed close (A2 fix round 2, V7)", () => {
  it("an answer of this session in the draft word for word: yes; only in the log, or empty: no", () => {
    expect(answerStillInDraft([{ text: ANSWER }], `${DRAFT}\n\n${ANSWER}`)).toBe(true);
    expect(answerStillInDraft([{ text: `  ${ANSWER}\n` }], `${DRAFT}\n\n${ANSWER}`)).toBe(true);
    expect(answerStillInDraft([{ text: ANSWER }], DRAFT)).toBe(false);
    expect(answerStillInDraft([{ text: "   " }], DRAFT)).toBe(false);
    expect(answerStillInDraft([], DRAFT)).toBe(false);
  });

  const a2 = getContentPack("A2")!;
  const a1 = getContentPack("A1")!;
  const ui = getUiCopy("en");
  const report = (pack: typeof a2, draft: string) => {
    const view = buildScanViewModel(pack, ui, runMockScan(pack, "a draft", {}, "en"), "en");
    const all = Object.fromEntries(view.rows.map((r) => [r.pointId, "satisfied" as PointStatus]));
    const allClear = allClearForDraft(pack.feedback.all_clear!.en, [{ text: ANSWER }], draft);
    return buildSubmitReport(view, ui, all, null, {}, { allClear }).allClear!;
  };

  it("A2: the after-answers close while the answer is in the draft, the live close otherwise", () => {
    const c = a2.feedback.all_clear!.en;
    expect(c.close_after_answers).toBeTruthy();
    expect(a2.feedback.all_clear!.zh.close_after_answers).toBeTruthy();
    expect(report(a2, `${DRAFT}\n\n${ANSWER}`).endsWith(c.close_after_answers!)).toBe(true);
    expect(report(a2, DRAFT).endsWith(c.close)).toBe(true);
    expect(report(a2, DRAFT)).not.toContain(c.close_after_answers!);
  });
  it("A1 has no after-answers close: unchanged either way", () => {
    expect(a1.feedback.all_clear!.en.close_after_answers).toBeUndefined();
    expect(report(a1, `${DRAFT}\n\n${ANSWER}`)).toBe(report(a1, DRAFT));
  });
});
