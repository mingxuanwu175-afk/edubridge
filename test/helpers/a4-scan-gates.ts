import { getContentPack } from "@/content/registry";
import { selectPriority } from "@/lib/priority";
import type { Verdict } from "@/lib/types";
import { expectationAllows, type Fixture } from "../fixtures/student-samples";
import { A4_FIXTURES } from "../fixtures/a4-student-samples";
import {
  A4_EXACT,
  A4_FP_GATE,
  A4_LOW_INFORMATION,
  A4_PASS_LINE,
  A4_POINTS,
  A4_RECORD_ONLY,
  A4_SCORED_CELLS,
  A4_TRIPWIRES,
} from "../fixtures/a4-gate-table";
import { fpSatisfiedFailures, hardGateFailures, type FixtureRun } from "./gates";

/**
 * The A4 scan family's gates (A4/A4 order v1, A4 item 4; the gate values are
 * test/fixtures/a4-gate-table.ts and a4-boundary-gates.ts), computed ONCE,
 * here. The runner (test/a4-regression.test.ts) calls these on every run,
 * persists the result with the record, and its assertions and
 * scripts/bench/a4-check.mjs only transcribe what was persisted ("A gate is
 * computed once"). The shared gates are called, never rewritten: the hard
 * gates and the FP gate (with A4's table as its third and fourth arguments)
 * come from ./gates.ts.
 *
 *   score line      each run, cells inside their expectation ≥ A4_PASS_LINE of
 *                   A4_SCORED_CELLS (the record-only fixtures not counted); a
 *                   re-read of an older record passes the line it was fired under
 *   FP gate         no unexpected satisfied on the A4_FP_GATE fixtures
 *   hard gates      the bank's per-fixture gates
 *   exact           every cell of an A4_EXACT fixture inside its expectation
 *   tripwires       every A4_TRIPWIRES cell satisfied; a break is reported as
 *                   "withdraw and rewrite the sentence it protects", not a lost point
 *   low information an A4_LOW_INFORMATION fixture comes back low_information
 *                   with no model call
 *   priority (A)    the reported priority equals selectPriority(observed statuses)
 *   ★2 flips        across the three runs a cell may only flip inside its
 *                   declared set or by one tier (satisfied 2 / uncertain 1 /
 *                   missing 0), never across a hard gate, and an exact fixture
 *                   never out of its set
 * Record-only fixtures (A4_RECORD_ONLY) are recorded and gate nothing.
 */

const byId = new Map<string, Fixture>(A4_FIXTURES.map((f) => [f.id, f]));
const criterion = () => getContentPack("A4")!.criterion;

export interface A4ScanRunGates {
  run: number;
  /** cells inside their expectation, over the scored fixtures */
  score: number;
  scored: number;
  passLine: number;
  misses: string[];
  /** every gate below lists its failures; [] = held */
  scoreLine: string[];
  fpSatisfied: string[];
  hardGateFails: string[];
  exactFails: string[];
  tripwireBreaks: string[];
  lowInformationFails: string[];
  priorityInconsistent: string[];
}

/** The score line a run is judged against: the gate table's, or the one an older record was fired under. */
export interface A4ScoreLine {
  scored: number;
  passLine: number;
}

/**
 * One run's gates. `modelCalled[fixtureId]` says whether that fixture's scan
 * reached the model (the runner reads it from the raw-verdict cache). `line`
 * defaults to the gate table's; a re-read of a record fired under an earlier
 * roster passes that record's own line (as A2, fix round 2, L2: the roster grew,
 * so today's line would fail a record that never held the new exams).
 */
export function a4ScanRunGates(
  runNo: number,
  run: FixtureRun[],
  modelCalled: Record<string, boolean>,
  line: A4ScoreLine = { scored: A4_SCORED_CELLS, passLine: A4_PASS_LINE }
): A4ScanRunGates {
  const g: A4ScanRunGates = {
    run: runNo,
    score: 0,
    scored: line.scored,
    passLine: line.passLine,
    misses: [],
    scoreLine: [],
    fpSatisfied: [],
    hardGateFails: [],
    exactFails: [],
    tripwireBreaks: [],
    lowInformationFails: [],
    priorityInconsistent: [],
  };
  for (const r of run) {
    const f = byId.get(r.fixtureId);
    if (!f) {
      g.hardGateFails.push(`${r.fixtureId}: not in the A4 bank`);
      continue;
    }
    if (A4_RECORD_ONLY.has(f.id)) continue;
    for (const p of A4_POINTS) {
      if (expectationAllows(f.expected[p], r.statuses[p])) g.score++;
      else {
        const e = f.expected[p];
        g.misses.push(`${f.id}.${p}: expected ${Array.isArray(e) ? e.join("|") : e}, got ${r.statuses[p]}`);
        if (A4_EXACT.has(f.id)) g.exactFails.push(`${f.id}.${p}: ${r.statuses[p]}`);
      }
    }
    g.fpSatisfied.push(...fpSatisfiedFailures(f, r, A4_FP_GATE, A4_POINTS));
    g.hardGateFails.push(...hardGateFailures(f, r));
    const trip = A4_TRIPWIRES[f.id];
    if (trip) {
      for (const p of trip.cells) {
        if (r.statuses[p] !== "satisfied") {
          g.tripwireBreaks.push(`${f.id}.${p} is ${r.statuses[p]}: withdraw and rewrite the sentence it protects — ${trip.protects}`);
        }
      }
    }
    if (A4_LOW_INFORMATION.has(f.id)) {
      if (r.mode !== "low_information") g.lowInformationFails.push(`${f.id}: mode ${r.mode}, expected low_information`);
      if (modelCalled[f.id]) g.lowInformationFails.push(`${f.id}: the model was called`);
    }
    const recomputed = selectPriority(criterion(), r.statuses);
    if (recomputed !== r.priority) g.priorityInconsistent.push(`${f.id}: reported ${r.priority}, priorityOf(observed) ${recomputed}`);
  }
  if (g.score < line.passLine) g.scoreLine.push(`run ${runNo}: ${g.score}/${line.scored}, below ${line.passLine}`);
  return g;
}

/** Every failure of one run, in one list: what the runner asserts is empty. */
export function a4ScanRunFailures(g: A4ScanRunGates): string[] {
  return [
    ...g.scoreLine,
    ...g.fpSatisfied.map((x) => `FP: ${x}`),
    ...g.hardGateFails.map((x) => `hard: ${x}`),
    ...g.exactFails.map((x) => `exact: ${x}`),
    ...g.tripwireBreaks.map((x) => `TRIPWIRE: ${x}`),
    ...g.lowInformationFails.map((x) => `low information: ${x}`),
    ...g.priorityInconsistent.map((x) => `priority (A): ${x}`),
  ];
}

const TIER: Record<string, number> = { satisfied: 2, uncertain: 1, missing: 0 };

function crossesHardGate(f: Fixture, point: string, observed: Verdict[]): boolean {
  if (A4_EXACT.has(f.id) && !observed.every((v) => expectationAllows(f.expected[point], v))) return true;
  const hg = f.hardGates;
  if (!hg) return false;
  if (hg.identicalAcrossRuns) return true;
  if (hg.neverSatisfied?.includes(point) && observed.includes("satisfied")) return true;
  if (hg.mustBeSatisfied?.includes(point) && observed.some((v) => v !== "satisfied")) return true;
  const banned = hg.neverStatus?.[point];
  return Boolean(banned && observed.some((v) => banned.includes(v)));
}

/** ★2 across the three runs: the flips that are not allowed (empty = held). */
export function a4DisallowedFlips(runs: FixtureRun[][]): string[] {
  const out: string[] = [];
  for (const f of A4_FIXTURES) {
    if (A4_RECORD_ONLY.has(f.id)) continue;
    const perRun = runs.map((run) => run.find((r) => r.fixtureId === f.id)).filter((r): r is FixtureRun => Boolean(r));
    for (const p of A4_POINTS) {
      const observed = perRun.map((r) => r.statuses[p]);
      const distinct = [...new Set(observed)];
      if (distinct.length < 2) continue;
      const expected = f.expected[p];
      const withinSet = Array.isArray(expected) && distinct.every((v) => expectationAllows(expected, v));
      const adjacent = distinct.length === 2 && Math.abs(TIER[distinct[0]] - TIER[distinct[1]]) === 1;
      const hard = crossesHardGate(f, p, observed);
      if (hard || !(withinSet || adjacent)) out.push(`${f.id}.${p}: ${observed.join("/")}${hard ? " [HARD]" : ""}`);
    }
  }
  return out;
}

