import { describe, expect, it } from "vitest";
import { getContentPack } from "@/content/registry";
import { runRules } from "@/lib/rules/engine";
import { FIXTURES } from "./fixtures/student-samples";

/**
 * Fix round 4, item 6 (judgment change; the product owner agreed, 2026-09-29):
 * four layer-1 reason codes fire only on what their sentence says. The
 * fix-round-2 read found each one firing on words that mean something else.
 * The four instances it named must not fire; every true firing must still.
 */

const criterion = getContentPack("A1")!.criterion;
const codeOf = (text: string, point: string) => runRules(criterion, text).points.find((p) => p.pointId === point)?.reasonCode ?? null;

describe("the four instances the fix-round-2 read found: none fires any more", () => {
  it("attribute_wish: 'a modern apartment' describes the user's home, not a wished-for feature", () => {
    expect(codeOf("My user Lena lives in a modern apartment with her parents.", "problem")).toBeNull();
  });
  it("restates_cause: 'so dark that' is degree, not a cause", () => {
    expect(codeOf("In winter her room is so dark that the page looks grey.", "justification")).toBeNull();
  });
  it("self_rating: a priority with no number is not a self-rating", () => {
    expect(codeOf("Her top priority: comfort for her eyes.", "evidence")).toBeNull();
  });
  it("unsourced_claim: 'a lot of time' is not a claim about people", () => {
    expect(codeOf("Setting up the lamp takes a lot of time every evening.", "evidence")).toBeNull();
  });
});

describe("the other non-causal and non-claim uses the narrowing names", () => {
  it.each([
    ["justification", "So, my user is Tom and he studies at night."],
    ["justification", "She moved the lamp so that the page is lit."],
    ["justification", "She has studied at this desk since 2020."],
    ["justification", "She has studied at this desk since last year."],
    ["evidence", "The most important thing is the angle of the light."],
    ["evidence", "我每天要花很多时间整理桌子。"],
  ])("%s stays null: %s", (point, text) => {
    expect(codeOf(text, point)).toBeNull();
  });
});

describe("true firings still fire", () => {
  it.each([
    ["justification", "restates_cause", "Her desk is dark because the lamp was designed as a night light."],
    ["justification", "restates_cause", "The desks have no lamps, so after sunset it is hard to read handouts."],
    ["justification", "restates_cause", "Since the window faces north, her desk is dark in the afternoon."],
    ["justification", "restates_cause", "Since she may not see the page, her desk is dark at night."],
    ["justification", "restates_cause", "她的桌子很暗，因为台灯是当夜灯设计的。"],
    ["evidence", "self_rating", "Importance of adjustability: 90%."],
    ["evidence", "self_rating", "Comfort rating: 4 out of 5."],
    ["evidence", "unsourced_claim", "Many students struggle with dim desks."],
    ["evidence", "unsourced_claim", "Most of my classmates stay up late."],
    ["evidence", "unsourced_claim", "很多学生晚上看不清课本。"],
    ["problem", "attribute_wish", "She wants a lamp that is portable."],
    ["problem", "attribute_wish", "My user needs something cheap for her dorm."],
  ])("%s → %s: %s", (point, code, text) => {
    expect(codeOf(text, point)).toBe(code);
  });

  it("every scan fixture's layer-1 codes are exactly what they were before the narrowing", () => {
    // read off the pre-change engine, 2026-09-29 (fix round 4 ledger)
    const before: Record<string, string> = {
      F1_vague_intent: "problem:solution_as_problem",
      F2_causal_trap: "justification:restates_cause evidence:unsourced_claim",
      F3_selfrating_persona: "evidence:self_rating",
      F5_cause_not_stake: "justification:restates_cause",
      FE_R1_role1_only: "justification:restates_cause",
    };
    for (const f of FIXTURES) {
      const codes = runRules(criterion, f.text).points.filter((p) => p.reasonCode).map((p) => `${p.pointId}:${p.reasonCode}`).join(" ");
      expect(codes, f.id).toBe(before[f.id] ?? "");
    }
  });
});
