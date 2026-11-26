import type { AnswerBoardKit } from "../helpers/bcd-kit";
import { C2_FIXTURES } from "../fixtures/c2-student-samples";
import {
  C2_EXACT,
  C2_FP_GATE,
  C2_LOW_INFORMATION,
  C2_PASS_LINE,
  C2_POINTS,
  C2_RECORD_ONLY,
  C2_RECORD_ONLY_CELLS,
  C2_ROSTER_SIZE,
  C2_SCORED_CELLS,
  C2_TRIPWIRES,
} from "../fixtures/c2-gate-table";
import { C2_BOUNDARY_INPUTS } from "../fixtures/c2-boundary-inputs";
import { C2_BOUNDARY_GATES, c2BoundaryGateFailures } from "../fixtures/c2-boundary-gates";
import {
  C2_ANSWER_FIXTURES,
  C2_FA_PARTS_GROUP,
  C2_FA_RECORD_ONLY,
  C2_FA_ROSTER_SIZE,
  C2_FA_TRIPWIRES,
  C2_PART_RULES,
} from "../fixtures/c2-answer-samples";

/**
 * C2's battle kit (staged board, F12): the draft exam tables, text part only, gathered for the shared
 * runners (test/helpers/bcd-battle.ts). Not approved; nothing fired. The picture fixtures join later.
 */
export const KIT_C2: AnswerBoardKit = {
  id: "C2",
  points: C2_POINTS,
  scan: {
    fixtures: C2_FIXTURES,
    rosterSize: C2_ROSTER_SIZE,
    recordOnly: C2_RECORD_ONLY,
    recordOnlyCells: C2_RECORD_ONLY_CELLS,
    scoredCells: C2_SCORED_CELLS,
    passLine: C2_PASS_LINE,
    fpGate: C2_FP_GATE,
    exact: C2_EXACT,
    tripwires: C2_TRIPWIRES,
    lowInformation: C2_LOW_INFORMATION,
  },
  boundary: {
    inputs: C2_BOUNDARY_INPUTS,
    gateFailures: c2BoundaryGateFailures,
    viaRoute: new Set(["B-C2-20001-chars"]),
    gateIds: Object.keys(C2_BOUNDARY_GATES),
  },
  answer: {
    fixtures: C2_ANSWER_FIXTURES,
    rosterSize: C2_FA_ROSTER_SIZE,
    partRules: C2_PART_RULES,
    tripwires: C2_FA_TRIPWIRES,
    partsGroup: C2_FA_PARTS_GROUP,
    recordOnly: C2_FA_RECORD_ONLY,
    causeRecordOnlyPoints: new Set(["making_evidence"]),
  },
};
