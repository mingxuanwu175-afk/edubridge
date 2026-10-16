import { getContentPack } from "@/content/registry";
import type { AnswerRequest, PointStatus } from "@/lib/types";
import type { GenerationAttempt } from "@/lib/orchestration";
import type { A2AnswerFixture } from "../fixtures/a2-answer-samples";

/**
 * The ONE way an A2 answer request is built (A2 content order, section 5.2):
 * the A2 answer battle runner, the A2 sections of test/route-stem-only.test.ts,
 * test/a2-recording.test.ts and test/a2-answer-reach.test.ts all call these,
 * so none of them builds its own (lib/answer-copy.ts records what that cost
 * once). Pure: reads the registry, never the clock.
 */

const pack = () => getContentPack("A2")!;

/** The first checkpoint by order: the board's root. */
export function a2FirstCheckpoint(): string {
  return [...pack().criterion.checkpoints].sort((a, b) => a.order - b.order)[0].id;
}

/**
 * The statuses a request carries so that the checkpoint answered is "start
 * here": nothing for the first checkpoint; for any other, the other four
 * satisfied. Built any other way, "the next card is this question again" never
 * holds, and the 「19细」 path is never reached.
 */
export function a2KnownStatuses(pointId: string): Record<string, PointStatus> {
  if (pointId === a2FirstCheckpoint()) return {};
  return Object.fromEntries(
    pack().criterion.checkpoints.filter((c) => c.id !== pointId).map((c) => [c.id, "satisfied" as PointStatus])
  );
}

/** A question's primary target, from the bank. */
export function a2PrimaryTarget(questionId: string): string {
  for (const qs of Object.values(pack().questions.sets)) {
    const q = qs.find((x) => x.id === questionId);
    if (q) return q.primary_target;
  }
  throw new Error(`a2-answer-request: ${questionId} is not in the A2 bank`);
}

/**
 * One attempt per earlier answer, oldest first. The three drafts light no dot
 * by design, so every dot on the fixture's board was lit by an earlier answer:
 * the oldest n are recorded as having lit something, n being the dots present
 * on the board. More dots than earlier answers is a fixture this rule cannot
 * explain — a stop, never a guess.
 */
export function a2GenerationAttempts(f: A2AnswerFixture): GenerationAttempt[] {
  const prior = f.priorAnswers ?? [];
  const lit = Object.values(f.board ?? {}).filter((s) => s === "present").length;
  if (lit > prior.length) {
    throw new Error(`a2-answer-request: ${f.id} has ${lit} lit dots and only ${prior.length} earlier answers — stop and report`);
  }
  return prior.map((p, i) => ({
    checkpointId: f.pointId,
    targetSubId: a2PrimaryTarget(p.questionId),
    satisfied: false,
    litUp: i < lit,
  }));
}

/** The question ids the earlier answers answered (in order, once each), and how many times this checkpoint was asked. */
export function a2QuestionHistory(f: A2AnswerFixture): { askedIds: string[]; timesTargeted: Record<string, number> } {
  const prior = f.priorAnswers ?? [];
  return {
    askedIds: [...new Set(prior.map((p) => p.questionId))],
    timesTargeted: { [f.pointId]: prior.length },
  };
}

/** The request body /api/answer receives for this fixture. */
export function a2AnswerRequest(f: A2AnswerFixture): AnswerRequest {
  return {
    criterionId: "A2",
    pointId: f.pointId,
    questionId: f.questionId,
    answer: f.answer,
    draftText: f.draft,
    lang: f.lang === "en" ? "en" : "zh",
    mock: false,
    projectFrame: null,
    boardCauses: null,
    targetLabels: {},
    priorAnswers: (f.priorAnswers ?? []).map((p) => ({ questionId: p.questionId, text: p.text })),
    boardSubElements: { [f.pointId]: f.board ?? {} },
    knownStatuses: a2KnownStatuses(f.pointId),
    targetSubId: a2PrimaryTarget(f.questionId),
    generationAttempts: a2GenerationAttempts(f),
    questionHistory: a2QuestionHistory(f),
  };
}
