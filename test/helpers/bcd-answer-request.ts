import { getContentPack } from "@/content/registry";
import type { AnswerRequest, PointStatus } from "@/lib/types";
import type { GenerationAttempt } from "@/lib/orchestration";
import type { AnswerFixtureLike, BoardKit } from "./bcd-kit";

/**
 * The ONE way an answer request is built for the B, C and D boards (modelled on
 * a4-answer-request.ts). Unlike A2's family, these exam sets state the draft as it
 * really is: `draftStatuses` is the draft's verdict on every checkpoint and
 * `board` its state on every dot (the exam generator's note: "the request builder
 * must pass them unchanged; a cell the draft leaves missing is passed as missing,
 * never filled in as satisfied"). A4's builder filled the other checkpoints in as
 * satisfied to make the answered one "start here", which misrepresented a draft
 * that states no finding and kept a host rule from ever being exercised.
 *
 * The board goes to the request keyed by checkpoint, as a client sends it: each
 * dot under the checkpoint its id names. The draft's dots are the draft's, not an
 * earlier answer's, so no earlier attempt is recorded as having lit anything.
 */

const pack = (kit: BoardKit) => getContentPack(kit.id)!;

/** A question's primary target, from the bank. */
export function primaryTarget(kit: BoardKit, questionId: string): string {
  for (const qs of Object.values(pack(kit).questions.sets)) {
    const q = qs.find((x) => x.id === questionId);
    if (q) return q.primary_target;
  }
  throw new Error(`bcd-answer-request: ${questionId} is not in the ${kit.id} bank`);
}

/** The dots of each checkpoint, grouped under it ("sub:<checkpoint>.<name>"). */
export function boardByCheckpoint(kit: BoardKit, board: AnswerFixtureLike["board"]): Record<string, Record<string, "present" | "absent" | "unclear">> {
  const out: Record<string, Record<string, "present" | "absent" | "unclear">> = {};
  for (const [dot, state] of Object.entries(board)) {
    const point = dot.slice(4, dot.indexOf("."));
    if (!kit.points.includes(point)) throw new Error(`bcd-answer-request: dot ${dot} names no checkpoint of ${kit.id}`);
    (out[point] ??= {})[dot] = state;
  }
  return out;
}

/** One attempt per earlier answer, oldest first; none lit anything beyond what the draft shows. */
export function generationAttempts(kit: BoardKit, f: AnswerFixtureLike): GenerationAttempt[] {
  return (f.priorAnswers ?? []).map((p) => ({
    checkpointId: f.pointId,
    targetSubId: primaryTarget(kit, p.questionId),
    satisfied: false,
    litUp: false,
  }));
}

/** The question ids the earlier answers answered (in order, once each), and how many times this checkpoint was asked. */
export function questionHistory(f: AnswerFixtureLike): { askedIds: string[]; timesTargeted: Record<string, number> } {
  const prior = f.priorAnswers ?? [];
  return {
    askedIds: [...new Set(prior.map((p) => p.questionId))],
    timesTargeted: { [f.pointId]: prior.length },
  };
}

/** The request body /api/answer receives for this fixture. */
export function answerRequest(kit: BoardKit, f: AnswerFixtureLike): AnswerRequest {
  const unknown = Object.keys(f.draftStatuses).filter((id) => !kit.points.includes(id));
  if (unknown.length) throw new Error(`bcd-answer-request: ${f.id} carries a draft status for ${unknown.join(", ")}, not a checkpoint of ${kit.id}`);
  return {
    criterionId: kit.id,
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
    boardSubElements: boardByCheckpoint(kit, f.board),
    knownStatuses: f.draftStatuses as Record<string, PointStatus>,
    targetSubId: primaryTarget(kit, f.questionId),
    generationAttempts: generationAttempts(kit, f),
    questionHistory: questionHistory(f),
  };
}
