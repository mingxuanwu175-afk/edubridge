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

function signatureOf(r: FixtureRun): string {
  return JSON.stringify({
    s: r.statuses,
    rc: r.reasonCodes,
    p: r.priority,
  });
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

      // ---- score against run 1 -------------------------------------------
      const first = runs[0];
      const POINTS = ["persona", "problem", "context", "justification", "evidence"];

      let exact = 0;
      const misses: string[] = [];
      const fpSatisfied: string[] = [];
      const FP_GATE = new Set([
        "F1_vague_intent",
        "F3_selfrating_persona",
        "F5_cause_not_stake",
        "F6_stakes_without_problem",
        "F7_sourced_but_faceless",
      ]);

      const confusion: Record<string, Record<string, number>> = {};
      const bump = (point: string, expected: string, actual: string) => {
        const key = `${expected}->${actual}`;
        confusion[point] = confusion[point] ?? {};
        confusion[point][key] = (confusion[point][key] ?? 0) + 1;
      };

      const fixtureById = new Map<string, Fixture>(FIXTURES.map((f) => [f.id, f]));

      for (const run of first) {
        const f = fixtureById.get(run.fixtureId)!;
        for (const p of POINTS) {
          const expected = f.expected[p];
          const actual = run.statuses[p];
          const expLabel = Array.isArray(expected) ? expected.join("|") : expected;
          bump(p, expLabel, actual);
          if (expectationAllows(expected, actual)) {
            exact++;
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
      }

      const exactOf = (id: string) => {
        const run = first.find((r) => r.fixtureId === id)!;
        const f = fixtureById.get(id)!;
        return POINTS.filter((p) => expectationAllows(f.expected[p], run.statuses[p]))
          .length;
      };

      const f9 = first.find((r) => r.fixtureId === "F9_real_lowband_A")!;
      const f10 = first.find((r) => r.fixtureId === "F10_survey_attribution")!;

      const priorityHits = first.filter(
        (r) => r.priority === fixtureById.get(r.fixtureId)!.expectedPriority
      );

      const signaturesByFixture = FIXTURES.map((f) => {
        const perRun = runs.map((run) => run.find((r) => r.fixtureId === f.id)!);
        const sigs = perRun.map(signatureOf);
        const flips: string[] = [];
        for (const p of POINTS) {
          const statuses = new Set(perRun.map((r) => r.statuses[p]));
          if (statuses.size > 1)
            flips.push(`${p}: ${perRun.map((r) => r.statuses[p]).join("/")}`);
          const codes = new Set(perRun.map((r) => r.reasonCodes[p] ?? "-"));
          if (codes.size > 1)
            flips.push(
              `${p}.reason: ${perRun.map((r) => r.reasonCodes[p] ?? "-").join("/")}`
            );
        }
        return { id: f.id, identical: new Set(sigs).size === 1, flips };
      });
      const nonDeterministic = signaturesByFixture.filter((s) => !s.identical);

      // ---- write the report BEFORE asserting -----------------------------
      const gates = {
        model: process.env.ANALYSIS_MODEL ?? "claude-sonnet-5",
        verdictExact: `${exact}/50 (gate ≥45)`,
        falsePositiveSatisfied: fpSatisfied,
        f2Exact: `${exactOf("F2_causal_trap")}/5 (gate 5)`,
        f8Exact: `${exactOf("F8_second_language")}/5 (gate 5)`,
        f9HardGate: {
          justification: f9.statuses.justification,
          evidence: f9.statuses.evidence,
        },
        f10HardGate: { evidence: f10.statuses.evidence },
        priority: `${priorityHits.length}/10 (gate 10)`,
        determinism: nonDeterministic.length === 0 ? "3x identical" : nonDeterministic,
        misses,
      };

      const stamp = new Date().toISOString().replace(/[:.]/g, "-");
      const dir = join(process.cwd(), "test", "results");
      mkdirSync(dir, { recursive: true });
      const reportPath = join(dir, `regression-${stamp}.json`);
      writeFileSync(
        reportPath,
        JSON.stringify({ gates, confusion, runs: first }, null, 2)
      );
      console.log(`\nregression report: ${reportPath}`);
      console.log(JSON.stringify(gates, null, 2));

      // ---- gates (addendum §3) -------------------------------------------
      expect(exact, `verdict exact-match ≥45/50; misses:\n${misses.join("\n")}`)
        .toBeGreaterThanOrEqual(45);
      expect(fpSatisfied, "false-positive satisfied on F1/F3/F5/F6/F7").toEqual([]);
      expect(exactOf("F2_causal_trap"), "F2 exact 5/5").toBe(5);
      expect(exactOf("F8_second_language"), "F8 exact 5/5").toBe(5);
      expect(f9.statuses.justification, "F9 justification never satisfied").not.toBe(
        "satisfied"
      );
      expect(f9.statuses.evidence, "F9 evidence never satisfied").not.toBe("satisfied");
      expect(f10.statuses.evidence, "F10 evidence must be satisfied").toBe("satisfied");
      expect(priorityHits.length, "priority 10/10").toBe(10);
      expect(nonDeterministic, "determinism x3").toEqual([]);
    },
    1_200_000
  );
});

describe.runIf(!enabled)("regression (skipped)", () => {
  it("set RUN_REGRESSION=1 to run the paid 10-fixture regression", () => {
    expect(true).toBe(true);
  });
});
