import type { AnswerBoardKit } from "../helpers/bcd-kit";
import { D1_FIXTURES } from "../fixtures/d1-student-samples";
import {
  D1_EXACT,
  D1_FP_GATE,
  D1_LOW_INFORMATION,
  D1_PASS_LINE,
  D1_POINTS,
  D1_RECORD_ONLY,
  D1_RECORD_ONLY_CELLS,
  D1_ROSTER_SIZE,
  D1_SCORED_CELLS,
  D1_TRIPWIRES,
} from "../fixtures/d1-gate-table";
import { D1_BOUNDARY_INPUTS } from "../fixtures/d1-boundary-inputs";
import { D1_BOUNDARY_GATES, d1BoundaryGateFailures } from "../fixtures/d1-boundary-gates";
import {
  D1_ANSWER_FIXTURES,
  D1_FA_PARTS_GROUP,
  D1_FA_RECORD_ONLY,
  D1_FA_ROSTER_SIZE,
  D1_FA_TRIPWIRES,
  D1_PART_RULES,
} from "../fixtures/d1-answer-samples";

/** D1's battle kit: the staged exam tables, gathered for the shared runners (test/helpers/bcd-battle.ts). */
export const KIT_D1: AnswerBoardKit = {
  id: "D1",
  points: D1_POINTS,
  scan: {
    fixtures: D1_FIXTURES,
    rosterSize: D1_ROSTER_SIZE,
    recordOnly: D1_RECORD_ONLY,
    recordOnlyCells: D1_RECORD_ONLY_CELLS,
    scoredCells: D1_SCORED_CELLS,
    passLine: D1_PASS_LINE,
    fpGate: D1_FP_GATE,
    exact: D1_EXACT,
    tripwires: D1_TRIPWIRES,
    lowInformation: D1_LOW_INFORMATION,
  },
  boundary: {
    inputs: D1_BOUNDARY_INPUTS,
    gateFailures: d1BoundaryGateFailures,
    viaRoute: new Set(["B-D1-20001-chars"]),
    gateIds: Object.keys(D1_BOUNDARY_GATES),
  },
  answer: {
    fixtures: D1_ANSWER_FIXTURES,
    rosterSize: D1_FA_ROSTER_SIZE,
    partRules: D1_PART_RULES,
    tripwires: D1_FA_TRIPWIRES,
    partsGroup: D1_FA_PARTS_GROUP,
    recordOnly: D1_FA_RECORD_ONLY,
  },
};
