import type { AnswerBoardKit } from "../helpers/bcd-kit";
import { C1_FIXTURES } from "../fixtures/c1-student-samples";
import {
  C1_EXACT,
  C1_FP_GATE,
  C1_LOW_INFORMATION,
  C1_PASS_LINE,
  C1_POINTS,
  C1_RECORD_ONLY,
  C1_RECORD_ONLY_CELLS,
  C1_ROSTER_SIZE,
  C1_SCORED_CELLS,
  C1_TRIPWIRES,
} from "../fixtures/c1-gate-table";
import { C1_BOUNDARY_INPUTS } from "../fixtures/c1-boundary-inputs";
import { C1_BOUNDARY_GATES, c1BoundaryGateFailures } from "../fixtures/c1-boundary-gates";
import {
  C1_ANSWER_FIXTURES,
  C1_FA_PARTS_GROUP,
  C1_FA_RECORD_ONLY,
  C1_FA_ROSTER_SIZE,
  C1_FA_TRIPWIRES,
  C1_PART_RULES,
} from "../fixtures/c1-answer-samples";

/** C1's battle kit: the staged exam tables, gathered for the shared runners (test/helpers/bcd-battle.ts). */
export const KIT_C1: AnswerBoardKit = {
  id: "C1",
  points: C1_POINTS,
  scan: {
    fixtures: C1_FIXTURES,
    rosterSize: C1_ROSTER_SIZE,
    recordOnly: C1_RECORD_ONLY,
    recordOnlyCells: C1_RECORD_ONLY_CELLS,
    scoredCells: C1_SCORED_CELLS,
    passLine: C1_PASS_LINE,
    fpGate: C1_FP_GATE,
    exact: C1_EXACT,
    tripwires: C1_TRIPWIRES,
    lowInformation: C1_LOW_INFORMATION,
  },
  boundary: {
    inputs: C1_BOUNDARY_INPUTS,
    gateFailures: c1BoundaryGateFailures,
    viaRoute: new Set(["B-C1-20001-chars"]),
    gateIds: Object.keys(C1_BOUNDARY_GATES),
  },
  answer: {
    fixtures: C1_ANSWER_FIXTURES,
    rosterSize: C1_FA_ROSTER_SIZE,
    partRules: C1_PART_RULES,
    tripwires: C1_FA_TRIPWIRES,
    partsGroup: C1_FA_PARTS_GROUP,
    recordOnly: C1_FA_RECORD_ONLY,
  },
};
