import type { AnswerBoardKit } from "../helpers/bcd-kit";
import { D2_FIXTURES } from "../fixtures/d2-student-samples";
import {
  D2_EXACT,
  D2_FP_GATE,
  D2_LOW_INFORMATION,
  D2_PASS_LINE,
  D2_POINTS,
  D2_RECORD_ONLY,
  D2_RECORD_ONLY_CELLS,
  D2_ROSTER_SIZE,
  D2_SCORED_CELLS,
  D2_TRIPWIRES,
} from "../fixtures/d2-gate-table";
import { D2_BOUNDARY_INPUTS } from "../fixtures/d2-boundary-inputs";
import { D2_BOUNDARY_GATES, d2BoundaryGateFailures } from "../fixtures/d2-boundary-gates";
import {
  D2_ANSWER_FIXTURES,
  D2_FA_PARTS_GROUP,
  D2_FA_RECORD_ONLY,
  D2_FA_ROSTER_SIZE,
  D2_FA_TRIPWIRES,
  D2_PART_RULES,
} from "../fixtures/d2-answer-samples";

/** D2's battle kit: the staged exam tables, gathered for the shared runners (test/helpers/bcd-battle.ts). */
export const KIT_D2: AnswerBoardKit = {
  id: "D2",
  points: D2_POINTS,
  scan: {
    fixtures: D2_FIXTURES,
    rosterSize: D2_ROSTER_SIZE,
    recordOnly: D2_RECORD_ONLY,
    recordOnlyCells: D2_RECORD_ONLY_CELLS,
    scoredCells: D2_SCORED_CELLS,
    passLine: D2_PASS_LINE,
    fpGate: D2_FP_GATE,
    exact: D2_EXACT,
    tripwires: D2_TRIPWIRES,
    lowInformation: D2_LOW_INFORMATION,
  },
  boundary: {
    inputs: D2_BOUNDARY_INPUTS,
    gateFailures: d2BoundaryGateFailures,
    viaRoute: new Set(["B-D2-20001-chars"]),
    gateIds: Object.keys(D2_BOUNDARY_GATES),
  },
  answer: {
    fixtures: D2_ANSWER_FIXTURES,
    rosterSize: D2_FA_ROSTER_SIZE,
    partRules: D2_PART_RULES,
    tripwires: D2_FA_TRIPWIRES,
    partsGroup: D2_FA_PARTS_GROUP,
    recordOnly: D2_FA_RECORD_ONLY,
  },
};
