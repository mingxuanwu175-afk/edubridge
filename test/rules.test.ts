import { describe, expect, it } from "vitest";
import { getContentPack } from "@/content/registry";
import { runRules } from "@/lib/rules/engine";
import { normalizeText } from "@/lib/rules/normalize";
import { FIXTURES, expectationAllows } from "./fixtures/student-samples";

const pack = getContentPack("A1")!;
const criterion = pack.criterion;

/**
 * Layer-1 invariant over the golden set: the absence gate may only fire where
 * the expected verdict allows "missing". A gate that fires on a checkpoint
 * expected satisfied/uncertain would lock in a wrong verdict before the LLM
 * ever runs — that class of bug must die here, not in the paid regression.
 */
describe("absence gate vs golden set", () => {
  for (const f of FIXTURES) {
    it(`${f.id}: gate never contradicts expectations`, () => {
      const report = runRules(criterion, f.text);
      for (const p of report.points) {
        const exp = f.expected[p.pointId];
        if (!expectationAllows(exp, "missing")) {
          expect(
            p.absent,
            `${f.id}/${p.pointId}: absence fired but expected ${JSON.stringify(exp)}`
          ).toBe(false);
        }
      }
    });
  }

  it("F1: gates fire on the fully vague input (context excepted — its noun-", () => {
    // "desk" keeps the weakened context gate from firing; in production F1
    // takes the 25-word low-information path, which assigns missing to every
    // checkpoint regardless, so the fixture expectation still holds exactly.
    const report = runRules(criterion, FIXTURES[0].text);
    for (const p of report.points) {
      if (p.pointId === "context") continue;
      expect(p.absent, `F1/${p.pointId} should be proven absent`).toBe(true);
    }
  });

  it("anti-signal reason codes fire where the fixtures expect them", () => {
    const f1 = runRules(criterion, FIXTURES[0].text);
    expect(f1.points.find((p) => p.pointId === "problem")?.reasonCode).toBe(
      "solution_as_problem"
    );
    const f2 = runRules(criterion, FIXTURES[1].text);
    expect(f2.points.find((p) => p.pointId === "justification")?.reasonCode).toBe(
      "restates_cause"
    );
    const f3 = runRules(criterion, FIXTURES[2].text);
    expect(f3.points.find((p) => p.pointId === "evidence")?.reasonCode).toBe(
      "self_rating"
    );
  });

  it("F10: attributed survey numbers do NOT trip the self-rating decoy", () => {
    const f10 = runRules(criterion, FIXTURES[9].text);
    expect(f10.points.find((p) => p.pointId === "evidence")?.reasonCode).not.toBe(
      "self_rating"
    );
  });
});

describe("normalization and thresholds", () => {
  it("word counts drive the 25-word low-information path", () => {
    expect(normalizeText(FIXTURES[0].text).wordCount).toBeLessThan(
      criterion.detection_policy.short_input_bypass.token_threshold
    );
    expect(normalizeText(FIXTURES[1].text).wordCount).toBeGreaterThanOrEqual(
      criterion.detection_policy.short_input_bypass.token_threshold
    );
  });

  it("CJK characters count toward the word threshold", () => {
    expect(normalizeText("我想做一个环保台灯").wordCount).toBe(9);
  });

  it("Chinese input skips the absence gate entirely", () => {
    const report = runRules(criterion, "我的用户是晚上在卧室写作业的学生，台灯角度固定，写字时手挡住光。");
    expect(report.gateSkipped).toBe(true);
    for (const p of report.points) expect(p.absent).toBe(false);
  });

  it("'desk lamp' as a product name never proves context PRESENT (prior stays low)", () => {
    const report = runRules(criterion, "I want to make an eco-friendly desk lamp");
    const context = report.points.find((p) => p.pointId === "context")!;
    // Gate correction keeps the noun from firing absence the other way in
    // richer texts, but the prior must not climb from a bare product noun.
    expect(context.prior).not.toBe("possibly_present");
  });
});
