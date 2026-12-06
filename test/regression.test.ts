import { describe, expect, it } from "vitest";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { getContentPack } from "@/content/registry";
import { runQuickScan } from "@/lib/pipeline";
import { clearVerdictCache, getCachedVerdict, verdictCacheKey } from "@/lib/ai/cache";
import { analysisModel } from "@/lib/ai/client";
import { analysisEffort } from "@/lib/ai/effort";
import { isMockForced } from "@/lib/env";
import type { AiVerdict } from "@/lib/ai/schema";
import { FIXTURES } from "./fixtures/student-samples";
import forbiddenKeys from "./forbidden_copy_keys.json";
import { loadEnvLocal } from "./helpers/env";
import { createA1ScanGates, a1RunFailures } from "./helpers/a1-verification-gates";
import { beginObservation, finishObservation, observedValueGate, instrumentationEnabled, instrumentedProgress, assertInstrumentedComplete, markInstrumentFailure } from "./helpers/verification";
import {
  POINTS,
  toRun,
  type FixtureRun,
} from "./helpers/gates";

/**
 * The J7 regression battle (V1_SPRINT1_SPEC — the sole acceptance yardstick):
 * 17 fixtures / 85 verdict points / 3 runs. Costs real API calls, so it only
 * runs when explicitly requested:
 *
 *   RUN_REGRESSION=1 npx vitest run test/regression.test.ts
 *
 * Gates, EVERY run independently:
 *   - verdict points ≥ 77/85
 *   - legacy hard set intact: FP-satisfied = 0 on F1/F3/F5/F6/F7, F2/F8 exact
 *     5/5, F9 J/E never satisfied, F10 E satisfied
 *   - priority, reformed (Sprint 2): (A) reported === priorityOf(observed) on
 *     all 17 — a wiring check, stricter than the old F1-F10-only gate; and
 *     (B) === the expected value ONLY for F1-F10 fixtures whose every cell
 *     landed in-expectation. Hard equality against the expected status vector
 *     is abolished: it charged status drift twice and contradicted ★2, which
 *     rules the very same adjacent flip legal.
 *   - per-fixture hard gates from the bank: neverStatus / mustCause /
 *     neverAllSatisfied / zeroCoherence / forbiddenKeysFor / identicalAcrossRuns
 * Determinism (★2 protocol): cross-run flips legal only within expectation
 * sets or adjacent non-hard tiers; a gate-crossing flip in any run fails all.
 *
 * A report (85×3 detail, hard gates itemised, J0/F7 side-effect, resolved
 * rationaleKey capture) is written to test/results/ BEFORE asserting, so a
 * failing run still leaves its evidence.
 */

loadEnvLocal();
const enabled = process.env.RUN_REGRESSION === "1";
const RUNS = 3;


describe.runIf(enabled)("J7 regression battle (real pipeline)", () => {
  it(
    "meets every V1_SPRINT1_SPEC J7 gate",
    async () => {
      const pack = getContentPack("A1")!;

      // The 85-point arithmetic is fixed: 17 fixtures × 5. Refusing to run at
      // any other count enforces the F15 sign-off gate mechanically.
      expect(
        FIXTURES.length,
        "battle roster must be exactly 17 fixtures — is F15 signed into the bank?"
      ).toBe(17);
      const TOTAL = FIXTURES.length * POINTS.length; // 85
      const PASS_LINE = 77;

      // Round 4, B2. With MOCK_MODE=1 the pipeline answers from canned
      // verdicts, and nothing in a result says so: an offline "battle" scores
      // 55/85 with 7 FP-gate and 11 hard-gate failures, and the report would
      // stamp the real model's name on them. Refuse before the first call.
      if (isMockForced()) {
        throw new Error(
          "MOCK_MODE=1 is set — refusing to run the paid battle: its results would be canned verdicts filed under a real model"
        );
      }
      const model = analysisModel();
      const effort = analysisEffort();
      const startedAt = Date.now();

      const runs: FixtureRun[][] = [];
      // The model's own verdict for every call, kept so a later refactor can
      // replay them through merge/copy and prove the host side byte-identical
      // (round 4 step 3). Read back from the J3 verdict cache, where the
      // pipeline stores the raw verdict before merging; null = no call made
      // (the low-information path).
      const rawVerdicts: Array<Record<string, AiVerdict | null>> = [];
      const { scoreRun, flipAudit, confusion } = createA1ScanGates(pack.criterion);
      const outcomeOf = (runNo: number, rows: FixtureRun[]) => {
        const members = rows.map(r => r.fixtureId);
        const complete = members.length === FIXTURES.length && FIXTURES.every(f => members.includes(f.id));
        return observedValueGate("A1-scan-per-run:" + runNo, { rows }, () => {
          const score = scoreRun(rows, runNo === 1 && complete);
          return { score, failures: a1RunFailures(score, complete, members) };
        }, o => o.failures, { run: runNo, members, complete, finalRunGate: complete });
      };
      const crossOf = (observedRuns: FixtureRun[][]) => observedValueGate("A1-scan-cross", { runs: observedRuns },
        () => flipAudit(observedRuns), g => g.disallowedFlips, {
          members: observedRuns.flatMap((rows,i) => rows.map(r => (i+1) + ":" + r.fixtureId)),
          complete: observedRuns.length === 3 && observedRuns.every(r => r.length === FIXTURES.length),
        });

      try {
        for (let runIdx = 0; runIdx < RUNS; runIdx++) {
          // Each run must be an independent judgment — the J3① verdict cache
          // would otherwise replay run 1 and fake perfect determinism.
          clearVerdictCache();
          const runResults: FixtureRun[] = [];
          const runRaw: Record<string, AiVerdict | null> = {};
          rawVerdicts.push(runRaw);
          for (const f of FIXTURES) {
            beginObservation("A1-scan", runIdx + 1, f.id, getCachedVerdict(verdictCacheKey(pack.criterion, f.text)) !== undefined);
            const result = await runQuickScan({ pack, text: f.text });
            runRaw[f.id] = getCachedVerdict(verdictCacheKey(pack.criterion, f.text)) ?? null;
            finishObservation({ result, rawVerdict: runRaw[f.id] }, runRaw[f.id] !== null, !result.degraded);
            if (result.degraded) {
              throw new Error(
                `${f.id} run ${runIdx + 1}: pipeline degraded — API/key problem, regression aborted`
              );
            }
            runResults.push(toRun(f.id, result));
            if (instrumentationEnabled()) { outcomeOf(runIdx + 1, runResults); crossOf([...runs, runResults]); }
          }
          runs.push(runResults);
        }
      } catch (err) {
        markInstrumentFailure(err);
        // A battle that dies mid-flight (credit exhaustion, outage) must not
        // also throw away the rounds it already paid for — dump them before
        // rethrowing, so the next attempt starts from evidence, not zero.
        const dir = join(process.cwd(), "test", "results");
        mkdirSync(dir, { recursive: true });
        const stamp = new Date().toISOString().replace(/[:.]/g, "-");
        writeFileSync(
          join(dir, `regression-PARTIAL-${stamp}.json`),
          JSON.stringify(
            {
              aborted: String(err instanceof Error ? err.message : err),
              model,
              effort,
              completedRuns: instrumentedProgress()?.completedRuns.length ?? runs.length,
              instrumentation: instrumentedProgress(),
              runs,
              rawVerdicts,
            },
            null,
            2
          )
        );
        throw err;
      }

      const runOutcomes = runs.map((run, i) => outcomeOf(i + 1, run));
      const runScores = runOutcomes.map(o => o.score);

      // ---- flip audit (★2 protocol; gate-crossing flips are fatal) --------
      const { disallowedFlips, flipLog, reasonFlips, causeFlips } = crossOf(runs);

      // ---- J0 side-effect check (F7): report attachment -------------------
      const f7PerRun = runs.map(
        (run) => run.find((r) => r.fixtureId === "F7_sourced_but_faceless")!.statuses.justification
      );

      // ---- resolved rationaleKey samples (report attachment) --------------
      const keySamples = [
        "F11_narrative_consequence",
        "FE_R2_role2_only",
        "F13_three_topic_platter",
        // Rider 2 on the F8 ruling: when evidence lands on the set's
        // uncertain member, the report must show WHICH sentence the student
        // is told — an honest set member can still route to dishonest copy.
        "F8_second_language",
      ].map((id) => ({
        fixture: id,
        perRun: runs.map((run) => {
          const r = run.find((x) => x.fixtureId === id)!;
          return Object.fromEntries(
            POINTS.map((p) => [
              p,
              {
                status: r.statuses[p],
                cause: r.causes[p],
                key: r.rationaleKeys[p],
                copy: r.rationales[p],
              },
            ])
          );
        }),
      }));

      // ---- write the report BEFORE asserting ------------------------------
      const gates = {
        model: process.env.ANALYSIS_MODEL ?? "claude-sonnet-5",
        gateDefinition:
          "J7 + Sprint 2 priority reform: every run ≥77/85 + all hard gates; priority (A) reported === priorityOf(observed) on all 17, (B) === expected only where every cell of an F1-F10 fixture landed in-expectation; ★2 determinism (gate-crossing flip in any run = total fail)",
        perRun: runScores.map((s, i) => ({
          run: i + 1,
          verdictPoints: `${s.exact}/${TOTAL} (gate ≥${PASS_LINE})`,
          legacySubtotal: `${s.legacyExact}/50`,
          falsePositiveSatisfied: s.fpSatisfied,
          f2: `${s.f2}/5`,
          f8: `${s.f8}/5`,
          hardGateFails: s.hardGateFails,
          priorityConsistencyA: s.priorityInconsistent.length === 0
            ? `clean (17/17)`
            : s.priorityInconsistent,
          prioritySemanticB: `${s.prioritySemanticScope - s.prioritySemanticFails.length}/${s.prioritySemanticScope} in scope`,
          prioritySemanticFails: s.prioritySemanticFails,
          priorityObservedOnNewFixtures: s.priorityObservedNew,
          misses: s.misses,
        })),
        // S2-J1 SOFT — recorded, gates nothing this cycle. Hardening is a
        // later decision taken on this evidence.
        subElementsSoft: FIXTURES.filter((f) => f.expectedSubElements).map((f) => ({
          fixture: f.id,
          perRun: runs.map((run) => {
            const r = run.find((x) => x.fixtureId === f.id)!;
            const rows: string[] = [];
            for (const [point, want] of Object.entries(f.expectedSubElements!)) {
              for (const [subId, expected] of Object.entries(want)) {
                const got = r.subElements[point]?.[subId] ?? "(absent from output)";
                rows.push(`${point}.${subId}: expected ${expected}, got ${got}${got === expected ? "" : "  <-- differs"}`);
              }
            }
            return rows;
          }),
        })),
        j0SideEffectF7Justification: f7PerRun,
        flips: flipLog,
        disallowedFlips,
        reasonCodeFlips: reasonFlips,
        causeFlips,
        rationaleKeySamples: keySamples,
      };

      const stamp = new Date().toISOString().replace(/[:.]/g, "-");
      const dir = join(process.cwd(), "test", "results");
      mkdirSync(dir, { recursive: true });
      const reportPath = join(dir, `regression-${stamp}.json`);
      const durationMs = Date.now() - startedAt;
      writeFileSync(
        reportPath,
        JSON.stringify({ model, effort, durationMs, gates, confusion, runs, rawVerdicts }, null, 2)
      );
      console.log(`model ${model} · effort ${effort} · ${Math.round(durationMs / 1000)}s`);
      console.log(`\nregression report: ${reportPath}`);
      console.log(JSON.stringify(gates, null, 2));

      // ---- assert (every run, every gate) ---------------------------------
      runOutcomes.forEach((o, i) => expect(o.failures, `run ${i + 1}`).toEqual([]));
      expect(disallowedFlips, "disallowed cross-run flips").toEqual([]);
      assertInstrumentedComplete();
    },
    2_400_000
  );
});

describe.runIf(!enabled)("regression (skipped)", () => {
  it("set RUN_REGRESSION=1 to run the paid J7 battle (17 fixtures × 3 runs)", () => {
    expect(true).toBe(true);
  });
});
