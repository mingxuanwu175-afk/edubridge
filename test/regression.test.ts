import { describe, expect, it } from "vitest";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { getContentPack } from "@/content/registry";
import { runQuickScan } from "@/lib/pipeline";
import type { AnalysisResult, Verdict } from "@/lib/types";
import { FIXTURES, expectationAllows, type Fixture } from "./fixtures/student-samples";
import { loadEnvLocal } from "./helpers/env";

/**
 * The 10-fixture regression (addendum §3 gates). Costs real API calls, so it
 * only runs when explicitly requested:
 *
 *   RUN_REGRESSION=1 npx vitest run test/regression.test.ts
 *
 * Mandatory before AND after any change to prompt / lexicons / model / merge.
 * A report (confusion matrix included) is written to test/results/ BEFORE
 * gates are asserted, so a failing run still leaves its evidence.
 */

loadEnvLocal();
const enabled = process.env.RUN_REGRESSION === "1";
const RUNS = 3;

interface FixtureRun {
  fixtureId: string;
  statuses: Record<string, Verdict>;
  reasonCodes: Record<string, string | null>;
  priority: string | null;
  degraded: boolean;
  mode: string;
}

function toRun(fixtureId: string, result: AnalysisResult): FixtureRun {
  const statuses: Record<string, Verdict> = {};
  const reasonCodes: Record<string, string | null> = {};
  for (const a of result.assessments) {
    statuses[a.pointId] = a.status as Verdict;
    reasonCodes[a.pointId] = a.reasonCode;
  }
  return {
    fixtureId,
    statuses,
    reasonCodes,
    priority: result.priorityPointId,
    degraded: result.degraded,
    mode: result.mode,
  };
}

describe.runIf(enabled)("10-fixture regression (real pipeline)", () => {
  it(
    "meets every addendum §3 gate",
    async () => {
      const pack = getContentPack("A1")!;
      const runs: FixtureRun[][] = [];

      for (let runIdx = 0; runIdx < RUNS; runIdx++) {
        const runResults: FixtureRun[] = [];
        for (const f of FIXTURES) {
          const result = await runQuickScan({ pack, text: f.text });
          if (result.degraded) {
            throw new Error(
              `${f.id} run ${runIdx + 1}: pipeline degraded — API/key problem, regression aborted`
            );
          }
          runResults.push(toRun(f.id, result));
        }
        runs.push(runResults);
      }

      // ---- score EVERY run independently (★2-approved gate) ---------------
      const POINTS = ["persona", "problem", "context", "justification", "evidence"];
      const FP_GATE = new Set([
        "F1_vague_intent",
        "F3_selfrating_persona",
        "F5_cause_not_stake",
        "F6_stakes_without_problem",
        "F7_sourced_but_faceless",
      ]);
      // Hard-gate flip semantics (interpretation of the ★2 ruling, flagged
      // for P11 confirmation): a "hard-gate flip" is a flip that CROSSES a
      // directional hard gate — satisfied appearing on F9 justification/
      // evidence, satisfied disappearing on F10 evidence, or any flip on the
      // exactness fixtures F2/F8 (where any flip breaks a run's 5/5). An
      // adjacent missing↔uncertain flip on F9 crosses no gate and is legal.
      const EXACTNESS_FIXTURES = new Set(["F2_causal_trap", "F8_second_language"]);
      const crossesHardGate = (
        fixtureId: string,
        point: string,
        observed: string[]
      ): boolean => {
        if (EXACTNESS_FIXTURES.has(fixtureId)) return true; // any flip breaks 5/5
        if (
          fixtureId === "F9_real_lowband_A" &&
          (point === "justification" || point === "evidence")
        ) {
          return observed.includes("satisfied");
        }
        if (fixtureId === "F10_survey_attribution" && point === "evidence") {
          return observed.some((v) => v !== "satisfied");
        }
        return false;
      };

      const fixtureById = new Map<string, Fixture>(FIXTURES.map((f) => [f.id, f]));
      const confusion: Record<string, Record<string, number>> = {};
      const bump = (point: string, expected: string, actual: string) => {
        const key = `${expected}->${actual}`;
        confusion[point] = confusion[point] ?? {};
        confusion[point][key] = (confusion[point][key] ?? 0) + 1;
      };

      interface RunScore {
        exact: number;
        misses: string[];
        fpSatisfied: string[];
        f2: number;
        f8: number;
        f9ok: boolean;
        f10ok: boolean;
        priorityHits: number;
      }

      const scoreRun = (run: FixtureRun[], tally: boolean): RunScore => {
        let exact = 0;
        const misses: string[] = [];
        const fpSatisfied: string[] = [];
        const exactOf: Record<string, number> = {};
        for (const r of run) {
          const f = fixtureById.get(r.fixtureId)!;
          let fixtureExact = 0;
          for (const p of POINTS) {
            const expected = f.expected[p];
            const actual = r.statuses[p];
            const expLabel = Array.isArray(expected) ? expected.join("|") : expected;
            if (tally) bump(p, expLabel, actual);
            if (expectationAllows(expected, actual)) {
              exact++;
              fixtureExact++;
            } else {
              misses.push(`${f.id}.${p}: expected ${expLabel}, got ${actual}`);
            }
            if (
              FP_GATE.has(f.id) &&
              actual === "satisfied" &&
              !expectationAllows(expected, "satisfied")
            ) {
              fpSatisfied.push(`${f.id}.${p}`);
            }
          }
          exactOf[r.fixtureId] = fixtureExact;
        }
        const f9 = run.find((r) => r.fixtureId === "F9_real_lowband_A")!;
        const f10 = run.find((r) => r.fixtureId === "F10_survey_attribution")!;
        return {
          exact,
          misses,
          fpSatisfied,
          f2: exactOf["F2_causal_trap"],
          f8: exactOf["F8_second_language"],
          f9ok:
            f9.statuses.justification !== "satisfied" &&
            f9.statuses.evidence !== "satisfied",
          f10ok: f10.statuses.evidence === "satisfied",
          priorityHits: run.filter(
            (r) => r.priority === fixtureById.get(r.fixtureId)!.expectedPriority
          ).length,
        };
      };

      const runScores = runs.map((run, i) => scoreRun(run, i === 0));

      // ---- flip audit (allowed: within expectation set, or adjacent tiers
      // on non-hard points; ANY flip on a hard point fails) -----------------
      const TIER: Record<string, number> = { satisfied: 2, uncertain: 1, missing: 0 };
      const disallowedFlips: string[] = [];
      const flipLog: string[] = [];
      const reasonFlips: string[] = [];
      for (const f of FIXTURES) {
        const perRun = runs.map((run) => run.find((r) => r.fixtureId === f.id)!);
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
            const hard = crossesHardGate(f.id, p, observed);
            if (hard || !(withinSet || adjacent)) {
              disallowedFlips.push(`${detail}${hard ? " [HARD]" : ""}`);
            }
          }
          const codes = new Set(perRun.map((r) => r.reasonCodes[p] ?? "-"));
          if (codes.size > 1) {
            reasonFlips.push(
              `${f.id}.${p}: ${perRun.map((r) => r.reasonCodes[p] ?? "-").join("/")}`
            );
          }
        }
      }

      // ---- write the report BEFORE asserting -----------------------------
      const gates = {
        model: process.env.ANALYSIS_MODEL ?? "claude-sonnet-5",
        gateDefinition:
          "★2-approved: every run passes all verdict gates; flips only within expectation sets or adjacent non-hard tiers",
        perRun: runScores.map((s, i) => ({
          run: i + 1,
          verdictExact: `${s.exact}/50 (gate ≥45)`,
          falsePositiveSatisfied: s.fpSatisfied,
          f2: `${s.f2}/5`,
          f8: `${s.f8}/5`,
          f9HardGate: s.f9ok,
          f10HardGate: s.f10ok,
          priority: `${s.priorityHits}/10`,
          misses: s.misses,
        })),
        flips: flipLog,
        disallowedFlips,
        reasonCodeFlips: reasonFlips,
      };

      const stamp = new Date().toISOString().replace(/[:.]/g, "-");
      const dir = join(process.cwd(), "test", "results");
      mkdirSync(dir, { recursive: true });
      const reportPath = join(dir, `regression-${stamp}.json`);
      writeFileSync(
        reportPath,
        JSON.stringify({ gates, confusion, runs }, null, 2)
      );
      console.log(`\nregression report: ${reportPath}`);
      console.log(JSON.stringify(gates, null, 2));

      // ---- assert (every run, every gate) --------------------------------
      runScores.forEach((s, i) => {
        const label = `run ${i + 1}`;
        expect(
          s.exact,
          `${label} verdict ≥45/50; misses:\n${s.misses.join("\n")}`
        ).toBeGreaterThanOrEqual(45);
        expect(s.fpSatisfied, `${label} FP satisfied`).toEqual([]);
        expect(s.f2, `${label} F2 exact`).toBe(5);
        expect(s.f8, `${label} F8 exact`).toBe(5);
        expect(s.f9ok, `${label} F9 hard gate`).toBe(true);
        expect(s.f10ok, `${label} F10 hard gate`).toBe(true);
        expect(s.priorityHits, `${label} priority`).toBe(10);
      });
      expect(disallowedFlips, "disallowed cross-run flips").toEqual([]);
    },
    1_200_000
  );
});

describe.runIf(!enabled)("regression (skipped)", () => {
  it("set RUN_REGRESSION=1 to run the paid 10-fixture regression", () => {
    expect(true).toBe(true);
  });
});
