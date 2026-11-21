import type { BoardKit } from "../helpers/bcd-kit";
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

/** C1's battle kit: the staged exam tables, gathered for the shared runners (test/helpers/bcd-battle.ts). */
export const KIT_C1: BoardKit = {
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
  // answer: added when the answer exams are re-issued with draftStatuses (the shared builder requires them)
};
