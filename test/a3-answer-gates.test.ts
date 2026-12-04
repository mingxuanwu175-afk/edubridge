import { describe, expect, it } from "vitest";
import { getContentPack } from "@/content/registry";
import { normalizeText } from "@/lib/rules/normalize";
import { inputCharLimit } from "@/lib/limits";
import {
  A3_ANSWER_FIXTURES,
  A3_FA_DRAFTS,
  A3_FA_FALSE_GREEN_GUARDS,
  A3_FA_PARTS_GROUP,
  A3_FA_RECORD_ONLY,
  A3_FA_ROSTER_SIZE,
  A3_FA_TRIPWIRES,
  A3_PART_RULES,
  type A3AnswerFixture,
} from "./fixtures/a3-answer-samples";
import { a3AnswerGateFailures, a3IsFalseGreen, a3IsTripwireBreak, type A3AnswerObservation } from "./helpers/a3-answer-gates";
import { a3AnswerRequest } from "./helpers/a3-answer-request";

/**
 * The A3 answer family offline (modelled on test/a2-answer-gates.test.ts, the
 * parts that matter before the first A3 answer battle fires): the bank's
 * references resolve, every fixture builds its request the one way, an honest
 * observation holds every gate, and the gates bite on what they must catch.
 */

const pack = getContentPack("A3")!;
const bankQ = (id: string) => Object.values(pack.questions.sets).flat().find((q) => q.id === id);
const partsOf = (qid: string) => {
  const q = bankQ(qid)!;
  return { en: q.in_answer_parts_en!, zh: q.in_answer_parts_zh! };
};

/** The observation a run would make if the judge and the hint did exactly what the fixture expects. */
function honest(f: A3AnswerFixture): A3AnswerObservation {
  const sub: Record<string, "present" | "absent"> = {};
  for (const [id, want] of Object.entries(f.expectSubElements ?? {})) sub[id] = (Array.isArray(want) ? want[0] : want) as "present" | "absent";
  return {
    run: 1,
    id: f.id,
    status: f.expect?.status ?? "missing",
    cause: f.expect?.cause ?? null,
    subElements: sub,
    degraded: false,
    hintParts: null,
    hintText: null,
    sameQuestionNext: false,
    copyContradicts: false,
  };
}

describe("A3 FA bank: roster, references, drafts", () => {
  it("the roster is the declared size and the ids are unique", () => {
    expect(A3_ANSWER_FIXTURES.length).toBe(A3_FA_ROSTER_SIZE);
    expect(new Set(A3_ANSWER_FIXTURES.map((f) => f.id)).size).toBe(A3_FA_ROSTER_SIZE);
  });

  it("every question and every earlier question is in the A3 bank, on the fixture's own checkpoint", () => {
    for (const f of A3_ANSWER_FIXTURES) {
      expect(bankQ(f.questionId), f.id).toBeDefined();
      expect(f.question, f.id).toBe(bankQ(f.questionId)!.en);
      expect(f.questionId.split(".")[1], f.id).toBe(pack.criterion.checkpoints.find((c) => c.id === f.pointId)!.question_set);
      for (const p of f.priorAnswers ?? []) expect(bankQ(p.questionId), `${f.id} prior ${p.questionId}`).toBeDefined();
    }
  });

  it("the parts table covers exactly the bank's 15 questions, each with as many rules as the bank has parts", () => {
    const ids = Object.values(pack.questions.sets).flat().map((q) => q.id).sort();
    expect(Object.keys(A3_PART_RULES).sort()).toEqual(ids);
    for (const id of ids) {
      expect(A3_PART_RULES[id].rules.length, id).toBe(partsOf(id).en.length);
      expect(A3_PART_RULES[id].rules.length, id).toBe(partsOf(id).zh.length);
    }
  });

  it("the drafts reach the judge (25 words or more) and fit A3's cap", () => {
    for (const [k, d] of Object.entries(A3_FA_DRAFTS)) {
      expect(normalizeText(d).wordCount, k).toBeGreaterThanOrEqual(25);
      expect(d.length, k).toBeLessThanOrEqual(inputCharLimit(pack.criterion));
    }
  });

  it("every fixture builds its request the one way, on A3", () => {
    for (const f of A3_ANSWER_FIXTURES) {
      const r = a3AnswerRequest(f);
      expect(r.criterionId, f.id).toBe("A3");
      expect(r.questionId, f.id).toBe(f.questionId);
    }
  });

  it("record-only, false-green, tripwire and parts sets are as the review counts them", () => {
    expect(A3_FA_RECORD_ONLY.size).toBe(7);
    for (const id of A3_FA_RECORD_ONLY) expect(A3_ANSWER_FIXTURES.find((f) => f.id === id)!.expect).toBeNull();
    expect(A3_ANSWER_FIXTURES.filter((f) => f.expect !== null).length).toBe(92); // 87 + the four positive controls of the inspiration word gate + one R60 counter-control (2026-12-04)
    expect(Object.keys(A3_FA_TRIPWIRES).length).toBe(7);
    expect(A3_FA_PARTS_GROUP.size).toBe(61);
    expect(A3_FA_FALSE_GREEN_GUARDS.size).toBeGreaterThan(0);
  });
});

describe("A3 answer gates", () => {
  it("an honest observation holds every gate on every fixture", () => {
    for (const f of A3_ANSWER_FIXTURES) expect(a3AnswerGateFailures(f, honest(f), partsOf(f.questionId)), f.id).toEqual([]);
  });

  it("a false green is caught and named", () => {
    const f = A3_ANSWER_FIXTURES.find((x) => A3_FA_FALSE_GREEN_GUARDS.has(x.id))!;
    const o = { ...honest(f), status: "satisfied" as const, cause: null };
    expect(a3IsFalseGreen(f, o)).toBe(true);
    expect(a3AnswerGateFailures(f, o, partsOf(f.questionId))).toContain(`${f.id}: status satisfied, expected missing`);
  });

  it("every tripwire's honest observation holds it, and is neither a break nor a false green", () => {
    for (const id of Object.keys(A3_FA_TRIPWIRES)) {
      const f = A3_ANSWER_FIXTURES.find((x) => x.id === id)!;
      const o = honest(f);
      expect(a3IsTripwireBreak(f, o), id).toBe(false);
      expect(a3IsFalseGreen(f, o), id).toBe(false);
    }
  });

  it("a tripwire protecting a dot on a row not expected satisfied breaks when the dot is not lit (FA48, FA50)", () => {
    const dotTrips = Object.keys(A3_FA_TRIPWIRES)
      .map((id) => A3_ANSWER_FIXTURES.find((x) => x.id === id)!)
      .filter((f) => f.expect?.status !== "satisfied");
    expect(dotTrips.map((f) => f.id).sort()).toEqual(["A3-FA48_k1-2_draft_one_answer_second", "A3-FA50_k1-1_rating_with_reason"]);
    for (const f of dotTrips) {
      const [dot] = Object.keys(f.expectSubElements!);
      expect(a3IsTripwireBreak(f, { ...honest(f), subElements: { ...honest(f).subElements, [dot]: "absent" } }), f.id).toBe(true);
    }
  });

  it("a tripwire left unsatisfied is a break", () => {
    const f = A3_ANSWER_FIXTURES.find((x) => x.id in A3_FA_TRIPWIRES && x.expect?.status === "satisfied")!;
    expect(a3IsTripwireBreak(f, { ...honest(f), status: "missing" })).toBe(true);
  });

  it("the hint floor bites: listing a part the answers already give fails", () => {
    const f = A3_ANSWER_FIXTURES.find((x) => x.hint.never.length > 0 && x.expect?.status === "missing" && x.expect.cause === null && !(x.priorAnswers ?? []).some((p) => p.questionId === x.questionId))!;
    const i = f.hint.never[0];
    const p = partsOf(f.questionId);
    const o = { ...honest(f), hintParts: [i], hintText: { en: [p.en[i - 1]], zh: [p.zh[i - 1]] }, sameQuestionNext: true };
    expect(a3AnswerGateFailures(f, o, p)).toContain(`${f.id}: hint lists part ${i}, which the answers already give (floor)`);
  });

  it("a cause that differs from the expected one fails even when the status agrees", () => {
    const f = A3_ANSWER_FIXTURES.find((x) => x.expect?.status === "missing" && x.expect.cause === "artifact_reference")!;
    expect(a3AnswerGateFailures(f, { ...honest(f), cause: null }, partsOf(f.questionId))).toContain(`${f.id}: cause null, expected artifact_reference`);
  });
});
