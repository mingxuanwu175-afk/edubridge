/**
 * Synthetic C5 boundary inputs, TEXT PART ONLY: the edges of the 25-word threshold and of the poster
 * templates, Chinese with no spaces, a whole portfolio pasted, a PPT extraction, and the
 * 20,000-character cap. Invented text only; no picture is sent with any of them. Same format as
 * ./c4-boundary-inputs.ts. Word counts are the product tokenizer's, pinned in ./c5-gate-table.ts
 * (C5_BOUNDARY_WORD_COUNTS); the gates are in ./c5-boundary-gates.ts.
 *
 * STATUS: draft (2026-11-26), not approved, nothing fired. Picture boundary inputs (pictures and no
 * text at all, where the judge must be called; one picture over the cap of 10) follow with the picture
 * batch: they cannot be written as text.
 *
 * B-C5-20001-chars is one character over the cap: only the analyze route cuts it, so it belongs in
 * route-level recordings; runQuickScan alone would judge all 20,001 characters.
 */

/** 20,001 characters exactly: a portfolio whose presenting part sits before the cut, then filler. */
const OVER_CAP_HEAD =
  "Design Project Portfolio - The Hanging Herb Planter\n" +
  "C v: Photos of the solution\n" +
  "Photo 1: the whole planter hanging on the balcony rail, all three pots and the rope in the picture.\n" +
  "Photo 2: the planter from below.\n" +
  "Photo 3: close-up of the knot under the middle pot.\n" +
  "Photo 4: close-up of the drainage hole.\n" +
  "D: Evaluation and build notes\n";
const OVER_CAP_FILLER =
  "Watering note: I watered the basil, the mint and the parsley in the morning and checked that no water dripped onto the balcony below. ";
export const C5_OVER_CAP_TEXT = (OVER_CAP_HEAD + OVER_CAP_FILLER.repeat(Math.ceil(20001 / OVER_CAP_FILLER.length))).slice(0, 20001);

export const C5_BOUNDARY_INPUTS: Array<{ id: string; text: string }> = [
  // empty input
  { id: "B-C5-empty", text: "" },
  // view captions of a template only: low-information side
  {
    id: "B-C5-view-captions",
    text: "Front view\nSide view\nTop view\nDetail",
  },
  // one word under the threshold: low-information side (twin of B-C5-25-words)
  {
    id: "B-C5-24-words",
    text:
      "Photo 1 is my whole bird box from the front. Photo 2 is from the side. Photo 3 is the hinged roof close up.",
  },
  // exactly the threshold: the judge is called; captions only, no picture
  {
    id: "B-C5-25-words",
    text:
      "Photo 1 is my whole bird box from the front. Photo 2 is from the side. Photo 3 is the hinged roof close up today.",
  },
  // a template plus one student line that names a view: nothing may light
  {
    id: "B-C5-template-plus-one-line",
    text:
      "Final product poster\n" +
      "Front view\n[Insert photo]\n" +
      "Side view\n[Insert photo]\n" +
      "Close-up 1\n[Insert photo]\n" +
      "Close-up 2\n[Insert photo]\n" +
      "My front photo shows the whole bird box on the fence.",
  },
  // pure Chinese, no spaces: every Han character counts as one word; captions only
  {
    id: "B-C5-zh-no-spaces",
    text: "成品照片第一张是从正面拍的整个鸟窝第二张是从侧面拍的第三张是屋顶合页的特写第四张是挂钩的特写",
  },
  // a whole portfolio: only the presenting part is read, and it has captions only
  {
    id: "B-C5-whole-portfolio-own-section",
    text:
      "Design portfolio - Bird Box\n" +
      "Criterion A: Blue tits visit our garden but there is nowhere for them to nest. I read the bird society's advice on hole sizes.\n" +
      "Criterion B: The box must have a 25 mm entrance hole and a roof that opens for cleaning. I chose idea 3, a cedar box with a hinged roof.\n" +
      "C ii: Making photos\n" +
      "Photo: cutting the cedar sides. Photo: drilling the 25 mm hole.\n" +
      "C v: Final product photos\n" +
      "Photo 1: the whole box on the fence. Photo 2: the roof open. Photo 3: the hinge close up.\n" +
      "D: Evaluation\n" +
      "Photo: a blue tit looking into the hole in week 2.",
  },
  // the PPT reader's shape (rows by line, cells by tab), pictures not sent
  {
    id: "B-C5-pptx-reader-shape",
    text:
      "Final product photos\n" +
      "Front\tSide\tBack\n" +
      "Whole bird box on the fence\tSide with the perch\tBack with the hanging bracket\n" +
      "Close-ups\n" +
      "Hinged roof\tEntrance hole edge",
  },
  // one character over the 20,000 cap: the analyze route cuts it to 20,000; the presenting part sits before the cut
  { id: "B-C5-20001-chars", text: C5_OVER_CAP_TEXT },
];
