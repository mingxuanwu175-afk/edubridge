/**
 * Synthetic C3 boundary inputs: the edges of the 25-word threshold and of the templates, a bare
 * conclusion and a bare plan just over the threshold, Chinese with no spaces, a whole portfolio with
 * no making record, a PPT extraction, and the 20,000-character cap. Invented text only. Same format
 * as ./c4-boundary-inputs.ts. Word counts are the product tokenizer's, pinned in ./c3-gate-table.ts
 * (C3_BOUNDARY_WORD_COUNTS); the gates are in ./c3-boundary-gates.ts.
 *
 * STATUS: draft (2026-11-26), not approved. TEXT PART ONLY: the picture edges (pictures with text
 * under 25 words must still reach the judge; more than 10 pictures) follow with the picture batch.
 * C3 has zero Layer 1 locks and no lexicons, so there is no rule-layer edge to probe beyond these.
 *
 * B-C3-20001-chars is one character over the cap: only the analyze route cuts it, so it belongs in
 * route-level recordings; runQuickScan alone would judge all 20,001 characters.
 */

const CAP_HEAD =
  "Design Project Portfolio - Classroom Coat Hook Rail\n" +
  "C iii: Final product\n" +
  "My coat hook rail is meant to hold eight school bags and coats on one wall without the rail bending.\n" +
  "I hung eight full school bags on it for a week, about 5 kg each: the rail did not bend and no hook came loose.\n" +
  "C iii: Production log\n" +
  "Step 1 (cut the oak rail) on 3 Sept, step 2 (drill the hook holes) on 5 Sept, step 3 (screw in the eight hooks) on 10 Sept and step 4 (fix it to the wall) on 12 Sept, when it was finished.\n" +
  "\n" +
  "Appendix - spare log rows (not filled in)\n";
const CAP_ROWS = Array.from({ length: 1200 }, (_, i) => `Spare row ${i + 1}\t-\t-`).join("\n");
/** exactly 20,001 characters: the C iii parts sit at the start, before the cut */
const CAP_TEXT = (CAP_HEAD + CAP_ROWS).slice(0, 20001);

export const C3_BOUNDARY_INPUTS: Array<{ id: string; text: string }> = [
  // empty input
  {
    id: "B-C3-empty",
    text: "",
  },
  // poster and log box headings only: low-information side
  {
    id: "B-C3-template-headings",
    text: "Product in Use\nTesting\nFunction\tResult\nProduction log\nStep\tDate",
  },
  // one word under the threshold: low-information side (twin of B-C3-25-words)
  {
    id: "B-C3-24-words",
    text: "My laptop stand is meant to hold my laptop at 20 degrees. I typed on it for a lesson and it did not slide.",
  },
  // exactly the threshold: the judge is called; a function with a check, nothing about the making
  {
    id: "B-C3-25-words",
    text: "My laptop stand is meant to hold my laptop at 20 degrees. I typed on it for a whole lesson and it did not slide.",
  },
  // a bare conclusion about both rows, just over the threshold: nothing may light
  {
    id: "B-C3-it-works-short",
    text: "It works really well and it does everything it is meant to do. I made it by following all the steps in my plan from start to finish.",
  },
  // the plan in future form, just over the threshold: no record of making
  {
    id: "B-C3-plan-future-short",
    text: "Production log\nStep 1: I will cut the pine sides.\nStep 2: I will drill the dowel holes.\nStep 3: I will glue the frame.\nStep 4: I will sand and paint it.",
  },
  // pure Chinese, no spaces: every Han character counts as one word; both rows complete in short form
  {
    id: "B-C3-zh-no-spaces",
    text: "我的雨伞架要能放六把湿伞并把水接进底盘。我放了六把湿伞一整晚，第二天地上是干的，水都在盘里。计划第一步切底板在十月三日，第二步钻孔在十月五日，第三步上漆在十月十二日，当天做完。",
  },
  // a whole portfolio (A, B, C i plan, C iii final product, D): no making record anywhere; the C i plan is in future form
  {
    id: "B-C3-whole-portfolio-no-log",
    text:
      "Design portfolio - Pinhole Camera\n" +
      "Criterion A: My problem is that our photography club has no cameras for beginners. I surveyed 18 club members; 12 said they want to understand how a camera works.\n" +
      "Criterion B: Specification: the camera must take a picture that shows the outline of a building. I chose idea 2, a shoebox camera, because it fits a full sheet of photo paper.\n" +
      "C i: Plan\n" +
      "Step\tLesson\tMaterials\n" +
      "Paint the inside black\t1\tblack paint\n" +
      "Make the pinhole\t2\tfoil, needle\n" +
      "Make the shutter\t3\tcard\n" +
      "C iii: Final product\n" +
      "My camera is meant to take a photo that shows the outline of a building. I left the shutter open for 40 seconds facing the school, and the photo showed the outline of the main building.\n" +
      "D: Evaluation\n" +
      "Specification 1 was met. Next time I would add a small window to check if the paper is loaded.",
  },
  // the PPT reader's shape (rows by line, cells by tab): both rows complete in a short slide text
  {
    id: "B-C3-pptx-reader-shape",
    text:
      "Product in Use\n" +
      "Function\tCheck\tResult\n" +
      "Holds 6 cups upside down to dry\tHung 6 wet cups on it\tAll 6 stayed on and dripped into the tray\n" +
      "Production log\n" +
      "Step\tDate\tDone\n" +
      "1 Cut the dowels\t4 Mar\tdone\n" +
      "2 Drill the base\t6 Mar\tdone\n" +
      "3 Glue and varnish\t11 Mar\tdone, finished",
  },
  // one character over the 20,000 cap: the analyze route cuts it to 20,000; the C iii parts sit before the cut
  {
    id: "B-C3-20001-chars",
    text: CAP_TEXT,
  },
];
