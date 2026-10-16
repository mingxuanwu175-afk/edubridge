import { describe, expect, it } from "vitest";
import { getContentPack } from "@/content/registry";
import { planAnswerTurn } from "@/lib/answer-continuation";
import { SERVER_DEADLINE_MS } from "@/lib/request-timing";
import { A2_ANSWER_FIXTURES } from "./fixtures/a2-answer-samples";
import { a2AnswerRequest } from "./helpers/a2-answer-request";

/**
 * A2 content order, section 3.7: every A2 answer fixture that expects a hint
 * can reach the hint call in the product. Offline, no model: the request is
 * built the one way (test/helpers/a2-answer-request.ts), the judge is assumed
 * to rule as the fixture expects (missing, no cause, the question's own dot
 * not lit, nothing newly lit), and the real planAnswerTurn decides. Without
 * this, a fixture whose earlier answers had already stopped the row (three in
 * a row lighting nothing) would never reach the pick, and its floor would never
 * be checked once — the previous A2-FA97 was exactly that.
 */

const pack = getContentPack("A2")!;
const expectingHint = A2_ANSWER_FIXTURES.filter((f) => f.hint.expect !== null);

describe("A2: every fixture that expects a hint reaches the hint call", () => {
  it("there are such fixtures", () => {
    expect(expectingHint.length).toBeGreaterThan(0);
  });

  it.each(expectingHint.map((f) => [f.id, f] as const))("%s", (_id, f) => {
    const req = a2AnswerRequest(f);
    const plan = planAnswerTurn({
      criterion: pack.criterion,
      questions: pack.questions,
      pointId: req.pointId,
      questionId: req.questionId,
      status: "missing",
      cause: null,
      degraded: false,
      mock: false,
      priorQuestionIds: (req.priorAnswers ?? []).map((p) => p.questionId),
      leftMs: SERVER_DEADLINE_MS,
      subElements: {},
      knownStatuses: req.knownStatuses,
      boardSubElements: req.boardSubElements,
      generationAttempts: req.generationAttempts,
      targetSubId: req.targetSubId,
      questionHistory: req.questionHistory,
      targetLabels: req.targetLabels,
    });
    expect(plan.hint.call ? "call" : plan.hint.why).toBe("call");
  });
});
