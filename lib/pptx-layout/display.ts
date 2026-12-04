import { fillTemplate } from "../viewmodel";
import type { LayoutFinding, UiCopy } from "../types";
import { HEX } from "./colour";
import { slideList } from "../slide-list";
import { MAX_SLIDES_LISTED, MAX_SLIDES_PER_FONT_OR_COLOUR } from "./thresholds";

/**
 * F15 design §5: the rows the panel renders. Every string is fixed copy with only these put
 * in: a number, a slide list, a font name as the file writes it, a colour hex that has
 * passed HEX, or (small text only, persona fix round 2026-12-04b) the first few words of the
 * paragraph a size was read from. Nothing else from the file reaches the screen
 * (test/pptx-layout-display.test.ts).
 */

export type LayoutCopy = UiCopy["input"]["pptx"]["layout"];
export interface LayoutItem {
  text: string;
  /** colour hexes for small swatches, each only when it passed HEX */
  swatches?: string[];
}
export interface LayoutRow {
  id: LayoutFinding["id"];
  label: string;
  why: string;
  items: LayoutItem[];
}

const pt = (n: number) => String(Math.floor(n * 2) / 2);

/** The line for slides whose contrast was not measured, or null when there is none (persona fix round 2026-12-04b, item 4). */
export function contrastUncheckedLine(slides: readonly number[], copy: LayoutCopy): string | null {
  return slides.length ? fillTemplate(new Set(slides).size === 1 ? copy.contrast_unchecked_one : copy.contrast_unchecked, { slides: slideList(slides, copy.list_join, copy.list_last_join) }) : null;
}
const swatches = (...hex: string[]) => hex.filter((h) => HEX.test(h));

export function layoutDisplay(findings: readonly LayoutFinding[], copy: LayoutCopy, lang: "en" | "zh"): LayoutRow[] {
  // fix round R35-R53: one slide reads "slide 6", one more reads "1 more slide" (the *_one keys)
  const join = (slides: readonly number[]) => slides.slice(0, MAX_SLIDES_PER_FONT_OR_COLOUR).join(lang === "zh" ? "、" : ", ");
  // section 7 close-out, item 2: a font or colour on more than five slides listed five and
  // said nothing of the rest; the line now ends with how many more, in the words the capped
  // lists already use
  const usedOn = (template: string, one: string, key: "font" | "hex", name: string, slides: readonly number[]): string => {
    const line = fillTemplate(slides.length === 1 ? one : template, { [key]: name, slides: join(slides) });
    const more = slides.length - MAX_SLIDES_PER_FONT_OR_COLOUR;
    return more > 0 ? line + copy.more_join + fillTemplate(more === 1 ? copy.more_slides_one : copy.more_slides, { n: more }) : line;
  };
  return findings.map((f) => {
    const cat = copy.categories[f.id];
    let why = cat.why;
    let items: LayoutItem[];
    const capped = <T extends { slide: number }>(slides: readonly T[], line: (s: T) => string, sw?: (s: T) => string[]): LayoutItem[] => {
      const shown = slides.slice(0, MAX_SLIDES_LISTED).map((s): LayoutItem => (sw ? { text: line(s), swatches: sw(s) } : { text: line(s) }));
      const more = slides.length - shown.length;
      return more > 0 ? [...shown, { text: fillTemplate(more === 1 ? copy.more_slides_one : copy.more_slides, { n: more }) }] : shown;
    };
    switch (f.id) {
      case "small_text":
        items = capped(f.slides, (s) =>
          s.words ? fillTemplate(copy.slide_item_size_words, { n: s.slide, size: pt(s.size), words: s.words }) : fillTemplate(copy.slide_item_size, { n: s.slide, size: pt(s.size) })
        );
        break;
      case "low_contrast":
        items = capped(
          f.slides,
          (s) => fillTemplate(copy.slide_item_contrast, { n: s.slide, text: s.text, fill: s.fill }),
          (s) => swatches(s.text, s.fill)
        );
        break;
      case "off_slide":
      case "overlap":
      case "picture_no_title":
        items = capped(f.slides, (s) => fillTemplate(copy.slide_item, { n: s.slide }));
        break;
      case "many_fonts":
        why = fillTemplate(why, { latin: f.latin, ea: f.ea });
        items = f.fonts.map((u) => ({ text: usedOn(copy.font_item, copy.font_item_one, "font", u.font, u.slides) }));
        break;
      case "many_colours":
        why = fillTemplate(why, { count: f.count });
        items = f.colours.map((u) => ({ text: usedOn(copy.colour_item, copy.colour_item_one, "hex", u.hex, u.slides), swatches: swatches(u.hex) }));
        break;
      case "crowded_slide":
        items = capped(f.slides, (s) =>
          s.unit === "chars" ? fillTemplate(copy.slide_item_chars, { n: s.slide, chars: s.count }) : fillTemplate(copy.slide_item_words, { n: s.slide, words: s.count })
        );
        break;
      case "long_list":
        items = capped(f.slides, (s) => fillTemplate(copy.slide_item_list, { n: s.slide, items: s.items }));
        break;
      case "many_boxes":
        items = capped(f.slides, (s) => fillTemplate(copy.slide_item_boxes, { n: s.slide, boxes: s.boxes }));
        break;
    }
    return { id: f.id, label: cat.label, why, items };
  });
}
