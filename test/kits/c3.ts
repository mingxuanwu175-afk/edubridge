import type { AnswerBoardKit } from "../helpers/bcd-kit";
import { C3_FIXTURES } from "../fixtures/c3-student-samples";
import {
  C3_EXACT,
  C3_FP_GATE,
  C3_LOW_INFORMATION,
  C3_PASS_LINE,
  C3_POINTS,
  C3_RECORD_ONLY,
  C3_RECORD_ONLY_CELLS,
  C3_ROSTER_SIZE,
  C3_SCORED_CELLS,
  C3_TRIPWIRES,
} from "../fixtures/c3-gate-table";
import { C3_BOUNDARY_INPUTS } from "../fixtures/c3-boundary-inputs";
import { C3_BOUNDARY_GATES, c3BoundaryGateFailures } from "../fixtures/c3-boundary-gates";
import {
  C3_ANSWER_FIXTURES,
  C3_FA_PARTS_GROUP,
  C3_FA_RECORD_ONLY,
  C3_FA_ROSTER_SIZE,
  C3_FA_TRIPWIRES,
  C3_PART_RULES,
} from "../fixtures/c3-answer-samples";

/**
 * C3's battle kit: the staged exam tables (text part only, draft, not approved), gathered for the
 * shared runners (test/helpers/bcd-battle.ts). The picture fixtures join in a later batch.
 */
export const KIT_C3: AnswerBoardKit = {
  id: "C3",
  points: C3_POINTS,
  scan: {
    fixtures: C3_FIXTURES,
    rosterSize: C3_ROSTER_SIZE,
    recordOnly: C3_RECORD_ONLY,
    recordOnlyCells: C3_RECORD_ONLY_CELLS,
    scoredCells: C3_SCORED_CELLS,
    passLine: C3_PASS_LINE,
    fpGate: C3_FP_GATE,
    exact: C3_EXACT,
    tripwires: C3_TRIPWIRES,
    lowInformation: C3_LOW_INFORMATION,
  },
  boundary: {
    inputs: C3_BOUNDARY_INPUTS,
    gateFailures: c3BoundaryGateFailures,
    viaRoute: new Set(["B-C3-20001-chars"]),
    gateIds: Object.keys(C3_BOUNDARY_GATES),
  },
  answer: {
    fixtures: C3_ANSWER_FIXTURES,
    rosterSize: C3_FA_ROSTER_SIZE,
    partRules: C3_PART_RULES,
    tripwires: C3_FA_TRIPWIRES,
    partsGroup: C3_FA_PARTS_GROUP,
    recordOnly: C3_FA_RECORD_ONLY,
  },
};
