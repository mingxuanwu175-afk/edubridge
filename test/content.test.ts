import { describe, expect, it } from "vitest";
import { getContentPack, listCriterionIds } from "@/content/registry";

/**
 * Content integrity: the registry zod-parses every JSON at import, so simply
 * importing it validates the packs. The assertions below check the cross-file
 * relations zod cannot see from one file alone.
 */
describe("content registry", () => {
  it("parses every registered pack (zod runs at import)", () => {
    expect(listCriterionIds()).toContain("A1");
    expect(getContentPack("A1")).not.toBeNull();
    expect(getContentPack("NOPE")).toBeNull();
  });

  const pack = getContentPack("A1")!;

  it("has exactly the five A1 checkpoints in canonical order", () => {
    expect(pack.criterion.checkpoints.map((c) => c.id)).toEqual([
      "persona",
      "problem",
      "context",
      "justification",
      "evidence",
    ]);
  });

  it("anchors reference existing checkpoints (or null)", () => {
    const ids = new Set(pack.criterion.checkpoints.map((c) => c.id));
    for (const c of pack.criterion.checkpoints) {
      if (c.anchor !== null) expect(ids.has(c.anchor)).toBe(true);
    }
  });

  it("every checkpoint has a question set, and every point has parallel angles", () => {
    // S2-P1 ruling 5: set sizes float (persona 8, problem 6, …). What is fixed
    // is the FLOOR — every point a question can target needs at least three
    // different ways in, because three failed attempts is what the fuse allows
    // and a student should never see the same angle twice inside that budget.
    let total = 0;
    for (const c of pack.criterion.checkpoints) {
      const set = pack.questions.sets[c.question_set];
      expect(set, `question set ${c.question_set}`).toBeDefined();
      total += set.length;
      for (const se of c.sub_elements ?? []) {
        const angles = set.filter((q) => q.primary_target === se.id);
        expect(angles.length, `${se.id} needs >= 3 parallel angles`).toBeGreaterThanOrEqual(3);
      }
    }
    expect(total).toBe(34);
  });

  it("every checkpoint has rationale + confirmation copy in both languages", () => {
    for (const lang of ["en", "zh"] as const) {
      const rationale = pack.feedback.rationale[lang];
      for (const c of pack.criterion.checkpoints) {
        expect(
          rationale[c.id as keyof typeof rationale],
          `${lang} rationale for ${c.id}`
        ).toBeDefined();
        expect(
          pack.feedback.confirmation[lang][c.id],
          `${lang} confirmation for ${c.id}`
        ).toBeTruthy();
      }
    }
  });

  it("kickoff rulings are applied: teacher evidence tier + 25-word threshold", () => {
    const evidence = pack.criterion.checkpoints.find((c) => c.id === "evidence")!;
    expect(evidence.evidence_strictness?.v1_setting).toBe("teacher");
    expect(pack.criterion.detection_policy.short_input_bypass.token_threshold).toBe(25);
  });

  it("anchored rationale carries both anchor branches; root carries anchor_na", () => {
    for (const lang of ["en", "zh"] as const) {
      const r = pack.feedback.rationale[lang];
      for (const c of pack.criterion.checkpoints) {
        const entry = r[c.id as "persona"];
        if (c.anchor === null) {
          expect(entry.missing.anchor_na, `${lang}/${c.id}`).toBeTruthy();
        } else {
          expect(entry.missing.anchor_satisfied, `${lang}/${c.id}`).toBeTruthy();
          expect(entry.missing.anchor_unsatisfied, `${lang}/${c.id}`).toBeTruthy();
          expect(entry.uncertain.anchor_satisfied, `${lang}/${c.id}`).toBeTruthy();
          expect(entry.uncertain.anchor_unsatisfied, `${lang}/${c.id}`).toBeTruthy();
        }
      }
    }
  });
});
