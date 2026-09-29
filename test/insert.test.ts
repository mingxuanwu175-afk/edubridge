import { describe, expect, it } from "vitest";
import { getUiCopy } from "@/content/registry";
import { planInsert } from "@/lib/insert";
import { sentenceSurvives } from "@/lib/carry";

/**
 * Where "Insert into draft" puts an answer (fix round F1).
 *
 * Four of five persona testers hit the old rule. It placed the text at
 * `selectionStart`, which is 0 in a box nobody has clicked, so the answer
 * landed in front of the first sentence; and a caret left inside a word split
 * that word in half. The legacy rule is kept at the bottom of this file and
 * run through the same scan, so the tests are known to bite.
 */

const DRAFT =
  "My user is Mei, a Grade 9 student.\nShe does her homework at a small desk in her bedroom.\nThe ceiling light is behind her.";
const ANSWER = "I asked five classmates and four said the shadow falls on their page at night.";

/** The old rule, copied verbatim from components/SubmitReadiness.tsx before this round. */
function legacyInsert(draft: string, text: string, caret: number | null): string {
  const at = caret ?? 0; // selectionStart on a box nobody clicked
  const before = draft.slice(0, at);
  const after = draft.slice(at);
  const lead = before.length === 0 || /\s$/.test(before) ? "" : " ";
  const trail = after.length === 0 || /^\s/.test(after) ? "" : " ";
  return `${before}${lead}${text}${trail}${after}`;
}

/**
 * The draft is intact when, with the inserted paragraph taken out, nothing but
 * newlines differs: the same characters in the same order, and the same lines.
 */
function draftSurvives(next: string, start: number, end: number, draft: string): boolean {
  const rest = next.slice(0, start) + next.slice(end);
  const lines = (s: string) => s.split("\n").filter((l) => l.length > 0);
  return (
    rest.replace(/\n/g, "") === draft.replace(/\n/g, "") &&
    JSON.stringify(lines(rest)) === JSON.stringify(lines(draft)) &&
    (rest.match(/\n/g) ?? []).length - (draft.match(/\n/g) ?? []).length <= 4
  );
}

describe("planInsert — placement is mechanical, never composition", () => {
  it("a box the student never touched: the end, as its own paragraph, first line untouched", () => {
    const plan = planInsert(DRAFT, ANSWER, null);
    if (plan.kind !== "insert") throw new Error("expected an insert");
    expect(plan.next.startsWith("My user is Mei, a Grade 9 student.\n")).toBe(true);
    expect(plan.next.endsWith(`\n\n${ANSWER}`)).toBe(true);
    expect(plan.next.slice(plan.start, plan.end)).toBe(ANSWER);
    // the old rule put it in front of the first sentence
    expect(legacyInsert(DRAFT, ANSWER, null).startsWith(ANSWER)).toBe(true);
  });

  it("a caret inside a word leaves that word whole", () => {
    const caret = DRAFT.indexOf("user") + 2; // us|er
    const plan = planInsert(DRAFT, ANSWER, caret);
    if (plan.kind !== "insert") throw new Error("expected an insert");
    expect(plan.next).toContain("My user is Mei");
    expect(plan.next).not.toContain("usI asked");
    // the answer goes after that line, not inside it
    expect(plan.next.split("\n")[0]).toBe("My user is Mei, a Grade 9 student.");
    // the old rule split the word in half, space or no space
    expect(legacyInsert(DRAFT, ANSWER, caret)).not.toContain("My user is Mei");
  });

  it("every caret position: nothing but newlines is ever added, and the draft survives intact", () => {
    for (let caret = 0; caret <= DRAFT.length; caret++) {
      const plan = planInsert(DRAFT, ANSWER, caret);
      if (plan.kind !== "insert") throw new Error("expected an insert");
      expect(draftSurvives(plan.next, plan.start, plan.end, DRAFT), `caret ${caret}`).toBe(true);
      // no space was introduced anywhere: the draft's own spaces, plus the answer's
      const spaces = (s: string) => (s.match(/ /g) ?? []).length;
      expect(spaces(plan.next), `caret ${caret}`).toBe(spaces(DRAFT) + spaces(ANSWER));
      expect(plan.next.slice(plan.start, plan.end)).toBe(ANSWER);
      // never inside a line: what precedes the insertion ends a line (or the draft)
      const head = plan.next.slice(0, plan.start);
      expect(head === "" || head.endsWith("\n"), `caret ${caret}`).toBe(true);
    }
  });

  it("the same answer twice: the second time it is already there, and the carry anchor still holds", () => {
    const first = planInsert(DRAFT, ANSWER, null);
    if (first.kind !== "insert") throw new Error("expected an insert");
    const second = planInsert(first.next, ANSWER, null);
    expect(second.kind).toBe("already");
    if (second.kind !== "already") throw new Error("unreachable");
    expect(first.next.slice(second.start, second.end)).toBe(ANSWER);
    // exactly one copy, so an answer-earned tick still carries (lib/carry.ts)
    expect(sentenceSurvives(ANSWER, first.next)).toBe(true);
  });

  it("the old rule fails the same scan — the guard bites", () => {
    let broken = 0;
    for (let caret = 0; caret <= DRAFT.length; caret++) {
      const next = legacyInsert(DRAFT, ANSWER, caret);
      const start = next.indexOf(ANSWER);
      const intact = draftSurvives(next, start, start + ANSWER.length, DRAFT);
      const spacesAdded = (next.match(/ /g) ?? []).length !== (DRAFT.match(/ /g) ?? []).length + (ANSWER.match(/ /g) ?? []).length;
      const head = next.slice(0, start);
      const midLine = head !== "" && !head.endsWith("\n");
      if (!intact || spacesAdded || midLine) broken++;
    }
    expect(broken).toBeGreaterThan(0);
  });

  it("the hint names both landing places, and they are the function's two branches", () => {
    const en = getUiCopy("en").submit.draft_hint;
    const zh = getUiCopy("zh").submit.draft_hint;
    expect(en).toContain("below the line your cursor was last on");
    expect(en).toContain("if you haven't worked in the box yet, it goes at the end");
    expect(zh).toContain("光标最后停的那一行下面");
    expect(zh).toContain("还没在框里动过，就放在最后");
    // branch 1: no caret of the student's own -> the end
    const end = planInsert(DRAFT, ANSWER, null);
    expect(end.kind === "insert" && end.next.endsWith(ANSWER)).toBe(true);
    // branch 2: a caret -> the end of that line
    const mid = planInsert(DRAFT, ANSWER, 5);
    expect(mid.kind === "insert" && mid.next.split("\n")[2]).toBe(ANSWER);
  });

  it("an empty draft takes the answer with no leading newlines", () => {
    const plan = planInsert("", ANSWER, null);
    expect(plan).toEqual({ kind: "insert", next: ANSWER, start: 0, end: ANSWER.length });
  });
});
