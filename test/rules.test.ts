import { describe, expect, it } from "vitest";
import { getContentPack } from "@/content/registry";
import { runRules } from "@/lib/rules/engine";
import { normalizeText } from "@/lib/rules/normalize";
import { FIXTURES, expectationAllows } from "./fixtures/student-samples";
import { PX_FIXTURES } from "./fixtures/px-samples";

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

  // J0 (V1 Sprint 1): bodily-consequence words unlock the justification gate.
  // Before the lexicon fix, narrative texts like F11 were locked to
  // justification=missing by L1 before the LLM ever ran — the fixture was
  // mathematically unpassable. These texts join the fixture bank in J7; the
  // premise is pinned here so it can never regress silently.
  describe("J0: CONSEQUENCE covers bodily consequences", () => {
    const F11_TEXT =
      "Students in my class carry very heavy bags. One time I weigh Chen Hao bag on the scale in science room and it is almost 9 kg. The red mark stay on his shoulder and it hurt when he raise arm in PE class. Doctor say the shoulder have strain because the bag too heavy.";
    const F13_TEXT =
      "My mom's desk is covered with pens and tools she needs for paperwork, and her containers cannot hold them all. In the school library, students queue for seats at lunchtime. A survey of 20 students found 14 wait more than ten minutes for cafeteria food.";

    it("F11 text: justification absence is NOT provable (L2 gets jurisdiction)", () => {
      const report = runRules(criterion, F11_TEXT);
      expect(report.points.find((p) => p.pointId === "justification")?.absent).toBe(false);
    });

    it("F13 text: justification absence still locks (no consequence token)", () => {
      const report = runRules(criterion, F13_TEXT);
      expect(report.points.find((p) => p.pointId === "justification")?.absent).toBe(true);
    });

    it("word-boundary safety: 'constraint'/'painting' never match strain/pain", () => {
      const report = runRules(
        criterion,
        "My user is a student painting at her desk in the evening and the main constraint is the fixed lamp angle which makes shading difficult for her."
      );
      expect(report.points.find((p) => p.pointId === "justification")?.absent).toBe(true);
    });
  });

  /**
   * Fix round §六, the same shape as J0 one layer down: tiredness is the cost a
   * student names most often, and while the lexicon lacked the word, layer 1
   * proved the justification absent before the model could read the sentence.
   * PX-1 and PX-2 both name it; PX-3 names no consequence at all and is the
   * negative control that must stay locked after the word is added.
   */
  describe("§六: CONSEQUENCE covers tiredness", () => {
    const px = (id: string) => PX_FIXTURES.find((f) => f.id.startsWith(id))!.text;
    const absent = (text: string) =>
      runRules(criterion, text).points.find((p) => p.pointId === "justification")?.absent;

    it("PX-1: 'their eyes get tired' leaves absence unprovable (L2 gets jurisdiction)", () => {
      expect(absent(px("PX-1"))).toBe(false);
    });

    it("PX-2: 'students eyes get tired' likewise", () => {
      expect(absent(px("PX-2"))).toBe(false);
    });

    it("PX-3: a problem statement with no consequence still locks", () => {
      expect(absent(px("PX-3"))).toBe(true);
    });

    it("word-boundary safety: 'retired' and 'tiredly' are not the token", () => {
      expect(
        absent(
          "My user is a retired teacher who marks papers at the kitchen table in the evening, and she moves the one lamp she owns from room to room."
        )
      ).toBe(true);
    });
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
