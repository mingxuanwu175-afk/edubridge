import { normalizeText } from "../rules/normalize";
import { LAYOUT_CATEGORIES, type LayoutFinding } from "../types";
import { contrast, quantise } from "./colour";
import type { Box } from "./resolve";
import type { DeckModel, RunModel, ShapeModel, SlideModel } from "./read";
import * as T from "./thresholds";

/**
 * F15 design §4: the ten categories, each a pure function of the deck model with fixed
 * thresholds (thresholds.ts). Each finding says only what its trigger guarantees: an unknown
 * size, colour, font or position never triggers anything.
 *
 * Not reported, by design (and forbidden cells in the fixtures): whether colours or fonts look
 * good, how pictures are placed, whether the content is enough; sizes or colours the chain
 * cannot work out; contrast where text sits on a picture; the geometry of rotated boxes; the
 * decorative text of masters and layouts (only the slide's own shapes are measured).
 */

const CJK = /[一-鿿]/;
const LATIN = /[A-Za-z]/;

const visible = (deck: DeckModel) => deck.slides.filter((s) => !s.hidden);
const hasWords = (r: RunModel) => r.text.trim().length > 0;
/** "a text box with words in it": a p:sp with at least one run of non-blank text */
const isTextBox = (s: ShapeModel) => s.kind === "sp" && s.paras.some((p) => p.runs.some(hasWords));
/** the text boxes the checks look at: furniture (footer, date, slide number) is in none */
const textBoxes = (slide: SlideModel) => slide.shapes.filter((s) => isTextBox(s) && !s.furniture);
const runsOf = (s: ShapeModel) => s.paras.flatMap((p) => p.runs).filter(hasWords);
const area = (b: Box) => Math.max(0, b.w) * Math.max(0, b.h);
function intersection(a: Box, b: Box): number {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return w > 0 && h > 0 ? w * h : 0;
}

/**
 * The start of a paragraph, for saying which text a size was read from (persona fix round
 * 2026-12-04b, item 5): its first six words, or its first twenty characters when it is mostly
 * Chinese, with an ellipsis only when something was left off. The student's own words, shown
 * as they are (red line 5); null when the paragraph has none.
 */
export function leadWords(text: string): string | null {
  const flat = text.replace(/\s+/g, " ").trim();
  if (!flat) return null;
  const solid = flat.replace(/\s/g, "");
  const cjk = (solid.match(/[一-鿿]/g) ?? []).length;
  let lead: string;
  if (cjk / solid.length >= 0.5) lead = [...flat].slice(0, T.LEAD_CHARS).join("");
  else lead = [...flat.split(" ").slice(0, T.LEAD_WORDS).join(" ")].slice(0, T.LEAD_MAX).join("");
  lead = lead.trim();
  return lead.length < flat.length ? `${lead}…` : lead;
}

export function smallText(deck: DeckModel): LayoutFinding | null {
  const slides = visible(deck).flatMap((slide) => {
    // the first paragraph that holds the slide's smallest size, in reading order
    let min: number | null = null;
    let where: string | null = null;
    for (const s of textBoxes(slide))
      for (const p of s.paras)
        for (const r of p.runs.filter(hasWords)) {
          if (r.size === null || (min !== null && r.size >= min)) continue;
          min = r.size;
          where = p.runs.map((x) => x.text).join("");
        }
    if (min === null || min >= T.SMALL_TEXT_PT) return [];
    const words = where === null ? null : leadWords(where);
    // floored to half a point, so "smallest X pt" is never larger than what was read
    return [{ slide: slide.position, size: Math.floor(min * 2) / 2, ...(words ? { words } : {}) }];
  });
  return slides.length ? { id: "small_text", slides } : null;
}

/** True when the only thing behind this text box is the slide's background (whatever that is). */
function needsBackground(slide: SlideModel, index: number): boolean {
  const shape = slide.shapes[index];
  if (shape.fill !== "none") return false;
  const box = shape.box;
  if (!box) return false;
  for (let j = 0; j < index; j++) {
    const below = slide.shapes[j];
    const blocks = below.kind !== "sp" || below.fill !== "none";
    if (blocks && (!below.box || intersection(below.box, box) > 0)) return false;
  }
  return !slide.underlays.some((u) => !u || intersection(u, box) > 0);
}

/** What is behind a text box: its own fill, or the slide's background when nothing could sit between. */
function behind(slide: SlideModel, index: number): string | null {
  const shape = slide.shapes[index];
  if (shape.fill === null) return null;
  if (shape.fill !== "none") return shape.fill;
  return needsBackground(slide, index) ? slide.background : null;
}

/**
 * The slides where contrast was not measured at all because the background could not be worked
 * out (persona fix round 2026-12-04b, item 4): a visible slide whose background is unknown, with
 * at least one text box that has nothing behind it but that background, and no text box whose
 * own fill gave something to measure against. A slide where some text was measured is left out:
 * "wasn't checked on slide N" would not be true of it.
 */
export function contrastUnchecked(deck: DeckModel): number[] {
  return visible(deck)
    .filter((slide) => {
      if (slide.background !== null) return false;
      let onBackground = false;
      let measured = false;
      slide.shapes.forEach((shape, i) => {
        if (shape.furniture || !isTextBox(shape)) return;
        if (behind(slide, i) !== null) measured = true;
        else if (needsBackground(slide, i)) onBackground = true;
      });
      return onBackground && !measured;
    })
    .map((slide) => slide.position);
}

export function lowContrast(deck: DeckModel): LayoutFinding | null {
  const slides = visible(deck).flatMap((slide) => {
    let worst: { ratio: number; text: string; fill: string } | null = null;
    slide.shapes.forEach((shape, i) => {
      if (shape.furniture || !isTextBox(shape)) return;
      const fill = behind(slide, i);
      if (!fill) return;
      for (const r of runsOf(shape)) {
        if (r.colour === null || r.size === null || r.bold === null) continue;
        const large = r.size >= T.LARGE_TEXT_PT || (r.bold && r.size >= T.LARGE_BOLD_PT);
        const ratio = contrast(r.colour, fill);
        if (ratio < (large ? T.CONTRAST_LARGE : T.CONTRAST_NORMAL) && (!worst || ratio < worst.ratio)) worst = { ratio, text: r.colour, fill };
      }
    });
    const w = worst as { ratio: number; text: string; fill: string } | null;
    return w ? [{ slide: slide.position, text: w.text, fill: w.fill }] : [];
  });
  return slides.length ? { id: "low_contrast", slides } : null;
}

export function offSlide(deck: DeckModel): LayoutFinding | null {
  const size = deck.size;
  if (!size) return null;
  const dx = size.cx * T.OFF_SLIDE_SHARE;
  const dy = size.cy * T.OFF_SLIDE_SHARE;
  const slides = visible(deck)
    .filter((slide) =>
      textBoxes(slide).some((s) => s.box && (-s.box.x > dx || s.box.x + s.box.w - size.cx > dx || -s.box.y > dy || s.box.y + s.box.h - size.cy > dy))
    )
    .map((slide) => ({ slide: slide.position }));
  return slides.length ? { id: "off_slide", slides } : null;
}

export function overlap(deck: DeckModel): LayoutFinding | null {
  const slides = visible(deck)
    .filter((slide) => {
      const boxes = textBoxes(slide).map((s) => s.box).filter((b): b is Box => !!b && area(b) > 0);
      for (let i = 0; i < boxes.length; i++)
        for (let j = i + 1; j < boxes.length; j++) {
          if (intersection(boxes[i], boxes[j]) / Math.min(area(boxes[i]), area(boxes[j])) >= T.OVERLAP_SHARE) return true;
        }
      return false;
    })
    .map((slide) => ({ slide: slide.position }));
  return slides.length ? { id: "overlap", slides } : null;
}

export function pictureNoTitle(deck: DeckModel): LayoutFinding | null {
  const slides = visible(deck)
    .filter((slide) => {
      const picture = slide.imageRels > 0 || slide.shapes.some((s) => s.kind === "pic");
      // any words at all, furniture included; a chart, diagram or unknown frame may hold words this code doesn't read
      const words = slide.shapes.some((s) => isTextBox(s) || (s.kind === "frame" && (!s.table || s.hasWords)));
      return picture && !words;
    })
    .map((slide) => ({ slide: slide.position }));
  return slides.length ? { id: "picture_no_title", slides } : null;
}

/** name (as first written) and the slides it is on, keyed case-insensitively */
type Uses = Map<string, { name: string; slides: Set<number> }>;
const addUse = (m: Uses, name: string, slide: number) => {
  const key = name.trim().toLowerCase();
  const u = m.get(key) ?? { name: name.trim(), slides: new Set<number>() };
  u.slides.add(slide);
  m.set(key, u);
};
/** fewest slides first, then by name, so the odd one out is at the top */
const listed = (m: Uses) =>
  [...m.values()]
    .sort((a, b) => a.slides.size - b.slides.size || a.name.localeCompare(b.name))
    .map((u) => ({ name: u.name, slides: [...u.slides].sort((x, y) => x - y) }));

export function manyFonts(deck: DeckModel): LayoutFinding | null {
  const latin: Uses = new Map();
  const ea: Uses = new Map();
  for (const slide of visible(deck))
    for (const r of textBoxes(slide).flatMap(runsOf)) {
      if (r.latin && LATIN.test(r.text)) addUse(latin, r.latin, slide.position);
      if (r.ea && CJK.test(r.text)) addUse(ea, r.ea, slide.position);
    }
  if (latin.size < T.MANY_FONTS_LATIN && ea.size < T.MANY_FONTS_EA) return null;
  const all: Uses = new Map();
  // one line per font name: a font used for both Latin and Chinese letters is listed once
  for (const m of [latin, ea]) for (const u of m.values()) for (const s of u.slides) addUse(all, u.name, s);
  return { id: "many_fonts", latin: latin.size, ea: ea.size, fonts: listed(all).map((u) => ({ font: u.name, slides: u.slides })) };
}

export function manyColours(deck: DeckModel): LayoutFinding | null {
  const m: Uses = new Map();
  for (const slide of visible(deck))
    for (const r of textBoxes(slide).flatMap(runsOf)) {
      if (!r.colour) continue;
      const key = quantise(r.colour);
      const u = m.get(key) ?? { name: r.colour, slides: new Set<number>() };
      u.slides.add(slide.position);
      m.set(key, u);
    }
  if (m.size < T.MANY_COLOURS) return null;
  return { id: "many_colours", count: m.size, colours: listed(m).map((u) => ({ hex: u.name, slides: u.slides })) };
}

export function crowdedSlide(deck: DeckModel): LayoutFinding | null {
  const slides = visible(deck).flatMap((slide) => {
    const text = textBoxes(slide)
      .flatMap((s) => s.paras.map((p) => p.runs.map((r) => r.text).join("")))
      .join("\n");
    const count = normalizeText(text).wordCount;
    const solid = text.replace(/\s/g, "");
    const cjk = (solid.match(/[一-鿿]/g) ?? []).length;
    const chinese = solid.length > 0 && cjk / solid.length >= 0.5;
    const limit = chinese ? T.CROWDED_CHARS : T.CROWDED_WORDS;
    return count > limit ? [{ slide: slide.position, unit: chinese ? ("chars" as const) : ("words" as const), count }] : [];
  });
  return slides.length ? { id: "crowded_slide", slides } : null;
}

export function longList(deck: DeckModel): LayoutFinding | null {
  const slides = visible(deck).flatMap((slide) => {
    let longest = 0;
    for (const s of textBoxes(slide)) {
      let run = 0;
      let lvl = -1;
      for (const p of s.paras) {
        const item = p.bullet && p.runs.some(hasWords);
        if (!item) {
          run = 0;
          lvl = -1;
          continue;
        }
        run = p.lvl === lvl ? run + 1 : 1;
        lvl = p.lvl;
        longest = Math.max(longest, run);
      }
    }
    return longest >= T.LONG_LIST ? [{ slide: slide.position, items: longest }] : [];
  });
  return slides.length ? { id: "long_list", slides } : null;
}

export function manyBoxes(deck: DeckModel): LayoutFinding | null {
  const slides = visible(deck).flatMap((slide) => {
    const boxes = textBoxes(slide).length;
    return boxes >= T.MANY_BOXES ? [{ slide: slide.position, boxes }] : [];
  });
  return slides.length ? { id: "many_boxes", slides } : null;
}

const CHECKS: Record<(typeof LAYOUT_CATEGORIES)[number], (deck: DeckModel) => LayoutFinding | null> = {
  small_text: smallText,
  low_contrast: lowContrast,
  off_slide: offSlide,
  overlap,
  picture_no_title: pictureNoTitle,
  many_fonts: manyFonts,
  many_colours: manyColours,
  crowded_slide: crowdedSlide,
  long_list: longList,
  many_boxes: manyBoxes,
};

/** Every category, in the fixed order; the ones that did not trigger are left out. */
export function runLayoutChecks(deck: DeckModel): LayoutFinding[] {
  return LAYOUT_CATEGORIES.map((id) => CHECKS[id](deck)).filter((f): f is LayoutFinding => f !== null);
}
