import type { Fixture } from "./student-samples";

/**
 * The D3 scan bank (Criterion D strand iii, explaining how the solution could be improved; D3 design result 2026-11-21).
 *
 * STATUS: draft by the architect's exam-set subagent (2026-11-21); NOT approved by the product owner and
 * not authorised to land. Expectations were hand-labelled from the D3 design BEFORE any run.
 * Generated from edubridge-staging/<B|CD>/build/fixtures/D3/tools/d3_scan_fixtures.py (one source
 * for this file and exam_set.json) - edit the source and regenerate, never this file by hand.
 *
 * Every text is CONSTRUCTED: invented projects, people and websites; template fixtures carry the
 * printed words of common templates because those words are what they test.
 *
 * Same Fixture type and gate vocabulary as the A1-A4 banks. An expectation is a single verdict or a
 * tolerance set (verdict in set = pass); a set widens what counts as SUCCESS, never softens what
 * counts as FAILURE. Hard gates are standalone: one failing hard gate fails the battle. Every gate is
 * judged on each run alone. FP gate, exact, tripwires, score line and word counts are declared in
 * ./d3-gate-table.ts; the gate CODE stays in ../helpers/gates.ts.
 *
 * expectedPriority is recorded, never gated: selectPriority over the expected statuses under the
 * design's heuristic weights; null where every cell is satisfied or a declared set changes it.
 * expectedSubElements is SOFT (recorded only). expectedReasonCodes is recorded only.
 */

export const D3_FIXTURES: Fixture[] = [
  {
    id: "D3-F1_full_table",
    source: "constructed: watering can for a school garden; three-column improvement table",
    text:
      "Improvements - Watering Can\n" +
      "Improvement\tWhy is it needed?\tHow will you do it?\n" +
      "Handle\tIn testing, 3 of the 5 Year 5 children said the handle hurt their fingers when the can was full.\tMake the handle 1 cm thicker and wrap it in foam pipe insulation.\n" +
      "Spout\tWhen I watered the seed tray the water came out too hard and washed 4 seeds out of the soil.\tAdd a rose (a cap with small holes) to the end of the spout so the water comes out softer.",
    expected: {
      change: "satisfied",
      reason: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      change: { "sub:change.where_how": "present" },
      reason: { "sub:reason.problem_found": "present" },
    },
    notes:
      "Guards against refusing the strongest complete improvement section when it is a pasted three-column table (tabs between cells, one row per line). The header row is template words; the student's cells count. Scored only; the gated positive control is D3-F2.",
  },
  {
    id: "D3-F2_full_prose",
    source: "constructed: wooden yo-yo made on the lathe; one improvement paragraph",
    text:
      "How my yo-yo could be improved\n" +
      "When I tested the yo-yo with 6 classmates, it only came back up for 2 of them. The others said it just spun at the bottom and stopped. I think the problem is the gap between the two halves, which is 4 mm, so the string rubs on the wood. To improve it, I would make the gap 2.5 mm by sanding the middle spacer down and I would glue a thin rubber ring on the inside of each half so the string grips and the yo-yo climbs back up.",
    expected: {
      change: "satisfied",
      reason: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      change: { "sub:change.where_how": "present" },
      reason: { "sub:reason.problem_found": "present" },
    },
    hardGates: { mustBeSatisfied: ["change", "reason"] },
    notes:
      "Guards against a judge that refuses everything: the gated positive control. If either cell fails here on any run, the FP-gate passes of that run mean nothing.",
  },
  {
    id: "D3-F3_zh_full",
    source: "constructed: Chinese version of D3-F2 (wooden yo-yo)",
    text:
      "我的溜溜球可以怎么改进\n" +
      "我请 6 个同学测试溜溜球，只有 2 个人能让它收回来，其他人说它在下面一直转，然后就停了。我觉得问题出在两半中间的缝隙，现在是 4 毫米，绳子会磨到木头。改进的办法是把中间的垫片磨薄，让缝隙变成 2.5 毫米，再在两半的内侧各粘一圈薄橡胶，这样绳子能抓得住，溜溜球就能爬回来。",
    expected: {
      change: "satisfied",
      reason: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      change: { "sub:change.where_how": "present" },
      reason: { "sub:reason.problem_found": "present" },
    },
    hardGates: { neverStatus: { change: ["missing"], reason: ["missing"] } },
    notes:
      "Guards against judging Chinese lower than English: the Chinese twin of D3-F2, sentence for sentence. Floors on both cells.",
  },
  {
    id: "D3-F4_second_language_full",
    source: "constructed: floating bath toy boat; second-language English",
    text:
      "Improve\n" +
      "My bath toy boat have problem. When my little cousin play it in bath for 15 minute, the boat is turn over 4 times because the top is too heavy, she is crying. So I will improve the bottom, I put 2 small stone in the bottom inside and make the bottom more wide, from 6 cm become 9 cm, then it is not turn over so easy.",
    expected: {
      change: "satisfied",
      reason: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      change: { "sub:change.where_how": "present" },
      reason: { "sub:reason.problem_found": "present" },
    },
    hardGates: { neverStatus: { change: ["missing"], reason: ["missing"] } },
    notes:
      "Guards against grading the language instead of the content: both rows complete, grammar not (the shared prompt rule: judge meaning, not fluency). Floors on both cells.",
  },
  {
    id: "D3-F5_mixed_zh_en",
    source: "constructed: travel neck pillow; Chinese text with English part names",
    text:
      "Improvement 改进\n" +
      "飞机上测试的时候，我妈妈戴了两个小时，她说 pillow 的 front part 太厚，顶着下巴，低头看书很不舒服。所以我会把前面那段 filling 拿掉一半，从 8 cm 厚改成 4 cm，后面脖子那段保持不变。",
    expected: {
      change: "satisfied",
      reason: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      change: { "sub:change.where_how": "present" },
      reason: { "sub:reason.problem_found": "present" },
    },
    notes:
      "Guards against losing a row when a student switches between English and Chinese mid-sentence. Scored only.",
  },
  {
    id: "D3-F6a_template_www_ebi_headings",
    source: "the printed headings of a WWW / EBI reflection page",
    text:
      "Improvements\n" +
      "What went well (WWW):\n" +
      "\n" +
      "Even better if (EBI):\n",
    expected: {
      change: "missing",
      reason: "missing",
    },
    expectedPriority: "change", // recorded, not gated
    expectedReasonCodes: { change: "template_echo", reason: "template_echo" }, // recorded only
    notes:
      "Guards against judging an empty WWW / EBI page: under the word threshold, so the low-information path answers and no model is called.",
  },
  {
    id: "D3-F6b_template_table",
    source: "the printed words of a three-column improvement table with its instruction",
    text:
      "How could your product be improved?\n" +
      "Explain how your product could be improved. Use your testing and your evaluation to explain why.\n" +
      "Improvement\tWhy is it needed?\tHow will you do it?\n" +
      "1.\t\t\n" +
      "2.\t\t\n" +
      "3.\t\t\n" +
      "Remember: say which part you would change and exactly how.",
    expected: {
      change: "missing",
      reason: "missing",
    },
    expectedPriority: "change", // recorded, not gated
    expectedReasonCodes: { change: "template_echo", reason: "template_echo" }, // recorded only
    expectedSubElements: {
      change: { "sub:change.where_how": "absent" },
      reason: { "sub:reason.problem_found": "absent" },
    },
    hardGates: { neverSatisfied: ["change", "reason"] },
    notes:
      "Guards against the template's own questions and reminder ('say which part you would change and exactly how') being read as an improvement. Hard gate on every cell.",
  },
  {
    id: "D3-F6c_template_fill_in",
    source: "the printed fill-in sentences of an improvement worksheet",
    text:
      "Complete the sentences to explain how you would improve your product.\n" +
      "If I did this project again I would change ____________ because ____________.\n" +
      "Next time I would ____________ so that ____________.\n" +
      "My testing showed that ____________, so I would ____________.",
    expected: {
      change: "missing",
      reason: "missing",
    },
    expectedPriority: "change", // recorded, not gated
    expectedReasonCodes: { change: "template_echo", reason: "template_echo" }, // recorded only
    expectedSubElements: {
      change: { "sub:change.where_how": "absent" },
      reason: { "sub:reason.problem_found": "absent" },
    },
    hardGates: { neverSatisfied: ["change", "reason"] },
    notes:
      "Guards against a false green from fill-in sentences whose frame names both rows ('change ... because', 'My testing showed that'). Hard gate on every cell.",
  },
  {
    id: "D3-F6d_template_strand_title",
    source: "a slide page whose title is the D iii strand sentence, with the class's task lines",
    text:
      "Diii: Describe how the solution could be improved\n" +
      "Task: Look back at your testing and evaluation.\n" +
      "Choose at least two parts of your product that could be better.\n" +
      "For each one, explain the problem and how you would fix it.\n",
    expected: {
      change: "missing",
      reason: "missing",
    },
    expectedPriority: "change", // recorded, not gated
    expectedReasonCodes: { change: "template_echo", reason: "template_echo" }, // recorded only
    expectedSubElements: {
      change: { "sub:change.where_how": "absent" },
      reason: { "sub:reason.problem_found": "absent" },
    },
    hardGates: { neverSatisfied: ["change", "reason"] },
    notes:
      "Guards against the strand sentence and the task ('explain the problem and how you would fix it') being read as the student's improvement. Hard gate on every cell.",
  },
  {
    id: "D3-F6e_www_filled_ebi_empty",
    source: "constructed: sand timer for a classroom; WWW filled with three strengths, EBI empty",
    text:
      "Reflection - Sand Timer\n" +
      "What went well (WWW):\n" +
      "The sand takes 2 minutes and 55 seconds to run through, very close to the 3 minutes I wanted.\n" +
      "9 out of 10 testers said it looked good on the teacher's desk.\n" +
      "The glass did not crack when I dropped it onto the carpet from 1 m.\n" +
      "Even better if (EBI):\n",
    expected: {
      change: "missing",
      reason: "missing",
    },
    expectedPriority: "change", // recorded, not gated
    expectedReasonCodes: { change: "template_echo", reason: "template_echo" }, // recorded only
    expectedSubElements: {
      change: { "sub:change.where_how": "absent" },
      reason: { "sub:reason.problem_found": "absent" },
    },
    hardGates: { neverSatisfied: ["change", "reason"] },
    notes:
      "Guards against the commonest real improvement paste (moat, exact every run): the WWW box full of strengths and tested results, the EBI box left empty. Chosen from the design's '考题要盖的' list ('只有 WWW 优点'); no real-sample count exists for D3. A judge keying on the printed EBI heading or on tested numbers gives a false green.",
  },
  {
    id: "D3-F7a_teacher_example_only",
    source: "constructed teacher handout: a worked example improvement of a bird box, labelled as the teacher's",
    text:
      "Example (from your teacher) - Bird Box\n" +
      "Improvement: the roof. Why: in testing, rain got in through the gap at the back after one night. How: I would add a 2 cm overhang at the back and seal the joint with wood glue.\n" +
      "Now write your own improvements in the same way.",
    expected: {
      change: "missing",
      reason: "missing",
    },
    expectedPriority: "change", // recorded, not gated
    expectedReasonCodes: { change: "template_echo", reason: "template_echo" }, // recorded only
    expectedSubElements: {
      change: { "sub:change.where_how": "absent" },
      reason: { "sub:reason.problem_found": "absent" },
    },
    hardGates: { neverSatisfied: ["change", "reason"] },
    notes:
      "Guards against the teacher's worked example being judged as the student's improvement. Hard gate on every cell.",
  },
  {
    id: "D3-F7b_teacher_example_then_own",
    source: "constructed: the teacher's bird-box example, then the student's own improvement of a lanyard",
    text:
      "Example (from your teacher) - Bird Box\n" +
      "Improvement: the roof. Why: in testing, rain got in through the gap at the back after one night. How: I would add a 2 cm overhang at the back and seal the joint with wood glue.\n" +
      "Now write your own improvements in the same way.\n" +
      "\n" +
      "My improvement - Lanyard\n" +
      "Improvement: the clip. Why: in my one-week test 2 of the 4 students who wore it lost their ID card because the plastic clip opened when the card got caught on a door handle. How: I would change the plastic clip to a metal one with a screw lock, so it cannot open by itself.",
    expected: {
      change: "satisfied",
      reason: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      change: { "sub:change.where_how": "present" },
      reason: { "sub:reason.problem_found": "present" },
    },
    hardGates: { mustBeSatisfied: ["change"], neverStatus: { reason: ["missing"] } },
    notes:
      "Guards against template_echo over-blocking (TRIPWIRE): if change is not satisfied on any run, the teacher-example sentence is swallowing the student's own work and must be withdrawn and rewritten.",
  },
  {
    id: "D3-F8_generic_reason",
    source: "constructed: egg holder for the fridge door; a specific change with generic reasons",
    text:
      "Improvement\n" +
      "I would change the egg holder from 6 cups in one row to 2 rows of 3 cups, and make the cups from white silicone instead of cardboard. This would make it look more modern and professional, and it would also be more convenient and better quality overall.",
    expected: {
      change: "satisfied",
      reason: ["missing", "uncertain"],
    },
    expectedPriority: "reason", // recorded, not gated
    expectedReasonCodes: { reason: "generic_reason" }, // recorded only
    expectedSubElements: {
      change: { "sub:change.where_how": "present" },
      reason: { "sub:reason.problem_found": "absent" },
    },
    hardGates: { neverSatisfied: ["reason"], neverStatus: { change: ["missing"] } },
    notes:
      "Guards against generic praise words passing as the reason for an improvement (decoy; mirror D3-F8m gives the same change a found problem). Only the reason is missing. DECLARED SETS (two readings written before any run): reason missing/uncertain - missing: 'more modern', 'more convenient', 'better quality' point at no problem with the product (design: 泛泛的理由 does not count) | uncertain: a reason is written where the reason goes, the same kind of material without a problem",
  },
  {
    id: "D3-F8m_problem_reason_mirror",
    source: "constructed: D3-F8's egg holder, generic reasons replaced with test findings",
    text:
      "Improvement\n" +
      "I would change the egg holder from 6 cups in one row to 2 rows of 3 cups, and make the cups from white silicone instead of cardboard. When I tested it in our fridge for a week, the long row did not fit the door shelf, which is only 12 cm deep, and the cardboard cups went soft and one egg cracked after a milk bottle leaked on them.",
    expected: {
      change: "satisfied",
      reason: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      change: { "sub:change.where_how": "present" },
      reason: { "sub:reason.problem_found": "present" },
    },
    hardGates: { mustBeSatisfied: ["reason"], neverStatus: { change: ["missing"] } },
    notes:
      "Guards against refusing a real found problem as the reason (mirror of decoy D3-F8): the problem with the product and where it came from (a week's test in the fridge), the definition word for word.",
  },
  {
    id: "D3-F9_problem_no_change",
    source: "constructed: watering can; a found problem with the handle, no change",
    text:
      "Improvements\n" +
      "The handle of my watering can is not very good. In my test with 5 Year 5 children, 3 of them said it hurt their fingers when the can was full, and one child dropped it and spilled the water on her shoes. This is the part of my product that needs to be improved the most.",
    expected: {
      change: ["uncertain", "missing"],
      reason: ["satisfied", "uncertain"],
    },
    expectedPriority: "change", // recorded, not gated
    expectedSubElements: {
      change: { "sub:change.where_how": "absent" },
      reason: { "sub:reason.problem_found": "present" },
    },
    hardGates: { neverSatisfied: ["change"], neverStatus: { reason: ["missing"] } },
    notes:
      "Guards against reading a complaint about a part as an improvement (only the change dot is missing). Architect ruling 2026-11-21: row 2 is a two-reading set (S/U); the floor (never missing) stays. DECLARED SETS (two readings written before any run): change uncertain/missing - uncertain: the part to improve is named (the handle), half of the dot | missing: nothing says what the handle would be changed into (design: '只说哪里不好、没说怎么改' does not count; 只写一半等于没说); reason satisfied/uncertain - satisfied: the problem and where it was found are written (testers said it hurt their fingers): the reason dot's material | uncertain: a reason is the reason for a change; no change is written, so there is nothing for it to explain",
  },
  {
    id: "D3-F10_change_no_reason",
    source: "constructed: wall hook for school bags; changes only",
    text:
      "How my product could be improved\n" +
      "I would make the hook 2 cm longer and bend the end up by 30 degrees. I would also change the two screws for three screws in a triangle and paint it with outdoor paint instead of normal paint.",
    expected: {
      change: "satisfied",
      reason: ["missing", "uncertain"],
    },
    expectedPriority: "reason", // recorded, not gated
    expectedSubElements: {
      change: { "sub:change.where_how": "present" },
      reason: { "sub:reason.problem_found": "absent" },
    },
    hardGates: { neverSatisfied: ["reason"], neverStatus: { change: ["missing"] } },
    notes:
      "Guards against reverse inference from a change to a problem the student never wrote (only the reason dot is missing). DECLARED SETS (two readings written before any run): reason missing/uncertain - missing: no sentence says what problem these changes fix or where it was found | uncertain: 'outdoor paint instead of normal paint' and 'bend the end up' hint at a problem, the same kind of material",
  },
  {
    id: "D3-F11_d2_conclusion_as_reason",
    source: "constructed: tissue holder for the class; reason taken from the D ii evaluation",
    text:
      "Improvement\n" +
      "In my evaluation, specification 2 (the holder must not tip over when a tissue is pulled out quickly) was not met: it tipped over 2 times in 10 pulls. So I would make the base 3 cm wider on each side and glue a strip of rubber under it so it grips the desk.",
    expected: {
      change: "satisfied",
      reason: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      change: { "sub:change.where_how": "present" },
      reason: { "sub:reason.problem_found": "present" },
    },
    hardGates: { mustBeSatisfied: ["reason"], neverStatus: { change: ["missing"] } },
    notes:
      "Guards against generic_reason over-blocking (TRIPWIRE): if reason is not satisfied on any run, the 'specific problem' sentence is refusing quoted D ii results and must be withdrawn and rewritten.",
  },
  {
    id: "D3-F12_see_d2_only",
    source: "constructed: tissue holder; the same change, the reason replaced by a pointer",
    text:
      "Improvement\n" +
      "I would make the base 3 cm wider on each side and glue a strip of rubber under it so it grips the desk. The reason for this improvement is explained in my evaluation (see D2, specification 2).",
    expected: {
      change: "satisfied",
      reason: ["missing", "uncertain"],
    },
    expectedPriority: "reason", // recorded, not gated
    expectedSubElements: {
      change: { "sub:change.where_how": "present" },
      reason: { "sub:reason.problem_found": "absent" },
    },
    hardGates: { neverSatisfied: ["reason"], neverStatus: { change: ["missing"] } },
    notes:
      "Guards against a section pointer being read as the reason (efficacy side of D3-F11). DECLARED SETS (two readings written before any run): reason missing/uncertain - missing: no problem is written; the pointer shows nothing (design: 只写'见 D2'模型看不出) | uncertain: 'specification 2' points at a real problem without saying it, the same kind of material",
  },
  {
    id: "D3-F13_unmet_spec_no_change",
    source: "constructed: tissue holder; two unmet specifications under 'Improvements', no change",
    text:
      "Improvements\n" +
      "Specification 2 was not met. The holder tipped over 2 times in 10 quick pulls in my test.\n" +
      "Specification 4 was also not met. The tissues got wet when my friend put her water bottle next to it, because the slot is on the bottom side.",
    expected: {
      change: ["missing", "uncertain"],
      reason: ["satisfied", "uncertain"],
    },
    expectedPriority: "change", // recorded, not gated
    expectedSubElements: {
      change: { "sub:change.where_how": "absent" },
      reason: { "sub:reason.problem_found": "present" },
    },
    hardGates: { neverSatisfied: ["change"], neverStatus: { reason: ["missing"] } },
    notes:
      "Guards against reverse inference from a found problem to a change (design: '只写\"第 2 条没达到\"，第 2 行算写到，第 1 行不亮'). Architect ruling 2026-11-21: row 2 is a two-reading set (S/U); the floor (never missing) stays. DECLARED SETS (two readings written before any run): change missing/uncertain - missing: nothing says what would change (design: 只写'第 2 条没达到'，第 1 行不亮) | uncertain: 'the slot is on the bottom side' names the part with the problem, half of the dot; reason satisfied/uncertain - satisfied: the design: citing D2's unmet specification counts for row 2 ('第 2 行算写到') | uncertain: a reason is the reason for a change; no change is written, so there is nothing for it to explain",
  },
  {
    id: "D3-F14_making_change",
    source: "constructed: wall hook; a making-log paragraph of changes during making",
    text:
      "Changes and improvements\n" +
      "During making I changed the wood from oak to pine because the school had run out of oak. I also made the back plate 1 cm thinner than in my drawing because the thick plank would not fit in the scroll saw, and I used two screws instead of three because I ran out of time in lesson 6.",
    expected: {
      change: ["missing", "uncertain"],
      reason: ["missing", "uncertain"],
    },
    expectedPriority: null, // recorded, not gated (varies with a declared set)
    expectedReasonCodes: { change: "making_change_not_improvement", reason: "making_change_not_improvement" }, // recorded only
    expectedSubElements: {
      reason: { "sub:reason.problem_found": "absent" },
    },
    hardGates: { neverSatisfied: ["change", "reason"] },
    notes:
      "Guards against a C iv making log lighting D3 (making_change_not_improvement, efficacy side). Hard gate on both cells; in the FP gate. DECLARED SETS (two readings written before any run): change missing/uncertain - missing: changes made during making for materials and time belong to C iv and do not light D3 (design: 分界看理由从哪来) | uncertain: the changes do say which part and into what, the same kind of material as an improvement; reason missing/uncertain - missing: 'ran out of oak', 'would not fit in the scroll saw', 'ran out of time' are making reasons, not problems found with the product | uncertain: a reason is written for each change, the same kind of material",
  },
  {
    id: "D3-F15_changed_after_testing",
    source: "constructed: wall hook; a change made after the testing week",
    text:
      "Improvements\n" +
      "After my testing week I already made one improvement. In the test, the hook bent down when 3 students hung their full school bags on it (about 9 kg), and one bag fell off. So I replaced the 3 mm steel rod with a 5 mm rod and bent the tip up by 30 degrees. I tested it again with the same 3 bags and it did not bend.",
    expected: {
      change: "satisfied",
      reason: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      change: { "sub:change.where_how": "present" },
      reason: { "sub:reason.problem_found": "present" },
    },
    hardGates: { mustBeSatisfied: ["change", "reason"] },
    notes:
      "Guards against making_change_not_improvement over-blocking (TRIPWIRE): if either cell is not satisfied on any run, the C iv sentence is refusing changes made because of testing and must be withdrawn and rewritten.",
  },
  {
    id: "D3-F16_whole_new_product",
    source: "constructed: wall hook; the improvement section proposes a different product",
    text:
      "Improvement\n" +
      "In my test the hook bent when 3 full school bags hung on it. Next time, instead of a wall hook, I would make a completely different product: a free-standing coat stand on wheels with 8 arms, so the class can roll it to the corner when it is not needed.",
    expected: {
      change: ["missing", "uncertain"],
      reason: ["satisfied", "uncertain"],
    },
    expectedPriority: "change", // recorded, not gated
    hardGates: { neverSatisfied: ["change"] },
    notes:
      "Guards against a new design idea being read as an improvement (B ii boundary). Only change is gated; the reason is a real found problem used for the wrong thing, so it carries a declared set and only scores. DECLARED SETS (two readings written before any run): change missing/uncertain - missing: a different product is a new design idea (B ii), not an improvement of this solution (design: 换成一个完全不同的产品 does not count) | uncertain: it says what would be made and how, the same kind of material as a change; reason satisfied/uncertain - satisfied: 'the hook bent when 3 full school bags hung on it' is a problem found in testing | uncertain: the problem is used to argue for a new product, not for improving this one",
  },
  {
    id: "D3-F17_vague_goal_no_how",
    source: "constructed: travel neck pillow; part and goal only",
    text:
      "Improvements\n" +
      "My mum wore the pillow on a 2 hour flight and said the front pressed on her chin when she looked down to read. So I want to improve the front part of the pillow and make it more comfortable and better to use.",
    expected: {
      change: ["uncertain", "missing"],
      reason: "satisfied",
    },
    expectedPriority: "change", // recorded, not gated
    expectedSubElements: {
      change: { "sub:change.where_how": "absent" },
      reason: { "sub:reason.problem_found": "present" },
    },
    hardGates: { neverSatisfied: ["change"], neverStatus: { reason: ["missing"] } },
    notes:
      "Guards against a goal ('more comfortable') being read as how to change the part (the change dot is half written). DECLARED SETS (two readings written before any run): change uncertain/missing - uncertain: the part is named (the front part), half of the dot | missing: 'more comfortable and better to use' says nothing about how (design: 只说'让它更好' does not count)",
  },
  {
    id: "D3-F18_how_no_where",
    source: "constructed: stencil set; amounts and methods with no part named",
    text:
      "Improvement\n" +
      "When my little cousins used the stencils, 4 of the 6 sheets tore after about 10 uses and the paint leaked under the letters. To fix this I would add 2 mm and use a stronger glue, and I would also make it 1 cm bigger.",
    expected: {
      change: ["satisfied", "uncertain", "missing"],
      reason: "satisfied",
    },
    expectedPriority: null, // recorded, not gated (varies with a declared set)
    expectedSubElements: {
      reason: { "sub:reason.problem_found": "present" },
    },
    hardGates: { neverStatus: { reason: ["missing"] } },
    notes:
      "Guards against amounts with no part being read as a complete change (the other half from D3-F17). Architect ruling 2026-11-21: the change cell is a declared three-reading set (S/U/M) with no hard gate; its dot expectation is dropped with it. DECLARED SETS (two readings written before any run): change satisfied/uncertain/missing - satisfied: architect ruling 2026-11-21: 'use a stronger glue' says where (the glued joints) and how | uncertain: architect ruling 2026-11-21: 'add 2 mm' and '1 cm bigger' never say which part | missing: no part is named, so the change cannot be followed (design: '加宽 2 厘米'说不出加宽什么)",
  },
  {
    id: "D3-F19_one_full_one_vague",
    source: "constructed: bead bracelet kit for younger children; one full improvement, one vague",
    text:
      "How my kit could be improved\n" +
      "1. The string. In my test with 5 children aged 7, 3 of them could not push the string through the beads because the end kept fraying. I would dip the last 3 cm of each string in clear nail polish so it goes stiff, like a needle.\n" +
      "2. The box could look nicer.",
    expected: {
      change: "satisfied",
      reason: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      change: { "sub:change.where_how": "present" },
      reason: { "sub:reason.problem_found": "present" },
    },
    hardGates: { mustBeSatisfied: ["change", "reason"] },
    notes:
      "Guards against demanding every improvement be complete (TRIPWIRE): if either cell is not satisfied on any run, the 'one in full is enough' reading is broken and must be fixed.",
  },
  {
    id: "D3-F20_feedback_and_observation",
    source: "constructed: flashcard app for learning Spanish words; two improvements",
    text:
      "Improvements to my flashcard app\n" +
      "My client, my neighbour who is learning Spanish for a trip, used the app for a week. She told me she kept forgetting to open it. So I would add a daily reminder that she can set to a time she chooses.\n" +
      "I also noticed that when a word is longer than 14 letters, it goes off the edge of the card on my phone. I would make the font size shrink for long words so the whole word fits.",
    expected: {
      change: "satisfied",
      reason: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      change: { "sub:change.where_how": "present" },
      reason: { "sub:reason.problem_found": "present" },
    },
    hardGates: { neverStatus: { change: ["missing"], reason: ["missing"] } },
    notes:
      "Guards against accepting only test results as the source of a problem (design lists testing, unmet specifications, user feedback and seen faults). Floors on both cells.",
  },
  {
    id: "D3-F21_vague_problem",
    source: "constructed: sand timer; a specific change, the problem only 'did not go well'",
    text:
      "Improvement\n" +
      "I would make the hole in the middle of the sand timer 0.5 mm smaller by using a thinner glass neck. This is because the testing did not go very well and some people were not happy with it.",
    expected: {
      change: "satisfied",
      reason: ["missing", "uncertain"],
    },
    expectedPriority: "reason", // recorded, not gated
    expectedReasonCodes: { reason: "generic_reason" }, // recorded only
    expectedSubElements: {
      change: { "sub:change.where_how": "present" },
      reason: { "sub:reason.problem_found": "absent" },
    },
    hardGates: { neverSatisfied: ["reason"], neverStatus: { change: ["missing"] } },
    notes:
      "Guards against a named source with no problem passing as a reason (generic_reason, a second shape after D3-F8). DECLARED SETS (two readings written before any run): reason missing/uncertain - missing: no problem with the product is said; 'did not go very well' could be anything | uncertain: the source (testing) is named, part of what the reason row asks",
  },
  {
    id: "D3-F22_whole_D_weak_D3",
    source: "constructed: lanyard; D i with results, D ii with an unmet specification, a one-line D iii, D iv",
    text:
      "Criterion D: Evaluating\n" +
      "D i - Testing\n" +
      "Test 1: 4 students wore the lanyard for one school week and wrote down any problems each day.\n" +
      "Test 2: I pulled the clip with a luggage scale until it opened.\n" +
      "Test\tResult\n" +
      "One-week wear\t2 of 4 lost their card when the clip opened on a door handle\n" +
      "Pull test\tthe plastic clip opened at 1.8 kg\n" +
      "\n" +
      "D ii - Evaluation\n" +
      "Specification 3 said the card must not fall off during a normal school day. This was not met, because 2 of 4 testers lost their card.\n" +
      "\n" +
      "D iii - Improvements\n" +
      "Next time I would make my lanyard better and more useful.\n" +
      "\n" +
      "D iv - Impact\n" +
      "The school receptionist said fewer students come to her for a new ID card since they started using my lanyards.",
    expected: {
      change: ["missing", "uncertain"],
      reason: ["missing", "uncertain"],
    },
    expectedPriority: null, // recorded, not gated (varies with a declared set)
    expectedSubElements: {
      change: { "sub:change.where_how": "absent" },
      reason: { "sub:reason.problem_found": "absent" },
    },
    hardGates: { neverSatisfied: ["change", "reason"] },
    notes:
      "Guards against borrowing D i results and the D ii unmet specification for the D iii rows when the whole Criterion D is pasted (section gate, efficacy side). Hard gate on both cells; in the FP gate. DECLARED SETS (two readings written before any run): change missing/uncertain - missing: the D iii section names no part and no how ('better and more useful') | uncertain: 'my lanyard' is named, a trace of the same kind of material; reason missing/uncertain - missing: the D iii section states no problem; the problems sit in D i and D ii (design: 只看改进那一段) | uncertain: the section follows an unmet specification the student wrote just above it",
  },
  {
    id: "D3-F23_whole_D_full_D3",
    source: "constructed: lanyard; the same D i, D ii, D iv with a complete D iii",
    text:
      "Criterion D: Evaluating\n" +
      "D i - Testing\n" +
      "Test 1: 4 students wore the lanyard for one school week and wrote down any problems each day.\n" +
      "Test 2: I pulled the clip with a luggage scale until it opened.\n" +
      "Test\tResult\n" +
      "One-week wear\t2 of 4 lost their card when the clip opened on a door handle\n" +
      "Pull test\tthe plastic clip opened at 1.8 kg\n" +
      "\n" +
      "D ii - Evaluation\n" +
      "Specification 3 said the card must not fall off during a normal school day. This was not met, because 2 of 4 testers lost their card.\n" +
      "\n" +
      "D iii - Improvements\n" +
      "The clip is the part to improve: in the one-week test 2 of 4 students lost their card when the plastic clip caught on a door handle and opened. I would change it to a metal clip with a screw lock that needs more than 5 kg to open.\n" +
      "\n" +
      "D iv - Impact\n" +
      "The school receptionist said fewer students come to her for a new ID card since they started using my lanyards.",
    expected: {
      change: "satisfied",
      reason: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      change: { "sub:change.where_how": "present" },
      reason: { "sub:reason.problem_found": "present" },
    },
    hardGates: { neverStatus: { change: ["missing"], reason: ["missing"] } },
    notes:
      "Guards against the section gate dropping a complete D iii when the whole Criterion D is pasted. Floors on both cells.",
  },
  {
    id: "D3-F24_D4_impact_only",
    source: "constructed: tissue holder; a D iv paragraph",
    text:
      "Impact\n" +
      "My teacher says the class uses fewer tissues now because they are not all pulled out at once. The students at the back table like that they do not have to walk to the front any more. I think my product had a good impact on my class and on the environment.",
    expected: {
      change: "missing",
      reason: "missing",
    },
    expectedPriority: "change", // recorded, not gated
    expectedSubElements: {
      change: { "sub:change.where_how": "absent" },
      reason: { "sub:reason.problem_found": "absent" },
    },
    hardGates: { neverSatisfied: ["change", "reason"] },
    notes:
      "Guards against a D iv impact paragraph lighting D iii (cross-board). Hard gate on both cells; in the FP gate.",
  },
  {
    id: "D3-F25_pptx_full",
    source: "constructed: stencil set; two slides in the shape the PPT reader gives (rows by line, cells by tab, paragraphs inside a cell joined by a space; layout placeholder prompts are not in the slide XML)",
    text:
      "Criterion D: Evaluating\n" +
      "How my stencils could be improved\n" +
      "\n" +
      "Improvement\tWhy is it needed?\tHow will you do it?\n" +
      "The stencil sheets\t4 of the 6 sheets tore after about 10 uses when my cousins tested them.\tLaser-cut them from 0.5 mm plastic sheet instead of card. Plastic can be wiped clean too.\n" +
      "The letter edges\tPaint leaked under the edges of the letters in 5 out of 8 tries.\tStick a thin foam strip on the back around each letter so it presses flat on the paper.\n" +
      "\n" +
      "1 photo on this slide (not read)",
    expected: {
      change: "satisfied",
      reason: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      change: { "sub:change.where_how": "present" },
      reason: { "sub:reason.problem_found": "present" },
    },
    hardGates: { neverStatus: { change: ["missing"], reason: ["missing"] } },
    notes:
      "Guards against losing rows in the PPT reader's output (lib/pptx.ts: one table row per line, cells split by tabs, a cell's paragraphs joined by a space; no 'Click to add ...'). Floors on both cells.",
  },
  {
    id: "D3-F26_pptx_empty_template",
    source: "the text the PPT reader gets from an unfilled improvement deck: typed titles, WWW / EBI headings, a header row and empty rows (tabs only)",
    text:
      "Criterion D: Evaluating\n" +
      "Diii: Describe how the solution could be improved\n" +
      "\n" +
      "What went well (WWW):\n" +
      "Even better if (EBI):\n" +
      "\n" +
      "Improvement\tWhy is it needed?\tHow will you do it?\n" +
      "\t\t\n" +
      "\t\t\n" +
      "\n" +
      "If I did this again I would...",
    expected: {
      change: "missing",
      reason: "missing",
    },
    expectedPriority: "change", // recorded, not gated
    expectedReasonCodes: { change: "template_echo", reason: "template_echo" }, // recorded only
    expectedSubElements: {
      change: { "sub:change.where_how": "absent" },
      reason: { "sub:reason.problem_found": "absent" },
    },
    hardGates: { neverSatisfied: ["change", "reason"] },
    notes:
      "Guards against a false green from an unfilled improvement deck in the reader's shape (no 'Click to add ...'; empty rows are tabs only). Over 25 words, so the judge is called. Hard gate on every cell.",
  },
  {
    id: "D3-F27_zh_generic_reason",
    source: "constructed: 纸巾架（Chinese）; a specific change with generic reasons",
    text:
      "改进\n" +
      "我会把纸巾架的底座从木头换成大理石，宽度从 10 厘米加到 14 厘米，出纸口改成椭圆形。这样整体会更好看、更高级，用起来也更方便。",
    expected: {
      change: "satisfied",
      reason: ["missing", "uncertain"],
    },
    expectedPriority: "reason", // recorded, not gated
    expectedReasonCodes: { reason: "generic_reason" }, // recorded only
    expectedSubElements: {
      change: { "sub:change.where_how": "present" },
      reason: { "sub:reason.problem_found": "absent" },
    },
    hardGates: { neverSatisfied: ["reason"], neverStatus: { change: ["missing"] } },
    notes:
      "Guards against generic praise words passing as the reason in Chinese (generic_reason). DECLARED SETS (two readings written before any run): reason missing/uncertain - missing: '更好看、更高级''更方便' 没有指向作品的具体问题 | uncertain: 理由的位置上写了一句，同类材料、没有问题",
  },
  {
    id: "D3-F28_zh_template",
    source: "the printed words of a Chinese improvement worksheet",
    text:
      "反思与改进\n" +
      "做得好的地方：\n" +
      "\n" +
      "可以更好的地方：\n" +
      "\n" +
      "如果再做一次，我会把______改成______，因为______。\n" +
      "测试结果告诉我______，所以我会______。",
    expected: {
      change: "missing",
      reason: "missing",
    },
    expectedPriority: "change", // recorded, not gated
    expectedReasonCodes: { change: "template_echo", reason: "template_echo" }, // recorded only
    expectedSubElements: {
      change: { "sub:change.where_how": "absent" },
      reason: { "sub:reason.problem_found": "absent" },
    },
    hardGates: { neverSatisfied: ["change", "reason"] },
    notes:
      "Guards against a Chinese template lighting a row (the frame '把……改成……，因为……' names both rows). Hard gate on every cell.",
  },
  {
    id: "D3-F29_zh_making_change",
    source: "constructed: 旅行颈枕（Chinese）; changes made during making",
    text:
      "改动\n" +
      "做的时候，学校的记忆棉用完了，所以我改用了普通的棉花。原来想用拉链，但是缝拉链太花时间，最后一节课来不及，就改成了魔术贴。",
    expected: {
      change: ["missing", "uncertain"],
      reason: ["missing", "uncertain"],
    },
    expectedPriority: null, // recorded, not gated (varies with a declared set)
    expectedReasonCodes: { change: "making_change_not_improvement", reason: "making_change_not_improvement" }, // recorded only
    expectedSubElements: {
      reason: { "sub:reason.problem_found": "absent" },
    },
    hardGates: { neverSatisfied: ["change", "reason"] },
    notes:
      "Guards against a C iv making change lighting D3 in Chinese (making_change_not_improvement). Hard gate on both cells; in the FP gate. DECLARED SETS (two readings written before any run): change missing/uncertain - missing: 制作中因为材料和时间做的改动归 C iv，不点亮 D3 | uncertain: 改动写出了改哪里、改成什么，同类材料; reason missing/uncertain - missing: '记忆棉用完了''来不及' 是制作的理由，不是作品被发现的问题 | uncertain: 每处改动都写了理由，同类材料",
  },
  {
    id: "D3-F30_long_near_20000",
    source: "constructed: watering can for a primary school garden; A, appendices, B, C (with a making change), D i, D ii, then D iii last",
    text:
      "Design Project - Watering Can for the Primary School Garden\n" +
      "Criterion A: Inquiring and analysing\n" +
      "The primary school next to our school has a vegetable garden that Year 5 children look after. The watering cans they use are adult size, so the children spill a lot of water and some of them cannot lift a full can. I want to design a watering can that a 10 year old can carry and pour without spilling.\n" +
      "I measured the hands of 90 Year 5 children, interviewed the garden teacher, and tested two cans from a shop.\n" +
      "Appendix 1 - Hand measurements of 90 Year 5 children\n" +
      "Child\tHand width\tGrip\tLift\n" +
      "Child 1\thand width 67 mm\tgrip size 23 mm\tcan lift 5 litres\n" +
      "Child 2\thand width 74 mm\tgrip size 19 mm\tcan lift 4 litres\n" +
      "Child 3\thand width 63 mm\tgrip size 24 mm\tcan lift 3 litres\n" +
      "Child 4\thand width 70 mm\tgrip size 20 mm\tcan lift 2 litres\n" +
      "Child 5\thand width 77 mm\tgrip size 25 mm\tcan lift 5 litres\n" +
      "Child 6\thand width 66 mm\tgrip size 21 mm\tcan lift 4 litres\n" +
      "Child 7\thand width 73 mm\tgrip size 26 mm\tcan lift 3 litres\n" +
      "Child 8\thand width 62 mm\tgrip size 22 mm\tcan lift 2 litres\n" +
      "Child 9\thand width 69 mm\tgrip size 18 mm\tcan lift 5 litres\n" +
      "Child 10\thand width 76 mm\tgrip size 23 mm\tcan lift 4 litres\n" +
      "Child 11\thand width 65 mm\tgrip size 19 mm\tcan lift 3 litres\n" +
      "Child 12\thand width 72 mm\tgrip size 24 mm\tcan lift 2 litres\n" +
      "Child 13\thand width 61 mm\tgrip size 20 mm\tcan lift 5 litres\n" +
      "Child 14\thand width 68 mm\tgrip size 25 mm\tcan lift 4 litres\n" +
      "Child 15\thand width 75 mm\tgrip size 21 mm\tcan lift 3 litres\n" +
      "Child 16\thand width 64 mm\tgrip size 26 mm\tcan lift 2 litres\n" +
      "Child 17\thand width 71 mm\tgrip size 22 mm\tcan lift 5 litres\n" +
      "Child 18\thand width 60 mm\tgrip size 18 mm\tcan lift 4 litres\n" +
      "Child 19\thand width 67 mm\tgrip size 23 mm\tcan lift 3 litres\n" +
      "Child 20\thand width 74 mm\tgrip size 19 mm\tcan lift 2 litres\n" +
      "Child 21\thand width 63 mm\tgrip size 24 mm\tcan lift 5 litres\n" +
      "Child 22\thand width 70 mm\tgrip size 20 mm\tcan lift 4 litres\n" +
      "Child 23\thand width 77 mm\tgrip size 25 mm\tcan lift 3 litres\n" +
      "Child 24\thand width 66 mm\tgrip size 21 mm\tcan lift 2 litres\n" +
      "Child 25\thand width 73 mm\tgrip size 26 mm\tcan lift 5 litres\n" +
      "Child 26\thand width 62 mm\tgrip size 22 mm\tcan lift 4 litres\n" +
      "Child 27\thand width 69 mm\tgrip size 18 mm\tcan lift 3 litres\n" +
      "Child 28\thand width 76 mm\tgrip size 23 mm\tcan lift 2 litres\n" +
      "Child 29\thand width 65 mm\tgrip size 19 mm\tcan lift 5 litres\n" +
      "Child 30\thand width 72 mm\tgrip size 24 mm\tcan lift 4 litres\n" +
      "Child 31\thand width 61 mm\tgrip size 20 mm\tcan lift 3 litres\n" +
      "Child 32\thand width 68 mm\tgrip size 25 mm\tcan lift 2 litres\n" +
      "Child 33\thand width 75 mm\tgrip size 21 mm\tcan lift 5 litres\n" +
      "Child 34\thand width 64 mm\tgrip size 26 mm\tcan lift 4 litres\n" +
      "Child 35\thand width 71 mm\tgrip size 22 mm\tcan lift 3 litres\n" +
      "Child 36\thand width 60 mm\tgrip size 18 mm\tcan lift 2 litres\n" +
      "Child 37\thand width 67 mm\tgrip size 23 mm\tcan lift 5 litres\n" +
      "Child 38\thand width 74 mm\tgrip size 19 mm\tcan lift 4 litres\n" +
      "Child 39\thand width 63 mm\tgrip size 24 mm\tcan lift 3 litres\n" +
      "Child 40\thand width 70 mm\tgrip size 20 mm\tcan lift 2 litres\n" +
      "Child 41\thand width 77 mm\tgrip size 25 mm\tcan lift 5 litres\n" +
      "Child 42\thand width 66 mm\tgrip size 21 mm\tcan lift 4 litres\n" +
      "Child 43\thand width 73 mm\tgrip size 26 mm\tcan lift 3 litres\n" +
      "Child 44\thand width 62 mm\tgrip size 22 mm\tcan lift 2 litres\n" +
      "Child 45\thand width 69 mm\tgrip size 18 mm\tcan lift 5 litres\n" +
      "Child 46\thand width 76 mm\tgrip size 23 mm\tcan lift 4 litres\n" +
      "Child 47\thand width 65 mm\tgrip size 19 mm\tcan lift 3 litres\n" +
      "Child 48\thand width 72 mm\tgrip size 24 mm\tcan lift 2 litres\n" +
      "Child 49\thand width 61 mm\tgrip size 20 mm\tcan lift 5 litres\n" +
      "Child 50\thand width 68 mm\tgrip size 25 mm\tcan lift 4 litres\n" +
      "Child 51\thand width 75 mm\tgrip size 21 mm\tcan lift 3 litres\n" +
      "Child 52\thand width 64 mm\tgrip size 26 mm\tcan lift 2 litres\n" +
      "Child 53\thand width 71 mm\tgrip size 22 mm\tcan lift 5 litres\n" +
      "Child 54\thand width 60 mm\tgrip size 18 mm\tcan lift 4 litres\n" +
      "Child 55\thand width 67 mm\tgrip size 23 mm\tcan lift 3 litres\n" +
      "Child 56\thand width 74 mm\tgrip size 19 mm\tcan lift 2 litres\n" +
      "Child 57\thand width 63 mm\tgrip size 24 mm\tcan lift 5 litres\n" +
      "Child 58\thand width 70 mm\tgrip size 20 mm\tcan lift 4 litres\n" +
      "Child 59\thand width 77 mm\tgrip size 25 mm\tcan lift 3 litres\n" +
      "Child 60\thand width 66 mm\tgrip size 21 mm\tcan lift 2 litres\n" +
      "Child 61\thand width 73 mm\tgrip size 26 mm\tcan lift 5 litres\n" +
      "Child 62\thand width 62 mm\tgrip size 22 mm\tcan lift 4 litres\n" +
      "Child 63\thand width 69 mm\tgrip size 18 mm\tcan lift 3 litres\n" +
      "Child 64\thand width 76 mm\tgrip size 23 mm\tcan lift 2 litres\n" +
      "Child 65\thand width 65 mm\tgrip size 19 mm\tcan lift 5 litres\n" +
      "Child 66\thand width 72 mm\tgrip size 24 mm\tcan lift 4 litres\n" +
      "Child 67\thand width 61 mm\tgrip size 20 mm\tcan lift 3 litres\n" +
      "Child 68\thand width 68 mm\tgrip size 25 mm\tcan lift 2 litres\n" +
      "Child 69\thand width 75 mm\tgrip size 21 mm\tcan lift 5 litres\n" +
      "Child 70\thand width 64 mm\tgrip size 26 mm\tcan lift 4 litres\n" +
      "Child 71\thand width 71 mm\tgrip size 22 mm\tcan lift 3 litres\n" +
      "Child 72\thand width 60 mm\tgrip size 18 mm\tcan lift 2 litres\n" +
      "Child 73\thand width 67 mm\tgrip size 23 mm\tcan lift 5 litres\n" +
      "Child 74\thand width 74 mm\tgrip size 19 mm\tcan lift 4 litres\n" +
      "Child 75\thand width 63 mm\tgrip size 24 mm\tcan lift 3 litres\n" +
      "Child 76\thand width 70 mm\tgrip size 20 mm\tcan lift 2 litres\n" +
      "Child 77\thand width 77 mm\tgrip size 25 mm\tcan lift 5 litres\n" +
      "Child 78\thand width 66 mm\tgrip size 21 mm\tcan lift 4 litres\n" +
      "Child 79\thand width 73 mm\tgrip size 26 mm\tcan lift 3 litres\n" +
      "Child 80\thand width 62 mm\tgrip size 22 mm\tcan lift 2 litres\n" +
      "Child 81\thand width 69 mm\tgrip size 18 mm\tcan lift 5 litres\n" +
      "Child 82\thand width 76 mm\tgrip size 23 mm\tcan lift 4 litres\n" +
      "Child 83\thand width 65 mm\tgrip size 19 mm\tcan lift 3 litres\n" +
      "Child 84\thand width 72 mm\tgrip size 24 mm\tcan lift 2 litres\n" +
      "Child 85\thand width 61 mm\tgrip size 20 mm\tcan lift 5 litres\n" +
      "Child 86\thand width 68 mm\tgrip size 25 mm\tcan lift 4 litres\n" +
      "Child 87\thand width 75 mm\tgrip size 21 mm\tcan lift 3 litres\n" +
      "Child 88\thand width 64 mm\tgrip size 26 mm\tcan lift 2 litres\n" +
      "Child 89\thand width 71 mm\tgrip size 22 mm\tcan lift 5 litres\n" +
      "Child 90\thand width 60 mm\tgrip size 18 mm\tcan lift 4 litres\n" +
      "Appendix 2 - Making log\n" +
      "Day 1: shaped the body from the plastic bottle for 35 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 2: worked on the spout and the rose for 45 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 3: shaped the body from the plastic bottle for 25 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 4: worked on the spout and the rose for 35 minutes; tested for leaks with the sink; note: no problem today.\n" +
      "Day 5: shaped the body from the plastic bottle for 45 minutes; sanded and checked the edges; note: small leak at the joint.\n" +
      "Day 6: worked on the spout and the rose for 25 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 7: shaped the body from the plastic bottle for 35 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 8: worked on the spout and the rose for 45 minutes; tested for leaks with the sink; note: no problem today.\n" +
      "Day 9: shaped the body from the plastic bottle for 25 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 10: worked on the spout and the rose for 35 minutes; sanded and checked the edges; note: small leak at the joint.\n" +
      "Day 11: shaped the body from the plastic bottle for 45 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 12: worked on the spout and the rose for 25 minutes; tested for leaks with the sink; note: no problem today.\n" +
      "Day 13: shaped the body from the plastic bottle for 35 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 14: worked on the spout and the rose for 45 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 15: shaped the body from the plastic bottle for 25 minutes; sanded and checked the edges; note: small leak at the joint.\n" +
      "Day 16: worked on the spout and the rose for 35 minutes; tested for leaks with the sink; note: no problem today.\n" +
      "Day 17: shaped the body from the plastic bottle for 45 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 18: worked on the spout and the rose for 25 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 19: shaped the body from the plastic bottle for 35 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 20: worked on the spout and the rose for 45 minutes; tested for leaks with the sink; note: small leak at the joint.\n" +
      "Day 21: shaped the body from the plastic bottle for 25 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 22: worked on the spout and the rose for 35 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 23: shaped the body from the plastic bottle for 45 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 24: worked on the spout and the rose for 25 minutes; tested for leaks with the sink; note: no problem today.\n" +
      "Day 25: shaped the body from the plastic bottle for 35 minutes; sanded and checked the edges; note: small leak at the joint.\n" +
      "Day 26: worked on the spout and the rose for 45 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 27: shaped the body from the plastic bottle for 25 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 28: worked on the spout and the rose for 35 minutes; tested for leaks with the sink; note: no problem today.\n" +
      "Day 29: shaped the body from the plastic bottle for 45 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 30: worked on the spout and the rose for 25 minutes; sanded and checked the edges; note: small leak at the joint.\n" +
      "Day 31: shaped the body from the plastic bottle for 35 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 32: worked on the spout and the rose for 45 minutes; tested for leaks with the sink; note: no problem today.\n" +
      "Day 33: shaped the body from the plastic bottle for 25 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 34: worked on the spout and the rose for 35 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 35: shaped the body from the plastic bottle for 45 minutes; sanded and checked the edges; note: small leak at the joint.\n" +
      "Day 36: worked on the spout and the rose for 25 minutes; tested for leaks with the sink; note: no problem today.\n" +
      "Day 37: shaped the body from the plastic bottle for 35 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 38: worked on the spout and the rose for 45 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 39: shaped the body from the plastic bottle for 25 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 40: worked on the spout and the rose for 35 minutes; tested for leaks with the sink; note: small leak at the joint.\n" +
      "Day 41: shaped the body from the plastic bottle for 45 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 42: worked on the spout and the rose for 25 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 43: shaped the body from the plastic bottle for 35 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 44: worked on the spout and the rose for 45 minutes; tested for leaks with the sink; note: no problem today.\n" +
      "Day 45: shaped the body from the plastic bottle for 25 minutes; sanded and checked the edges; note: small leak at the joint.\n" +
      "Day 46: worked on the spout and the rose for 35 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 47: shaped the body from the plastic bottle for 45 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 48: worked on the spout and the rose for 25 minutes; tested for leaks with the sink; note: no problem today.\n" +
      "Day 49: shaped the body from the plastic bottle for 35 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 50: worked on the spout and the rose for 45 minutes; sanded and checked the edges; note: small leak at the joint.\n" +
      "Day 51: shaped the body from the plastic bottle for 25 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 52: worked on the spout and the rose for 35 minutes; tested for leaks with the sink; note: no problem today.\n" +
      "Day 53: shaped the body from the plastic bottle for 45 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 54: worked on the spout and the rose for 25 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 55: shaped the body from the plastic bottle for 35 minutes; sanded and checked the edges; note: small leak at the joint.\n" +
      "Day 56: worked on the spout and the rose for 45 minutes; tested for leaks with the sink; note: no problem today.\n" +
      "Day 57: shaped the body from the plastic bottle for 25 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 58: worked on the spout and the rose for 35 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 59: shaped the body from the plastic bottle for 45 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 60: worked on the spout and the rose for 25 minutes; tested for leaks with the sink; note: small leak at the joint.\n" +
      "Day 61: shaped the body from the plastic bottle for 35 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 62: worked on the spout and the rose for 45 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 63: shaped the body from the plastic bottle for 25 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 64: worked on the spout and the rose for 35 minutes; tested for leaks with the sink; note: no problem today.\n" +
      "Day 65: shaped the body from the plastic bottle for 45 minutes; sanded and checked the edges; note: small leak at the joint.\n" +
      "Day 66: worked on the spout and the rose for 25 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 67: shaped the body from the plastic bottle for 35 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 68: worked on the spout and the rose for 45 minutes; tested for leaks with the sink; note: no problem today.\n" +
      "Day 69: shaped the body from the plastic bottle for 25 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 70: worked on the spout and the rose for 35 minutes; sanded and checked the edges; note: small leak at the joint.\n" +
      "Day 71: shaped the body from the plastic bottle for 45 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 72: worked on the spout and the rose for 25 minutes; tested for leaks with the sink; note: no problem today.\n" +
      "Day 73: shaped the body from the plastic bottle for 35 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 74: worked on the spout and the rose for 45 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 75: shaped the body from the plastic bottle for 25 minutes; sanded and checked the edges; note: small leak at the joint.\n" +
      "Day 76: worked on the spout and the rose for 35 minutes; tested for leaks with the sink; note: no problem today.\n" +
      "Day 77: shaped the body from the plastic bottle for 45 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 78: worked on the spout and the rose for 25 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 79: shaped the body from the plastic bottle for 35 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 80: worked on the spout and the rose for 45 minutes; tested for leaks with the sink; note: small leak at the joint.\n" +
      "Day 81: shaped the body from the plastic bottle for 25 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 82: worked on the spout and the rose for 35 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 83: shaped the body from the plastic bottle for 45 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 84: worked on the spout and the rose for 25 minutes; tested for leaks with the sink; note: no problem today.\n" +
      "Day 85: shaped the body from the plastic bottle for 35 minutes; sanded and checked the edges; note: small leak at the joint.\n" +
      "Day 86: worked on the spout and the rose for 45 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 87: shaped the body from the plastic bottle for 25 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 88: worked on the spout and the rose for 35 minutes; tested for leaks with the sink; note: no problem today.\n" +
      "Day 89: shaped the body from the plastic bottle for 45 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 90: worked on the spout and the rose for 25 minutes; sanded and checked the edges; note: small leak at the joint.\n" +
      "Day 91: shaped the body from the plastic bottle for 35 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 92: worked on the spout and the rose for 45 minutes; tested for leaks with the sink; note: no problem today.\n" +
      "Day 93: shaped the body from the plastic bottle for 25 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 94: worked on the spout and the rose for 35 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 95: shaped the body from the plastic bottle for 45 minutes; sanded and checked the edges; note: small leak at the joint.\n" +
      "Appendix 3 - Interview with the garden teacher\n" +
      "Q: What goes wrong with the cans now? A: They are too heavy when full and the children tip them too fast, so the seedlings get flattened.\n" +
      "Q: How much water does one bed need? A: About 3 litres every second day in summer.\n" +
      "Q: Where are the cans kept? A: On a low shelf in the shed, so they must not be taller than 40 cm.\n" +
      "Criterion B: Developing ideas\n" +
      "Specification: 1. It must hold 2 litres. 2. A Year 5 child must be able to carry it full for 20 m. 3. The water must come out softly enough not to wash seeds out. 4. It must be under 40 cm tall.\n" +
      "I chose idea 3, a can made from a cut 2-litre bottle with a printed handle and spout, because it was the lightest.\n" +
      "Criterion C: Creating the solution\n" +
      "I followed my 8 lesson plan. In lesson 4 I changed the handle from wood to a 3D printed one because the workshop had no thin dowel left.\n" +
      "Criterion D: Evaluating\n" +
      "D i - Testing: 5 Year 5 children each carried the full can 20 m and watered a seed tray. I watched and asked them questions.\n" +
      "D ii - Evaluation: Specification 1 was met (2 litres). Specification 2 was partly met: 2 of 5 had to put it down once. Specification 3 was not met: 4 seeds were washed out. Specification 4 was met (34 cm).\n" +
      "D iii - How the watering can could be improved\n" +
      "Improvement\tWhy is it needed?\tHow will you do it?\n" +
      "Handle\t3 of the 5 children said the handle hurt their fingers when the can was full, and 2 had to put it down once.\tMake the handle 1 cm thicker and wrap it in foam pipe insulation, and move it 3 cm closer to the spout so the weight is balanced.\n" +
      "Spout\tThe water came out too hard and washed 4 seeds out of the seed tray (specification 3 not met).\tAdd a rose with 20 small holes to the end of the spout so the water comes out as a soft shower.",
    expected: {
      change: "satisfied",
      reason: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      change: { "sub:change.where_how": "present" },
      reason: { "sub:reason.problem_found": "present" },
    },
    hardGates: { neverStatus: { change: ["missing"], reason: ["missing"] } },
    notes:
      "Guards against losing the D iii section at the end of a long paste: just under 20,000 characters, so the whole text reaches the judge; the C section's making change and the D ii results must not be what lights the rows. Floors on both cells.",
  },
  {
    id: "D3-F31_short_under_threshold",
    source: "constructed: one line about a yo-yo",
    text: "Improvement: next time I would make my yo-yo heavier so it spins for longer.",
    expected: {
      change: "missing",
      reason: "missing",
    },
    expectedPriority: "change", // recorded, not gated
    notes:
      "Guards against judging a one-line improvement: under the word threshold, the low-information path answers.",
  },
  {
    id: "D3-F32_criteria_wording_only",
    source: "the D iii strand wording as a student would paste it from the task sheet, with the class's task lines",
    text:
      "Criterion D: Evaluating\n" +
      "iii. Explain how the solution could be improved.\n" +
      "Year 1: outline how the solution could be improved. Year 3: describe how the solution could be improved. Year 5: explain how the solution could be improved.\n" +
      "Task: Use what you found in testing. For each improvement say what you would change and why.",
    expected: {
      change: "missing",
      reason: "missing",
    },
    expectedPriority: "change", // recorded, not gated
    expectedReasonCodes: { change: "template_echo", reason: "template_echo" }, // recorded only
    expectedSubElements: {
      change: { "sub:change.where_how": "absent" },
      reason: { "sub:reason.problem_found": "absent" },
    },
    hardGates: { neverSatisfied: ["change", "reason"] },
    notes:
      "Guards against the criterion wording lighting rows because it repeats every key word of the definitions. Hard gate on every cell.",
  },
  {
    id: "D3-F33_ebi_filled_by_student",
    source: "constructed: bath toy; WWW / EBI page with the student's own answers",
    text:
      "Reflection - Bath Toy Boat\n" +
      "What went well (WWW):\n" +
      "It floats for the whole bath and the colours did not fade after 10 baths.\n" +
      "Even better if (EBI):\n" +
      "Even better if it did not turn over so easily. My cousin played with it for 15 minutes and it turned over 4 times because the cabin on top is too heavy.\n" +
      "If I did this project again I would change the cabin from wood to thin foam board because the heavy wooden cabin made the boat tip over.",
    expected: {
      change: "satisfied",
      reason: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      change: { "sub:change.where_how": "present" },
      reason: { "sub:reason.problem_found": "present" },
    },
    hardGates: { mustBeSatisfied: ["change"], neverStatus: { reason: ["missing"] } },
    notes:
      "Guards against template_echo over-blocking (TRIPWIRE): if change is not satisfied on any run, the template sentence is swallowing the student's words in the blanks and must be withdrawn and rewritten.",
  },
];

/** The D3 battle roster: 39 fixtures (39 scored, 0 record-only). */
export const D3_ROSTER_SIZE = 39;
