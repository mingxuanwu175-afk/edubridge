import type { Criterion, Verdict } from "@/lib/types";
import { selectPriority } from "@/lib/priority";
import { FIXTURES, expectationAllows, type Fixture } from "../fixtures/student-samples";
import { POINTS, hardGateFailures, globalCopyKeyFailures, fpSatisfiedFailures, type FixtureRun } from "./gates";

const LEGACY_IDS = [
  "F1_vague_intent",
  "F2_causal_trap",
  "F3_selfrating_persona",
  "F4_full_pass",
  "F5_cause_not_stake",
  "F6_stakes_without_problem",
  "F7_sourced_but_faceless",
  "F8_second_language",
  "F9_real_lowband_A",
  "F10_survey_attribution",
];
const EXACTNESS_FIXTURES = new Set(["F2_causal_trap", "F8_second_language"]);

export function createA1ScanGates(criterion: Criterion) {
  const fixtureById = new Map<string, Fixture>(FIXTURES.map((f) => [f.id, f]));
  const confusion: Record<string, Record<string, number>> = {};
  const bump = (point: string, expected: string, actual: string) => {
    const key = `${expected}->${actual}`;
    confusion[point] = confusion[point] ?? {};
    confusion[point][key] = (confusion[point][key] ?? 0) + 1;
  };

  interface RunScore {
    exact: number;
    legacyExact: number;
    misses: string[];
    fpSatisfied: string[];
    f2: number;
    f8: number;
    hardGateFails: string[];
    /** (A) reported priority ≠ priorityOf(observed statuses) — a wiring bug */
    priorityInconsistent: string[];
    /** (B) fixtures whose cells were all in-expectation but whose priority was not */
    prioritySemanticFails: string[];
    /** (B) how many F1-F10 fixtures qualified for the semantic check this run */
    prioritySemanticScope: number;
    priorityObservedNew: Record<string, string | null>;
  }

  const scoreRun = (run: FixtureRun[], tally: boolean): RunScore => {
    let exact = 0;
    let legacyExact = 0;
    const misses: string[] = [];
    const fpSatisfied: string[] = [];
    const hardGateFails: string[] = [];
    const exactOf: Record<string, number> = {};
    const priorityObservedNew: Record<string, string | null> = {};
    const priorityInconsistent: string[] = [];
    const prioritySemanticFails: string[] = [];
    let prioritySemanticScope = 0;
    for (const r of run) {
      const f = fixtureById.get(r.fixtureId)!;
      let fixtureExact = 0;
      let allCellsInExpectation = true;
      for (const p of POINTS) {
        const expected = f.expected[p];
        const actual = r.statuses[p];
        const expLabel = Array.isArray(expected) ? expected.join("|") : expected;
        if (tally) bump(p, expLabel, actual);
        if (expectationAllows(expected, actual)) {
          exact++;
          fixtureExact++;
          if (LEGACY_IDS.includes(f.id)) legacyExact++;
        } else {
          misses.push(`${f.id}.${p}: expected ${expLabel}, got ${actual}`);
          allCellsInExpectation = false;
        }
      }
      exactOf[r.fixtureId] = fixtureExact;
      hardGateFails.push(...hardGateFailures(f, r), ...globalCopyKeyFailures(r));
      fpSatisfied.push(...fpSatisfiedFailures(f, r));
      if (!LEGACY_IDS.includes(f.id)) {
        priorityObservedNew[f.id] = r.priority;
      }

      // ---- priority gate, reformed (architect ruling 2026-08-08) ------
      // Hard equality against the EXPECTED status vector is abolished. It
      // charged status drift a second time — drift is already governed by
      // the score axis, the FP gate, the per-fixture hard gates and ★2 —
      // and it contradicted ★2 outright: the same adjacent, non-gate-
      // crossing flip was legal under one axis and fatal under the other.
      // A self-contradicting constitution is not a stricter one.
      //
      // (A) FUNCTION CONSISTENCY, every fixture every run. Stricter than
      // the old gate, which only looked at F1-F10: this watches the wiring
      // and selectPriority itself on all 17. A break here is a bug, not a
      // sample.
      const recomputed = selectPriority(criterion, r.statuses);
      if (recomputed !== r.priority) {
        priorityInconsistent.push(
          `${f.id}: reported ${r.priority}, priorityOf(observed) ${recomputed}`
        );
      }

      // (B) SEMANTIC CHECK, conditional. Only when every cell of an
      // F1-F10 fixture landed inside its declared expectation does the
      // priority have to equal the expected one. Outside that, the drift
      // is someone else's jurisdiction and the priority is recorded, not
      // judged.
      if (LEGACY_IDS.includes(f.id) && allCellsInExpectation) {
        prioritySemanticScope++;
        if (r.priority !== f.expectedPriority) {
          prioritySemanticFails.push(
            `${f.id}: expected ${f.expectedPriority}, got ${r.priority}`
          );
        }
      }
    }
    return {
      exact,
      legacyExact,
      misses,
      fpSatisfied,
      f2: exactOf["F2_causal_trap"],
      f8: exactOf["F8_second_language"],
      hardGateFails,
      priorityInconsistent,
      prioritySemanticFails,
      prioritySemanticScope,
      priorityObservedNew,
    };
  };

  const flipAudit = (runs: FixtureRun[][]) => {
    const crossesHardGate = (f: Fixture, point: string, observed: Verdict[]): boolean => {
      if (EXACTNESS_FIXTURES.has(f.id)) {
        // Any flip breaks 5/5 — UNLESS the point carries a declared
        // tolerance set that covers every observed value (F8 evidence,
        // architect ruling 2026-08-07). The set is declared from the rubric
        // in the fixture, so an in-set flip costs no point and crosses no
        // gate; a flip that leaves the set still does.
        const exp = f.expected[point];
        const inSet =
          Array.isArray(exp) && observed.every((v) => expectationAllows(exp, v));
        if (!inSet) return true;
      }
      const g = f.hardGates;
      if (!g) return false;
      if (g.identicalAcrossRuns) return true; // F15: any flip is fatal
      if (g.neverSatisfied?.includes(point) && observed.includes("satisfied")) return true;
      if (g.mustBeSatisfied?.includes(point) && observed.some((v) => v !== "satisfied")) return true;
      const banned = g.neverStatus?.[point];
      if (banned && observed.some((v) => banned.includes(v))) return true;
      return false;
    };

    const TIER: Record<string, number> = { satisfied: 2, uncertain: 1, missing: 0 };
    const disallowedFlips: string[] = [];
    const flipLog: string[] = [];
    const reasonFlips: string[] = [];
    const causeFlips: string[] = [];
    for (const f of FIXTURES) {
      const perRun = runs.map((run) => run.find((r) => r.fixtureId === f.id)).filter((r): r is FixtureRun => Boolean(r));
      for (const p of POINTS) {
        const observed = perRun.map((r) => r.statuses[p]);
        const distinct = [...new Set(observed)];
        if (distinct.length > 1) {
          const detail = `${f.id}.${p}: ${observed.join("/")}`;
          flipLog.push(detail);
          const expected = f.expected[p];
          const withinSet =
            Array.isArray(expected) &&
            distinct.every((v) => expectationAllows(expected, v));
          const adjacent =
            distinct.length === 2 &&
            Math.abs(TIER[distinct[0]] - TIER[distinct[1]]) === 1;
          const hard = crossesHardGate(f, p, observed);
          if (hard || !(withinSet || adjacent)) {
            disallowedFlips.push(`${detail}${hard ? " [HARD]" : ""}`);
          }
        }
        const codes = new Set(perRun.map((r) => r.reasonCodes[p] ?? "-"));
        if (codes.size > 1) {
          reasonFlips.push(`${f.id}.${p}: ${perRun.map((r) => r.reasonCodes[p] ?? "-").join("/")}`);
        }
        const cs = new Set(perRun.map((r) => r.causes[p] ?? "-"));
        if (cs.size > 1) {
          causeFlips.push(`${f.id}.${p}: ${perRun.map((r) => r.causes[p] ?? "-").join("/")}`);
        }
      }
    }
    return { disallowedFlips, flipLog, reasonFlips, causeFlips };
  };
  return { scoreRun, flipAudit, confusion };
}

/** The original runner assertions, evaluated once and persisted before further requests. */
export function a1RunFailures(s: ReturnType<ReturnType<typeof createA1ScanGates>["scoreRun"]>, complete: boolean, members: string[]): string[] {
  return [
    ...(complete && s.exact < 77 ? ["verdict line below 77/85"] : []),
    ...s.fpSatisfied.map(x => "FP: " + x),
    ...(members.includes("F2_causal_trap") && s.f2 !== 5 ? ["F2 exact 5/5"] : []),
    ...(members.includes("F8_second_language") && s.f8 !== 5 ? ["F8 exact 5/5"] : []),
    ...s.hardGateFails.map(x => "hard: " + x),
    ...s.priorityInconsistent.map(x => "priority (A): " + x),
    ...s.prioritySemanticFails.map(x => "priority (B): " + x),
  ];
}
