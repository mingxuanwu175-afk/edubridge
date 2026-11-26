import type { AnswerBoardKit } from "../helpers/bcd-kit";
import { C5_FIXTURES } from "../fixtures/c5-student-samples";
import {
  C5_EXACT,
  C5_FP_GATE,
  C5_LOW_INFORMATION,
  C5_PASS_LINE,
  C5_POINTS,
  C5_RECORD_ONLY,
  C5_RECORD_ONLY_CELLS,
  C5_ROSTER_SIZE,
  C5_SCORED_CELLS,
  C5_TRIPWIRES,
} from "../fixtures/c5-gate-table";
import { C5_BOUNDARY_INPUTS } from "../fixtures/c5-boundary-inputs";
import { C5_BOUNDARY_GATES, c5BoundaryGateFailures } from "../fixtures/c5-boundary-gates";
import {
  C5_ANSWER_FIXTURES,
  C5_FA_PARTS_GROUP,
  C5_FA_RECORD_ONLY,
  C5_FA_ROSTER_SIZE,
  C5_FA_TRIPWIRES,
  C5_PART_RULES,
} from "../fixtures/c5-answer-samples";

/**
 * C5's battle kit: the staged exam tables (TEXT PART ONLY, draft, not approved), gathered for the shared
 * runners (test/helpers/bcd-battle.ts). The picture fixtures, and with them every positive control and
 * every tripwire, follow in a separate batch; until then this kit's tripwire tables are empty.
 */
export const KIT_C5: AnswerBoardKit = {
  id: "C5",
  points: C5_POINTS,
  scan: {
    fixtures: C5_FIXTURES,
    rosterSize: C5_ROSTER_SIZE,
    recordOnly: C5_RECORD_ONLY,
    recordOnlyCells: C5_RECORD_ONLY_CELLS,
    scoredCells: C5_SCORED_CELLS,
    passLine: C5_PASS_LINE,
    fpGate: C5_FP_GATE,
    exact: C5_EXACT,
    tripwires: C5_TRIPWIRES,
    lowInformation: C5_LOW_INFORMATION,
  },
  boundary: {
    inputs: C5_BOUNDARY_INPUTS,
    gateFailures: c5BoundaryGateFailures,
    viaRoute: new Set(["B-C5-20001-chars"]),
    gateIds: Object.keys(C5_BOUNDARY_GATES),
  },
  answer: {
    fixtures: C5_ANSWER_FIXTURES,
    rosterSize: C5_FA_ROSTER_SIZE,
    partRules: C5_PART_RULES,
    tripwires: C5_FA_TRIPWIRES,
    partsGroup: C5_FA_PARTS_GROUP,
    recordOnly: C5_FA_RECORD_ONLY,
    causeRecordOnlyPoints: new Set(["whole_solution", "details"]),
  },
};
