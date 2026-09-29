import { describe, expect, it } from "vitest";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { getContentPack } from "@/content/registry";
import { runQuickScan } from "@/lib/pipeline";
import { clearVerdictCache, getCachedVerdict, verdictCacheKey } from "@/lib/ai/cache";
import { analysisModel } from "@/lib/ai/client";
import { FIXTURES } from "../../test/fixtures/student-samples";
import { loadEnvLocal } from "../../test/helpers/env";
import { fpSatisfiedFailures, globalCopyKeyFailures, hardGateFailures, toRun } from "../../test/helpers/gates";
import { BenchStore } from "./store";

/**
 * 2026-09 bench, entrance checks ② F9_real_lowband_A ×5 and ③
 * F7_sourced_but_faceless ×5 (the regime of 2026-09-04), through the REAL scan
 * path: runQuickScan — the production prompt builder WITH the rule priors
 * production sends (every earlier bench column sent empty priors), the
 * production call, merge and view — and the production gate code, called, per
 * shot, with its verdict persisted in the record.
 *
 *   BENCH_COLUMN=entrance BENCH_METER_OUT=test/results/bench-2609/entrance.meter.jsonl \
 *   RUN_BENCH=1 BENCH_MODELS=claude-sonnet-5,claude-sonnet-5-5,claude-haiku-4-5-20251001 \
 *   npx vitest run --config scripts/bench/anthropic.vitest.config.ts scripts/bench/acell.test.ts
 *
 * The verdict cache is cleared before every shot, or shots 2–5 would replay
 * shot 1. PASS for a model = all ten shots judged (none degraded) and no
 * hard-gate, FP-gate or copy-key failure on any of them. All shots run either
 * way. Sonnet 5 is run too as the same-session reference; it is not gated here.
 */

loadEnvLocal();
const enabled = process.env.RUN_BENCH === "1";
const MODELS = (process.env.BENCH_MODELS ?? "").split(",").map((s) => s.trim()).filter(Boolean);
const STORE = "bench-2609/cell";
const ITEMS = [
  { item: "②", fixture: "F9_real_lowband_A" },
  { item: "③", fixture: "F7_sourced_but_faceless" },
] as const;
const N = 5;
const POINTS = ["persona", "problem", "context", "justification", "evidence"] as const;

describe.skipIf(!enabled)("2026-09 entrance ②③: F9 ×5 and F7 ×5 on the real scan path", () => {
  it("per model, ten shots, production gates", { timeout: 60 * 60 * 1000 }, async () => {
    expect(MODELS.length, "set BENCH_MODELS").toBeGreaterThan(0);
    expect(existsSync(`test/results/${STORE}.jsonl`), "a fresh store: an old one would be read as settled").toBe(false);
    const store = new BenchStore(STORE);
    const pack = getContentPack("A1")!;
    const out: string[] = ["# 2026-09 entrance ②③ — real scan path, production gates", ""];
    const before = process.env.ANALYSIS_MODEL;
    try {
      for (const model of MODELS) {
        process.env.ANALYSIS_MODEL = model;
        expect(analysisModel()).toBe(model);
        out.push(`## ${model}`);
        let failed = 0;
        let degraded = 0;
        for (const { item, fixture } of ITEMS) {
          const f = FIXTURES.find((x) => x.id === fixture)!;
          for (let i = 1; i <= N; i++) {
            clearVerdictCache();
            const t0 = performance.now();
            const result = await runQuickScan({ pack, text: f.text });
            const ms = Math.round(performance.now() - t0);
            const key = `${model}|${fixture}|${i}`;
            if (result.degraded) {
              degraded++;
              store.append({ key, model, item, fixture, i, ms, degraded: true, mode: result.mode }, false);
              out.push(`- ${item} ${fixture} #${i}: DEGRADED (${result.mode}) ${ms}ms`);
              continue;
            }
            const run = toRun(f.id, result);
            const raw = getCachedVerdict(verdictCacheKey(pack.criterion, f.text));
            // production gate code, called — the verdict is persisted with the record
            const hardGateFails = [...hardGateFailures(f, run), ...globalCopyKeyFailures(run)];
            const fpSatisfied = fpSatisfiedFailures(f, run);
            if (hardGateFails.length + fpSatisfied.length > 0) failed++;
            store.append({
              key, model, item, fixture, i, ms, degraded: false,
              statuses: run.statuses, causes: run.causes, rationaleKeys: run.rationaleKeys,
              rawSpans: Object.fromEntries(POINTS.map((p) => [p, raw?.verdicts.find((v) => v.checkpoint_id === p)?.evidence_span ?? null])),
              hardGateFails, fpSatisfied,
            });
            const s = run.statuses;
            out.push(`- ${item} ${fixture} #${i}: P=${s.persona} Pr=${s.problem} C=${s.context} J=${s.justification} E=${s.evidence} ${ms}ms${hardGateFails.length + fpSatisfied.length ? `  !! ${[...hardGateFails, ...fpSatisfied].join("; ")}` : "  ok"}`);
          }
        }
        out.push(`→ ${degraded ? `NOT JUDGED (${degraded} degraded)` : failed ? `FAIL (${failed} shot(s) broke a gate)` : "PASS"}`, "");
      }
    } finally {
      if (before === undefined) delete process.env.ANALYSIS_MODEL;
      else process.env.ANALYSIS_MODEL = before;
    }
    mkdirSync("test/results/bench-2609", { recursive: true });
    writeFileSync("test/results/bench-2609/cell.txt", out.join("\n"), "utf8");
    console.log(out.join("\n"));
  });
});
