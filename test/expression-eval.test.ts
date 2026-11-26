import { describe, expect, it } from "vitest";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { getContentPack } from "@/content/registry";
import { callExpression, clearExpressionCache } from "@/lib/ai/expression";
import { expressionFlags } from "@/lib/expression/gates";
import { analysisModel } from "@/lib/ai/client";
import { isMockForced } from "@/lib/env";
import { EXPRESSION_CHAR_LIMIT, EXPRESSION_TIMEOUT_MS } from "@/lib/request-timing";
import type { ExpressionResponse } from "@/lib/types";
import { loadEnvLocal } from "./helpers/env";
import { expressionFailures, expressionGates, type ExpressionCall } from "./helpers/expression-gates";
import { EXPRESSION_FIXTURES } from "./fixtures/expression-samples";

/**
 * The expression layer's evaluation (design §6): every fixture × 3 runs (17 at first, 21 since
 * the persona fix round of 2026-11-27), six gates, paid:
 *
 *   RUN_EXPRESSION_EVAL=1 npx vitest run --config scripts/bench/anthropic.vitest.config.ts test/expression-eval.test.ts
 *
 * The architect's ruling ① (2026-11-26): this runs the two production functions the route
 * calls AFTER its 60-word floor (callExpression, expressionFlags), on the fixtures as written,
 * because ten of them are under the floor and the route would answer "too_short" without a
 * call. The floor itself is pinned on both sides (59/60) by test/expression-gates.test.ts.
 * The text is cut to the character limit as the route cuts it. The cache is cleared before
 * every call, so every run asks the model. Gates are computed once and persisted with the
 * record before anything is asserted. The whole set always runs; a single fixture never does.
 */

loadEnvLocal();
const enabled = process.env.RUN_EXPRESSION_EVAL === "1";
const RUNS = 3;

describe.runIf(enabled)("expression evaluation (real model)", () => {
  it(
    "holds the six gates",
    async () => {
      if (isMockForced()) throw new Error("MOCK_MODE=1 is set — refusing to run the paid evaluation");
      const names = Object.fromEntries(getContentPack("A1")!.criterion.checkpoints.map((c) => [c.id, c.name_en]));
      const calls: ExpressionCall[] = [];
      const started = Date.now();
      for (let run = 1; run <= RUNS; run++) {
        for (const f of EXPRESSION_FIXTURES) {
          clearExpressionCache();
          const truncated = f.text.length > EXPRESSION_CHAR_LIMIT;
          const sent = f.text.slice(0, EXPRESSION_CHAR_LIMIT);
          const t0 = Date.now();
          const { anchors, info } = await callExpression(sent);
          const ms = Date.now() - t0;
          let response: ExpressionResponse;
          if (anchors === null) response = { state: "unavailable", truncated, more: false, flags: [] };
          else {
            const { flags, more } = expressionFlags(sent, anchors, []);
            response = { state: flags.length ? "marked" : "none", truncated, more, flags };
          }
          calls.push({ fixtureId: f.id, run, sent, response, anchors, ms, timedOut: anchors === null && ms >= EXPRESSION_TIMEOUT_MS - 500, inputTokens: info.inputTokens, outputTokens: info.outputTokens });
        }
      }
      const gates = expressionGates(EXPRESSION_FIXTURES, calls, RUNS, names);
      const failures = expressionFailures(gates);
      const dir = join(process.cwd(), "test", "results", "expression");
      mkdirSync(dir, { recursive: true });
      const stamp = new Date().toISOString().replace(/[:.]/g, "-");
      const file = join(dir, `expression-eval-${stamp}.json`);
      writeFileSync(
        file,
        JSON.stringify(
          {
            model: analysisModel(),
            effort: "low",
            note: "ruling ①: the two production functions after the route's 60-word floor; the floor has its own unit tests",
            durationMs: Date.now() - started,
            gates,
            failures,
            calls: calls.map(({ sent: _s, ...c }) => c),
          },
          null,
          2
        ),
        { flag: "wx" }
      );
      console.log(file, JSON.stringify({ mustHit: gates.mustHit, p95: gates.time.p95, failures }, null, 2));
      expect(failures).toEqual([]);
    },
    3_600_000
  );
});

describe.runIf(!enabled)("expression evaluation (skipped)", () => {
  it("set RUN_EXPRESSION_EVAL=1 to run the paid evaluation (17 fixtures × 3)", () => {
    expect(EXPRESSION_FIXTURES).toHaveLength(17);
  });
});

describe("the evaluation's gates bite (offline)", () => {
  const names = { problem: "Problem" };
  const fx = EXPRESSION_FIXTURES;
  const x3 = fx.find((f) => f.id === "X3")!;
  const sentence = (piece: string) => ({ start: x3.text.indexOf(piece), end: x3.text.indexOf(piece) + piece.length });
  const call = (flags: ExpressionResponse["flags"], over: Partial<ExpressionCall> = {}): ExpressionCall => ({
    fixtureId: "X3",
    run: 1,
    sent: x3.text,
    response: { state: flags.length ? "marked" : "none", truncated: false, more: false, flags },
    anchors: [],
    ms: 1000,
    timedOut: false,
    ...over,
  });
  it("a flag on a sentence that names its survey is a false positive", () => {
    const g = expressionGates([x3], [call([{ category: "unsourced_claim", ...sentence("In my survey of 24 classmates"), pointId: null }])], 1, names);
    expect(g.falsePositives).toHaveLength(1);
  });
  it("the target hit counts; a miss fails must-hit; out-of-bounds fails integrity; a timeout fails time", () => {
    const hit = call([{ category: "unsourced_claim", ...sentence("Around 70% of teenagers"), pointId: null }]);
    expect(expressionGates([x3], [hit], 1, names).mustHit.cells.X3).toBe(1);
    expect(expressionFailures(expressionGates([x3], [call([])], 1, names)).some((f) => f.startsWith("must hit"))).toBe(true);
    const oob = call([{ category: "several_ideas", start: 0, end: 99999, pointId: null }]);
    expect(expressionGates([x3], [oob], 1, names).integrity.length).toBeGreaterThan(0);
    expect(expressionFailures(expressionGates([x3], [{ ...hit, timedOut: true, response: null }], 1, names)).some((f) => f.startsWith("time"))).toBe(true);
  });
  it("two quiet-fixture flags across runs fail the quiet gate", () => {
    const n1 = fx.find((f) => f.id === "N1")!;
    const c = (run: number): ExpressionCall => ({ fixtureId: "N1", run, sent: n1.text, response: { state: "marked", truncated: false, more: false, flags: [{ category: "several_ideas", start: 0, end: 10, pointId: null }] }, anchors: [], ms: 1, timedOut: false });
    expect(expressionGates([n1], [c(1)], 3, names).quiet).toEqual([]);
    expect(expressionGates([n1], [c(1), c(2)], 3, names).quiet).toHaveLength(1);
  });
});
