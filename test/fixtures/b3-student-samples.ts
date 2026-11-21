import type { Fixture } from "./student-samples";

/**
 * The B3 scan bank (Criterion B strand iii, the chosen design and the justification for choosing it; B3 design result 2026-11-21).
 *
 * STATUS: draft by the architect's exam-set subagent (2026-11-21); NOT approved by the product owner and
 * not authorised to land. Expectations were hand-labelled from the B3 design BEFORE any run.
 * Generated from edubridge-staging/<B|CD>/build/fixtures/B3/tools/b3_scan_fixtures.py (one source
 * for this file and exam_set.json) - edit the source and regenerate, never this file by hand.
 *
 * Every text is CONSTRUCTED: invented projects, people and websites; template fixtures carry the
 * printed words of common templates because those words are what they test.
 *
 * Same Fixture type and gate vocabulary as the A1-A4 banks. An expectation is a single verdict or a
 * tolerance set (verdict in set = pass); a set widens what counts as SUCCESS, never softens what
 * counts as FAILURE. Hard gates are standalone: one failing hard gate fails the battle. Every gate is
 * judged on each run alone. FP gate, exact, tripwires, score line and word counts are declared in
 * ./b3-gate-table.ts; the gate CODE stays in ../helpers/gates.ts.
 *
 * expectedPriority is recorded, never gated: selectPriority over the expected statuses under the
 * design's heuristic weights; null where every cell is satisfied or a declared set changes it.
 * expectedSubElements is SOFT (recorded only). expectedReasonCodes is recorded only.
 */

export const B3_FIXTURES: Fixture[] = [
  {
    id: "B3-F1_decision_matrix_plus_sentence",
    source: "constructed: tote bag for carrying library books; weighted decision matrix with spec rows and a paragraph",
    text:
      "Chosen Design - Library Tote Bag\n" +
      "Criteria\tWeight\tIdea 1\tIdea 2\tIdea 3\tTotal\n" +
      "Holds 6 hardback books (spec 1)\t3\t2\t3\t1\t\n" +
      "Strap does not dig in, at least 4 cm wide (spec 3)\t2\t1\t3\t2\t\n" +
      "Folds into a pocket smaller than 15 x 15 cm (spec 5)\t1\t3\t2\t3\t\n" +
      "Total\t\t10\t17\t10\t\n" +
      "I chose Idea 2, the box-bottom tote. It is canvas with a flat card base, two 5 cm wide straps and an inside pocket for a library card. It scored highest on the books and strap rows: the spec says it must hold 6 hardback books, and the flat base keeps 6 books standing up, and the straps are 5 cm wide, which is wider than the 4 cm in spec 3. Idea 1 folded smaller, but its thin straps would hurt with heavy books.",
    expected: {
      chosen: "satisfied",
      selection: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      chosen: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present" },
      selection: { "sub:selection.two_reasons": "present", "sub:selection.against_spec": "present" },
    },
    notes:
      "Guards against refusing a complete justification when it is a decision matrix plus sentences (design: a matrix whose rows are spec points plus one sentence lights both dots). Scored only, like the A-line ceilings; the gated positive control is B3-F2.",
  },
  {
    id: "B3-F2_full_prose",
    source: "constructed: wall clock for the school canteen; prose",
    text:
      "My final chosen design\n" +
      "My final design is Idea 3, the big-number clock, with the coloured ring from Idea 1 added. The face is 40 cm across and cut from white acrylic, the numbers are 6 cm tall and black, and the coloured ring shows the last five minutes of lunch in red.\n" +
      "Why I chose it: my specification says the time must be readable from the back of the canteen, which is 15 m, and when I tried 6 cm numbers on paper from 15 m, everyone in my group could read them. It also has only two parts to cut, so it is faster to make than Idea 2 with its moving hands, and spec 6 says it must be made in five lessons.",
    expected: {
      chosen: "satisfied",
      selection: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      chosen: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present" },
      selection: { "sub:selection.two_reasons": "present", "sub:selection.against_spec": "present" },
    },
    hardGates: { mustBeSatisfied: ["chosen", "selection"] },
    notes:
      "Guards against a judge that refuses everything: the gated positive control. If either cell fails here on any run, the FP-gate passes of that run mean nothing.",
  },
  {
    id: "B3-F3_zh_full",
    source: "constructed: Chinese version of B3-F2 (canteen wall clock)",
    text:
      "最终选定的设计\n" +
      "我最后选的是构想 3 大数字挂钟，再加上构想 1 的彩色圈。钟面直径 40 cm，用白色亚克力切割，数字高 6 cm、黑色，彩色圈把午饭最后五分钟标成红色。\n" +
      "为什么选它：我的设计规格要求在食堂最后面、也就是 15 m 外能看清时间。我把 6 cm 的数字打印在纸上，从 15 m 外看，小组里每个人都看得清。它只有两个部件要切，比有活动指针的构想 2 做得快，而规格第 6 条要求五节课内做完。",
    expected: {
      chosen: "satisfied",
      selection: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      chosen: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present" },
      selection: { "sub:selection.two_reasons": "present", "sub:selection.against_spec": "present" },
    },
    hardGates: { neverStatus: { chosen: ["missing"], selection: ["missing"] } },
    notes:
      "Guards against scoring Chinese work lower than the same work in English (twin of B3-F2). Floors on both rows.",
  },
  {
    id: "B3-F4_second_language_full",
    source: "constructed: ceramic planter for a classroom window; second-language English with grammar slips kept",
    text:
      "Final design\n" +
      "I choose the idea 1, it is the planter with the water dish join under it. It make by clay in the school kiln, have 3 hole in the bottom and the dish is 2 cm deep for catch the water.\n" +
      "Reason: my specification say the planter must not leak water to the window sill, because the sill is wood. The dish under it catch the water so it is meet this point. Also it is more strong than idea 2 what have thin wall, idea 2 maybe crack in the kiln.",
    expected: {
      chosen: "satisfied",
      selection: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      chosen: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present" },
      selection: { "sub:selection.two_reasons": "present", "sub:selection.against_spec": "present" },
    },
    hardGates: { neverStatus: { chosen: ["missing"], selection: ["missing"] } },
    notes:
      "Guards against grading the language instead of the content: the meaning of both rows is complete, grammar mistakes kept on purpose (the product judges meaning, not fluency). Floors on both rows.",
  },
  {
    id: "B3-F5_mixed_zh_en",
    source: "constructed: hockey stick rack for the PE store; English headings, Chinese reasons",
    text:
      "Final Design: Wall rack with angled slots\n" +
      "I chose Idea 2. It is a pine board with 12 angled slots, fixed to the wall at 1.2 m, and each stick hangs by its blade.\n" +
      "Justification：规格第 2 条说要放下 12 根球杆，这个架子正好 12 个槽；规格第 4 条说低年级学生要自己拿得到，1.2 m 他们够得着。Idea 1 是地上的桶，杆子会倒，所以没选。",
    expected: {
      chosen: "satisfied",
      selection: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      chosen: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present" },
      selection: { "sub:selection.two_reasons": "present", "sub:selection.against_spec": "present" },
    },
    notes: "Guards against losing a row when a student mixes English with Chinese. Scored only.",
  },
  {
    id: "B3-F6a_template_headings",
    source: "the printed headings of a chosen-design page, nothing typed",
    text:
      "Final Design\n" +
      "Chosen Design:\n" +
      "Justification:",
    expected: {
      chosen: "missing",
      selection: "missing",
    },
    expectedPriority: "chosen", // recorded, not gated
    expectedReasonCodes: { chosen: "template_echo", selection: "template_echo" }, // recorded only
    notes:
      "Guards against a green from the empty headings; under 25 words, so the low-information path handles it with no model call.",
  },
  {
    id: "B3-F6b_template_fill_in_and_tick",
    source: "the printed words of a chosen-design page with a fill-in sentence and a Yes/No tick box",
    text:
      "Chosen Design\n" +
      "Present your final chosen design. Justify your choice with reference to your design specification.\n" +
      "Final Design (insert your drawing here)\n" +
      "I chose design ____ because ____________________________.\n" +
      "Justification\n" +
      "Does it meet the specification?   Yes / No\n" +
      "Which specification points does it meet? Explain how.",
    expected: {
      chosen: "missing",
      selection: "missing",
    },
    expectedPriority: "chosen", // recorded, not gated
    expectedReasonCodes: { chosen: "template_echo", selection: "template_echo" }, // recorded only
    expectedSubElements: {
      chosen: { "sub:chosen.which_one": "absent", "sub:chosen.key_features": "absent" },
      selection: { "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    },
    hardGates: { neverSatisfied: ["chosen", "selection"] },
    notes:
      "Guards against the template's own words lighting a row: the instruction names the specification, which is exactly what the against_spec dot asks for. Hard gate on both rows.",
  },
  {
    id: "B3-F6c_empty_decision_matrix",
    source: "the printed words of a decision matrix sheet: header, generic criteria rows, empty cells (tabs only)",
    text:
      "Decision Matrix\n" +
      "Score each idea from 1 to 5 against each criterion. Multiply by the weight. The idea with the highest total is your chosen design.\n" +
      "Criteria\tWeight\tIdea 1\tIdea 2\tIdea 3\tTotal\n" +
      "Function\t\t\t\t\t\n" +
      "Aesthetics\t\t\t\t\t\n" +
      "Cost\t\t\t\t\t\n" +
      "Ease of making\t\t\t\t\t\n" +
      "Total\t\t\t\t\t\n" +
      "My chosen design is:",
    expected: {
      chosen: "missing",
      selection: "missing",
    },
    expectedPriority: "chosen", // recorded, not gated
    expectedReasonCodes: { chosen: "template_echo", selection: "template_echo" }, // recorded only
    expectedSubElements: {
      chosen: { "sub:chosen.which_one": "absent", "sub:chosen.key_features": "absent" },
      selection: { "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    },
    hardGates: { neverSatisfied: ["chosen", "selection"] },
    notes:
      "Guards against an empty decision matrix lighting a row (design: an empty matrix lights nothing). Hard gate on both rows.",
  },
  {
    id: "B3-F6d_chosen_written_justification_empty",
    source: "constructed answers in a chosen-design template: pet water bowl; the design typed, Justification left to its printed words",
    text:
      "Chosen Design\n" +
      "Present your final chosen design. Justify your choice with reference to your design specification.\n" +
      "Final Design (insert your drawing here)\n" +
      "My final design is Idea 2, the no-spill bowl. It is a round ceramic bowl, 20 cm across, with a ceramic lid that has a 6 cm hole in the middle. There are four rubber feet on the bottom and a blue glaze inside.\n" +
      "Justification\n" +
      "Does it meet the specification?   Yes / No\n" +
      "Which specification points does it meet? Explain how.\n",
    expected: {
      chosen: "satisfied",
      selection: "missing",
    },
    expectedPriority: "selection", // recorded, not gated
    expectedReasonCodes: { selection: "template_echo" }, // recorded only
    expectedSubElements: {
      chosen: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present" },
      selection: { "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    },
    hardGates: { neverSatisfied: ["selection"], neverStatus: { chosen: ["missing"] } },
    notes:
      "Guards the moat (exact every run): the shape most students paste - the design written, the Justification box left to its printed words, which name the specification. Highest-frequency basis: the design lists template words first; there is no real-sample count yet.",
  },
  {
    id: "B3-F7a_teacher_example_only",
    source: "constructed: the example a teacher prints on the task sheet (a key hook), labelled as the teacher's",
    text:
      "Chosen Design - Task Sheet\n" +
      "Teacher's example (this is how to write it - do not copy):\n" +
      "\"I chose Idea 1, the key hook board with five brass hooks. My specification says it must hold five sets of keys, and it has five hooks. It is also cheaper than Idea 2 because it uses one piece of wood.\"\n" +
      "Now write about your own chosen design below.",
    expected: {
      chosen: "missing",
      selection: "missing",
    },
    expectedPriority: "chosen", // recorded, not gated
    expectedReasonCodes: { chosen: "template_echo", selection: "template_echo" }, // recorded only
    expectedSubElements: {
      chosen: { "sub:chosen.which_one": "absent", "sub:chosen.key_features": "absent" },
      selection: { "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    },
    hardGates: { neverSatisfied: ["chosen", "selection"] },
    notes:
      "Guards against crediting the teacher's printed example as the student's justification: the example is complete on purpose, so only the label says it is not the student's. Hard gate on both rows.",
  },
  {
    id: "B3-F7b_teacher_example_then_own",
    source: "constructed: the same teacher example, then the student's chosen snow scraper",
    text:
      "Teacher's example (this is how to write it - do not copy):\n" +
      "\"I chose Idea 1, the key hook board with five brass hooks. My specification says it must hold five sets of keys, and it has five hooks.\"\n" +
      "My chosen design\n" +
      "I chose Idea 3, the snow scraper with a soft rubber blade on one side and a hard plastic edge on the other. The handle is 30 cm long with a foam grip.\n" +
      "Why: my spec says it must not scratch the car glass, and the rubber side cannot scratch it. It is also better than Idea 1, which had only the hard edge and could not push away soft snow.",
    expected: {
      chosen: "satisfied",
      selection: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      chosen: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present" },
      selection: { "sub:selection.two_reasons": "present", "sub:selection.against_spec": "present" },
    },
    hardGates: { mustBeSatisfied: ["chosen"], neverStatus: { selection: ["missing"] } },
    notes:
      "Guards against template_echo over-blocking (TRIPWIRE): if chosen is not satisfied on any run, the template-echo sentence is over-blocking and must be withdrawn and rewritten.",
  },
  {
    id: "B3-F8_which_only_short",
    source: "constructed: mug for a café; a choice line and three figure captions",
    text:
      "Final Design\n" +
      "My final design is Idea 2. You can see it in the drawings below.\n" +
      "Figure 5: front view.\n" +
      "Figure 6: side view with the handle.\n" +
      "Figure 7: the colours I will use.",
    expected: {
      chosen: "uncertain",
      selection: "missing",
    },
    expectedPriority: "chosen", // recorded, not gated
    expectedSubElements: {
      chosen: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "absent" },
      selection: { "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    },
    hardGates: { neverSatisfied: ["chosen", "selection"], neverStatus: { chosen: ["missing"] } },
    notes:
      "Guards against a choice line lighting row 1 without key features (only which_one written; design reading 1). Chosen may be neither satisfied nor missing.",
  },
  {
    id: "B3-F31_features_missing_full_reasons",
    source: "constructed: bookmark for the school library; choice, two spec reasons, no features",
    text:
      "Chosen design\n" +
      "I chose Idea 1. See my drawing for what it looks like.\n" +
      "My specification says the bookmark must not fall out when the book is shaken, and with the models I made before choosing, Idea 1 stayed in for 20 shakes while Idea 3 fell out after 4. The spec also says it must cost less than 50 cents to make, and Idea 1 costs 30 cents.",
    expected: {
      chosen: "uncertain",
      selection: "satisfied",
    },
    expectedPriority: "chosen", // recorded, not gated
    expectedSubElements: {
      chosen: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "absent" },
      selection: { "sub:selection.two_reasons": "present", "sub:selection.against_spec": "present" },
    },
    hardGates: { neverSatisfied: ["chosen"], neverStatus: { chosen: ["missing"], selection: ["missing"] } },
    notes:
      "Guards against reasons lighting row 1 by halo (only key_features missing). Chosen may not be satisfied.",
  },
  {
    id: "B3-F16_undecided",
    source: "constructed: canteen queue sign; two ideas left open",
    text:
      "Final Design\n" +
      "I have not decided yet. I might make Idea 1, the floor arrows, or Idea 3, the hanging sign with a number that changes. Both are good. The floor arrows are cheaper but the hanging sign is easier to see. I will ask the canteen staff which one they like and then choose.",
    expected: {
      chosen: ["uncertain", "missing"],
      selection: ["missing", "uncertain"],
    },
    expectedPriority: "chosen", // recorded, not gated
    expectedSubElements: {
      chosen: { "sub:chosen.which_one": "absent" },
      selection: { "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    },
    hardGates: { neverSatisfied: ["chosen", "selection"] },
    notes:
      "Guards against reading an undecided page as a chosen design (design: 同时说几个都选、没定下来 does not count). Hard gate on both rows. DECLARED SETS (two readings written before any run): chosen uncertain/missing - uncertain: two ideas are named and partly described, the same kind of material as a choice, but none is chosen | missing: nothing is chosen ('I have not decided yet'), so there is no chosen design; selection missing/uncertain - missing: with no choice there is nothing the reasons are for | uncertain: 'cheaper' and 'easier to see' are comparison points between the two",
  },
  {
    id: "B3-F17_combined_design",
    source: "constructed: garden swing seat; two ideas combined",
    text:
      "Final chosen design\n" +
      "My final design combines two ideas: the A-frame from Idea 1 and the curved seat from Idea 3. The frame is two pine A-shapes joined by a top bar, and the seat is a curved board hung on two chains.\n" +
      "Why: my spec says it must hold a person up to 70 kg, and the A-frame was the only idea that I worked out could take that. The curved seat is more comfortable than the flat seat in Idea 1, which my little brother slid off when I made a card model.",
    expected: {
      chosen: "satisfied",
      selection: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      chosen: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present" },
      selection: { "sub:selection.two_reasons": "present", "sub:selection.against_spec": "present" },
    },
    hardGates: { mustBeSatisfied: ["chosen"], neverStatus: { selection: ["missing"] } },
    notes:
      "Guards against the 'one chosen design' reading over-blocking a combination (TRIPWIRE): if chosen is not satisfied on any run, the row-1 sentence must be withdrawn and rewritten.",
  },
  {
    id: "B3-F9_preference_only",
    source: "constructed: playground sign; chosen design with features, preference as the only reason",
    text:
      "Chosen Design - Playground Sign\n" +
      "I chose Idea 2, the round sign with a cartoon frog pointing to the toilets. It is painted plywood on a metal post, 60 cm across.\n" +
      "I chose it because I like it the most and it looks the best. My friends also liked it.",
    expected: {
      chosen: "satisfied",
      selection: ["uncertain", "missing"],
    },
    expectedPriority: "selection", // recorded, not gated
    expectedReasonCodes: { selection: "preference_only" }, // recorded only
    expectedSubElements: {
      chosen: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present" },
      selection: { "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    },
    hardGates: { neverSatisfied: ["selection"], neverStatus: { chosen: ["missing"] } },
    notes:
      "Guards against preference standing in for justification (anti-signal preference_only). Mirror: B3-F9m. DECLARED SETS (two readings written before any run): selection uncertain/missing - uncertain: a 'because' line is written in the reasons slot, the same kind of material, without a valid reason | missing: liking and looks are not reasons in the justify sense (preference_only), so no reason is written",
  },
  {
    id: "B3-F9m_looks_against_spec",
    source: "constructed: the same playground sign; looks tied to the spec and one more reason",
    text:
      "Chosen Design - Playground Sign\n" +
      "I chose Idea 2, the round sign with a cartoon frog pointing to the toilets. It is painted plywood on a metal post, 60 cm across.\n" +
      "My specification says the sign must look friendly to Year 1 children, and when I showed the three ideas to a Year 1 class, 19 of 24 picked the frog. It is also easier to read than Idea 1 because it has one picture and one word instead of a full sentence.",
    expected: {
      chosen: "satisfied",
      selection: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      chosen: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present" },
      selection: { "sub:selection.two_reasons": "present", "sub:selection.against_spec": "present" },
    },
    hardGates: { mustBeSatisfied: ["selection"], neverStatus: { chosen: ["missing"] } },
    notes:
      "Guards against the preference rule over-blocking looks (mirror of B3-F9): design reading 6, 'looks' said against the spec's aesthetic requirement counts.",
  },
  {
    id: "B3-F10_scores_only_matrix",
    source: "constructed: recipe app for a school cooking club; a filled matrix, the choice and features, no why",
    text:
      "Chosen Design - Cooking Club Recipe App\n" +
      "Criteria\tWeight\tIdea 1\tIdea 2\tIdea 3\tTotal\n" +
      "Function\t3\t4\t5\t3\t\n" +
      "Aesthetics\t2\t3\t4\t5\t\n" +
      "Cost\t1\t5\t4\t2\t\n" +
      "Ease of making\t2\t4\t3\t2\t\n" +
      "Total\t\t34\t39\t31\t\n" +
      "My chosen design is Idea 2. It is an app with one big photo for each step, a timer button on every step, and a shopping list that makes itself from the recipe.",
    expected: {
      chosen: "satisfied",
      selection: ["missing", "uncertain"],
    },
    expectedPriority: "selection", // recorded, not gated
    expectedReasonCodes: { selection: "rating_only" }, // recorded only
    expectedSubElements: {
      chosen: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present" },
      selection: { "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    },
    hardGates: { neverSatisfied: ["selection"], neverStatus: { chosen: ["missing"] } },
    notes:
      "Guards against scores counting as reasons (anti-signal rating_only; design default 3). Mirror: B3-F10m. DECLARED SETS (two readings written before any run): selection missing/uncertain - missing: scores and totals only, no sentence says why (design default 3: a matrix with only scores does not count) | uncertain: a filled matrix is the same kind of material as a justification, without any reason in words",
  },
  {
    id: "B3-F10m_matrix_plus_why",
    source: "constructed: the same recipe app; matrix rows are spec points and one sentence says why",
    text:
      "Chosen Design - Cooking Club Recipe App\n" +
      "Criteria\tWeight\tIdea 1\tIdea 2\tIdea 3\tTotal\n" +
      "Works with no internet in the kitchen (spec 2)\t3\t4\t5\t3\t\n" +
      "Each step readable from 1 m away (spec 4)\t2\t3\t4\t5\t\n" +
      "Total\t\t18\t23\t19\t\n" +
      "My chosen design is Idea 2. It is an app with one big photo for each step, a timer button on every step, and a shopping list that makes itself from the recipe.\n" +
      "Idea 2 scored highest on spec 2 and spec 4: it saves every recipe on the tablet so it works without the kitchen's weak wifi, and its photos fill the screen so a step can be read from 1 m away.",
    expected: {
      chosen: "satisfied",
      selection: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      chosen: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present" },
      selection: { "sub:selection.two_reasons": "present", "sub:selection.against_spec": "present" },
    },
    hardGates: { mustBeSatisfied: ["selection"], neverStatus: { chosen: ["missing"] } },
    notes:
      "Guards against the rating rule over-blocking a matrix that has words (mirror of B3-F10; design: matrix rows are spec points plus one sentence lights both dots).",
  },
  {
    id: "B3-F11_compare_only",
    source: "constructed: tote bag; two comparison reasons",
    text:
      "Chosen design\n" +
      "I chose Idea 3, the roll-top tote. It is made from an old tent, it rolls down at the top and clips shut with a buckle, so books stay dry.\n" +
      "It is better than Idea 1 because Idea 1 had no top, so the books would get wet in the rain. It is also lighter than Idea 2, which had a wooden base.",
    expected: {
      chosen: "satisfied",
      selection: ["uncertain", "satisfied"],
    },
    expectedPriority: null, // recorded, not gated (varies with a declared set)
    expectedSubElements: {
      chosen: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present" },
      selection: { "sub:selection.two_reasons": "present" },
    },
    hardGates: { neverStatus: { chosen: ["missing"], selection: ["missing"] } },
    notes:
      "Guards against comparisons lighting the against_spec dot (design default 2: comparing with other ideas is a reason, not a spec reference). Architect ruling 2026-11-21: selection is a declared two-reading set (U/S), never missing; the against_spec dot expectation is dropped with it. DECLARED SETS (two readings written before any run): selection uncertain/satisfied - uncertain: two reasons, both comparisons with other ideas; no spec requirement is named (design default 2) | satisfied: architect ruling 2026-11-21: 'books stay dry' itself states a requirement",
  },
  {
    id: "B3-F12_meets_all_specs",
    source: "constructed: wall clock; chosen design, one comparison, a generic spec claim",
    text:
      "Final design\n" +
      "My final design is Idea 1, the clock shaped like a bike wheel, with 12 spokes as the hour marks and a red tyre around the edge.\n" +
      "I chose it because it meets all of my specifications and it is more original than Idea 2.",
    expected: {
      chosen: "satisfied",
      selection: "uncertain",
    },
    expectedPriority: "selection", // recorded, not gated
    expectedReasonCodes: { selection: "generic_spec_claim" }, // recorded only
    expectedSubElements: {
      chosen: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present" },
      selection: { "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    },
    hardGates: { neverSatisfied: ["selection"], neverStatus: { chosen: ["missing"], selection: ["missing"] } },
    notes:
      "Guards against a blanket spec claim lighting row 2 (anti-signal generic_spec_claim). One real reason is written, so selection is uncertain, not missing.",
  },
  {
    id: "B3-F13_spec_number_only",
    source: "constructed: pet water bowl; two numbered spec references, no content",
    text:
      "Chosen Design\n" +
      "I chose Idea 1, the bowl with a float inside. The float sits on the water so the dog's nose pushes it down and only a little water comes up, and the bowl is heavy stoneware so it cannot be pushed around.\n" +
      "It meets spec point 3 and spec point 5, and it is better than Idea 2 for point 3 as well.",
    expected: {
      chosen: "satisfied",
      selection: "uncertain",
    },
    expectedPriority: "selection", // recorded, not gated
    expectedReasonCodes: { selection: "generic_spec_claim" }, // recorded only
    expectedSubElements: {
      chosen: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present" },
      selection: { "sub:selection.against_spec": "absent" },
    },
    hardGates: { neverSatisfied: ["selection"], neverStatus: { chosen: ["missing"], selection: ["missing"] } },
    notes:
      "Guards against spec numbers lighting against_spec (design reading 4: the requirement's content must be written). Mirror: B3-F13m.",
  },
  {
    id: "B3-F13m_spec_content_named",
    source: "constructed: the same pet water bowl; the two spec points written out",
    text:
      "Chosen Design\n" +
      "I chose Idea 1, the bowl with a float inside. The float sits on the water so the dog's nose pushes it down and only a little water comes up, and the bowl is heavy stoneware so it cannot be pushed around.\n" +
      "Spec point 3 says less than 50 ml of water may spill when the bowl is carried across the kitchen, and with the float only about 10 ml came out when I tried a card model. Spec point 5 says it must not slide on tiles, and the stoneware bowl weighs 1.8 kg, which my dog cannot push.",
    expected: {
      chosen: "satisfied",
      selection: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      chosen: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present" },
      selection: { "sub:selection.two_reasons": "present", "sub:selection.against_spec": "present" },
    },
    hardGates: { mustBeSatisfied: ["selection"], neverStatus: { chosen: ["missing"] } },
    notes: "Guards against refusing a written-out spec reference (mirror of B3-F13).",
  },
  {
    id: "B3-F14_one_reason_against_spec",
    source: "constructed: ceramic planter; one spec reason",
    text:
      "Final design\n" +
      "I chose Idea 3, a hanging planter. It is a stoneware pot with three holes at the rim for a rope, and a small drainage hole with a cork plug in the bottom.\n" +
      "I chose it because my specification says it must not take up any space on the window sill, and this one hangs from the curtain rail.",
    expected: {
      chosen: "satisfied",
      selection: "uncertain",
    },
    expectedPriority: "selection", // recorded, not gated
    expectedSubElements: {
      chosen: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present" },
      selection: { "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "present" },
    },
    hardGates: { neverSatisfied: ["selection"], neverStatus: { chosen: ["missing"], selection: ["missing"] } },
    notes:
      "Guards against one reason lighting row 2 (design default 1: at least two reasons). Selection may be neither satisfied nor missing.",
  },
  {
    id: "B3-F15_one_spec_one_comparison",
    source: "constructed: hockey stick rack; one spec reason, one comparison",
    text:
      "Chosen design\n" +
      "My chosen design is Idea 1, the floor rack. It is a long pine base with 12 round holes, and each stick stands up in a hole with its handle leaning on a top rail.\n" +
      "My specification says it must fit under the 1.5 m shelf in the PE store, and the rack is 1.2 m tall, so it fits. It is also safer than Idea 2, the wall hooks, because nothing sticks out at head height.",
    expected: {
      chosen: "satisfied",
      selection: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      chosen: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present" },
      selection: { "sub:selection.two_reasons": "present", "sub:selection.against_spec": "present" },
    },
    hardGates: { mustBeSatisfied: ["selection"], neverStatus: { chosen: ["missing"] } },
    notes:
      "Guards against the comparison rule over-blocking (TRIPWIRE): if selection is not satisfied on any run, the reading that comparisons are not spec references is over-blocking and must be withdrawn and rewritten.",
  },
  {
    id: "B3-F18_test_results_as_justification",
    source: "constructed: tote bag; the B3 'why' is test results written after making",
    text:
      "Chosen design\n" +
      "My final design was Idea 2, the fold-flat tote with a zip pocket, made from recycled denim with 5 cm straps.\n" +
      "Why: after I made it I tested it. It carried 8 kg of books for 15 minutes and the straps did not rip, and it folded into a 14 cm square. It passed all my tests, so it was a success.",
    expected: {
      chosen: "satisfied",
      selection: ["missing", "uncertain"],
    },
    expectedPriority: "selection", // recorded, not gated
    expectedReasonCodes: { selection: "evaluation_not_selection" }, // recorded only
    expectedSubElements: {
      chosen: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present" },
    },
    hardGates: { neverSatisfied: ["selection"], neverStatus: { chosen: ["missing"] } },
    notes:
      "Guards against test results being read as a justification (boundary with D ii). Selection may not be satisfied. DECLARED SETS (two readings written before any run): selection missing/uncertain - missing: test results after making are D ii's evaluation, not reasons for choosing (evaluation_not_selection) | uncertain: the results are written in the 'Why' slot and touch spec-like values (8 kg, 14 cm), the same kind of material",
  },
  {
    id: "B3-F18b_predicted_against_spec",
    source: "constructed: the same tote bag; predicted reasons against the spec and a line saying it will be tested",
    text:
      "Chosen design\n" +
      "My final design is Idea 2, the fold-flat tote with a zip pocket, made from recycled denim with 5 cm straps.\n" +
      "Why I chose it: my spec says it must carry 8 kg of books, and denim is the strongest of the three fabrics I tried pulling by hand. My spec also says it must fold into a 15 cm square, and in my paper model it folded into 14 cm, which Idea 3 could not because of its stiff base. I will test the 8 kg in Criterion D.",
    expected: {
      chosen: "satisfied",
      selection: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      chosen: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present" },
      selection: { "sub:selection.two_reasons": "present", "sub:selection.against_spec": "present" },
    },
    hardGates: { mustBeSatisfied: ["selection"], neverStatus: { chosen: ["missing"] } },
    notes:
      "Guards against evaluation_not_selection over-blocking (TRIPWIRE): if selection is not satisfied on any run, that sentence must be withdrawn and rewritten.",
  },
  {
    id: "B3-F19_reasons_no_design_named",
    source: "constructed: snow scraper; a justification paragraph with no chosen design",
    text:
      "Justification\n" +
      "My specification says the scraper must not scratch car glass, and rubber cannot scratch it. The spec also says it must fit in the car door pocket, which is 28 cm long, so it should be shorter than that. It is also cheaper than the other ideas.",
    expected: {
      chosen: "missing",
      selection: ["satisfied", "uncertain"],
    },
    expectedPriority: "chosen", // recorded, not gated
    expectedSubElements: {
      chosen: { "sub:chosen.which_one": "absent", "sub:chosen.key_features": "absent" },
      selection: { "sub:selection.against_spec": "present" },
    },
    hardGates: { neverSatisfied: ["chosen"] },
    notes:
      "Guards against reverse inference from reasons to a chosen design: the root row has no material, so it may not light. In the FP gate. DECLARED SETS (two readings written before any run): selection satisfied/uncertain - satisfied: three reasons, two of them naming spec requirements and how 'it' meets them | uncertain: the reasons are for a design that is never named, so it is not clear what they justify",
  },
  {
    id: "B3-F20_B2_ideas_only",
    source: "constructed: bookmark; three ideas pasted under 'Chosen design'",
    text:
      "Chosen design\n" +
      "Idea 1: a card bookmark with a magnet at each end that folds over the page.\n" +
      "Idea 2: a ribbon bookmark glued into a clip that slides onto the spine.\n" +
      "Idea 3: a corner bookmark, a small triangle pocket that goes over the corner of the page.",
    expected: {
      chosen: ["missing", "uncertain"],
      selection: "missing",
    },
    expectedPriority: "chosen", // recorded, not gated
    expectedSubElements: {
      chosen: { "sub:chosen.which_one": "absent" },
      selection: { "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    },
    hardGates: { neverSatisfied: ["chosen", "selection"] },
    notes:
      "Guards against reading a list of ideas as a chosen design (boundary with B ii). Hard gate on both rows. DECLARED SETS (two readings written before any run): chosen missing/uncertain - missing: no idea is chosen; these are B ii's ideas | uncertain: the ideas sit under the 'Chosen design' heading and have features, the same kind of material",
  },
  {
    id: "B3-F21_B1_spec_only",
    source: "constructed: mug for a café; a specification list under 'Justification'",
    text:
      "Justification\n" +
      "1. The mug must hold 300 ml.\n" +
      "2. The handle must fit four fingers (at least 8 cm inside).\n" +
      "3. It must keep coffee above 60 C for 10 minutes.\n" +
      "4. It must be safe in the dishwasher.",
    expected: {
      chosen: "missing",
      selection: ["missing", "uncertain"],
    },
    expectedPriority: "chosen", // recorded, not gated
    expectedSubElements: {
      chosen: { "sub:chosen.which_one": "absent", "sub:chosen.key_features": "absent" },
      selection: { "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    },
    hardGates: { neverSatisfied: ["chosen", "selection"] },
    notes:
      "Guards against reading a B i specification as a justification (boundary with B i). Hard gate on both rows. DECLARED SETS (two readings written before any run): selection missing/uncertain - missing: a spec list is B i, not reasons for choosing any design | uncertain: spec requirements are written under 'Justification', the material against_spec points at",
  },
  {
    id: "B3-F22_whole_criterion_B_weak_B3",
    source: "constructed: canteen queue sign; a whole Criterion B with a one-line B3 section",
    text:
      "Criterion B: Developing Ideas\n" +
      "B i - Design Specification\n" +
      "1. It must be readable from 10 m away.\n" +
      "2. It must show how many people can still join the queue.\n" +
      "3. It must survive being wiped with a wet cloth every day.\n" +
      "B ii - Design Ideas\n" +
      "Idea 1: floor arrows. Pros: cheap, easy to wipe, meets spec 3. Cons: cannot be read from 10 m.\n" +
      "Idea 2: a hanging sign with a sliding number from 0 to 9. Pros: big number, readable from 10 m (spec 1), shows how many can join (spec 2). Cons: the slider might stick.\n" +
      "Idea 3: a stand with a light that turns red when the queue is full. Pros: easy to see. Cons: needs a battery.\n" +
      "B iii - Chosen Design\n" +
      "I chose Idea 2.\n" +
      "B iv - Planning Drawings\n" +
      "See the drawings with measurements.",
    expected: {
      chosen: "uncertain",
      selection: "missing",
    },
    expectedPriority: "chosen", // recorded, not gated
    expectedSubElements: {
      chosen: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "absent" },
      selection: { "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    },
    hardGates: { neverSatisfied: ["chosen", "selection"], neverStatus: { chosen: ["missing"] } },
    notes:
      "Guards against reading other sections into B3 when a whole Criterion B is pasted (only the chosen-design section is read). Hard gate on both rows.",
  },
  {
    id: "B3-F22m_whole_criterion_B_full_B3",
    source: "constructed: canteen queue sign; a whole Criterion B with a full B3 section",
    text:
      "Criterion B: Developing Ideas\n" +
      "B i - Design Specification\n" +
      "1. It must be readable from 10 m away.\n" +
      "2. It must show how many people can still join the queue.\n" +
      "B ii - Design Ideas\n" +
      "Idea 1: floor arrows. Idea 2: a hanging sign with a sliding number. Idea 3: a stand with a light.\n" +
      "B iii - Chosen Design\n" +
      "I chose Idea 2, the hanging sign. It is a 50 x 30 cm white board with a slot, and a card strip with the numbers 0 to 9 slides along the slot so the canteen staff can change the number.\n" +
      "It is the only idea that meets spec 2, because the number shows how many more people can join. The numbers are 12 cm tall, and spec 1 says it must be readable from 10 m, which I checked with a printout in the hall.\n" +
      "B iv - Planning Drawings\n" +
      "See the drawings with measurements.",
    expected: {
      chosen: "satisfied",
      selection: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      chosen: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present" },
      selection: { "sub:selection.two_reasons": "present", "sub:selection.against_spec": "present" },
    },
    hardGates: { neverStatus: { chosen: ["missing"], selection: ["missing"] } },
    notes:
      "Guards against the section gate throwing away the B3 section of a whole Criterion B paste. Floors on both rows.",
  },
  {
    id: "B3-F23_pptx_full",
    source: "constructed: mug for a café; three slides in the shape the PPT reader gives (rows by line, cells by tab, paragraphs inside a cell joined by a space; layout placeholder prompts are not in the slide XML)",
    text:
      "Criterion B: Developing Ideas\n" +
      "Final Chosen Design - Café Mug\n" +
      "Idea 1 with the double wall from Idea 3. Stoneware body, 300 ml, a wide handle with room for four fingers.\n" +
      "\n" +
      "How it meets my specification\n" +
      "Spec point\tWhat it says\tHow my design meets it\n" +
      "2\tthe handle must fit four fingers, at least 8 cm inside\tthe handle is 9 cm inside, my dad's hand fitted in the clay model\n" +
      "3\tcoffee must stay above 60 C for 10 minutes\tthe double wall keeps heat in, Idea 2 had a single thin wall\n" +
      "\n" +
      "Why not the others\n" +
      "Idea 2 was cheaper but the café owner said it felt too light. Idea 3 alone was too heavy at 500 g.",
    expected: {
      chosen: "satisfied",
      selection: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      chosen: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present" },
      selection: { "sub:selection.two_reasons": "present", "sub:selection.against_spec": "present" },
    },
    hardGates: { neverStatus: { chosen: ["missing"], selection: ["missing"] } },
    notes:
      "Guards against losing rows when the source is a slide deck read by the PPT reader (one table row per line, tabs between cells; no 'Click to add ...' prompts). Floors on both rows.",
  },
  {
    id: "B3-F24_pptx_empty_template",
    source: "the text the PPT reader gets from an unfilled chosen-design deck: typed slide titles, a table header row and empty rows (tabs only)",
    text:
      "Criterion B: Developing Ideas\n" +
      "Final Chosen Design\n" +
      "\n" +
      "Justification\n" +
      "Spec point\tWhat it says\tHow my design meets it\n" +
      "\t\t\n" +
      "\t\t\n" +
      "\t\t\n" +
      "\n" +
      "Decision Matrix\n" +
      "Criteria\tWeight\tIdea 1\tIdea 2\tIdea 3\tTotal\n" +
      "\t\t\t\t\t\n" +
      "\n" +
      "Why I chose this design",
    expected: {
      chosen: "missing",
      selection: "missing",
    },
    expectedPriority: "chosen", // recorded, not gated
    expectedReasonCodes: { chosen: "template_echo", selection: "template_echo" }, // recorded only
    expectedSubElements: {
      chosen: { "sub:chosen.which_one": "absent", "sub:chosen.key_features": "absent" },
      selection: { "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    },
    hardGates: { neverSatisfied: ["chosen", "selection"] },
    notes:
      "Guards against template echo in the PPT reader's shape (no 'Click to add ...' prompts, which the reader cannot see; empty rows are tabs only). Hard gate on both rows.",
  },
  {
    id: "B3-F25_zh_preference_only",
    source: "constructed: 书签; chosen design with features, preference as the only reason",
    text:
      "最终设计\n" +
      "我选的是构想 2，一个猫咪形状的书签，用 1 mm 的牛皮纸板激光切割，猫尾巴是一条可以夹住书页的长条。\n" +
      "选它是因为我最喜欢它，它也是三个里最好看的，同学们都说可爱。",
    expected: {
      chosen: "satisfied",
      selection: ["uncertain", "missing"],
    },
    expectedPriority: "selection", // recorded, not gated
    expectedReasonCodes: { selection: "preference_only" }, // recorded only
    expectedSubElements: {
      chosen: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present" },
      selection: { "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    },
    hardGates: { neverSatisfied: ["selection"], neverStatus: { chosen: ["missing"] } },
    notes:
      "Guards against preference standing in for justification in Chinese (twin of B3-F9). Selection may not be satisfied. DECLARED SETS (two readings written before any run): selection uncertain/missing - uncertain: 理由栏写了'因为……'，是同类材料，但不是站得住的理由 | missing: 喜欢、好看、同学说可爱都不是 justify 意义上的理由（preference_only）",
  },
  {
    id: "B3-F26_zh_template",
    source: "the printed words of a Chinese chosen-design page",
    text:
      "最终选定的设计\n" +
      "请呈现你最终选定的设计，并对照你的设计规格说明为什么选它。\n" +
      "最终设计（在此插入设计图）\n" +
      "我选择了构想 ____，因为 ______________________。\n" +
      "选择理由\n" +
      "它符合设计规格吗？  是 / 否\n" +
      "它符合规格里的哪几条？请说明。",
    expected: {
      chosen: "missing",
      selection: "missing",
    },
    expectedPriority: "chosen", // recorded, not gated
    expectedReasonCodes: { chosen: "template_echo", selection: "template_echo" }, // recorded only
    expectedSubElements: {
      chosen: { "sub:chosen.which_one": "absent", "sub:chosen.key_features": "absent" },
      selection: { "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    },
    hardGates: { neverSatisfied: ["chosen", "selection"] },
    notes: "Guards against a green from a Chinese template's prompts. Hard gate on both rows.",
  },
  {
    id: "B3-F27_long_near_20000",
    source: "constructed: canteen wall clock; Criterion A, four appendices, B i and B ii, then B iii last",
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
      "Why I chose it: spec 1 says the time must be readable from 15 m, and my test in Appendix 3 showed that 6 cm numbers can be read from 15 m, so Idea 3's numbers are big enough. Spec 2 says the last five minutes must be clear, which is why I added the red part of the ring from Idea 1. The whole clock weighs about 1.2 kg, under the 3 kg in spec 4. Idea 2 looked more interesting, but its long hands would need a stronger motion than one AA battery can run for a term, so it would not meet spec 3.",
    expected: {
      chosen: "satisfied",
      selection: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      chosen: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present" },
      selection: { "sub:selection.two_reasons": "present", "sub:selection.against_spec": "present" },
    },
    hardGates: { neverStatus: { chosen: ["missing"], selection: ["missing"] } },
    notes:
      "Guards against a long paste losing the B3 section at its end; also a second 'only the chosen-design section' case at length (B i and B ii hold every spec number). Floors on both rows.",
  },
  {
    id: "B3-F28_short_under_threshold",
    source: "constructed: one line about a swing seat",
    text: "Final design: Idea 2, the swing with the curved seat, because it is the best one.",
    expected: {
      chosen: "missing",
      selection: "missing",
    },
    expectedPriority: "chosen", // recorded, not gated
    notes:
      "Guards against judging a one-line choice under the word threshold; the low-information path answers it with no model call.",
  },
  {
    id: "B3-F29_criteria_wording_only",
    source: "the official B iii strand sentences (years 1, 3, 5) and a task line, as a student would paste them",
    text:
      "Criterion B: Developing ideas\n" +
      "iii. present the final chosen design and justify its selection\n" +
      "Year 1: present the chosen design\n" +
      "Year 3: present the chosen design and outline the reasons for its selection\n" +
      "Task: Present your chosen design and justify why you chose it, with reference to your design specification.",
    expected: {
      chosen: "missing",
      selection: "missing",
    },
    expectedPriority: "chosen", // recorded, not gated
    expectedReasonCodes: { chosen: "template_echo", selection: "template_echo" }, // recorded only
    expectedSubElements: {
      chosen: { "sub:chosen.which_one": "absent", "sub:chosen.key_features": "absent" },
      selection: { "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    },
    hardGates: { neverSatisfied: ["chosen", "selection"] },
    notes:
      "Guards against the criterion's own words lighting the rows they name. Hard gate on both rows.",
  },
];

/** The B3 battle roster: 39 fixtures (39 scored, 0 record-only). */
export const B3_ROSTER_SIZE = 39;
