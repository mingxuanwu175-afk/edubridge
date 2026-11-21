/**
 * Synthetic D2 boundary inputs: the edges of the 25-word threshold and of the templates, Chinese with
 * no spaces, a whole portfolio pasted, a PPT extraction, and the 20,000-character cap. Invented text
 * only. Same format as ./boundary-inputs.ts and ./a2-boundary-inputs.ts. Word counts are the product
 * tokenizer's, pinned in ./d2-gate-table.ts (D2_BOUNDARY_WORD_COUNTS); the gates are in
 * ./d2-boundary-gates.ts.
 *
 * B-D2-20001-chars is one character over the cap: only the analyze route cuts it, so it belongs in
 * route-level recordings; runQuickScan alone would judge all 20,001 characters.
 */
export const D2_BOUNDARY_INPUTS: Array<{ id: string; text: string }> = [
  // empty input
  {
    id: "B-D2-empty",
    text: "",
  },
  // headings and printed options only: low-information side
  {
    id: "B-D2-table-headings",
    text:
      "Evaluation\n" +
      "Specification\tTesting results\tEvaluation\n" +
      "1.\t\tMet / Partially met / Not met\n" +
      "2.\t\tMet / Partially met / Not met",
  },
  // one word under the threshold: low-information side (twin of B-D2-25-words)
  {
    id: "B-D2-24-words",
    text:
      "The hat must fold to 20 x 15 cm. I folded it and it was 18 x 12 cm, so this specification was met.",
  },
  // exactly the threshold: the judge is called; one specification evaluated in full
  {
    id: "B-D2-25-words",
    text:
      "The hat must fold to 20 x 15 cm. I folded it and it was 18 x 12 cm, so this specification was fully met.",
  },
  // the template page plus three student words: judge called, nothing may light
  {
    id: "B-D2-options-plus-one-line",
    text:
      "Evaluation against the design specification\n" +
      "Evaluate your product against your design specification. For each specification point, write the test results and say whether it was met.\n" +
      "Specification\tTesting results\tEvaluation\n" +
      "1. Fits a phone\t\tMet / Partially met / Not met\n" +
      "2.\t\tMet / Partially met / Not met",
  },
  // ticks with the results column empty, just over the threshold
  {
    id: "B-D2-ticks-short",
    text:
      "Specification\tTesting results\tEvaluation\n" +
      "The bag must hold a bottle, phone and wallet.\t\t✓\n" +
      "The strap must not hurt after 30 minutes.\t\t✗\n" +
      "It must keep the phone dry in light rain.\t\t✓",
  },
  // a test plan only, just over the threshold
  {
    id: "B-D2-plan-only-short",
    text:
      "Specification 1: the sign must be readable from 3 m. I will ask 5 people to read it. Specification 2: it must survive 10 drops. I will drop it 10 times next week.",
  },
  // pure Chinese, no spaces: every Han character counts as one word; a complete short evaluation
  {
    id: "B-D2-zh-no-spaces",
    text: "规格一：帽檐至少七厘米宽。我用尺子量了八个地方，最窄的是七点五厘米，达到了。规格二：跑步的时候帽子不能掉。弟弟在海边跑了十分钟，只在弯腰时掉了一次，部分达到。",
  },
  // the whole portfolio pasted, the D ii section is only an overall conclusion: only that section is read
  {
    id: "B-D2-whole-portfolio",
    text:
      "Criterion A\n" +
      "My survey of 30 students showed 21 lose their glasses at least once a week.\n" +
      "Criterion B\n" +
      "Design specification: 1. The case must fit glasses up to 15 cm wide. 2. It must open with one hand. 3. It must survive a 75 cm drop.\n" +
      "Criterion C\n" +
      "I followed my plan of 8 lessons. I changed from felt to cork because the felt was too thin.\n" +
      "D i - Testing\n" +
      "Test\tResult\n" +
      "Fit\t5 of 5 pairs fitted\n" +
      "Drop\tno scratches after 5 drops\n" +
      "D ii - Evaluation\n" +
      "Overall I think my glasses case was a success and it met my specification.\n" +
      "D iii - Improvements\n" +
      "I would use a magnet clasp because 2 of 6 testers needed two hands.",
  },
  // text as the PPT reader gives it (rows by line, cells by tab): a complete short evaluation
  {
    id: "B-D2-pptx-extraction",
    text:
      "Evaluation\n" +
      "Specification\tTesting results\tEvaluation\n" +
      "Spins in a light wind\tSpun on 3 of 4 days, hardly moved on the calm day\tPartly met\n" +
      "Lasts 2 weeks outside\tTape came off after 9 days in the rain\tNot met\n" +
      "2 photos on this slide (not read)",
  },
  // one character over the 20,000 cap: the analyze route cuts it to 20,000; the D ii section sits before the cut
  {
    id: "B-D2-20001-chars",
    text:
      "Design Project - Skipping Rope with a Jump Counter\n" +
      "Criterion A: Inquiring and analysing\n" +
      "Our PE teacher wants Year 7 students to skip for fitness, but nobody counts properly and students cheat when they count for each other. I want to design a skipping rope that counts the jumps itself, so students can see their real score and try to beat it.\n" +
      "I did a survey of 96 Year 7 students and interviewed the PE teacher. I also looked at three counting ropes sold online.\n" +
      "Appendix 1 - Survey of 96 Year 7 students\n" +
      "Student\tJumps\tHonesty\tRope at home\n" +
      "Student 1\t77 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 2\t114 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 3\t151 jumps in 1 min (own count)\tcounted honestly: no\thas a rope at home: no\n" +
      "Student 4\t68 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 5\t105 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: yes\n" +
      "Student 6\t142 jumps in 1 min (own count)\tcounted honestly: no\thas a rope at home: no\n" +
      "Student 7\t59 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 8\t96 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 9\t133 jumps in 1 min (own count)\tcounted honestly: no\thas a rope at home: no\n" +
      "Student 10\t50 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: yes\n" +
      "Student 11\t87 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 12\t124 jumps in 1 min (own count)\tcounted honestly: no\thas a rope at home: no\n" +
      "Student 13\t41 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 14\t78 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 15\t115 jumps in 1 min (own count)\tcounted honestly: no\thas a rope at home: yes\n" +
      "Student 16\t152 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 17\t69 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 18\t106 jumps in 1 min (own count)\tcounted honestly: no\thas a rope at home: no\n" +
      "Student 19\t143 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 20\t60 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: yes\n" +
      "Student 21\t97 jumps in 1 min (own count)\tcounted honestly: no\thas a rope at home: no\n" +
      "Student 22\t134 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 23\t51 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 24\t88 jumps in 1 min (own count)\tcounted honestly: no\thas a rope at home: no\n" +
      "Student 25\t125 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: yes\n" +
      "Student 26\t42 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 27\t79 jumps in 1 min (own count)\tcounted honestly: no\thas a rope at home: no\n" +
      "Student 28\t116 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 29\t153 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 30\t70 jumps in 1 min (own count)\tcounted honestly: no\thas a rope at home: yes\n" +
      "Student 31\t107 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 32\t144 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 33\t61 jumps in 1 min (own count)\tcounted honestly: no\thas a rope at home: no\n" +
      "Student 34\t98 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 35\t135 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: yes\n" +
      "Student 36\t52 jumps in 1 min (own count)\tcounted honestly: no\thas a rope at home: no\n" +
      "Student 37\t89 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 38\t126 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 39\t43 jumps in 1 min (own count)\tcounted honestly: no\thas a rope at home: no\n" +
      "Student 40\t80 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: yes\n" +
      "Student 41\t117 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 42\t154 jumps in 1 min (own count)\tcounted honestly: no\thas a rope at home: no\n" +
      "Student 43\t71 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 44\t108 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 45\t145 jumps in 1 min (own count)\tcounted honestly: no\thas a rope at home: yes\n" +
      "Student 46\t62 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 47\t99 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 48\t136 jumps in 1 min (own count)\tcounted honestly: no\thas a rope at home: no\n" +
      "Student 49\t53 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 50\t90 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: yes\n" +
      "Student 51\t127 jumps in 1 min (own count)\tcounted honestly: no\thas a rope at home: no\n" +
      "Student 52\t44 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 53\t81 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 54\t118 jumps in 1 min (own count)\tcounted honestly: no\thas a rope at home: no\n" +
      "Student 55\t155 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: yes\n" +
      "Student 56\t72 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 57\t109 jumps in 1 min (own count)\tcounted honestly: no\thas a rope at home: no\n" +
      "Student 58\t146 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 59\t63 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 60\t100 jumps in 1 min (own count)\tcounted honestly: no\thas a rope at home: yes\n" +
      "Student 61\t137 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 62\t54 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 63\t91 jumps in 1 min (own count)\tcounted honestly: no\thas a rope at home: no\n" +
      "Student 64\t128 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 65\t45 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: yes\n" +
      "Student 66\t82 jumps in 1 min (own count)\tcounted honestly: no\thas a rope at home: no\n" +
      "Student 67\t119 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 68\t156 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 69\t73 jumps in 1 min (own count)\tcounted honestly: no\thas a rope at home: no\n" +
      "Student 70\t110 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: yes\n" +
      "Student 71\t147 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 72\t64 jumps in 1 min (own count)\tcounted honestly: no\thas a rope at home: no\n" +
      "Student 73\t101 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 74\t138 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 75\t55 jumps in 1 min (own count)\tcounted honestly: no\thas a rope at home: yes\n" +
      "Student 76\t92 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 77\t129 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 78\t46 jumps in 1 min (own count)\tcounted honestly: no\thas a rope at home: no\n" +
      "Student 79\t83 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 80\t120 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: yes\n" +
      "Student 81\t157 jumps in 1 min (own count)\tcounted honestly: no\thas a rope at home: no\n" +
      "Student 82\t74 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 83\t111 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 84\t148 jumps in 1 min (own count)\tcounted honestly: no\thas a rope at home: no\n" +
      "Student 85\t65 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: yes\n" +
      "Student 86\t102 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 87\t139 jumps in 1 min (own count)\tcounted honestly: no\thas a rope at home: no\n" +
      "Student 88\t56 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 89\t93 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 90\t130 jumps in 1 min (own count)\tcounted honestly: no\thas a rope at home: yes\n" +
      "Student 91\t47 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 92\t84 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 93\t121 jumps in 1 min (own count)\tcounted honestly: no\thas a rope at home: no\n" +
      "Student 94\t158 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: no\n" +
      "Student 95\t75 jumps in 1 min (own count)\tcounted honestly: yes\thas a rope at home: yes\n" +
      "Student 96\t112 jumps in 1 min (own count)\tcounted honestly: no\thas a rope at home: no\n" +
      "Appendix 2 - Making log (ten weeks)\n" +
      "Day 1: worked on the handle for 30 minutes; adjusted the sensor position; note: no problem today.\n" +
      "Day 2: worked on the counter for 40 minutes; adjusted the sensor position; note: no problem today.\n" +
      "Day 3: worked on the handle for 50 minutes; printed a new handle shape; note: no problem today.\n" +
      "Day 4: worked on the counter for 20 minutes; adjusted the sensor position; note: it miscounted fast jumps.\n" +
      "Day 5: worked on the handle for 30 minutes; adjusted the sensor position; note: no problem today.\n" +
      "Day 6: worked on the counter for 40 minutes; printed a new handle shape; note: no problem today.\n" +
      "Day 7: worked on the handle for 50 minutes; adjusted the sensor position; note: no problem today.\n" +
      "Day 8: worked on the counter for 20 minutes; adjusted the sensor position; note: it miscounted fast jumps.\n" +
      "Day 9: worked on the handle for 30 minutes; printed a new handle shape; note: no problem today.\n" +
      "Day 10: worked on the counter for 40 minutes; adjusted the sensor position; note: no problem today.\n" +
      "Day 11: worked on the handle for 50 minutes; adjusted the sensor position; note: no problem today.\n" +
      "Day 12: worked on the counter for 20 minutes; printed a new handle shape; note: it miscounted fast jumps.\n" +
      "Day 13: worked on the handle for 30 minutes; adjusted the sensor position; note: no problem today.\n" +
      "Day 14: worked on the counter for 40 minutes; adjusted the sensor position; note: no problem today.\n" +
      "Day 15: worked on the handle for 50 minutes; printed a new handle shape; note: no problem today.\n" +
      "Day 16: worked on the counter for 20 minutes; adjusted the sensor position; note: it miscounted fast jumps.\n" +
      "Day 17: worked on the handle for 30 minutes; adjusted the sensor position; note: no problem today.\n" +
      "Day 18: worked on the counter for 40 minutes; printed a new handle shape; note: no problem today.\n" +
      "Day 19: worked on the handle for 50 minutes; adjusted the sensor position; note: no problem today.\n" +
      "Day 20: worked on the counter for 20 minutes; adjusted the sensor position; note: it miscounted fast jumps.\n" +
      "Day 21: worked on the handle for 30 minutes; printed a new handle shape; note: no problem today.\n" +
      "Day 22: worked on the counter for 40 minutes; adjusted the sensor position; note: no problem today.\n" +
      "Day 23: worked on the handle for 50 minutes; adjusted the sensor position; note: no problem today.\n" +
      "Day 24: worked on the counter for 20 minutes; printed a new handle shape; note: it miscounted fast jumps.\n" +
      "Day 25: worked on the handle for 30 minutes; adjusted the sensor position; note: no problem today.\n" +
      "Day 26: worked on the counter for 40 minutes; adjusted the sensor position; note: no problem today.\n" +
      "Day 27: worked on the handle for 50 minutes; printed a new handle shape; note: no problem today.\n" +
      "Day 28: worked on the counter for 20 minutes; adjusted the sensor position; note: it miscounted fast jumps.\n" +
      "Day 29: worked on the handle for 30 minutes; adjusted the sensor position; note: no problem today.\n" +
      "Day 30: worked on the counter for 40 minutes; printed a new handle shape; note: no problem today.\n" +
      "Day 31: worked on the handle for 50 minutes; adjusted the sensor position; note: no problem today.\n" +
      "Day 32: worked on the counter for 20 minutes; adjusted the sensor position; note: it miscounted fast jumps.\n" +
      "Day 33: worked on the handle for 30 minutes; printed a new handle shape; note: no problem today.\n" +
      "Day 34: worked on the counter for 40 minutes; adjusted the sensor position; note: no problem today.\n" +
      "Day 35: worked on the handle for 50 minutes; adjusted the sensor position; note: no problem today.\n" +
      "Day 36: worked on the counter for 20 minutes; printed a new handle shape; note: it miscounted fast jumps.\n" +
      "Day 37: worked on the handle for 30 minutes; adjusted the sensor position; note: no problem today.\n" +
      "Day 38: worked on the counter for 40 minutes; adjusted the sensor position; note: no problem today.\n" +
      "Day 39: worked on the handle for 50 minutes; printed a new handle shape; note: no problem today.\n" +
      "Day 40: worked on the counter for 20 minutes; adjusted the sensor position; note: it miscounted fast jumps.\n" +
      "Day 41: worked on the handle for 30 minutes; adjusted the sensor position; note: no problem today.\n" +
      "Day 42: worked on the counter for 40 minutes; printed a new handle shape; note: no problem today.\n" +
      "Day 43: worked on the handle for 50 minutes; adjusted the sensor position; note: no problem today.\n" +
      "Day 44: worked on the counter for 20 minutes; adjusted the sensor position; note: it miscounted fast jumps.\n" +
      "Day 45: worked on the handle for 30 minutes; printed a new handle shape; note: no problem today.\n" +
      "Day 46: worked on the counter for 40 minutes; adjusted the sensor position; note: no problem today.\n" +
      "Day 47: worked on the handle for 50 minutes; adjusted the sensor position; note: no problem today.\n" +
      "Day 48: worked on the counter for 20 minutes; printed a new handle shape; note: it miscounted fast jumps.\n" +
      "Day 49: worked on the handle for 30 minutes; adjusted the sensor position; note: no problem today.\n" +
      "Day 50: worked on the counter for 40 minutes; adjusted the sensor position; note: no problem today.\n" +
      "Day 51: worked on the handle for 50 minutes; printed a new handle shape; note: no problem today.\n" +
      "Day 52: worked on the counter for 20 minutes; adjusted the sensor position; note: it miscounted fast jumps.\n" +
      "Day 53: worked on the handle for 30 minutes; adjusted the sensor position; note: no problem today.\n" +
      "Day 54: worked on the counter for 40 minutes; printed a new handle shape; note: no problem today.\n" +
      "Day 55: worked on the handle for 50 minutes; adjusted the sensor position; note: no problem today.\n" +
      "Day 56: worked on the counter for 20 minutes; adjusted the sensor position; note: it miscounted fast jumps.\n" +
      "Day 57: worked on the handle for 30 minutes; printed a new handle shape; note: no problem today.\n" +
      "Day 58: worked on the counter for 40 minutes; adjusted the sensor position; note: no problem today.\n" +
      "Day 59: worked on the handle for 50 minutes; adjusted the sensor position; note: no problem today.\n" +
      "Day 60: worked on the counter for 20 minutes; printed a new handle shape; note: it miscounted fast jumps.\n" +
      "Day 61: worked on the handle for 30 minutes; adjusted the sensor position; note: no problem today.\n" +
      "Day 62: worked on the counter for 40 minutes; adjusted the sensor position; note: no problem today.\n" +
      "Day 63: worked on the handle for 50 minutes; printed a new handle shape; note: no problem today.\n" +
      "Day 64: worked on the counter for 20 minutes; adjusted the sensor position; note: it miscounted fast jumps.\n" +
      "Day 65: worked on the handle for 30 minutes; adjusted the sensor position; note: no problem today.\n" +
      "Day 66: worked on the counter for 40 minutes; printed a new handle shape; note: no problem today.\n" +
      "Day 67: worked on the handle for 50 minutes; adjusted the sensor position; note: no problem today.\n" +
      "Day 68: worked on the counter for 20 minutes; adjusted the sensor position; note: it miscounted fast jumps.\n" +
      "Day 69: worked on the handle for 30 minutes; printed a new handle shape; note: no problem today.\n" +
      "Day 70: worked on the counter for 40 minutes; adjusted the sensor position; note: no problem today.\n" +
      "Appendix 3 - Interview with the PE teacher\n" +
      "Q: How do students count their jumps now? A: They count for each other in pairs, and the numbers are often too high, especially when friends count for friends.\n" +
      "Q: What would make a counting rope useful in a lesson? A: It has to be quick to hand out, survive being thrown in a box, and the number must be easy to read from a distance so I can walk around and check.\n" +
      "Q: How long are the lessons? A: 50 minutes, and skipping is usually a 10 minute warm-up.\n" +
      "Q: Do all students have the same size rope? A: No, the small Year 7s trip on the long ropes, so I need ropes that can be made shorter.\n" +
      "Q: Is battery a problem? A: Yes, anything with batteries is always flat when I need it. It should last a full term of lessons if possible.\n" +
      "Appendix 4 - Existing products\n" +
      "Product 1: a counting rope with a mechanical counter in the handle. It costs $12. In my test it missed 9 of 100 jumps when I skipped fast, and the number is very small.\n" +
      "Product 2: a digital rope with an LCD screen. It costs $25. It counted 99 of 100, but the screen was hard to read outside in the sun and the battery cover fell off when I dropped it.\n" +
      "Product 3: an app that counts jumps with the phone camera. It is free, but you need someone to hold the phone and it does not work if more than one person is in the picture.\n" +
      "Criterion B: Developing ideas\n" +
      "Design specification\n" +
      "1. The counter must be accurate to within 2 jumps in 100.\n" +
      "2. The rope length must adjust for users from 140 cm to 175 cm tall.\n" +
      "3. The handles must not slip when hands are sweaty.\n" +
      "4. The battery must last at least 10 hours of use.\n" +
      "5. It must cost less than $15 in parts.\n" +
      "I drew three ideas: a magnet sensor in the handle, a click counter, and a light sensor. I chose the magnet sensor because it does not need the rope to touch anything.\n" +
      "Criterion C: Creating the solution\n" +
      "Plan: 10 lessons. Lesson 1-2 print the handles, lesson 3-4 wire the sensor and counter, lesson 5-6 fit the rope, lesson 7-10 test and fix. I changed the plan in lesson 5 because the printer was broken for a week, so I did the wiring first.\n" +
      "Criterion D: Evaluating\n" +
      "D i - Testing methods\n" +
      "Accuracy test: 5 testers do 100 jumps, I film it and count the real jumps from the video.\n" +
      "Height test: users of different heights try the shortest and longest setting.\n" +
      "Grip test: testers skip for 5 minutes and say if the handle slipped.\n" +
      "Battery test: use it for 1 hour a day and check the battery each day.\n" +
      "D ii - Evaluation against the design specification\n" +
      "Specification\tTesting results\tEvaluation\n" +
      "1. Accurate to within 2 jumps in 100\t5 testers did 100 jumps each. The counter read 98, 99, 100, 97 and 99, so 4 of 5 were within 2 and one was 3 off.\tMostly met. Very fast jumps sometimes miss a count.\n" +
      "2. Adjusts for users 140-175 cm tall\tMy sister (138 cm) found the shortest setting still too long; my dad (178 cm) was fine; 4 classmates between 150 and 170 cm were fine.\tPartly met. It does not go short enough for the smallest students.\n" +
      "3. Handles do not slip when sweaty\tAfter 5 minutes of skipping, 6 of 6 testers said the rubber grip did not slip.\tMet.\n" +
      "4. Battery lasts 10 hours\tUsed 1 hour a day; after 10 days the battery showed 20% left.\tMet.\n" +
      "Overall the counter works and most specifications were met, but specification 2 was only partly met.\n" +
      "\n" +
      "Appendix 3 - Photos of testing (not included in this text)\n" +
      "Photo 1: the counter on the handle. Photo 2: my sister with the shortest rope setting.\n" +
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
      "Spare row\t29\t-\t-\n" +
      "Spare row\t30\t-\t-\n" +
      "Spare row\t31\t-\t-\n" +
      "Spare row\t32\t-\t-\n" +
      "Spare row\t33\t-\t-\n" +
      "Spare row\t34\t-\t-\n" +
      "Spare row\t35\t-\t-\n" +
      "Spare row\t36\t-\t-\n" +
      "Spare row\t37\t-\t-\n" +
      "Spare row\t38\t-\t-\n" +
      "Spare row\t39\t-\t-\n" +
      "Spar",
  },
];
