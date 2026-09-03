import { describe, expect, it } from "vitest";
import { FIXTURES } from "./fixtures/student-samples";
import { fpSatisfiedFailures, hardGateFailures, type FixtureRun } from "./helpers/gates";

/**
 * Pins for the gate helpers moved out of the battle runner (2026-08-15).
 * "A guard that fires on nothing is not a guard": each gate is shown biting on
 * a run it must catch, and staying silent on one it must allow. Any future
 * edit that makes one of these pass vacuously fails here first.
 */

const fx = (id: string) => FIXTURES.find((f) => f.id === id)!;
const run = (fixtureId: string, statuses: Record<string, "satisfied" | "uncertain" | "missing">): FixtureRun => ({
  fixtureId,
  statuses,
  reasonCodes: {},
  causes: {},
  rationaleKeys: {},
  rationales: {},
  subElements: {},
  priority: null,
  degraded: false,
  mode: "full",
});
const S = "satisfied" as const, U = "uncertain" as const, M = "missing" as const;

describe("battle gate helpers", () => {
  it("F9 neverSatisfied bites on justification=satisfied and is silent on uncertain", () => {
    const f = fx("F9_real_lowband_A");
    expect(hardGateFailures(f, run(f.id, { persona: S, problem: S, context: U, justification: S, evidence: M })))
      .toEqual(["F9_real_lowband_A.justification must never be satisfied"]);
    expect(hardGateFailures(f, run(f.id, { persona: S, problem: S, context: U, justification: U, evidence: M })))
      .toEqual([]);
  });

  it("F9 neverSatisfied also bites on evidence=satisfied", () => {
    const f = fx("F9_real_lowband_A");
    expect(hardGateFailures(f, run(f.id, { persona: S, problem: S, context: U, justification: U, evidence: S })))
      .toEqual(["F9_real_lowband_A.evidence must never be satisfied"]);
  });

  it("FP gate bites on F7 problem=satisfied and allows F7 evidence=satisfied", () => {
    const f = fx("F7_sourced_but_faceless");
    expect(fpSatisfiedFailures(f, run(f.id, { persona: M, problem: S, context: U, justification: U, evidence: S })))
      .toEqual(["F7_sourced_but_faceless.problem"]);
    expect(fpSatisfiedFailures(f, run(f.id, { persona: M, problem: U, context: U, justification: U, evidence: S })))
      .toEqual([]);
  });

  it("FP gate lists every offending F7 cell, in checkpoint order", () => {
    const f = fx("F7_sourced_but_faceless");
    expect(fpSatisfiedFailures(f, run(f.id, { persona: S, problem: S, context: S, justification: S, evidence: S })))
      .toEqual(["F7_sourced_but_faceless.persona", "F7_sourced_but_faceless.problem", "F7_sourced_but_faceless.context", "F7_sourced_but_faceless.justification"]);
  });

  it("FP gate is silent on a fixture outside the FP set even when all satisfied", () => {
    const f = fx("F4_full_pass");
    expect(fpSatisfiedFailures(f, run(f.id, { persona: S, problem: S, context: S, justification: S, evidence: S }))).toEqual([]);
  });
});
