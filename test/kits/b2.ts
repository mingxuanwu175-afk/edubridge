import type { AnswerBoardKit } from "../helpers/bcd-kit";
import { B2_FIXTURES } from "../fixtures/b2-student-samples";
import {
  B2_EXACT,
  B2_FP_GATE,
  B2_LOW_INFORMATION,
  B2_PASS_LINE,
  B2_POINTS,
  B2_RECORD_ONLY,
  B2_RECORD_ONLY_CELLS,
  B2_ROSTER_SIZE,
  B2_SCORED_CELLS,
  B2_TRIPWIRES,
} from "../fixtures/b2-gate-table";
import { B2_BOUNDARY_INPUTS } from "../fixtures/b2-boundary-inputs";
import { B2_BOUNDARY_GATES, b2BoundaryGateFailures } from "../fixtures/b2-boundary-gates";
import {
  B2_ANSWER_FIXTURES,
  B2_FA_PARTS_GROUP,
  B2_FA_RECORD_ONLY,
  B2_FA_ROSTER_SIZE,
  B2_FA_TRIPWIRES,
  B2_PART_RULES,
} from "../fixtures/b2-answer-samples";

/** B2's battle kit: the staged exam tables, gathered for the shared runners (test/helpers/bcd-battle.ts). */
export const KIT_B2: AnswerBoardKit = {
  id: "B2",
  points: B2_POINTS,
  scan: {
    fixtures: B2_FIXTURES,
    rosterSize: B2_ROSTER_SIZE,
    recordOnly: B2_RECORD_ONLY,
    recordOnlyCells: B2_RECORD_ONLY_CELLS,
    scoredCells: B2_SCORED_CELLS,
    passLine: B2_PASS_LINE,
    fpGate: B2_FP_GATE,
    exact: B2_EXACT,
    tripwires: B2_TRIPWIRES,
    lowInformation: B2_LOW_INFORMATION,
  },
  boundary: {
    inputs: B2_BOUNDARY_INPUTS,
    gateFailures: b2BoundaryGateFailures,
    viaRoute: new Set(["B-B2-20001-chars"]),
    gateIds: Object.keys(B2_BOUNDARY_GATES),
  },
  answer: {
    fixtures: B2_ANSWER_FIXTURES,
    rosterSize: B2_FA_ROSTER_SIZE,
    partRules: B2_PART_RULES,
    tripwires: B2_FA_TRIPWIRES,
    partsGroup: B2_FA_PARTS_GROUP,
    recordOnly: B2_FA_RECORD_ONLY,
  },
};
