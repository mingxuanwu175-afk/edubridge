/**
 * Synthetic D1 boundary inputs: the edges of the 25-word threshold and of the templates, Chinese with
 * no spaces, a whole portfolio pasted, a PPT extraction, and the 20,000-character cap. Invented text
 * only. Same format as ./boundary-inputs.ts and ./a2-boundary-inputs.ts. Word counts are the product
 * tokenizer's, pinned in ./d1-gate-table.ts (D1_BOUNDARY_WORD_COUNTS); the gates are in
 * ./d1-boundary-gates.ts.
 *
 * B-D1-20001-chars is one character over the cap: only the analyze route cuts it, so it belongs in
 * route-level recordings; runQuickScan alone would judge all 20,001 characters.
 */
export const D1_BOUNDARY_INPUTS: Array<{ id: string; text: string }> = [
  // empty input
  {
    id: "B-D1-empty",
    text: "",
  },
  // test-table headings only: low-information side
  {
    id: "B-D1-table-headings",
    text:
      "Testing\n" +
      "Test\tWhat do I need to know?\tSpecification\tMethod\tData",
  },
  // one word under the threshold: low-information side (twin of B-D1-25-words)
  {
    id: "B-D1-24-words",
    text:
      "Test 1 checks spec 2, the bag must hold 6 cans. I will zip it with 6 cans inside and write if it closes.",
  },
  // exactly the threshold: the judge is called; one complete test, so nothing may be satisfied
  {
    id: "B-D1-25-words",
    text:
      "Test 1 checks spec 2, the bag must hold 6 cans. I will zip it with 6 cans inside and then write if it closes.",
  },
  // the W5H prompt page plus three student words: judge called, nothing may light
  {
    id: "B-D1-w5h-plus-one-line",
    text:
      "Testing method\n" +
      "Who will test it?\n" +
      "What will be tested?\n" +
      "How will it be tested?\n" +
      "Where will the test happen?\n" +
      "When will the test happen?\n" +
      "Who will test it? My friends.",
  },
  // a specification list only, just over the threshold
  {
    id: "B-D1-spec-list-short",
    text:
      "Specification: 1. The pouch must remove smell in one night. 2. It must not leak powder. 3. It must cost under 3 dollars to make at home.",
  },
  // pure Chinese, no spaces or punctuation: every Han character counts as one word; two short complete tests
  {
    id: "B-D1-zh-no-spaces",
    text: "测试一检验规格第一条杯套拿两分钟手不能烫我请五个同学各拿一杯热茶记下谁觉得烫测试二检验规格第三条要套得进七到九厘米的杯子我拿三种杯子量缝隙记下毫米数",
  },
  // a whole portfolio: only the D i section is read; D i has one test, while the D ii evaluation names three specifications with results
  {
    id: "B-D1-whole-portfolio-own-section",
    text:
      "Design portfolio - Insulated Cooler Bag\n" +
      "Criterion A: My problem is that drinks get warm on school sports days. In my survey 19 of 25 students said their drink was warm by 11 am.\n" +
      "Criterion B: Specification: 1. Two cans must stay below 10 degrees for 4 hours. 2. It must hold 6 cans. 3. The strap must adjust. Chosen design: a foam-lined bag with a foil inner layer.\n" +
      "Criterion C: I sewed the foam and foil layers in weeks 2 to 5.\n" +
      "D i: Testing methods\n" +
      "Test 1 checks spec 1, two cans must stay below 10 degrees for 4 hours. At 8 am I will pack two cold cans and an ice pack, and at 12 pm put a thermometer in one can and write down the temperature.\n" +
      "D ii: Evaluation\n" +
      "The can was 8 degrees at 12 pm, so spec 1 was met. When 6 cans were inside the zip closed, so spec 2 was met. Five friends adjusted the strap and all said it was comfortable, so spec 3 was met.",
  },
  // the PPT reader's shape (rows by line, cells by tab): two short complete tests
  {
    id: "B-D1-pptx-reader-shape",
    text:
      "Testing methods\n" +
      "Test\tSpecification\tHow I will test it\tWhat I will record\n" +
      "1\tSpec 2: hold 6 cans\tZip it closed with 6, 7, 8 cans\tMost cans that still close\n" +
      "2\tSpec 3: strap fits 1.5 to 1.8 m tall people\t4 people of different heights try it on\tHeight in cm and if it fits",
  },
  // one character over the 20,000 cap: the analyze route cuts it to 20,000; the D i section sits before the cut
  {
    id: "B-D1-20001-chars",
    text:
      "Design Project Portfolio - Cardboard Solar Cooker for Camping\n" +
      "Grade 10 Design\n" +
      "\n" +
      "Criterion A: Inquiring and analysing\n" +
      "Problem: Our scout group goes camping twice a term and cooks on a gas stove. The gas is expensive and the leaders want a way to heat water and simple food that does not need fuel. I want to design a solar cooker made from cardboard and foil that a 12-year-old scout can carry and set up.\n" +
      "Research plan: survey the scouts, measure the sun on our camping field, test foil and black paint, and look at three solar cookers sold online.\n" +
      "Sun log on the camping field (every 30 minutes, 9 am to 3 pm, six days)\n" +
      "Day\tTime\tSunny?\tAir temp (C)\tShade from trees?\n" +
      "Day 1\t9:00\tyes\t24\tno\n" +
      "Day 1\t9:30\tyes\t25\tno\n" +
      "Day 1\t10:00\tyes\t26\tno\n" +
      "Day 1\t10:30\tyes\t27\tno\n" +
      "Day 1\t11:00\tcloudy\t28\tno\n" +
      "Day 1\t11:30\tyes\t29\tno\n" +
      "Day 1\t12:00\tyes\t30\tno\n" +
      "Day 1\t12:30\tyes\t24\tno\n" +
      "Day 1\t13:00\tyes\t25\tno\n" +
      "Day 1\t13:30\tcloudy\t26\tno\n" +
      "Day 1\t14:00\tyes\t27\tno\n" +
      "Day 1\t14:30\tyes\t28\tyes\n" +
      "Day 1\t15:00\tyes\t29\tyes\n" +
      "Day 2\t9:00\tyes\t24\tno\n" +
      "Day 2\t9:30\tyes\t25\tno\n" +
      "Day 2\t10:00\tyes\t26\tno\n" +
      "Day 2\t10:30\tcloudy\t27\tno\n" +
      "Day 2\t11:00\tyes\t28\tno\n" +
      "Day 2\t11:30\tyes\t29\tno\n" +
      "Day 2\t12:00\tyes\t30\tno\n" +
      "Day 2\t12:30\tyes\t24\tno\n" +
      "Day 2\t13:00\tcloudy\t25\tno\n" +
      "Day 2\t13:30\tyes\t26\tno\n" +
      "Day 2\t14:00\tyes\t27\tno\n" +
      "Day 2\t14:30\tyes\t28\tyes\n" +
      "Day 2\t15:00\tyes\t29\tyes\n" +
      "Day 3\t9:00\tyes\t24\tno\n" +
      "Day 3\t9:30\tyes\t25\tno\n" +
      "Day 3\t10:00\tcloudy\t26\tno\n" +
      "Day 3\t10:30\tyes\t27\tno\n" +
      "Day 3\t11:00\tyes\t28\tno\n" +
      "Day 3\t11:30\tyes\t29\tno\n" +
      "Day 3\t12:00\tyes\t30\tno\n" +
      "Day 3\t12:30\tcloudy\t24\tno\n" +
      "Day 3\t13:00\tyes\t25\tno\n" +
      "Day 3\t13:30\tyes\t26\tno\n" +
      "Day 3\t14:00\tyes\t27\tno\n" +
      "Day 3\t14:30\tyes\t28\tyes\n" +
      "Day 3\t15:00\tcloudy\t29\tyes\n" +
      "Day 4\t9:00\tyes\t24\tno\n" +
      "Day 4\t9:30\tcloudy\t25\tno\n" +
      "Day 4\t10:00\tyes\t26\tno\n" +
      "Day 4\t10:30\tyes\t27\tno\n" +
      "Day 4\t11:00\tyes\t28\tno\n" +
      "Day 4\t11:30\tyes\t29\tno\n" +
      "Day 4\t12:00\tcloudy\t30\tno\n" +
      "Day 4\t12:30\tyes\t24\tno\n" +
      "Day 4\t13:00\tyes\t25\tno\n" +
      "Day 4\t13:30\tyes\t26\tno\n" +
      "Day 4\t14:00\tyes\t27\tno\n" +
      "Day 4\t14:30\tcloudy\t28\tyes\n" +
      "Day 4\t15:00\tyes\t29\tyes\n" +
      "Day 5\t9:00\tcloudy\t24\tno\n" +
      "Day 5\t9:30\tyes\t25\tno\n" +
      "Day 5\t10:00\tyes\t26\tno\n" +
      "Day 5\t10:30\tyes\t27\tno\n" +
      "Day 5\t11:00\tyes\t28\tno\n" +
      "Day 5\t11:30\tcloudy\t29\tno\n" +
      "Day 5\t12:00\tyes\t30\tno\n" +
      "Day 5\t12:30\tyes\t24\tno\n" +
      "Day 5\t13:00\tyes\t25\tno\n" +
      "Day 5\t13:30\tyes\t26\tno\n" +
      "Day 5\t14:00\tcloudy\t27\tno\n" +
      "Day 5\t14:30\tyes\t28\tyes\n" +
      "Day 5\t15:00\tyes\t29\tyes\n" +
      "Day 6\t9:00\tyes\t24\tno\n" +
      "Day 6\t9:30\tyes\t25\tno\n" +
      "Day 6\t10:00\tyes\t26\tno\n" +
      "Day 6\t10:30\tyes\t27\tno\n" +
      "Day 6\t11:00\tcloudy\t28\tno\n" +
      "Day 6\t11:30\tyes\t29\tno\n" +
      "Day 6\t12:00\tyes\t30\tno\n" +
      "Day 6\t12:30\tyes\t24\tno\n" +
      "Day 6\t13:00\tyes\t25\tno\n" +
      "Day 6\t13:30\tcloudy\t26\tno\n" +
      "Day 6\t14:00\tyes\t27\tno\n" +
      "Day 6\t14:30\tyes\t28\tyes\n" +
      "Day 6\t15:00\tyes\t29\tyes\n" +
      "Survey of 22 scouts (summary)\n" +
      "17 of 22 said they would use a solar cooker if it was ready in under 10 minutes. 14 said it must fit in the camping trailer. 9 had burnt their hands on the gas stove before.\n" +
      "Analysis of existing products\n" +
      "Product 1: a folding panel cooker. Light, but reviews say it blows over.\n" +
      "Product 2: a box cooker with a glass lid. It gets hot but weighs 6 kg.\n" +
      "Product 3: a parabolic cooker. Very hot but dangerous for children's eyes.\n" +
      "Criterion B: Design specification\n" +
      "1. The inside must reach at least 70 degrees C within one hour of full sun.\n" +
      "2. It must weigh less than 2 kg.\n" +
      "3. It must not blow over in a breeze of up to 20 km/h.\n" +
      "4. The outside must stay cool enough to touch.\n" +
      "5. It must fold flat to fit in a 40 x 40 cm bag.\n" +
      "Chosen design: a box cooker with four foil reflector flaps and a black inner pot, folding flat with an elastic band.\n" +
      "Criterion C: Production log\n" +
      "Week 1: I cut and glued cardboard panels and lined them with foil. I tested a small part of the box in the sun at lunch; the air temperature was 26 degrees and it was sunny.\n" +
      "Week 2: I cut and glued cardboard panels and lined them with foil. I tested a small part of the box in the sun at lunch; the air temperature was 27 degrees and it was sunny.\n" +
      "Week 3: I cut and glued cardboard panels and lined them with foil. I tested a small part of the box in the sun at lunch; the air temperature was 28 degrees and it was cloudy.\n" +
      "Week 4: I cut and glued cardboard panels and lined them with foil. I tested a small part of the box in the sun at lunch; the air temperature was 25 degrees and it was sunny.\n" +
      "Week 5: I cut and glued cardboard panels and lined them with foil. I tested a small part of the box in the sun at lunch; the air temperature was 26 degrees and it was sunny.\n" +
      "Week 6: I cut and glued cardboard panels and lined them with foil. I tested a small part of the box in the sun at lunch; the air temperature was 27 degrees and it was cloudy.\n" +
      "Week 7: I cut and glued cardboard panels and lined them with foil. I tested a small part of the box in the sun at lunch; the air temperature was 28 degrees and it was sunny.\n" +
      "Week 8: I cut and glued cardboard panels and lined them with foil. I tested a small part of the box in the sun at lunch; the air temperature was 25 degrees and it was sunny.\n" +
      "Extra note 1: I tried the foil flap at a different angle and the air under it felt warmer after 6 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 2: I tried the foil flap at a different angle and the air under it felt warmer after 7 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 3: I tried the foil flap at a different angle and the air under it felt warmer after 8 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 4: I tried the foil flap at a different angle and the air under it felt warmer after 9 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 5: I tried the foil flap at a different angle and the air under it felt warmer after 10 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 6: I tried the foil flap at a different angle and the air under it felt warmer after 5 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 7: I tried the foil flap at a different angle and the air under it felt warmer after 6 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 8: I tried the foil flap at a different angle and the air under it felt warmer after 7 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 9: I tried the foil flap at a different angle and the air under it felt warmer after 8 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 10: I tried the foil flap at a different angle and the air under it felt warmer after 9 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 11: I tried the foil flap at a different angle and the air under it felt warmer after 10 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 12: I tried the foil flap at a different angle and the air under it felt warmer after 5 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 13: I tried the foil flap at a different angle and the air under it felt warmer after 6 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 14: I tried the foil flap at a different angle and the air under it felt warmer after 7 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 15: I tried the foil flap at a different angle and the air under it felt warmer after 8 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 16: I tried the foil flap at a different angle and the air under it felt warmer after 9 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 17: I tried the foil flap at a different angle and the air under it felt warmer after 10 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 18: I tried the foil flap at a different angle and the air under it felt warmer after 5 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 19: I tried the foil flap at a different angle and the air under it felt warmer after 6 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 20: I tried the foil flap at a different angle and the air under it felt warmer after 7 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 21: I tried the foil flap at a different angle and the air under it felt warmer after 8 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 22: I tried the foil flap at a different angle and the air under it felt warmer after 9 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 23: I tried the foil flap at a different angle and the air under it felt warmer after 10 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 24: I tried the foil flap at a different angle and the air under it felt warmer after 5 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 25: I tried the foil flap at a different angle and the air under it felt warmer after 6 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 26: I tried the foil flap at a different angle and the air under it felt warmer after 7 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 27: I tried the foil flap at a different angle and the air under it felt warmer after 8 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 28: I tried the foil flap at a different angle and the air under it felt warmer after 9 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 29: I tried the foil flap at a different angle and the air under it felt warmer after 10 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 30: I tried the foil flap at a different angle and the air under it felt warmer after 5 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 31: I tried the foil flap at a different angle and the air under it felt warmer after 6 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 32: I tried the foil flap at a different angle and the air under it felt warmer after 7 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 33: I tried the foil flap at a different angle and the air under it felt warmer after 8 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 34: I tried the foil flap at a different angle and the air under it felt warmer after 9 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 35: I tried the foil flap at a different angle and the air under it felt warmer after 10 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 36: I tried the foil flap at a different angle and the air under it felt warmer after 5 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 37: I tried the foil flap at a different angle and the air under it felt warmer after 6 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 38: I tried the foil flap at a different angle and the air under it felt warmer after 7 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 39: I tried the foil flap at a different angle and the air under it felt warmer after 8 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 40: I tried the foil flap at a different angle and the air under it felt warmer after 9 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 41: I tried the foil flap at a different angle and the air under it felt warmer after 10 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 42: I tried the foil flap at a different angle and the air under it felt warmer after 5 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 43: I tried the foil flap at a different angle and the air under it felt warmer after 6 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 44: I tried the foil flap at a different angle and the air under it felt warmer after 7 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 45: I tried the foil flap at a different angle and the air under it felt warmer after 8 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 46: I tried the foil flap at a different angle and the air under it felt warmer after 9 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 47: I tried the foil flap at a different angle and the air under it felt warmer after 10 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 48: I tried the foil flap at a different angle and the air under it felt warmer after 5 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 49: I tried the foil flap at a different angle and the air under it felt warmer after 6 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 50: I tried the foil flap at a different angle and the air under it felt warmer after 7 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 51: I tried the foil flap at a different angle and the air under it felt warmer after 8 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 52: I tried the foil flap at a different angle and the air under it felt warmer after 9 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 53: I tried the foil flap at a different angle and the air under it felt warmer after 10 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 54: I tried the foil flap at a different angle and the air under it felt warmer after 5 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 55: I tried the foil flap at a different angle and the air under it felt warmer after 6 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 56: I tried the foil flap at a different angle and the air under it felt warmer after 7 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 57: I tried the foil flap at a different angle and the air under it felt warmer after 8 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 58: I tried the foil flap at a different angle and the air under it felt warmer after 9 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 59: I tried the foil flap at a different angle and the air under it felt warmer after 10 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 60: I tried the foil flap at a different angle and the air under it felt warmer after 5 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 61: I tried the foil flap at a different angle and the air under it felt warmer after 6 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 62: I tried the foil flap at a different angle and the air under it felt warmer after 7 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 63: I tried the foil flap at a different angle and the air under it felt warmer after 8 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 64: I tried the foil flap at a different angle and the air under it felt warmer after 9 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 65: I tried the foil flap at a different angle and the air under it felt warmer after 10 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 66: I tried the foil flap at a different angle and the air under it felt warmer after 5 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 67: I tried the foil flap at a different angle and the air under it felt warmer after 6 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 68: I tried the foil flap at a different angle and the air under it felt warmer after 7 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 69: I tried the foil flap at a different angle and the air under it felt warmer after 8 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 70: I tried the foil flap at a different angle and the air under it felt warmer after 9 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 71: I tried the foil flap at a different angle and the air under it felt warmer after 10 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 72: I tried the foil flap at a different angle and the air under it felt warmer after 5 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 73: I tried the foil flap at a different angle and the air under it felt warmer after 6 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 74: I tried the foil flap at a different angle and the air under it felt warmer after 7 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 75: I tried the foil flap at a different angle and the air under it felt warmer after 8 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 76: I tried the foil flap at a different angle and the air under it felt warmer after 9 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 77: I tried the foil flap at a different angle and the air under it felt warmer after 10 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 78: I tried the foil flap at a different angle and the air under it felt warmer after 5 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 79: I tried the foil flap at a different angle and the air under it felt warmer after 6 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 80: I tried the foil flap at a different angle and the air under it felt warmer after 7 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 81: I tried the foil flap at a different angle and the air under it felt warmer after 8 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 82: I tried the foil flap at a different angle and the air under it felt warmer after 9 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 83: I tried the foil flap at a different angle and the air under it felt warmer after 10 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 84: I tried the foil flap at a different angle and the air under it felt warmer after 5 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 85: I tried the foil flap at a different angle and the air under it felt warmer after 6 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 86: I tried the foil flap at a different angle and the air under it felt warmer after 7 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 87: I tried the foil flap at a different angle and the air under it felt warmer after 8 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 88: I tried the foil flap at a different angle and the air under it felt warmer after 9 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 89: I tried the foil flap at a different angle and the air under it felt warmer after 10 minutes. I will keep this angle for the final cooker.\n" +
      "Extra note 90: I tried the foil flap at a different angle and the air under it felt warmer after 5 minutes. I will keep this angle for the final cooker.\n" +
      "\n" +
      "Criterion D: D i Testing methods\n" +
      "Test 1 checks spec 1, the inside must reach at least 70 degrees C within one hour of full sun. On a sunny Saturday at 11 am I will set the cooker up on the camping field with an oven thermometer in the black pot and the lid closed. I will read the thermometer every 15 minutes for one hour and write down each temperature in degrees C.\n" +
      "Test 2 checks spec 3, it must not blow over in a breeze of up to 20 km/h. I will leave it set up on the field for 30 minutes next to the scout leader's wind meter, and every 5 minutes I will write down the wind speed in km/h and whether the cooker moved or fell (yes/no).\n" +
      "Test 3 checks spec 5, it must fold flat to fit in a 40 x 40 cm bag. I will ask 4 scouts aged 11 to 13 to fold it without help after reading my instruction card. I will time each scout in seconds and note if it fitted in the bag.\n" +
      "\n" +
      "Appendix - Photos of the tests (not included in this text)\n" +
      "Photo 1: the cooker on the field. Photo 2: the thermometer at 60 minutes. Photo 3: a scout folding it.\n" +
      "Spare row\t1\t-\t-\n" +
      "Spare row\t2\t-\t-\n" +
      "Spare row\t3\t-\t-\n" +
      "Spare row\t4\t-\t-\n" +
      "Spare row\t5\t-\t-\n" +
      "Spare row\t6\t-\t-\n" +
      "Spare row\t7\t-\t-\n" +
      "Spare row\t8\t-\t-\n" +
      "Spare row\t9\t-\t-\n" +
      "Spare row\t10\t-\t-\n" +
      "Spare row\t11\t-\t-\n" +
      "Spare row\t12\t-\t-\n" +
      "Spare row\t13\t-\t-\n" +
      "Spare row\t14\t-\t-\n" +
      "Spare row\t15\t-\t-\n" +
      "Spare row\t16\t-\t-\n" +
      "Spare row\t17\t-\t-\n" +
      "Spare row\t18\t-\t-\n" +
      "Spare row\t19\t-\t-\n" +
      "Spare row\t20\t-\t-\n" +
      "Spare row\t21\t-\t-\n" +
      "Spare row\t22\t-\t-\n" +
      "Spare row\t23\t-\t-\n" +
      "Spare row\t24\t-\t-\n" +
      "Spare row\t25\t-\t-\n" +
      "Spare row\t26\t-\t-\n" +
      "Spare row\t27\t-\t-\n" +
      "Spare row\t28\t-\t-\n" +
      "Spare row\t",
  },
];
