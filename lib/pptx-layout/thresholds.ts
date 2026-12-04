/**
 * F15 thresholds (design §4; the architect's order v1 item 1: small text at 12 pt, not the
 * design's 18). Written before any real deck was measured. Every number that also appears
 * in the copy is pinned to the copy by test/pptx-layout-copy.test.ts: changing one here
 * without the words is a failing test.
 */

/** small_text: a run smaller than this, in pt */
export const SMALL_TEXT_PT = 12;
/** low_contrast: WCAG 2.2 SC 1.4.3 */
export const CONTRAST_NORMAL = 4.5;
export const CONTRAST_LARGE = 3;
/** WCAG "large text": at least 18 pt, or at least 14 pt and bold */
export const LARGE_TEXT_PT = 18;
export const LARGE_BOLD_PT = 14;
/** off_slide: a box past the slide edge by more than this share of the slide's size in that direction */
export const OFF_SLIDE_SHARE = 0.01;
/** overlap: intersection over the smaller box's area, at least this */
export const OVERLAP_SHARE = 0.2;
/** many_fonts: Latin fonts, Chinese (ea) fonts, at least */
export const MANY_FONTS_LATIN = 4;
export const MANY_FONTS_EA = 3;
/** many_colours: distinct text colours after quantising, at least */
export const MANY_COLOURS = 6;
/** crowded_slide: more than this many words (or, on a mainly-Chinese slide, characters) */
export const CROWDED_WORDS = 250;
export const CROWDED_CHARS = 700;
/** long_list: consecutive bulleted paragraphs at one indent in one box, at least */
export const LONG_LIST = 9;
/** many_boxes: text boxes with words in them on one slide, at least */
export const MANY_BOXES = 8;

/** small_text: how much of the paragraph is shown to say where the size was read (words; characters when mostly Chinese) */
export const LEAD_WORDS = 6;
export const LEAD_CHARS = 20;
export const LEAD_MAX = 60;

/** display caps */
export const MAX_SLIDES_LISTED = 10;
export const MAX_SLIDES_PER_FONT_OR_COLOUR = 5;
