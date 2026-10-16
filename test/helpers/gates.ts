import type { AnalysisResult, DowngradeCause, Verdict } from "@/lib/types";
import { expectationAllows, type Fixture } from "../fixtures/student-samples";
import forbiddenKeys from "../forbidden_copy_keys.json";

/**
 * The battle's gate code, moved here VERBATIM from test/regression.test.ts on
 * 2026-08-15 so that a bench can CALL it. Until then every off-runner reducer
 * re-implemented these checks, and the bench's copy was blind to the FP gate
 * for a whole day — the instrument ruling of 2026-08-14 forbids exactly that.
 * Nothing in here is new logic; `fpSatisfiedFailures` is the runner's inline
 * expression lifted into a function: same test, same order.
 */

export const POINTS = ["persona", "problem", "context", "justification", "evidence"];

export const FP_GATE = new Set([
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

export const FORBIDDEN = new Set(forbiddenKeys.keys);
// Globally forbidden: unreachable by construction AND absence-asserting. If
// one of these resolves anywhere, the gate topology regressed (architect
// ruling 2026-08-07 — the copy-key gate is now defence in depth, not an
// F11-only check).
export const FORBIDDEN_GLOBAL = new Set(forbiddenKeys.unreachable_keys);

export interface FixtureRun {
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

export function toRun(fixtureId: string, result: AnalysisResult): FixtureRun {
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
export function hardGateFailures(f: Fixture, r: FixtureRun): string[] {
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
export function globalCopyKeyFailures(r: FixtureRun): string[] {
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

/**
 * The FP gate — lifted from the battle's scoreRun loop. A board other than A1
 * passes its own gate set and points (A2 code order, item 1); A1's callers
 * pass nothing and get A1's, as before.
 */
export function fpSatisfiedFailures(f: Fixture, r: FixtureRun, gate: ReadonlySet<string> = FP_GATE, points: readonly string[] = POINTS): string[] {
  const fails: string[] = [];
  for (const p of points) {
    const expected = f.expected[p];
    const actual = r.statuses[p];
    if (
      gate.has(f.id) &&
      actual === "satisfied" &&
      !expectationAllows(expected, "satisfied")
    ) {
      fails.push(`${f.id}.${p}`);
    }
  }
  return fails;
}
