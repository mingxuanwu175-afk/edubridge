import { describe, expect, it } from "vitest";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { getContentPack } from "@/content/registry";
import { analysisModel } from "@/lib/ai/client";
import { analysisEffort } from "@/lib/ai/effort";
import { isMockForced } from "@/lib/env";
import { clearVerdictCache } from "@/lib/ai/cache";
import { runQuickScan } from "@/lib/pipeline";
import { expectationAllows } from "./fixtures/student-samples";
import { PX7_MIN_SATISFIED, RESTATES_CAUSE_KEY, pxFixturesFor } from "./fixtures/px-samples";
import { POINTS, hardGateFailures, toRun } from "./helpers/gates";
import { loadEnvLocal } from "./helpers/env";
import { pxResultName } from "./helpers/battle-files";

/**
 * The PX battle (fix round §五). Paid, so gated like the others:
 *
 *   RUN_PX_BATTLE=1 npx vitest run test/px-regression.test.ts
 *   PX_PHASE=B RUN_PX_BATTLE=1 npx vitest run test/px-regression.test.ts
 *
 * A is the baseline, on judgment code nobody has touched; B is the same family
 * after the consequence lexicon gains a word. Same discipline as every other
 * battle: the table and the prediction are committed before it fires, the
 * gates are the production ones from test/helpers/gates.ts, and a break stops
 * the round instead of being re-thrown.
 */

loadEnvLocal();
const enabled = process.env.RUN_PX_BATTLE === "1";
const PHASE = process.env.PX_PHASE === "B" ? "B" : "A";
const RUNS = 3;
const FIXTURES = pxFixturesFor(PHASE);

describe.runIf(enabled)(`PX battle, phase ${PHASE}`, () => {
  it("holds every PX gate", { timeout: 30 * 60 * 1000 }, async () => {
    if (isMockForced()) throw new Error("MOCK_MODE=1 is set — refusing to run a paid battle on canned verdicts");
    const pack = getContentPack("A1")!;
    const model = analysisModel();
    const effort = analysisEffort();
    const startedAt = Date.now();
    const runs: Record<string, ReturnType<typeof toRun>>[] = [];
    const dir = join(process.cwd(), "test", "results");
    mkdirSync(dir, { recursive: true });

    for (let r = 0; r < RUNS; r++) {
      clearVerdictCache(); // each run an independent judgment
      const run: Record<string, ReturnType<typeof toRun>> = {};
      for (const f of FIXTURES) {
        const result = await runQuickScan({ pack, text: f.text });
        run[f.id] = toRun(f.id, result);
      }
      runs.push(run);
    }

    // ── gates: the production ones, plus the two this family declares ──
    const fails: string[] = [];
    const observed: string[] = [];
    runs.forEach((run, i) => {
      for (const f of FIXTURES) {
        const r = run[f.id];
        fails.push(...hardGateFailures(f, r).map((m) => `run ${i + 1}: ${m}`));
        for (const p of POINTS) {
          if (!expectationAllows(f.expected[p], r.statuses[p])) {
            observed.push(`run ${i + 1}: ${f.id}.${p} outside its declared set: ${r.statuses[p]}`);
          }
        }
        // the locked cell: while the lexicon lacks the word, these three must
        // resolve the restates_cause sentence and nothing else
        if (/^PX-[123]_/.test(f.id) && PHASE === "A" && r.rationaleKeys.justification !== RESTATES_CAUSE_KEY) {
          fails.push(`run ${i + 1}: ${f.id}.justification key is ${r.rationaleKeys.justification}, expected ${RESTATES_CAUSE_KEY}`);
        }
        if (f.id.startsWith("PX-7")) {
          const satisfied = POINTS.filter((p) => r.statuses[p] === "satisfied").length;
          if (satisfied < PX7_MIN_SATISFIED) {
            fails.push(`run ${i + 1}: ${f.id} has ${satisfied} satisfied, needs ${PX7_MIN_SATISFIED}`);
          }
        }
      }
    });

    const durationMs = Date.now() - startedAt;
    const table = FIXTURES.map((f) => ({
      id: f.id,
      statuses: runs.map((run) => POINTS.map((p) => `${p}=${run[f.id].statuses[p]}`).join(" ")),
      justificationKey: runs.map((run) => run[f.id].rationaleKeys.justification),
      evidence: runs.map((run) => ({
        status: run[f.id].statuses.evidence,
        cause: run[f.id].causes.evidence,
        key: run[f.id].rationaleKeys.evidence,
        subElements: run[f.id].subElements.evidence,
      })),
    }));
    // One file per firing (fix round 2, item 5); "wx" refuses to overwrite.
    writeFileSync(
      join(dir, pxResultName(PHASE, new Date(startedAt))),
      JSON.stringify({ phase: PHASE, model, effort, durationMs, fails, observed, table, runs }, null, 2),
      { flag: "wx" }
    );
    expect(fails).toEqual([]);
  });
});

describe.runIf(!enabled)("PX battle (skipped)", () => {
  it("set RUN_PX_BATTLE=1 to run the paid PX battle (7 drafts × 3)", () => {
    expect(true).toBe(true);
  });
});
