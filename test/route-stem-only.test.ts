import { afterEach, describe, expect, it, vi } from "vitest";

/**
 * Through the REAL /api/answer route: only a question's STEM reaches the
 * judgment; its "your answer should include" clause never does (2026-08-09
 * ruling, CLAUDE.md). test/prompt-dump.test.ts pins the builders; the FA
 * battle calls callAnswerJudgment directly and bypasses the route — so until
 * round 4 nothing proved the route itself looks the stem up and stops there.
 *
 * Every one of the 34 bank questions is sent as the current question (and one
 * as a prior answer's question). The Anthropic client is the only mock.
 */

// Every call the route makes, in order. Since the A2 code order (item 11) a
// question with parts can make a second call (the "still missing" hint), so
// the judgment call is found by its output schema, never by being first.
const calls: Array<Record<string, unknown>> = [];
vi.mock("@/lib/ai/client", async (importOriginal) => {
  const orig = await importOriginal<typeof import("@/lib/ai/client")>();
  const { isHintCall } = await import("./helpers/pack-guards");
  return {
    ...orig,
    getAnthropicClient: () => ({
      messages: {
        create: async (params: Record<string, unknown> & { messages: Array<{ content: string }> }) => {
          calls.push(params);
          const verdict = { verdict: "missing", reason_code: null, frame_link: "unclear", evidence_role: "unclear", sub_elements: {}, evidence_span: null };
          const reply = isHintCall(params) ? { missing: [] } : verdict;
          return { content: [{ type: "text", text: JSON.stringify(reply) }], stop_reason: "end_turn", usage: { output_tokens: 1 } };
        },
      },
    }),
  };
});
// A2 code order, item 11: a synthetic board whose persona questions carry parts
// (test/helpers/hint-board.ts), so a miss there makes the hint call too.
vi.mock("@/content/registry", async (importOriginal) => {
  const orig = await importOriginal<typeof import("@/content/registry")>();
  const { makeHintBoard, HINT_BOARD } = await import("./helpers/hint-board");
  const board = makeHintBoard(orig.getContentPack("A1")!);
  return { ...orig, getContentPack: (id: string) => (id === HINT_BOARD ? board : orig.getContentPack(id)) };
});

import { getContentPack } from "@/content/registry";
import { POST } from "@/app/api/answer/route";
import { isHintCall, judgmentCallIndex } from "./helpers/pack-guards";
import { HINT_BOARD } from "./helpers/hint-board";
import { clearOfficialHintCache } from "@/lib/ai/answer-hint";
import { a2KnownStatuses } from "./helpers/a2-answer-request";

const pack = getContentPack("A1")!;
const setOf = Object.fromEntries(pack.criterion.checkpoints.map((c) => [c.question_set, c.id]));
const all = Object.entries(pack.questions.sets).flatMap(([set, qs]) => qs.map((q) => ({ ...q, pointId: setOf[set] })));

/** The judgment call's prompt (by output schema: the one with a `verdict`). */
async function send(body: Record<string, unknown>): Promise<string> {
  calls.length = 0;
  const res = await POST(new Request("http://localhost/api/answer", {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body),
  }));
  expect(res.status).toBe(200);
  const i = judgmentCallIndex(calls);
  expect(i, "the judgment call was made").toBeGreaterThanOrEqual(0);
  return (calls[i].messages as Array<{ content: string }>)[0].content;
}

afterEach(() => {
  delete process.env.MOCK_MODE;
});

describe("the route sends the stem and never the clause", () => {
  it("covers the whole bank", () => {
    expect(all.length).toBe(34);
  });

  it.each(all.map((q) => [q.id, q] as const))("%s", async (_id, q) => {
    delete process.env.MOCK_MODE;
    const prompt = await send({
      criterionId: "A1", pointId: q.pointId, questionId: q.id, answer: "my grandmother, at night", draftText: "A draft.",
    });
    expect(prompt.includes(q.en), "the stem must reach the judgment").toBe(true);
    expect(prompt.includes(q.in_answer_en), "the EN clause must not").toBe(false);
    expect(prompt.includes(q.in_answer_zh), "the ZH clause must not").toBe(false);
    expect(prompt.includes(q.zh), "judgment is language-stable: EN stem only").toBe(false);
  });

  it("a prior answer's question travels as its stem only, too", async () => {
    const [first, second] = all.filter((q) => q.pointId === "evidence");
    const prompt = await send({
      criterionId: "A1", pointId: "evidence", questionId: second.id, answer: "three of them", draftText: "A draft.",
      priorAnswers: [{ questionId: first.id, text: "my classmates" }],
    });
    expect(prompt.includes(first.en)).toBe(true);
    expect(prompt.includes(first.in_answer_en)).toBe(false);
  });

  it("the check can fail: a clause that IS in the prompt is found", async () => {
    // If the detector could not see a clause, the assertions above would pass
    // on nothing. Put one in through the only door a student has — the answer.
    const q = all[0];
    const prompt = await send({
      criterionId: "A1", pointId: q.pointId, questionId: q.id, answer: q.in_answer_en, draftText: "A draft.",
    });
    expect(prompt.includes(q.in_answer_en)).toBe(true);
  });
});

describe("item 11: on a board with parts, the hint call reads the clause; the judgment still does not", () => {
  const board = getContentPack(HINT_BOARD)!;
  const withParts = board.questions.sets.persona!.filter((q) => q.in_answer_parts_en);
  // every other checkpoint satisfied: the one answered is "start here", or no
  // hint call would be made and the assertions below would pass on nothing
  const knownStatuses = { ...Object.fromEntries(board.criterion.checkpoints.map((c) => [c.id, "satisfied"])), persona: "missing" };

  it("covers every question with parts", () => {
    expect(withParts.length).toBe(4);
  });

  it.each(withParts.map((q) => [q.id, q] as const))("%s", async (_id, q) => {
    clearOfficialHintCache();
    const judged = await send({
      criterionId: HINT_BOARD, pointId: "persona", questionId: q.id, answer: "my grandmother, at night", draftText: "A draft.", knownStatuses,
    });
    expect(judged.includes(q.en), "the stem reaches the judgment").toBe(true);
    expect(judged.includes(q.in_answer_en), "the clause does not").toBe(false);
    for (const part of q.in_answer_parts_en!) expect(judged.includes(part), `the part "${part}" does not`).toBe(false);

    const h = calls.findIndex((c) => isHintCall(c));
    expect(h, "the hint call was made").toBeGreaterThan(-1);
    expect(h, "and never first").toBeGreaterThan(judgmentCallIndex(calls));
    const hinted = (calls[h].messages as Array<{ content: string }>)[0].content;
    expect(hinted.includes(q.en)).toBe(true);
    expect(hinted.includes(q.in_answer_en)).toBe(true);
    for (const part of q.in_answer_parts_en!) expect(hinted.includes(part)).toBe(true);
  });
});

/**
 * A2 content order, section 3.4: every one of A2's 21 questions sent as the
 * question answered, with knownStatuses built the one way (test/helpers/
 * a2-answer-request.ts) so the checkpoint answered is "start here". The judge
 * reads the stem only; the hint call reads the stem, the clause and the parts,
 * and is never the first call. Without those statuses "start here" is always
 * the first checkpoint and 18 of the 21 would make no hint call at all, so the
 * second half would pass on nothing: it asserts that every one made it.
 */
describe("A2: the judgment reads the stem only; the hint call reads the clause and parts", () => {
  const a2 = getContentPack("A2")!;
  const setOf = Object.fromEntries(a2.criterion.checkpoints.map((c) => [c.question_set, c.id]));
  const questions = Object.entries(a2.questions.sets).flatMap(([set, qs]) => qs.map((q) => ({ ...q, pointId: setOf[set] })));

  it("covers the whole bank, every question with parts", () => {
    expect(questions.length).toBe(21);
    expect(questions.every((q) => (q.in_answer_parts_en ?? []).length > 0)).toBe(true);
  });

  it.each(questions.map((q) => [q.id, q] as const))("%s", async (_id, q) => {
    clearOfficialHintCache();
    const judged = await send({
      criterionId: "A2", pointId: q.pointId, questionId: q.id, answer: "my grandmother, at night", draftText: "A draft.",
      knownStatuses: a2KnownStatuses(q.pointId),
    });
    expect(judged.includes(q.en), "the stem reaches the judgment").toBe(true);
    expect(judged.includes(q.in_answer_en), "the EN clause does not").toBe(false);
    expect(judged.includes(q.in_answer_zh), "the ZH clause does not").toBe(false);

    const h = calls.findIndex((c) => isHintCall(c));
    expect(h, "the hint call was made").toBeGreaterThan(-1);
    expect(h, "and never first").toBeGreaterThan(judgmentCallIndex(calls));
    const hinted = (calls[h].messages as Array<{ content: string }>)[0].content;
    expect(hinted.includes(q.en)).toBe(true);
    expect(hinted.includes(q.in_answer_en)).toBe(true);
    for (const part of q.in_answer_parts_en!) expect(hinted.includes(part), part).toBe(true);
  });
});
