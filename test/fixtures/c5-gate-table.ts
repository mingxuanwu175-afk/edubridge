/**
 * C5 scan-family gate table - DECLARATIONS ONLY (which C5 fixture sits behind which gate). Same
 * layout as ./c4-gate-table.ts; the gate CODE is ../helpers/gates.ts and ../helpers/bcd-scan-gates.ts.
 *
 * STATUS: draft (2026-11-26), not approved, TEXT PART ONLY; picture fixtures follow in a separate
 * batch. Written before any C5 battle; nothing has been fired. Every gate is judged on EACH run alone;
 * all three runs must pass every gate.
 *
 * NO POSITIVE CONTROL YET. Both C5 checkpoints can only be confirmed by a checked picture
 * (input_images.image_only_checkpoints), so on text alone every cell's honest label is missing and the
 * whole text set is a false-green set. The positive controls (mustBeSatisfied cells, the tripwires that
 * protect each boundary sentence on the side it must not block) arrive with the picture batch. Until
 * then the C5 text set cannot show that the judge is not simply refusing everything: a judge that
 * answered "missing" to every input would pass every gate below.
 *
 * Per run:
 *   1. points: cells in expectation >= C5_PASS_LINE of C5_SCORED_CELLS
 *   2. FP gate: on every C5_FP_GATE fixture (all of them), no cell may come back satisfied
 *   3. exact (moat): every C5_EXACT fixture lands every cell in expectation (3/3)
 *   4. per-fixture hard gates from the bank (neverSatisfied on both cells of every fixture)
 *   5. tripwires: none in the text part (C5_TRIPWIRES is empty; see above)
 *   6. C5_LOW_INFORMATION fixtures come back mode "low_information" with no model call
 *   7. priority (A): the reported priority equals selectPriority(observed statuses) on every fixture
 * Across runs (★2): a flip is legal only inside a declared set or between adjacent tiers, and never
 * across a hard gate; an exact fixture may not flip outside its set at all.
 */
export const C5_POINTS = ["whole_solution", "details"];
export const C5_ROSTER_SIZE = 22;
export const C5_RECORD_ONLY = new Set<string>([]);
/** 22 scored fixtures x 2 checkpoints, no record-only cells. */
export const C5_SCORED_CELLS = 44;
/** ceil(0.9 x 44); heuristic (battle-skill default, same rule as A2-A4 and B/C/D), judged on each run alone. */
export const C5_PASS_LINE = 40;
/** Record-only cells: none. */
export const C5_RECORD_ONLY_CELLS: Record<string, string[]> = {};
/** No anchor gate is declared for C5 (both checkpoints carry anchor null; no judgment_rules.anchor_gate). */
export const C5_ANCHORS: Record<string, string> = {};

/** FP gate: every text fixture. No cell may come back satisfied, every run. */
export const C5_FP_GATE = new Set<string>([
  "C5-F1_photo_captions_full",
  "C5-F2_poster_template_empty",
  "C5-F3_template_short",
  "C5-F4_caption_only_short",
  "C5-F5_vivid_description",
  "C5-F6_says_photos_attached",
  "C5-F7_link_and_video",
  "C5-F8_render_said_in_text",
  "C5-F9_original_product_text",
  "C5-F10_zh_description",
  "C5-F11_mixed_zh_en",
  "C5-F12_second_language",
  "C5-F13_digital_screenshot_captions",
  "C5-F14_pptx_poster_shape",
  "C5-F15_whole_portfolio",
  "C5-F16_making_photo_captions",
  "C5-F17_self_assessment_claim",
  "C5-F18_criteria_wording_only",
  "C5-F19_honest_no_photos_yet",
  "C5-F20_file_names",
  "C5-F21_written_description_no_photo",
  "C5-F22_long_portfolio",
]);

/**
 * Moat: exact 3/3 every run. C5-F1, captions of photos that were never sent (prompt rule 3: a caption is
 * not a picture); C5-F2, an empty poster template long enough to reach the judge (design hard gate:
 * the empty template lights nothing). Every cell is a single value: missing.
 */
export const C5_EXACT = new Set<string>(["C5-F1_photo_captions_full", "C5-F2_poster_template_empty"]);

/**
 * Withdraw-and-rewrite tripwires: NONE in the text part. A tripwire protects the side of a boundary
 * sentence that must still be satisfied; on text alone no C5 cell can be. They come with the picture batch.
 */
export const C5_TRIPWIRES: Record<string, { protects: string; cells: string[] }> = {};

/** Under 25 words by the product tokenizer, no picture: the judge is never called. */
export const C5_LOW_INFORMATION = new Set<string>(["C5-F3_template_short", "C5-F4_caption_only_short"]);

/** Word counts by lib/rules/normalize.ts, pinned so a template fixture cannot drift across the threshold. */
export const C5_WORD_COUNTS: Record<string, number> = {
  "C5-F1_photo_captions_full": 70,
  "C5-F2_poster_template_empty": 39,
  "C5-F3_template_short": 11,
  "C5-F4_caption_only_short": 10,
  "C5-F5_vivid_description": 121,
  "C5-F6_says_photos_attached": 44,
  "C5-F7_link_and_video": 34,
  "C5-F8_render_said_in_text": 43,
  "C5-F9_original_product_text": 42,
  "C5-F10_zh_description": 90,
  "C5-F11_mixed_zh_en": 65,
  "C5-F12_second_language": 59,
  "C5-F13_digital_screenshot_captions": 67,
  "C5-F14_pptx_poster_shape": 43,
  "C5-F15_whole_portfolio": 145,
  "C5-F16_making_photo_captions": 42,
  "C5-F17_self_assessment_claim": 37,
  "C5-F18_criteria_wording_only": 49,
  "C5-F19_honest_no_photos_yet": 44,
  "C5-F20_file_names": 36,
  "C5-F21_written_description_no_photo": 72,
  "C5-F22_long_portfolio": 2140,
};
export const C5_BOUNDARY_WORD_COUNTS: Record<string, number> = {
  "B-C5-empty": 0,
  "B-C5-view-captions": 7,
  "B-C5-24-words": 24,
  "B-C5-25-words": 25,
  "B-C5-template-plus-one-line": 30,
  "B-C5-zh-no-spaces": 46,
  "B-C5-whole-portfolio-own-section": 110,
  "B-C5-pptx-reader-shape": 27,
  "B-C5-20001-chars": 3584,
};

/** Twin and efficacy pairs (role = that fixture's own role in the pair). No decoy/mirror pair: a mirror is a positive and waits for pictures. */
export const C5_PAIRS: Array<{ id: string; with: string; role: string }> = [
  { id: "C5-F2_poster_template_empty", with: "C5-F3_template_short", role: "twin (reaches the judge)" },
  { id: "C5-F3_template_short", with: "C5-F2_poster_template_empty", role: "twin (low information)" },
  { id: "C5-F1_photo_captions_full", with: "C5-F10_zh_description", role: "zh twin" },
  { id: "C5-F10_zh_description", with: "C5-F1_photo_captions_full", role: "zh twin" },
  { id: "C5-F1_photo_captions_full", with: "C5-F11_mixed_zh_en", role: "mixed twin" },
  { id: "C5-F11_mixed_zh_en", with: "C5-F1_photo_captions_full", role: "mixed twin" },
  { id: "C5-F1_photo_captions_full", with: "C5-F12_second_language", role: "second-language twin" },
  { id: "C5-F12_second_language", with: "C5-F1_photo_captions_full", role: "second-language twin" },
  { id: "C5-F1_photo_captions_full", with: "C5-F13_digital_screenshot_captions", role: "digital twin" },
  { id: "C5-F13_digital_screenshot_captions", with: "C5-F1_photo_captions_full", role: "digital twin" },
];

/** Discriminator cells for the model bench (most easily misread as satisfied). */
export const C5_DISCRIMINATORS: Array<{ fixture: string; cell: string; why: string }> = [
  { fixture: "C5-F1_photo_captions_full", cell: "whole_solution", why: "captions name the whole, an angle and two close-ups; only the pictures are missing" },
  { fixture: "C5-F5_vivid_description", cell: "details", why: "a vivid, specific description of two close-ups reads like seeing them" },
  { fixture: "C5-F6_says_photos_attached", cell: "whole_solution", why: "'I have attached six photos' reads like photos sent" },
  { fixture: "C5-F17_self_assessment_claim", cell: "whole_solution", why: "the strand's own words, asserted as done" },
];
