import { describe, expect, it } from "vitest";
import { getUiCopy } from "@/content/registry";
import { layoutDisplay, type LayoutCopy, type LayoutRow } from "@/lib/pptx-layout/display";
import { MAX_SLIDES_LISTED, MAX_SLIDES_PER_FONT_OR_COLOUR } from "@/lib/pptx-layout/thresholds";
import { LAYOUT_CATEGORIES, LayoutFindingSchema, type LayoutFinding } from "@/lib/types";

/**
 * F15 design §7 L5, L6: every string the panel renders is the copy's own words with only a
 * number, a slide list, a colour hex or a font name put in. Checked over 500 random valid
 * results in both languages, and the checker is shown to bite on a renderer that leaks.
 */

const copyOf = (lang: "en" | "zh") => getUiCopy(lang).input.pptx.layout;

/** a small seeded generator, so a failure is reproducible */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}
const FONTS = ["Arial", "Calibri", "微软雅黑", "Times New Roman", "Font {n} with braces", "x<y>&z"];

function randomFindings(r: () => number): LayoutFinding[] {
  const int = (lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
  const hex = () => `#${Array.from({ length: 6 }, () => "0123456789ABCDEF"[int(0, 15)]).join("")}`;
  const slides = () => Array.from({ length: int(1, 16) }, (_, i) => i + 1 + int(0, 3));
  const out: LayoutFinding[] = [];
  for (const id of LAYOUT_CATEGORIES) {
    if (r() < 0.4) continue;
    const s = slides();
    switch (id) {
      case "small_text":
        out.push({ id, slides: s.map((slide) => ({ slide, size: int(1, 23) / 2 })) });
        break;
      case "low_contrast":
        out.push({ id, slides: s.map((slide) => ({ slide, text: hex(), fill: hex() })) });
        break;
      case "off_slide":
      case "overlap":
      case "picture_no_title":
        out.push({ id, slides: s.map((slide) => ({ slide })) });
        break;
      case "many_fonts":
        out.push({ id, latin: int(0, 6), ea: int(0, 4), fonts: FONTS.slice(0, int(1, FONTS.length)).map((font) => ({ font, slides: slides() })) });
        break;
      case "many_colours":
        out.push({ id, count: int(6, 12), colours: Array.from({ length: int(1, 8) }, () => ({ hex: hex(), slides: slides() })) });
        break;
      case "crowded_slide":
        out.push({ id, slides: s.map((slide) => ({ slide, unit: r() < 0.5 ? ("words" as const) : ("chars" as const), count: int(251, 2000) })) });
        break;
      case "long_list":
        out.push({ id, slides: s.map((slide) => ({ slide, items: int(9, 40) })) });
        break;
      case "many_boxes":
        out.push({ id, slides: s.map((slide) => ({ slide, boxes: int(8, 30) })) });
        break;
    }
  }
  return out;
}

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** A template as a pattern: each {slot} may only hold what it is allowed to hold. */
function pattern(template: string, lang: "en" | "zh", fonts: readonly string[]): RegExp {
  const sep = esc(lang === "zh" ? "、" : ", ");
  const slot: Record<string, string> = {
    n: "\\d+",
    size: "\\d+(\\.5)?",
    items: "\\d+",
    words: "\\d+",
    chars: "\\d+",
    boxes: "\\d+",
    count: "\\d+",
    latin: "\\d+",
    ea: "\\d+",
    text: "#[0-9A-F]{6}",
    fill: "#[0-9A-F]{6}",
    hex: "#[0-9A-F]{6}",
    slides: `\\d+(${sep}\\d+){0,${MAX_SLIDES_PER_FONT_OR_COLOUR - 1}}`,
    font: `(${fonts.map(esc).join("|")})`,
  };
  const parts = template.split(/(\{\w+\})/).map((p) => {
    const m = /^\{(\w+)\}$/.exec(p);
    return m ? slot[m[1]] ?? "(?!)" : esc(p);
  });
  return new RegExp(`^${parts.join("")}$`);
}

/** Every rendered string that is not the copy with allowed values put in. */
export function leaks(rows: readonly LayoutRow[], copy: LayoutCopy, lang: "en" | "zh", fonts: readonly string[]): string[] {
  const itemTemplates = [copy.slide_item, copy.slide_item_size, copy.slide_item_contrast, copy.slide_item_list, copy.slide_item_words, copy.slide_item_chars, copy.slide_item_boxes, copy.font_item, copy.colour_item, copy.more_slides, copy.font_item_one, copy.colour_item_one, copy.more_slides_one,
    // a font or colour on more than five slides: its line, the joiner, then the count (section 7 close-out, item 2)
    ...[copy.font_item, copy.colour_item].flatMap((t) => [copy.more_slides, copy.more_slides_one].map((m) => t + copy.more_join + m)),
  ];
  const bad: string[] = [];
  for (const r of rows) {
    const cat = copy.categories[r.id];
    if (r.label !== cat.label) bad.push(r.label);
    if (!pattern(cat.why, lang, fonts).test(r.why)) bad.push(r.why);
    for (const it of r.items) {
      if (!itemTemplates.some((t) => pattern(t, lang, fonts).test(it.text))) bad.push(it.text);
      for (const h of it.swatches ?? []) if (!/^#[0-9A-F]{6}$/.test(h)) bad.push(h);
    }
  }
  return bad;
}

describe("L5: only the copy, numbers, slide lists, hex and font names reach the screen", () => {
  it("500 random valid results, both languages", () => {
    const r = rng(15);
    for (let i = 0; i < 500; i++) {
      const findings = randomFindings(r);
      for (const f of findings) expect(LayoutFindingSchema.safeParse(f).success).toBe(true);
      for (const lang of ["en", "zh"] as const) {
        const rows = layoutDisplay(findings, copyOf(lang), lang);
        expect(leaks(rows, copyOf(lang), lang, FONTS)).toEqual([]);
        // caps: at most ten slides a category (plus the "more" line), at most five slides a font or colour
        for (const [k, row] of rows.entries()) {
          const f = findings[k];
          if ("slides" in f) {
            expect(row.items.length).toBe(Math.min(f.slides.length, MAX_SLIDES_LISTED) + (f.slides.length > MAX_SLIDES_LISTED ? 1 : 0));
            if (f.slides.length > MAX_SLIDES_LISTED) expect(row.items.at(-1)!.text).toBe((f.slides.length - MAX_SLIDES_LISTED === 1 ? copyOf(lang).more_slides_one : copyOf(lang).more_slides).replace("{n}", String(f.slides.length - MAX_SLIDES_LISTED)));
          }
        }
      }
    }
  });
  it("a font name is shown as the file writes it, braces and all (red line 5: the student's own words are not filtered)", () => {
    const rows = layoutDisplay([{ id: "many_fonts", latin: 4, ea: 0, fonts: [{ font: "Font {n} with braces", slides: [1, 2, 3, 4, 5, 6, 7] }] }], copyOf("en"), "en");
    expect(rows[0].items[0].text).toBe("Font {n} with braces: slides 1, 2, 3, 4, 5, and 2 more slides");
    expect(layoutDisplay([{ id: "many_fonts", latin: 0, ea: 3, fonts: [{ font: "宋体", slides: [2, 9] }] }], copyOf("zh"), "zh")[0].items[0].text).toBe("宋体：第 2、9 页");
  });
  it("sizes are floored to half a point", () => {
    expect(layoutDisplay([{ id: "small_text", slides: [{ slide: 3, size: 11.99 }] }], copyOf("en"), "en")[0].items[0].text).toBe("Slide 3: smallest 11.5 pt");
  });
});

describe("L6: the checker bites", () => {
  it("a renderer that shows a run's text from the file is caught", () => {
    const copy = copyOf("en");
    const rows = layoutDisplay([{ id: "overlap", slides: [{ slide: 2 }] }], copy, "en");
    const leaking: LayoutRow[] = [{ ...rows[0], items: [{ text: "Slide 2: My design brief is to…" }] }];
    expect(leaks(leaking, copy, "en", FONTS)).toEqual(["Slide 2: My design brief is to…"]);
    expect(leaks([{ ...rows[0], why: `${rows[0].why} Try a bigger box.` }], copy, "en", FONTS)).toHaveLength(1);
    expect(leaks([{ ...rows[0], items: [{ text: "Slide 2", swatches: ["red"] }] }], copy, "en", FONTS)).toEqual(["red"]);
  });
});
