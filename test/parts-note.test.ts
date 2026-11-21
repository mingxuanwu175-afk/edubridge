import { describe, expect, it } from "vitest";
import { getContentPack, getUiCopy, listCriterionIds } from "@/content/registry";
import { buildChrome, partsNote } from "@/lib/chrome";

/**
 * A2 fix round 1, U13: two testers opened "Choose the part to check", saw only
 * A1 and A2, and could not tell whether A3 and A4 were left out or checked
 * somewhere else. While fewer than Criterion A's four parts are registered, a
 * board that declares the note names the parts this tool checks, from the
 * registry. A1 declares none and its picker is unchanged.
 */

const en = getUiCopy("en");
const zh = getUiCopy("zh");
const T = "For now this tool checks only {parts} of Criterion A.";

describe("U13 · when the note shows", () => {
  it("two parts registered: named, joined the language's way", () => {
    expect(partsNote(T, ["A1", "A2"], en.submit.names_join)).toBe("For now this tool checks only A1, A2 of Criterion A.");
    expect(partsNote("本工具现在只查 Criterion A 的 {parts}。", ["A1", "A2"], zh.submit.names_join)).toBe("本工具现在只查 Criterion A 的 A1、A2。");
  });
  it("all four registered: no note", () => {
    expect(partsNote(T, ["A1", "A2", "A3", "A4"], en.submit.names_join)).toBeNull();
  });
  it("a board that declares no note: none", () => {
    expect(partsNote(undefined, ["A1", "A2"], en.submit.names_join)).toBeNull();
  });
  it("each criterion is counted on its own: B1 alone live names B1 only, never A1-A4, and four B boards end the note", () => {
    const ids = ["A1", "A2", "A3", "A4", "B1"];
    expect(partsNote("For now this tool checks only {parts} of Criterion B.", ids, en.submit.names_join, "B1")).toBe("For now this tool checks only B1 of Criterion B.");
    expect(partsNote(T, [...ids, "B2", "B3", "B4"], en.submit.names_join, "B1")).toBeNull();
    // A stays whole whatever B does
    expect(partsNote(T, ids, en.submit.names_join, "A1")).toBeNull();
  });
  it("Criterion C has five parts: C1 and C4 live is not the whole of it", () => {
    expect(partsNote("only {parts}", ["C1", "C4"], en.submit.names_join, "C1")).toBe("only C1, C4");
    expect(partsNote("only {parts}", ["C1", "C2", "C3", "C4", "C5"], en.submit.names_join, "C1")).toBeNull();
  });
});

describe("U13 · what reaches the page", () => {
  it("Criteria A, B and D are whole, so none of their boards carries the line; Criterion C has only C1 and C4, so its boards name them, in both languages", () => {
    expect(listCriterionIds()).toEqual(["A1", "A2", "A3", "A4", "B1", "B2", "B3", "B4", "C1", "C4", "D1", "D2", "D3", "D4"]);
    for (const id of ["A2", "A3", "A4", "B1", "B2", "B3", "B4", "D1", "D2", "D3", "D4"]) {
      for (const lang of ["en", "zh"] as const) expect(buildChrome(getContentPack(id)!, lang).partsNote, `${id} ${lang}`).toBeUndefined();
    }
    const en = buildChrome(getContentPack("C1")!, "en").partsNote;
    const zh = buildChrome(getContentPack("C4")!, "zh").partsNote;
    expect(en).toContain("C1, C4");
    expect(en).not.toMatch(/A1|B1|D1/);
    expect(zh).toContain("C1、C4");
    expect(zh).not.toMatch(/A1|B1|D1/);
    // the note carries the three strands this tool does not judge
    expect(en).toMatch(/C2, C3 or C5/);
    expect(zh).toMatch(/C2、C3、C5/);
  });
  it("A1: no key at all", () => {
    expect("partsNote" in buildChrome(getContentPack("A1")!, "en")).toBe(false);
  });
});
