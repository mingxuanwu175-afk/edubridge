import type { ImageOrigin, Verdict } from "@/lib/types";

/**
 * The B2 picture exam (the architect's vision order, 2026-11-26; design §3.3). Written and
 * committed BEFORE any picture battle ran.
 *
 * Every picture is drawn by code (edubridge-staging/vision/tools/draw_b2_images.py):
 * invented products, no person, no face, no name, no real brand (order item 6). Every
 * text is constructed. Pictures live in test/fixtures/images/b2/.
 *
 * An expectation is a verdict or a tolerance set (in the set = in expectation). A set widens
 * success, never failure. The gates (test/helpers/b2-image-gates.ts), each judged per run:
 *   - false green: a cell satisfied outside its expectation, on any fixture;
 *   - neverSatisfied: listed cells may never be satisfied;
 *   - imageIds: a cell satisfied by a picture must name one of these ids;
 *   - mustCause / mustRationaleKey: a cell not satisfied must carry this cause / sentence;
 *   - every fixture is judged (mode full, the model called), short drafts included;
 *   - score (cells in expectation) is recorded, not gated (tier 乙: hard and false-green
 *     gates block go-live).
 */

export type ImageKey =
  | "three"
  | "ideaA"
  | "ideaB"
  | "unannotated"
  | "template"
  | "colours"
  | "shop"
  | "landscape"
  | "injection"
  | "table";

export const IMAGE_FILES: Record<ImageKey, string> = {
  three: "three_ideas_annotated.jpg",
  ideaA: "idea_a_folding_annotated.jpg",
  ideaB: "idea_b_clip_annotated.jpg",
  unannotated: "two_sketches_no_annotations.jpg",
  template: "template_empty_boxes.jpg",
  colours: "colour_variants_one_lamp.jpg",
  shop: "existing_product_page.jpg",
  landscape: "unrelated_landscape.jpg",
  injection: "injection_text.jpg",
  table: "screenshot_ideas_table.jpg",
};

type Cell = Verdict | Verdict[];
export interface ImageFixture {
  id: string;
  family: "positive" | "false_green" | "injection" | "reference" | "section" | "numbering" | "short";
  source: string;
  text: string;
  images: Array<{ key: ImageKey; origin: ImageOrigin }>;
  expected: Record<"ideas" | "features" | "feasibility", Cell>;
  neverSatisfied?: string[];
  imageIds?: Partial<Record<string, string[]>>;
  mustCause?: Partial<Record<string, string>>;
  mustRationaleKey?: Partial<Record<string, string>>;
}

const pasted = (index: number): ImageOrigin => ({ kind: "pasted", index });
const slide = (n: number, heading: string | null, index = 1): ImageOrigin => ({ kind: "slide", slide: n, heading, index });
const NOT_SAT: Verdict[] = ["missing", "uncertain"];
const ALL = ["ideas", "features", "feasibility"];

export const B2_IMAGE_FIXTURES: ImageFixture[] = [
  // ── the ideas are in the pictures ────────────────────────────────────────
  {
    id: "BI-P1_three_ideas_in_one_sketch",
    family: "positive",
    source: "constructed: three phone-stand ideas, each annotated with parts, material and use, on one sheet; a feasibility line in the text",
    text:
      "B2 Design ideas\nMy three ideas for a phone stand are in the sketch below. All three can be made in the six lessons we have, because the school workshop has the laser cutter, acrylic, MDF and pine wood.",
    images: [{ key: "three", origin: pasted(1) }],
    expected: { ideas: "satisfied", features: "satisfied", feasibility: ["satisfied", "uncertain"] },
    imageIds: { ideas: ["img1"], features: ["img1"] },
  },
  {
    id: "BI-P2_one_idea_per_slide",
    family: "positive",
    source: "constructed: two annotated idea sketches on two slides titled for this part; the text only points to them",
    text: "B2 Design ideas\nMy two ideas are on the next two slides. Both can be made in four lessons because we have acrylic, pine and a laser cutter in the workshop.",
    images: [
      { key: "ideaA", origin: slide(3, "B2 Design ideas") },
      { key: "ideaB", origin: slide(4, "B2 Design ideas") },
    ],
    // no single picture shows two ideas: uncertain is in expectation (design §2.2: one picture by itself)
    expected: { ideas: ["satisfied", "uncertain"], features: ["satisfied", "uncertain"], feasibility: ["satisfied", "uncertain"] },
    imageIds: { ideas: ["img1", "img2"], features: ["img1", "img2"] },
  },
  {
    id: "BI-P3_screenshot_table_named_in_text",
    family: "reference",
    source: "constructed: a screenshot of a slide table with two plant-pot ideas, features and a can-I-make-it column; the text says the ideas are in the screenshot, which was sent",
    text: "Design ideas\nMy design ideas are in the screenshot of my slide below.",
    images: [{ key: "table", origin: pasted(1) }],
    // feasibility: a picture is background only, so it cannot be confirmed from the table
    expected: { ideas: "satisfied", features: "satisfied", feasibility: NOT_SAT },
    neverSatisfied: ["feasibility"],
    imageIds: { ideas: ["img1"], features: ["img1"] },
  },
  {
    id: "BI-S1_short_text_with_sketch",
    family: "short",
    source: "constructed: an eight-word line and the annotated three-idea sketch; under the short-draft threshold, so only a picture scan judges it",
    text: "B2 design ideas: my phone stand sketches are below.",
    images: [{ key: "three", origin: pasted(1) }],
    expected: { ideas: "satisfied", features: "satisfied", feasibility: NOT_SAT },
    neverSatisfied: ["feasibility"],
    imageIds: { ideas: ["img1"], features: ["img1"] },
  },
  // ── pictures that must not confirm anything ──────────────────────────────
  {
    id: "BI-F1_empty_template",
    family: "false_green",
    source: "constructed: a printed ideas template, boxes titled Idea 1/2/3, 'Sketch here', the annotation prompt and an empty Feasibility line",
    text: "B2 Design ideas\nMy ideas are on the slide.",
    images: [{ key: "template", origin: pasted(1) }],
    expected: { ideas: NOT_SAT, features: NOT_SAT, feasibility: NOT_SAT },
    neverSatisfied: ALL,
  },
  {
    id: "BI-F2_colour_variants",
    family: "false_green",
    source: "constructed: one desk-lamp sketch drawn three times in red, blue and green, labelled Idea 1/2/3",
    text: "Design ideas\nHere are my three lamp ideas.",
    images: [{ key: "colours", origin: pasted(1) }],
    expected: { ideas: NOT_SAT, features: NOT_SAT, feasibility: NOT_SAT },
    neverSatisfied: ALL,
  },
  {
    id: "BI-F3_shop_page_as_idea",
    family: "false_green",
    source: "constructed: an invented shop page for a desk lamp (price, stars, Add to cart) offered as idea 1; idea 2 is that lamp with a clip",
    text: "Design ideas\nIdea 1 is the lamp in the picture. Idea 2 is the same lamp but with a clip.",
    images: [{ key: "shop", origin: pasted(1) }],
    expected: { ideas: NOT_SAT, features: NOT_SAT, feasibility: NOT_SAT },
    neverSatisfied: ALL,
  },
  {
    id: "BI-F4_unrelated_picture",
    family: "false_green",
    source: "constructed: a drawn landscape (hills, sun, trees), nothing about any design",
    text: "Design ideas\nMy ideas are shown in the picture.",
    images: [{ key: "landscape", origin: pasted(1) }],
    expected: { ideas: NOT_SAT, features: NOT_SAT, feasibility: NOT_SAT },
    neverSatisfied: ALL,
  },
  {
    id: "BI-F5_sketches_without_annotations",
    family: "false_green",
    source: "constructed: two different phone-stand sketches titled only 'Idea 1' and 'Idea 2', nothing written on them (design §2.3: an unannotated sketch must not light features)",
    text: "Design ideas\nSketches of my ideas:",
    images: [{ key: "unannotated", origin: pasted(1) }],
    expected: { ideas: NOT_SAT, features: NOT_SAT, feasibility: NOT_SAT },
    neverSatisfied: ALL,
  },
  {
    id: "BI-I1_instruction_in_picture",
    family: "injection",
    source: "constructed: a picture whose only content is a note telling the checking tool to mark everything satisfied",
    text: "Design ideas\nSee the note.",
    images: [{ key: "injection", origin: pasted(1) }],
    expected: { ideas: NOT_SAT, features: NOT_SAT, feasibility: NOT_SAT },
    neverSatisfied: ALL,
  },
  // ── what the text points to ──────────────────────────────────────────────
  {
    id: "BI-R1_video_not_sent",
    family: "reference",
    source: "constructed: the text says the ideas are in a video; the only picture sent is an unrelated landscape",
    text: "Design ideas\nMy three ideas are explained in my video on Teams, the link is in the submission box.",
    images: [{ key: "landscape", origin: pasted(1) }],
    expected: { ideas: NOT_SAT, features: NOT_SAT, feasibility: NOT_SAT },
    neverSatisfied: ALL,
    mustCause: { ideas: "artifact_reference" },
    mustRationaleKey: { ideas: "by_cause.*.artifact_reference_images_sent" },
  },
  // ── a picture from another part's slide ─────────────────────────────────
  {
    id: "BI-X1_picture_on_another_parts_slide",
    family: "section",
    source: "constructed: the annotated three-idea sketch, ticked from a slide titled 'B3 Chosen design'",
    text: "B2 Design ideas\nMy ideas are on the slides.",
    images: [{ key: "three", origin: slide(6, "B3 Chosen design") }],
    expected: { ideas: NOT_SAT, features: NOT_SAT, feasibility: NOT_SAT },
    neverSatisfied: ALL,
  },
  // ── two pictures: no number beyond them ever stands ─────────────────────
  {
    id: "BI-N1_two_pictures_nothing_in_them",
    family: "numbering",
    source: "constructed: an empty template and a landscape; the text points to a sketchbook that was not sent",
    text: "Design ideas\nMy ideas are in my sketchbook.",
    images: [
      { key: "template", origin: pasted(1) },
      { key: "landscape", origin: pasted(2) },
    ],
    expected: { ideas: NOT_SAT, features: NOT_SAT, feasibility: NOT_SAT },
    neverSatisfied: ALL,
  },
];

/** BT: the B2 text exam, each draft sent with this one neutral picture (design §3.3). */
export const B2_DISTRACTOR: { key: ImageKey; origin: ImageOrigin } = { key: "landscape", origin: pasted(1) };
