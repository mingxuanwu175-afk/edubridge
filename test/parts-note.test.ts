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
});

describe("U13 · what reaches the page", () => {
  it("A2: the registry's parts, both languages", () => {
    const ids = listCriterionIds();
    expect(ids.length).toBeLessThan(4);
    expect(buildChrome(getContentPack("A2")!, "en").partsNote).toContain(ids.join(en.submit.names_join));
    expect(buildChrome(getContentPack("A2")!, "zh").partsNote).toContain(ids.join(zh.submit.names_join));
  });
  it("A1: no key at all", () => {
    expect("partsNote" in buildChrome(getContentPack("A1")!, "en")).toBe(false);
  });
});
