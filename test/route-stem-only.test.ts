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
  return {
    ...orig,
    getAnthropicClient: () => ({
      messages: {
        create: async (params: Record<string, unknown> & { messages: Array<{ content: string }> }) => {
          calls.push(params);
          const verdict = { verdict: "missing", reason_code: null, frame_link: "unclear", evidence_role: "unclear", sub_elements: {}, evidence_span: null };
          return { content: [{ type: "text", text: JSON.stringify(verdict) }], stop_reason: "end_turn", usage: { output_tokens: 1 } };
        },
      },
    }),
  };
});

import { getContentPack } from "@/content/registry";
import { POST } from "@/app/api/answer/route";
import { judgmentCallIndex } from "./helpers/pack-guards";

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
