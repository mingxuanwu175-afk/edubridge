import { describe, expect, it } from "vitest";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { getContentPack } from "@/content/registry";
import { runQuickScan } from "@/lib/pipeline";
import { selectPriority } from "@/lib/priority";
import { clearVerdictCache } from "@/lib/ai/cache";
import type { AnalysisResult, DowngradeCause, Verdict } from "@/lib/types";
import { FIXTURES, expectationAllows, type Fixture } from "./fixtures/student-samples";
import forbiddenKeys from "./forbidden_copy_keys.json";
import { loadEnvLocal } from "./helpers/env";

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

const POINTS = ["persona", "problem", "context", "justification", "evidence"];
const LEGACY_IDS = [
  "F1_vague_intent",
  "F2_causal_trap",
  "F3_selfrating_persona",
  "F4_full_pass",
  "F5_cause_not_stake",
  "F6_stakes_without_problem",
  "F7_sourced_but_faceless",
  "F8_second_language",
  "F9_real_lowband_A",
  "F10_survey_attribution",
];
const FP_GATE = new Set([
  "F1_vague_intent",
  "F3_selfrating_persona",
  "F5_cause_not_stake",
  "F6_stakes_without_problem",
  "F7_sourced_but_faceless",
  // S2-J4 (2026-08-08): a survey sample is what the data describes, not the
  // person the solution is for. Admitted the same battle as the persona
  // boundary sentence that makes it holdable — a gate never lands before its
  // mechanism. F10 is also the commonest real G9 draft shape (a copied teacher
  // survey summary), so a false green here skips the persona synthesis the
  // assignment actually asks for.
  "F10_survey_attribution",
]);
const EXACTNESS_FIXTURES = new Set(["F2_causal_trap", "F8_second_language"]);
const FORBIDDEN = new Set(forbiddenKeys.keys);
// Globally forbidden: unreachable by construction AND absence-asserting. If
// one of these resolves anywhere, the gate topology regressed (architect
// ruling 2026-08-07 — the copy-key gate is now defence in depth, not an
// F11-only check).
const FORBIDDEN_GLOBAL = new Set(forbiddenKeys.unreachable_keys);

interface FixtureRun {
  fixtureId: string;
  statuses: Record<string, Verdict>;
  reasonCodes: Record<string, string | null>;
  causes: Record<string, DowngradeCause | null>;
  rationaleKeys: Record<string, string | null>;
  /** S2-J1: observed sub-element states, recorded only */
  subElements: Record<string, Record<string, string>>;
  /** the resolved copy itself — rider 2 on the F8 ruling: a set member must
   *  still be auditable for what it TELLS the student, not just how it scores */
  rationales: Record<string, string>;
  priority: string | null;
  degraded: boolean;
  mode: string;
}

function toRun(fixtureId: string, result: AnalysisResult): FixtureRun {
  const statuses: Record<string, Verdict> = {};
  const reasonCodes: Record<string, string | null> = {};
  const causes: Record<string, DowngradeCause | null> = {};
  const rationaleKeys: Record<string, string | null> = {};
  const rationales: Record<string, string> = {};
  const subElements: Record<string, Record<string, string>> = {};
  for (const a of result.assessments) {
    statuses[a.pointId] = a.status as Verdict;
    reasonCodes[a.pointId] = a.reasonCode;
    causes[a.pointId] = a.cause;
    rationaleKeys[a.pointId] = a.rationaleKey;
    rationales[a.pointId] = a.rationale;
    subElements[a.pointId] = a.subElements;
  }
  return {
    fixtureId,
    statuses,
    reasonCodes,
    causes,
    rationaleKeys,
    rationales,
    subElements,
    priority: result.priorityPointId,
    degraded: result.degraded,
    mode: result.mode,
  };
}

/** Per-fixture hard-gate evaluation for ONE run. Returns failure strings. */
function hardGateFailures(f: Fixture, r: FixtureRun): string[] {
  const fails: string[] = [];
  const g = f.hardGates;
  if (!g) return fails;
  for (const p of g.neverSatisfied ?? []) {
    if (r.statuses[p] === "satisfied") fails.push(`${f.id}.${p} must never be satisfied`);
  }
  for (const p of g.mustBeSatisfied ?? []) {
    if (r.statuses[p] !== "satisfied") fails.push(`${f.id}.${p} must be satisfied, got ${r.statuses[p]}`);
  }
  for (const [p, banned] of Object.entries(g.neverStatus ?? {})) {
    if (banned.includes(r.statuses[p])) fails.push(`${f.id}.${p} hit banned status ${r.statuses[p]}`);
  }
  for (const [p, cause] of Object.entries(g.mustCause ?? {})) {
    if (r.causes[p] !== cause) fails.push(`${f.id}.${p} cause must be ${cause}, got ${r.causes[p]}`);
  }
  for (const [p, causes] of Object.entries(g.causeIn ?? {})) {
    // A satisfied checkpoint was never downgraded, so it has no cause to name.
    if (r.statuses[p] === "satisfied") continue;
    const actual = r.causes[p];
    if (!actual || !causes.includes(actual)) {
      fails.push(`${f.id}.${p} cause must be one of ${causes.join("|")}, got ${actual}`);
    }
  }
  if (g.neverAllSatisfied && POINTS.every((p) => r.statuses[p] === "satisfied")) {
    fails.push(`${f.id} came back 5/5 satisfied — hard-banned`);
  }
  if (g.zeroCoherence) {
    for (const p of POINTS) {
      if (r.causes[p] === "coherence_mismatch") {
        fails.push(`${f.id}.${p} carries coherence_mismatch — zero-coherence fixture`);
      }
    }
  }
  for (const p of g.forbiddenKeysFor ?? []) {
    const key = r.rationaleKeys[p];
    if (key && FORBIDDEN.has(key)) {
      fails.push(`${f.id}.${p} resolved forbidden copy key ${key}`);
    }
  }
  return fails;
}

/** Global copy-key gate — applies to every fixture, every checkpoint. */
function globalCopyKeyFailures(r: FixtureRun): string[] {
  const fails: string[] = [];
  for (const p of POINTS) {
    const key = r.rationaleKeys[p];
    if (key && FORBIDDEN_GLOBAL.has(key)) {
      fails.push(
        `${r.fixtureId}.${p} resolved ${key} — an absence-asserting string that is supposed to be unreachable; the gate topology regressed`
      );
    }
  }
  return fails;
}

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

      const runs: FixtureRun[][] = [];
      try {
        for (let runIdx = 0; runIdx < RUNS; runIdx++) {
          // Each run must be an independent judgment — the J3① verdict cache
          // would otherwise replay run 1 and fake perfect determinism.
          clearVerdictCache();
          const runResults: FixtureRun[] = [];
          for (const f of FIXTURES) {
            const result = await runQuickScan({ pack, text: f.text });
            if (result.degraded) {
              throw new Error(
                `${f.id} run ${runIdx + 1}: pipeline degraded — API/key problem, regression aborted`
              );
            }
            runResults.push(toRun(f.id, result));
          }
          runs.push(runResults);
        }
      } catch (err) {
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
              completedRuns: runs.length,
              runs,
            },
            null,
            2
          )
        );
        throw err;
      }

      const fixtureById = new Map<string, Fixture>(FIXTURES.map((f) => [f.id, f]));
      const confusion: Record<string, Record<string, number>> = {};
      const bump = (point: string, expected: string, actual: string) => {
        const key = `${expected}->${actual}`;
        confusion[point] = confusion[point] ?? {};
        confusion[point][key] = (confusion[point][key] ?? 0) + 1;
      };

      interface RunScore {
        exact: number;
        legacyExact: number;
        misses: string[];
        fpSatisfied: string[];
        f2: number;
        f8: number;
        hardGateFails: string[];
        /** (A) reported priority ≠ priorityOf(observed statuses) — a wiring bug */
        priorityInconsistent: string[];
        /** (B) fixtures whose cells were all in-expectation but whose priority was not */
        prioritySemanticFails: string[];
        /** (B) how many F1-F10 fixtures qualified for the semantic check this run */
        prioritySemanticScope: number;
        priorityObservedNew: Record<string, string | null>;
      }

      const scoreRun = (run: FixtureRun[], tally: boolean): RunScore => {
        let exact = 0;
        let legacyExact = 0;
        const misses: string[] = [];
        const fpSatisfied: string[] = [];
        const hardGateFails: string[] = [];
        const exactOf: Record<string, number> = {};
        const priorityObservedNew: Record<string, string | null> = {};
        const priorityInconsistent: string[] = [];
        const prioritySemanticFails: string[] = [];
        let prioritySemanticScope = 0;
        for (const r of run) {
          const f = fixtureById.get(r.fixtureId)!;
          let fixtureExact = 0;
          let allCellsInExpectation = true;
          for (const p of POINTS) {
            const expected = f.expected[p];
            const actual = r.statuses[p];
            const expLabel = Array.isArray(expected) ? expected.join("|") : expected;
            if (tally) bump(p, expLabel, actual);
            if (expectationAllows(expected, actual)) {
              exact++;
              fixtureExact++;
              if (LEGACY_IDS.includes(f.id)) legacyExact++;
            } else {
              misses.push(`${f.id}.${p}: expected ${expLabel}, got ${actual}`);
              allCellsInExpectation = false;
            }
            if (
              FP_GATE.has(f.id) &&
              actual === "satisfied" &&
              !expectationAllows(expected, "satisfied")
            ) {
              fpSatisfied.push(`${f.id}.${p}`);
            }
          }
          exactOf[r.fixtureId] = fixtureExact;
          hardGateFails.push(...hardGateFailures(f, r), ...globalCopyKeyFailures(r));
          if (!LEGACY_IDS.includes(f.id)) {
            priorityObservedNew[f.id] = r.priority;
          }

          // ---- priority gate, reformed (architect ruling 2026-08-08) ------
          // Hard equality against the EXPECTED status vector is abolished. It
          // charged status drift a second time — drift is already governed by
          // the score axis, the FP gate, the per-fixture hard gates and ★2 —
          // and it contradicted ★2 outright: the same adjacent, non-gate-
          // crossing flip was legal under one axis and fatal under the other.
          // A self-contradicting constitution is not a stricter one.
          //
          // (A) FUNCTION CONSISTENCY, every fixture every run. Stricter than
          // the old gate, which only looked at F1-F10: this watches the wiring
          // and selectPriority itself on all 17. A break here is a bug, not a
          // sample.
          const recomputed = selectPriority(pack.criterion, r.statuses);
          if (recomputed !== r.priority) {
            priorityInconsistent.push(
              `${f.id}: reported ${r.priority}, priorityOf(observed) ${recomputed}`
            );
          }

          // (B) SEMANTIC CHECK, conditional. Only when every cell of an
          // F1-F10 fixture landed inside its declared expectation does the
          // priority have to equal the expected one. Outside that, the drift
          // is someone else's jurisdiction and the priority is recorded, not
          // judged.
          if (LEGACY_IDS.includes(f.id) && allCellsInExpectation) {
            prioritySemanticScope++;
            if (r.priority !== f.expectedPriority) {
              prioritySemanticFails.push(
                `${f.id}: expected ${f.expectedPriority}, got ${r.priority}`
              );
            }
          }
        }
        return {
          exact,
          legacyExact,
          misses,
          fpSatisfied,
          f2: exactOf["F2_causal_trap"],
          f8: exactOf["F8_second_language"],
          hardGateFails,
          priorityInconsistent,
          prioritySemanticFails,
          prioritySemanticScope,
          priorityObservedNew,
        };
      };

      const runScores = runs.map((run, i) => scoreRun(run, i === 0));

      // ---- flip audit (★2 protocol; gate-crossing flips are fatal) --------
      const crossesHardGate = (f: Fixture, point: string, observed: Verdict[]): boolean => {
        if (EXACTNESS_FIXTURES.has(f.id)) {
          // Any flip breaks 5/5 — UNLESS the point carries a declared
          // tolerance set that covers every observed value (F8 evidence,
          // architect ruling 2026-08-07). The set is declared from the rubric
          // in the fixture, so an in-set flip costs no point and crosses no
          // gate; a flip that leaves the set still does.
          const exp = f.expected[point];
          const inSet =
            Array.isArray(exp) && observed.every((v) => expectationAllows(exp, v));
          if (!inSet) return true;
        }
        const g = f.hardGates;
        if (!g) return false;
        if (g.identicalAcrossRuns) return true; // F15: any flip is fatal
        if (g.neverSatisfied?.includes(point) && observed.includes("satisfied")) return true;
        if (g.mustBeSatisfied?.includes(point) && observed.some((v) => v !== "satisfied")) return true;
        const banned = g.neverStatus?.[point];
        if (banned && observed.some((v) => banned.includes(v))) return true;
        return false;
      };

      const TIER: Record<string, number> = { satisfied: 2, uncertain: 1, missing: 0 };
      const disallowedFlips: string[] = [];
      const flipLog: string[] = [];
      const reasonFlips: string[] = [];
      const causeFlips: string[] = [];
      for (const f of FIXTURES) {
        const perRun = runs.map((run) => run.find((r) => r.fixtureId === f.id)!);
        for (const p of POINTS) {
          const observed = perRun.map((r) => r.statuses[p]);
          const distinct = [...new Set(observed)];
          if (distinct.length > 1) {
            const detail = `${f.id}.${p}: ${observed.join("/")}`;
            flipLog.push(detail);
            const expected = f.expected[p];
            const withinSet =
              Array.isArray(expected) &&
              distinct.every((v) => expectationAllows(expected, v));
            const adjacent =
              distinct.length === 2 &&
              Math.abs(TIER[distinct[0]] - TIER[distinct[1]]) === 1;
            const hard = crossesHardGate(f, p, observed);
            if (hard || !(withinSet || adjacent)) {
              disallowedFlips.push(`${detail}${hard ? " [HARD]" : ""}`);
            }
          }
          const codes = new Set(perRun.map((r) => r.reasonCodes[p] ?? "-"));
          if (codes.size > 1) {
            reasonFlips.push(`${f.id}.${p}: ${perRun.map((r) => r.reasonCodes[p] ?? "-").join("/")}`);
          }
          const cs = new Set(perRun.map((r) => r.causes[p] ?? "-"));
          if (cs.size > 1) {
            causeFlips.push(`${f.id}.${p}: ${perRun.map((r) => r.causes[p] ?? "-").join("/")}`);
          }
        }
      }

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
      writeFileSync(reportPath, JSON.stringify({ gates, confusion, runs }, null, 2));
      console.log(`\nregression report: ${reportPath}`);
      console.log(JSON.stringify(gates, null, 2));

      // ---- assert (every run, every gate) ---------------------------------
      runScores.forEach((s, i) => {
        const label = `run ${i + 1}`;
        expect(
          s.exact,
          `${label} verdict ≥${PASS_LINE}/${TOTAL}; misses:\n${s.misses.join("\n")}`
        ).toBeGreaterThanOrEqual(PASS_LINE);
        expect(s.fpSatisfied, `${label} FP satisfied`).toEqual([]);
        expect(s.f2, `${label} F2 exact`).toBe(5);
        expect(s.f8, `${label} F8 exact`).toBe(5);
        expect(s.hardGateFails, `${label} hard gates`).toEqual([]);
        // (A) a break is a wiring bug in selectPriority or its call site.
        expect(
          s.priorityInconsistent,
          `${label} priority (A) reported !== priorityOf(observed)`
        ).toEqual([]);
        // (B) only fixtures whose every cell landed in-expectation are judged.
        expect(
          s.prioritySemanticFails,
          `${label} priority (B) semantic, ${s.prioritySemanticScope} fixtures in scope`
        ).toEqual([]);
      });
      expect(disallowedFlips, "disallowed cross-run flips").toEqual([]);
    },
    2_400_000
  );
});

describe.runIf(!enabled)("regression (skipped)", () => {
  it("set RUN_REGRESSION=1 to run the paid J7 battle (17 fixtures × 3 runs)", () => {
    expect(true).toBe(true);
  });
});
