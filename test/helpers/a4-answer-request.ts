import { getContentPack } from "@/content/registry";
import type { AnswerRequest, PointStatus } from "@/lib/types";
import type { GenerationAttempt } from "@/lib/orchestration";
import { A4_ANSWER_FIXTURES, type A4AnswerFixture } from "../fixtures/a4-answer-samples";

/**
 * The ONE way an A4 answer request is built (modelled on a2-answer-request.ts):
 * the A4 answer battle runner, the A4 sections of test/route-stem-only.test.ts,
 * test/a4-recording.test.ts and test/a4-answer-reach.test.ts all call these,
 * so none of them builds its own (lib/answer-copy.ts records what that cost
 * once). Pure: reads the registry, never the clock.
 */

const pack = () => getContentPack("A4")!;

/** The first checkpoint by order: the board's root. */
export function a4FirstCheckpoint(): string {
  return [...pack().criterion.checkpoints].sort((a, b) => a.order - b.order)[0].id;
}

/**
 * The statuses a request carries so that the checkpoint answered is "start
 * here": nothing for the first checkpoint; for any other, the other four
 * satisfied. Built any other way, "the next card is this question again" never
 * holds, and the still-missing path is never reached.
 */
export function a4KnownStatuses(pointId: string, fixtureId?: string): Record<string, PointStatus> {
  if (pointId === a4FirstCheckpoint()) return {};
  const statuses: Record<string, PointStatus> = Object.fromEntries(
    pack().criterion.checkpoints.filter((c) => c.id !== pointId).map((c) => [c.id, "satisfied" as PointStatus])
  );
  // Declared one by one (the architect's ruling, 2026-11-13): these exams' drafts
  // state no finding, so the request a real client would send says findings is
  // missing. Filling it "satisfied" for the start-here trick misrepresented them
  // and kept anchor_veto from ever being exercised.
  if (fixtureId && FINDINGS_MISSING.has(fixtureId)) statuses.findings = "missing";
  return statuses;
}

/** A4 exams whose request carries findings as missing (see a4KnownStatuses). */
export const FINDINGS_MISSING = new Set<string>(["A4-FA26_m1-1_meaning_no_finding"]);

/** A question's primary target, from the bank. */
export function a4PrimaryTarget(questionId: string): string {
  for (const qs of Object.values(pack().questions.sets)) {
    const q = qs.find((x) => x.id === questionId);
    if (q) return q.primary_target;
  }
  throw new Error(`a4-answer-request: ${questionId} is not in the A4 bank`);
}

/**
 * The dots of THIS checkpoint that a draft lights by itself, read off the exam
 * set: on a fixture with no earlier answer, every lit dot came from the draft's
 * scan. One draft lighting different dots on one checkpoint across fixtures is
 * a fixture this rule cannot explain: a stop, never a guess.
 */
function draftLitDots(f: A4AnswerFixture): Set<string> {
  const own = (b: A4AnswerFixture["board"]) =>
    Object.entries(b ?? {}).filter(([id, s]) => s === "present" && id.startsWith(`sub:${f.pointId}.`)).map(([id]) => id).sort();
  const seen = new Set(
    A4_ANSWER_FIXTURES.filter((x) => x.draft === f.draft && x.pointId === f.pointId && !(x.priorAnswers ?? []).length).map((x) => JSON.stringify(own(x.board)))
  );
  if (seen.size > 1) throw new Error(`a4-answer-request: ${f.id}'s draft lights different dots of ${f.pointId} on different fixtures — stop and report`);
  return new Set(seen.size ? (JSON.parse([...seen][0]) as string[]) : []);
}

/**
 * One attempt per earlier answer, oldest first. Unlike A2's and A3's drafts,
 * some A4 drafts light dots by themselves (A4 build; the builder's reading,
 * agreed by the architect 2026-11-13): a dot of ANOTHER checkpoint was never lit by an attempt
 * on this one, and a dot the draft lights was lit by the scan, not an answer.
 * The remaining lit dots of this checkpoint are the earlier answers' doing: the
 * oldest n are recorded as having lit something. More of them than earlier
 * answers is a fixture this rule cannot explain: a stop, never a guess.
 */
export function a4GenerationAttempts(f: A4AnswerFixture): GenerationAttempt[] {
  const prior = f.priorAnswers ?? [];
  const fromDraft = draftLitDots(f);
  const lit = Object.entries(f.board ?? {}).filter(
    ([id, s]) => s === "present" && id.startsWith(`sub:${f.pointId}.`) && !fromDraft.has(id)
  ).length;
  if (lit > prior.length) {
    throw new Error(`a4-answer-request: ${f.id} has ${lit} lit dots of its own checkpoint beyond the draft's and only ${prior.length} earlier answers — stop and report`);
  }
  return prior.map((p, i) => ({
    checkpointId: f.pointId,
    targetSubId: a4PrimaryTarget(p.questionId),
    satisfied: false,
    litUp: i < lit,
  }));
}

/** The question ids the earlier answers answered (in order, once each), and how many times this checkpoint was asked. */
export function a4QuestionHistory(f: A4AnswerFixture): { askedIds: string[]; timesTargeted: Record<string, number> } {
  const prior = f.priorAnswers ?? [];
  return {
    askedIds: [...new Set(prior.map((p) => p.questionId))],
    timesTargeted: { [f.pointId]: prior.length },
  };
}

/** The request body /api/answer receives for this fixture. */
export function a4AnswerRequest(f: A4AnswerFixture): AnswerRequest {
  return {
    criterionId: "A4",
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
    knownStatuses: a4KnownStatuses(f.pointId, f.id),
    targetSubId: a4PrimaryTarget(f.questionId),
    generationAttempts: a4GenerationAttempts(f),
    questionHistory: a4QuestionHistory(f),
  };
}
