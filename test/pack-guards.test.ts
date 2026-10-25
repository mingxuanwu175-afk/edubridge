import { describe, expect, it } from "vitest";
import { getContentPack, type ContentPack } from "@/content/registry";
import {
  allClearHits,
  anchorBranchHits,
  angleHits,
  answerCopyCoverageHits,
  bannedLanguageHits,
  denialTableHits,
  forbiddenDisplayHits,
  isHintCall,
  isJudgmentCall,
  judgmentCallIndex,
  packEntries,
  rationaleQuestionHits,
  stateNameHits,
  teacherScaleHits,
  thresholdHits,
  twoPartHits,
} from "./helpers/pack-guards";

/**
 * The per-pack guards bite (A2 code order, item 1). Until a second board is
 * registered they run over A1 alone, so each is proven here on a synthetic
 * pack: clean, it passes every guard; broken one way at a time, exactly the
 * guard for that way catches it. The synthetic pack is A1's, deep-copied,
 * with its own display blocklist (the word "detailed").
 */

function synthetic(): ContentPack {
  const p = structuredClone(getContentPack("A1")!);
  p.criterion.naming_policy.forbidden_display_strings = ["detailed"];
  return p;
}
const allBanned = (p: ContentPack) => packEntries(p, "Z9:").flatMap((e) => bannedLanguageHits(e.value));

describe("the per-pack guards pass a clean synthetic pack", () => {
  it("every guard is empty on it", () => {
    const p = synthetic();
    expect(allBanned(p)).toEqual([]);
    expect(forbiddenDisplayHits(p, packEntries(p, "Z9:"))).toEqual([]);
    expect(teacherScaleHits(p)).toEqual([]);
    expect(rationaleQuestionHits(p.feedback.rationale)).toEqual([]);
    expect(twoPartHits(p.questions.sets)).toEqual([]);
    expect(stateNameHits(p.criterion.internal_states.display_label_en)).toEqual([]);
    expect(allClearHits(p)).toEqual([]);
    expect(thresholdHits(p)).toEqual([]);
    expect(anchorBranchHits(p)).toEqual([]);
    expect(angleHits(p).hits).toEqual([]);
    expect(denialTableHits(p)).toEqual({ missing: [], extra: [] });
    expect(answerCopyCoverageHits(p)).toEqual([]);
  });
});

describe("each guard catches its own breakage", () => {
  it("a word from the board's blocklist in a student-visible string", () => {
    const p = synthetic();
    p.criterion.display.subtitle_en += " Write a detailed plan.";
    expect(forbiddenDisplayHits(p, packEntries(p, "Z9:"))).toContain('"detailed" in Z9:criteria.display.subtitle_en');
  });

  it("a content-suggestion word in a dot's definition line for the student (A2 fix round 1, U17)", () => {
    const p = synthetic();
    p.criterion.checkpoints[0].sub_elements![0].student_open_note_en = "You could ask a friend.";
    expect(allBanned(p)).toContain('"you could"');
  });

  it("a content-suggestion word in a dot's label-only line (A2 fix round 2, V1)", () => {
    const p = synthetic();
    p.criterion.checkpoints[0].sub_elements![0].label_only_note_zh = "比如写出你要去问谁。";
    expect(allBanned(p)).toContain('"比如"');
    const q = synthetic();
    q.criterion.checkpoints[0].sub_elements![0].label_only_note_en = "For example, name who you will ask.";
    expect(allBanned(q)).toContain('"for example"');
  });

  it("a content-suggestion word in Chinese copy", () => {
    const p = synthetic();
    p.feedback.confirmation.zh.persona += "建议再写一点。";
    expect(allBanned(p)).toContain('"建议"');
  });

  it("a rationale line that ends with a question mark", () => {
    const p = synthetic();
    const r = p.feedback.rationale.en.persona as { missing: Record<string, string> };
    r.missing.anchor_na = "Who is your user?";
    expect(rationaleQuestionHits(p.feedback.rationale)).not.toEqual([]);
  });

  it("an all-clear line left out", () => {
    const p = synthetic();
    delete p.feedback.all_clear;
    expect(allClearHits(p)).toEqual(["no all_clear"]);
  });

  it("a row deleted from the denial table", () => {
    const p = synthetic();
    const table = p.feedback.rationale_denies!;
    const first = Object.keys(table)[0];
    delete table[first];
    expect(denialTableHits(p).missing).toEqual([first]);
  });

  it("a row deleted from the answer copy table", () => {
    const p = synthetic();
    const table = p.feedback.answer_copy_table!;
    const [pointId, byCause] = Object.entries(table).find(([, b]) => Object.values(b).some((e) => e && !("unreachable" in e)))!;
    const cause = Object.keys(byCause).find((c) => byCause[c] && !("unreachable" in byCause[c]!))!;
    delete byCause[cause];
    expect(answerCopyCoverageHits(p)).toContain(`${pointId}.${cause}`);
  });

  it("a threshold other than 25", () => {
    const p = synthetic();
    p.criterion.detection_policy.short_input_bypass.token_threshold = 24;
    expect(thresholdHits(p)).toEqual(["token_threshold is 24, not 25"]);
  });

  it("a teacher marking-scale word in a stem", () => {
    const p = synthetic();
    const q = Object.values(p.questions.sets)[0][0];
    q.en = "On a scale of your user's needs, " + q.en;
    expect(teacherScaleHits(p).some((h) => h.startsWith('"scale"'))).toBe(true);
  });

  it("an internal state name in a label", () => {
    const p = synthetic();
    (p.criterion.internal_states.display_label_en as Record<string, string>).uncertain = "Uncertain";
    expect(stateNameHits(p.criterion.internal_states.display_label_en)).not.toEqual([]);
  });

  it("a question with an empty part", () => {
    const p = synthetic();
    Object.values(p.questions.sets)[0][0].in_answer_zh = " ";
    expect(twoPartHits(p.questions.sets)).not.toEqual([]);
  });

  it("an anchored checkpoint missing a branch", () => {
    const p = synthetic();
    const anchored = p.criterion.checkpoints.find((c) => c.anchor !== null)!;
    const entry = (p.feedback.rationale.en as Record<string, { missing: Record<string, string | undefined> }>)[anchored.id];
    delete entry.missing.anchor_satisfied;
    expect(anchorBranchHits(p)).toContain(`en/${anchored.id}: missing.anchor_satisfied`);
  });

  it("a dot with fewer than three angles", () => {
    const p = synthetic();
    const c = p.criterion.checkpoints[0];
    const target = c.sub_elements![0].id;
    p.questions.sets[c.question_set] = p.questions.sets[c.question_set].filter((q) => q.primary_target !== target);
    expect(angleHits(p).hits.some((h) => h.startsWith(target))).toBe(true);
  });
});

describe("the stem-only pin finds the judgment call by its schema, not by its place", () => {
  const judge = { messages: [{ content: "judge" }], output_config: { format: { schema: { type: "object", required: ["verdict"], properties: { verdict: {} } } } } };
  const hint = { messages: [{ content: "hint" }], output_config: { format: { schema: { type: "object", required: ["missing"], properties: { missing: {} } } } } };

  it("a hint call first, then the judgment call: it picks the second", () => {
    expect(judgmentCallIndex([hint, judge])).toBe(1);
    expect(isJudgmentCall(judge)).toBe(true);
    expect(isHintCall(hint)).toBe(true);
    // the old reading (the first call) would have taken the hint call
    expect(isJudgmentCall(hint)).toBe(false);
  });

  it("the hint test is exact: a judgment schema whose verdict enum contains missing is not a hint", () => {
    const judgeWithMissing = { output_config: { format: { schema: { type: "object", required: ["verdict"], properties: { verdict: { enum: ["satisfied", "missing"] } } } } } };
    expect(isHintCall(judgeWithMissing)).toBe(false);
    expect(isJudgmentCall(judgeWithMissing)).toBe(true);
  });
});
