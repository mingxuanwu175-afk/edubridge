/**
 * Synthetic B1 boundary inputs: the edges of the 25-word threshold and of the templates, Chinese with
 * no spaces, a whole portfolio pasted, a PPT extraction, and the 20,000-character cap. Invented text
 * only. Same format as ./boundary-inputs.ts and ./a2-boundary-inputs.ts. Word counts are the product
 * tokenizer's, pinned in ./b1-gate-table.ts (B1_BOUNDARY_WORD_COUNTS); the gates are in
 * ./b1-boundary-gates.ts.
 *
 * B-B1-20001-chars is one character over the cap: only the analyze route cuts it, so it belongs in
 * route-level recordings; runQuickScan alone would judge all 20,001 characters.
 */
export const B1_BOUNDARY_INPUTS: Array<{ id: string; text: string }> = [
  // empty input
  {
    id: "B-B1-empty",
    text: "",
  },
  // ACCESS FM headings only: low-information side
  {
    id: "B-B1-access-headings",
    text:
      "Design Specification\n" +
      "Aesthetics:\n" +
      "Cost:\n" +
      "Customer:\n" +
      "Environment:\n" +
      "Size:\n" +
      "Safety:\n" +
      "Function:\n" +
      "Materials:",
  },
  // one word under the threshold: low-information side (twin of B-B1-25-words)
  {
    id: "B-B1-24-words",
    text:
      "The shoe rack must hold 6 pairs of shoes and must be no wider than 60 cm so it fits beside our front door.",
  },
  // exactly the threshold: the judge is called; two checkable criteria and no research
  {
    id: "B-B1-25-words",
    text:
      "The shoe rack must hold 6 pairs of shoes and must be no wider than 60 cm so it fits beside our front door frame.",
  },
  // the three-column template plus one vague student line: judge called, nothing may light
  {
    id: "B-B1-table-head-plus-one-line",
    text:
      "Design Specification\n" +
      "Write at least six specifications. For each one, explain why it is needed using your research, and say how you will test it.\n" +
      "Specification\tJustification\tHow will it be tested?\n" +
      "It must be cheap.\t\t",
  },
  // one checkable, researched criterion, just over the threshold
  {
    id: "B-B1-one-criterion-short",
    text:
      "The bag hook must hold 5 kg without bending, because I weighed my school bag on a luggage scale every day for a week and the heaviest was 4.2 kg.",
  },
  // an adjective list just over the threshold
  {
    id: "B-B1-vague-list-short",
    text:
      "Specification: it should be cheap, strong, light, safe, modern, colourful, easy to use, easy to clean, eco-friendly and good quality for all my customers at school.",
  },
  // pure Chinese, no spaces: every Han character counts as one word; a complete short specification
  {
    id: "B-B1-zh-no-spaces",
    text: "设计规格：鞋架要能放六双鞋，宽度不超过六十厘米，因为我量了我家门边的空位只有六十二厘米；我还数了一周家里门口的鞋，最多的一天有六双。",
  },
  // a whole portfolio pasted: the B i section has checkable criteria but no reasons; reasons sit in A4 and B iii only
  {
    id: "B-B1-whole-portfolio-no-reasons",
    text:
      "My Design Portfolio - Umbrella Stand\n" +
      "A1 Problem: wet umbrellas are left leaning on the office wall and the floor gets slippery.\n" +
      "A2 Research plan: count umbrellas on rainy mornings, interview the office manager, measure the space.\n" +
      "A3 Existing products: a metal bucket stand holds 15 umbrellas, costs $30 and tips over easily.\n" +
      "A4 Findings: on 3 rainy mornings I counted 9, 11 and 12 umbrellas. The space by the door is 40 x 40 cm.\n" +
      "A4 Design brief: I will design a heavy-based umbrella stand with a drip tray for the front office.\n" +
      "B i Design specification\n" +
      "It must hold at least 12 closed umbrellas. It must fit in a 40 x 40 cm space. It must not tip over when one umbrella is pulled out.\n" +
      "B ii Design ideas: idea 1 is a tall tube, idea 2 is a ring with a weighted base, idea 3 is a wall rack.\n" +
      "B iii Chosen design: I chose idea 2 because the office manager said the old bucket fell over twice in one week, and a weighted base stops that.\n" +
      "C i Plan: cut the base, fill it with sand, glue the ring, test it.",
  },
  // PPT reader output: a short specification table, rows by line, cells by tab
  {
    id: "B-B1-pptx-reader-shape",
    text:
      "Design Specification\n" +
      "Specification\tJustification\tHow will it be tested?\n" +
      "Hold at least 12 umbrellas.\tI counted 9, 11 and 12 on three rainy mornings.\tCount them in.\n" +
      "Drip tray holds 1 litre.\tWater from 5 wet umbrellas was 0.6 litres.\tPour 1 litre in.",
  },
  // one character over the 20,000 cap: the analyze route cuts it to 20,000; the B i section sits before the cut
  {
    id: "B-B1-20001-chars",
    text:
      "Design Project - Shoe Drying Rack for the PE Changing Room\n" +
      "Grade 10 Design, whole project document\n" +
      "\n" +
      "Criterion A: Inquiring and analysing\n" +
      "A1 - The problem\n" +
      "After PE lessons on rainy days, students leave their wet trainers on the changing-room floor or put them back in their lockers still wet. By the next morning they are still damp and they smell. Some students have told me they get blisters from wet socks. The PE department wants a way to dry trainers overnight in the changing room. This matters because PE happens every day for some classes, and the rainy season lasts for months.\n" +
      "A2 - Research plan\n" +
      "I will survey Year 9 and Year 10 students about how often their trainers are wet. I will count the trainers left on the floor. I will measure the space in the changing room. I will look at drying racks sold online and in shops, and I will test how long a trainer takes to dry in different places.\n" +
      "Appendix 1 - Survey of 60 students (raw answers)\n" +
      "Student\tYear\tWet trainers after PE (times last month)\tStill wet next morning?\tWhere do you leave them?\n" +
      "S01\t9\t1\tyes\tlocker\n" +
      "S02\t10\t2\tyes\tbag\n" +
      "S03\t9\t3\tno\tbench\n" +
      "S04\t10\t4\tyes\tfloor\n" +
      "S05\t9\t5\tyes\tlocker\n" +
      "S06\t10\t0\tno\tfloor\n" +
      "S07\t9\t1\tyes\tlocker\n" +
      "S08\t10\t2\tyes\tbag\n" +
      "S09\t9\t3\tno\tbench\n" +
      "S10\t10\t4\tyes\tfloor\n" +
      "S11\t9\t5\tyes\tlocker\n" +
      "S12\t10\t0\tno\tfloor\n" +
      "S13\t9\t1\tyes\tlocker\n" +
      "S14\t10\t2\tyes\tbag\n" +
      "S15\t9\t3\tno\tbench\n" +
      "S16\t10\t4\tyes\tfloor\n" +
      "S17\t9\t5\tyes\tlocker\n" +
      "S18\t10\t0\tno\tfloor\n" +
      "S19\t9\t1\tyes\tlocker\n" +
      "S20\t10\t2\tyes\tbag\n" +
      "S21\t9\t3\tno\tbench\n" +
      "S22\t10\t4\tyes\tfloor\n" +
      "S23\t9\t5\tyes\tlocker\n" +
      "S24\t10\t0\tno\tfloor\n" +
      "S25\t9\t1\tyes\tlocker\n" +
      "S26\t10\t2\tyes\tbag\n" +
      "S27\t9\t3\tno\tbench\n" +
      "S28\t10\t4\tyes\tfloor\n" +
      "S29\t9\t5\tyes\tlocker\n" +
      "S30\t10\t0\tno\tfloor\n" +
      "S31\t9\t1\tyes\tlocker\n" +
      "S32\t10\t2\tyes\tbag\n" +
      "S33\t9\t3\tno\tbench\n" +
      "S34\t10\t4\tyes\tfloor\n" +
      "S35\t9\t5\tyes\tlocker\n" +
      "S36\t10\t0\tno\tfloor\n" +
      "S37\t9\t1\tyes\tlocker\n" +
      "S38\t10\t2\tyes\tbag\n" +
      "S39\t9\t3\tno\tbench\n" +
      "S40\t10\t4\tyes\tfloor\n" +
      "S41\t9\t5\tyes\tlocker\n" +
      "S42\t10\t0\tno\tfloor\n" +
      "S43\t9\t1\tyes\tlocker\n" +
      "S44\t10\t2\tyes\tbag\n" +
      "S45\t9\t3\tno\tbench\n" +
      "S46\t10\t4\tyes\tfloor\n" +
      "S47\t9\t5\tyes\tlocker\n" +
      "S48\t10\t0\tno\tfloor\n" +
      "S49\t9\t1\tyes\tlocker\n" +
      "S50\t10\t2\tyes\tbag\n" +
      "S51\t9\t3\tno\tbench\n" +
      "S52\t10\t4\tyes\tfloor\n" +
      "S53\t9\t5\tyes\tlocker\n" +
      "S54\t10\t0\tno\tfloor\n" +
      "S55\t9\t1\tyes\tlocker\n" +
      "S56\t10\t2\tyes\tbag\n" +
      "S57\t9\t3\tno\tbench\n" +
      "S58\t10\t4\tyes\tfloor\n" +
      "S59\t9\t5\tyes\tlocker\n" +
      "S60\t10\t0\tno\tfloor\n" +
      "Summary: 41 of 60 said their trainers were still wet the next morning at least once last month.\n" +
      "Appendix 2 - Trainer count log (end of the last PE lesson)\n" +
      "Week 1\tMon\t4 pairs on the floor\tdry\n" +
      "Week 1\tTue\t6 pairs on the floor\tdry\n" +
      "Week 1\tWed\t8 pairs on the floor\training\n" +
      "Week 1\tThu\t1 pairs on the floor\tdry\n" +
      "Week 1\tFri\t3 pairs on the floor\tdry\n" +
      "Week 2\tMon\t7 pairs on the floor\tdry\n" +
      "Week 2\tTue\t9 pairs on the floor\training\n" +
      "Week 2\tWed\t2 pairs on the floor\tdry\n" +
      "Week 2\tThu\t4 pairs on the floor\tdry\n" +
      "Week 2\tFri\t6 pairs on the floor\training\n" +
      "Week 3\tMon\t1 pairs on the floor\training\n" +
      "Week 3\tTue\t3 pairs on the floor\tdry\n" +
      "Week 3\tWed\t5 pairs on the floor\tdry\n" +
      "Week 3\tThu\t7 pairs on the floor\training\n" +
      "Week 3\tFri\t9 pairs on the floor\tdry\n" +
      "Week 4\tMon\t4 pairs on the floor\tdry\n" +
      "Week 4\tTue\t6 pairs on the floor\tdry\n" +
      "Week 4\tWed\t8 pairs on the floor\training\n" +
      "Week 4\tThu\t1 pairs on the floor\tdry\n" +
      "Week 4\tFri\t3 pairs on the floor\tdry\n" +
      "Week 5\tMon\t7 pairs on the floor\tdry\n" +
      "Week 5\tTue\t9 pairs on the floor\training\n" +
      "Week 5\tWed\t2 pairs on the floor\tdry\n" +
      "Week 5\tThu\t4 pairs on the floor\tdry\n" +
      "Week 5\tFri\t6 pairs on the floor\training\n" +
      "Week 6\tMon\t1 pairs on the floor\training\n" +
      "Week 6\tTue\t3 pairs on the floor\tdry\n" +
      "Week 6\tWed\t5 pairs on the floor\tdry\n" +
      "Week 6\tThu\t7 pairs on the floor\training\n" +
      "Week 6\tFri\t9 pairs on the floor\tdry\n" +
      "Most pairs on one day: 9. On rainy days the average was 6 pairs.\n" +
      "Appendix 3 - Drying tests\n" +
      "I wet one old trainer with 200 ml of water and weighed it every hour in four places.\n" +
      "Place\tStart (g)\tAfter 4 h (g)\tAfter 8 h (g)\tAfter 12 h (g)\n" +
      "Changing-room floor\t512\t498\t481\t470\n" +
      "Locker\t509\t502\t495\t488\n" +
      "On a wire rack, 3 cm off the floor\t515\t462\t421\t330\n" +
      "Wire rack next to the fan heater\t511\t410\t331\t318\n" +
      "The dry trainer weighs 316 g. Only the rack next to the heater dried it within 8 hours.\n" +
      "Appendix 4 - Visit notes\n" +
      "Notes\tVisit 1\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 2\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 3\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 4\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 5\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 6\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 7\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 8\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 9\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 10\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 11\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 12\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 13\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 14\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 15\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 16\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 17\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 18\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 19\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 20\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 21\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 22\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 23\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 24\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 25\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 26\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 27\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 28\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 29\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 30\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 31\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 32\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 33\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 34\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 35\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 36\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 37\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 38\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 39\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 40\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 41\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 42\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 43\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 44\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 45\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 46\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 47\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 48\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 49\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 50\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 51\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 52\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 53\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 54\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 55\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 56\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 57\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 58\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 59\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 60\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 61\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 62\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 63\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 64\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 65\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 66\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 67\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 68\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 69\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 70\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 71\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 72\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 73\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 74\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 75\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 76\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 77\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 78\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 79\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 80\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 81\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 82\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 83\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 84\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 85\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 86\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 87\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 88\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 89\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 90\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 91\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 92\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 93\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 94\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 95\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 96\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 97\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 98\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 99\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 100\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 101\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 102\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 103\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 104\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 105\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 106\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 107\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 108\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 109\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 110\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 111\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 112\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 113\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 114\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 115\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 116\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 117\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 118\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 119\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 120\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 121\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 122\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 123\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 124\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 125\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 126\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 127\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 128\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 129\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 130\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 131\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 132\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 133\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 134\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 135\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 136\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 137\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 138\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 139\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 140\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 141\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 142\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 143\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 144\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 145\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 146\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 147\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 148\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 149\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 150\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 151\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 152\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 153\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 154\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 155\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 156\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 157\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 158\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "Notes\tVisit 159\tChanging room checked, floor wet near the door, trainers counted again\n" +
      "A3 - Analysis of existing products\n" +
      "Product 1: a metal boot dryer that you plug in. It dries one pair in 3 hours but costs $45 and needs a socket next to each pair. The PE office said there is only one socket in the changing room.\n" +
      "Product 2: a plastic shoe rack with slats. It holds 6 pairs and is cheap, but the shoes sit flat so air does not get inside them. It is 55 cm tall, which is too tall to fit under the bench.\n" +
      "Product 3: a peg rack that holds shoes upside down. Air gets inside, but the pegs are too thin for big trainers and two pairs fell off when I tried it in the shop.\n" +
      "A4 - Design brief\n" +
      "I will design a slatted rack that fits under the changing-room bench and holds trainers upside down on wide pegs, next to the one fan heater, so they dry overnight.\n" +
      "Criterion B: Developing ideas\n" +
      "B i - Design specification\n" +
      "Specification\tJustification\tHow will it be tested?\n" +
      "It must hold at least 6 pairs of trainers.\tMy count log: on rainy days there were 6 pairs on average and 9 at most.\tPut 6 pairs on it.\n" +
      "Trainers must dry from 515 g back to under 330 g in 8 hours.\tMy drying test: only a rack near the heater did this.\tRepeat my drying test with one wet trainer.\n" +
      "It must be no taller than 40 cm.\tI measured under the bench: 42 cm. Product 2 did not fit at 55 cm.\tMeasure it.\n" +
      "Pegs must be at least 4 cm wide.\tTwo pairs fell off the thin pegs of product 3 in the shop.\tHang a size 44 trainer on a peg and shake the rack.\n" +
      "It should look tidy.\t\tAsk the PE teacher.\n" +
      "\n" +
      "B ii - Design ideas (photos of sketches not included in this text)\n" +
      "Sketch\t1\tsee photo\t-\n" +
      "Sketch\t2\tsee photo\t-\n" +
      "Sketch\t3\tsee photo\t-\n" +
      "Sketch\t4\tsee photo\t-\n" +
      "Sketch\t5\tsee photo\t-\n" +
      "Sketch\t6\tsee photo\t-\n" +
      "Sketch\t7\tsee photo\t-\n" +
      "Sketch\t8\tsee photo\t-\n" +
      "Sketch\t9\tsee photo\t-\n" +
      "Sketch\t10\tsee photo\t-\n" +
      "Sketch\t11\tsee photo\t-\n" +
      "Sketch\t12\tsee photo\t-\n" +
      "Sketch\t13\tsee photo\t-\n" +
      "Sketch\t14\tsee photo\t-\n" +
      "Sketch\t15\tsee photo\t-\n" +
      "Sketch\t16\tsee photo\t-\n" +
      "Sketch\t17\tsee photo\t-\n" +
      "Sketch\t18\tsee photo\t-\n" +
      "Sketch\t19\tsee photo\t-\n" +
      "Sketch\t20\tsee photo\t-\n" +
      "Sketch\t21\tsee photo\t-\n" +
      "Sketch\t22\tsee photo\t-\n" +
      "Sketch\t23\tsee photo\t-\n" +
      "Sketch\t24\tsee photo\t-\n" +
      "Sketch\t25\tsee photo\t-\n" +
      "Sketch\t26\tsee photo\t-\n" +
      "Sketch\t27\tsee photo\t-\n" +
      "Sketch\t28\tsee photo\t-\n" +
      "Sketch\t29\tsee photo\t-\n" +
      "Sketch\t30\tsee photo\t-\n" +
      "Sketch\t31\tsee photo\t-\n" +
      "Sketch\t32\tsee photo\t-\n" +
      "Sketch\t33\tsee photo\t-\n" +
      "Sketch\t34\tsee photo\t-\n" +
      "Sketch\t35\tsee photo\t-\n" +
      "Sketch\t36\tsee photo\t-\n" +
      "Sketch\t37\tsee photo\t-\n" +
      "Sketch\t38\t",
  },
];
