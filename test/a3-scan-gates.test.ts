import { describe, expect, it } from "vitest";
import { getContentPack } from "@/content/registry";
import { selectPriority } from "@/lib/priority";
import type { Verdict } from "@/lib/types";
import { A3_FIXTURES } from "./fixtures/a3-student-samples";
import { A3_EXACT, A3_LOW_INFORMATION, A3_PASS_LINE, A3_POINTS, A3_RECORD_ONLY, A3_SCORED_CELLS, A3_TRIPWIRES } from "./fixtures/a3-gate-table";
import { A3_BOUNDARY_GATES } from "./fixtures/a3-boundary-gates";
import { A3_BOUNDARY_INPUTS } from "./fixtures/a3-boundary-inputs";
import { a3BoundaryGateFailures, a3DisallowedFlips, a3ScanRunFailures, a3ScanRunGates, type A3BoundaryObservation } from "./helpers/a3-scan-gates";
import type { FixtureRun } from "./helpers/gates";

/**
 * The gates the A3 scan and boundary runners add (modelled on
 * test/a2-scan-gates.test.ts), each shown biting on a run it must catch and
 * silent on one it must allow, offline, through the same functions the runners
 * call. Written before the first A3 battle fires.
 */

const criterion = getContentPack("A3")!.criterion;
const first = (e: Verdict | Verdict[]): Verdict => (Array.isArray(e) ? e[0] : e);

/** A run in which every cell lands on its expectation's first value, priority as the product computes it. */
function honestRun(): FixtureRun[] {
  return A3_FIXTURES.map((f) => {
    const statuses = Object.fromEntries(A3_POINTS.map((p) => [p, first(f.expected[p])])) as Record<string, Verdict>;
    return {
      fixtureId: f.id,
      statuses,
      reasonCodes: {},
      causes: {},
      rationaleKeys: {},
      rationales: {},
      subElements: {},
      priority: selectPriority(criterion, statuses),
      degraded: false,
      mode: A3_LOW_INFORMATION.has(f.id) ? "low_information" : "full",
    };
  });
}
const noCalls = () => Object.fromEntries(A3_FIXTURES.map((f) => [f.id, !A3_LOW_INFORMATION.has(f.id)]));
const edit = (run: FixtureRun[], id: string, change: (r: FixtureRun) => void) => {
  const out = structuredClone(run);
  const r = out.find((x) => x.fixtureId === id)!;
  change(r);
  r.priority = selectPriority(criterion, r.statuses);
  return out;
};
/** A cell that is free to move: not exact, not a tripwire, not hard-gated, not record-only, single-valued. */
function freeCells(): Array<{ id: string; p: string; v: Verdict }> {
  const out: Array<{ id: string; p: string; v: Verdict }> = [];
  for (const f of A3_FIXTURES) {
    if (A3_EXACT.has(f.id) || A3_RECORD_ONLY.has(f.id) || A3_LOW_INFORMATION.has(f.id) || f.id in A3_TRIPWIRES || f.hardGates) continue;
    for (const p of A3_POINTS) if (!Array.isArray(f.expected[p])) out.push({ id: f.id, p, v: f.expected[p] as Verdict });
  }
  return out;
}
const other = (v: Verdict): Verdict => (v === "satisfied" ? "missing" : "satisfied");

describe("A3 scan gates: an honest run holds every gate", () => {
  it("score at the ceiling, every list empty", () => {
    const g = a3ScanRunGates(1, honestRun(), noCalls());
    expect(g.score).toBe(A3_SCORED_CELLS);
    expect(a3ScanRunFailures(g)).toEqual([]);
    expect(a3DisallowedFlips([honestRun(), honestRun(), honestRun()])).toEqual([]);
  });
});

describe("A3 scan gates bite", () => {
  it("the score line: one miss past the line fails, one fewer holds", () => {
    // any scored cell moved outside its expectation (other gates may fire too; this reads the score line only)
    const VERDICTS: Verdict[] = ["satisfied", "uncertain", "missing"];
    const scoredCells = A3_FIXTURES.filter((f) => !A3_RECORD_ONLY.has(f.id)).flatMap((f) =>
      A3_POINTS.map((p) => ({ id: f.id, p, to: VERDICTS.find((v) => !(Array.isArray(f.expected[p]) ? (f.expected[p] as Verdict[]).includes(v) : f.expected[p] === v))! }))
    );
    const allowed = A3_SCORED_CELLS - A3_PASS_LINE;
    expect(scoredCells.length).toBe(A3_SCORED_CELLS);
    const missing = (n: number) => {
      let run = honestRun();
      for (const c of scoredCells.slice(0, n)) run = edit(run, c.id, (r) => void (r.statuses[c.p] = c.to));
      return a3ScanRunGates(1, run, noCalls());
    };
    expect(missing(allowed).scoreLine).toEqual([]);
    expect(missing(allowed + 1).scoreLine).toEqual([`run 1: ${A3_PASS_LINE - 1}/${A3_SCORED_CELLS}, below ${A3_PASS_LINE}`]);
  });

  it("exact: one cell of an exact fixture outside its expectation fails", () => {
    const id = [...A3_EXACT][0];
    const p = A3_POINTS[0];
    const v = first(A3_FIXTURES.find((f) => f.id === id)!.expected[p]);
    const g = a3ScanRunGates(1, edit(honestRun(), id, (r) => void (r.statuses[p] = other(v))), noCalls());
    expect(g.exactFails).toEqual([`${id}.${p}: ${other(v)}`]);
  });

  it("tripwire: a tripwire cell leaving satisfied is named as withdraw-and-rewrite", () => {
    const [id, t] = Object.entries(A3_TRIPWIRES)[0];
    const g = a3ScanRunGates(1, edit(honestRun(), id, (r) => void (r.statuses[t.cells[0]] = "uncertain")), noCalls());
    expect(g.tripwireBreaks).toHaveLength(1);
    expect(g.tripwireBreaks[0]).toMatch(/withdraw and rewrite/);
  });

  it("low information: a full-mode run, or a model call, fails", () => {
    const id = [...A3_LOW_INFORMATION][0];
    expect(a3ScanRunGates(1, edit(honestRun(), id, (r) => void (r.mode = "full")), noCalls()).lowInformationFails).toEqual([
      `${id}: mode full, expected low_information`,
    ]);
    expect(a3ScanRunGates(1, honestRun(), { ...noCalls(), [id]: true }).lowInformationFails).toEqual([`${id}: the model was called`]);
  });

  it("priority (A): a reported priority other than priorityOf(observed) fails", () => {
    const run = honestRun();
    const r = run.find((x) => !A3_LOW_INFORMATION.has(x.fixtureId) && x.priority !== null)!;
    r.priority = A3_POINTS.find((p) => p !== r.priority)!;
    expect(a3ScanRunGates(1, run, noCalls()).priorityInconsistent).toHaveLength(1);
  });

  it("★2: a free cell flipping by one tier holds; by two tiers fails; a tripwire flip fails as [HARD]", () => {
    const c = freeCells().find((x) => x.v === "satisfied")!;
    const flip = (to: Verdict) => [honestRun(), edit(honestRun(), c.id, (r) => void (r.statuses[c.p] = to)), honestRun()];
    expect(a3DisallowedFlips(flip("uncertain"))).toEqual([]);
    expect(a3DisallowedFlips(flip("missing"))).toEqual([`${c.id}.${c.p}: satisfied/missing/satisfied`]);
    const [tid, t] = Object.entries(A3_TRIPWIRES)[0];
    const trip = [honestRun(), edit(honestRun(), tid, (r) => void (r.statuses[t.cells[0]] = "uncertain")), honestRun()];
    expect(a3DisallowedFlips(trip)).toEqual([`${tid}.${t.cells[0]}: satisfied/uncertain/satisfied [HARD]`]);
  });

  it("★2: an exact fixture flipping out of its expectation, even by one tier, fails as [HARD]", () => {
    const id = [...A3_EXACT][0];
    const f = A3_FIXTURES.find((x) => x.id === id)!;
    const p = A3_POINTS.find((q) => first(f.expected[q]) === "satisfied" || first(f.expected[q]) === "missing")!;
    const v = first(f.expected[p]);
    const to: Verdict = "uncertain";
    const flips = a3DisallowedFlips([honestRun(), edit(honestRun(), id, (r) => void (r.statuses[p] = to)), honestRun()]);
    expect(flips).toEqual([`${id}.${p}: ${v}/${to}/${v} [HARD]`]);
  });

  it("A3 declares no record-only fixture, so every fixture is scored", () => {
    expect(A3_RECORD_ONLY.size).toBe(0);
  });
});

describe("A3 boundary gates", () => {
  const obs = (id: string, over: Partial<A3BoundaryObservation> = {}): A3BoundaryObservation => ({
    id,
    mode: A3_BOUNDARY_GATES[id]?.lowInformation ? "low_information" : "full",
    degraded: false,
    modelCalled: !A3_BOUNDARY_GATES[id]?.lowInformation,
    statuses: Object.fromEntries(A3_POINTS.map((p) => [p, "missing"])),
    subElements: {},
    ...over,
  });

  it("every boundary input has a row, and an honest observation holds it", () => {
    expect(Object.keys(A3_BOUNDARY_GATES).sort()).toEqual(A3_BOUNDARY_INPUTS.map((b) => b.id).sort());
    for (const b of A3_BOUNDARY_INPUTS) expect(a3BoundaryGateFailures(obs(b.id)), b.id).toEqual([]);
  });

  it("low information bites on A3's four checkpoints: full mode, a model call, a cell not missing", () => {
    expect(a3BoundaryGateFailures(obs("B-A3-24-words", { mode: "full" }))).toEqual(["B-A3-24-words: mode full, expected low_information"]);
    expect(a3BoundaryGateFailures(obs("B-A3-24-words", { modelCalled: true }))).toEqual(["B-A3-24-words: the model was called"]);
    expect(a3BoundaryGateFailures(obs("B-A3-empty", { statuses: { ...obs("B-A3-empty").statuses, inspiration: "uncertain" } }))).toEqual([
      "B-A3-empty.inspiration: uncertain, expected missing",
    ]);
  });

  it("must call the model bites on both cap inputs", () => {
    for (const id of ["B-A3-20000-chars", "B-A3-20001-chars"]) {
      expect(a3BoundaryGateFailures(obs(id, { modelCalled: false }))).toEqual([`${id}: the model was not called`]);
    }
  });

  it("never satisfied bites on a gated cell and is silent on one recorded only", () => {
    const sat = (id: string, p: string) => a3BoundaryGateFailures(obs(id, { statuses: { ...obs(id).statuses, [p]: "satisfied" } }));
    expect(sat("B-A3-25-words", "analysis")).toEqual(["B-A3-25-words.analysis must never be satisfied"]);
    expect(sat("B-A3-25-words", "inspiration")).toEqual([]);
    expect(sat("B-A3-zh-no-spaces", "products")).toEqual([]);
  });

  it("never present bites on the dot", () => {
    const o = obs("B-A3-one-product-short", { subElements: { products: { "sub:products.two_named": "present" } } });
    expect(a3BoundaryGateFailures(o)).toEqual(["B-A3-one-product-short: sub:products.two_named must never be present"]);
  });

  it("a boundary input with no row fails", () => {
    expect(a3BoundaryGateFailures(obs("B-A3-nope"))).toEqual(["B-A3-nope: no gate row for this boundary input"]);
  });
});
