import { describe, expect, it } from "vitest";
import { answerFocusScrolls } from "@/lib/focus";

/**
 * A2 fix round 1, U9: the answer card scrolls the page only when a new question came in. After an
 * answer the card has just mounted again (the result panel stood in its place), so its first run must
 * scroll once the student has moved the card; only the first focus after page load or a restored
 * session stays put (the closing review found the first version never scrolled after an answer).
 */
describe("U9 · when the answer box's focus may scroll", () => {
  it("not on the first focus after page load or a restored session", () => {
    expect(answerFocusScrolls(null, "secondary|A2.secondary.q01", false)).toBe(false);
  });
  it("after an answer: the card mounts again, with no previous key, and the student has moved it", () => {
    expect(answerFocusScrolls(null, "secondary|A2.secondary.q02", true)).toBe(true);
  });
  it("not when the same question is focused again (React's development double-run)", () => {
    expect(answerFocusScrolls("secondary|A2.secondary.q01", "secondary|A2.secondary.q01", false)).toBe(false);
    expect(answerFocusScrolls("secondary|A2.secondary.q01", "secondary|A2.secondary.q01", true)).toBe(false);
  });
  it("when the question changes inside a card that stays on screen", () => {
    expect(answerFocusScrolls("secondary|A2.secondary.q01", "secondary|A2.secondary.q02", false)).toBe(true);
    expect(answerFocusScrolls("secondary|A2.secondary.q02", "priority|A2.priority.q01", true)).toBe(true);
  });
});
