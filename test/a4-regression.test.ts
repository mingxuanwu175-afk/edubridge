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
import { A4_FIXTURES, A4_ROSTER_SIZE } from "./fixtures/a4-student-samples";
import { A4_POINTS } from "./fixtures/a4-gate-table";
import { loadEnvLocal } from "./helpers/env";
import { toRun, type FixtureRun } from "./helpers/gates";
import { a4DisallowedFlips, a4ScanRunFailures, a4ScanRunGates, type A4ScanRunGates } from "./helpers/a4-scan-gates";
import { beginObservation, finishObservation, observedScanGate, observedCrossGate, instrumentationEnabled, instrumentedProgress, assertInstrumentedComplete, markInstrumentFailure } from "./helpers/verification";

/**
 * The A4 scan battle (A4/A4 order v1, A4 item 4; modelled on the A2 runner):
 * the 52 A4 fixtures × 3 checkpoints × 3 runs. Costs real API calls, so it only runs
 * when asked:
 *
 *   RUN_A4_REGRESSION=1 npx vitest run --config scripts/bench/anthropic.vitest.config.ts test/a4-regression.test.ts
 *
 * One full run of the family ×3, never a fixture rerun to green. The gates
 * are computed once, in test/helpers/a4-scan-gates.ts, persisted with the
 * record, and only transcribed below and by scripts/bench/a4-check.mjs.
 * Refuses MOCK_MODE; clears the verdict and hint caches every run (each run is
 * an independent judgment); a degraded scan aborts the battle into a PARTIAL
 * file (not finished — the whole battle may start again; it is not a
 * judgment). The record is written, with the model and effort stamped and
 * every raw verdict kept for replay, before anything is asserted.
 */

loadEnvLocal();
const enabled = process.env.RUN_A4_REGRESSION === "1";
// BATTLE_RUNS sets the runs (default 3; tier 乙 is 1), as in test/helpers/bcd-battle.ts
const RUNS = ((n) => (Number.isInteger(n) && n >= 1 ? n : 3))(Number(process.env.BATTLE_RUNS ?? "3"));
const DIR = join(process.cwd(), "test", "results", "a4");

afterAll(() => {
  delete process.env.RUN_A4_REGRESSION;
});

describe.runIf(enabled)("A4 scan battle (real pipeline)", () => {
  it(
    "holds every A4 scan gate on every run",
    async () => {
      const pack = getContentPack("A4")!;
      expect(A4_FIXTURES.length, "the A4 roster").toBe(A4_ROSTER_SIZE);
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
      const gateOf = (runNo: number, rows: FixtureRun[], called: Record<string,boolean>) => observedScanGate("A4", A4_FIXTURES, runNo, rows, called, () => a4ScanRunGates(runNo, rows, called), a4ScanRunFailures);
      const crossOf = () => observedCrossGate("A4", A4_FIXTURES.length, runs, () => a4DisallowedFlips(runs));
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
          for (const f of A4_FIXTURES) {
            beginObservation("A4-scan", i + 1, f.id, getCachedVerdict(verdictCacheKey(pack.criterion, f.text)) !== undefined);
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
          join(DIR, `a4-scan-PARTIAL-${stamp}.json`),
          JSON.stringify({ aborted: String(err instanceof Error ? err.message : err), model, effort, completedRuns: instrumentedProgress()?.completedRuns.length ?? runs.filter(r => r.length === A4_FIXTURES.length).length, instrumentation: instrumentedProgress(), runs, rawVerdicts, durationsMs }, null, 2),
          { flag: "wx" }
        );
        throw err;
      }

      // Every gate, computed once, persisted with the record.
      const perRun: A4ScanRunGates[] = runs.map((run, i) => gateOf(i + 1, run, modelCalled[i]));
      const failures = perRun.map((g) => a4ScanRunFailures(g));
      const disallowedFlips = crossOf();
      const gates = {
        gateDefinition:
          "A4 scan: every run ≥ A4_PASS_LINE of A4_SCORED_CELLS; FP gate (A4_FP_GATE) 0; hard gates 0; exact (A4_EXACT) in-expectation; tripwires (A4_TRIPWIRES) satisfied; low information (A4_LOW_INFORMATION) low_information with no model call; priority (A) reported === priorityOf(observed); ★2 flips within set or adjacent, never across a hard gate",
        perRun,
        failures,
        disallowedFlips,
      };
      const durationMs = Date.now() - startedAt;
      const file = join(DIR, `a4-scan-${stamp}.json`);
      writeFileSync(file, JSON.stringify({ model, effort, durationMs, points: A4_POINTS, gates, runs, modelCalled, rawVerdicts, durationsMs }, null, 2), { flag: "wx" });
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

describe.runIf(!enabled)("A4 scan battle (skipped)", () => {
  it("set RUN_A4_REGRESSION=1 to run the paid A4 scan battle (52 fixtures × 3 runs)", () => {
    expect(true).toBe(true);
  });
});
