import { describe, expect, it } from "vitest";
import { guardedPack } from "./helpers/all-packs";
import { selectPriority } from "@/lib/priority";
import type { Verdict } from "@/lib/types";
import { expectationAllows } from "./fixtures/student-samples";
import type { FixtureRun } from "./helpers/gates";
import type { BoardKit } from "./helpers/bcd-kit";
import { disallowedFlips, scanRunFailures, scanRunGates } from "./helpers/bcd-scan-gates";
import { answerGateFailures, isFalseGreen, isTripwireBreak, type AnswerObservation } from "./helpers/bcd-answer-gates";
import { answerRequest } from "./helpers/bcd-answer-request";
import { KIT_B1 } from "./kits/b1";
import { KIT_B2 } from "./kits/b2";
import { KIT_B3 } from "./kits/b3";
import { KIT_B4 } from "./kits/b4";
import { KIT_C1 } from "./kits/c1";
import { KIT_C4 } from "./kits/c4";
import { KIT_D1 } from "./kits/d1";
import { KIT_D2 } from "./kits/d2";
import { KIT_D3 } from "./kits/d3";
import { KIT_D4 } from "./kits/d4";

/**
 * The gates the B, C and D battles share, each shown biting on a run it must
 * catch and silent on one it must allow, offline, through the same functions the
 * runners call (test/helpers/bcd-*.ts); and the exam sets checked against the
 * packs they will be fired at. Written before the first B battle fires. Add a
 * board's kit to KITS when it lands.
 */

// F12: the staged C photo boards' kits, picked up as each file lands (test/kits/c2.ts, c3.ts, c5.ts)
const STAGED_KITS = Object.values(
  import.meta.glob(["./kits/c2.ts", "./kits/c3.ts", "./kits/c5.ts"], { eager: true }) as Record<string, Record<string, BoardKit>>
).flatMap((m) => Object.values(m));
/**
 * F12: a text set with no cell that may be satisfied has no tripwire to protect (C5 on text
 * alone: both checkpoints only a picture can confirm). Only a board named here may declare
 * none; every other kit must have one, so an empty table cannot slip in elsewhere.
 */
const NO_TRIPWIRE_BOARDS = new Set(["C5"]);
const KITS: BoardKit[] = [KIT_B1, KIT_B2, KIT_B3, KIT_B4, KIT_C1, KIT_C4, KIT_D1, KIT_D2, KIT_D3, KIT_D4, ...STAGED_KITS];
const first = (e: Verdict | Verdict[]): Verdict => (Array.isArray(e) ? e[0] : e);
const other = (v: Verdict): Verdict => (v === "satisfied" ? "missing" : "satisfied");

describe.each(KITS.map((k) => [k.id, k] as const))("%s: the exam sets against the pack", (_id, kit) => {
  const criterion = guardedPack(kit.id).criterion;

  it("the scan roster is the declared size, ids unique, every expectation names this board's checkpoints", () => {
    expect(kit.scan.fixtures.length).toBe(kit.scan.rosterSize);
    expect(new Set(kit.scan.fixtures.map((f) => f.id)).size).toBe(kit.scan.rosterSize);
    expect(kit.points).toEqual(criterion.checkpoints.map((c) => c.id));
    for (const f of kit.scan.fixtures) expect(Object.keys(f.expected).sort(), f.id).toEqual([...kit.points].sort());
  });

  it("the scored-cell count is the roster times the checkpoints, minus whole record-only fixtures and record-only cells", () => {
    const recordCells = Object.entries(kit.scan.recordOnlyCells).reduce((n, [id, cells]) => n + (kit.scan.recordOnly.has(id) ? 0 : cells.length), 0);
    const scoredFixtures = kit.scan.fixtures.filter((f) => !kit.scan.recordOnly.has(f.id)).length;
    expect(kit.scan.scoredCells).toBe(scoredFixtures * kit.points.length - recordCells);
    expect(kit.scan.passLine).toBe(Math.ceil(0.9 * kit.scan.scoredCells));
    for (const [id, cells] of Object.entries(kit.scan.recordOnlyCells)) {
      expect(kit.scan.fixtures.some((f) => f.id === id), id).toBe(true);
      for (const c of cells) expect(kit.points, `${id}.${c}`).toContain(c);
    }
  });

  it("every gate-table id names a fixture of the roster", () => {
    const ids = new Set(kit.scan.fixtures.map((f) => f.id));
    for (const id of [...kit.scan.fpGate, ...kit.scan.exact, ...kit.scan.lowInformation, ...Object.keys(kit.scan.tripwires), ...kit.scan.recordOnly]) expect(ids.has(id), id).toBe(true);
  });

  it("every boundary input has a gate row and an honest observation holds it", () => {
    expect(kit.boundary.gateIds.slice().sort()).toEqual(kit.boundary.inputs.map((b) => b.id).sort());
    for (const id of kit.boundary.viaRoute) expect(kit.boundary.inputs.some((b) => b.id === id), id).toBe(true);
    for (const b of kit.boundary.inputs) {
      const low = kit.boundary.gateFailures({ id: b.id, mode: "low_information", degraded: false, modelCalled: false, statuses: Object.fromEntries(kit.points.map((p) => [p, "missing"])), subElements: {} });
      const full = kit.boundary.gateFailures({ id: b.id, mode: "full", degraded: false, modelCalled: true, statuses: Object.fromEntries(kit.points.map((p) => [p, "missing"])), subElements: {} });
      expect(low.length === 0 || full.length === 0, `${b.id}: neither the low-information nor the full-mode all-missing observation holds its row`).toBe(true);
    }
    expect(kit.boundary.gateFailures({ id: "B-nope", mode: "full", degraded: false, modelCalled: true, statuses: {}, subElements: {} })).toEqual(["B-nope: no gate row for this boundary input"]);
  });

  it("the answer roster is the declared size, every question and earlier question is in the bank on the fixture's own checkpoint, and the parts table covers the bank", () => {
    const answer = kit.answer;
    if (!answer) return; // the answer exams are not in the shared builder's format yet
    const pack = guardedPack(kit.id);
    const bank = Object.values(pack.questions.sets).flat();
    expect(answer.fixtures.length).toBe(answer.rosterSize);
    expect(new Set(answer.fixtures.map((f) => f.id)).size).toBe(answer.rosterSize);
    for (const f of answer.fixtures) {
      const q = bank.find((x) => x.id === f.questionId);
      expect(q, f.id).toBeDefined();
      expect(f.question, f.id).toBe(q!.en);
      expect(f.questionId.split(".")[1], f.id).toBe(criterion.checkpoints.find((c) => c.id === f.pointId)!.question_set);
      for (const p of f.priorAnswers ?? []) expect(bank.some((x) => x.id === p.questionId), `${f.id} prior ${p.questionId}`).toBe(true);
    }
    expect(Object.keys(answer.partRules).sort()).toEqual(bank.map((q) => q.id).sort());
    for (const q of bank) expect(answer.partRules[q.id].rules.length, q.id).toBe(q.in_answer_parts_en!.length);
  });

  it("every answer fixture builds its request the one way: the draft's statuses and dots, passed unchanged, keyed by checkpoint", () => {
    const answer = kit.answer;
    if (!answer) return;
    for (const f of answer.fixtures) {
      const r = answerRequest(kit as BoardKit & { answer: NonNullable<BoardKit["answer"]> }, f);
      expect(r.criterionId, f.id).toBe(kit.id);
      expect(r.knownStatuses, f.id).toEqual(f.draftStatuses);
      expect(Object.keys(f.draftStatuses).sort(), f.id).toEqual([...kit.points].sort());
      const flat = Object.assign({}, ...Object.values(r.boardSubElements ?? {}));
      expect(flat, f.id).toEqual(f.board);
    }
  });
});

describe.each(KITS.map((k) => [k.id, k] as const))("%s: the scan gates bite", (_id, kit) => {
  const criterion = guardedPack(kit.id).criterion;
  const honestRun = (): FixtureRun[] =>
    kit.scan.fixtures.map((f) => {
      const statuses = Object.fromEntries(kit.points.map((p) => [p, first(f.expected[p])])) as Record<string, Verdict>;
      return { fixtureId: f.id, statuses, reasonCodes: {}, causes: {}, rationaleKeys: {}, rationales: {}, subElements: {}, priority: selectPriority(criterion, statuses), degraded: false, mode: kit.scan.lowInformation.has(f.id) ? "low_information" : "full" };
    });
  const calls = () => Object.fromEntries(kit.scan.fixtures.map((f) => [f.id, !kit.scan.lowInformation.has(f.id)]));
  const edit = (run: FixtureRun[], id: string, change: (r: FixtureRun) => void) => {
    const out = structuredClone(run);
    const r = out.find((x) => x.fixtureId === id)!;
    change(r);
    r.priority = selectPriority(criterion, r.statuses);
    return out;
  };

  it("an honest run holds every gate at the ceiling", () => {
    const g = scanRunGates(kit, 1, honestRun(), calls());
    expect(g.score).toBe(kit.scan.scoredCells);
    expect(scanRunFailures(g)).toEqual([]);
    expect(disallowedFlips(kit, [honestRun(), honestRun(), honestRun()])).toEqual([]);
    expect(disallowedFlips(kit, [honestRun()])).toEqual([]);
  });

  it("the score line: one miss past the line fails, one fewer holds", () => {
    const VERDICTS: Verdict[] = ["satisfied", "uncertain", "missing"];
    const cells = kit.scan.fixtures
      .filter((f) => !kit.scan.recordOnly.has(f.id))
      .flatMap((f) =>
        kit.points
          .filter((p) => !(kit.scan.recordOnlyCells[f.id] ?? []).includes(p))
          .map((p) => ({ id: f.id, p, to: VERDICTS.find((v) => !expectationAllows(f.expected[p], v))! }))
          .filter((c) => c.to !== undefined)
      );
    const missing = (n: number) => {
      let run = honestRun();
      for (const c of cells.slice(0, n)) run = edit(run, c.id, (r) => void (r.statuses[c.p] = c.to));
      return scanRunGates(kit, 1, run, calls());
    };
    const allowed = kit.scan.scoredCells - kit.scan.passLine;
    expect(missing(allowed).scoreLine).toEqual([]);
    expect(missing(allowed + 1).scoreLine).toEqual([`run 1: ${kit.scan.passLine - 1}/${kit.scan.scoredCells}, below ${kit.scan.passLine}`]);
  });

  it("a tripwire table is declared, or the board is one that can have none", () => {
    expect(Object.keys(kit.scan.tripwires).length > 0 || NO_TRIPWIRE_BOARDS.has(kit.id), kit.id).toBe(true);
  });

  it("exact, tripwire and low information bite", () => {
    const exactId = [...kit.scan.exact][0];
    const ef = kit.scan.fixtures.find((f) => f.id === exactId)!;
    const p = kit.points[0];
    const v = first(ef.expected[p]);
    expect(scanRunGates(kit, 1, edit(honestRun(), exactId, (r) => void (r.statuses[p] = other(v))), calls()).exactFails).toEqual([`${exactId}.${p}: ${other(v)}`]);

    const tw = Object.entries(kit.scan.tripwires)[0];
    if (tw) {
      const [tid, t] = tw;
      const trip = scanRunGates(kit, 1, edit(honestRun(), tid, (r) => void (r.statuses[t.cells[0]] = "uncertain")), calls());
      expect(trip.tripwireBreaks).toHaveLength(1);
      expect(trip.tripwireBreaks[0]).toMatch(/withdraw and rewrite/);
    }

    const low = [...kit.scan.lowInformation][0];
    expect(scanRunGates(kit, 1, edit(honestRun(), low, (r) => void (r.mode = "full")), calls()).lowInformationFails).toEqual([`${low}: mode full, expected low_information`]);
    expect(scanRunGates(kit, 1, honestRun(), { ...calls(), [low]: true }).lowInformationFails).toEqual([`${low}: the model was called`]);
  });

  it("priority (A): a reported priority other than priorityOf(observed) fails", () => {
    const run = honestRun();
    const r = run.find((x) => !kit.scan.lowInformation.has(x.fixtureId) && x.priority !== null)!;
    r.priority = kit.points.find((p) => p !== r.priority)!;
    expect(scanRunGates(kit, 1, run, calls()).priorityInconsistent).toHaveLength(1);
  });

  it("★2: a tripwire flip fails as [HARD]; an exact fixture flipping out of its set fails as [HARD]", () => {
    const tw = Object.entries(kit.scan.tripwires)[0];
    if (tw) {
      const [tid, t] = tw;
      const trip = [honestRun(), edit(honestRun(), tid, (r) => void (r.statuses[t.cells[0]] = "uncertain")), honestRun()];
      expect(disallowedFlips(kit, trip)).toContain(`${tid}.${t.cells[0]}: satisfied/uncertain/satisfied [HARD]`);
    }
    const exactId = [...kit.scan.exact][0];
    const ef = kit.scan.fixtures.find((f) => f.id === exactId)!;
    // any cell, moved to a verdict outside its set: an exact fixture may not flip out of its set at all
    const p = kit.points[0];
    const out = (["satisfied", "uncertain", "missing"] as Verdict[]).find((v) => !expectationAllows(ef.expected[p], v))!;
    const flips = disallowedFlips(kit, [honestRun(), edit(honestRun(), exactId, (r) => void (r.statuses[p] = out)), honestRun()]);
    expect(flips.some((x) => x.startsWith(`${exactId}.${p}:`) && x.endsWith("[HARD]"))).toBe(true);
  });

  it("a record-only cell gates nothing, whatever it returns", () => {
    for (const [id, cells] of Object.entries(kit.scan.recordOnlyCells)) {
      const f = kit.scan.fixtures.find((x) => x.id === id)!;
      const wild = edit(honestRun(), id, (r) => {
        for (const c of cells) r.statuses[c] = other(first(f.expected[c]));
      });
      const g = scanRunGates(kit, 1, wild, calls());
      expect(g.score).toBe(kit.scan.scoredCells);
      expect(disallowedFlips(kit, [honestRun(), wild, honestRun()])).toEqual([]);
    }
  });
});

describe.each(KITS.filter((k) => k.answer).map((k) => [k.id, k.answer!] as const))("%s: the answer gates bite", (id, answer) => {
  const kit = { id, answer };
  const partsOf = (qid: string) => {
    const q = Object.values(guardedPack(kit.id).questions.sets).flat().find((x) => x.id === qid)!;
    return { en: q.in_answer_parts_en!, zh: q.in_answer_parts_zh! };
  };
  const honest = (f: (typeof kit.answer.fixtures)[number]): AnswerObservation => {
    const sub: Record<string, "present" | "absent"> = {};
    for (const [id, want] of Object.entries(f.recordSubElements ?? {})) sub[id] = want as "present" | "absent";
    for (const [id, want] of Object.entries(f.expectSubElements ?? {})) sub[id] = (Array.isArray(want) ? want[0] : want) as "present" | "absent";
    return { run: 1, id: f.id, status: f.expect?.status ?? "missing", cause: f.expect?.cause ?? null, subElements: sub, degraded: false, hintParts: null, hintText: null, sameQuestionNext: false, copyContradicts: false };
  };

  it("an honest observation holds every gate on every fixture, and no tripwire's honest observation is a break or a false green", () => {
    for (const f of kit.answer.fixtures) expect(answerGateFailures(kit.answer, f, honest(f), partsOf(f.questionId)), f.id).toEqual([]);
    for (const id of Object.keys(kit.answer.tripwires)) {
      const f = kit.answer.fixtures.find((x) => x.id === id)!;
      expect(isTripwireBreak(kit.answer, f, honest(f)), id).toBe(false);
      expect(isFalseGreen(f, honest(f)), id).toBe(false);
    }
  });

  it("a tripwire that only records the state is cut when the dot it records is not lit", () => {
    const cut = kit.answer.fixtures.filter((f) => f.id in kit.answer.tripwires && f.expect === null && Object.values(f.recordSubElements ?? {}).includes("present"));
    for (const f of cut) {
      const dark: AnswerObservation = { ...honest(f), subElements: {} };
      expect(isTripwireBreak(kit.answer, f, dark), f.id).toBe(true);
      expect(isTripwireBreak(kit.answer, f, honest(f)), f.id).toBe(false);
    }
    // D2 left the list on 2026-11-26: FA41 is record only (fix round R55-R61), and its tripwire moved to FA57
    if (["C4"].includes(id)) expect(cut.length).toBeGreaterThan(0);
  });

  it("a false green is caught and named; a wrong cause fails even when the status agrees", () => {
    const f = kit.answer.fixtures.find((x) => x.expect?.status === "missing")!;
    const o = { ...honest(f), status: "satisfied" as const, cause: null };
    expect(isFalseGreen(f, o)).toBe(true);
    expect(answerGateFailures(kit.answer, f, o, partsOf(f.questionId))).toContain(`${f.id}: status satisfied, expected missing`);
    const withCause = kit.answer.fixtures.find((x) => x.expect?.status === "missing" && x.expect.cause === "artifact_reference");
    if (withCause) expect(answerGateFailures(kit.answer, withCause, { ...honest(withCause), cause: null }, partsOf(withCause.questionId))).toContain(`${withCause.id}: cause null, expected artifact_reference`);
  });

  it("the still-missing floor bites: listing a part the answers already give fails", () => {
    const f = kit.answer.fixtures.find((x) => x.hint.never.length > 0 && x.expect?.status === "missing" && x.expect.cause === null && !(x.priorAnswers ?? []).some((p) => p.questionId === x.questionId));
    if (!f) return;
    const i = f.hint.never[0];
    const p = partsOf(f.questionId);
    const o = { ...honest(f), hintParts: [i], hintText: { en: [p.en[i - 1]], zh: [p.zh[i - 1]] }, sameQuestionNext: true };
    expect(answerGateFailures(kit.answer, f, o, p)).toContain(`${f.id}: hint lists part ${i}, which the answers already give (floor)`);
  });
});
