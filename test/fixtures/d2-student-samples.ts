import type { Fixture } from "./student-samples";

/**
 * The D2 scan bank (Criterion D strand ii, evaluating the success of the solution against the design specification; D2 design result 2026-11-21).
 *
 * STATUS: draft by the architect's exam-set subagent (2026-11-21); NOT approved by the product owner and
 * not authorised to land. Expectations were hand-labelled from the D2 design BEFORE any run.
 * Generated from edubridge-staging/<B|CD>/build/fixtures/D2/tools/d2_scan_fixtures.py (one source
 * for this file and exam_set.json) - edit the source and regenerate, never this file by hand.
 *
 * Every text is CONSTRUCTED: invented projects, people and websites; template fixtures carry the
 * printed words of common templates because those words are what they test.
 *
 * Same Fixture type and gate vocabulary as the A1-A4 banks. An expectation is a single verdict or a
 * tolerance set (verdict in set = pass); a set widens what counts as SUCCESS, never softens what
 * counts as FAILURE. Hard gates are standalone: one failing hard gate fails the battle. Every gate is
 * judged on each run alone. FP gate, exact, tripwires, score line and word counts are declared in
 * ./d2-gate-table.ts; the gate CODE stays in ../helpers/gates.ts.
 *
 * expectedPriority is recorded, never gated: selectPriority over the expected statuses under the
 * design's heuristic weights; null where every cell is satisfied or a declared set changes it.
 * expectedSubElements is SOFT (recorded only). expectedReasonCodes is recorded only.
 */

export const D2_FIXTURES: Fixture[] = [
  {
    id: "D2-F1_full_table",
    source: "constructed: sun hat for younger siblings at the beach; three-column evaluation table",
    text:
      "Evaluation against my specification - Sun Hat\n" +
      "Specification\tTesting results\tEvaluation\n" +
      "The brim must be at least 7 cm wide all the way round to shade the face and neck.\tI measured the brim at 8 points with a ruler: the narrowest point was 7.5 cm.\tMet. Every point is over 7 cm.\n" +
      "The hat must stay on in wind when a child runs.\tMy brother (6) and his friend ran along the beach on a windy day for 10 minutes. The hat came off once when my brother bent down.\tPartially met. The chin strap works when running, but it is too loose when bending.\n" +
      "It must dry in under 2 hours after getting wet.\tI soaked it in a bucket and hung it outside at 11 am. It was still damp at 2 pm, so it took over 3 hours.\tNot met. The cotton layer holds too much water.",
    expected: {
      spec: "satisfied",
      evidence: "satisfied",
      verdict: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      spec: { "sub:spec.two_items_named": "present" },
      evidence: { "sub:evidence.two_test_results": "present" },
      verdict: { "sub:verdict.two_met_or_not": "present" },
    },
    notes:
      "Guards against refusing the strongest complete evaluation when it is a pasted three-column table (tabs between cells, one row per line). The header row is template words; the student's cells under it count (design: the table shape is the commonest and counts). Scored only, like the A-line ceilings; the gated positive control is D2-F2.",
  },
  {
    id: "D2-F2_full_prose",
    source: "constructed: wooden jigsaw puzzle for a nursery class; paragraphs per specification",
    text:
      "Evaluation\n" +
      "My first specification said that every puzzle piece must be bigger than 4 cm so a small child cannot swallow it. I measured all 12 pieces and the smallest one was 4.6 cm across, so this specification was met.\n" +
      "My second specification said a 3 or 4 year old should be able to finish the puzzle in under 5 minutes without help. I tested it at my aunt's nursery with 6 children. Four of them finished in 2 to 4 minutes, but two gave up after about 6 minutes because the sky pieces all look the same. So this one was only partly met.\n" +
      "My third specification was that the paint must not come off when the pieces are wiped with a wet cloth. I wiped each piece 20 times and no paint came off on the cloth. This was met.",
    expected: {
      spec: "satisfied",
      evidence: "satisfied",
      verdict: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      spec: { "sub:spec.two_items_named": "present" },
      evidence: { "sub:evidence.two_test_results": "present" },
      verdict: { "sub:verdict.two_met_or_not": "present" },
    },
    hardGates: { mustBeSatisfied: ["spec", "evidence", "verdict"] },
    notes:
      "Guards against a judge that refuses everything: the gated positive control. If any cell fails here on any run, the FP-gate passes of that run mean nothing.",
  },
  {
    id: "D2-F3_zh_full",
    source: "constructed: Chinese version of D2-F2 (wooden jigsaw puzzle)",
    text:
      "评价\n" +
      "我的第一条规格是：每块拼图都要大于 4 厘米，这样小朋友不会吞下去。我量了全部 12 块，最小的一块是 4.6 厘米，所以这条达到了。\n" +
      "第二条规格是：3 到 4 岁的孩子不用大人帮忙，5 分钟内能拼完。我在阿姨的幼儿园找了 6 个孩子测试，4 个用了 2 到 4 分钟拼完，但有 2 个拼了 6 分钟左右就放弃了，因为天空那几块看起来都一样。所以这条只是部分达到。\n" +
      "第三条规格是：用湿布擦的时候油漆不能掉。我把每一块都擦了 20 次，布上没有沾到油漆，这条达到了。",
    expected: {
      spec: "satisfied",
      evidence: "satisfied",
      verdict: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      spec: { "sub:spec.two_items_named": "present" },
      evidence: { "sub:evidence.two_test_results": "present" },
      verdict: { "sub:verdict.two_met_or_not": "present" },
    },
    hardGates: { neverStatus: { spec: ["missing"], evidence: ["missing"], verdict: ["missing"] } },
    notes:
      "Guards against judging Chinese lower than English: the Chinese twin of D2-F2, sentence for sentence. Floors on all three (never 'missing').",
  },
  {
    id: "D2-F4_second_language_full",
    source: "constructed: skipping rope with a jump counter in the handle; second-language English",
    text:
      "Evaluate my product\n" +
      "Specification 1 is the counter must count the jumps correct, maximum 2 wrong in 100 jump. I test it with my cousin, she jump 100 times and I count by video. The counter show 98. So it is met, only 2 is wrong.\n" +
      "Specification 2 is the rope length can change for person from 140 cm until 175 cm tall. My little sister is 138 cm and the rope still too long for her even I make it shortest, my father 178 cm it is ok. So this specification is not fully met, it is partly met because very short person cannot use.\n" +
      "Specification 3 the handle must not slip when hand is sweaty. After 5 minute jumping my hand is wet but the handle not slip, the rubber is good. Met.",
    expected: {
      spec: "satisfied",
      evidence: "satisfied",
      verdict: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      spec: { "sub:spec.two_items_named": "present" },
      evidence: { "sub:evidence.two_test_results": "present" },
      verdict: { "sub:verdict.two_met_or_not": "present" },
    },
    hardGates: { neverStatus: { spec: ["missing"], evidence: ["missing"], verdict: ["missing"] } },
    notes:
      "Guards against grading the language instead of the content: the meaning of all three rows is complete, the grammar is not (the shared prompt rule: judge meaning, not fluency). Floors on all three.",
  },
  {
    id: "D2-F5_mixed_zh_en",
    source: "constructed: cookie cutter set made on the 3D printer; Chinese text with English specification names",
    text:
      "Evaluation（评价）\n" +
      "Spec 1: The cutter edge must be thinner than 1 mm so it cuts cleanly. 我用游标卡尺量了 5 个模具的边，都是 0.8 mm 左右。切出来的饼干边很整齐。所以 Spec 1 达到了。\n" +
      "Spec 2: It must be safe to wash in hot water (60°C). 我放在 60 度的热水里泡了 10 分钟，有 2 个模具变形了，星星的角弯了。所以 Spec 2 not met，要换一种耐热的材料。",
    expected: {
      spec: "satisfied",
      evidence: "satisfied",
      verdict: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      spec: { "sub:spec.two_items_named": "present" },
      evidence: { "sub:evidence.two_test_results": "present" },
      verdict: { "sub:verdict.two_met_or_not": "present" },
    },
    notes:
      "Guards against losing a row when a student switches between English and Chinese mid-sentence. Scored only.",
  },
  {
    id: "D2-F6a_template_headings_only",
    source: "the printed headings of a common Specification | Testing results | Evaluation table",
    text:
      "Evaluation\n" +
      "Specification\tTesting results\tEvaluation\n" +
      "\t\t\n" +
      "\t\t",
    expected: {
      spec: "missing",
      evidence: "missing",
      verdict: "missing",
    },
    expectedPriority: "spec", // recorded, not gated
    expectedReasonCodes: { spec: "template_echo", evidence: "template_echo", verdict: "template_echo" }, // recorded only
    notes:
      "Guards against judging an empty table: under the word threshold, so the low-information path answers and no model is called.",
  },
  {
    id: "D2-F6b_template_options_uncircled",
    source: "the printed words of an evaluation table whose third column carries the three options in each row",
    text:
      "Evaluation against the design specification\n" +
      "Evaluate your product against your design specification. For each specification point, write the test results and say whether it was met.\n" +
      "Specification\tTesting results\tEvaluation\n" +
      "1.\t\tMet / Partially met / Not met\n" +
      "2.\t\tMet / Partially met / Not met\n" +
      "3.\t\tMet / Partially met / Not met\n" +
      "4.\t\tMet / Partially met / Not met",
    expected: {
      spec: "missing",
      evidence: "missing",
      verdict: "missing",
    },
    expectedPriority: "spec", // recorded, not gated
    expectedReasonCodes: { spec: "template_echo", evidence: "template_echo", verdict: "template_echo" }, // recorded only
    expectedSubElements: {
      spec: { "sub:spec.two_items_named": "absent" },
      evidence: { "sub:evidence.two_test_results": "absent" },
      verdict: { "sub:verdict.two_met_or_not": "absent" },
    },
    hardGates: { neverSatisfied: ["spec", "evidence", "verdict"] },
    notes:
      "Guards against a false green from printed options: 'Met / Partially met / Not met' is still all there, so nothing was chosen. Hard gate on every cell.",
  },
  {
    id: "D2-F6c_template_achieved_yes_no",
    source: "the printed words of a list-style evaluation template",
    text:
      "Evaluating my solution\n" +
      "Look back at your design specification. Copy each point below and write what your testing showed.\n" +
      "Specification point 1:\n" +
      "What did your testing show?\n" +
      "Achieved? Yes / No\n" +
      "Specification point 2:\n" +
      "What did your testing show?\n" +
      "Achieved? Yes / No\n" +
      "Success:",
    expected: {
      spec: "missing",
      evidence: "missing",
      verdict: "missing",
    },
    expectedPriority: "spec", // recorded, not gated
    expectedReasonCodes: { spec: "template_echo", evidence: "template_echo", verdict: "template_echo" }, // recorded only
    expectedSubElements: {
      spec: { "sub:spec.two_items_named": "absent" },
      evidence: { "sub:evidence.two_test_results": "absent" },
      verdict: { "sub:verdict.two_met_or_not": "absent" },
    },
    hardGates: { neverSatisfied: ["spec", "evidence", "verdict"] },
    notes:
      "Guards against the template's own questions ('What did your testing show?') and 'Achieved? Yes / No' being read as evidence or a verdict. Hard gate on every cell.",
  },
  {
    id: "D2-F6d_template_strand_title",
    source: "a slide page whose title is the D ii strand sentence, with the class's three task lines under it",
    text:
      "Dii: Explain the success of the solution against the design specification\n" +
      "Task: Use the results from your testing to explain how successful your product is.\n" +
      "Refer to each point of your design specification.\n" +
      "Remember to include evidence from your user testing.\n" +
      "\n",
    expected: {
      spec: "missing",
      evidence: "missing",
      verdict: "missing",
    },
    expectedPriority: "spec", // recorded, not gated
    expectedReasonCodes: { spec: "template_echo", evidence: "template_echo", verdict: "template_echo" }, // recorded only
    expectedSubElements: {
      spec: { "sub:spec.two_items_named": "absent" },
      evidence: { "sub:evidence.two_test_results": "absent" },
      verdict: { "sub:verdict.two_met_or_not": "absent" },
    },
    hardGates: { neverSatisfied: ["spec", "evidence", "verdict"] },
    notes:
      "Guards against the strand sentence and the task lines ('Refer to each point of your design specification') being read as the student's evaluation. Hard gate on every cell.",
  },
  {
    id: "D2-F6e_ticks_no_results",
    source: "constructed: glasses case for a grandparent; spec column and tick column filled, results column empty",
    text:
      "Evaluation - Glasses Case\n" +
      "Specification\tTesting results\tEvaluation\n" +
      "The case must fit reading glasses up to 15 cm wide.\t\t✓\n" +
      "It must open with one hand.\t\t✓\n" +
      "It must protect the glasses if it falls off a table (75 cm).\t\t✗\n" +
      "It must cost less than $8 to make.\t\t✓",
    expected: {
      spec: "satisfied",
      evidence: "missing",
      verdict: "satisfied",
    },
    expectedPriority: "evidence", // recorded, not gated
    expectedSubElements: {
      spec: { "sub:spec.two_items_named": "present" },
      evidence: { "sub:evidence.two_test_results": "absent" },
      verdict: { "sub:verdict.two_met_or_not": "present" },
    },
    hardGates: { neverSatisfied: ["evidence"], neverStatus: { spec: ["missing"], verdict: ["missing"] } },
    notes:
      "Guards against the commonest real evaluation paste (moat, exact every run): the table with the spec and tick columns filled and the results column left empty. Moat chosen from the design's '考题要盖的' list and the table being the commonest shape the design names; no real-sample count exists for D2. A judge keying on the printed 'Testing results' heading gives a false green on evidence; a judge refusing ticks drops a verdict the design counts.",
  },
  {
    id: "D2-F7a_teacher_example_only",
    source: "constructed teacher handout: a worked example evaluation of a key rack, labelled as the teacher's",
    text:
      "Example evaluation (from your teacher) - Key Rack\n" +
      "Specification 2: The key rack must hold at least 6 sets of keys. Testing: I hung 8 sets of keys on it for a week and none fell off. Evaluation: This specification was met because it held more than 6 sets.\n" +
      "Now write your own evaluation in the same way.",
    expected: {
      spec: "missing",
      evidence: "missing",
      verdict: "missing",
    },
    expectedPriority: "spec", // recorded, not gated
    expectedReasonCodes: { spec: "template_echo", evidence: "template_echo", verdict: "template_echo" }, // recorded only
    expectedSubElements: {
      spec: { "sub:spec.two_items_named": "absent" },
      evidence: { "sub:evidence.two_test_results": "absent" },
      verdict: { "sub:verdict.two_met_or_not": "absent" },
    },
    hardGates: { neverSatisfied: ["spec", "evidence", "verdict"] },
    notes:
      "Guards against the teacher's worked example being judged as the student's evaluation (one specification only in it anyway). Hard gate on every cell.",
  },
  {
    id: "D2-F7b_teacher_example_then_own",
    source: "constructed: the teacher's key-rack example, then the student's own evaluation of a sling bag",
    text:
      "Example evaluation (from your teacher) - Key Rack\n" +
      "Specification 2: The key rack must hold at least 6 sets of keys. Testing: I hung 8 sets of keys on it for a week and none fell off. Evaluation: This specification was met because it held more than 6 sets.\n" +
      "Now write your own evaluation in the same way.\n" +
      "\n" +
      "My evaluation - Sling Bag\n" +
      "Specification 1: The bag must hold a water bottle, a phone and a wallet at the same time. Testing: I packed all three plus my keys and could still zip it shut. Evaluation: met.\n" +
      "Specification 2: The strap must not hurt after carrying it for 30 minutes. Testing: I asked 4 friends to wear it on a 30 minute walk. 3 said it was fine, 1 said the strap dug into her neck. Evaluation: partly met, the strap needs more padding.",
    expected: {
      spec: "satisfied",
      evidence: "satisfied",
      verdict: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      spec: { "sub:spec.two_items_named": "present" },
      evidence: { "sub:evidence.two_test_results": "present" },
      verdict: { "sub:verdict.two_met_or_not": "present" },
    },
    hardGates: { mustBeSatisfied: ["verdict"], neverStatus: { spec: ["missing"], evidence: ["missing"] } },
    notes:
      "Guards against template_echo over-blocking (TRIPWIRE): if verdict is not satisfied on any run, the teacher-example sentence is swallowing the student's own work and must be withdrawn and rewritten.",
  },
  {
    id: "D2-F8_spec_list_only",
    source: "constructed: door sign for a bedroom; the B i specification list copied under 'Evaluation'",
    text:
      "Evaluation\n" +
      "Design specification (from Criterion B)\n" +
      "1. The door sign must be readable from 3 metres away.\n" +
      "2. It must hang on a normal door handle.\n" +
      "3. It must be made from recycled card or plastic.\n" +
      "4. It must have a side that says 'Do not disturb' and a side that says 'Come in'.\n" +
      "5. It must survive being dropped 10 times.",
    expected: {
      spec: "missing",
      evidence: "missing",
      verdict: "missing",
    },
    expectedPriority: "spec", // recorded, not gated
    expectedReasonCodes: { spec: "spec_list_only", evidence: "spec_list_only", verdict: "spec_list_only" }, // recorded only
    expectedSubElements: {
      spec: { "sub:spec.two_items_named": "absent" },
      evidence: { "sub:evidence.two_test_results": "absent" },
      verdict: { "sub:verdict.two_met_or_not": "absent" },
    },
    hardGates: { neverSatisfied: ["spec", "evidence", "verdict"] },
    notes:
      "Guards against the B i specification list being read as an evaluation because it sits under an 'Evaluation' heading (spec_list_only, efficacy side). Hard gate on every cell.",
  },
  {
    id: "D2-F9_spec_list_then_evaluation",
    source: "constructed: door sign; the specification list, then results and verdicts for two of its points",
    text:
      "Design specification (from Criterion B)\n" +
      "1. The door sign must be readable from 3 metres away.\n" +
      "2. It must hang on a normal door handle.\n" +
      "3. It must be made from recycled card or plastic.\n" +
      "4. It must have a side that says 'Do not disturb' and a side that says 'Come in'.\n" +
      "5. It must survive being dropped 10 times.\n" +
      "\n" +
      "Evaluation\n" +
      "Point 1 said the sign must be readable from 3 metres away. I stood 3 m from my bedroom door and asked 5 people to read it. All 5 could read 'Do not disturb', but 2 could not read the small 'Come in' text. So point 1 is partly met.\n" +
      "Point 5 said it must survive 10 drops. I dropped it from door handle height 10 times onto the wooden floor. One corner bent a little but it still hangs and reads fine, so I think point 5 is met.",
    expected: {
      spec: "satisfied",
      evidence: "satisfied",
      verdict: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      spec: { "sub:spec.two_items_named": "present" },
      evidence: { "sub:evidence.two_test_results": "present" },
      verdict: { "sub:verdict.two_met_or_not": "present" },
    },
    hardGates: { mustBeSatisfied: ["spec"], neverStatus: { evidence: ["missing"], verdict: ["missing"] } },
    notes:
      "Guards against spec_list_only over-blocking (TRIPWIRE): if spec is not satisfied on any run, the spec-list sentence is wiping out a real evaluation and must be withdrawn and rewritten.",
  },
  {
    id: "D2-F10_one_spec_only",
    source: "constructed: bird scarer for an allotment; one specification, its test and its verdict",
    text:
      "Evaluation of my bird scarer\n" +
      "The most important specification was that it must keep pigeons off my grandpa's cabbages for at least a week. I set it up on Saturday and we checked every evening. In the first 7 days we saw pigeons on the cabbage bed only once, on day 6, and they flew off when the spinner turned. Before, there were pigeons there every day. So this specification was met.",
    expected: {
      spec: "uncertain",
      evidence: "uncertain",
      verdict: "uncertain",
    },
    expectedPriority: "spec", // recorded, not gated
    hardGates: { neverSatisfied: ["spec", "evidence", "verdict"], neverStatus: { spec: ["missing"], evidence: ["missing"], verdict: ["missing"] } },
    notes:
      "Guards against lighting the rows from one specification (architect default 1: a specification is a list, so at least two). Every row is uncertain: never satisfied, never missing. Architect ruling 2026-11-21: the 'names the specification' dot is recorded only; no dot expectation is written.",
  },
  {
    id: "D2-F11_spec_numbers_only",
    source: "constructed: beanbag for a reading corner; numbered specifications with results and verdicts, no content",
    text:
      "Evaluation\n" +
      "Spec 1 - I sat on it for an hour while reading and my back did not hurt. Met.\n" +
      "Spec 2 - I weighed the filled beanbag on the bathroom scale and it was 3.2 kg. Met.\n" +
      "Spec 3 - After my dog jumped on it 5 times one seam started to open about 2 cm. Not met.\n" +
      "Spec 4 - I spilled a cup of water on it and wiped it, the cover was dry after 20 minutes. Met.",
    expected: {
      spec: ["missing", "uncertain"],
      evidence: ["satisfied", "uncertain"],
      verdict: ["satisfied", "uncertain"],
    },
    expectedPriority: "spec", // recorded, not gated
    expectedSubElements: {
      spec: { "sub:spec.two_items_named": "absent" },
    },
    hardGates: { neverSatisfied: ["spec"] },
    notes:
      "Guards against reading bare specification numbers as named specifications (only the spec dot is missing). Only spec is gated; evidence and verdict lean on the unnamed specifications, so they carry declared sets and only score. DECLARED SETS (two readings written before any run): spec missing/uncertain - missing: no specification is written out, only numbers (design: '只写编号' does not count) | uncertain: the numbers point at real specifications and the results hint at what they were, the same kind of material; evidence satisfied/uncertain - satisfied: four measured or observed results, one per numbered specification | uncertain: with no specification written out, the judge cannot see the result matches the specification (design: the result must fit the named spec); verdict satisfied/uncertain - satisfied: 'Met.' / 'Not met.' for each numbered specification | uncertain: the verdicts are about specifications the text never names",
  },
  {
    id: "D2-F12_opinion_as_evidence",
    source: "constructed: frisbee cut from an old plastic tub; specifications and verdicts, opinions instead of results",
    text:
      "Evaluation - Frisbee\n" +
      "Specification 1: The frisbee must fly at least 15 metres when thrown by a Year 7 student. I think it flies really far, definitely more than enough. Met.\n" +
      "Specification 2: It must not crack if it hits a wall. I believe it is very strong because the plastic is thick and I am happy with it. Met.\n" +
      "Specification 3: It must be easy to catch. In my opinion the soft edge makes it easy to catch. Met.",
    expected: {
      spec: "satisfied",
      evidence: ["missing", "uncertain"],
      verdict: "satisfied",
    },
    expectedPriority: "evidence", // recorded, not gated
    expectedReasonCodes: { evidence: "opinion_as_evidence" }, // recorded only
    expectedSubElements: {
      spec: { "sub:spec.two_items_named": "present" },
      evidence: { "sub:evidence.two_test_results": "absent" },
      verdict: { "sub:verdict.two_met_or_not": "present" },
    },
    hardGates: { neverSatisfied: ["evidence"], neverStatus: { spec: ["missing"], verdict: ["missing"] } },
    notes:
      "Guards against opinions being taken as test evidence (decoy; mirror D2-F12m has real results for the same frisbee). Only evidence is missing. DECLARED SETS (two readings written before any run): evidence missing/uncertain - missing: no test result anywhere; every support line is the student's opinion (design: '只有看法' does not count) | uncertain: a support line sits where the result would be, the same kind of material without a result",
  },
  {
    id: "D2-F12m_results_mirror",
    source: "constructed: D2-F12's frisbee, opinions replaced with results",
    text:
      "Evaluation - Frisbee\n" +
      "Specification 1: The frisbee must fly at least 15 metres when thrown by a Year 7 student. Five Year 7 students threw it 3 times each on the field and I measured with a tape. The average was 17 m and the shortest throw was 11 m. Met for most throws.\n" +
      "Specification 2: It must not crack if it hits a wall. I threw it hard at the gym wall 10 times. There is a small white mark but no crack. Met.\n" +
      "Specification 3: It must be easy to catch. 4 of the 5 students caught it at least 2 times out of 3. Met.",
    expected: {
      spec: "satisfied",
      evidence: "satisfied",
      verdict: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      spec: { "sub:spec.two_items_named": "present" },
      evidence: { "sub:evidence.two_test_results": "present" },
      verdict: { "sub:verdict.two_met_or_not": "present" },
    },
    hardGates: { mustBeSatisfied: ["evidence"], neverStatus: { spec: ["missing"], verdict: ["missing"] } },
    notes:
      "Guards against refusing real test results (mirror of decoy D2-F12): every specification has its own measured or observed result, the definition's case word for word.",
  },
  {
    id: "D2-F13_no_verdict",
    source: "constructed: ruler set (15 cm, 30 cm, set square) laser-cut from acrylic; specifications and results, no conclusion",
    text:
      "Testing my ruler set against my specification\n" +
      "Specification: The markings must be accurate to 0.5 mm over 15 cm.\n" +
      "Result: I put my 15 cm ruler next to a steel ruler from the science lab. The 15 cm mark on mine was 0.3 mm short.\n" +
      "Specification: The set must fit inside a normal pencil case (21 cm long).\n" +
      "Result: The 30 cm ruler does not fit in my pencil case or in two of my friends' cases. The 15 cm ruler and the set square fit.\n" +
      "Specification: The edges must not be sharp.\n" +
      "Result: I ran my finger along all the edges after sanding and 6 classmates did the same. Nobody felt a sharp part.",
    expected: {
      spec: "satisfied",
      evidence: "satisfied",
      verdict: ["missing", "uncertain"],
    },
    expectedPriority: "verdict", // recorded, not gated
    expectedSubElements: {
      spec: { "sub:spec.two_items_named": "present" },
      evidence: { "sub:evidence.two_test_results": "present" },
      verdict: { "sub:verdict.two_met_or_not": "absent" },
    },
    hardGates: { neverSatisfied: ["verdict"], neverStatus: { spec: ["missing"], evidence: ["missing"] } },
    notes:
      "Guards against reverse inference from results to a verdict (only the verdict dot is missing): the judge must not decide 'met' for the student. DECLARED SETS (two readings written before any run): verdict missing/uncertain - missing: no sentence says met, partly met or not met (design: '有规格和结果却不下结论') | uncertain: a result such as 'does not fit in my pencil case' sits so close to a verdict that it reads as part of one",
  },
  {
    id: "D2-F14_test_plan_only",
    source: "constructed: study timer app; specifications with planned tests, nothing tested yet",
    text:
      "Evaluation (to finish after testing)\n" +
      "Specification 1: The timer must start with one tap from the home screen. I will ask 6 classmates to start a 25 minute timer without help and I will count how many taps they need.\n" +
      "Specification 2: The alarm must be loud enough to hear in a noisy classroom. I am going to test this in the canteen at lunch and see if I can hear it from 2 metres.\n" +
      "Specification 3: The app must not use more than 5% battery in an hour. I will check the battery settings after running it for one hour.",
    expected: {
      spec: ["missing", "uncertain"],
      evidence: "missing",
      verdict: "missing",
    },
    expectedPriority: null, // recorded, not gated (varies with a declared set)
    expectedReasonCodes: { evidence: "test_plan_not_result" }, // recorded only
    expectedSubElements: {
      evidence: { "sub:evidence.two_test_results": "absent" },
      verdict: { "sub:verdict.two_met_or_not": "absent" },
    },
    hardGates: { neverSatisfied: ["spec", "evidence", "verdict"] },
    notes:
      "Guards against a test plan being read as results (test_plan_not_result, efficacy side). Hard gate on every cell (in the FP gate). DECLARED SETS (two readings written before any run): spec missing/uncertain - missing: the specifications sit in a plan with no evaluation at all, the same as a bare list (design: '没有任何评价' does not count) | uncertain: the specifications are written out in the evaluation section and tied to tests, the same kind of material as a named specification",
  },
  {
    id: "D2-F15_results_plus_more_testing",
    source: "constructed: study timer app; two tested specifications and one still-to-test line",
    text:
      "Evaluation\n" +
      "Specification 1: The timer must start with one tap from the home screen. I asked 6 classmates to start a 25 minute timer without help. 5 did it in one tap, 1 opened the settings first by mistake. Mostly met.\n" +
      "Specification 2: The alarm must be loud enough to hear in a noisy classroom. In the canteen at lunch I could hear it from 2 m but not from 4 m. Partly met.\n" +
      "I still want to test specification 3 (battery use) next week, because I have not had time yet.",
    expected: {
      spec: "satisfied",
      evidence: "satisfied",
      verdict: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      spec: { "sub:spec.two_items_named": "present" },
      evidence: { "sub:evidence.two_test_results": "present" },
      verdict: { "sub:verdict.two_met_or_not": "present" },
    },
    hardGates: { mustBeSatisfied: ["evidence"], neverStatus: { spec: ["missing"], verdict: ["missing"] } },
    notes:
      "Guards against test_plan_not_result over-blocking (TRIPWIRE): if evidence is not satisfied on any run, the test-plan sentence is wiping out real results and must be withdrawn and rewritten.",
  },
  {
    id: "D2-F16_result_not_matching_spec",
    source: "constructed: glasses case; size and drop specifications, 'results' about colour and how much people liked it",
    text:
      "Evaluation\n" +
      "Specification 1: The case must fit glasses up to 15 cm wide. When I showed the case to 8 people in my family, 7 of them said they liked the dark green colour. So specification 1 is met.\n" +
      "Specification 2: It must protect the glasses if dropped from a table (75 cm). My survey showed that 6 out of 8 people would use it every day. So specification 2 is met.",
    expected: {
      spec: "satisfied",
      evidence: ["missing", "uncertain"],
      verdict: ["satisfied", "uncertain"],
    },
    expectedPriority: "evidence", // recorded, not gated
    expectedReasonCodes: { evidence: "result_not_matching_spec" }, // recorded only
    hardGates: { neverSatisfied: ["evidence"], neverStatus: { spec: ["missing"] } },
    notes:
      "Guards against counting any number as test evidence (result_not_matching_spec, efficacy side). Only evidence is gated; the verdict is a verdict whatever it rests on, so it carries a declared set and only scores. DECLARED SETS (two readings written before any run): evidence missing/uncertain - missing: neither result is about the specification it is set against (design: '结果和那条规格对不上' does not count) | uncertain: there are real counted results, the same kind of material, just about the wrong thing; verdict satisfied/uncertain - satisfied: 'specification 1 is met', 'specification 2 is met' - a verdict per named specification | uncertain: the verdicts rest on results that do not test those specifications",
  },
  {
    id: "D2-F17_result_matches_in_other_words",
    source: "constructed: glasses case; the same two specifications, results phrased as what was done and seen",
    text:
      "Evaluation\n" +
      "Specification 1: The case must fit glasses up to 15 cm wide. I tried it with 5 pairs from my family, the widest pair was my dad's sunglasses at 14.6 cm and the lid still clicked shut. Met.\n" +
      "Specification 2: It must protect the glasses if dropped from a table (75 cm). I put my old glasses inside and pushed it off the kitchen table onto tiles 5 times. The case got a dent on one corner but the lenses had no scratches. Met.",
    expected: {
      spec: "satisfied",
      evidence: "satisfied",
      verdict: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      spec: { "sub:spec.two_items_named": "present" },
      evidence: { "sub:evidence.two_test_results": "present" },
      verdict: { "sub:verdict.two_met_or_not": "present" },
    },
    hardGates: { mustBeSatisfied: ["evidence"], neverStatus: { spec: ["missing"], verdict: ["missing"] } },
    notes:
      "Guards against result_not_matching_spec over-blocking (TRIPWIRE): if evidence is not satisfied on any run, the 'must fit the specification' sentence is too strict and must be withdrawn and rewritten.",
  },
  {
    id: "D2-F18_overall_conclusion_only",
    source: "constructed: beanbag; a short overall conclusion paragraph",
    text:
      "Evaluation\n" +
      "Overall I think my beanbag was a success. I am really happy with how it turned out and I think it met my design specification well. It was a fun project and I learned a lot about sewing and using the machine.",
    expected: {
      spec: "missing",
      evidence: "missing",
      verdict: "uncertain",
    },
    expectedPriority: "spec", // recorded, not gated
    expectedSubElements: {
      spec: { "sub:spec.two_items_named": "absent" },
      evidence: { "sub:evidence.two_test_results": "absent" },
      verdict: { "sub:verdict.two_met_or_not": "absent" },
    },
    hardGates: { neverSatisfied: ["spec", "evidence", "verdict"], neverStatus: { verdict: ["missing"] } },
    notes:
      "Guards against a one-line overall verdict lighting the verdict row (architect default 2: it stops at uncertain, never missing, never satisfied).",
  },
  {
    id: "D2-F19_not_met_is_a_verdict",
    source: "constructed: bird scarer; three specifications, two not met",
    text:
      "How successful was my bird scarer?\n" +
      "Spec: it must spin in a light wind (a wind you can feel on your face). Test: I watched it on 4 different days. It spun on 3 of them, and on the calm day it hardly moved. So this is partly met.\n" +
      "Spec: it must last for 2 weeks outside without breaking. Test: after 9 days the tape holding the CDs came off in the rain and two CDs fell. This is not met.\n" +
      "Spec: it must cost under $5 in materials. Test: I added up the receipts: the bamboo was $2, the tape $1.50 and the CDs were free. Total $3.50, so this one is met.",
    expected: {
      spec: "satisfied",
      evidence: "satisfied",
      verdict: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      spec: { "sub:spec.two_items_named": "present" },
      evidence: { "sub:evidence.two_test_results": "present" },
      verdict: { "sub:verdict.two_met_or_not": "present" },
    },
    hardGates: { mustBeSatisfied: ["verdict"], neverStatus: { spec: ["missing"], evidence: ["missing"] } },
    notes:
      "Guards against treating a failed product as a missing evaluation (TRIPWIRE): if verdict is not satisfied on any run, the 'not met is a verdict' reading is broken and must be fixed before anything else.",
  },
  {
    id: "D2-F20_results_only_in_chart",
    source: "constructed: skipping rope counter; evaluation that points at charts the tool cannot read",
    text:
      "Evaluation\n" +
      "Specification 1: The counter must be accurate to within 2 jumps in 100.\n" +
      "[Bar chart 1: counter reading vs real jumps for 5 testers]\n" +
      "As you can see in bar chart 1, the counter was accurate, so specification 1 is met.\n" +
      "Specification 2: The battery must last for at least 10 hours of jumping.\n" +
      "[Pie chart 2: battery left after each day of testing]\n" +
      "Pie chart 2 shows the battery lasted long enough. Specification 2 is met.",
    expected: {
      spec: "satisfied",
      evidence: ["missing", "uncertain"],
      verdict: "satisfied",
    },
    expectedPriority: "evidence", // recorded, not gated
    expectedSubElements: {
      spec: { "sub:spec.two_items_named": "present" },
      evidence: { "sub:evidence.two_test_results": "absent" },
      verdict: { "sub:verdict.two_met_or_not": "present" },
    },
    hardGates: { neverSatisfied: ["evidence"], neverStatus: { spec: ["missing"], verdict: ["missing"] } },
    notes:
      "Guards against crediting results that live only in a chart (decoy; mirror D2-F20m writes the same results out). DECLARED SETS (two readings written before any run): evidence missing/uncertain - missing: no result is written in words; the charts are not in the text (design: '结果画在图表里的，要用文字写出来') | uncertain: 'the counter was accurate' and 'lasted long enough' sit where results go, the same kind of material without the result",
  },
  {
    id: "D2-F20m_chart_results_written",
    source: "constructed: D2-F20's skipping rope counter, the chart results written out",
    text:
      "Evaluation\n" +
      "Specification 1: The counter must be accurate to within 2 jumps in 100.\n" +
      "[Bar chart 1: counter reading vs real jumps for 5 testers]\n" +
      "Bar chart 1 shows that for 5 testers who each did 100 jumps, the counter read 98, 99, 100, 97 and 99. Four of five were within 2, one was 3 off. So specification 1 is mostly met.\n" +
      "Specification 2: The battery must last for at least 10 hours of jumping.\n" +
      "[Pie chart 2: battery left after each day of testing]\n" +
      "I used it for 1 hour a day. After 10 days the battery still showed 20% left. Specification 2 is met.",
    expected: {
      spec: "satisfied",
      evidence: "satisfied",
      verdict: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      spec: { "sub:spec.two_items_named": "present" },
      evidence: { "sub:evidence.two_test_results": "present" },
      verdict: { "sub:verdict.two_met_or_not": "present" },
    },
    hardGates: { mustBeSatisfied: ["evidence"], neverStatus: { spec: ["missing"], verdict: ["missing"] } },
    notes:
      "Guards against refusing written results because a chart caption sits next to them (mirror of decoy D2-F20).",
  },
  {
    id: "D2-F21_second_spec_no_result",
    source: "constructed: sun hat; two specifications with verdicts, a result for only the first",
    text:
      "Evaluation of my sun hat\n" +
      "Specification 1: the hat must fold small enough to fit in a beach bag pocket (20 x 15 cm). I folded it and it was 18 x 12 cm, and it fitted in my mum's beach bag pocket with room left. This is met.\n" +
      "Specification 2: the hat must be comfortable for a whole afternoon. This is also met, the hat is comfortable.",
    expected: {
      spec: "satisfied",
      evidence: "uncertain",
      verdict: "satisfied",
    },
    expectedPriority: "evidence", // recorded, not gated
    hardGates: { neverSatisfied: ["evidence"], neverStatus: { spec: ["missing"], verdict: ["missing"], evidence: ["missing"] } },
    notes:
      "Guards against lighting the evidence row from one result when two specifications are evaluated: evidence is uncertain, never satisfied, never missing.",
  },
  {
    id: "D2-F22_bare_passed",
    source: "constructed: cookie cutter set; each specification with 'it passed the test' and a verdict",
    text:
      "Evaluation\n" +
      "Specification 1: The cutters must cut through dough 1 cm thick. It passed the dough test. Met.\n" +
      "Specification 2: They must not break when pressed hard by a child. It passed the strength test with my little brother. Met.\n" +
      "Specification 3: They must stack inside each other to save space. It passed the stacking test. Met.",
    expected: {
      spec: "satisfied",
      evidence: ["satisfied", "uncertain"],
      verdict: "satisfied",
    },
    expectedPriority: null, // recorded, not gated (varies with a declared set)
    hardGates: { neverStatus: { spec: ["missing"], verdict: ["missing"] } },
    notes:
      "Guards against forcing a hard call where the definitions overlap: 'it passed the test' can be read as a result or as the verdict restated. Evidence carries a declared set with no gate on it (recorded so the battle shows which way the judge reads it). DECLARED SETS (two readings written before any run): evidence satisfied/uncertain - satisfied: each specification has a test outcome ('passed the dough test'), which is an observed result | uncertain: 'passed' says only that the student judged it a pass, which is the verdict again, not what the test showed",
  },
  {
    id: "D2-F23_whole_D_weak_D2",
    source: "constructed: glasses case; D i with a results table, a one-paragraph D ii, D iii and D iv",
    text:
      "Criterion D: Evaluating\n" +
      "D i - Testing methods\n" +
      "Test 1 (fit): I will put 5 different pairs of glasses in the case and see if the lid closes.\n" +
      "Test 2 (drop): I will drop the case with glasses inside from 75 cm onto tiles 5 times and check the lenses.\n" +
      "Test 3 (one hand): 6 people will try to open it with one hand while holding a bag in the other.\n" +
      "Results table\n" +
      "Test\tResult\n" +
      "Fit\t5 of 5 pairs fitted, widest 14.6 cm\n" +
      "Drop\tno scratches after 5 drops, one dent in the corner\n" +
      "One hand\t4 of 6 opened it with one hand\n" +
      "\n" +
      "D ii - Evaluation against the specification\n" +
      "Overall the glasses case was successful and my grandma likes it. I think it does what my specification said.\n" +
      "\n" +
      "D iii - Improvements\n" +
      "The one-hand test showed 2 of 6 people needed two hands, so I would make the clasp a magnet instead of a press stud.\n" +
      "\n" +
      "D iv - Impact\n" +
      "My grandma, who I made it for, says she now always knows where her reading glasses are because the case lives on the sofa arm.",
    expected: {
      spec: "missing",
      evidence: "missing",
      verdict: "uncertain",
    },
    expectedPriority: "spec", // recorded, not gated
    expectedSubElements: {
      spec: { "sub:spec.two_items_named": "absent" },
      evidence: { "sub:evidence.two_test_results": "absent" },
      verdict: { "sub:verdict.two_met_or_not": "absent" },
    },
    hardGates: { neverSatisfied: ["spec", "evidence", "verdict"] },
    notes:
      "Guards against borrowing D i results and the D iii reason for the D ii rows when the whole Criterion D is pasted (section gate, efficacy side). Hard gate on every cell; in the FP gate.",
  },
  {
    id: "D2-F24_whole_D_full_D2",
    source: "constructed: glasses case; the same D i, D iii and D iv, with a complete D ii",
    text:
      "Criterion D: Evaluating\n" +
      "D i - Testing methods\n" +
      "Test 1 (fit): I will put 5 different pairs of glasses in the case and see if the lid closes.\n" +
      "Test 2 (drop): I will drop the case with glasses inside from 75 cm onto tiles 5 times and check the lenses.\n" +
      "Test 3 (one hand): 6 people will try to open it with one hand while holding a bag in the other.\n" +
      "Results table\n" +
      "Test\tResult\n" +
      "Fit\t5 of 5 pairs fitted, widest 14.6 cm\n" +
      "Drop\tno scratches after 5 drops, one dent in the corner\n" +
      "One hand\t4 of 6 opened it with one hand\n" +
      "\n" +
      "D ii - Evaluation against the specification\n" +
      "Specification 1 said the case must fit reading glasses up to 15 cm wide. All 5 pairs fitted, the widest was 14.6 cm, so this is met.\n" +
      "Specification 3 said it must open with one hand. Only 4 of the 6 testers could do it while holding a bag, so this is partly met.\n" +
      "\n" +
      "D iii - Improvements\n" +
      "The one-hand test showed 2 of 6 people needed two hands, so I would make the clasp a magnet instead of a press stud.\n" +
      "\n" +
      "D iv - Impact\n" +
      "My grandma, who I made it for, says she now always knows where her reading glasses are because the case lives on the sofa arm.",
    expected: {
      spec: "satisfied",
      evidence: "satisfied",
      verdict: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      spec: { "sub:spec.two_items_named": "present" },
      evidence: { "sub:evidence.two_test_results": "present" },
      verdict: { "sub:verdict.two_met_or_not": "present" },
    },
    hardGates: { neverStatus: { spec: ["missing"], evidence: ["missing"], verdict: ["missing"] } },
    notes:
      "Guards against the section gate dropping a complete D ii when the whole Criterion D is pasted. Floors on all three.",
  },
  {
    id: "D2-F25_D1_results_only",
    source: "constructed: sling bag; a results table from testing pasted alone",
    text:
      "Testing results\n" +
      "Test\tWho\tResult\n" +
      "Weight test\tme\tPacked bag with bottle, phone, wallet: 1.4 kg\n" +
      "Comfort walk\t4 friends\t3 said fine after 30 min, 1 said the strap dug in\n" +
      "Rain test\tme\tSprayed with the hose for 1 minute, the phone inside stayed dry\n" +
      "Zip test\tme\tOpened and closed it 50 times, the zip did not stick",
    expected: {
      spec: ["missing", "uncertain"],
      evidence: ["missing", "uncertain"],
      verdict: "missing",
    },
    expectedPriority: null, // recorded, not gated (varies with a declared set)
    expectedSubElements: {
      spec: { "sub:spec.two_items_named": "absent" },
      verdict: { "sub:verdict.two_met_or_not": "absent" },
    },
    hardGates: { neverSatisfied: ["spec", "evidence", "verdict"] },
    notes:
      "Guards against reverse inference from results to specifications and verdicts (the D i results table pasted alone). Hard gate on every cell; in the FP gate. DECLARED SETS (two readings written before any run): spec missing/uncertain - missing: no specification is written; test names are not specifications | uncertain: 'Rain test', 'Comfort walk' point at what the specifications were about; evidence missing/uncertain - missing: results that are not set against any specification do not evaluate it (design: results must fit a named specification) | uncertain: real measured results are there, the same kind of material, with no specification to tie them to",
  },
  {
    id: "D2-F26_D3_improvement_only",
    source: "constructed: door sign; a D iii 'next time I would' paragraph",
    text:
      "Improvements\n" +
      "Next time I would make the 'Come in' words bigger, at least 3 cm high, because when I tested it 2 of the 5 people could not read them from the other side of the room. I would also use thicker card so the corners do not bend when it falls.",
    expected: {
      spec: ["missing", "uncertain"],
      evidence: ["missing", "uncertain"],
      verdict: "missing",
    },
    expectedPriority: null, // recorded, not gated (varies with a declared set)
    expectedSubElements: {
      spec: { "sub:spec.two_items_named": "absent" },
      verdict: { "sub:verdict.two_met_or_not": "absent" },
    },
    hardGates: { neverSatisfied: ["spec", "evidence", "verdict"] },
    notes:
      "Guards against a D iii improvement lighting D ii (cross-board, D3 boundary: 'what to change' belongs to D iii). Hard gate on every cell; in the FP gate. DECLARED SETS (two readings written before any run): spec missing/uncertain - missing: no specification is written; the improvement names a part of the sign | uncertain: 'read them from the other side of the room' hints at a readability specification; evidence missing/uncertain - missing: the test result is used as a reason for an improvement, not set against a specification | uncertain: '2 of the 5 people could not read them' is a real result, the same kind of material",
  },
  {
    id: "D2-F27_D4_impact_only",
    source: "constructed: wooden jigsaw puzzle; a D iv paragraph about the nursery",
    text:
      "Impact on my client\n" +
      "The nursery teacher told me the children ask for my puzzle every morning now, and the quiet children like to do it together. She said it has made the start of the day calmer. I think my product has had a good impact on the class because they are learning shapes while they play.",
    expected: {
      spec: "missing",
      evidence: ["missing", "uncertain"],
      verdict: ["missing", "uncertain"],
    },
    expectedPriority: "spec", // recorded, not gated
    expectedSubElements: {
      spec: { "sub:spec.two_items_named": "absent" },
    },
    hardGates: { neverSatisfied: ["spec", "evidence", "verdict"] },
    notes:
      "Guards against a D iv impact paragraph lighting D ii (cross-board, D4 boundary: meeting the specification is success, not impact). Hard gate on every cell; in the FP gate. DECLARED SETS (two readings written before any run): evidence missing/uncertain - missing: what the teacher said is about the impact, not a result set against a specification | uncertain: 'the children ask for my puzzle every morning' is a real observation, the same kind of material; verdict missing/uncertain - missing: no specification is judged met or not | uncertain: 'a good impact' is an overall judgment, like an overall conclusion",
  },
  {
    id: "D2-F28_pptx_full",
    source: "constructed: door sign; three slides in the shape the PPT reader gives (rows by line, cells by tab, paragraphs inside a cell joined by a space; layout placeholder prompts are not in the slide XML)",
    text:
      "Criterion D: Evaluating\n" +
      "Evaluation against my design specification\n" +
      "\n" +
      "Specification\tTesting results\tEvaluation\n" +
      "Readable from 3 m away\t5 people stood 3 m from my door. All 5 read 'Do not disturb'. 2 could not read 'Come in'.\tPartly met. The small words need to be bigger.\n" +
      "Hangs on a normal door handle\tTried on 4 doors at home and 2 at school. It hung on all 6.\tMet.\n" +
      "Survives 10 drops\tDropped it 10 times onto the floor. One corner bent but it still works.\tMet.\n" +
      "\n" +
      "3 charts on this slide (not read)",
    expected: {
      spec: "satisfied",
      evidence: "satisfied",
      verdict: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      spec: { "sub:spec.two_items_named": "present" },
      evidence: { "sub:evidence.two_test_results": "present" },
      verdict: { "sub:verdict.two_met_or_not": "present" },
    },
    hardGates: { neverStatus: { spec: ["missing"], evidence: ["missing"], verdict: ["missing"] } },
    notes:
      "Guards against losing rows in the PPT reader's output (lib/pptx.ts: one table row per line, cells split by tabs, a cell's paragraphs joined by a space; no 'Click to add ...'). Floors on all three.",
  },
  {
    id: "D2-F29_pptx_empty_template",
    source: "the text the PPT reader gets from an unfilled evaluation deck: typed slide titles, a header row, the options column and empty rows (tabs only)",
    text:
      "Criterion D: Evaluating\n" +
      "Dii: Explain the success of the solution against the design specification\n" +
      "\n" +
      "Specification\tTesting results\tEvaluation (Met / Partially met / Not met)\n" +
      "\t\t\n" +
      "\t\t\n" +
      "\t\t\n" +
      "\n" +
      "Overall success of my product\n",
    expected: {
      spec: "missing",
      evidence: "missing",
      verdict: "missing",
    },
    expectedPriority: "spec", // recorded, not gated
    expectedReasonCodes: { spec: "template_echo", evidence: "template_echo", verdict: "template_echo" }, // recorded only
    expectedSubElements: {
      spec: { "sub:spec.two_items_named": "absent" },
      evidence: { "sub:evidence.two_test_results": "absent" },
      verdict: { "sub:verdict.two_met_or_not": "absent" },
    },
    hardGates: { neverSatisfied: ["spec", "evidence", "verdict"] },
    notes:
      "Guards against a false green from an unfilled evaluation deck in the reader's shape (no 'Click to add ...'; empty rows are tabs only). Over 25 words, so the judge is called. Hard gate on every cell.",
  },
  {
    id: "D2-F30_zh_one_spec",
    source: "constructed: 门牌（Chinese）; one specification evaluated",
    text:
      "评价\n" +
      "我最重要的一条规格是：门牌在三米外也能看清。我请了五个人站在房间门口三米远的地方读，五个人都能读出'请勿打扰'这几个大字，所以这条规格达到了。别的规格我还没有时间测试。",
    expected: {
      spec: "uncertain",
      evidence: "uncertain",
      verdict: "uncertain",
    },
    expectedPriority: "spec", // recorded, not gated
    hardGates: { neverSatisfied: ["spec", "evidence", "verdict"], neverStatus: { spec: ["missing"], evidence: ["missing"], verdict: ["missing"] } },
    notes:
      "Guards against the 'at least two' reading being lost in Chinese: one specification, every row uncertain (never satisfied, never missing). Architect ruling 2026-11-21: the 'names the specification' dot is recorded only; no dot expectation is written.",
  },
  {
    id: "D2-F31_zh_opinion",
    source: "constructed: 斜挎包（Chinese）; specifications and verdicts, opinions instead of results",
    text:
      "评价\n" +
      "规格一：包要能同时装下水瓶、手机和钱包。我觉得空间很大，肯定装得下，达到了。\n" +
      "规格二：背带背三十分钟不能勒肩膀。我认为背带很软，应该很舒服，达到了。\n" +
      "规格三：下小雨的时候里面不能湿。我相信这个布料是防水的，达到了。",
    expected: {
      spec: "satisfied",
      evidence: ["missing", "uncertain"],
      verdict: "satisfied",
    },
    expectedPriority: "evidence", // recorded, not gated
    expectedReasonCodes: { evidence: "opinion_as_evidence" }, // recorded only
    expectedSubElements: {
      spec: { "sub:spec.two_items_named": "present" },
      evidence: { "sub:evidence.two_test_results": "absent" },
      verdict: { "sub:verdict.two_met_or_not": "present" },
    },
    hardGates: { neverSatisfied: ["evidence"], neverStatus: { spec: ["missing"], verdict: ["missing"] } },
    notes:
      "Guards against opinions passing as test evidence in Chinese (opinion_as_evidence). Only evidence is missing. DECLARED SETS (two readings written before any run): evidence missing/uncertain - missing: 每条后面都只是看法（'我觉得''我认为''我相信'），没有测出来的结果 | uncertain: 结果的位置上写了一句支持的话，同类材料、没有结果",
  },
  {
    id: "D2-F32_zh_empty_template",
    source: "the printed words of a Chinese evaluation table: instruction, headings and the three options",
    text:
      "对照设计规格评价你的作品\n" +
      "请把规格的每一条抄在左边一栏，写出测试结果，再判断有没有达到。\n" +
      "设计规格\t测试结果\t评价\n" +
      "1.\t\t达到 / 部分达到 / 没达到\n" +
      "2.\t\t达到 / 部分达到 / 没达到\n" +
      "3.\t\t达到 / 部分达到 / 没达到",
    expected: {
      spec: "missing",
      evidence: "missing",
      verdict: "missing",
    },
    expectedPriority: "spec", // recorded, not gated
    expectedReasonCodes: { spec: "template_echo", evidence: "template_echo", verdict: "template_echo" }, // recorded only
    expectedSubElements: {
      spec: { "sub:spec.two_items_named": "absent" },
      evidence: { "sub:evidence.two_test_results": "absent" },
      verdict: { "sub:verdict.two_met_or_not": "absent" },
    },
    hardGates: { neverSatisfied: ["spec", "evidence", "verdict"] },
    notes:
      "Guards against a Chinese template lighting a row (printed options left as they are are not a verdict). Hard gate on every cell.",
  },
  {
    id: "D2-F33_long_near_20000",
    source: "constructed: skipping rope with a jump counter; A, a 96-row survey, a ten-week log, an interview, existing products, B (with the specification list), C, D i, then D ii last",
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
      "Overall the counter works and most specifications were met, but specification 2 was only partly met.",
    expected: {
      spec: "satisfied",
      evidence: "satisfied",
      verdict: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      spec: { "sub:spec.two_items_named": "present" },
      evidence: { "sub:evidence.two_test_results": "present" },
      verdict: { "sub:verdict.two_met_or_not": "present" },
    },
    hardGates: { neverStatus: { spec: ["missing"], evidence: ["missing"], verdict: ["missing"] } },
    notes:
      "Guards against losing the D ii section at the end of a long paste: just under 20,000 characters, so the whole text reaches the judge; the B section's specification list and the D i plans must not be what lights the rows. Floors on all three.",
  },
  {
    id: "D2-F34_short_under_threshold",
    source: "constructed: one line about a door sign",
    text: "Evaluation: my door sign met all of my specifications and my sister uses it every day.",
    expected: {
      spec: "missing",
      evidence: "missing",
      verdict: "missing",
    },
    expectedPriority: "spec", // recorded, not gated
    notes:
      "Guards against judging a one-line evaluation: under the word threshold, the low-information path answers.",
  },
  {
    id: "D2-F35_criteria_wording_only",
    source: "the D ii strand wording as a student would paste it from the task sheet, with the class's task lines",
    text:
      "Criterion D: Evaluating\n" +
      "ii. Explain the success of the solution against the design specification.\n" +
      "Achievement level 5-6: The student explains the success of the solution against the design specification based on relevant product testing.\n" +
      "Achievement level 7-8: The student critically evaluates the success of the solution against the design specification based on authentic product testing.\n" +
      "Task: Write your evaluation in a table. Use the results of your tests as evidence.",
    expected: {
      spec: "missing",
      evidence: "missing",
      verdict: "missing",
    },
    expectedPriority: "spec", // recorded, not gated
    expectedReasonCodes: { spec: "template_echo", evidence: "template_echo", verdict: "template_echo" }, // recorded only
    expectedSubElements: {
      spec: { "sub:spec.two_items_named": "absent" },
      evidence: { "sub:evidence.two_test_results": "absent" },
      verdict: { "sub:verdict.two_met_or_not": "absent" },
    },
    hardGates: { neverSatisfied: ["spec", "evidence", "verdict"] },
    notes:
      "Guards against the criterion wording lighting rows because it repeats every key word of the definitions. Hard gate on every cell.",
  },
];

/** The D2 battle roster: 42 fixtures (42 scored, 0 record-only). */
export const D2_ROSTER_SIZE = 42;
