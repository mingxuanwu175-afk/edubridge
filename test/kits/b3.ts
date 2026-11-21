import type { AnswerBoardKit } from "../helpers/bcd-kit";
import { B3_FIXTURES } from "../fixtures/b3-student-samples";
import {
  B3_EXACT,
  B3_FP_GATE,
  B3_LOW_INFORMATION,
  B3_PASS_LINE,
  B3_POINTS,
  B3_RECORD_ONLY,
  B3_RECORD_ONLY_CELLS,
  B3_ROSTER_SIZE,
  B3_SCORED_CELLS,
  B3_TRIPWIRES,
} from "../fixtures/b3-gate-table";
import { B3_BOUNDARY_INPUTS } from "../fixtures/b3-boundary-inputs";
import { B3_BOUNDARY_GATES, b3BoundaryGateFailures } from "../fixtures/b3-boundary-gates";
import {
  B3_ANSWER_FIXTURES,
  B3_FA_PARTS_GROUP,
  B3_FA_RECORD_ONLY,
  B3_FA_ROSTER_SIZE,
  B3_FA_TRIPWIRES,
  B3_PART_RULES,
} from "../fixtures/b3-answer-samples";

/** B3's battle kit: the staged exam tables, gathered for the shared runners (test/helpers/bcd-battle.ts). */
export const KIT_B3: AnswerBoardKit = {
  id: "B3",
  points: B3_POINTS,
  scan: {
    fixtures: B3_FIXTURES,
    rosterSize: B3_ROSTER_SIZE,
    recordOnly: B3_RECORD_ONLY,
    recordOnlyCells: B3_RECORD_ONLY_CELLS,
    scoredCells: B3_SCORED_CELLS,
    passLine: B3_PASS_LINE,
    fpGate: B3_FP_GATE,
    exact: B3_EXACT,
    tripwires: B3_TRIPWIRES,
    lowInformation: B3_LOW_INFORMATION,
  },
  boundary: {
    inputs: B3_BOUNDARY_INPUTS,
    gateFailures: b3BoundaryGateFailures,
    viaRoute: new Set(["B-B3-20001-chars"]),
    gateIds: Object.keys(B3_BOUNDARY_GATES),
  },
  answer: {
    fixtures: B3_ANSWER_FIXTURES,
    rosterSize: B3_FA_ROSTER_SIZE,
    partRules: B3_PART_RULES,
    tripwires: B3_FA_TRIPWIRES,
    partsGroup: B3_FA_PARTS_GROUP,
    recordOnly: B3_FA_RECORD_ONLY,
  },
};
