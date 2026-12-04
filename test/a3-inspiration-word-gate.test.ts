import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { getContentPack } from "@/content/registry";
import { applyAnswerGates, holdsAnyWord } from "@/lib/answer-merge";
import type { AnswerVerdict } from "@/lib/ai/answer-schema";
import type { JudgmentRules } from "@/lib/types";
import { A3_ANSWER_FIXTURES, type A3AnswerFixture } from "./fixtures/a3-answer-samples";
import { a3AnswerRequest } from "./helpers/a3-answer-request";

/**
 * A3 inspiration, the word gate (the architect's ruling, 2026-12-04, after the diagnosis of
 * A3-FA94): a satisfied needs, somewhere in the answers, either a first-person word or a verb
 * of using or changing. "The hinged lid of the b.box Mini Lunchbox." was confirmed 4 times in
 * 13 on the day: it names a part and says nothing of the student's own product. The gate is the
 * existing answer_needs_words (lib/answer-merge.ts, gate 6e): no new code, it only takes a
 * satisfied away. The counts below were written, and committed, before the gate's fire.
 */

const A3 = getContentPack("A3")!;
const rule = A3.criterion.judgment_rules.answer_needs_words!.find((r) => r.checkpoint === "inspiration")!;
const fixtureOf = (prefix: string) => (A3_ANSWER_FIXTURES as A3AnswerFixture[]).find((f) => f.id.startsWith(`${prefix}_`))!;
const textsOf = (f: A3AnswerFixture) => [...(f.priorAnswers ?? []).map((p) => p.text), f.answer];
const without = (): JudgmentRules => {
  const r = structuredClone(A3.criterion.judgment_rules);
  delete r.answer_needs_words;
  return r;
};
function gate(f: A3AnswerFixture, ai: AnswerVerdict, rules: JudgmentRules = A3.criterion.judgment_rules) {
  const req = a3AnswerRequest(f);
  const cp = A3.criterion.checkpoints.find((c) => c.id === f.pointId)!;
  return applyAnswerGates({
    checkpointId: f.pointId,
    ai,
    answers: [...(f.priorAnswers ?? []).map((p, i) => ({ id: `prior:${i}`, text: p.text })), { id: "current", text: f.answer }],
    draftText: req.draftText,
    frame: null,
    rules,
    subElementIds: (cp.sub_elements ?? []).map((s) => s.id),
  });
}
type Rec = { id: string; run: number; status: string; rawVerdict: AnswerVerdict; file: string };
/** every archived A3 answer record made before this gate's own first fire (04:27 UTC); later fires hold records the gate itself refused */
const records: Rec[] = readdirSync("test/results/a3")
  .filter((n) => /^a3-answer-2026-.*\.json$/.test(n) && n.slice(10) < "2026-12-04T04-2")
  .sort()
  .flatMap((file) => ((JSON.parse(readFileSync(`test/results/a3/${file}`, "utf8")).records ?? []) as Rec[]).filter((r) => r.rawVerdict).map((r) => ({ ...r, file })));

describe("A3 inspiration: a satisfied needs a first-person word or a verb of using or changing", () => {
  it("FA94's answer holds neither; every positive control, old and new, holds one", () => {
    expect(holdsAnyWord(fixtureOf("A3-FA94").answer, rule)).toBe(false);
    const controls = (A3_ANSWER_FIXTURES as A3AnswerFixture[]).filter((f) => f.pointId === "inspiration" && f.expect?.status === "satisfied");
    expect(controls.length).toBeGreaterThanOrEqual(12);
    for (const f of controls) expect(textsOf(f).some((t) => holdsAnyWord(t, rule)), f.id).toBe(true);
    // the four written for this gate, one of them the architect's imperative
    expect(fixtureOf("A3-FA110").answer).toBe("Use the Yumbox tray, but make it deeper.");
    for (const p of ["A3-FA110", "A3-FA111", "A3-FA112", "A3-FA113"]) expect(/\b(I|I'd|I'll|my|we|our)\b|我/.test(fixtureOf(p).answer), `${p} has no first person`).toBe(false);
  });
  it("the recorded false greens of FA94 are refused, with no cause, and the dot is not lit", () => {
    const greens = records.filter((r) => r.id.startsWith("A3-FA94_") && r.status === "satisfied");
    expect(greens.map((r) => r.file.slice(10, 20))).toEqual(["2026-11-12", "2026-12-04"]);
    for (const r of greens) {
      const now = gate(fixtureOf("A3-FA94"), r.rawVerdict);
      expect(now.status).toBe("missing");
      expect(now.cause).toBeNull();
      expect(now.subElements["sub:inspiration.use_for_solution"]).toBe("absent");
      expect(gate(fixtureOf("A3-FA94"), r.rawVerdict, without()).status).toBe("satisfied");
    }
  });
  it("replayed over every archived A3 answer record it moves those two and no other", () => {
    const fx = new Map((A3_ANSWER_FIXTURES as A3AnswerFixture[]).map((f) => [f.id, f]));
    const moved: string[] = [];
    let seen = 0;
    for (const r of records) {
      const f = fx.get(r.id);
      if (!f) continue;
      seen++;
      const a = gate(f, r.rawVerdict);
      const b = gate(f, r.rawVerdict, without());
      if (a.status !== b.status || a.cause !== b.cause || JSON.stringify(a.subElements) !== JSON.stringify(b.subElements)) moved.push(`${r.id.split("_")[0]} ${r.file.slice(10, 20)} run ${r.run}: ${b.status} -> ${a.status}`);
    }
    expect(seen).toBeGreaterThan(1100);
    expect(moved).toEqual(["A3-FA94 2026-11-12 run 3: satisfied -> missing", "A3-FA94 2026-12-04 run 1: satisfied -> missing"]);
  });
});
