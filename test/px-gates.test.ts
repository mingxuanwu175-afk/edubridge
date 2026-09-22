import { describe, expect, it } from "vitest";
import { PX_FIXTURES, pxFixturesFor } from "./fixtures/px-samples";
import { hardGateFailures, type FixtureRun } from "./helpers/gates";

/**
 * The phase-B table is what battle B will be judged against, so it is checked
 * here rather than trusted: pure logic, no model, no cost.
 *
 * The two gates it adds are shown to BITE against the exact run that phase A
 * observed three times over — missing plus the restates_cause sentence. Under
 * the A table that run is correct; under the B table it is two failures. A
 * gate that fires on nothing is not a gate.
 */

const lockedRun = (id: string): FixtureRun => ({
  fixtureId: id,
  statuses: {
    persona: "satisfied",
    problem: "satisfied",
    context: "satisfied",
    justification: "missing",
    evidence: "satisfied",
  },
  reasonCodes: { justification: "restates_cause" },
  causes: { justification: null },
  rationaleKeys: { justification: "justification.reason_codes.restates_cause" },
  subElements: {},
  rationales: {},
  priority: "justification",
  degraded: false,
  mode: "full",
}) as unknown as FixtureRun;

describe("the PX phase tables", () => {
  it("phase A is the table battle A was fired against, unchanged", () => {
    expect(pxFixturesFor("A")).toBe(PX_FIXTURES);
  });

  it("phase B moves PX-1 and PX-2 only — every other fixture is identical", () => {
    const b = pxFixturesFor("B");
    expect(b).toHaveLength(PX_FIXTURES.length);
    for (let i = 0; i < b.length; i++) {
      const moved = /^PX-[12]_/.test(PX_FIXTURES[i].id);
      expect(b[i].id).toBe(PX_FIXTURES[i].id);
      expect(b[i].text).toBe(PX_FIXTURES[i].text);
      if (!moved) expect(b[i]).toBe(PX_FIXTURES[i]);
    }
  });

  it("PX-3 stays locked in phase B — the negative control is not relaxed", () => {
    const px3 = pxFixturesFor("B").find((f) => f.id.startsWith("PX-3"))!;
    expect(px3.expected.justification).toBe("missing");
    expect(px3.hardGates?.neverStatus?.justification).toEqual(["satisfied", "uncertain"]);
  });

  it("phase B's gates bite on exactly the verdict phase A recorded", () => {
    for (const id of ["PX-1", "PX-2"]) {
      const a = PX_FIXTURES.find((f) => f.id.startsWith(id))!;
      const b = pxFixturesFor("B").find((f) => f.id.startsWith(id))!;
      const run = lockedRun(a.id);
      expect(hardGateFailures(a, run)).toEqual([]); // correct under the A table
      const fails = hardGateFailures(b, run);
      expect(fails).toHaveLength(2); // banned status, and the absence-asserting key
      expect(fails.join(" ")).toContain("banned status missing");
      expect(fails.join(" ")).toContain("restates_cause");
    }
  });
});
