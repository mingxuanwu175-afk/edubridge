import type { AnswerBoardKit } from "../helpers/bcd-kit";
import { B1_FIXTURES } from "../fixtures/b1-student-samples";
import {
  B1_EXACT,
  B1_FP_GATE,
  B1_LOW_INFORMATION,
  B1_PASS_LINE,
  B1_POINTS,
  B1_RECORD_ONLY,
  B1_RECORD_ONLY_CELLS,
  B1_ROSTER_SIZE,
  B1_SCORED_CELLS,
  B1_TRIPWIRES,
} from "../fixtures/b1-gate-table";
import { B1_BOUNDARY_INPUTS } from "../fixtures/b1-boundary-inputs";
import { B1_BOUNDARY_GATES, b1BoundaryGateFailures } from "../fixtures/b1-boundary-gates";
import {
  B1_ANSWER_FIXTURES,
  B1_FA_PARTS_GROUP,
  B1_FA_RECORD_ONLY,
  B1_FA_ROSTER_SIZE,
  B1_FA_TRIPWIRES,
  B1_PART_RULES,
} from "../fixtures/b1-answer-samples";

/** B1's battle kit: the staged exam tables, gathered for the shared runners (test/helpers/bcd-battle.ts). */
export const KIT_B1: AnswerBoardKit = {
  id: "B1",
  points: B1_POINTS,
  scan: {
    fixtures: B1_FIXTURES,
    rosterSize: B1_ROSTER_SIZE,
    recordOnly: B1_RECORD_ONLY,
    recordOnlyCells: B1_RECORD_ONLY_CELLS,
    scoredCells: B1_SCORED_CELLS,
    passLine: B1_PASS_LINE,
    fpGate: B1_FP_GATE,
    exact: B1_EXACT,
    tripwires: B1_TRIPWIRES,
    lowInformation: B1_LOW_INFORMATION,
  },
  boundary: {
    inputs: B1_BOUNDARY_INPUTS,
    gateFailures: b1BoundaryGateFailures,
    viaRoute: new Set(["B-B1-20001-chars"]),
    gateIds: Object.keys(B1_BOUNDARY_GATES),
  },
  answer: {
    fixtures: B1_ANSWER_FIXTURES,
    rosterSize: B1_FA_ROSTER_SIZE,
    partRules: B1_PART_RULES,
    tripwires: B1_FA_TRIPWIRES,
    partsGroup: B1_FA_PARTS_GROUP,
    recordOnly: B1_FA_RECORD_ONLY,
  },
};
