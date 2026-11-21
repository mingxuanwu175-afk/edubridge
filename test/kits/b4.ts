import type { AnswerBoardKit } from "../helpers/bcd-kit";
import { B4_FIXTURES } from "../fixtures/b4-student-samples";
import {
  B4_EXACT,
  B4_FP_GATE,
  B4_LOW_INFORMATION,
  B4_PASS_LINE,
  B4_POINTS,
  B4_RECORD_ONLY,
  B4_RECORD_ONLY_CELLS,
  B4_ROSTER_SIZE,
  B4_SCORED_CELLS,
  B4_TRIPWIRES,
} from "../fixtures/b4-gate-table";
import { B4_BOUNDARY_INPUTS } from "../fixtures/b4-boundary-inputs";
import { B4_BOUNDARY_GATES, b4BoundaryGateFailures } from "../fixtures/b4-boundary-gates";
import {
  B4_ANSWER_FIXTURES,
  B4_FA_PARTS_GROUP,
  B4_FA_RECORD_ONLY,
  B4_FA_ROSTER_SIZE,
  B4_FA_TRIPWIRES,
  B4_PART_RULES,
} from "../fixtures/b4-answer-samples";

/** B4's battle kit: the staged exam tables, gathered for the shared runners (test/helpers/bcd-battle.ts). */
export const KIT_B4: AnswerBoardKit = {
  id: "B4",
  points: B4_POINTS,
  scan: {
    fixtures: B4_FIXTURES,
    rosterSize: B4_ROSTER_SIZE,
    recordOnly: B4_RECORD_ONLY,
    recordOnlyCells: B4_RECORD_ONLY_CELLS,
    scoredCells: B4_SCORED_CELLS,
    passLine: B4_PASS_LINE,
    fpGate: B4_FP_GATE,
    exact: B4_EXACT,
    tripwires: B4_TRIPWIRES,
    lowInformation: B4_LOW_INFORMATION,
  },
  boundary: {
    inputs: B4_BOUNDARY_INPUTS,
    gateFailures: b4BoundaryGateFailures,
    viaRoute: new Set(["B-B4-20001-chars"]),
    gateIds: Object.keys(B4_BOUNDARY_GATES),
  },
  answer: {
    fixtures: B4_ANSWER_FIXTURES,
    rosterSize: B4_FA_ROSTER_SIZE,
    partRules: B4_PART_RULES,
    tripwires: B4_FA_TRIPWIRES,
    partsGroup: B4_FA_PARTS_GROUP,
    recordOnly: B4_FA_RECORD_ONLY,
  },
};
