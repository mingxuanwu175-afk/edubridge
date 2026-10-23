import { describe, expect, it } from "vitest";
import { answerFocusScrolls } from "@/lib/focus";

/** A2 fix round 1, U9: the answer card scrolls the page only when a new question came in. */
describe("U9 · when the answer box's focus may scroll", () => {
  it("not on the card's first focus: page load, a restored session", () => {
    expect(answerFocusScrolls(null, "secondary|A2.secondary.q01")).toBe(false);
  });
  it("not when the same question is focused again (React's development double-run)", () => {
    expect(answerFocusScrolls("secondary|A2.secondary.q01", "secondary|A2.secondary.q01")).toBe(false);
  });
  it("after an answer, when the next question is a different one", () => {
    expect(answerFocusScrolls("secondary|A2.secondary.q01", "secondary|A2.secondary.q02")).toBe(true);
    expect(answerFocusScrolls("secondary|A2.secondary.q02", "priority|A2.priority.q01")).toBe(true);
  });
});
