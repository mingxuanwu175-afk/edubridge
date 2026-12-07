import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { getContentPack } from "@/content/registry";
import { runRules } from "@/lib/rules/engine";
import { FIXTURES } from "./fixtures/student-samples";

/**
 * A1 problem, the absence proof (persona fix round 2026-12-04c, item 3; the architect's
 * ruling). A second list, DEFICIENCY_STATED, read only where the rules layer proves that no
 * difficulty is written: it can stop that proof and do nothing else. A tester's "The sauce
 * often leaks into the rice." was locked at missing on three scans in three while the model
 * read the difficulty every time.
 */

const A1 = getContentPack("A1")!;
const before = (() => {
  const c = structuredClone(A1.criterion);
  delete (c.lexicons as Record<string, unknown>).DEFICIENCY_STATED;
  return c;
})();
const problem = (criterion: typeof A1.criterion, text: string) => runRules(criterion, text).points.find((p) => p.pointId === "problem")!;
const TESTER = "Identify a need\nMany students in my school bring lunch from home. The sauce often leaks into the rice. My friend uses a Yumbox and says it is better but expensive.";

describe("A1 problem: plain words for something going wrong stop the absence proof", () => {
  it("the tester's draft: locked before, not locked now; nothing else about the row moves", () => {
    expect(problem(before, TESTER)).toMatchObject({ absent: true });
    const now = problem(A1.criterion, TESTER);
    expect(now.absent).toBe(false);
    expect({ ...now, absent: true }).toEqual(problem(before, TESTER));
  });
  it("word forms", () => {
    for (const t of ["The lid leaked twice.", "Her notes get wet in the rain.", "The strap is broken.", "The cup cracked.", "The bag smells.", "It doesn't close."]) {
      expect(problem(before, `My friend carries lunch to school. ${t}`).absent, t).toBe(true);
      expect(problem(A1.criterion, `My friend carries lunch to school. ${t}`).absent, t).toBe(false);
    }
  });
  it("it lights nothing: the list is read in one place, and only to stop a proof", () => {
    const src = readFileSync("lib/rules/engine.ts", "utf8");
    expect(src.match(/DEFICIENCY_STATED/g)!.length).toBe(2); // one in the comment, one read
    expect(src).toContain("absent = !deficiency && !negation && !stated;");
    // every row's score, prior and reason code is what it was, on a text the list touches
    const strip = (r: ReturnType<typeof runRules>) => r.points.map((p) => ({ ...p, absent: p.pointId === "problem" ? null : p.absent }));
    expect(strip(runRules(A1.criterion, TESTER))).toEqual(strip(runRules(before, TESTER)));
  });
  it("stakes are not difficulties: F6 (consequences with no problem) is still proven absent", () => {
    const f6 = FIXTURES.find((f) => f.id.startsWith("F6_"))!;
    expect(problem(A1.criterion, f6.text).absent).toBe(true);
    const list = A1.criterion.lexicons.DEFICIENCY_STATED;
    for (const w of ["lose", "lost", "fall", "drop", "late", "worse"]) expect(list, w).not.toContain(w);
  });
  it("every exam fixture's rules-layer output is exactly what it was, so no scan request of the exam set moves", () => {
    expect(FIXTURES.length).toBe(17);
    for (const f of FIXTURES) expect(runRules(A1.criterion, f.text), f.id).toEqual(runRules(before, f.text));
  });
  it("Chinese drafts never met this proof (the gate steps aside), so the list holds no Chinese", () => {
    expect(A1.criterion.lexicons.DEFICIENCY_STATED.some((w) => /[一-鿿]/.test(w))).toBe(false);
    expect(problem(before, "我的朋友每天带饭。汤会漏出来。").absent).toBe(false);
  });
  it("no other pack reads this family", () => {
    for (const id of ["A2", "A3", "A4", "B1", "B2", "B3", "B4", "C1", "C4", "D1", "D2", "D3", "D4"]) {
      expect(getContentPack(id)!.criterion.checkpoints.some((c) => c.layer1.family === "problem"), id).toBe(false);
    }
  });
});
