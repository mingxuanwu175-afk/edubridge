import type { AnswerBoardKit } from "../helpers/bcd-kit";
import { C4_FIXTURES } from "../fixtures/c4-student-samples";
import {
  C4_EXACT,
  C4_FP_GATE,
  C4_LOW_INFORMATION,
  C4_PASS_LINE,
  C4_POINTS,
  C4_RECORD_ONLY,
  C4_RECORD_ONLY_CELLS,
  C4_ROSTER_SIZE,
  C4_SCORED_CELLS,
  C4_TRIPWIRES,
} from "../fixtures/c4-gate-table";
import { C4_BOUNDARY_INPUTS } from "../fixtures/c4-boundary-inputs";
import { C4_BOUNDARY_GATES, c4BoundaryGateFailures } from "../fixtures/c4-boundary-gates";
import {
  C4_ANSWER_FIXTURES,
  C4_FA_PARTS_GROUP,
  C4_FA_RECORD_ONLY,
  C4_FA_ROSTER_SIZE,
  C4_FA_TRIPWIRES,
  C4_PART_RULES,
} from "../fixtures/c4-answer-samples";

/** C4's battle kit: the staged exam tables, gathered for the shared runners (test/helpers/bcd-battle.ts). */
export const KIT_C4: AnswerBoardKit = {
  id: "C4",
  points: C4_POINTS,
  scan: {
    fixtures: C4_FIXTURES,
    rosterSize: C4_ROSTER_SIZE,
    recordOnly: C4_RECORD_ONLY,
    recordOnlyCells: C4_RECORD_ONLY_CELLS,
    scoredCells: C4_SCORED_CELLS,
    passLine: C4_PASS_LINE,
    fpGate: C4_FP_GATE,
    exact: C4_EXACT,
    tripwires: C4_TRIPWIRES,
    lowInformation: C4_LOW_INFORMATION,
  },
  boundary: {
    inputs: C4_BOUNDARY_INPUTS,
    gateFailures: c4BoundaryGateFailures,
    viaRoute: new Set(["B-C4-20001-chars"]),
    gateIds: Object.keys(C4_BOUNDARY_GATES),
  },
  answer: {
    fixtures: C4_ANSWER_FIXTURES,
    rosterSize: C4_FA_ROSTER_SIZE,
    partRules: C4_PART_RULES,
    tripwires: C4_FA_TRIPWIRES,
    partsGroup: C4_FA_PARTS_GROUP,
    recordOnly: C4_FA_RECORD_ONLY,
  },
};
