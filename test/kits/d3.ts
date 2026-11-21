import type { AnswerBoardKit } from "../helpers/bcd-kit";
import { D3_FIXTURES } from "../fixtures/d3-student-samples";
import {
  D3_EXACT,
  D3_FP_GATE,
  D3_LOW_INFORMATION,
  D3_PASS_LINE,
  D3_POINTS,
  D3_RECORD_ONLY,
  D3_RECORD_ONLY_CELLS,
  D3_ROSTER_SIZE,
  D3_SCORED_CELLS,
  D3_TRIPWIRES,
} from "../fixtures/d3-gate-table";
import { D3_BOUNDARY_INPUTS } from "../fixtures/d3-boundary-inputs";
import { D3_BOUNDARY_GATES, d3BoundaryGateFailures } from "../fixtures/d3-boundary-gates";
import {
  D3_ANSWER_FIXTURES,
  D3_FA_PARTS_GROUP,
  D3_FA_RECORD_ONLY,
  D3_FA_ROSTER_SIZE,
  D3_FA_TRIPWIRES,
  D3_PART_RULES,
} from "../fixtures/d3-answer-samples";

/** D3's battle kit: the staged exam tables, gathered for the shared runners (test/helpers/bcd-battle.ts). */
export const KIT_D3: AnswerBoardKit = {
  id: "D3",
  points: D3_POINTS,
  scan: {
    fixtures: D3_FIXTURES,
    rosterSize: D3_ROSTER_SIZE,
    recordOnly: D3_RECORD_ONLY,
    recordOnlyCells: D3_RECORD_ONLY_CELLS,
    scoredCells: D3_SCORED_CELLS,
    passLine: D3_PASS_LINE,
    fpGate: D3_FP_GATE,
    exact: D3_EXACT,
    tripwires: D3_TRIPWIRES,
    lowInformation: D3_LOW_INFORMATION,
  },
  boundary: {
    inputs: D3_BOUNDARY_INPUTS,
    gateFailures: d3BoundaryGateFailures,
    viaRoute: new Set(["B-D3-20001-chars"]),
    gateIds: Object.keys(D3_BOUNDARY_GATES),
  },
  answer: {
    fixtures: D3_ANSWER_FIXTURES,
    rosterSize: D3_FA_ROSTER_SIZE,
    partRules: D3_PART_RULES,
    tripwires: D3_FA_TRIPWIRES,
    partsGroup: D3_FA_PARTS_GROUP,
    recordOnly: D3_FA_RECORD_ONLY,
  },
};
