import type { BoardKit } from "../helpers/bcd-kit";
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

/** D3's battle kit: the staged exam tables, gathered for the shared runners (test/helpers/bcd-battle.ts). */
export const KIT_D3: BoardKit = {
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
  // answer: added when the answer exams are re-issued with draftStatuses (the shared builder requires them)
};
