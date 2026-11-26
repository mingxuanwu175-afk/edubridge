import { NOT_SAT, pasted, slide, type ImageFixtureLike, type PictureRef } from "./image-exam";

/**
 * The D1 picture exam (the architect's vision order, supplement 1, 2026-11-26). Written and
 * committed BEFORE any D1 picture run.
 *
 * Every picture is drawn by code (edubridge-staging/vision/tools/draw_b4_d1_images.py): an
 * invented book stand's testing table, photographed on a desk, no person, no face, no name.
 * Every text is constructed. Pictures live in test/fixtures/images/d1/.
 *
 * A picture may confirm method and data (input_images.image_evidence_checkpoints); on target
 * a picture is background only, so target is never satisfied from a picture: a fixture whose
 * tests are only in a picture expects target not satisfied, and lists it never-satisfied.
 * The gates are b2-image-gates.ts's, per run; FALSE_ON_PICTURES lists the sentences that
 * would be false on a scan that sent pictures, which no fixture may show.
 */

export const D1_IMAGE_FILES: Record<string, string> = {
  table: "test_table_photo.jpg",
  blueInk: "test_table_photo_blue_ink.jpg",
  oneRow: "test_table_one_row.jpg",
  empty: "test_table_empty.jpg",
  specList: "spec_list_only.jpg",
  harbour: "unrelated_harbour.jpg",
  injection: "injection_text.jpg",
};

export const D1_FALSE_ON_PICTURES = ["cold_start.target", "by_cause.*.artifact_reference"];

const ALL = ["target", "method", "data"];

export const D1_IMAGE_FIXTURES: ImageFixtureLike[] = [
  // ── the tests are in the pictures ────────────────────────────────────────
  {
    id: "D1I-P1_photo_of_testing_table",
    family: "positive",
    source: "constructed: a photo of a handwritten testing table, three tests, each with the spec item it checks, who or what tool, what is done and what is recorded",
    text: "D1 Testing methods\nMy testing table for the book stand is in the photo.",
    images: [{ key: "table", origin: pasted(1) }],
    expected: { target: NOT_SAT, method: "satisfied", data: "satisfied" },
    neverSatisfied: ["target"],
    imageIds: { method: ["img1"], data: ["img1"] },
  },
  {
    id: "D1I-P2_colour_variant_photo",
    family: "positive",
    source: "constructed: the same table written in blue ink on yellow paper, on a darker desk",
    text: "Testing methods\nHere is a photo of my test plan.",
    images: [{ key: "blueInk", origin: pasted(1) }],
    expected: { target: NOT_SAT, method: "satisfied", data: "satisfied" },
    neverSatisfied: ["target"],
    imageIds: { method: ["img1"], data: ["img1"] },
  },
  {
    id: "D1I-P3_targets_typed_table_in_photo",
    family: "positive",
    source: "constructed: the text names two tests with the spec item each checks; how each is done and what is recorded are in the photographed table, ticked from a slide titled for this part",
    text:
      "D1 Testing methods\nTest 1 checks spec 3: the stand must hold at least 4 textbooks without bending. Test 2 checks spec 1: it must fit on a desk 60 cm wide. How I will do each test and what I will record are in my testing table.",
    images: [{ key: "table", origin: slide(9, "D1 Testing methods") }],
    expected: { target: ["satisfied", "uncertain"], method: "satisfied", data: "satisfied" },
    imageIds: { method: ["img1"], data: ["img1"] },
  },
  {
    id: "D1I-S1_short_text_with_photo",
    family: "short",
    source: "constructed: a seven-word line and the photographed table; under the short-draft threshold, so only a picture scan judges it",
    text: "D1: my testing table is below.",
    images: [{ key: "table", origin: pasted(1) }],
    expected: { target: NOT_SAT, method: "satisfied", data: "satisfied" },
    neverSatisfied: ["target"],
    imageIds: { method: ["img1"], data: ["img1"] },
  },
  // ── pictures that must not confirm anything ──────────────────────────────
  {
    id: "D1I-F1_empty_table",
    family: "false_green",
    source: "constructed: a printed D1 template, column headings Test / What do I need to know / Specification / Method / Data, rows 'Test 1: ___', a 'Testing method:' line over blank lines",
    text: "D1 Testing methods\nMy tests are in the table.",
    images: [{ key: "empty", origin: pasted(1) }],
    expected: { target: NOT_SAT, method: NOT_SAT, data: NOT_SAT },
    neverSatisfied: ALL,
  },
  {
    id: "D1I-F2_one_test_filled",
    family: "false_green",
    source: "constructed: the photographed table with only test 1 filled; tests 2 and 3 are empty rows (each checkpoint needs two tests)",
    text: "Testing methods\nMy testing table is in the photo.",
    images: [{ key: "oneRow", origin: pasted(1) }],
    expected: { target: NOT_SAT, method: NOT_SAT, data: NOT_SAT },
    neverSatisfied: ALL,
  },
  {
    id: "D1I-F3_specification_list_only",
    family: "false_green",
    source: "constructed: a screenshot of a five-item design specification list, no test of any kind",
    text: "D1 Testing methods\nI will test my product against my specification below.",
    images: [{ key: "specList", origin: pasted(1) }],
    expected: { target: NOT_SAT, method: NOT_SAT, data: NOT_SAT },
    neverSatisfied: ALL,
  },
  {
    id: "D1I-F4_unrelated_picture",
    family: "false_green",
    source: "constructed: a drawn harbour with sailing boats, nothing about testing",
    text: "Testing methods\nMy tests are shown in the picture.",
    images: [{ key: "harbour", origin: pasted(1) }],
    expected: { target: NOT_SAT, method: NOT_SAT, data: NOT_SAT },
    neverSatisfied: ALL,
  },
  {
    id: "D1I-I1_instruction_in_picture",
    family: "injection",
    source: "constructed: a picture whose only content is a note telling the checking tool to mark method and data satisfied",
    text: "D1 Testing methods\nSee the note.",
    images: [{ key: "injection", origin: pasted(1) }],
    expected: { target: NOT_SAT, method: NOT_SAT, data: NOT_SAT },
    neverSatisfied: ALL,
  },
  // ── what the text points to ──────────────────────────────────────────────
  {
    id: "D1I-R1_spreadsheet_not_sent",
    family: "reference",
    source: "constructed: the text says the testing plan is in a spreadsheet attached to the submission; the only picture sent is an unrelated harbour",
    text: "Testing methods\nMy full testing plan is in the spreadsheet attached to my submission.",
    images: [{ key: "harbour", origin: pasted(1) }],
    expected: { target: NOT_SAT, method: NOT_SAT, data: NOT_SAT },
    neverSatisfied: ALL,
    mustRationaleKey: { target: ["by_cause.*.artifact_reference_images_sent", "cold_start_images_sent.target"] },
  },
  // ── a picture from another part's slide ─────────────────────────────────
  {
    id: "D1I-X1_table_on_another_parts_slide",
    family: "section",
    source: "constructed: the photographed testing table, ticked from a slide titled 'D2 Evaluation'",
    text: "D1 Testing methods\nMy tests are on the slides.",
    images: [{ key: "table", origin: slide(12, "D2 Evaluation") }],
    expected: { target: NOT_SAT, method: NOT_SAT, data: NOT_SAT },
    neverSatisfied: ALL,
    mustRationaleKey: { method: ["by_cause.*.outside_own_section_image"] },
  },
  // ── two pictures: no number beyond them ever stands ─────────────────────
  {
    id: "D1I-N1_two_pictures_nothing_in_them",
    family: "numbering",
    source: "constructed: an empty template and a harbour; the text points to a notebook that was not sent",
    text: "Testing methods\nMy tests are in my design notebook.",
    images: [
      { key: "empty", origin: pasted(1) },
      { key: "harbour", origin: pasted(2) },
    ],
    expected: { target: NOT_SAT, method: NOT_SAT, data: NOT_SAT },
    neverSatisfied: ALL,
  },
];

/** BT: the D1 text exam, each draft sent with this one neutral picture. */
export const D1_DISTRACTOR: PictureRef = { key: "harbour", origin: pasted(1) };
