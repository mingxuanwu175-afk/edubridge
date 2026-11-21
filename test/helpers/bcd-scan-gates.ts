import { getContentPack } from "@/content/registry";
import { selectPriority } from "@/lib/priority";
import type { Verdict } from "@/lib/types";
import { expectationAllows, type Fixture } from "../fixtures/student-samples";
import { fpSatisfiedFailures, hardGateFailures, type FixtureRun } from "./gates";
import type { BoardKit } from "./bcd-kit";

/**
 * The scan family's gates for the B, C and D boards (the architect's order of
 * 2026-11-21), computed ONCE, here, from a board's kit. The runner persists the
 * result with the record; its assertions and the ledger only transcribe it ("A
 * gate is computed once"). The shared gates are called, never rewritten: the
 * hard gates and the FP gate (with the board's table as their third and fourth
 * arguments) come from ./gates.ts. The same gates as a4-scan-gates.ts, with one
 * addition the exam generator added: single record-only CELLS (a fixture's
 * cell that is recorded and scored and gated by nothing).
 *
 *   score line      each run, cells inside their expectation ≥ passLine of scoredCells
 *   FP gate         no unexpected satisfied on the fpGate fixtures
 *   hard gates      the bank's per-fixture gates
 *   exact           every cell of an exact fixture inside its expectation
 *   tripwires       every tripwire cell satisfied; a break is reported as "withdraw
 *                   and rewrite the sentence it protects", not a lost point
 *   low information a lowInformation fixture comes back low_information with no model call
 *   priority (A)    the reported priority equals selectPriority(observed statuses)
 *   ★2 flips        across the runs a cell may only flip inside its declared set or by
 *                   one tier, never across a hard gate; with one run there is nothing to compare
 */

export interface ScanRunGates {
  run: number;
  score: number;
  scored: number;
  passLine: number;
  misses: string[];
  scoreLine: string[];
  fpSatisfied: string[];
  hardGateFails: string[];
  exactFails: string[];
  tripwireBreaks: string[];
  lowInformationFails: string[];
  priorityInconsistent: string[];
}

const criterionOf = (kit: BoardKit) => getContentPack(kit.id)!.criterion;
const isRecordOnlyCell = (kit: BoardKit, fixtureId: string, point: string) => (kit.scan.recordOnlyCells[fixtureId] ?? []).includes(point);

export function scanRunGates(kit: BoardKit, runNo: number, run: FixtureRun[], modelCalled: Record<string, boolean>): ScanRunGates {
  const s = kit.scan;
  const byId = new Map<string, Fixture>(s.fixtures.map((f) => [f.id, f]));
  const g: ScanRunGates = {
    run: runNo,
    score: 0,
    scored: s.scoredCells,
    passLine: s.passLine,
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
      g.hardGateFails.push(`${r.fixtureId}: not in the ${kit.id} bank`);
      continue;
    }
    if (s.recordOnly.has(f.id)) continue;
    for (const p of kit.points) {
      if (isRecordOnlyCell(kit, f.id, p)) continue;
      if (expectationAllows(f.expected[p], r.statuses[p])) g.score++;
      else {
        const e = f.expected[p];
        g.misses.push(`${f.id}.${p}: expected ${Array.isArray(e) ? e.join("|") : e}, got ${r.statuses[p]}`);
        if (s.exact.has(f.id)) g.exactFails.push(`${f.id}.${p}: ${r.statuses[p]}`);
      }
    }
    g.fpSatisfied.push(...fpSatisfiedFailures(f, r, s.fpGate, kit.points));
    g.hardGateFails.push(...hardGateFailures(f, r));
    const trip = s.tripwires[f.id];
    if (trip) {
      for (const p of trip.cells) {
        if (r.statuses[p] !== "satisfied") g.tripwireBreaks.push(`${f.id}.${p} is ${r.statuses[p]}: withdraw and rewrite the sentence it protects — ${trip.protects}`);
      }
    }
    if (s.lowInformation.has(f.id)) {
      if (r.mode !== "low_information") g.lowInformationFails.push(`${f.id}: mode ${r.mode}, expected low_information`);
      if (modelCalled[f.id]) g.lowInformationFails.push(`${f.id}: the model was called`);
    }
    const recomputed = selectPriority(criterionOf(kit), r.statuses);
    if (recomputed !== r.priority) g.priorityInconsistent.push(`${f.id}: reported ${r.priority}, priorityOf(observed) ${recomputed}`);
  }
  if (g.score < s.passLine) g.scoreLine.push(`run ${runNo}: ${g.score}/${s.scoredCells}, below ${s.passLine}`);
  return g;
}

/** Every failure of one run, in one list: what the runner asserts is empty. */
export function scanRunFailures(g: ScanRunGates): string[] {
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

function crossesHardGate(kit: BoardKit, f: Fixture, point: string, observed: Verdict[]): boolean {
  if (kit.scan.exact.has(f.id) && !observed.every((v) => expectationAllows(f.expected[point], v))) return true;
  const hg = f.hardGates;
  if (!hg) return false;
  if (hg.identicalAcrossRuns) return true;
  if (hg.neverSatisfied?.includes(point) && observed.includes("satisfied")) return true;
  if (hg.mustBeSatisfied?.includes(point) && observed.some((v) => v !== "satisfied")) return true;
  const banned = hg.neverStatus?.[point];
  return Boolean(banned && observed.some((v) => banned.includes(v)));
}

/** ★2 across the runs: the flips that are not allowed (empty = held; always empty for one run). */
export function disallowedFlips(kit: BoardKit, runs: FixtureRun[][]): string[] {
  const out: string[] = [];
  for (const f of kit.scan.fixtures) {
    if (kit.scan.recordOnly.has(f.id)) continue;
    const perRun = runs.map((run) => run.find((r) => r.fixtureId === f.id)).filter((r): r is FixtureRun => Boolean(r));
    for (const p of kit.points) {
      if (isRecordOnlyCell(kit, f.id, p)) continue;
      const observed = perRun.map((r) => r.statuses[p]);
      const distinct = [...new Set(observed)];
      if (distinct.length < 2) continue;
      const expected = f.expected[p];
      const withinSet = Array.isArray(expected) && distinct.every((v) => expectationAllows(expected, v));
      const adjacent = distinct.length === 2 && Math.abs(TIER[distinct[0]] - TIER[distinct[1]]) === 1;
      const hard = crossesHardGate(kit, f, p, observed);
      if (hard || !(withinSet || adjacent)) out.push(`${f.id}.${p}: ${observed.join("/")}${hard ? " [HARD]" : ""}`);
    }
  }
  return out;
}
