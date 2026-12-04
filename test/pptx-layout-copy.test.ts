import { describe, expect, it } from "vitest";
import { getUiCopy } from "@/content/registry";
import * as T from "@/lib/pptx-layout/thresholds";
import { LAYOUT_CATEGORIES } from "@/lib/types";
import type { LayoutCopy } from "@/lib/pptx-layout/display";

/**
 * F15 design §7 L7: the numbers in the words are the thresholds in the code (as limits.ts
 * does: the copy must say the same number), the two languages have the same keys, and each
 * {slot} sits only in the key that fills it.
 */

/** Each number a sentence states, and the constant it must equal. */
export function numberMismatches(copy: LayoutCopy, t: Record<"SMALL_TEXT_PT" | "CONTRAST_NORMAL" | "CONTRAST_LARGE" | "LARGE_TEXT_PT" | "LARGE_BOLD_PT" | "CROWDED_WORDS" | "CROWDED_CHARS" | "LONG_LIST" | "MANY_BOXES", number>): string[] {
  const c = copy.categories;
  const want: Array<[string, string]> = [
    [c.small_text.label, `${t.SMALL_TEXT_PT} pt`],
    [c.small_text.why, `${t.SMALL_TEXT_PT} pt`],
    [c.low_contrast.why, `${t.CONTRAST_NORMAL}:1`],
    [c.low_contrast.why, `${t.CONTRAST_LARGE}:1`],
    [c.low_contrast.why, `${t.LARGE_TEXT_PT} pt`],
    [c.low_contrast.why, `${t.LARGE_BOLD_PT} pt`],
    [c.crowded_slide.why, ` ${t.CROWDED_WORDS} `],
    [c.crowded_slide.why, ` ${t.CROWDED_CHARS} `],
    [c.long_list.why, ` ${t.LONG_LIST} `],
    [c.many_boxes.why, ` ${t.MANY_BOXES} `],
  ];
  const bad = want.filter(([s, n]) => !s.includes(n)).map(([, n]) => n.trim());
  // and no other point size in the small-text sentences (the dropped 18 pt claim must not come back)
  for (const s of [c.small_text.label, c.small_text.why]) for (const m of s.matchAll(/(\d+(?:\.\d+)?) pt/g)) if (Number(m[1]) !== t.SMALL_TEXT_PT) bad.push(`${m[1]} pt`);
  return bad;
}

const keys = (o: unknown, at = ""): string[] =>
  o && typeof o === "object" ? Object.entries(o as Record<string, unknown>).flatMap(([k, v]) => keys(v, at ? `${at}.${k}` : k)) : [at];
const slots = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

describe("L7: copy and thresholds", () => {
  for (const lang of ["en", "zh"] as const) {
    it(`${lang}: every number in the words is the constant in the code`, () => {
      expect(numberMismatches(getUiCopy(lang).input.pptx.layout, T)).toEqual([]);
    });
  }
  it("the check bites: a threshold moved without its words fails", () => {
    expect(numberMismatches(getUiCopy("zh").input.pptx.layout, { ...T, SMALL_TEXT_PT: 14 })).toContain("14 pt");
    expect(numberMismatches(getUiCopy("en").input.pptx.layout, { ...T, LONG_LIST: 10 })).toEqual(["10"]);
  });
  it("the same keys in both languages, and one category entry per category", () => {
    const en = getUiCopy("en").input.pptx.layout;
    const zh = getUiCopy("zh").input.pptx.layout;
    expect(keys(zh).sort()).toEqual(keys(en).sort());
    expect(Object.keys(en.categories).sort()).toEqual([...LAYOUT_CATEGORIES].sort());
    expect(keys(en)).toHaveLength(28 + 2 * LAYOUT_CATEGORIES.length); // + the three *_one keys (fix round R35-R53) + more_join (section 7 close-out) + four of persona fix round 2026-12-04b (items 4, 5)
  });
  it("each slot only where it is filled, the same in both languages", () => {
    const expected: Record<string, string[]> = {
      slide_item: ["n"],
      slide_item_size: ["n", "size"],
      slide_item_size_words: ["n", "size", "words"],
      contrast_unchecked: ["slides"],
      contrast_unchecked_one: ["slides"],
      slide_item_contrast: ["fill", "n", "text"],
      slide_item_list: ["items", "n"],
      slide_item_words: ["n", "words"],
      slide_item_chars: ["chars", "n"],
      slide_item_boxes: ["boxes", "n"],
      font_item: ["font", "slides"],
      colour_item: ["hex", "slides"],
      more_slides: ["n"],
      font_item_one: ["font", "slides"],
      colour_item_one: ["hex", "slides"],
      more_slides_one: ["n"],
      "categories.many_fonts.why": ["ea", "latin"],
      "categories.many_colours.why": ["count"],
    };
    for (const lang of ["en", "zh"] as const) {
      const copy = getUiCopy(lang).input.pptx.layout;
      for (const k of keys(copy)) {
        const value = k.split(".").reduce<unknown>((o, p) => (o as Record<string, unknown>)[p], copy) as string;
        expect(slots(value), `${lang} ${k}`).toEqual(expected[k] ?? []);
      }
    }
  });
});
