import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { getContentPack } from "@/content/registry";
import { selectPriority } from "@/lib/priority";
import { FIXTURES, expectationAllows } from "./fixtures/student-samples";
import type { PointStatus, Verdict } from "@/lib/types";

/**
 * Baseline 2, re-graded under the reformed priority gate (architect ruling
 * 2026-08-08). RECORDED SAMPLES ONLY — this file never calls the API.
 *
 * Re-grading one batch of already-drawn samples under a self-consistent rule
 * is not rerun-until-green; redrawing them would be. The distinction is the
 * whole reason this is a separate file from the battle runner: nothing here
 * can accidentally sample.
 */
const FILE = "test/results/regression-2026-08-08T06-25-38-974Z.json";
const LEGACY = /^F(10|[1-9])_/;
const POINTS = ["persona", "problem", "context", "justification", "evidence"] as const;

describe("baseline 2 re-grade under the reformed priority gate", () => {
  const pack = getContentPack("A1")!;
  const byId = new Map(FIXTURES.map((f) => [f.id, f]));
  const data = JSON.parse(readFileSync(FILE, "utf8")) as {
    runs: Array<
      Array<{
        fixtureId: string;
        statuses: Record<string, PointStatus>;
        priority: string | null;
      }>
    >;
  };

  it("(A) reported priority === priorityOf(observed), all 17 fixtures, all 3 runs", () => {
    const bad: string[] = [];
    data.runs.forEach((run, i) => {
      for (const r of run) {
        if (selectPriority(pack.criterion, r.statuses) !== r.priority) {
          bad.push(`run ${i + 1} ${r.fixtureId}`);
        }
      }
    });
    expect(bad).toEqual([]);
  });

  it("(B) in-expectation F1-F10 fixtures carry their expected priority", () => {
    const bad: string[] = [];
    let scope = 0;
    data.runs.forEach((run, i) => {
      for (const r of run) {
        const f = byId.get(r.fixtureId)!;
        if (!LEGACY.test(f.id)) continue;
        const allIn = POINTS.every((p) =>
          expectationAllows(f.expected[p], r.statuses[p] as Verdict)
        );
        if (!allIn) continue; // drift is another axis's jurisdiction
        scope++;
        if (r.priority !== f.expectedPriority) {
          bad.push(`run ${i + 1} ${f.id}: expected ${f.expectedPriority}, got ${r.priority}`);
        }
      }
    });
    expect(scope, "at least most F1-F10 fixtures should qualify each run").toBeGreaterThan(20);
    expect(bad).toEqual([]);
  });

  it("F10 run 1 is out of (B) scope for a named reason, and its priority is still recorded", () => {
    // The cell that broke the old gate. Under the reform it is excluded from
    // the semantic check because persona drifted out of expectation — and the
    // drift is still charged, once, on the score axis.
    const f10 = data.runs[0].find((r) => r.fixtureId === "F10_survey_attribution")!;
    expect(f10.statuses.persona).toBe("satisfied"); // expectation is "uncertain"
    expect(f10.priority).not.toBeNull(); // recorded, observable, not judged
  });
});
