import type { DowngradeCause } from "@/lib/types";
import type { SubState } from "@/lib/subdisplay";
import type { Fixture } from "../fixtures/student-samples";

/**
 * One board's battle kit for the B, C and D boards (the architect's order of
 * 2026-11-21): the exam tables the staged exam sets carry, gathered in one
 * object, so the gates, the request builder and the three runners are written
 * once and run for every board. A2, A3 and A4 keep their own per-board copies
 * (their battles are spent). A kit holds declarations only; every gate is
 * computed in bcd-scan-gates.ts and bcd-answer-gates.ts.
 */

export interface ScanKit {
  fixtures: Fixture[];
  rosterSize: number;
  /** whole fixtures recorded and gating nothing */
  recordOnly: Set<string>;
  /** single cells recorded and gating nothing: fixture id → checkpoint ids */
  recordOnlyCells: Record<string, string[]>;
  scoredCells: number;
  passLine: number;
  fpGate: Set<string>;
  exact: Set<string>;
  tripwires: Record<string, { protects: string; cells: string[] }>;
  lowInformation: Set<string>;
}

export interface BoundaryObservation {
  id: string;
  mode: string;
  degraded: boolean;
  modelCalled: boolean;
  statuses: Record<string, string>;
  subElements: Record<string, Record<string, string>>;
}

export interface BoundaryKit {
  inputs: Array<{ id: string; text: string }>;
  /** the board's own judge, from its boundary-gates file */
  gateFailures: (o: BoundaryObservation) => string[];
  /** ids that must go through the real /api/analyze route (the only place the input is cut) */
  viaRoute: Set<string>;
  /** rows of the board's boundary gate table, to check every input has one */
  gateIds: string[];
}

export interface PartRule {
  rule: "must" | "any_of";
  group: string | null;
}
export interface PartShape {
  label: string;
  point: string;
  rules: PartRule[];
}

export interface AnswerFixtureLike {
  id: string;
  group: "answer" | "parts";
  roles: string[];
  part?: number;
  pointId: string;
  questionId: string;
  question: string;
  draft: string;
  /** the draft's verdict on every checkpoint, as the draft really is */
  draftStatuses: Record<string, "satisfied" | "uncertain" | "missing">;
  priorAnswers?: Array<{ questionId: string; question: string; text: string }>;
  /** the draft's state on every dot, as the draft really is */
  board: Record<string, SubState>;
  lang: "en" | "zh" | "mixed";
  answer: string;
  expect: { status: "satisfied" | "missing"; cause: DowngradeCause | null } | null;
  expectSubElements?: Record<string, SubState | SubState[]>;
  neverSubElements?: Record<string, SubState[]>;
  recordSubElements?: Record<string, SubState>;
  hint: { expect: number[] | null; never: number[] };
  altGroup?: string;
  alt?: string;
  twinOf?: string;
  tripwireFor?: string;
  note: string;
}

export interface AnswerKit {
  fixtures: AnswerFixtureLike[];
  rosterSize: number;
  partRules: Record<string, PartShape>;
  tripwires: Record<string, string>;
  partsGroup: Set<string>;
  recordOnly: Set<string>;
  /**
   * Architect, 2026-11-26: on these checkpoints (image-only) the host refuses a typed "met" with
   * image_count_short; the gate holds the final status, and the cause is recorded, not gated.
   */
  causeRecordOnlyPoints?: Set<string>;
}

export interface BoardKit {
  /** "B1" */
  id: string;
  points: string[];
  scan: ScanKit;
  boundary: BoundaryKit;
  /** absent while a board's answer exams are not in the draft-statuses format the shared builder needs */
  answer?: AnswerKit;
}

/** A kit whose answer exams are in the draft-statuses format: the answer battle can be registered for it. */
export type AnswerBoardKit = BoardKit & { answer: AnswerKit };
