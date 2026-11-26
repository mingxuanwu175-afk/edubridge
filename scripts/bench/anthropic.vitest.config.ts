import { defineConfig } from "vitest/config";
import path from "node:path";

/**
 * The 2026-09 model bench (docs/model_bench_2026-09.md): the production battle
 * runners and the entrance checks, unchanged, with the per-call meter as a
 * setup file. A config of its own so the project suite never loads the meter.
 * One file per invocation, one invocation at a time (the key and its rate
 * window are shared; teacher calls do not retry):
 *
 *   BENCH_COLUMN=<label> BENCH_METER_OUT=test/results/bench-2609/<label>.meter.jsonl \
 *   ANALYSIS_MODEL=<id> RUN_REGRESSION=1 \
 *   npx vitest run --config scripts/bench/anthropic.vitest.config.ts test/regression.test.ts
 */
export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname, "../..") } },
  test: {
    environment: "node",
    root: path.resolve(__dirname, "../.."),
    include: [
      "test/regression.test.ts",
      "test/answer-regression.test.ts",
      "test/teacher-regression.test.ts",
      "test/g10-teacher-regression.test.ts",
      // A2 content order, section 5: the three A2 runners, metered (not a bench)
      "test/a2-regression.test.ts",
      "test/a2-answer-regression.test.ts",
      "test/a2-boundary-regression.test.ts",
      // A3/A4 order v1, A3 item 4: the three A3 runners, metered
      "test/a3-regression.test.ts",
      "test/a3-answer-regression.test.ts",
      "test/a3-boundary-regression.test.ts",
      // A3/A4 order v1, section 2: the three A4 runners, metered
      "test/a4-regression.test.ts",
      "test/a4-answer-regression.test.ts",
      "test/a4-boundary-regression.test.ts",
      // B/C/D order of 2026-11-21: the per-board runners, metered (shared code in test/helpers/bcd-battle.ts)
      "test/b1-regression.test.ts",
      "test/b1-boundary-regression.test.ts",
      "test/b1-answer-regression.test.ts",
      "test/b2-regression.test.ts",
      "test/b2-boundary-regression.test.ts",
      "test/b2-answer-regression.test.ts",
      "test/b2-image-regression.test.ts",
      "test/b4-image-regression.test.ts",
      "test/d1-image-regression.test.ts",
      "test/expression-eval.test.ts",
      "test/b3-regression.test.ts",
      "test/b3-boundary-regression.test.ts",
      "test/b3-answer-regression.test.ts",
      "test/b4-regression.test.ts",
      "test/b4-boundary-regression.test.ts",
      "test/b4-answer-regression.test.ts",
      "test/c1-regression.test.ts",
      "test/c1-boundary-regression.test.ts",
      "test/c1-answer-regression.test.ts",
      "test/c4-regression.test.ts",
      "test/c4-boundary-regression.test.ts",
      "test/c4-answer-regression.test.ts",
      // staged C2, C3, C5 text exams (architect, 2026-11-26), metered
      "test/c2-regression.test.ts",
      "test/c2-boundary-regression.test.ts",
      "test/c2-answer-regression.test.ts",
      "test/c3-regression.test.ts",
      "test/c3-boundary-regression.test.ts",
      "test/c3-answer-regression.test.ts",
      "test/c5-regression.test.ts",
      "test/c5-boundary-regression.test.ts",
      "test/c5-answer-regression.test.ts",
      "test/d1-regression.test.ts",
      "test/d1-boundary-regression.test.ts",
      "test/d1-answer-regression.test.ts",
      "test/d2-regression.test.ts",
      "test/d2-boundary-regression.test.ts",
      "test/d2-answer-regression.test.ts",
      "test/d3-regression.test.ts",
      "test/d3-boundary-regression.test.ts",
      "test/d3-answer-regression.test.ts",
      "test/d4-regression.test.ts",
      "test/d4-boundary-regression.test.ts",
      "test/d4-answer-regression.test.ts",
      "scripts/bench/aprobe.test.ts",
      "scripts/bench/acell.test.ts",
      "scripts/bench/awarm.test.ts",
      "scripts/bench/ameter.test.ts",
    ],
    setupFiles: ["scripts/bench/anthropic-meter.ts"],
    fileParallelism: false,
  },
});
