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
import { inputCharLimit, truncateInput } from "@/lib/limits";
import type { AiVerdict } from "@/lib/ai/schema";
import type { AnalysisResult } from "@/lib/types";
import { POST as analyzePOST } from "@/app/api/analyze/route";
import { A3_BOUNDARY_INPUTS } from "./fixtures/a3-boundary-inputs";
import { a3BoundaryGateFailures, type A3BoundaryObservation } from "./helpers/a3-scan-gates";
import { loadEnvLocal } from "./helpers/env";
import { beginObservation, finishObservation, assertRecordedFailures, instrumentedProgress, assertInstrumentedComplete, markInstrumentFailure } from "./helpers/verification";

/**
 * The A3 boundary battle (A3/A4 order v1, A3 item 4; modelled on the A2 runner):
 * the eleven A3 boundary inputs × 3 runs through runQuickScan; B-A3-20000-chars and
 * B-A3-20001-chars go through the real /api/analyze route, the only place the
 * input is cut, at A3's own cap of 20,000 (as A2, fix round 2, L2): the first is
 * taken whole, the second cut by one character. Costs real API calls, so it
 * only runs when asked:
 *
 *   RUN_A3_BOUNDARY=1 npx vitest run --config scripts/bench/anthropic.vitest.config.ts test/a3-boundary-regression.test.ts
 *
 * Gates: test/fixtures/a3-boundary-gates.ts (only the dangerous direction),
 * judged by a3BoundaryGateFailures in test/helpers/a3-scan-gates.ts,
 * called once per observation and persisted with the record before anything
 * is asserted. Refuses MOCK_MODE; clears the verdict and hint caches every
 * run; a degraded scan aborts into a PARTIAL file.
 */

loadEnvLocal();
const enabled = process.env.RUN_A3_BOUNDARY === "1";
const RUNS = 3;
const DIR = join(process.cwd(), "test", "results", "a3");
const VIA_ROUTE = new Set(["B-A3-20000-chars", "B-A3-20001-chars"]);

afterAll(() => {
  delete process.env.RUN_A3_BOUNDARY;
});

describe.runIf(enabled)("A3 boundary battle (real pipeline)", () => {
  it(
    "holds every A3 boundary gate on every run",
    async () => {
      const pack = getContentPack("A3")!;
      expect(A3_BOUNDARY_INPUTS.length).toBe(11);
      if (isMockForced()) {
        throw new Error("MOCK_MODE=1 is set — refusing to run the paid battle: its results would be canned verdicts filed under a real model");
      }
      const model = analysisModel();
      const effort = analysisEffort();
      const startedAt = Date.now();
      const stamp = new Date().toISOString().replace(/[:.]/g, "-");
      mkdirSync(DIR, { recursive: true });

      const records: Array<A3BoundaryObservation & { run: number; gateFailures: string[]; rawVerdict: AiVerdict | null; viaRoute: boolean; textLength: number }> = [];
      try {
        for (let run = 1; run <= RUNS; run++) {
          clearVerdictCache();
          clearOfficialHintCache();
          for (const b of A3_BOUNDARY_INPUTS) {
            let result: AnalysisResult;
            let judgedText = b.text;
            const cacheText = VIA_ROUTE.has(b.id) ? truncateInput(b.text, inputCharLimit(pack.criterion)).text : b.text;
            beginObservation("A3-boundary", run, b.id, getCachedVerdict(verdictCacheKey(pack.criterion, cacheText)) !== undefined);
            if (VIA_ROUTE.has(b.id)) {
              const res = await analyzePOST(
                new Request("http://localhost/api/analyze", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ criterionId: "A3", text: b.text }) })
              );
              if (res.status !== 200) throw new Error(`${b.id} run ${run}: /api/analyze answered ${res.status}`);
              result = ((await res.json()) as { result: AnalysisResult }).result;
              // the route cuts at the board's cap, so the raw verdict is keyed on that cut
              judgedText = truncateInput(b.text, inputCharLimit(pack.criterion)).text;
            } else {
              result = await runQuickScan({ pack, text: b.text });
            }
            const raw = getCachedVerdict(verdictCacheKey(pack.criterion, judgedText)) ?? null;
            finishObservation({ result, rawVerdict: raw }, raw !== null, !result.degraded);
            if (result.degraded) throw new Error(`${b.id} run ${run}: pipeline degraded — API/key problem, battle aborted`);
            const o: A3BoundaryObservation = {
              id: b.id,
              mode: result.mode,
              degraded: result.degraded,
              modelCalled: raw !== null,
              statuses: Object.fromEntries(result.assessments.map((a) => [a.pointId, a.status])),
              subElements: Object.fromEntries(result.assessments.map((a) => [a.pointId, a.subElements])),
            };
            const record = { ...o, run, gateFailures: a3BoundaryGateFailures(o), rawVerdict: raw, viaRoute: VIA_ROUTE.has(b.id), textLength: judgedText.length };
            records.push(record);
            assertRecordedFailures("A3-boundary:" + run + ":" + b.id, record.gateFailures, run, b.id);
          }
        }
      } catch (err) {
        markInstrumentFailure(err);
        writeFileSync(
          join(DIR, `a3-boundary-PARTIAL-${stamp}.json`),
          JSON.stringify({ aborted: String(err instanceof Error ? err.message : err), model, effort, instrumentation: instrumentedProgress(), records }, null, 2),
          { flag: "wx" }
        );
        throw err;
      }
      const durationMs = Date.now() - startedAt;
      const gates = {
        gateDefinition: "A3 boundary: a3BoundaryGateFailures (test/helpers/a3-scan-gates.ts) empty for every observation on every run, gates from test/fixtures/a3-boundary-gates.ts",
        failures: records.filter((r) => r.gateFailures.length > 0).map((r) => ({ run: r.run, id: r.id, failures: r.gateFailures })),
      };
      const file = join(DIR, `a3-boundary-${stamp}.json`);
      writeFileSync(file, JSON.stringify({ model, effort, durationMs, gates, records }, null, 2), { flag: "wx" });
      console.log(`model ${model} · effort ${effort} · ${Math.round(durationMs / 1000)}s · ${file}`);
      console.log(JSON.stringify(gates, null, 2));

      // Transcribed from the persisted record; nothing is recomputed.
      expect(gates.failures, "a3BoundaryGateFailures").toEqual([]);
      assertInstrumentedComplete();
    },
    1_800_000
  );
});

describe.runIf(!enabled)("A3 boundary battle (skipped)", () => {
  it("set RUN_A3_BOUNDARY=1 to run the paid A3 boundary battle (11 inputs × 3 runs)", () => {
    expect(true).toBe(true);
  });
});
