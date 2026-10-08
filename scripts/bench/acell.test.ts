import { describe, expect, it } from "vitest";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { getContentPack } from "@/content/registry";
import { runQuickScan } from "@/lib/pipeline";
import { clearVerdictCache, getCachedVerdict, verdictCacheKey } from "@/lib/ai/cache";
import { analysisModel } from "@/lib/ai/client";
import { analysisEffort } from "@/lib/ai/effort";
import { isMockForced } from "@/lib/env";
import { FIXTURES, expectationAllows } from "../../test/fixtures/student-samples";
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
 * The 2026-10 round writes elsewhere: add BENCH_STORE_DIR=bench-2610 and point
 * BENCH_METER_OUT into test/results/bench-2610/ (one process at a time).
 *
 * The verdict cache is cleared before every shot, or shots 2–5 would replay
 * shot 1. PASS for a model = all ten shots judged (none degraded) and no
 * hard-gate, FP-gate or copy-key failure on any of them. All shots run either
 * way. Sonnet 5 is run too as the same-session reference; it is not gated here.
 *
 * 2026-10 (entrance check of claude-haiku-5-5), declared before the run:
 *  - guards: the meter must be on (BENCH_COLUMN, BENCH_METER_OUT), effort must be
 *    production's "low", mock must be off — or the run does not start;
 *  - every judged shot also persists its result mode and the model's raw entry
 *    per checkpoint (verdict, reason_code, frame_link, sub_elements), so "the
 *    model said missing" and "the model left the checkpoint out" can be told apart;
 *  - NOT GATED, reported: `satisfiedOutsideSet` — a satisfied on a checkpoint
 *    whose declared expectation does not allow it, by the production function
 *    `expectationAllows` (the one the battle scores with). The pass/fail stays
 *    the production gates, as in the 2026-09-04 regime and round 8.
 */

loadEnvLocal();
const enabled = process.env.RUN_BENCH === "1";
const MODELS = (process.env.BENCH_MODELS ?? "").split(",").map((s) => s.trim()).filter(Boolean);
// the round's directory (2026-10: BENCH_STORE_DIR=bench-2610); the September round's by default
const DIR = process.env.BENCH_STORE_DIR ?? "bench-2609";
const STORE = `${DIR}/cell`;
const ITEMS = [
  { item: "②", fixture: "F9_real_lowband_A" },
  { item: "③", fixture: "F7_sourced_but_faceless" },
] as const;
const N = 5;
const POINTS = ["persona", "problem", "context", "justification", "evidence"] as const;

describe.skipIf(!enabled)("2026-09 entrance ②③: F9 ×5 and F7 ×5 on the real scan path", () => {
  it("per model, ten shots, production gates", { timeout: 60 * 60 * 1000 }, async () => {
    expect(MODELS.length, "set BENCH_MODELS").toBeGreaterThan(0);
    expect(process.env.BENCH_COLUMN, "the meter must be on: set BENCH_COLUMN").toBeTruthy();
    expect(process.env.BENCH_METER_OUT, "the meter must be on: set BENCH_METER_OUT").toBeTruthy();
    expect(analysisEffort(), "production's operating point").toBe("low");
    expect(isMockForced(), "mock must be off").toBe(false);
    expect(existsSync(`test/results/${STORE}.jsonl`), "a fresh store: an old one would be read as settled").toBe(false);
    const store = new BenchStore(STORE);
    const pack = getContentPack("A1")!;
    const out: string[] = [`# ${DIR} entrance ②③ — real scan path, production gates`, ""];
    const before = process.env.ANALYSIS_MODEL;
    try {
      for (const model of MODELS) {
        process.env.ANALYSIS_MODEL = model;
        expect(analysisModel()).toBe(model);
        out.push(`## ${model}`);
        let failed = 0;
        let degraded = 0;
        let outside = 0;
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
            // reported, not gated: satisfied where the declared expectation does not allow it
            const satisfiedOutsideSet = POINTS.filter((p) => run.statuses[p] === "satisfied" && !expectationAllows(f.expected[p], "satisfied"));
            outside += satisfiedOutsideSet.length;
            store.append({
              key, model, item, fixture, i, ms, degraded: false, mode: result.mode,
              statuses: run.statuses, causes: run.causes, rationaleKeys: run.rationaleKeys,
              rawEntries: Object.fromEntries(POINTS.map((p) => {
                const v = raw?.verdicts.find((x) => x.checkpoint_id === p);
                return [p, v ? { verdict: v.verdict, reason_code: v.reason_code, frame_link: v.frame_link, sub_elements: v.sub_elements } : null];
              })),
              satisfiedOutsideSet,
              rawSpans: Object.fromEntries(POINTS.map((p) => [p, raw?.verdicts.find((v) => v.checkpoint_id === p)?.evidence_span ?? null])),
              hardGateFails, fpSatisfied,
            });
            const s = run.statuses;
            out.push(`- ${item} ${fixture} #${i}: P=${s.persona} Pr=${s.problem} C=${s.context} J=${s.justification} E=${s.evidence} ${ms}ms${hardGateFails.length + fpSatisfied.length ? `  !! ${[...hardGateFails, ...fpSatisfied].join("; ")}` : "  ok"}${satisfiedOutsideSet.length ? `  (satisfied outside the declared set, not gated: ${satisfiedOutsideSet.join(", ")})` : ""}`);
          }
        }
        out.push(`→ ${degraded ? `NOT JUDGED (${degraded} degraded)` : failed ? `FAIL (${failed} shot(s) broke a gate)` : "PASS"}  ·  satisfied outside the declared set (not gated): ${outside}`, "");
      }
    } finally {
      if (before === undefined) delete process.env.ANALYSIS_MODEL;
      else process.env.ANALYSIS_MODEL = before;
    }
    mkdirSync(`test/results/${DIR}`, { recursive: true });
    writeFileSync(`test/results/${DIR}/cell.txt`, out.join("\n"), "utf8");
    console.log(out.join("\n"));
  });
});
