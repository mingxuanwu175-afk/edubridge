import type { AnswerBoardKit } from "../helpers/bcd-kit";
import { D4_FIXTURES } from "../fixtures/d4-student-samples";
import {
  D4_EXACT,
  D4_FP_GATE,
  D4_LOW_INFORMATION,
  D4_PASS_LINE,
  D4_POINTS,
  D4_RECORD_ONLY,
  D4_RECORD_ONLY_CELLS,
  D4_ROSTER_SIZE,
  D4_SCORED_CELLS,
  D4_TRIPWIRES,
} from "../fixtures/d4-gate-table";
import { D4_BOUNDARY_INPUTS } from "../fixtures/d4-boundary-inputs";
import { D4_BOUNDARY_GATES, d4BoundaryGateFailures } from "../fixtures/d4-boundary-gates";
import {
  D4_ANSWER_FIXTURES,
  D4_FA_PARTS_GROUP,
  D4_FA_RECORD_ONLY,
  D4_FA_ROSTER_SIZE,
  D4_FA_TRIPWIRES,
  D4_PART_RULES,
} from "../fixtures/d4-answer-samples";

/** D4's battle kit: the staged exam tables, gathered for the shared runners (test/helpers/bcd-battle.ts). */
export const KIT_D4: AnswerBoardKit = {
  id: "D4",
  points: D4_POINTS,
  scan: {
    fixtures: D4_FIXTURES,
    rosterSize: D4_ROSTER_SIZE,
    recordOnly: D4_RECORD_ONLY,
    recordOnlyCells: D4_RECORD_ONLY_CELLS,
    scoredCells: D4_SCORED_CELLS,
    passLine: D4_PASS_LINE,
    fpGate: D4_FP_GATE,
    exact: D4_EXACT,
    tripwires: D4_TRIPWIRES,
    lowInformation: D4_LOW_INFORMATION,
  },
  boundary: {
    inputs: D4_BOUNDARY_INPUTS,
    gateFailures: d4BoundaryGateFailures,
    viaRoute: new Set(["B-D4-20001-chars"]),
    gateIds: Object.keys(D4_BOUNDARY_GATES),
  },
  answer: {
    fixtures: D4_ANSWER_FIXTURES,
    rosterSize: D4_FA_ROSTER_SIZE,
    partRules: D4_PART_RULES,
    tripwires: D4_FA_TRIPWIRES,
    partsGroup: D4_FA_PARTS_GROUP,
    recordOnly: D4_FA_RECORD_ONLY,
  },
};
