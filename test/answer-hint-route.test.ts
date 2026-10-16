import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Anthropic from "@anthropic-ai/sdk";

/**
 * A2 code order, item 11 (「19细」甲), offline, through the REAL /api/answer
 * route on a synthetic board whose persona questions carry parts
 * (test/helpers/hint-board.ts). The Anthropic client is the only mock, and it
 * tells the two calls apart by their output schema: the judge's has a
 * `verdict` property, the hint's requires exactly ["missing"]
 * (test/helpers/pack-guards.ts). Not test/teacher-hint.test.ts's `isHint`: it
 * looks for the word "missing" anywhere in the schema, and the judge's
 * `verdict` enum contains it too.
 *
 * This file imports nothing item 11 added to lib/, so it runs unchanged
 * against the code before it; every answer's words are new, so the hint's
 * cache never answers in place of a call. The hint call's own results, its
 * cache and the conditions' order are test/answer-hint.test.ts.
 */

type Call = { params: Record<string, unknown>; opts: Record<string, unknown> | undefined };
const calls: Call[] = [];
let judge: unknown = null;
let hint: unknown = null;
vi.mock("@/lib/ai/client", async (importOriginal) => {
  const orig = await importOriginal<typeof import("@/lib/ai/client")>();
  const { isHintCall } = await import("./helpers/pack-guards");
  return {
    ...orig,
    getAnthropicClient: () => ({
      messages: {
        create: async (params: Record<string, unknown>, opts?: Record<string, unknown>) => {
          calls.push({ params, opts });
          const v = isHintCall(params) ? hint : judge;
          if (v instanceof Error) throw v;
          if (v === null) throw new Error("no reply queued");
          const text = typeof v === "string" ? v : JSON.stringify(v);
          return { content: [{ type: "text", text }], stop_reason: "end_turn", usage: { output_tokens: 1 } };
        },
      },
    }),
  };
});
vi.mock("@/content/registry", async (importOriginal) => {
  const orig = await importOriginal<typeof import("@/content/registry")>();
  const { makeHintBoard, HINT_BOARD } = await import("./helpers/hint-board");
  const board = makeHintBoard(orig.getContentPack("A1")!);
  return { ...orig, getContentPack: (id: string) => (id === HINT_BOARD ? board : orig.getContentPack(id)) };
});

import { getContentPack, getUiCopy } from "@/content/registry";
import { POST } from "@/app/api/answer/route";
import { isHintCall, isJudgmentCall } from "./helpers/pack-guards";
import { HINT_BOARD, HQ } from "./helpers/hint-board";
import type { AnswerResponse, PointStatus, Question } from "@/lib/types";
import type { GenerationAttempt } from "@/lib/orchestration";
import { runMockScan } from "@/lib/mock";
import { buildScanViewModel } from "@/lib/viewmodel";
import { activeFrom, initialState, officialAnswerBody, reducer, type QuickCheckState } from "@/hooks/useQuickCheck";

const board = getContentPack(HINT_BOARD)!;
const IDS = board.criterion.checkpoints.map((c) => c.id);
const allMissing = Object.fromEntries(IDS.map((id) => [id, "missing" as PointStatus]));
const DRAFT = "Students in my class find it hard to read at night because the lamps are weak.";
const NAMED = "sub:persona.named_user";
const PLAIN = board.questions.sets.persona!.find((q) => !q.in_answer_parts_en)!;

/** A plain miss: no reason code, nothing reported, nothing to verify. */
const MISS = { verdict: "missing", evidence_span: null, reason_code: null, frame_link: "unclear", evidence_role: "unclear", sub_elements: {} };
/** A miss with a cause: a "satisfied" whose span is not in the answer (span_verification_failed). */
const BAD_SPAN = { ...MISS, verdict: "satisfied", evidence_span: "words the student never wrote" };

let n = 0;
async function ask(q: Question, over: Record<string, unknown> = {}): Promise<AnswerResponse & Record<string, unknown>> {
  n += 1;
  const res = await POST(
    new Request("http://localhost/api/answer", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ criterionId: HINT_BOARD, pointId: "persona", questionId: q.id, answer: `a student, answer ${n}`, draftText: DRAFT, knownStatuses: allMissing, ...over }),
    })
  );
  expect(res.status).toBe(200);
  return (await res.json()) as AnswerResponse & Record<string, unknown>;
}
const hintCalls = () => calls.filter((c) => isHintCall(c.params));

/** What the frame says for these parts, built from the UI's own frame strings. */
function expected(lang: "en" | "zh", musts: string[], group: string[]): string {
  const f = getUiCopy(lang).revise;
  const show = (xs: string[], join: string) => xs.map((x) => f.hint_part.replace("{part}", x)).join(join);
  if (group.length === 0) return f.hint_template.replace("{parts}", show(musts, f.hint_join));
  if (musts.length === 0) return f.hint_template_any.replace("{parts}", show(group, f.hint_any_join));
  return f.hint_template_mixed.replace("{parts}", show(musts, f.hint_join)).replace("{group}", show(group, f.hint_any_join));
}
const partsOf = (q: Question, lang: "en" | "zh", at: number[]) => at.map((i) => q[`in_answer_parts_${lang}`]![i]);

beforeEach(() => {
  calls.length = 0;
  judge = MISS;
  hint = { missing: [] };
  delete process.env.MOCK_MODE;
  process.env.ANALYSIS_MODEL = "claude-sonnet-5";
  delete process.env.ANALYSIS_EFFORT;
  vi.spyOn(console, "info").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe("① a plain miss on a question with parts: the hint, and the same question next", () => {
  it("musts: the parts named, in the clause's order, in both languages; the same question is the next card", async () => {
    hint = { missing: ["p3", "p1"] };
    const r = await ask(HQ.musts);
    expect(calls.map((c) => (isJudgmentCall(c.params) ? "judge" : isHintCall(c.params) ? "hint" : "?"))).toEqual(["judge", "hint"]);
    for (const lang of ["en", "zh"] as const) {
      expect(r.revisePrompt?.[lang]).toBe(expected(lang, partsOf(HQ.musts, lang, [0, 2]), []));
      expect(r.next[lang].question?.id).toBe(HQ.musts.id);
      expect(r.refreshedQuestions[lang].persona.id).toBe(HQ.musts.id);
    }
    expect(r.sameQuestionNext).toBe(true);
    expect(r.nextTargetSubId).toBe(HQ.musts.primary_target);
    expect(r.status).toBe("missing");
  });

  it("the whole group named: the 'any one will do' frame", async () => {
    hint = { missing: ["p2", "p3", "p4"] };
    const r = await ask(HQ.group);
    for (const lang of ["en", "zh"] as const) expect(r.revisePrompt?.[lang]).toBe(expected(lang, [], partsOf(HQ.group, lang, [1, 2, 3])));
    expect(r.sameQuestionNext).toBe(true);
  });

  it("a must and the whole group: the mixed frame", async () => {
    hint = { missing: ["p1", "p2", "p3", "p4"] };
    const r = await ask(HQ.group);
    for (const lang of ["en", "zh"] as const) {
      expect(r.revisePrompt?.[lang]).toBe(expected(lang, partsOf(HQ.group, lang, [0]), partsOf(HQ.group, lang, [1, 2, 3])));
    }
  });
});

describe("② no hint: each condition", () => {
  it("a recorded cause: no hint, no hint call", async () => {
    judge = BAD_SPAN;
    hint = { missing: ["p1"] };
    const r = await ask(HQ.musts);
    expect(r.cause).toBe("span_verification_failed");
    expect(hintCalls()).toHaveLength(0);
    expect(r.sameQuestionNext).toBe(false);
  });

  it("the question's own target already lit: no hint, no hint call", async () => {
    hint = { missing: ["p1"] };
    const r = await ask(HQ.musts, { boardSubElements: { persona: { [NAMED]: "present" } } });
    expect(hintCalls()).toHaveLength(0);
    expect(r.sameQuestionNext).toBe(false);
  });

  it("the second answer to the same question: no hint, and the next card is another question", async () => {
    hint = { missing: ["p1"] };
    const r = await ask(HQ.musts, { priorAnswers: [{ questionId: HQ.musts.id, text: "a student" }], questionHistory: { askedIds: [HQ.musts.id], timesTargeted: { persona: 1 } } });
    expect(hintCalls()).toHaveLength(0);
    expect(r.sameQuestionNext).toBe(false);
    expect(r.next.en.question?.id).not.toBe(HQ.musts.id);
  });

  it("'start here' is another checkpoint: no hint", async () => {
    hint = { missing: ["p1"] };
    // persona uncertain, problem missing: the priority exception sends start here to problem
    const r = await ask(HQ.musts, { knownStatuses: { ...allMissing, persona: "uncertain" } });
    expect(r.next.en.priority?.pointId).toBe("problem");
    expect(hintCalls()).toHaveLength(0);
    expect(r.sameQuestionNext).toBe(false);
  });

  it("this checkpoint has stopped: no hint", async () => {
    hint = { missing: ["p1"] };
    // every other checkpoint done, so only the stop can hold the call back
    const done = { ...Object.fromEntries(IDS.map((id) => [id, "satisfied"])), persona: "missing" };
    const dead: GenerationAttempt = { checkpointId: "persona", targetSubId: null, satisfied: false, litUp: false };
    const r = await ask(HQ.musts, { knownStatuses: done, generationAttempts: [dead, dead] });
    expect(r.stopped).toBe(true);
    expect(hintCalls()).toHaveLength(0);
    expect(r.sameQuestionNext).toBe(false);
  });

  it("a part that renders a red-line phrase: no hint in either language", async () => {
    hint = { missing: ["p2"] };
    const r = await ask(HQ.redline);
    expect(hintCalls()).toHaveLength(1);
    expect(r.sameQuestionNext).toBe(false);
    expect(r.revisePrompt?.en).not.toContain("for example");
    expect(r.revisePrompt?.zh).not.toContain("例如");
  });

  it("two whole groups named: no hint", async () => {
    hint = { missing: ["p1", "p2", "p3", "p4"] };
    const r = await ask(HQ.twoGroups);
    expect(r.sameQuestionNext).toBe(false);
  });

  it("part of a group named: the whole group is dropped, the must stays", async () => {
    hint = { missing: ["p1", "p2"] };
    const r = await ask(HQ.group);
    for (const lang of ["en", "zh"] as const) expect(r.revisePrompt?.[lang]).toBe(expected(lang, partsOf(HQ.group, lang, [0]), []));
    expect(r.sameQuestionNext).toBe(true);
  });

  it("only part of a group named and no must: no hint", async () => {
    hint = { missing: ["p2"] };
    const r = await ask(HQ.group);
    expect(r.sameQuestionNext).toBe(false);
  });

  it("the hint call returns an empty list: no hint, sameQuestionNext false", async () => {
    hint = { missing: [] };
    const r = await ask(HQ.musts);
    expect(hintCalls()).toHaveLength(1);
    expect(r.sameQuestionNext).toBe(false);
  });

  for (const [name, reply] of [
    ["an error", new Error("boom")],
    ["a timeout", new Anthropic.APIConnectionTimeoutError()],
    ["garbage", "not json"],
    ["ids it was never given", { missing: ["p9"] }],
  ] as const) {
    it(`the hint call fails (${name}): no hint, the verdict as judged`, async () => {
      hint = reply;
      const r = await ask(HQ.musts);
      expect(hintCalls()).toHaveLength(1);
      expect(r.status).toBe("missing");
      expect(r.degraded).toBe(false);
      expect(r.sameQuestionNext).toBe(false);
    });
  }

  it("a question without parts: no hint call, and the reply has no sameQuestionNext key", async () => {
    hint = { missing: ["p1"] };
    const r = await ask(PLAIN);
    expect(hintCalls()).toHaveLength(0);
    expect("sameQuestionNext" in r).toBe(false);
  });

  it("A1: never a hint call, never the key", async () => {
    const a1 = getContentPack("A1")!;
    const q = a1.questions.sets.persona![0];
    const res = await POST(
      new Request("http://localhost/api/answer", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ criterionId: "A1", pointId: "persona", questionId: q.id, answer: "a student", draftText: DRAFT }),
      })
    );
    const r = (await res.json()) as Record<string, unknown>;
    expect(hintCalls()).toHaveLength(0);
    expect("sameQuestionNext" in r).toBe(false);
  });
});

describe("① through the client: 'answer this question again' is true", () => {
  function scanned(): QuickCheckState {
    const result = runMockScan(board, DRAFT, {}, "en");
    const response = {
      result,
      views: { en: buildScanViewModel(board, getUiCopy("en"), result, "en"), zh: buildScanViewModel(board, getUiCopy("zh"), result, "zh") },
    };
    let s: QuickCheckState = { ...initialState, draft: DRAFT };
    s = reducer(s, { type: "SCAN_START", seq: 1 });
    s = reducer(s, { type: "SCAN_OK", seq: 1, response });
    return { ...s, activePointId: "persona" };
  }
  async function answer(s: QuickCheckState, text: string): Promise<[QuickCheckState, AnswerResponse]> {
    const body = officialAnswerBody({ ...s, answerDraft: text }, HINT_BOARD, false);
    const res = await POST(new Request("http://localhost/api/answer", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }));
    const r = (await res.json()) as AnswerResponse;
    const seq = s.seq + 1;
    let next = reducer({ ...s, answerDraft: text }, { type: "ANSWER_START", seq });
    next = reducer(next, { type: "ANSWER_OK", seq, response: r, answerText: text });
    return [next, r];
  }
  const cardQuestion = (s: QuickCheckState) => activeFrom(s.views?.en ?? null, s.activePointId).question?.id;

  it("the hint, then the same question with an empty answer box; answered again, no second hint and another question", async () => {
    let s = scanned();
    const first = cardQuestion(s)!;
    const q = board.questions.sets.persona!.find((x) => x.id === first)!;
    expect(q.in_answer_parts_en, "the card's question has parts").toBeDefined();

    hint = { missing: ["p1"] };
    let r: AnswerResponse;
    [s, r] = await answer(s, "someone at school");
    expect(r.sameQuestionNext).toBe(true);
    expect(s.phase).toBe("revise");
    expect(s.reviseFollowUp).toBe("same_question");
    s = reducer(s, { type: "ACK_REVISE" });
    expect(cardQuestion(s)).toBe(first);
    expect(s.answerDraft).toBe("");

    // the second answer to it: counted like any answer, no hint call, another question next
    calls.length = 0;
    [s, r] = await answer(s, "someone at school, again");
    expect(hintCalls()).toHaveLength(0);
    expect(r.sameQuestionNext).toBe(false);
    expect(s.questionHistory.timesTargeted.persona).toBe(2);
    s = reducer(s, { type: "ACK_REVISE" });
    expect(cardQuestion(s)).not.toBe(first);
  });
});
