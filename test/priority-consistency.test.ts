import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { getContentPack } from "@/content/registry";
import { selectPriority } from "@/lib/priority";
import type { PointStatus } from "@/lib/types";

/**
 * Assertion (A) of the reformed priority gate, verified against the RECORDED
 * baseline-2 samples — no resampling. Re-grading one batch of already-drawn
 * samples under a self-consistent rule is not rerun-until-green; redrawing
 * them would be.
 *
 * (A) asks whether the pipeline's reported priority equals priorityOf(its own
 * observed statuses). It says nothing about whether those statuses were the
 * expected ones. That separation is the point: a wiring bug and a sampling
 * drift produced the same symptom under the old hard-equality gate.
 */
const FILE = "test/results/regression-2026-08-08T06-25-38-974Z.json";

describe("priority gate (A): reported priority is a function of observed statuses", () => {
  it("holds for every fixture in every recorded baseline-2 run", () => {
    const pack = getContentPack("A1")!;
    const data = JSON.parse(readFileSync(FILE, "utf8")) as {
      runs: Array<
        Array<{
          fixtureId: string;
          statuses: Record<string, PointStatus>;
          priority: string | null;
        }>
      >;
    };
    const mismatches: string[] = [];
    let checked = 0;
    data.runs.forEach((run, i) => {
      for (const f of run) {
        checked++;
        const expected = selectPriority(pack.criterion, f.statuses);
        if (expected !== f.priority) {
          mismatches.push(
            `run ${i + 1} ${f.fixtureId}: reported ${f.priority}, priorityOf(observed) ${expected}`
          );
        }
      }
    });
    expect(checked).toBe(51);
    expect(mismatches, "a mismatch here would be a wiring bug, not drift").toEqual([]);
  });
});
