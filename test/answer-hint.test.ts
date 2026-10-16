import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from "vitest";
import Anthropic from "@anthropic-ai/sdk";

/**
 * A2 code order, item 11 (「19细」甲), offline: the hint call's two outcomes,
 * its log line and its cache; the order of the conditions that decide whether
 * it is made; the question bank's new fields; the host's rendering; where the
 * hint sits in the revise sentence; and what the miss card says next. The walk
 * through the real /api/answer route is test/answer-hint-route.test.ts. The
 * Anthropic client is the only mock; it tells the judge from the hint by the
 * output schema (test/helpers/pack-guards.ts).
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
import { answerHintCacheKey, buildAnswerHintUserPrompt, callAnswerHint, clearOfficialHintCache } from "@/lib/ai/answer-hint";
import { planAnswerTurn, type AnswerTurnInput, type HintSkip } from "@/lib/answer-continuation";
import { ANSWER_HINT_MIN_LEFT_MS, ANSWER_HINT_TIMEOUT_MS } from "@/lib/request-timing";
import { HINT_BOARD, HQ } from "./helpers/hint-board";
import type { AnswerResponse, PointStatus, Question } from "@/lib/types";
import type { GenerationAttempt } from "@/lib/orchestration";
import { QuestionBankSchema, QuestionSchema } from "@/lib/types";
import { renderAnswerHint } from "@/lib/answer-hint-parts";
import { selectAnswerRevise } from "@/lib/answer-copy";
import { reviseCardCopy, reviseFollowUpOf } from "@/hooks/useQuickCheck";
import { readFileSync } from "node:fs";

const board = getContentPack(HINT_BOARD)!;
const IDS = board.criterion.checkpoints.map((c) => c.id);
const allMissing = Object.fromEntries(IDS.map((id) => [id, "missing" as PointStatus]));
const DRAFT = "Students in my class find it hard to read at night because the lamps are weak.";
const NAMED = "sub:persona.named_user";
const PLAIN = board.questions.sets.persona!.find((q) => !q.in_answer_parts_en)!;

/** A plain miss: no reason code, nothing reported, nothing to verify. */
const MISS = { verdict: "missing", evidence_span: null, reason_code: null, frame_link: "unclear", evidence_role: "unclear", sub_elements: {} };

let info: MockInstance;

beforeEach(() => {
  calls.length = 0;
  judge = MISS;
  hint = { missing: [] };
  clearOfficialHintCache();
  delete process.env.MOCK_MODE;
  process.env.ANALYSIS_MODEL = "claude-sonnet-5";
  delete process.env.ANALYSIS_EFFORT;
  info = vi.spyOn(console, "info").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe("the hint call's result: ok, or which failure", () => {
  const exchanges = [{ question: HQ.musts.en, text: "a student" }];
  const call = () => callAnswerHint({ criterion: board.criterion, question: HQ.musts, exchanges, draftText: DRAFT, timeoutMs: 8_000 });
  it("ok: known ids once each in the parts' order, the rest counted as dropped; an empty list is ok", async () => {
    hint = { missing: ["p3", "p9", "p1", "p3"] };
    expect(await call()).toEqual({ ok: true, missing: ["p1", "p3"], dropped: 2 });
    clearOfficialHintCache();
    hint = { missing: [] };
    expect(await call()).toEqual({ ok: true, missing: [], dropped: 0 });
  });
  for (const [failure, reply] of [
    ["error", new Error("boom")],
    ["timeout", new Anthropic.APIConnectionTimeoutError()],
    ["unparsable", "not json"],
    ["unparsable", { missing: ["p9"] }],
  ] as const) {
    it(`${failure}: ${reply instanceof Error ? reply.name : JSON.stringify(reply)}`, async () => {
      hint = reply;
      expect(await call()).toEqual({ ok: false, failure });
    });
  }
  it("one call, no retry, its own timeout, the answer path's model and effort, and the system prompt and schema it was given", async () => {
    hint = { missing: [] };
    await call();
    expect(calls).toHaveLength(1);
    expect(calls[0].opts).toMatchObject({ timeout: 8_000, maxRetries: 0 });
    expect(calls[0].params.model).toBe("claude-sonnet-5");
    expect((calls[0].params.output_config as { effort: string }).effort).toBe("low");
    expect(calls[0].params.max_tokens).toBe(2000);
  });
  it("the log line: question tail, ms, result, picked, dropped, stop_reason — never the answer", async () => {
    hint = { missing: ["p2", "p7"] };
    await call();
    const line = info.mock.calls.map((c) => c.join(" ")).find((l) => l.startsWith("[answer] hint"))!;
    expect(line).toMatch(/^\[answer\] hint q=h01 ms=\d+ result=ok picked=1 dropped=1 stop_reason=end_turn$/);
    expect(line).not.toContain("a student");
  });
});

describe("the cache", () => {
  it("only ok results are kept: a failure is asked again, an answer (an empty list too) is not", async () => {
    const exchanges = [{ question: HQ.musts.en, text: "a student" }];
    const call = () => callAnswerHint({ criterion: board.criterion, question: HQ.musts, exchanges, draftText: DRAFT, timeoutMs: 8_000 });
    hint = new Error("boom");
    await call();
    hint = { missing: [] };
    await call();
    await call();
    expect(calls).toHaveLength(2);
  });

  it("the same answer words to a different earlier question: a different key", () => {
    const prompt = (firstQuestion: string) =>
      buildAnswerHintUserPrompt(HQ.musts.en, HQ.musts.in_answer_en, HQ.musts.in_answer_parts_en, [
        { question: firstQuestion, text: "my sister" },
        { question: HQ.musts.en, text: "a student" },
      ], DRAFT);
    expect(answerHintCacheKey(board.criterion, prompt(HQ.group.en))).not.toBe(answerHintCacheKey(board.criterion, prompt(HQ.twoGroups.en)));
  });
});

// ② planAnswerTurn's `why`: each condition on its own, the first one that fails.
describe("why no hint call: the first condition that fails", () => {
  const base: AnswerTurnInput = {
    criterion: board.criterion,
    questions: board.questions,
    pointId: "persona",
    questionId: HQ.musts.id,
    status: "missing",
    cause: null,
    degraded: false,
    mock: false,
    priorQuestionIds: [],
    leftMs: 20_000,
    subElements: {},
    knownStatuses: allMissing,
  };
  const dead: GenerationAttempt = { checkpointId: "persona", targetSubId: null, satisfied: false, litUp: false };
  const doneButPersona = { ...Object.fromEntries(IDS.map((id) => [id, "satisfied" as PointStatus])), persona: "missing" as PointStatus };
  const CASES: Array<[HintSkip | "call", Partial<AnswerTurnInput>]> = [
    ["call", {}],
    ["no_parts", { questionId: PLAIN.id }],
    ["not_missing", { status: "satisfied" }],
    ["cause", { cause: "span_verification_failed" }],
    ["degraded", { degraded: true }],
    ["mock", { mock: true }],
    ["answered_this_generation", { priorQuestionIds: [HQ.musts.id] }],
    ["fused", { knownStatuses: doneButPersona, generationAttempts: [dead, dead] }],
    // fused AND start here elsewhere: fused is reported, it is the reason start here moved
    ["fused", { generationAttempts: [dead, dead] }],
    ["next_is_other_checkpoint", { knownStatuses: { ...allMissing, persona: "uncertain" } }],
    ["point_lit", { subElements: { [NAMED]: "present" } }],
    ["point_lit", { boardSubElements: { persona: { [NAMED]: "present" } } }],
    ["no_time", { leftMs: ANSWER_HINT_MIN_LEFT_MS - 1 }],
    ["call", { leftMs: ANSWER_HINT_MIN_LEFT_MS }],
  ];
  it.each(CASES.map(([want, over], i) => [`${i}: ${want}`, want, over] as const))("%s", (_n, want, over) => {
    const { hint: decision } = planAnswerTurn({ ...base, ...over });
    expect(decision).toEqual(want === "call" ? { call: true, timeoutMs: Math.min(ANSWER_HINT_TIMEOUT_MS, over.leftMs ?? base.leftMs!) } : { call: false, why: want });
  });
});

describe("the question bank's parts", () => {
  const parse = (q: unknown) => QuestionSchema.safeParse(q);
  const messages = (q: unknown) => (parse(q).error?.issues ?? []).map((i) => i.message).join(" | ");

  it("the synthetic questions parse, their parts kept as written", () => {
    for (const q of Object.values(HQ)) expect(parse(q).data).toEqual(q);
  });

  it("A1's bank parses with no parts on any question", () => {
    const raw = JSON.parse(readFileSync("content/questions/A1.json", "utf8"));
    const bank = QuestionBankSchema.parse(raw);
    for (const qs of Object.values(bank.sets)) for (const q of qs) {
      expect(Object.keys(q).filter((k) => k.startsWith("in_answer_parts"))).toEqual([]);
    }
  });

  const broken: Array<[string, Partial<Question>, RegExp]> = [
    ["two of the three", { in_answer_parts_rules: undefined }, /come together or not at all/],
    ["lengths differ", { in_answer_parts_zh: ["名字", "年龄"] }, /same length/],
    ["a part not in the clause", { in_answer_parts_en: ["their name", "their height", "what they do every day"] }, /verbatim, in order/],
    ["out of order", { in_answer_parts_en: ["their age", "their name", "what they do every day"] }, /verbatim, in order/],
    ["overlapping", { in_answer_parts_en: ["their name", "name ② their age", "what they do every day"] }, /verbatim, in order/],
    ["no words (punctuation only)", { in_answer_parts_zh: ["名字", "年龄", "。"] }, /must be words/],
    ["a must with a group", { in_answer_parts_rules: [{ rule: "must", group: "g" }, { rule: "must", group: null }, { rule: "must", group: null }] }, /a "must" part has no group/],
    ["an any_of without one", { in_answer_parts_rules: [{ rule: "any_of", group: null }, { rule: "must", group: null }, { rule: "must", group: null }] }, /names its group/],
    ["a group of one", { in_answer_parts_rules: [{ rule: "any_of", group: "g" }, { rule: "must", group: null }, { rule: "must", group: null }] }, /at least two/],
  ];
  it.each(broken)("rejects: %s", (_name, over, why) => {
    expect(messages({ ...HQ.musts, ...over })).toMatch(why);
  });
});

describe("renderAnswerHint", () => {
  const frames = { en: getUiCopy("en").revise, zh: getUiCopy("zh").revise };
  it("positions counted from 1, the parts in each language's own words", () => {
    const r = renderAnswerHint(["p4", "p1", "p2", "p3"], HQ.group, frames)!;
    expect(r.parts).toEqual([1, 2, 3, 4]);
    expect(r.partStrings).toEqual({ en: HQ.group.in_answer_parts_en, zh: HQ.group.in_answer_parts_zh });
  });
  it("unknown ids dropped, a repeat once", () => {
    expect(renderAnswerHint(["p9", "p2", "p2", 3, null], HQ.musts, frames)!.parts).toEqual([2]);
  });
  it("part of a group: the group goes, a must stays; nothing left: null", () => {
    expect(renderAnswerHint(["p1", "p3"], HQ.group, frames)!.parts).toEqual([1]);
    expect(renderAnswerHint(["p3"], HQ.group, frames)).toBeNull();
  });
  it("two whole groups: null; one whole group: kept", () => {
    expect(renderAnswerHint(["p1", "p2", "p3", "p4"], HQ.twoGroups, frames)).toBeNull();
    expect(renderAnswerHint(["p1", "p2", "p3"], HQ.twoGroups, frames)!.parts).toEqual([1, 2]);
  });
  it("nothing named: null", () => {
    expect(renderAnswerHint([], HQ.musts, frames)).toBeNull();
  });
  it("a red-line phrase in either language: null in both", () => {
    expect(renderAnswerHint(["p1"], HQ.redline, frames)).not.toBeNull();
    expect(renderAnswerHint(["p2"], HQ.redline, frames)).toBeNull();
    const zhOnly = { ...HQ.redline, in_answer_en: "① their name ② a story, a day in their life.", in_answer_parts_en: ["their name", "a day in their life"] };
    expect(renderAnswerHint(["p2"], zhOnly, frames)).toBeNull();
  });
  it("a '$' in a part is shown as written", () => {
    const q = { ...HQ.musts, in_answer_en: "① their $& name ② their age ③ what they do every day.", in_answer_parts_en: ["their $& name", "their age", "what they do every day"] };
    expect(renderAnswerHint(["p1"], q, frames)!.text.en).toContain("their $& name");
  });
  it("a question without parts: null", () => {
    expect(renderAnswerHint(["p1"], PLAIN, frames)).toBeNull();
  });
});

describe("the revise sentence: the hint after a cause, before partial credit", () => {
  const pack = getContentPack("A1")!;
  const cp = pack.criterion.checkpoints.find((c) => c.id === "persona")!;
  const subs = (cp.sub_elements ?? []).map((se) => ({ id: se.id, label: se.label_en }));
  const base = {
    feedback: pack.feedback,
    revise: getUiCopy("en").revise,
    lang: "en" as const,
    pointId: "persona",
    cause: null,
    degraded: false,
    allLitOnBoard: false,
    boardCoherence: false,
    subElements: subs,
    states: { [NAMED]: "present" as const, "sub:persona.distinguishing_attribute": "absent" as const },
    boardPresent: new Set<string>(),
  };
  it("without a hint, exactly as before; a null hint is no hint", () => {
    const before = selectAnswerRevise(base);
    expect(before.from).toBe("sub-element partial");
    expect(selectAnswerRevise({ ...base, hint: null })).toEqual(before);
  });
  it("a hint comes before partial credit", () => {
    expect(selectAnswerRevise({ ...base, hint: "HINT" })).toEqual({ text: "HINT", from: "hint", key: null, contradicts: false });
  });
  it("a cause's own sentence comes before a hint", () => {
    const r = selectAnswerRevise({ ...base, states: {}, cause: "artifact_reference", hint: "HINT" });
    expect(r.from).toBe("cause");
  });
});

describe("what the miss card says next", () => {
  const reply = (over: Partial<AnswerResponse>): AnswerResponse =>
    ({
      pointId: "persona",
      status: "missing",
      stopped: false,
      refreshedQuestions: { en: { persona: { id: "q2", text: "", inAnswer: "" } }, zh: {} },
      next: { en: { priority: { pointId: "persona", name: "", why: "", estimatedMinutes: 1 }, question: null }, zh: { priority: null, question: null } },
      ...over,
    }) as AnswerResponse;
  it("no key: the ladder note, as before", () => {
    expect(reviseFollowUpOf(reply({}), "q1")).toBe("ladder");
  });
  it("a hint: the same question", () => {
    expect(reviseFollowUpOf(reply({ sameQuestionNext: true }), "q1")).toBe("same_question");
  });
  it("no hint, still this checkpoint, not stopped, another question: the next-question note", () => {
    expect(reviseFollowUpOf(reply({ sameQuestionNext: false }), "q1")).toBe("next_question");
  });
  it("no hint and any of those failing: no note", () => {
    expect(reviseFollowUpOf(reply({ sameQuestionNext: false, stopped: true }), "q1")).toBe("none");
    expect(reviseFollowUpOf(reply({ sameQuestionNext: false }), "q2")).toBe("none");
    const elsewhere = reply({ sameQuestionNext: false });
    elsewhere.next.en.priority = { pointId: "problem", name: "", why: "", estimatedMinutes: 1 };
    expect(reviseFollowUpOf(elsewhere, "q1")).toBe("none");
  });
  it("each follow-up's note and button, in the screen's language", () => {
    for (const lang of ["en", "zh"] as const) {
      const r = getUiCopy(lang).revise;
      expect(reviseCardCopy("ladder", r)).toEqual({ note: r.ladder_note, button: r.try_next });
      expect(reviseCardCopy("same_question", r)).toEqual({ note: r.same_question_note, button: r.try_again });
      expect(reviseCardCopy("next_question", r)).toEqual({ note: r.next_question_note, button: r.try_next });
      expect(reviseCardCopy("none", r)).toEqual({ note: null, button: r.try_next });
    }
  });
});
