import { describe, expect, it } from "vitest";
import { getContentPack } from "@/content/registry";
import { hasQuantifiedClaim, selectRationale } from "@/lib/copy";

/**
 * "A quantified claim was detected…" used to appear whenever the draft held
 * any digit at all (fix round §四). A persona tester whose only numbers were
 * "Age: 14" and "grade 9" was told the tool had found a quantified claim with
 * no source behind it — about a claim they never made.
 *
 * The flag now recognises statistical SHAPES only: a percentage, N of M, or a
 * fraction. Its meaning downstream is unchanged.
 */

const pack = getContentPack("A1")!;
/** The old rule, kept so the difference is measured rather than asserted. */
const legacy = (text: string) => /\d/.test(text);

const ALEX =
  "Name: Alex Chen. Age: 14. Alex is in grade 9 and studies at a desk in his bedroom. " +
  "He says the lamp is too dim when he writes at night, so he often stops early.";
const STATISTICAL =
  "Most students in my class have this problem. 56% of students said their lamp creates shadows on the page.";

describe("a quantified claim is a statistic, not a digit", () => {
  it("Alex's draft is not a quantified claim — the old rule said it was", () => {
    expect(hasQuantifiedClaim(ALEX)).toBe(false);
    expect(legacy(ALEX)).toBe(true); // the guard bites: today's rule disagrees
    const text = selectRationale(pack.feedback, "en", {
      pointId: "evidence",
      status: "uncertain",
      anchorStatus: "satisfied",
      reasonCode: "unsourced_claim",
      textHasQuantifiedClaim: hasQuantifiedClaim(ALEX),
      coldStart: false,
      coldStartReasonCode: null,
      cause: null,
    });
    // the branch, not the words (copy batch 4 rewrote the words)
    const uc = pack.feedback.rationale.en.evidence.reason_codes!.unsourced_claim as { default: string; quantified: string };
    expect(text).toBe(uc.default);
    expect(text).not.toBe(uc.quantified);
  });

  it("a real statistic with no source still is one", () => {
    expect(hasQuantifiedClaim(STATISTICAL)).toBe(true);
    const text = selectRationale(pack.feedback, "en", {
      pointId: "evidence",
      status: "uncertain",
      anchorStatus: "satisfied",
      reasonCode: "unsourced_claim",
      textHasQuantifiedClaim: hasQuantifiedClaim(STATISTICAL),
      coldStart: false,
      coldStartReasonCode: null,
      cause: null,
    });
    const uc = pack.feedback.rationale.en.evidence.reason_codes!.unsourced_claim as { default: string; quantified: string };
    expect(text).toBe(uc.quantified);
    expect(text).not.toBe(uc.default);
  });

  it("the shapes it knows, and the ones it does not", () => {
    for (const yes of [
      "56% of students said so",
      "56 % of students",
      "4 of 5 classmates said so",
      "four said yes — 4 out of 5",
      "2/3 of the class",
      "在我们班，56% 的同学说有这个问题",
    ]) {
      expect(hasQuantifiedClaim(yes), yes).toBe(true);
    }
    for (const no of [
      "Age: 14",
      "grade 9",
      "She is 14 and studies at her desk.",
      "I asked five classmates and four said the same.", // words, not a statistic
      "Her lamp is 40cm tall.",
      "2026-09-23",
      "第 9 年级",
    ]) {
      expect(hasQuantifiedClaim(no), no).toBe(false);
    }
  });
});
