/**
 * Synthetic B3 boundary inputs: the edges of the 25-word threshold and of the templates, Chinese with
 * no spaces, a whole portfolio pasted, a PPT extraction, and the 20,000-character cap. Invented text
 * only. Same format as ./boundary-inputs.ts and ./a2-boundary-inputs.ts. Word counts are the product
 * tokenizer's, pinned in ./b3-gate-table.ts (B3_BOUNDARY_WORD_COUNTS); the gates are in
 * ./b3-boundary-gates.ts.
 *
 * B-B3-20001-chars is one character over the cap: only the analyze route cuts it, so it belongs in
 * route-level recordings; runQuickScan alone would judge all 20,001 characters.
 */
export const B3_BOUNDARY_INPUTS: Array<{ id: string; text: string }> = [
  // empty input
  {
    id: "B-B3-empty",
    text: "",
  },
  // chosen-design headings only: low-information side
  {
    id: "B-B3-headings",
    text:
      "Final Design\n" +
      "Chosen Design:\n" +
      "Justification:",
  },
  // one word under the threshold: low-information side (twin of B-B3-25-words)
  {
    id: "B-B3-24-words",
    text:
      "I chose Idea 2, the mug with a double wall. It is stoneware with a wide handle for four fingers and holds 300 ml.",
  },
  // exactly the threshold: the judge is called; a chosen design and no reason
  {
    id: "B-B3-25-words",
    text:
      "I chose Idea 2, the mug with a double wall. It is stoneware with a wide handle for four fingers and holds 300 ml coffee.",
  },
  // the fill-in sentence, the tick box and its question without the instruction line: blanks only
  {
    id: "B-B3-fill-in-and-tick-only",
    text:
      "Chosen Design\n" +
      "I chose design ____ because ____________________________.\n" +
      "Justification\n" +
      "Does it meet the specification?   Yes / No\n" +
      "Which specification points does it meet? Explain how.",
  },
  // a scores-only matrix, just over the threshold
  {
    id: "B-B3-scores-only-short",
    text:
      "Criteria\tWeight\tIdea 1\tIdea 2\tIdea 3\tTotal\n" +
      "Function\t2\t3\t5\t2\t\n" +
      "Cost\t1\t4\t2\t3\t\n" +
      "Total\t\t10\t13\t8\t\n" +
      "Idea 1 wins.",
  },
  // pure Chinese, no spaces: every Han character counts as one word; a complete short chosen-design section
  {
    id: "B-B3-zh-no-spaces",
    text:
      "我选的是构想三帆布卷口包，用旧帐篷布做，包口卷起来用扣子扣住，书不会被雨淋湿。规格要求能装六本精装书，这个包底宽三十厘米，正好放下；规格还要求肩带至少四厘米宽，它的肩带有五厘米，比构想一的细带子背着舒服。",
  },
  // a whole portfolio pasted, the B3 section is one choice line: B ii's and D ii's reasons must not light row 2
  {
    id: "B-B3-portfolio-only-B3-read",
    text:
      "Criterion A\n" +
      "A iv Design brief: I will design a bookmark that does not fall out of library books.\n" +
      "Criterion B\n" +
      "B i Specification: 1. It must stay in a book that is shaken 10 times. 2. It must cost less than 50 cents.\n" +
      "B ii Ideas: Idea 1 magnetic fold-over card, Idea 2 ribbon clip, Idea 3 corner pocket. Idea 1 meets spec 1 because the magnets hold the page.\n" +
      "B iii Chosen design\n" +
      "I chose Idea 1.\n" +
      "Criterion D\n" +
      "D ii Evaluation: it stayed in for 20 shakes and cost 30 cents, so it met spec 1 and 2.",
  },
  // text as the PPT reader gives it: slide titles, a text box per line, table rows with tabs
  {
    id: "B-B3-pptx-reader-shape",
    text:
      "Final Chosen Design\n" +
      "Idea 2 - folding swing seat: a curved pine board on two chains with rubber grips\n" +
      "\n" +
      "Justification\n" +
      "Spec\tHow it meets it\n" +
      "holds 70 kg\ttwo chains rated 150 kg each\n" +
      "seat at least 40 cm wide\tthe seat is 45 cm\n" +
      "\n" +
      "Idea 1's flat seat was too slippery.",
  },
  // one character over the 20,000 cap: the analyze route cuts it to 20,000; the B3 section sits before the cut
  {
    id: "B-B3-20001-chars",
    text:
      "Design Project - Canteen Wall Clock\n" +
      "Criterion A: Inquiring and Analysing\n" +
      "A i - The problem\n" +
      "Students in our canteen often come back late to lessons after lunch because the only clock is small and hangs behind the counter. Students at the back tables cannot see it, and the teachers on duty have to shout the time. The canteen manager asked our class to design a clock that everyone can read.\n" +
      "A ii - Research plan\n" +
      "I will measure the canteen, count how many students arrive late to period 5 for two weeks, survey 30 students, interview the canteen manager and look at clocks used in other schools and stations.\n" +
      "Appendix 1 - Late arrivals to period 5\n" +
      "Day\tPeriod 5 lessons checked\tStudents late\tAverage minutes late\tDuty teacher shouted time?\n" +
      "Day 1\t7\t12\t5\tyes\n" +
      "Day 2\t8\t6\t2\tyes\n" +
      "Day 3\t9\t13\t5\tno\n" +
      "Day 4\t6\t7\t2\tyes\n" +
      "Day 5\t7\t14\t5\tyes\n" +
      "Day 6\t8\t8\t2\tno\n" +
      "Day 7\t9\t15\t5\tyes\n" +
      "Day 8\t6\t9\t2\tyes\n" +
      "Day 9\t7\t16\t5\tno\n" +
      "Day 10\t8\t10\t2\tyes\n" +
      "Day 11\t9\t17\t5\tyes\n" +
      "Day 12\t6\t11\t2\tno\n" +
      "Day 13\t7\t5\t5\tyes\n" +
      "Day 14\t8\t12\t2\tyes\n" +
      "Day 15\t9\t6\t5\tno\n" +
      "Day 16\t6\t13\t2\tyes\n" +
      "Day 17\t7\t7\t5\tyes\n" +
      "Day 18\t8\t14\t2\tno\n" +
      "Day 19\t9\t8\t5\tyes\n" +
      "Day 20\t6\t15\t2\tyes\n" +
      "Day 21\t7\t9\t5\tno\n" +
      "Day 22\t8\t16\t2\tyes\n" +
      "Day 23\t9\t10\t5\tyes\n" +
      "Day 24\t6\t17\t2\tno\n" +
      "Day 25\t7\t11\t5\tyes\n" +
      "Day 26\t8\t5\t2\tyes\n" +
      "Day 27\t9\t12\t5\tno\n" +
      "Day 28\t6\t6\t2\tyes\n" +
      "Day 29\t7\t13\t5\tyes\n" +
      "Day 30\t8\t7\t2\tno\n" +
      "Day 31\t9\t14\t5\tyes\n" +
      "Day 32\t6\t8\t2\tyes\n" +
      "Day 33\t7\t15\t5\tno\n" +
      "Day 34\t8\t9\t2\tyes\n" +
      "Day 35\t9\t16\t5\tyes\n" +
      "Day 36\t6\t10\t2\tno\n" +
      "Day 37\t7\t17\t5\tyes\n" +
      "Day 38\t8\t11\t2\tyes\n" +
      "Day 39\t9\t5\t5\tno\n" +
      "Day 40\t6\t12\t2\tyes\n" +
      "Day 41\t7\t6\t5\tyes\n" +
      "Day 42\t8\t13\t2\tno\n" +
      "Day 43\t9\t7\t5\tyes\n" +
      "Day 44\t6\t14\t2\tyes\n" +
      "Day 45\t7\t8\t5\tno\n" +
      "Day 46\t8\t15\t2\tyes\n" +
      "Day 47\t9\t9\t5\tyes\n" +
      "Day 48\t6\t16\t2\tno\n" +
      "Day 49\t7\t10\t5\tyes\n" +
      "Day 50\t8\t17\t2\tyes\n" +
      "Day 51\t9\t11\t5\tno\n" +
      "Day 52\t6\t5\t2\tyes\n" +
      "Day 53\t7\t12\t5\tyes\n" +
      "Day 54\t8\t6\t2\tno\n" +
      "Day 55\t9\t13\t5\tyes\n" +
      "Day 56\t6\t7\t2\tyes\n" +
      "Day 57\t7\t14\t5\tno\n" +
      "Day 58\t8\t8\t2\tyes\n" +
      "Day 59\t9\t15\t5\tyes\n" +
      "Day 60\t6\t9\t2\tno\n" +
      "Day 61\t7\t16\t5\tyes\n" +
      "Day 62\t8\t10\t2\tyes\n" +
      "Day 63\t9\t17\t5\tno\n" +
      "Day 64\t6\t11\t2\tyes\n" +
      "Day 65\t7\t5\t5\tyes\n" +
      "Day 66\t8\t12\t2\tno\n" +
      "Day 67\t9\t6\t5\tyes\n" +
      "Day 68\t6\t13\t2\tyes\n" +
      "Day 69\t7\t7\t5\tno\n" +
      "Day 70\t8\t14\t2\tyes\n" +
      "Day 71\t9\t8\t5\tyes\n" +
      "Day 72\t6\t15\t2\tno\n" +
      "Day 73\t7\t9\t5\tyes\n" +
      "Day 74\t8\t16\t2\tyes\n" +
      "Day 75\t9\t10\t5\tno\n" +
      "Day 76\t6\t17\t2\tyes\n" +
      "Day 77\t7\t11\t5\tyes\n" +
      "Day 78\t8\t5\t2\tno\n" +
      "Day 79\t9\t12\t5\tyes\n" +
      "Day 80\t6\t6\t2\tyes\n" +
      "Day 81\t7\t13\t5\tno\n" +
      "Day 82\t8\t7\t2\tyes\n" +
      "Day 83\t9\t14\t5\tyes\n" +
      "Day 84\t6\t8\t2\tno\n" +
      "Day 85\t7\t15\t5\tyes\n" +
      "Day 86\t8\t9\t2\tyes\n" +
      "Day 87\t9\t16\t5\tno\n" +
      "Day 88\t6\t10\t2\tyes\n" +
      "Day 89\t7\t17\t5\tyes\n" +
      "Day 90\t8\t11\t2\tno\n" +
      "Day 91\t9\t5\t5\tyes\n" +
      "Day 92\t6\t12\t2\tyes\n" +
      "Day 93\t7\t6\t5\tno\n" +
      "Day 94\t8\t13\t2\tyes\n" +
      "Day 95\t9\t7\t5\tyes\n" +
      "Day 96\t6\t14\t2\tno\n" +
      "Day 97\t7\t8\t5\tyes\n" +
      "Day 98\t8\t15\t2\tyes\n" +
      "Day 99\t9\t9\t5\tno\n" +
      "Day 100\t6\t16\t2\tyes\n" +
      "Day 101\t7\t10\t5\tyes\n" +
      "Day 102\t8\t17\t2\tno\n" +
      "Day 103\t9\t11\t5\tyes\n" +
      "Day 104\t6\t5\t2\tyes\n" +
      "Day 105\t7\t12\t5\tno\n" +
      "Day 106\t8\t6\t2\tyes\n" +
      "Day 107\t9\t13\t5\tyes\n" +
      "Day 108\t6\t7\t2\tno\n" +
      "Day 109\t7\t14\t5\tyes\n" +
      "Day 110\t8\t8\t2\tyes\n" +
      "Day 111\t9\t15\t5\tno\n" +
      "Day 112\t6\t9\t2\tyes\n" +
      "Day 113\t7\t16\t5\tyes\n" +
      "Day 114\t8\t10\t2\tno\n" +
      "Day 115\t9\t17\t5\tyes\n" +
      "Day 116\t6\t11\t2\tyes\n" +
      "Day 117\t7\t5\t5\tno\n" +
      "Day 118\t8\t12\t2\tyes\n" +
      "Day 119\t9\t6\t5\tyes\n" +
      "Day 120\t6\t13\t2\tno\n" +
      "On most days between 5 and 17 students were late, mostly from the back tables.\n" +
      "Appendix 2 - Survey of students\n" +
      "Student\tYear\tUsual table\tCan you see the clock?\tWould a bigger clock help?\n" +
      "S01\t8\tmiddle\tyes\tyes\n" +
      "S02\t9\tback\tno\tyes\n" +
      "S03\t10\tby the window\tno\tyes\n" +
      "S04\t7\toutside\tno\tnot sure\n" +
      "S05\t8\tfront\tyes\tyes\n" +
      "S06\t9\tmiddle\tyes\tyes\n" +
      "S07\t10\tback\tno\tyes\n" +
      "S08\t7\tby the window\tno\tnot sure\n" +
      "S09\t8\toutside\tno\tyes\n" +
      "S10\t9\tfront\tyes\tyes\n" +
      "S11\t10\tmiddle\tyes\tyes\n" +
      "S12\t7\tback\tno\tnot sure\n" +
      "S13\t8\tby the window\tno\tyes\n" +
      "S14\t9\toutside\tno\tyes\n" +
      "S15\t10\tfront\tyes\tyes\n" +
      "S16\t7\tmiddle\tyes\tnot sure\n" +
      "S17\t8\tback\tno\tyes\n" +
      "S18\t9\tby the window\tno\tyes\n" +
      "S19\t10\toutside\tno\tyes\n" +
      "S20\t7\tfront\tyes\tnot sure\n" +
      "S21\t8\tmiddle\tyes\tyes\n" +
      "S22\t9\tback\tno\tyes\n" +
      "S23\t10\tby the window\tno\tyes\n" +
      "S24\t7\toutside\tno\tnot sure\n" +
      "S25\t8\tfront\tyes\tyes\n" +
      "S26\t9\tmiddle\tyes\tyes\n" +
      "S27\t10\tback\tno\tyes\n" +
      "S28\t7\tby the window\tno\tnot sure\n" +
      "S29\t8\toutside\tno\tyes\n" +
      "S30\t9\tfront\tyes\tyes\n" +
      "S31\t10\tmiddle\tyes\tyes\n" +
      "S32\t7\tback\tno\tnot sure\n" +
      "S33\t8\tby the window\tno\tyes\n" +
      "S34\t9\toutside\tno\tyes\n" +
      "S35\t10\tfront\tyes\tyes\n" +
      "S36\t7\tmiddle\tyes\tnot sure\n" +
      "S37\t8\tback\tno\tyes\n" +
      "S38\t9\tby the window\tno\tyes\n" +
      "S39\t10\toutside\tno\tyes\n" +
      "S40\t7\tfront\tyes\tnot sure\n" +
      "S41\t8\tmiddle\tyes\tyes\n" +
      "S42\t9\tback\tno\tyes\n" +
      "S43\t10\tby the window\tno\tyes\n" +
      "S44\t7\toutside\tno\tnot sure\n" +
      "S45\t8\tfront\tyes\tyes\n" +
      "S46\t9\tmiddle\tyes\tyes\n" +
      "S47\t10\tback\tno\tyes\n" +
      "S48\t7\tby the window\tno\tnot sure\n" +
      "S49\t8\toutside\tno\tyes\n" +
      "S50\t9\tfront\tyes\tyes\n" +
      "S51\t10\tmiddle\tyes\tyes\n" +
      "S52\t7\tback\tno\tnot sure\n" +
      "S53\t8\tby the window\tno\tyes\n" +
      "S54\t9\toutside\tno\tyes\n" +
      "S55\t10\tfront\tyes\tyes\n" +
      "S56\t7\tmiddle\tyes\tnot sure\n" +
      "S57\t8\tback\tno\tyes\n" +
      "S58\t9\tby the window\tno\tyes\n" +
      "S59\t10\toutside\tno\tyes\n" +
      "S60\t7\tfront\tyes\tnot sure\n" +
      "S61\t8\tmiddle\tyes\tyes\n" +
      "S62\t9\tback\tno\tyes\n" +
      "S63\t10\tby the window\tno\tyes\n" +
      "S64\t7\toutside\tno\tnot sure\n" +
      "S65\t8\tfront\tyes\tyes\n" +
      "S66\t9\tmiddle\tyes\tyes\n" +
      "S67\t10\tback\tno\tyes\n" +
      "S68\t7\tby the window\tno\tnot sure\n" +
      "S69\t8\toutside\tno\tyes\n" +
      "S70\t9\tfront\tyes\tyes\n" +
      "S71\t10\tmiddle\tyes\tyes\n" +
      "S72\t7\tback\tno\tnot sure\n" +
      "S73\t8\tby the window\tno\tyes\n" +
      "S74\t9\toutside\tno\tyes\n" +
      "S75\t10\tfront\tyes\tyes\n" +
      "S76\t7\tmiddle\tyes\tnot sure\n" +
      "S77\t8\tback\tno\tyes\n" +
      "S78\t9\tby the window\tno\tyes\n" +
      "S79\t10\toutside\tno\tyes\n" +
      "S80\t7\tfront\tyes\tnot sure\n" +
      "S81\t8\tmiddle\tyes\tyes\n" +
      "S82\t9\tback\tno\tyes\n" +
      "S83\t10\tby the window\tno\tyes\n" +
      "S84\t7\toutside\tno\tnot sure\n" +
      "S85\t8\tfront\tyes\tyes\n" +
      "S86\t9\tmiddle\tyes\tyes\n" +
      "S87\t10\tback\tno\tyes\n" +
      "S88\t7\tby the window\tno\tnot sure\n" +
      "S89\t8\toutside\tno\tyes\n" +
      "S90\t9\tfront\tyes\tyes\n" +
      "S91\t10\tmiddle\tyes\tyes\n" +
      "S92\t7\tback\tno\tnot sure\n" +
      "S93\t8\tby the window\tno\tyes\n" +
      "S94\t9\toutside\tno\tyes\n" +
      "S95\t10\tfront\tyes\tyes\n" +
      "S96\t7\tmiddle\tyes\tnot sure\n" +
      "S97\t8\tback\tno\tyes\n" +
      "S98\t9\tby the window\tno\tyes\n" +
      "S99\t10\toutside\tno\tyes\n" +
      "S100\t7\tfront\tyes\tnot sure\n" +
      "S101\t8\tmiddle\tyes\tyes\n" +
      "S102\t9\tback\tno\tyes\n" +
      "S103\t10\tby the window\tno\tyes\n" +
      "S104\t7\toutside\tno\tnot sure\n" +
      "S105\t8\tfront\tyes\tyes\n" +
      "S106\t9\tmiddle\tyes\tyes\n" +
      "S107\t10\tback\tno\tyes\n" +
      "S108\t7\tby the window\tno\tnot sure\n" +
      "S109\t8\toutside\tno\tyes\n" +
      "S110\t9\tfront\tyes\tyes\n" +
      "S111\t10\tmiddle\tyes\tyes\n" +
      "S112\t7\tback\tno\tnot sure\n" +
      "S113\t8\tby the window\tno\tyes\n" +
      "S114\t9\toutside\tno\tyes\n" +
      "S115\t10\tfront\tyes\tyes\n" +
      "S116\t7\tmiddle\tyes\tnot sure\n" +
      "S117\t8\tback\tno\tyes\n" +
      "S118\t9\tby the window\tno\tyes\n" +
      "S119\t10\toutside\tno\tyes\n" +
      "S120\t7\tfront\tyes\tnot sure\n" +
      "S121\t8\tmiddle\tyes\tyes\n" +
      "S122\t9\tback\tno\tyes\n" +
      "S123\t10\tby the window\tno\tyes\n" +
      "S124\t7\toutside\tno\tnot sure\n" +
      "S125\t8\tfront\tyes\tyes\n" +
      "S126\t9\tmiddle\tyes\tyes\n" +
      "S127\t10\tback\tno\tyes\n" +
      "S128\t7\tby the window\tno\tnot sure\n" +
      "S129\t8\toutside\tno\tyes\n" +
      "S130\t9\tfront\tyes\tyes\n" +
      "S131\t10\tmiddle\tyes\tyes\n" +
      "S132\t7\tback\tno\tnot sure\n" +
      "S133\t8\tby the window\tno\tyes\n" +
      "S134\t9\toutside\tno\tyes\n" +
      "S135\t10\tfront\tyes\tyes\n" +
      "S136\t7\tmiddle\tyes\tnot sure\n" +
      "S137\t8\tback\tno\tyes\n" +
      "S138\t9\tby the window\tno\tyes\n" +
      "S139\t10\toutside\tno\tyes\n" +
      "S140\t7\tfront\tyes\tnot sure\n" +
      "S141\t8\tmiddle\tyes\tyes\n" +
      "S142\t9\tback\tno\tyes\n" +
      "S143\t10\tby the window\tno\tyes\n" +
      "S144\t7\toutside\tno\tnot sure\n" +
      "S145\t8\tfront\tyes\tyes\n" +
      "S146\t9\tmiddle\tyes\tyes\n" +
      "S147\t10\tback\tno\tyes\n" +
      "S148\t7\tby the window\tno\tnot sure\n" +
      "S149\t8\toutside\tno\tyes\n" +
      "S150\t9\tfront\tyes\tyes\n" +
      "S151\t10\tmiddle\tyes\tyes\n" +
      "S152\t7\tback\tno\tnot sure\n" +
      "S153\t8\tby the window\tno\tyes\n" +
      "S154\t9\toutside\tno\tyes\n" +
      "S155\t10\tfront\tyes\tyes\n" +
      "S156\t7\tmiddle\tyes\tnot sure\n" +
      "S157\t8\tback\tno\tyes\n" +
      "S158\t9\tby the window\tno\tyes\n" +
      "S159\t10\toutside\tno\tyes\n" +
      "S160\t7\tfront\tyes\tnot sure\n" +
      "S161\t8\tmiddle\tyes\tyes\n" +
      "S162\t9\tback\tno\tyes\n" +
      "S163\t10\tby the window\tno\tyes\n" +
      "S164\t7\toutside\tno\tnot sure\n" +
      "S165\t8\tfront\tyes\tyes\n" +
      "S166\t9\tmiddle\tyes\tyes\n" +
      "S167\t10\tback\tno\tyes\n" +
      "S168\t7\tby the window\tno\tnot sure\n" +
      "S169\t8\toutside\tno\tyes\n" +
      "S170\t9\tfront\tyes\tyes\n" +
      "S171\t10\tmiddle\tyes\tyes\n" +
      "S172\t7\tback\tno\tnot sure\n" +
      "S173\t8\tby the window\tno\tyes\n" +
      "S174\t9\toutside\tno\tyes\n" +
      "S175\t10\tfront\tyes\tyes\n" +
      "S176\t7\tmiddle\tyes\tnot sure\n" +
      "S177\t8\tback\tno\tyes\n" +
      "S178\t9\tby the window\tno\tyes\n" +
      "S179\t10\toutside\tno\tyes\n" +
      "S180\t7\tfront\tyes\tnot sure\n" +
      "S181\t8\tmiddle\tyes\tyes\n" +
      "S182\t9\tback\tno\tyes\n" +
      "S183\t10\tby the window\tno\tyes\n" +
      "S184\t7\toutside\tno\tnot sure\n" +
      "S185\t8\tfront\tyes\tyes\n" +
      "S186\t9\tmiddle\tyes\tyes\n" +
      "S187\t10\tback\tno\tyes\n" +
      "S188\t7\tby the window\tno\tnot sure\n" +
      "S189\t8\toutside\tno\tyes\n" +
      "S190\t9\tfront\tyes\tyes\n" +
      "S191\t10\tmiddle\tyes\tyes\n" +
      "S192\t7\tback\tno\tnot sure\n" +
      "S193\t8\tby the window\tno\tyes\n" +
      "S194\t9\toutside\tno\tyes\n" +
      "S195\t10\tfront\tyes\tyes\n" +
      "S196\t7\tmiddle\tyes\tnot sure\n" +
      "S197\t8\tback\tno\tyes\n" +
      "S198\t9\tby the window\tno\tyes\n" +
      "S199\t10\toutside\tno\tyes\n" +
      "S200\t7\tfront\tyes\tnot sure\n" +
      "Most students at the back and outside tables said they cannot see the clock.\n" +
      "Appendix 3 - How big the numbers need to be\n" +
      "Spot in the canteen\tDistance to the wall (m)\tNumber height I could read (cm)\tLight\n" +
      "back right 1\t7\t5\tbright\n" +
      "middle 1\t10\t7\tdim\n" +
      "window 1\t13\t4\tbright\n" +
      "door 1\t4\t6\tdim\n" +
      "outside table 1\t7\t3\tbright\n" +
      "counter queue 1\t10\t5\tdim\n" +
      "back left 2\t13\t7\tbright\n" +
      "back right 2\t4\t4\tdim\n" +
      "middle 2\t7\t6\tbright\n" +
      "window 2\t10\t3\tdim\n" +
      "door 2\t13\t5\tbright\n" +
      "outside table 2\t4\t7\tdim\n" +
      "counter queue 2\t7\t4\tbright\n" +
      "back left 3\t10\t6\tdim\n" +
      "back right 3\t13\t3\tbright\n" +
      "middle 3\t4\t5\tdim\n" +
      "window 3\t7\t7\tbright\n" +
      "door 3\t10\t4\tdim\n" +
      "outside table 3\t13\t6\tbright\n" +
      "counter queue 3\t4\t3\tdim\n" +
      "back left 4\t7\t5\tbright\n" +
      "back right 4\t10\t7\tdim\n" +
      "middle 4\t13\t4\tbright\n" +
      "window 4\t4\t6\tdim\n" +
      "door 4\t7\t3\tbright\n" +
      "outside table 4\t10\t5\tdim\n" +
      "counter queue 4\t13\t7\tbright\n" +
      "back left 5\t4\t4\tdim\n" +
      "back right 5\t7\t6\tbright\n" +
      "middle 5\t10\t3\tdim\n" +
      "window 5\t13\t5\tbright\n" +
      "door 5\t4\t7\tdim\n" +
      "outside table 5\t7\t4\tbright\n" +
      "counter queue 5\t10\t6\tdim\n" +
      "back left 6\t13\t3\tbright\n" +
      "back right 6\t4\t5\tdim\n" +
      "middle 6\t7\t7\tbright\n" +
      "window 6\t10\t4\tdim\n" +
      "door 6\t13\t6\tbright\n" +
      "outside table 6\t4\t3\tdim\n" +
      "counter queue 6\t7\t5\tbright\n" +
      "back left 7\t10\t7\tdim\n" +
      "back right 7\t13\t4\tbright\n" +
      "middle 7\t4\t6\tdim\n" +
      "window 7\t7\t3\tbright\n" +
      "door 7\t10\t5\tdim\n" +
      "outside table 7\t13\t7\tbright\n" +
      "counter queue 7\t4\t4\tdim\n" +
      "back left 8\t7\t6\tbright\n" +
      "back right 8\t10\t3\tdim\n" +
      "middle 8\t13\t5\tbright\n" +
      "window 8\t4\t7\tdim\n" +
      "door 8\t7\t4\tbright\n" +
      "outside table 8\t10\t6\tdim\n" +
      "counter queue 8\t13\t3\tbright\n" +
      "back left 9\t4\t5\tdim\n" +
      "back right 9\t7\t7\tbright\n" +
      "middle 9\t10\t4\tdim\n" +
      "window 9\t13\t6\tbright\n" +
      "door 9\t4\t3\tdim\n" +
      "outside table 9\t7\t5\tbright\n" +
      "counter queue 9\t10\t7\tdim\n" +
      "back left 10\t13\t4\tbright\n" +
      "back right 10\t4\t6\tdim\n" +
      "middle 10\t7\t3\tbright\n" +
      "window 10\t10\t5\tdim\n" +
      "door 10\t13\t7\tbright\n" +
      "outside table 10\t4\t4\tdim\n" +
      "counter queue 10\t7\t6\tbright\n" +
      "back left 11\t10\t3\tdim\n" +
      "back right 11\t13\t5\tbright\n" +
      "middle 11\t4\t7\tdim\n" +
      "window 11\t7\t4\tbright\n" +
      "door 11\t10\t6\tdim\n" +
      "outside table 11\t13\t3\tbright\n" +
      "counter queue 11\t4\t5\tdim\n" +
      "back left 12\t7\t7\tbright\n" +
      "back right 12\t10\t4\tdim\n" +
      "middle 12\t13\t6\tbright\n" +
      "window 12\t4\t3\tdim\n" +
      "door 12\t7\t5\tbright\n" +
      "outside table 12\t10\t7\tdim\n" +
      "counter queue 12\t13\t4\tbright\n" +
      "back left 13\t4\t6\tdim\n" +
      "back right 13\t7\t3\tbright\n" +
      "middle 13\t10\t5\tdim\n" +
      "window 13\t13\t7\tbright\n" +
      "door 13\t4\t4\tdim\n" +
      "outside table 13\t7\t6\tbright\n" +
      "counter queue 13\t10\t3\tdim\n" +
      "back left 14\t13\t5\tbright\n" +
      "back right 14\t4\t7\tdim\n" +
      "middle 14\t7\t4\tbright\n" +
      "window 14\t10\t6\tdim\n" +
      "door 14\t13\t3\tbright\n" +
      "outside table 14\t4\t5\tdim\n" +
      "counter queue 14\t7\t7\tbright\n" +
      "back left 15\t10\t4\tdim\n" +
      "back right 15\t13\t6\tbright\n" +
      "middle 15\t4\t3\tdim\n" +
      "window 15\t7\t5\tbright\n" +
      "door 15\t10\t7\tdim\n" +
      "outside table 15\t13\t4\tbright\n" +
      "counter queue 15\t4\t6\tdim\n" +
      "back left 16\t7\t3\tbright\n" +
      "back right 16\t10\t5\tdim\n" +
      "middle 16\t13\t7\tbright\n" +
      "window 16\t4\t4\tdim\n" +
      "door 16\t7\t6\tbright\n" +
      "outside table 16\t10\t3\tdim\n" +
      "counter queue 16\t13\t5\tbright\n" +
      "back left 17\t4\t7\tdim\n" +
      "back right 17\t7\t4\tbright\n" +
      "middle 17\t10\t6\tdim\n" +
      "window 17\t13\t3\tbright\n" +
      "door 17\t4\t5\tdim\n" +
      "outside table 17\t7\t7\tbright\n" +
      "counter queue 17\t10\t4\tdim\n" +
      "back left 18\t13\t6\tbright\n" +
      "back right 18\t4\t3\tdim\n" +
      "middle 18\t7\t5\tbright\n" +
      "window 18\t10\t7\tdim\n" +
      "door 18\t13\t4\tbright\n" +
      "outside table 18\t4\t6\tdim\n" +
      "counter queue 18\t7\t3\tbright\n" +
      "back left 19\t10\t5\tdim\n" +
      "back right 19\t13\t7\tbright\n" +
      "middle 19\t4\t4\tdim\n" +
      "window 19\t7\t6\tbright\n" +
      "door 19\t10\t3\tdim\n" +
      "outside table 19\t13\t5\tbright\n" +
      "counter queue 19\t4\t7\tdim\n" +
      "back left 20\t7\t4\tbright\n" +
      "back right 20\t10\t6\tdim\n" +
      "middle 20\t13\t3\tbright\n" +
      "window 20\t4\t5\tdim\n" +
      "door 20\t7\t7\tbright\n" +
      "outside table 20\t10\t4\tdim\n" +
      "counter queue 20\t13\t6\tbright\n" +
      "back left 21\t4\t3\tdim\n" +
      "back right 21\t7\t5\tbright\n" +
      "middle 21\t10\t7\tdim\n" +
      "window 21\t13\t4\tbright\n" +
      "door 21\t4\t6\tdim\n" +
      "outside table 21\t7\t3\tbright\n" +
      "counter queue 21\t10\t5\tdim\n" +
      "back left 22\t13\t7\tbright\n" +
      "back right 22\t4\t4\tdim\n" +
      "middle 22\t7\t6\tbright\n" +
      "window 22\t10\t3\tdim\n" +
      "door 22\t13\t5\tbright\n" +
      "outside table 22\t4\t7\tdim\n" +
      "counter queue 22\t7\t4\tbright\n" +
      "back left 23\t10\t6\tdim\n" +
      "back right 23\t13\t3\tbright\n" +
      "middle 23\t4\t5\tdim\n" +
      "window 23\t7\t7\tbright\n" +
      "door 23\t10\t4\tdim\n" +
      "outside table 23\t13\t6\tbright\n" +
      "counter queue 23\t4\t3\tdim\n" +
      "back left 24\t7\t5\tbright\n" +
      "back right 24\t10\t7\tdim\n" +
      "middle 24\t13\t4\tbright\n" +
      "window 24\t4\t6\tdim\n" +
      "door 24\t7\t3\tbright\n" +
      "outside table 24\t10\t5\tdim\n" +
      "counter queue 24\t13\t7\tbright\n" +
      "back left 25\t4\t4\tdim\n" +
      "back right 25\t7\t6\tbright\n" +
      "middle 25\t10\t3\tdim\n" +
      "window 25\t13\t5\tbright\n" +
      "door 25\t4\t7\tdim\n" +
      "outside table 25\t7\t4\tbright\n" +
      "counter queue 25\t10\t6\tdim\n" +
      "back left 26\t13\t3\tbright\n" +
      "back right 26\t4\t5\tdim\n" +
      "middle 26\t7\t7\tbright\n" +
      "window 26\t10\t4\tdim\n" +
      "door 26\t13\t6\tbright\n" +
      "outside table 26\t4\t3\tdim\n" +
      "counter queue 26\t7\t5\tbright\n" +
      "back left 27\t10\t7\tdim\n" +
      "back right 27\t13\t4\tbright\n" +
      "middle 27\t4\t6\tdim\n" +
      "window 27\t7\t3\tbright\n" +
      "From the back of the canteen (15 m) I needed numbers about 6 cm tall.\n" +
      "Appendix 4 - Journal\n" +
      "Week 1: I measured the canteen with a long tape and drew a plan of the tables. It is 15 m from the back wall to the counter.\n" +
      "Week 2: I did the survey at lunch. Some students did not want to fill it in, so I asked my friends to help.\n" +
      "Week 3: I printed numbers in different sizes and stuck them on the wall, then walked back until I could not read them.\n" +
      "Week 4: I asked the canteen manager where the clock could go. She said not above the counter, because of the steam.\n" +
      "Week 5: I looked at clocks in train stations online. They use very simple faces with thick numbers and no decoration.\n" +
      "Week 6: I counted the late students at the door of the science lab. My teacher let me stand there for the first five minutes.\n" +
      "Week 7: I measured the canteen with a long tape and drew a plan of the tables. It is 15 m from the back wall to the counter.\n" +
      "Week 8: I did the survey at lunch. Some students did not want to fill it in, so I asked my friends to help.\n" +
      "Week 9: I printed numbers in different sizes and stuck them on the wall, then walked back until I could not read them.\n" +
      "Week 10: I asked the canteen manager where the clock could go. She said not above the counter, because of the steam.\n" +
      "Week 11: I looked at clocks in train stations online. They use very simple faces with thick numbers and no decoration.\n" +
      "Week 12: I counted the late students at the door of the science lab. My teacher let me stand there for the first five minutes.\n" +
      "Week 13: I measured the canteen with a long tape and drew a plan of the tables. It is 15 m from the back wall to the counter.\n" +
      "Week 14: I did the survey at lunch. Some students did not want to fill it in, so I asked my friends to help.\n" +
      "Week 15: I printed numbers in different sizes and stuck them on the wall, then walked back until I could not read them.\n" +
      "Week 16: I asked the canteen manager where the clock could go. She said not above the counter, because of the steam.\n" +
      "Week 17: I looked at clocks in train stations online. They use very simple faces with thick numbers and no decoration.\n" +
      "Week 18: I counted the late students at the door of the science lab. My teacher let me stand there for the first five minutes.\n" +
      "Week 19: I measured the canteen with a long tape and drew a plan of the tables. It is 15 m from the back wall to the counter.\n" +
      "Week 20: I did the survey at lunch. Some students did not want to fill it in, so I asked my friends to help.\n" +
      "Week 21: I printed numbers in different sizes and stuck them on the wall, then walked back until I could not read them.\n" +
      "Week 22: I asked the canteen manager where the clock could go. She said not above the counter, because of the steam.\n" +
      "Week 23: I looked at clocks in train stations online. They use very simple faces with thick numbers and no decoration.\n" +
      "Week 24: I counted the late students at the door of the science lab. My teacher let me stand there for the first five minutes.\n" +
      "Week 25: I measured the canteen with a long tape and drew a plan of the tables. It is 15 m from the back wall to the counter.\n" +
      "Week 26: I did the survey at lunch. Some students did not want to fill it in, so I asked my friends to help.\n" +
      "Week 27: I printed numbers in different sizes and stuck them on the wall, then walked back until I could not read them.\n" +
      "Week 28: I asked the canteen manager where the clock could go. She said not above the counter, because of the steam.\n" +
      "Week 29: I looked at clocks in train stations online. They use very simple faces with thick numbers and no decoration.\n" +
      "Week 30: I counted the late students at the door of the science lab. My teacher let me stand there for the first five minutes.\n" +
      "Week 31: I measured the canteen with a long tape and drew a plan of the tables. It is 15 m from the back wall to the counter.\n" +
      "Week 32: I did the survey at lunch. Some students did not want to fill it in, so I asked my friends to help.\n" +
      "Week 33: I printed numbers in different sizes and stuck them on the wall, then walked back until I could not read them.\n" +
      "Week 34: I asked the canteen manager where the clock could go. She said not above the counter, because of the steam.\n" +
      "Week 35: I looked at clocks in train stations online. They use very simple faces with thick numbers and no decoration.\n" +
      "Week 36: I counted the late students at the door of the science lab. My teacher let me stand there for the first five minutes.\n" +
      "Week 37: I measured the canteen with a long tape and drew a plan of the tables. It is 15 m from the back wall to the counter.\n" +
      "Week 38: I did the survey at lunch. Some students did not want to fill it in, so I asked my friends to help.\n" +
      "Week 39: I printed numbers in different sizes and stuck them on the wall, then walked back until I could not read them.\n" +
      "Week 40: I asked the canteen manager where the clock could go. She said not above the counter, because of the steam.\n" +
      "Week 41: I looked at clocks in train stations online. They use very simple faces with thick numbers and no decoration.\n" +
      "Week 42: I counted the late students at the door of the science lab. My teacher let me stand there for the first five minutes.\n" +
      "Week 43: I measured the canteen with a long tape and drew a plan of the tables. It is 15 m from the back wall to the counter.\n" +
      "Week 44: I did the survey at lunch. Some students did not want to fill it in, so I asked my friends to help.\n" +
      "Week 45: I printed numbers in different sizes and stuck them on the wall, then walked back until I could not read them.\n" +
      "Week 46: I asked the canteen manager where the clock could go. She said not above the counter, because of the steam.\n" +
      "A iv - Design brief\n" +
      "I will design a wall clock for the canteen that every student can read from their table, with a way to show when lunch is nearly over.\n" +
      "Criterion B: Developing Ideas\n" +
      "B i - Specification\n" +
      "1. The time must be readable from 15 m. 2. It must show the last five minutes of lunch clearly. 3. It must run on one battery for a whole term. 4. It must not be heavier than 3 kg so it can hang on the wall hook. 5. It must be wipeable. 6. It must be made in five lessons.\n" +
      "B ii - Design Ideas\n" +
      "Idea 1: a clock with a coloured ring around the face. Idea 2: a clock with moving hands made from long acrylic strips. Idea 3: a big-number clock with a plain white face and black numbers.\n" +
      "B iii - Chosen Design\n" +
      "My final design is Idea 3, the big-number clock, with the coloured ring from Idea 1 added around the edge. The face is 40 cm across and cut from 3 mm white acrylic, the numbers are 6 cm tall and cut from black vinyl, and the ring has a red section that covers the last five minutes of lunch. It uses a normal clock motion that runs on one AA battery.\n" +
      "Why I chose it: spec 1 says the time must be readable from 15 m, and my test in Appendix 3 showed that 6 cm numbers can be read from 15 m, so Idea 3's numbers are big enough. Spec 2 says the last five minutes must be clear, which is why I added the red part of the ring from Idea 1. The whole clock weighs about 1.2 kg, under the 3 kg in spec 4. Idea 2 looked more interesting, but its long hands would need a stronger motion than one AA battery can run for a term, so it would not meet spec 3.\n" +
      "\n" +
      "Appendix 5 - Photos of the clock model (not included in this text)\n" +
      "Photo 1: the paper face on the canteen wall. Photo 2: the view from the back table.\n" +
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
      "Spare row\t40\t-\t-\n" +
      "Spare row\t4",
  },
];
