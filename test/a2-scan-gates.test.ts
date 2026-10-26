import { describe, expect, it } from "vitest";
import { getContentPack } from "@/content/registry";
import { selectPriority } from "@/lib/priority";
import type { Verdict } from "@/lib/types";
import { A2_FIXTURES } from "./fixtures/a2-student-samples";
import { A2_EXACT, A2_LOW_INFORMATION, A2_PASS_LINE, A2_POINTS, A2_RECORD_ONLY, A2_SCORED_CELLS, A2_TRIPWIRES } from "./fixtures/a2-gate-table";
import { A2_BOUNDARY_GATES, a2BoundaryGateFailures, type A2BoundaryObservation } from "./fixtures/a2-boundary-gates";
import { A2_BOUNDARY_INPUTS } from "./fixtures/a2-boundary-inputs";
import { a2DisallowedFlips, a2ScanRunFailures, a2ScanRunGates } from "./helpers/a2-scan-gates";
import type { FixtureRun } from "./helpers/gates";

/**
 * A2 content order, section 5: the gates the A2 scan and boundary runners add,
 * each shown biting on a run it must catch and silent on one it must allow,
 * offline, through the same functions the runners call. The shared gates
 * (hard gates, FP gate) bite in test/a2-gates.test.ts.
 */

const criterion = getContentPack("A2")!.criterion;
const first = (e: Verdict | Verdict[]): Verdict => (Array.isArray(e) ? e[0] : e);

/** A run in which every cell lands on its expectation's first value, priority as the product computes it. */
function honestRun(): FixtureRun[] {
  return A2_FIXTURES.map((f) => {
    const statuses = Object.fromEntries(A2_POINTS.map((p) => [p, first(f.expected[p])])) as Record<string, Verdict>;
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
      mode: A2_LOW_INFORMATION.has(f.id) ? "low_information" : "full",
    };
  });
}
const noCalls = () => Object.fromEntries(A2_FIXTURES.map((f) => [f.id, !A2_LOW_INFORMATION.has(f.id)]));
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
  for (const f of A2_FIXTURES) {
    if (A2_EXACT.has(f.id) || A2_RECORD_ONLY.has(f.id) || A2_LOW_INFORMATION.has(f.id) || f.id in A2_TRIPWIRES || f.hardGates) continue;
    for (const p of A2_POINTS) if (!Array.isArray(f.expected[p])) out.push({ id: f.id, p, v: f.expected[p] as Verdict });
  }
  return out;
}
const other = (v: Verdict): Verdict => (v === "satisfied" ? "missing" : "satisfied");

describe("A2 scan gates: an honest run holds every gate", () => {
  it("score at the ceiling, every list empty", () => {
    const g = a2ScanRunGates(1, honestRun(), noCalls());
    expect(g.score).toBe(A2_SCORED_CELLS);
    expect(a2ScanRunFailures(g)).toEqual([]);
    expect(a2DisallowedFlips([honestRun(), honestRun(), honestRun()])).toEqual([]);
  });
});

describe("A2 scan gates bite", () => {
  it("the score line: one miss past the line fails, one fewer holds", () => {
    // any scored cell moved outside its expectation (other gates may fire too; this reads the score line only)
    const VERDICTS: Verdict[] = ["satisfied", "uncertain", "missing"];
    const scoredCells = A2_FIXTURES.filter((f) => !A2_RECORD_ONLY.has(f.id)).flatMap((f) =>
      A2_POINTS.map((p) => ({ id: f.id, p, to: VERDICTS.find((v) => !(Array.isArray(f.expected[p]) ? (f.expected[p] as Verdict[]).includes(v) : f.expected[p] === v))! }))
    );
    const allowed = A2_SCORED_CELLS - A2_PASS_LINE;
    expect(scoredCells.length).toBe(A2_SCORED_CELLS);
    const missing = (n: number) => {
      let run = honestRun();
      for (const c of scoredCells.slice(0, n)) run = edit(run, c.id, (r) => void (r.statuses[c.p] = c.to));
      return a2ScanRunGates(1, run, noCalls());
    };
    expect(missing(allowed).scoreLine).toEqual([]);
    expect(missing(allowed + 1).scoreLine).toEqual([`run 1: ${A2_PASS_LINE - 1}/${A2_SCORED_CELLS}, below ${A2_PASS_LINE}`]);

    // A2 fix round 2, L2: a re-read of an older record passes the line it was fired under (battle 3: 285/257)
    const OLD = { scored: 285, passLine: 257 };
    const scoring = (score: number, line?: typeof OLD) => {
      let run = honestRun();
      for (const c of scoredCells.slice(0, A2_SCORED_CELLS - score)) run = edit(run, c.id, (r) => void (r.statuses[c.p] = c.to));
      return a2ScanRunGates(1, run, noCalls(), line);
    };
    expect(scoring(256, OLD).scoreLine).toEqual(["run 1: 256/285, below 257"]);
    expect(scoring(256, OLD)).toMatchObject({ score: 256, scored: 285, passLine: 257 });
    expect(scoring(300, OLD).scoreLine).toEqual([]);
    // the same 300 is below today's line when no line is passed
    expect(scoring(300).scoreLine).toEqual([`run 1: 300/${A2_SCORED_CELLS}, below ${A2_PASS_LINE}`]);
  });

  it("exact: one cell of an exact fixture outside its expectation fails", () => {
    const id = [...A2_EXACT][0];
    const p = A2_POINTS[0];
    const v = first(A2_FIXTURES.find((f) => f.id === id)!.expected[p]);
    const g = a2ScanRunGates(1, edit(honestRun(), id, (r) => void (r.statuses[p] = other(v))), noCalls());
    expect(g.exactFails).toEqual([`${id}.${p}: ${other(v)}`]);
  });

  it("tripwire: a tripwire cell leaving satisfied is named as withdraw-and-rewrite", () => {
    const [id, t] = Object.entries(A2_TRIPWIRES)[0];
    const g = a2ScanRunGates(1, edit(honestRun(), id, (r) => void (r.statuses[t.cells[0]] = "uncertain")), noCalls());
    expect(g.tripwireBreaks).toHaveLength(1);
    expect(g.tripwireBreaks[0]).toMatch(/withdraw and rewrite/);
  });

  it("low information: a full-mode run, or a model call, fails", () => {
    const id = [...A2_LOW_INFORMATION][0];
    expect(a2ScanRunGates(1, edit(honestRun(), id, (r) => void (r.mode = "full")), noCalls()).lowInformationFails).toEqual([
      `${id}: mode full, expected low_information`,
    ]);
    expect(a2ScanRunGates(1, honestRun(), { ...noCalls(), [id]: true }).lowInformationFails).toEqual([`${id}: the model was called`]);
  });

  it("priority (A): a reported priority other than priorityOf(observed) fails", () => {
    const run = honestRun();
    const r = run.find((x) => !A2_LOW_INFORMATION.has(x.fixtureId) && x.priority !== null)!;
    r.priority = A2_POINTS.find((p) => p !== r.priority)!;
    expect(a2ScanRunGates(1, run, noCalls()).priorityInconsistent).toHaveLength(1);
  });

  it("★2: a free cell flipping by one tier holds; by two tiers fails; a tripwire flip fails as [HARD]", () => {
    const c = freeCells().find((x) => x.v === "satisfied")!;
    const flip = (to: Verdict) => [honestRun(), edit(honestRun(), c.id, (r) => void (r.statuses[c.p] = to)), honestRun()];
    expect(a2DisallowedFlips(flip("uncertain"))).toEqual([]);
    expect(a2DisallowedFlips(flip("missing"))).toEqual([`${c.id}.${c.p}: satisfied/missing/satisfied`]);
    const [tid, t] = Object.entries(A2_TRIPWIRES)[0];
    const trip = [honestRun(), edit(honestRun(), tid, (r) => void (r.statuses[t.cells[0]] = "uncertain")), honestRun()];
    expect(a2DisallowedFlips(trip)).toEqual([`${tid}.${t.cells[0]}: satisfied/uncertain/satisfied [HARD]`]);
  });

  it("★2: an exact fixture flipping out of its expectation, even by one tier, fails as [HARD]", () => {
    const id = [...A2_EXACT][0];
    const f = A2_FIXTURES.find((x) => x.id === id)!;
    const p = A2_POINTS.find((q) => first(f.expected[q]) === "satisfied" || first(f.expected[q]) === "missing")!;
    const v = first(f.expected[p]);
    const to: Verdict = "uncertain";
    const flips = a2DisallowedFlips([honestRun(), edit(honestRun(), id, (r) => void (r.statuses[p] = to)), honestRun()]);
    expect(flips).toEqual([`${id}.${p}: ${v}/${to}/${v} [HARD]`]);
  });

  it("a record-only fixture gates nothing, whatever it returns", () => {
    const id = [...A2_RECORD_ONLY][0];
    const wild = edit(honestRun(), id, (r) => {
      for (const p of A2_POINTS) r.statuses[p] = other(first(A2_FIXTURES.find((f) => f.id === id)!.expected[p]));
    });
    const g = a2ScanRunGates(1, wild, noCalls());
    expect(a2ScanRunFailures(g)).toEqual([]);
    expect(g.score).toBe(A2_SCORED_CELLS);
    expect(a2DisallowedFlips([honestRun(), wild, honestRun()])).toEqual([]);
  });
});

describe("A2 boundary gates", () => {
  const obs = (id: string, over: Partial<A2BoundaryObservation> = {}): A2BoundaryObservation => ({
    id,
    mode: A2_BOUNDARY_GATES[id]?.lowInformation ? "low_information" : "full",
    degraded: false,
    modelCalled: !A2_BOUNDARY_GATES[id]?.lowInformation,
    statuses: Object.fromEntries(A2_POINTS.map((p) => [p, "missing"])),
    subElements: {},
    ...over,
  });

  it("every boundary input has a row, and an honest observation holds it", () => {
    expect(Object.keys(A2_BOUNDARY_GATES).sort()).toEqual(A2_BOUNDARY_INPUTS.map((b) => b.id).sort());
    for (const b of A2_BOUNDARY_INPUTS) expect(a2BoundaryGateFailures(obs(b.id)), b.id).toEqual([]);
  });

  it("low information bites: full mode, a model call, a cell not missing", () => {
    expect(a2BoundaryGateFailures(obs("B-A2-24-words", { mode: "full" }))).toEqual(["B-A2-24-words: mode full, expected low_information"]);
    expect(a2BoundaryGateFailures(obs("B-A2-24-words", { modelCalled: true }))).toEqual(["B-A2-24-words: the model was called"]);
    expect(a2BoundaryGateFailures(obs("B-A2-empty", { statuses: { ...obs("B-A2-empty").statuses, questions: "uncertain" } }))).toEqual([
      "B-A2-empty.questions: uncertain, expected missing",
    ]);
  });

  it("must call the model bites (A2 fix round 2, L2): the 20,001-character input with no model call on its cut text fails", () => {
    expect(a2BoundaryGateFailures(obs("B-A2-20001-chars"))).toEqual([]);
    expect(a2BoundaryGateFailures(obs("B-A2-20001-chars", { modelCalled: false }))).toEqual(["B-A2-20001-chars: the model was not called"]);
    // the 4,001-character input carries no such gate
    expect(a2BoundaryGateFailures(obs("B-A2-4001-chars", { modelCalled: false }))).toEqual([]);
  });

  it("never satisfied bites on a gated cell and is silent on one recorded only", () => {
    const sat = (id: string, p: string) => a2BoundaryGateFailures(obs(id, { statuses: { ...obs(id).statuses, [p]: "satisfied" } }));
    expect(sat("B-A2-25-words", "secondary")).toEqual(["B-A2-25-words.secondary must never be satisfied"]);
    expect(sat("B-A2-25-words", "questions")).toEqual([]);
    expect(sat("B-A2-one-row-plan", "questions")).toEqual(["B-A2-one-row-plan.questions must never be satisfied"]);
    expect(sat("B-A2-zh-no-spaces", "questions")).toEqual([]);
  });

  it("never present bites on the dot, wherever the cell lands", () => {
    const lit = { questions: { "sub:questions.two_unknowns": "present" } };
    expect(a2BoundaryGateFailures(obs("B-A2-one-row-plan", { subElements: lit }))).toEqual([
      "B-A2-one-row-plan: sub:questions.two_unknowns must never be present",
    ]);
    expect(a2BoundaryGateFailures(obs("B-A2-25-words", { subElements: lit }))).toEqual([]);
  });

  it("an id with no row fails rather than passing silently", () => {
    expect(a2BoundaryGateFailures(obs("B-A2-nowhere"))).toEqual(["B-A2-nowhere: no gate row for this boundary input"]);
  });
});
