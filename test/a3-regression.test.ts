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
import { A3_FIXTURES, A3_ROSTER_SIZE } from "./fixtures/a3-student-samples";
import { A3_POINTS } from "./fixtures/a3-gate-table";
import { loadEnvLocal } from "./helpers/env";
import { toRun, type FixtureRun } from "./helpers/gates";
import { a3DisallowedFlips, a3ScanRunFailures, a3ScanRunGates, type A3ScanRunGates } from "./helpers/a3-scan-gates";
import { beginObservation, finishObservation, observedScanGate, observedCrossGate, instrumentationEnabled, instrumentedProgress, assertInstrumentedComplete, markInstrumentFailure } from "./helpers/verification";

/**
 * The A3 scan battle (A3/A4 order v1, A3 item 4; modelled on the A2 runner):
 * the 49 A3 fixtures × 4 checkpoints × 3 runs. Costs real API calls, so it only runs
 * when asked:
 *
 *   RUN_A3_REGRESSION=1 npx vitest run --config scripts/bench/anthropic.vitest.config.ts test/a3-regression.test.ts
 *
 * One full run of the family ×3, never a fixture rerun to green. The gates
 * are computed once, in test/helpers/a3-scan-gates.ts, persisted with the
 * record, and only transcribed below and by scripts/bench/a3-check.mjs.
 * Refuses MOCK_MODE; clears the verdict and hint caches every run (each run is
 * an independent judgment); a degraded scan aborts the battle into a PARTIAL
 * file (not finished — the whole battle may start again; it is not a
 * judgment). The record is written, with the model and effort stamped and
 * every raw verdict kept for replay, before anything is asserted.
 */

loadEnvLocal();
const enabled = process.env.RUN_A3_REGRESSION === "1";
const RUNS = 3;
const DIR = join(process.cwd(), "test", "results", "a3");

afterAll(() => {
  delete process.env.RUN_A3_REGRESSION;
});

describe.runIf(enabled)("A3 scan battle (real pipeline)", () => {
  it(
    "holds every A3 scan gate on every run",
    async () => {
      const pack = getContentPack("A3")!;
      expect(A3_FIXTURES.length, "the A3 roster").toBe(A3_ROSTER_SIZE);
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
      // as A2 (fix round 2, L3): each scan's wall time, recorded only (the long exams' time goes to the
      // ledger); the clock stops after runQuickScan returns its parsed result
      const durationsMs: Array<Record<string, number>> = [];
      const gateOf = (runNo: number, rows: FixtureRun[], called: Record<string,boolean>) => observedScanGate("A3", A3_FIXTURES, runNo, rows, called, () => a3ScanRunGates(runNo, rows, called), a3ScanRunFailures);
      const crossOf = () => observedCrossGate("A3", A3_FIXTURES.length, runs, () => a3DisallowedFlips(runs));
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
          for (const f of A3_FIXTURES) {
            beginObservation("A3-scan", i + 1, f.id, getCachedVerdict(verdictCacheKey(pack.criterion, f.text)) !== undefined);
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
          join(DIR, `a3-scan-PARTIAL-${stamp}.json`),
          JSON.stringify({ aborted: String(err instanceof Error ? err.message : err), model, effort, completedRuns: instrumentedProgress()?.completedRuns.length ?? runs.filter(r => r.length === A3_FIXTURES.length).length, instrumentation: instrumentedProgress(), runs, rawVerdicts, durationsMs }, null, 2),
          { flag: "wx" }
        );
        throw err;
      }

      // Every gate, computed once, persisted with the record.
      const perRun: A3ScanRunGates[] = runs.map((run, i) => gateOf(i + 1, run, modelCalled[i]));
      const failures = perRun.map((g) => a3ScanRunFailures(g));
      const disallowedFlips = crossOf();
      const gates = {
        gateDefinition:
          "A3 scan: every run ≥ A3_PASS_LINE of A3_SCORED_CELLS; FP gate (A3_FP_GATE) 0; hard gates 0; exact (A3_EXACT) in-expectation; tripwires (A3_TRIPWIRES) satisfied; low information (A3_LOW_INFORMATION) low_information with no model call; priority (A) reported === priorityOf(observed); ★2 flips within set or adjacent, never across a hard gate",
        perRun,
        failures,
        disallowedFlips,
      };
      const durationMs = Date.now() - startedAt;
      const file = join(DIR, `a3-scan-${stamp}.json`);
      writeFileSync(file, JSON.stringify({ model, effort, durationMs, points: A3_POINTS, gates, runs, modelCalled, rawVerdicts, durationsMs }, null, 2), { flag: "wx" });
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

describe.runIf(!enabled)("A3 scan battle (skipped)", () => {
  it("set RUN_A3_REGRESSION=1 to run the paid A3 scan battle (49 fixtures × 3 runs)", () => {
    expect(true).toBe(true);
  });
});
