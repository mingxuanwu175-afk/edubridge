import { afterAll, describe, expect, it } from "vitest";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { getContentPack } from "@/content/registry";
import { runQuickScan } from "@/lib/pipeline";
import { clearVerdictCache, getCachedVerdict, verdictCacheKey } from "@/lib/ai/cache";
import { clearOfficialHintCache } from "@/lib/ai/answer-hint";
import { analysisModel } from "@/lib/ai/client";
import { analysisEffort } from "@/lib/ai/effort";
import { isMockForced } from "@/lib/env";
import type { AiVerdict } from "@/lib/ai/schema";
import { A2_FIXTURES, A2_ROSTER_SIZE } from "./fixtures/a2-student-samples";
import { A2_POINTS } from "./fixtures/a2-gate-table";
import { loadEnvLocal } from "./helpers/env";
import { toRun, type FixtureRun } from "./helpers/gates";
import { a2DisallowedFlips, a2ScanRunFailures, a2ScanRunGates, type A2ScanRunGates } from "./helpers/a2-scan-gates";
import { beginObservation, finishObservation, observedScanGate, observedCrossGate, instrumentationEnabled, instrumentedProgress, assertInstrumentedComplete, markInstrumentFailure } from "./helpers/verification";

/**
 * The A2 scan battle (A2 content order, sections 5.1 and 7.3): the 75 A2
 * fixtures × 5 checkpoints × 3 runs. Costs real API calls, so it only runs
 * when asked:
 *
 *   RUN_A2_REGRESSION=1 npx vitest run --config scripts/bench/anthropic.vitest.config.ts test/a2-regression.test.ts
 *
 * One full run of the family ×3, never a fixture rerun to green. The gates
 * are computed once, in test/helpers/a2-scan-gates.ts, persisted with the
 * record, and only transcribed below and by scripts/bench/a2-check.mjs.
 * Refuses MOCK_MODE; clears the verdict and hint caches every run (each run is
 * an independent judgment); a degraded scan aborts the battle into a PARTIAL
 * file (not finished — the whole battle may start again; it is not a
 * judgment). The record is written, with the model and effort stamped and
 * every raw verdict kept for replay, before anything is asserted.
 */

loadEnvLocal();
const enabled = process.env.RUN_A2_REGRESSION === "1";
const RUNS = 3;
const DIR = join(process.cwd(), "test", "results", "a2");

afterAll(() => {
  delete process.env.RUN_A2_REGRESSION;
});

describe.runIf(enabled)("A2 scan battle (real pipeline)", () => {
  it(
    "holds every A2 scan gate on every run",
    async () => {
      const pack = getContentPack("A2")!;
      expect(A2_FIXTURES.length, "the A2 roster").toBe(A2_ROSTER_SIZE);
      if (isMockForced()) {
        throw new Error("MOCK_MODE=1 is set — refusing to run the paid battle: its results would be canned verdicts filed under a real model");
      }
      const model = analysisModel();
      const effort = analysisEffort();
      const startedAt = Date.now();
      const stamp = new Date().toISOString().replace(/[:.]/g, "-");
      mkdirSync(DIR, { recursive: true });

      const runs: FixtureRun[][] = [];
      const modelCalled: Array<Record<string, boolean>> = [];
      const rawVerdicts: Array<Record<string, AiVerdict | null>> = [];
      // A2 fix round 2, L3: each scan's wall time, recorded only (the long exams' time goes to the
      // ledger); the clock stops after runQuickScan returns its parsed result
      const durationsMs: Array<Record<string, number>> = [];
      const gateOf = (runNo: number, rows: FixtureRun[], called: Record<string,boolean>) => observedScanGate("A2", A2_FIXTURES, runNo, rows, called, () => a2ScanRunGates(runNo, rows, called), a2ScanRunFailures);
      const crossOf = () => observedCrossGate("A2", A2_FIXTURES.length, runs, () => a2DisallowedFlips(runs));
      try {
        for (let i = 0; i < RUNS; i++) {
          clearVerdictCache();
          clearOfficialHintCache();
          const run: FixtureRun[] = [];
          const called: Record<string, boolean> = {};
          const raw: Record<string, AiVerdict | null> = {};
          const took: Record<string, number> = {};
          runs.push(run);
          modelCalled.push(called);
          rawVerdicts.push(raw);
          durationsMs.push(took);
          for (const f of A2_FIXTURES) {
            beginObservation("A2-scan", i + 1, f.id, getCachedVerdict(verdictCacheKey(pack.criterion, f.text)) !== undefined);
            const t0 = performance.now();
            const result = await runQuickScan({ pack, text: f.text });
            took[f.id] = Math.round(performance.now() - t0);
            raw[f.id] = getCachedVerdict(verdictCacheKey(pack.criterion, f.text)) ?? null;
            called[f.id] = raw[f.id] !== null;
            finishObservation({ result, rawVerdict: raw[f.id] }, called[f.id], !result.degraded);
            if (result.degraded) throw new Error(`${f.id} run ${i + 1}: pipeline degraded — API/key problem, battle aborted`);
            run.push(toRun(f.id, result));
            if (instrumentationEnabled()) { gateOf(i + 1, run, called); crossOf(); }
          }
        }
      } catch (err) {
        markInstrumentFailure(err);
        writeFileSync(
          join(DIR, `a2-scan-PARTIAL-${stamp}.json`),
          JSON.stringify({ aborted: String(err instanceof Error ? err.message : err), model, effort, completedRuns: instrumentedProgress()?.completedRuns.length ?? runs.filter(r => r.length === A2_FIXTURES.length).length, instrumentation: instrumentedProgress(), runs, rawVerdicts, durationsMs }, null, 2),
          { flag: "wx" }
        );
        throw err;
      }

      // Every gate, computed once, persisted with the record.
      const perRun: A2ScanRunGates[] = runs.map((run, i) => gateOf(i + 1, run, modelCalled[i]));
      const failures = perRun.map((g) => a2ScanRunFailures(g));
      const disallowedFlips = crossOf();
      const gates = {
        gateDefinition:
          "A2 scan: every run ≥ A2_PASS_LINE of A2_SCORED_CELLS; FP gate (A2_FP_GATE) 0; hard gates 0; exact (A2_EXACT) in-expectation; tripwires (A2_TRIPWIRES) satisfied; low information (A2_LOW_INFORMATION) low_information with no model call; priority (A) reported === priorityOf(observed); ★2 flips within set or adjacent, never across a hard gate",
        perRun,
        failures,
        disallowedFlips,
      };
      const durationMs = Date.now() - startedAt;
      const file = join(DIR, `a2-scan-${stamp}.json`);
      writeFileSync(file, JSON.stringify({ model, effort, durationMs, points: A2_POINTS, gates, runs, modelCalled, rawVerdicts, durationsMs }, null, 2), { flag: "wx" });
      console.log(`model ${model} · effort ${effort} · ${Math.round(durationMs / 1000)}s · ${file}`);
      console.log(JSON.stringify({ scores: perRun.map((g) => `${g.score}/${g.scored}`), failures, disallowedFlips }, null, 2));

      // Transcribed from the persisted gates; nothing is recomputed.
      gates.failures.forEach((f, i) => expect(f, `run ${i + 1}`).toEqual([]));
      expect(gates.disallowedFlips, "disallowed cross-run flips").toEqual([]);
      assertInstrumentedComplete();
    },
    3_600_000
  );
});

describe.runIf(!enabled)("A2 scan battle (skipped)", () => {
  it("set RUN_A2_REGRESSION=1 to run the paid A2 scan battle (75 fixtures × 3 runs)", () => {
    expect(true).toBe(true);
  });
});
