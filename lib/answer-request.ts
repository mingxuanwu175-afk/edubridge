import type { AnswerImage, AnswerRequest, PointStatus, ProjectFrame, QuestionHistory } from "./types";

/**
 * The OFFICIAL /api/answer request body, built in one place (round 4, D5).
 *
 * The teacher layer's own questions and answers must never reach an official
 * call: the official judge reads every earlier question and answer of the
 * generation (lib/ai/answer.ts), so a teacher's question in that list would
 * steer an official tick. The guarantee is made at the INPUT, by type — not by
 * filtering afterwards: `teacher?: never` means the teacher block cannot be
 * passed in at all (a whole session state, which carries it, does not
 * type-check here), and `priorAnswers` is the official run for the checkpoint
 * being answered, keyed by official question ids.
 */
export interface OfficialAnswerInputs {
  criterionId: string;
  pointId: string;
  questionId: string;
  answer: string;
  draftText: string;
  knownStatuses: Record<string, PointStatus>;
  targetLabels: Record<string, string>;
  /** fix round 5: each checkpoint's own cause from the latest scan; null before any scan */
  boardCauses: Record<string, string> | null;
  projectFrame: ProjectFrame | null;
  /** the official (question, answer) run for this checkpoint in this generation */
  priorAnswers: { questionId: string; text: string }[];
  generationAttempts: {
    checkpointId: string;
    targetSubId: string | null;
    satisfied: boolean;
    litUp: boolean;
  }[];
  targetSubId: string | null;
  boardSubElements: Record<string, Record<string, "present" | "absent" | "unclear">>;
  questionHistory: QuestionHistory;
  lang: "en" | "zh";
  mock: boolean;
  /** C photo addendum 1: only on a board with answer_images; absent, the body is the one it was */
  images?: AnswerImage[];
  /** unreachable by construction: see above */
  teacher?: never;
}

export function buildOfficialAnswerBody(i: OfficialAnswerInputs): AnswerRequest {
  return {
    criterionId: i.criterionId,
    pointId: i.pointId,
    questionId: i.questionId,
    answer: i.answer,
    draftText: i.draftText,
    knownStatuses: i.knownStatuses,
    targetLabels: i.targetLabels,
    boardCauses: i.boardCauses,
    projectFrame: i.projectFrame,
    priorAnswers: i.priorAnswers,
    generationAttempts: i.generationAttempts,
    targetSubId: i.targetSubId,
    // The board's graded state for EVERY checkpoint. Every checkpoint,
    // because the next question may land on a different one, and sending
    // only the current one leaves targeting with zero view of that row —
    // the worse half of the same defect.
    boardSubElements: i.boardSubElements,
    questionHistory: i.questionHistory,
    lang: i.lang,
    mock: i.mock,
    ...(i.images?.length ? { images: i.images } : {}),
  };
}
