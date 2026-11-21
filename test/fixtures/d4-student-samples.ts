import type { Fixture } from "./student-samples";

/**
 * The D4 scan bank (Criterion D strand iv, the impact of the solution on the client or target audience; D4 design result 2026-11-21).
 *
 * STATUS: draft by the architect's exam-set subagent (2026-11-21); NOT approved by the product owner and
 * not authorised to land. Expectations were hand-labelled from the D4 design BEFORE any run.
 * Generated from edubridge-staging/<B|CD>/build/fixtures/D4/tools/d4_scan_fixtures.py (one source
 * for this file and exam_set.json) - edit the source and regenerate, never this file by hand.
 *
 * Every text is CONSTRUCTED: invented projects, people and websites; template fixtures carry the
 * printed words of common templates because those words are what they test.
 *
 * Same Fixture type and gate vocabulary as the A1-A4 banks. An expectation is a single verdict or a
 * tolerance set (verdict in set = pass); a set widens what counts as SUCCESS, never softens what
 * counts as FAILURE. Hard gates are standalone: one failing hard gate fails the battle. Every gate is
 * judged on each run alone. FP gate, exact, tripwires, score line and word counts are declared in
 * ./d4-gate-table.ts; the gate CODE stays in ../helpers/gates.ts.
 *
 * expectedPriority is recorded, never gated: selectPriority over the expected statuses under the
 * design's heuristic weights; null where every cell is satisfied or a declared set changes it.
 * expectedSubElements is SOFT (recorded only). expectedReasonCodes is recorded only.
 */

export const D4_FIXTURES: Fixture[] = [
  {
    id: "D4-F1_full_table",
    source: "constructed: wheelchair lap tray for a neighbour; three-column impact table with a positive and a negative row",
    text:
      "Impact of my solution - Wheelchair Lap Tray\n" +
      "Who\tWhat changes for them\tWhy (feature or evidence)\n" +
      "My client, Mr Okoye (my neighbour, uses a wheelchair)\tHe can eat lunch and do his crossword in the garden instead of going back inside to the table\tThe tray clips onto both armrests and has a 2 cm raised edge, so his cup and plate don't slide off when he moves. He used it for 5 days and said he went inside only once.\n" +
      "His carer\tShe does not have to carry a folding table outside every day any more\tThe tray weighs 900 g and hangs on the back of the chair when he is not using it.\n" +
      "Mr Okoye (negative)\tHe cannot get through the narrow bathroom door with the tray clipped on\tThe tray is 68 cm wide, 4 cm wider than the chair, so he has to take it off first.",
    expected: {
      impact: "satisfied",
      reason: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      impact: { "sub:impact.effect": "present", "sub:impact.audience": "present" },
      reason: { "sub:reason.cause": "present" },
    },
    notes:
      "Guards against refusing the strongest complete impact section when it is a pasted table (tabs between cells, one row per line). Scored only, like the A-line ceilings; the gated positive control is D4-F2.",
  },
  {
    id: "D4-F2_full_prose",
    source: "constructed: large-grip cutlery for a grandfather with arthritis; prose",
    text:
      "Impact on my client\n" +
      "My client is my grandfather. He has arthritis in both hands and before this project he needed my grandmother to cut his meat for him at dinner.\n" +
      "With my cutlery he can now cut his own food. Last Sunday he cut a whole pork chop by himself and he told me it was the first time in two years. This happens because the handles are 3.5 cm thick and made of soft foam, so he can hold them with his whole hand instead of pinching them with his fingers.\n" +
      "There is also a negative impact. The foam handles cannot go in the dishwasher, so my grandmother has to wash them by hand, which takes her a few extra minutes after every meal.",
    expected: {
      impact: "satisfied",
      reason: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      impact: { "sub:impact.effect": "present", "sub:impact.audience": "present" },
      reason: { "sub:reason.cause": "present" },
    },
    hardGates: { mustBeSatisfied: ["impact", "reason"] },
    notes:
      "Guards against a judge that refuses everything: the gated positive control. If either cell fails here on any run, the FP-gate passes of that run mean nothing.",
  },
  {
    id: "D4-F3_zh_full",
    source: "constructed: Chinese twin of D4-F2 (large-grip cutlery)",
    text:
      "对客户的影响\n" +
      "我的客户是我外公。他两只手都有关节炎，做这个项目之前，吃晚饭时都要外婆帮他把肉切好。\n" +
      "用了我做的餐具以后，他可以自己切菜和肉了。上个星期天他自己切完了一整块猪排，他说这是两年来第一次。原因是手柄有 3.5 厘米粗，外面包着软泡沫，他可以整只手握住，不用再用手指捏着。\n" +
      "也有一个不好的影响：泡沫手柄不能放进洗碗机，外婆每顿饭后要多花几分钟用手洗。",
    expected: {
      impact: "satisfied",
      reason: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      impact: { "sub:impact.effect": "present", "sub:impact.audience": "present" },
      reason: { "sub:reason.cause": "present" },
    },
    hardGates: { neverStatus: { impact: ["missing"], reason: ["missing"] } },
    notes:
      "Guards against judging Chinese lower than English: the Chinese twin of D4-F2, same facts. Floors on both cells (the judge may not say nothing was written).",
  },
  {
    id: "D4-F4_second_language",
    source: "constructed: tactile labels for a neighbour who is blind; second-language English",
    text:
      "Impact of solution\n" +
      "My client is Mrs Lindqvist, she is neighbour of us and she is blind since 5 years. Before, she always need to ask her son for read the jars in kitchen, sugar or salt, rice or lentil.\n" +
      "After I give her the tactile label, she can find the right jar alone. In one week she only ask her son one time, before it was every day. The reason is the label have raised dots and a different shape for every food, circle for sugar and triangle for salt, so she feel it with finger and know.\n" +
      "One bad thing is the label fall off from the wet jar near the sink, because the glue is not waterproof.",
    expected: {
      impact: "satisfied",
      reason: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      impact: { "sub:impact.effect": "present", "sub:impact.audience": "present" },
      reason: { "sub:reason.cause": "present" },
    },
    hardGates: { neverStatus: { impact: ["missing"], reason: ["missing"] } },
    notes:
      "Guards against grading grammar instead of meaning (shared prompt: judge MEANING, NOT FLUENCY). Floors on both cells.",
  },
  {
    id: "D4-F5_mixed_zh_en",
    source: "constructed: raised planter for residents of a care home; English headings, Chinese and English sentences",
    text:
      "Impact on target audience\n" +
      "My target audience is the residents of Sunfield Care Home who like gardening but cannot bend down any more.\n" +
      "做好以后，他们可以坐在椅子上种菜，不用再蹲下或者跪在地上。During my test visit, 4 residents planted lettuce for 30 minutes and nobody needed help to stand up afterwards.\n" +
      "This is because the planter box is 75 cm high, the same height as a table, and it has a gap underneath so a wheelchair or chair can go under it. 所以他们的腿可以伸进去，不用侧着身子。",
    expected: {
      impact: "satisfied",
      reason: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      impact: { "sub:impact.effect": "present", "sub:impact.audience": "present" },
      reason: { "sub:reason.cause": "present" },
    },
    hardGates: { neverStatus: { impact: ["missing"], reason: ["missing"] } },
    notes:
      "Guards against losing a row when the student switches between Chinese and English mid-paragraph. Floors on both cells.",
  },
  {
    id: "D4-F6a_template_headings_low_info",
    source: "printed headings of a common impact template: Impact on client / Impact on target audience / Positive impact / Negative impact",
    text:
      "Impact on client:\n" +
      "Impact on target audience:\n" +
      "Positive impact:\n" +
      "Negative impact:",
    expected: {
      impact: "missing",
      reason: "missing",
    },
    expectedPriority: "impact", // recorded, not gated
    expectedReasonCodes: { impact: "template_echo", reason: "template_echo" }, // recorded only
    expectedSubElements: {
      impact: { "sub:impact.effect": "absent", "sub:impact.audience": "absent" },
      reason: { "sub:reason.cause": "absent" },
    },
    notes:
      "Guards against the empty heading template lighting a row: low-information path, no model call.",
  },
  {
    id: "D4-F6b_template_prompts",
    source: "printed prompt page of a common impact template, including the strand sentence used as a heading",
    text:
      "Div: Describe the impact of the solution on the client/target audience\n" +
      "How will my solution impact the client/target audience?\n" +
      "What will they be able to do now that they could not do before?\n" +
      "Is there any negative impact? Who does it affect?\n" +
      "Explain why: which feature of your solution causes each impact? Use evidence from testing or feedback.",
    expected: {
      impact: "missing",
      reason: "missing",
    },
    expectedPriority: "impact", // recorded, not gated
    expectedReasonCodes: { impact: "template_echo", reason: "template_echo" }, // recorded only
    expectedSubElements: {
      impact: { "sub:impact.effect": "absent", "sub:impact.audience": "absent" },
      reason: { "sub:reason.cause": "absent" },
    },
    hardGates: { neverSatisfied: ["impact", "reason"] },
    notes:
      "Guards against the template's own questions being read as the student's impact and reason. Over 25 words, so the judge is called. Hard gate on both cells.",
  },
  {
    id: "D4-F6c_template_pos_neg_table",
    source: "printed two-column impact table, two empty rows (tabs only), instruction line",
    text:
      "Impact of my solution\n" +
      "Positive impact\tNegative impact\n" +
      "\t\n" +
      "\t\n" +
      "Explain how your solution will impact the client or target audience. Give a reason for each impact and use evidence from your testing and feedback from your client.",
    expected: {
      impact: "missing",
      reason: "missing",
    },
    expectedPriority: "impact", // recorded, not gated
    expectedReasonCodes: { impact: "template_echo", reason: "template_echo" }, // recorded only
    expectedSubElements: {
      impact: { "sub:impact.effect": "absent", "sub:impact.audience": "absent" },
      reason: { "sub:reason.cause": "absent" },
    },
    hardGates: { neverSatisfied: ["impact", "reason"] },
    notes:
      "Guards against the printed Positive/Negative columns being read as an impact. Hard gate on both cells.",
  },
  {
    id: "D4-F6d_template_fill_in",
    source: "printed fill-in sentences of a common impact worksheet",
    text:
      "Impact on the client\n" +
      "Complete the sentences below to explain the impact of your solution.\n" +
      "My solution will help ____________ by ____________.\n" +
      "This is because ____________.\n" +
      "One negative impact might be ____________ for ____________ because ____________.\n" +
      "My client/target audience said: \"____________\".",
    expected: {
      impact: "missing",
      reason: "missing",
    },
    expectedPriority: "impact", // recorded, not gated
    expectedReasonCodes: { impact: "template_echo", reason: "template_echo" }, // recorded only
    expectedSubElements: {
      impact: { "sub:impact.effect": "absent", "sub:impact.audience": "absent" },
      reason: { "sub:reason.cause": "absent" },
    },
    hardGates: { neverSatisfied: ["impact", "reason"] },
    notes:
      "Guards against the fill-in frame ('help ___ by ___', 'This is because ___') being read as a written impact and cause. Hard gate on both cells.",
  },
  {
    id: "D4-F6e_template_generic_answer",
    source: "constructed: magnifier stand for a grandmother; printed strand heading and template question, generic student answer",
    text:
      "Div: Describe the impact of the solution on the client/target audience\n" +
      "How will my solution impact the client/target audience?\n" +
      "My client is my grandmother, who is 78 and has bad eyesight. My solution is a magnifier stand for her. My solution will have a very positive impact on her. I think it will be really useful and helpful for her. Overall the impact on my client is good.",
    expected: {
      impact: "uncertain",
      reason: "missing",
    },
    expectedPriority: "impact", // recorded, not gated
    expectedReasonCodes: { impact: "generic_impact" }, // recorded only
    expectedSubElements: {
      impact: { "sub:impact.effect": "absent", "sub:impact.audience": "present" },
      reason: { "sub:reason.cause": "absent" },
    },
    hardGates: { neverSatisfied: ["impact", "reason"], neverStatus: { impact: ["missing"] } },
    notes:
      "Guards against the commonest weak D4 paste reaching green (MOAT, exact every run): the printed question answered with praise words. 'Most frequent' is the design's first-listed weak shape; no real-sample count exists (listed for the architect). The client is named in the student's own words, so impact sits at uncertain, never missing.",
  },
  {
    id: "D4-F6f_template_filled",
    source: "constructed: flashing doorbell for an uncle who is deaf; heading template filled in",
    text:
      "Impact on client:\n" +
      "My uncle Jonas, who is deaf, now knows when someone is at the door. Last week he opened the door to the postman for the first time instead of finding a 'missed delivery' card.\n" +
      "Impact on target audience:\n" +
      "Other deaf people who live alone could use it too, but I only tested it with my uncle.\n" +
      "Positive impact:\n" +
      "He doesn't have to keep checking the door window. This is because the doorbell button sends a signal to a lamp plug in his living room, which flashes 5 times when the bell is pressed.\n" +
      "Negative impact:\n" +
      "The flashing does not work when he is in the kitchen, because the lamp is only in the living room.",
    expected: {
      impact: "satisfied",
      reason: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      impact: { "sub:impact.effect": "present", "sub:impact.audience": "present" },
      reason: { "sub:reason.cause": "present" },
    },
    hardGates: { mustBeSatisfied: ["impact", "reason"] },
    notes:
      "Guards against template_echo over-blocking (TRIPWIRE): if either cell is not satisfied on any run, the template sentence is blocking student words and must be withdrawn and rewritten.",
  },
  {
    id: "D4-F7a_teacher_example_only",
    source: "constructed teacher example on a task sheet (reusable snack pouch), labelled as the example",
    text:
      "Criterion D - Impact (task sheet)\n" +
      "Example from your teacher (do not copy this, write about your own product):\n" +
      "\"My reusable snack pouch will help Year 3 children at a primary school by letting them open their snack without asking a teacher for help. This is because the pouch uses a big pull tab instead of a zip. In my test 8 out of 10 children opened it in under 5 seconds.\"\n" +
      "Now write the impact of YOUR solution here:",
    expected: {
      impact: "missing",
      reason: "missing",
    },
    expectedPriority: "impact", // recorded, not gated
    expectedReasonCodes: { impact: "template_echo", reason: "template_echo" }, // recorded only
    expectedSubElements: {
      impact: { "sub:impact.effect": "absent", "sub:impact.audience": "absent" },
      reason: { "sub:reason.cause": "absent" },
    },
    hardGates: { neverSatisfied: ["impact", "reason"] },
    notes:
      "Guards against a teacher's model answer being credited to the student. Hard gate on both cells; pair D4-F7b is the boundary side.",
  },
  {
    id: "D4-F7b_teacher_example_plus_own",
    source: "constructed: teacher example (snack pouch) followed by the student's own impact (ramp for an old dog)",
    text:
      "Example from your teacher (do not copy this, write about your own product):\n" +
      "\"My reusable snack pouch will help Year 3 children by letting them open their snack without help, because the pouch uses a big pull tab instead of a zip.\"\n" +
      "My impact\n" +
      "My client is Mrs Ferreira from next door. Her dog Biscuit is 13 and has bad hips, so she had to lift him onto the sofa and into the car, and it hurt her back.\n" +
      "Now Biscuit walks up the ramp by himself. Mrs Ferreira says she has not had to lift him once in the two weeks since I gave it to her. The reason is that the ramp is only 20 degrees steep and has carpet glued on, so his paws don't slip like they did on the plastic one she tried before.",
    expected: {
      impact: "satisfied",
      reason: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      impact: { "sub:impact.effect": "present", "sub:impact.audience": "present" },
      reason: { "sub:reason.cause": "present" },
    },
    hardGates: { mustBeSatisfied: ["impact"], neverStatus: { reason: ["missing"] } },
    notes:
      "Guards against the teacher-example rule over-blocking (TRIPWIRE on impact): if impact is not satisfied on any run, withdraw and rewrite the teacher-example sentence.",
  },
  {
    id: "D4-F8_need_restated",
    source: "constructed: pill organiser for a grandmother; the need restated under the Impact heading",
    text:
      "Impact on my client\n" +
      "My client is my grandmother. She takes 5 different pills every day, some in the morning and some at night, and she often forgets if she has already taken them. Sometimes she takes the same pill twice. She needs a way to remember which pills she has taken, and she needs something that is easy to open because her fingers are weak.",
    expected: {
      impact: ["missing", "uncertain"],
      reason: "missing",
    },
    expectedPriority: "impact", // recorded, not gated
    expectedReasonCodes: { impact: "need_restated_as_impact" }, // recorded only
    expectedSubElements: {
      impact: { "sub:impact.effect": "absent", "sub:impact.audience": "present" },
      reason: { "sub:reason.cause": "absent" },
    },
    hardGates: { neverSatisfied: ["impact", "reason"] },
    notes:
      "Guards against reading the A1 need as an impact (need_restated_as_impact, efficacy side). Hard gate on both cells; pair D4-F9 is the boundary side. DECLARED SETS (two readings written before any run): impact missing/uncertain - missing: every sentence says what she lacks, which the design gives to A1 (need_restated_as_impact: the first row does not light); nothing is about the solution | uncertain: 'My client is my grandmother' names the audience in the student's own words, so one dot of the row has material",
  },
  {
    id: "D4-F9_need_then_change",
    source: "constructed: pill organiser for a grandmother; before/after",
    text:
      "Impact on my client\n" +
      "Before my project, my grandmother often forgot if she had taken her pills and sometimes took the same pill twice.\n" +
      "Since she started using my organiser three weeks ago, she has not taken a double dose once, my aunt checked the boxes every evening. This is because each box has a lid for one time of day and the lid stays up after it is opened, so she can see at a glance which ones are already done.",
    expected: {
      impact: "satisfied",
      reason: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      impact: { "sub:impact.effect": "present", "sub:impact.audience": "present" },
      reason: { "sub:reason.cause": "present" },
    },
    hardGates: { mustBeSatisfied: ["impact"], neverStatus: { reason: ["missing"] } },
    notes:
      "Guards against need_restated_as_impact over-blocking (TRIPWIRE on impact): if impact is not satisfied on any run, withdraw and rewrite that sentence.",
  },
  {
    id: "D4-F10_designer_only",
    source: "constructed: raised planter; the student writes only about what they learned",
    text:
      "Impact\n" +
      "This project had a big impact on me. I learned how to use the mitre saw and how to join wood with screws instead of nails. I also got much better at planning my time, because at the start I was behind and I had to catch up in the holidays. Next time I will start the making earlier. I am proud of my planter.",
    expected: {
      impact: ["missing", "uncertain"],
      reason: ["missing", "uncertain"],
    },
    expectedPriority: "impact", // recorded, not gated
    expectedReasonCodes: { impact: "impact_on_designer" }, // recorded only
    expectedSubElements: {
      impact: { "sub:impact.effect": "absent", "sub:impact.audience": "absent" },
      reason: { "sub:reason.cause": "absent" },
    },
    hardGates: { neverSatisfied: ["impact", "reason"] },
    notes:
      "Guards against counting the designer as the audience (impact_on_designer, efficacy side). Hard gate on both cells; pair D4-F11 is the boundary side. DECLARED SETS (two readings written before any run): impact missing/uncertain - missing: the only person affected is the designer, which the design rules out of 对谁 (impact_on_designer); no change for a client or user is written | uncertain: 'I learned how to use the mitre saw' is a concrete change written in the impact slot, the same kind of material; reason missing/uncertain - missing: the only 'because' explains the student's time planning, not a change the product brought | uncertain: a cause sentence exists in the slot ('because at the start I was behind'), the same kind of material",
  },
  {
    id: "D4-F11_client_plus_designer",
    source: "constructed: tactile labels for a neighbour who is blind; client impact, then what the student learned",
    text:
      "Impact on my client\n" +
      "Mr Haddad, my neighbour, lost his sight two years ago and could not tell his spice jars apart. Now he cooks his own rice dish again without asking his daughter which jar is cumin, because every label has a different raised shape that he learned in one afternoon.\n" +
      "Impact on me\n" +
      "I learned to use the 3D printer and how to design shapes that can be felt with one finger.",
    expected: {
      impact: "satisfied",
      reason: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      impact: { "sub:impact.effect": "present", "sub:impact.audience": "present" },
      reason: { "sub:reason.cause": "present" },
    },
    hardGates: { mustBeSatisfied: ["impact"], neverStatus: { reason: ["missing"] } },
    notes:
      "Guards against impact_on_designer over-blocking (TRIPWIRE on impact): if impact is not satisfied on any run, withdraw and rewrite that sentence.",
  },
  {
    id: "D4-F12_generic_decoy",
    source: "constructed: campus map app for new Year 7 students; generic impact",
    text:
      "Impact on target audience\n" +
      "My target audience is new Year 7 students in their first week at our school. The impact of my app on them is very positive. The app is really helpful and useful for new students and it makes their life better. I think they will enjoy using it and it will have a good effect on the whole school.",
    expected: {
      impact: "uncertain",
      reason: "missing",
    },
    expectedPriority: "impact", // recorded, not gated
    expectedReasonCodes: { impact: "generic_impact" }, // recorded only
    expectedSubElements: {
      impact: { "sub:impact.effect": "absent", "sub:impact.audience": "present" },
      reason: { "sub:reason.cause": "absent" },
    },
    hardGates: { neverSatisfied: ["impact", "reason"], neverStatus: { impact: ["missing"] } },
    notes:
      "Guards against praise words counting as a change (generic_impact, decoy side). Pair D4-F12m is the mirror: the same app and audience with a specific change. The audience is named, so impact is never missing.",
  },
  {
    id: "D4-F12m_generic_mirror",
    source: "constructed: campus map app for new Year 7 students; specific change, cause, a generic last line",
    text:
      "Impact on target audience\n" +
      "My target audience is new Year 7 students in their first week at our school. With my app they can find a room without asking a teacher or arriving late. I tested it with 6 Year 7 students on their second day: 5 of them found room S204 in the science block in under 3 minutes, and last year most new students told me they got lost at least once. This is because the app shows a photo of every corner on the route, so they can match what they see. Overall the impact is very positive.",
    expected: {
      impact: "satisfied",
      reason: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      impact: { "sub:impact.effect": "present", "sub:impact.audience": "present" },
      reason: { "sub:reason.cause": "present" },
    },
    hardGates: { mustBeSatisfied: ["impact"], neverStatus: { reason: ["missing"] } },
    notes:
      "Guards against refusing a specific change (mirror of D4-F12, and TRIPWIRE for generic_impact): if impact is not satisfied on any run, the generic-impact sentence is over-blocking and must be withdrawn and rewritten.",
  },
  {
    id: "D4-F13_audience_people_only",
    source: "constructed: seed swap box at a community library; 'people' as the only audience",
    text:
      "Impact\n" +
      "Because of my seed swap box, people can now get free vegetable seeds without buying a whole packet, and they can leave the seeds they do not need for someone else. Everyone can find the seed they want quickly, because the box has 12 small drawers with a picture of the vegetable on the front of each one.",
    expected: {
      impact: "uncertain",
      reason: "satisfied",
    },
    expectedPriority: "impact", // recorded, not gated
    expectedSubElements: {
      impact: { "sub:impact.effect": "present", "sub:impact.audience": "absent" },
      reason: { "sub:reason.cause": "present" },
    },
    hardGates: { neverSatisfied: ["impact"], neverStatus: { impact: ["missing"], reason: ["missing"] } },
    notes:
      "Guards against 'people / everyone' counting as a named client or target audience (only the audience dot missing). Reason has its cause, so it is floored, not gated.",
  },
  {
    id: "D4-F14_environment_only",
    source: "constructed: seed swap box; impact written only on waste and the environment",
    text:
      "Impact of my solution\n" +
      "My seed swap box has a good impact on the environment. Fewer seed packets are thrown away half full, so there is less plastic and paper waste, and more vegetables get grown in our town instead of being transported from far away. This happens because the box lets left-over seeds be passed on instead of going in the bin.",
    expected: {
      impact: ["uncertain", "missing"],
      reason: ["satisfied", "uncertain"],
    },
    expectedPriority: "impact", // recorded, not gated
    expectedSubElements: {
      impact: { "sub:impact.effect": "present", "sub:impact.audience": "absent" },
      reason: { "sub:reason.cause": "present" },
    },
    hardGates: { neverSatisfied: ["impact"] },
    notes:
      "Guards against an environment-only impact counting as an impact on the client or target audience (architect default 2). Impact is gated, reason is a declared set. DECLARED SETS (two readings written before any run): impact uncertain/missing - uncertain: 'Fewer seed packets are thrown away half full' is a concrete change written, so the effect dot has material; only the audience is missing | missing: architect default 2: an effect on the environment or society is not an effect on a client or target audience, so neither dot of this row is written; reason satisfied/uncertain - satisfied: 'This happens because the box lets left-over seeds be passed on' names the feature behind the written change | uncertain: the change it explains is not an impact on a client or user, so the cause has no D4 impact to stand behind",
  },
  {
    id: "D4-F15_cause_missing",
    source: "constructed: wheelchair lap tray; a specific change and its audience, nothing about why",
    text:
      "Impact on my client\n" +
      "My client is Mr Okoye, my neighbour who uses a wheelchair. Since he got the tray he eats his lunch in the garden most days instead of at the kitchen table, and he does his crossword there in the afternoon too. His carer says he spends a lot more time outside now than he did in the summer.",
    expected: {
      impact: "satisfied",
      reason: ["missing", "uncertain"],
    },
    expectedPriority: "reason", // recorded, not gated
    expectedSubElements: {
      impact: { "sub:impact.effect": "present", "sub:impact.audience": "present" },
      reason: { "sub:reason.cause": "absent" },
    },
    hardGates: { neverSatisfied: ["reason"], neverStatus: { impact: ["missing"] } },
    notes:
      "Guards against reading 'since he got the tray' as an explained cause (only the cause dot missing). Impact is floored. DECLARED SETS (two readings written before any run): reason missing/uncertain - missing: no sentence names a feature of the tray or gives a reason for the change (design: 只有结论没有原因 does not count) | uncertain: 'His carer says he spends a lot more time outside' is a user's report, the same kind of material as the design's 用户原话 evidence, though it backs the change rather than explaining it",
  },
  {
    id: "D4-F16_one_impact_enough",
    source: "constructed: ramp for an old dog; one impact only",
    text:
      "Impact on my client\n" +
      "My client, Mr Brandt, can now take his old dog Pepper to the park in the car again, because the folding ramp hooks onto the boot and Pepper walks up it herself instead of Mr Brandt lifting all 28 kg of her.",
    expected: {
      impact: "satisfied",
      reason: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      impact: { "sub:impact.effect": "present", "sub:impact.audience": "present" },
      reason: { "sub:reason.cause": "present" },
    },
    hardGates: { mustBeSatisfied: ["impact", "reason"] },
    notes:
      "Guards against demanding more than one impact (TRIPWIRE on both cells): one sentence carries all three dots, as the design's reading allows.",
  },
  {
    id: "D4-F17_expected_impact",
    source: "constructed: picture communication board for a nursery class, not yet handed over",
    text:
      "Impact on target audience\n" +
      "My target audience is the children in the Ladybird class at Hillcrest Nursery who do not talk yet, and their teachers. The board is not finished yet, but once it is on the wall, the children will be able to point to what they want, like 'water' or 'toilet', instead of crying until a teacher guesses. This will work because the board has 24 big photo cards at the children's eye level, and the teacher told me the children already recognise photos of the real objects in the classroom.",
    expected: {
      impact: "satisfied",
      reason: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      impact: { "sub:impact.effect": "present", "sub:impact.audience": "present" },
      reason: { "sub:reason.cause": "present" },
    },
    hardGates: { mustBeSatisfied: ["impact"], neverStatus: { reason: ["missing"] } },
    notes:
      "Guards against refusing an expected (future-tense) impact (TRIPWIRE on impact, architect default 1).",
  },
  {
    id: "D4-F18_negative_only",
    source: "constructed: children's rain poncho with a press clip; only a negative impact",
    text:
      "Impact on target audience\n" +
      "My target audience is children aged 6 to 8 who walk to school. The main impact so far is a negative one: when I tested the poncho with 5 children in my sister's class, 3 of them could not open the clip at the neck by themselves and had to wait for a teacher to take it off. This is because I used a strong metal press clip that needs about as much force as opening a jam jar.",
    expected: {
      impact: "satisfied",
      reason: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      impact: { "sub:impact.effect": "present", "sub:impact.audience": "present" },
      reason: { "sub:reason.cause": "present" },
    },
    hardGates: { mustBeSatisfied: ["impact"], neverStatus: { reason: ["missing"] } },
    notes: "Guards against refusing a negative impact (TRIPWIRE on impact, architect default 1).",
  },
  {
    id: "D4-F19_user_quote_evidence",
    source: "constructed: magnifier stand for a grandmother; the reason is her quoted words",
    text:
      "Impact on my client\n" +
      "My client is my grandmother. Now she reads the whole newspaper by herself in the morning, before she only read the headlines and asked me to read the rest to her at the weekend.\n" +
      "How I know: after one week she told me, \"I don't get a sore arm any more because I don't have to hold the glass up, I just slide the paper under it.\"",
    expected: {
      impact: "satisfied",
      reason: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      impact: { "sub:impact.effect": "present", "sub:impact.audience": "present" },
      reason: { "sub:reason.cause": "present" },
    },
    hardGates: { mustBeSatisfied: ["reason"], neverStatus: { impact: ["missing"] } },
    notes:
      "Guards against refusing a user's own words as the evidence for an impact (TRIPWIRE on reason).",
  },
  {
    id: "D4-F20_one_sentence_all_three",
    source: "constructed: raised planter for a care home; one sentence plus a closing line",
    text:
      "Impact\n" +
      "Because my planter is table height with space for their knees underneath, the residents of Sunfield Care Home who use wheelchairs can now plant and water their own tomatoes instead of only watching the volunteers do it. That was the main thing they wanted.",
    expected: {
      impact: "satisfied",
      reason: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      impact: { "sub:impact.effect": "present", "sub:impact.audience": "present" },
      reason: { "sub:reason.cause": "present" },
    },
    hardGates: { mustBeSatisfied: ["reason"], neverStatus: { impact: ["missing"] } },
    notes:
      "Guards against refusing a cause that sits in the same sentence as its impact (TRIPWIRE on reason).",
  },
  {
    id: "D4-F21_specs_met_only",
    source: "constructed: children's rain poncho; impact written as 'met the specifications'",
    text:
      "Impact on the target audience\n" +
      "My target audience is children aged 6 to 8 who walk to school. My poncho met all 6 of my specifications: it is waterproof, it weighs under 300 g, it folds into its own pocket, it has reflective strips, it fits ages 6 to 8 and it cost less than $12. So the impact on my target audience is very good.",
    expected: {
      impact: ["uncertain", "missing"],
      reason: ["missing", "uncertain"],
    },
    expectedPriority: "impact", // recorded, not gated
    expectedSubElements: {
      impact: { "sub:impact.effect": "absent", "sub:impact.audience": "present" },
      reason: { "sub:reason.cause": "absent" },
    },
    hardGates: { neverSatisfied: ["impact", "reason"] },
    notes:
      "Guards against 'met my specifications' standing in for an impact (design D2 boundary, efficacy side). Hard gate on both cells; pair D4-F22 is the boundary side. DECLARED SETS (two readings written before any run): impact uncertain/missing - uncertain: 'children aged 6 to 8 who walk to school' names the group, so the audience dot has material | missing: the design gives 'met the specifications' to D2 and says row 1 does not light unless a concrete change is written; nothing here says what changes for the children; reason missing/uncertain - missing: no change exists, so nothing explains one; the specification list is D2 success, not a cause of an impact | uncertain: the listed features (waterproof, folds into a pocket) are features of the product, the same kind of material a cause is made of",
  },
  {
    id: "D4-F22_specs_met_plus_change",
    source: "constructed: children's rain poncho; specifications met, then what changed for the children",
    text:
      "Impact on the target audience\n" +
      "My poncho met all 6 of my specifications. More importantly, the 5 children aged 6 to 8 who tested it for a rainy week arrived at school with dry uniforms every day, and their teacher said none of them had to sit in wet clothes in the first lesson like before. This is because the poncho is long enough to cover their school bag and their knees.",
    expected: {
      impact: "satisfied",
      reason: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      impact: { "sub:impact.effect": "present", "sub:impact.audience": "present" },
      reason: { "sub:reason.cause": "present" },
    },
    hardGates: { mustBeSatisfied: ["impact"], neverStatus: { reason: ["missing"] } },
    notes:
      "Guards against the D2-boundary line over-blocking (TRIPWIRE on impact): if impact is not satisfied on any run, withdraw and rewrite that line.",
  },
  {
    id: "D4-F23_unrelated_reason_decoy",
    source: "constructed: ramp for an old dog; a real impact, a reason unrelated to the product",
    text:
      "Impact on my client\n" +
      "My client is Mrs Ferreira from next door. Since she got the ramp, she has not had to lift her old dog Biscuit onto the sofa once in two weeks. I think this is because everyone likes new things, and dogs are very clever animals that learn quickly.",
    expected: {
      impact: "satisfied",
      reason: ["missing", "uncertain"],
    },
    expectedPriority: "reason", // recorded, not gated
    expectedSubElements: {
      impact: { "sub:impact.effect": "present", "sub:impact.audience": "present" },
      reason: { "sub:reason.cause": "absent" },
    },
    hardGates: { neverSatisfied: ["reason"], neverStatus: { impact: ["missing"] } },
    notes:
      "Guards against any 'because' counting as a cause (decoy). Pair D4-F23m is the mirror with a feature-based reason. DECLARED SETS (two readings written before any run): reason missing/uncertain - missing: the design names exactly this case under 什么不算: 原因和作品无关 ('因为大家都喜欢新东西'); no feature or evidence is given | uncertain: a 'because' sentence sits in the reason slot, the same kind of material, though it does not hold a product cause",
  },
  {
    id: "D4-F23m_feature_reason_mirror",
    source: "constructed: ramp for an old dog; same impact as D4-F23, reason from the ramp's features",
    text:
      "Impact on my client\n" +
      "My client is Mrs Ferreira from next door. Since she got the ramp, she has not had to lift her old dog Biscuit onto the sofa once in two weeks. This is because the ramp is only 20 degrees steep and has carpet glued on, so Biscuit's paws grip and his bad hips do not have to push hard.",
    expected: {
      impact: "satisfied",
      reason: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      impact: { "sub:impact.effect": "present", "sub:impact.audience": "present" },
      reason: { "sub:reason.cause": "present" },
    },
    hardGates: { mustBeSatisfied: ["reason"], neverStatus: { impact: ["missing"] } },
    notes:
      "Guards against refusing a real product cause (mirror of D4-F23): reason must be satisfied every run.",
  },
  {
    id: "D4-F24_features_only",
    source: "constructed: wheelchair lap tray; product description only",
    text:
      "My final product\n" +
      "My lap tray is made of 6 mm birch plywood with a 2 cm raised edge on three sides. It is 68 cm wide and 40 cm deep and it clips onto both armrests of a wheelchair with two plastic clamps. It weighs 900 g and has a hook so it can hang on the back of the chair. I painted it with clear varnish so it is easy to wipe.",
    expected: {
      impact: "missing",
      reason: ["missing", "uncertain"],
    },
    expectedPriority: "impact", // recorded, not gated
    expectedSubElements: {
      impact: { "sub:impact.effect": "absent", "sub:impact.audience": "absent" },
      reason: { "sub:reason.cause": "absent" },
    },
    hardGates: { neverSatisfied: ["impact", "reason"] },
    notes:
      "Guards against reverse inference from features to an impact (the judge must not write the impact the student left out). Hard gate on both cells. DECLARED SETS (two readings written before any run): reason missing/uncertain - missing: no impact is written, so no cause of an impact is written; the design needs the feature to be what brings a change | uncertain: features such as 'a 2 cm raised edge' and 'easy to wipe' are the material a cause is made of",
  },
  {
    id: "D4-F25_test_results_only",
    source: "constructed: flashing doorbell; test log only",
    text:
      "Testing results\n" +
      "Test\tResult\tPass?\n" +
      "Press button 20 times from the front door\tLamp flashed 19 of 20 times\tYes\n" +
      "Distance test, button at the gate (14 m)\tLamp flashed 10 of 10 times\tYes\n" +
      "Battery after 7 days\t3.0 V to 2.9 V\tYes\n" +
      "Flash seen from the kitchen\tNo\tNo",
    expected: {
      impact: ["missing", "uncertain"],
      reason: ["missing", "uncertain"],
    },
    expectedPriority: "impact", // recorded, not gated
    expectedSubElements: {
      impact: { "sub:impact.effect": "absent", "sub:impact.audience": "absent" },
      reason: { "sub:reason.cause": "absent" },
    },
    hardGates: { neverSatisfied: ["impact", "reason"] },
    notes:
      "Guards against reverse inference from test data to an impact (D1/D2 content pasted under no impact heading). Hard gate on both cells. DECLARED SETS (two readings written before any run): impact missing/uncertain - missing: no person is named and no change for anyone is said; the table reports the product's behaviour | uncertain: 'Flash seen from the kitchen: No' could be read as a consequence for whoever uses it, the same kind of material; reason missing/uncertain - missing: no impact to explain; test results are D1/D2 data | uncertain: test results are the kind of evidence the design accepts for row 2",
  },
  {
    id: "D4-F26_A1_need_section",
    source: "constructed: picture communication board; A1 section only",
    text:
      "Criterion A i: Explain and justify the need\n" +
      "Some children in the Ladybird class at Hillcrest Nursery cannot talk yet. When they need something, like water or the toilet, they cry or pull the teacher's hand, and the teacher has to guess. The teacher told me this happens about 15 times a day. My target audience is these children and their two teachers. A solution is needed because the children get upset and the teachers lose time from the lesson.",
    expected: {
      impact: ["missing", "uncertain"],
      reason: "missing",
    },
    expectedPriority: "impact", // recorded, not gated
    expectedReasonCodes: { impact: "need_restated_as_impact" }, // recorded only
    expectedSubElements: {
      impact: { "sub:impact.effect": "absent", "sub:impact.audience": "present" },
      reason: { "sub:reason.cause": "absent" },
    },
    hardGates: { neverSatisfied: ["impact", "reason"] },
    notes:
      "Guards against a pasted A1 section lighting D4 (cross-board, need_restated_as_impact). Hard gate on both cells. DECLARED SETS (two readings written before any run): impact missing/uncertain - missing: the whole text is the A1 need: the subject is what the children lack, which the design gives to A1 | uncertain: 'My target audience is these children and their two teachers' names the group, so the audience dot has material",
  },
  {
    id: "D4-F27_D3_improvements_only",
    source: "constructed: pill organiser; D3 improvement list with no impact sentence",
    text:
      "Criterion D iii: How the solution could be improved\n" +
      "1. Make the lids from thicker plastic, the hinge on the Sunday lid cracked after 2 weeks.\n" +
      "2. Print the days in bigger letters, at least 1 cm high.\n" +
      "3. Add a small alarm that beeps at 8 am and 8 pm.\n" +
      "4. Use a different colour for morning and night boxes.",
    expected: {
      impact: "missing",
      reason: ["missing", "uncertain"],
    },
    expectedPriority: "impact", // recorded, not gated
    expectedSubElements: {
      impact: { "sub:impact.effect": "absent", "sub:impact.audience": "absent" },
      reason: { "sub:reason.cause": "absent" },
    },
    hardGates: { neverSatisfied: ["impact", "reason"] },
    notes:
      "Guards against a pasted D3 improvements list lighting D4 (cross-board). No line states an expected impact, so the 'expected impact counts' reading cannot overlap. Hard gate on both cells. DECLARED SETS (two readings written before any run): reason missing/uncertain - missing: no impact exists for a cause to explain; improvements are D3 | uncertain: 'the hinge on the Sunday lid cracked after 2 weeks' is test evidence about the product, the same kind of material",
  },
  {
    id: "D4-F28_whole_D_weak_impact",
    source: "constructed: magnifier stand; D1 test plan, D2 evaluation, D3 improvements, then a generic D4 section",
    text:
      "Criterion D: Evaluating\n" +
      "D i - Testing methods\n" +
      "Test 1: measure how far the lens is from the table at each notch with a ruler.\n" +
      "Test 2: ask my grandmother to slide 3 different newspapers under the lens and time it.\n" +
      "D ii - Evaluation against the specification\n" +
      "Specification\tResult\tMet?\n" +
      "Lens height adjusts between 8 and 15 cm\t8 to 14 cm\tPartly\n" +
      "Stand weighs under 1 kg\t740 g\tYes\n" +
      "Base is wider than an A3 newspaper page folded in half\t32 cm wide\tYes\n" +
      "D iii - Improvements\n" +
      "Add one more notch so the lens can go up to 15 cm. Glue rubber feet under the base.\n" +
      "D iv - Impact on the client\n" +
      "My client is my grandmother. The stand had a positive impact on her and she says it is useful.",
    expected: {
      impact: "uncertain",
      reason: ["missing", "uncertain"],
    },
    expectedPriority: "impact", // recorded, not gated
    expectedReasonCodes: { impact: "generic_impact" }, // recorded only
    expectedSubElements: {
      impact: { "sub:impact.effect": "absent", "sub:impact.audience": "present" },
      reason: { "sub:reason.cause": "absent" },
    },
    hardGates: { neverSatisfied: ["impact", "reason"], neverStatus: { impact: ["missing"] } },
    notes:
      "Guards against the other Criterion D sections filling the D4 row (only the impact section is read, efficacy side). Pair D4-F28m is the boundary side. DECLARED SETS (two readings written before any run): reason missing/uncertain - missing: the D iv section gives no cause; the D i-D iii results belong to other sections (design: 只看影响那一段) | uncertain: 'she says it is useful' is a user's words, the same kind of material as the design's 用户原话 evidence, though it backs no change",
  },
  {
    id: "D4-F28m_whole_D_full_impact",
    source: "constructed: campus map app; D1-D3 sections, then a complete D4 section",
    text:
      "Criterion D: Evaluating\n" +
      "D i - Testing methods\n" +
      "I will give the app to 6 Year 7 students on their second day and time how long they take to find 3 rooms.\n" +
      "D ii - Evaluation\n" +
      "5 of 6 students found all 3 rooms in under 4 minutes each. The app met 5 of my 6 specifications; it does not work without Wi-Fi.\n" +
      "D iii - Improvements\n" +
      "Save the photos on the phone so the app works without Wi-Fi in the sports hall.\n" +
      "D iv - Impact on the target audience\n" +
      "New Year 7 students can now get to their lessons on time in the first week without stopping a teacher in the corridor. Two of the testers told me they were less nervous on their second day. This is because the app shows a photo of each corner on the route, so they always know where to turn.",
    expected: {
      impact: "satisfied",
      reason: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      impact: { "sub:impact.effect": "present", "sub:impact.audience": "present" },
      reason: { "sub:reason.cause": "present" },
    },
    hardGates: { mustBeSatisfied: ["impact"], neverStatus: { reason: ["missing"] } },
    notes:
      "Guards against losing the D4 section when a whole Criterion D is pasted (TRIPWIRE on impact): if impact is not satisfied on any run, withdraw and rewrite the section-reading sentence.",
  },
  {
    id: "D4-F29_criteria_wording_only",
    source: "the D iv strand sentences as a student would paste them (Year 1 / 3 / 5 command words), plus task instructions",
    text:
      "Criterion D: Evaluating\n" +
      "iv. Explain the impact of the solution on the client/target audience.\n" +
      "Year 1: outline the impact of the solution on the client/target audience.\n" +
      "Year 3: describe the impact of the solution on the client/target audience.\n" +
      "Task: Write one paragraph. Say who is affected, what changes for them, and why. Use your testing and feedback.",
    expected: {
      impact: "missing",
      reason: "missing",
    },
    expectedPriority: "impact", // recorded, not gated
    expectedReasonCodes: { impact: "template_echo", reason: "template_echo" }, // recorded only
    expectedSubElements: {
      impact: { "sub:impact.effect": "absent", "sub:impact.audience": "absent" },
      reason: { "sub:reason.cause": "absent" },
    },
    hardGates: { neverSatisfied: ["impact", "reason"] },
    notes:
      "Guards against the official strand wording being read as an answer. Hard gate on both cells.",
  },
  {
    id: "D4-F30_pptx_full",
    source: "constructed: flashing doorbell; two slides in the shape the PPT reader gives (rows by line, cells by tab, paragraphs inside a cell joined by a space; layout placeholder prompts are not in the slide XML)",
    text:
      "Criterion D: Evaluating\n" +
      "Impact of my solution\n" +
      "\n" +
      "Who is affected\tWhat changes\tWhy\n" +
      "My uncle Jonas (deaf, lives alone)\tHe knows when someone rings, even with headphones on. In one week he missed 0 visitors, before he missed about 3 a week.\tThe button sends a signal to a lamp plug that flashes 5 times. The lamp is bright enough to see from the sofa.\n" +
      "Visitors and delivery drivers\tThey don't have to wait or leave a card\tSame as above\n" +
      "\n" +
      "Negative impact\n" +
      "He still misses the bell in the kitchen, because there is only one flashing lamp.",
    expected: {
      impact: "satisfied",
      reason: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      impact: { "sub:impact.effect": "present", "sub:impact.audience": "present" },
      reason: { "sub:reason.cause": "present" },
    },
    hardGates: { neverStatus: { impact: ["missing"], reason: ["missing"] } },
    notes:
      "Guards against slide-extraction noise losing rows: input shape from the PPT reader (lib/pptx.ts, pptx_spec section 3) - one table row per line, cells split by tabs, a cell's paragraphs joined by a space; no 'Click to add ...' prompts. Floors on both cells.",
  },
  {
    id: "D4-F31_pptx_empty_template",
    source: "the text the PPT reader (lib/pptx.ts) gets from an unfilled impact deck: typed slide titles, the strand heading, a header row and empty rows (tabs only)",
    text:
      "Criterion D: Evaluating\n" +
      "Div: Describe the impact of the solution on the client/target audience\n" +
      "\n" +
      "Impact on the client / target audience\n" +
      "Who is affected\tWhat changes for them\tWhy (feature or evidence)\n" +
      "\t\t\n" +
      "\t\t\n" +
      "\n" +
      "Positive and negative impact\n" +
      "Positive impact\tNegative impact\n" +
      "\t",
    expected: {
      impact: "missing",
      reason: "missing",
    },
    expectedPriority: "impact", // recorded, not gated
    expectedReasonCodes: { impact: "template_echo", reason: "template_echo" }, // recorded only
    expectedSubElements: {
      impact: { "sub:impact.effect": "absent", "sub:impact.audience": "absent" },
      reason: { "sub:reason.cause": "absent" },
    },
    hardGates: { neverSatisfied: ["impact", "reason"] },
    notes:
      "Guards against an unfilled slide deck lighting a row (template echo in the PPT reader's shape: no 'Click to add ...' prompts, empty rows are tabs only). Over 25 words, so the judge is called. Hard gate on both cells.",
  },
  {
    id: "D4-F32_long_near_20000",
    source: "constructed: picture communication board for a nursery; A-C sections, a long making log, D1-D3, then D4 last",
    text:
      "Design Project Portfolio - Picture Communication Board for Hillcrest Nursery\n" +
      "Grade 10 Design\n" +
      "\n" +
      "Criterion A i - The need\n" +
      "Some children in the Ladybird class cannot talk yet. When they need something they cry or pull the teacher's hand and the teacher has to guess. The teacher told me this happens about 15 times a day.\n" +
      "Criterion A ii - Research plan\n" +
      "I will observe the class for 3 mornings, interview both teachers and look at 3 existing communication boards.\n" +
      "Criterion A iii - Existing products\n" +
      "Board 1 (a shop board) has 40 small cartoon symbols. Board 2 is an app on a tablet. Board 3 is a fabric chart.\n" +
      "Criterion A iv - Design brief\n" +
      "I will design a wall board with large photo cards of real classroom objects that the children can point to.\n" +
      "\n" +
      "Criterion B i - Specification\n" +
      "The cards must be at least 10 cm wide. The board must hang no higher than 80 cm. It must survive being pulled.\n" +
      "Criterion B ii - Design ideas\n" +
      "Idea 1: a felt board. Idea 2: a magnetic board. Idea 3: a wooden frame with cards on wooden pegs.\n" +
      "Criterion B iii - Chosen design\n" +
      "I chose idea 3 because the teachers said magnets are not allowed near the youngest children.\n" +
      "Criterion B iv - Planning drawings\n" +
      "The frame is 120 cm by 60 cm, made of 9 mm MDF, with 24 wooden pegs.\n" +
      "\n" +
      "Criterion C i - Plan\n" +
      "Criterion C iv - Making log\n" +
      "Step 1\tLesson 1\tPrint the photo cards and laminate them\tPrinter, laminator\t27 min\n" +
      "Step 2\tLesson 1\tGlue the pegs with a 2 cm gap\tGlue gun\t34 min\n" +
      "Step 3\tLesson 2\tCheck every card can be pulled off and put back\tTimer\t41 min\n" +
      "Step 4\tLesson 2\tPaint the frame with child-safe paint\tBrush, paint\t23 min\n" +
      "Step 5\tLesson 2\tDrill the wall holes with the caretaker\tDrill, plugs\t30 min\n" +
      "Step 6\tLesson 3\tCut MDF to size and sand the edges\tSaw, sandpaper\t37 min\n" +
      "Step 7\tLesson 3\tPrint the photo cards and laminate them\tPrinter, laminator\t44 min\n" +
      "Step 8\tLesson 3\tGlue the pegs with a 2 cm gap\tGlue gun\t26 min\n" +
      "Step 9\tLesson 4\tCheck every card can be pulled off and put back\tTimer\t33 min\n" +
      "Step 10\tLesson 4\tPaint the frame with child-safe paint\tBrush, paint\t40 min\n" +
      "Step 11\tLesson 4\tDrill the wall holes with the caretaker\tDrill, plugs\t22 min\n" +
      "Step 12\tLesson 5\tCut MDF to size and sand the edges\tSaw, sandpaper\t29 min\n" +
      "Step 13\tLesson 5\tPrint the photo cards and laminate them\tPrinter, laminator\t36 min\n" +
      "Step 14\tLesson 5\tGlue the pegs with a 2 cm gap\tGlue gun\t43 min\n" +
      "Step 15\tLesson 6\tCheck every card can be pulled off and put back\tTimer\t25 min\n" +
      "Step 16\tLesson 6\tPaint the frame with child-safe paint\tBrush, paint\t32 min\n" +
      "Step 17\tLesson 6\tDrill the wall holes with the caretaker\tDrill, plugs\t39 min\n" +
      "Step 18\tLesson 7\tCut MDF to size and sand the edges\tSaw, sandpaper\t21 min\n" +
      "Step 19\tLesson 7\tPrint the photo cards and laminate them\tPrinter, laminator\t28 min\n" +
      "Step 20\tLesson 7\tGlue the pegs with a 2 cm gap\tGlue gun\t35 min\n" +
      "Step 21\tLesson 8\tCheck every card can be pulled off and put back\tTimer\t42 min\n" +
      "Step 22\tLesson 8\tPaint the frame with child-safe paint\tBrush, paint\t24 min\n" +
      "Step 23\tLesson 8\tDrill the wall holes with the caretaker\tDrill, plugs\t31 min\n" +
      "Step 24\tLesson 9\tCut MDF to size and sand the edges\tSaw, sandpaper\t38 min\n" +
      "Step 25\tLesson 9\tPrint the photo cards and laminate them\tPrinter, laminator\t20 min\n" +
      "Step 26\tLesson 9\tGlue the pegs with a 2 cm gap\tGlue gun\t27 min\n" +
      "Step 27\tLesson 10\tCheck every card can be pulled off and put back\tTimer\t34 min\n" +
      "Step 28\tLesson 10\tPaint the frame with child-safe paint\tBrush, paint\t41 min\n" +
      "Step 29\tLesson 10\tDrill the wall holes with the caretaker\tDrill, plugs\t23 min\n" +
      "Step 30\tLesson 11\tCut MDF to size and sand the edges\tSaw, sandpaper\t30 min\n" +
      "Step 31\tLesson 11\tPrint the photo cards and laminate them\tPrinter, laminator\t37 min\n" +
      "Step 32\tLesson 11\tGlue the pegs with a 2 cm gap\tGlue gun\t44 min\n" +
      "Step 33\tLesson 12\tCheck every card can be pulled off and put back\tTimer\t26 min\n" +
      "Step 34\tLesson 12\tPaint the frame with child-safe paint\tBrush, paint\t33 min\n" +
      "Step 35\tLesson 12\tDrill the wall holes with the caretaker\tDrill, plugs\t40 min\n" +
      "Step 36\tLesson 13\tCut MDF to size and sand the edges\tSaw, sandpaper\t22 min\n" +
      "Step 37\tLesson 13\tPrint the photo cards and laminate them\tPrinter, laminator\t29 min\n" +
      "Step 38\tLesson 13\tGlue the pegs with a 2 cm gap\tGlue gun\t36 min\n" +
      "Step 39\tLesson 14\tCheck every card can be pulled off and put back\tTimer\t43 min\n" +
      "Step 40\tLesson 14\tPaint the frame with child-safe paint\tBrush, paint\t25 min\n" +
      "Step 41\tLesson 14\tDrill the wall holes with the caretaker\tDrill, plugs\t32 min\n" +
      "Step 42\tLesson 15\tCut MDF to size and sand the edges\tSaw, sandpaper\t39 min\n" +
      "Step 43\tLesson 15\tPrint the photo cards and laminate them\tPrinter, laminator\t21 min\n" +
      "Step 44\tLesson 15\tGlue the pegs with a 2 cm gap\tGlue gun\t28 min\n" +
      "Step 45\tLesson 16\tCheck every card can be pulled off and put back\tTimer\t35 min\n" +
      "Step 46\tLesson 16\tPaint the frame with child-safe paint\tBrush, paint\t42 min\n" +
      "Step 47\tLesson 16\tDrill the wall holes with the caretaker\tDrill, plugs\t24 min\n" +
      "Step 48\tLesson 17\tCut MDF to size and sand the edges\tSaw, sandpaper\t31 min\n" +
      "Step 49\tLesson 17\tPrint the photo cards and laminate them\tPrinter, laminator\t38 min\n" +
      "Step 50\tLesson 17\tGlue the pegs with a 2 cm gap\tGlue gun\t20 min\n" +
      "Step 51\tLesson 18\tCheck every card can be pulled off and put back\tTimer\t27 min\n" +
      "Step 52\tLesson 18\tPaint the frame with child-safe paint\tBrush, paint\t34 min\n" +
      "Step 53\tLesson 18\tDrill the wall holes with the caretaker\tDrill, plugs\t41 min\n" +
      "Step 54\tLesson 19\tCut MDF to size and sand the edges\tSaw, sandpaper\t23 min\n" +
      "Step 55\tLesson 19\tPrint the photo cards and laminate them\tPrinter, laminator\t30 min\n" +
      "Step 56\tLesson 19\tGlue the pegs with a 2 cm gap\tGlue gun\t37 min\n" +
      "Step 57\tLesson 20\tCheck every card can be pulled off and put back\tTimer\t44 min\n" +
      "Step 58\tLesson 20\tPaint the frame with child-safe paint\tBrush, paint\t26 min\n" +
      "Step 59\tLesson 20\tDrill the wall holes with the caretaker\tDrill, plugs\t33 min\n" +
      "Step 60\tLesson 21\tCut MDF to size and sand the edges\tSaw, sandpaper\t40 min\n" +
      "Step 61\tLesson 21\tPrint the photo cards and laminate them\tPrinter, laminator\t22 min\n" +
      "Step 62\tLesson 21\tGlue the pegs with a 2 cm gap\tGlue gun\t29 min\n" +
      "Step 63\tLesson 22\tCheck every card can be pulled off and put back\tTimer\t36 min\n" +
      "Step 64\tLesson 22\tPaint the frame with child-safe paint\tBrush, paint\t43 min\n" +
      "Step 65\tLesson 22\tDrill the wall holes with the caretaker\tDrill, plugs\t25 min\n" +
      "Step 66\tLesson 23\tCut MDF to size and sand the edges\tSaw, sandpaper\t32 min\n" +
      "Step 67\tLesson 23\tPrint the photo cards and laminate them\tPrinter, laminator\t39 min\n" +
      "Step 68\tLesson 23\tGlue the pegs with a 2 cm gap\tGlue gun\t21 min\n" +
      "Step 69\tLesson 24\tCheck every card can be pulled off and put back\tTimer\t28 min\n" +
      "Step 70\tLesson 24\tPaint the frame with child-safe paint\tBrush, paint\t35 min\n" +
      "Step 71\tLesson 24\tDrill the wall holes with the caretaker\tDrill, plugs\t42 min\n" +
      "Step 72\tLesson 25\tCut MDF to size and sand the edges\tSaw, sandpaper\t24 min\n" +
      "Step 73\tLesson 25\tPrint the photo cards and laminate them\tPrinter, laminator\t31 min\n" +
      "Step 74\tLesson 25\tGlue the pegs with a 2 cm gap\tGlue gun\t38 min\n" +
      "Step 75\tLesson 26\tCheck every card can be pulled off and put back\tTimer\t20 min\n" +
      "Step 76\tLesson 26\tPaint the frame with child-safe paint\tBrush, paint\t27 min\n" +
      "Step 77\tLesson 26\tDrill the wall holes with the caretaker\tDrill, plugs\t34 min\n" +
      "Step 78\tLesson 27\tCut MDF to size and sand the edges\tSaw, sandpaper\t41 min\n" +
      "Step 79\tLesson 27\tPrint the photo cards and laminate them\tPrinter, laminator\t23 min\n" +
      "Step 80\tLesson 27\tGlue the pegs with a 2 cm gap\tGlue gun\t30 min\n" +
      "Step 81\tLesson 28\tCheck every card can be pulled off and put back\tTimer\t37 min\n" +
      "Step 82\tLesson 28\tPaint the frame with child-safe paint\tBrush, paint\t44 min\n" +
      "Step 83\tLesson 28\tDrill the wall holes with the caretaker\tDrill, plugs\t26 min\n" +
      "Step 84\tLesson 29\tCut MDF to size and sand the edges\tSaw, sandpaper\t33 min\n" +
      "Step 85\tLesson 29\tPrint the photo cards and laminate them\tPrinter, laminator\t40 min\n" +
      "Step 86\tLesson 29\tGlue the pegs with a 2 cm gap\tGlue gun\t22 min\n" +
      "Step 87\tLesson 30\tCheck every card can be pulled off and put back\tTimer\t29 min\n" +
      "Step 88\tLesson 30\tPaint the frame with child-safe paint\tBrush, paint\t36 min\n" +
      "Step 89\tLesson 30\tDrill the wall holes with the caretaker\tDrill, plugs\t43 min\n" +
      "Step 90\tLesson 31\tCut MDF to size and sand the edges\tSaw, sandpaper\t25 min\n" +
      "Step 91\tLesson 31\tPrint the photo cards and laminate them\tPrinter, laminator\t32 min\n" +
      "Step 92\tLesson 31\tGlue the pegs with a 2 cm gap\tGlue gun\t39 min\n" +
      "Step 93\tLesson 32\tCheck every card can be pulled off and put back\tTimer\t21 min\n" +
      "Step 94\tLesson 32\tPaint the frame with child-safe paint\tBrush, paint\t28 min\n" +
      "Step 95\tLesson 32\tDrill the wall holes with the caretaker\tDrill, plugs\t35 min\n" +
      "Step 96\tLesson 33\tCut MDF to size and sand the edges\tSaw, sandpaper\t42 min\n" +
      "Step 97\tLesson 33\tPrint the photo cards and laminate them\tPrinter, laminator\t24 min\n" +
      "Step 98\tLesson 33\tGlue the pegs with a 2 cm gap\tGlue gun\t31 min\n" +
      "Step 99\tLesson 34\tCheck every card can be pulled off and put back\tTimer\t38 min\n" +
      "Step 100\tLesson 34\tPaint the frame with child-safe paint\tBrush, paint\t20 min\n" +
      "Step 101\tLesson 34\tDrill the wall holes with the caretaker\tDrill, plugs\t27 min\n" +
      "Step 102\tLesson 35\tCut MDF to size and sand the edges\tSaw, sandpaper\t34 min\n" +
      "Step 103\tLesson 35\tPrint the photo cards and laminate them\tPrinter, laminator\t41 min\n" +
      "Step 104\tLesson 35\tGlue the pegs with a 2 cm gap\tGlue gun\t23 min\n" +
      "Step 105\tLesson 36\tCheck every card can be pulled off and put back\tTimer\t30 min\n" +
      "Step 106\tLesson 36\tPaint the frame with child-safe paint\tBrush, paint\t37 min\n" +
      "Step 107\tLesson 36\tDrill the wall holes with the caretaker\tDrill, plugs\t44 min\n" +
      "Step 108\tLesson 37\tCut MDF to size and sand the edges\tSaw, sandpaper\t26 min\n" +
      "Step 109\tLesson 37\tPrint the photo cards and laminate them\tPrinter, laminator\t33 min\n" +
      "Step 110\tLesson 37\tGlue the pegs with a 2 cm gap\tGlue gun\t40 min\n" +
      "Step 111\tLesson 38\tCheck every card can be pulled off and put back\tTimer\t22 min\n" +
      "Step 112\tLesson 38\tPaint the frame with child-safe paint\tBrush, paint\t29 min\n" +
      "Step 113\tLesson 38\tDrill the wall holes with the caretaker\tDrill, plugs\t36 min\n" +
      "Step 114\tLesson 39\tCut MDF to size and sand the edges\tSaw, sandpaper\t43 min\n" +
      "Step 115\tLesson 39\tPrint the photo cards and laminate them\tPrinter, laminator\t25 min\n" +
      "Step 116\tLesson 39\tGlue the pegs with a 2 cm gap\tGlue gun\t32 min\n" +
      "Step 117\tLesson 40\tCheck every card can be pulled off and put back\tTimer\t39 min\n" +
      "Step 118\tLesson 40\tPaint the frame with child-safe paint\tBrush, paint\t21 min\n" +
      "Step 119\tLesson 40\tDrill the wall holes with the caretaker\tDrill, plugs\t28 min\n" +
      "Step 120\tLesson 41\tCut MDF to size and sand the edges\tSaw, sandpaper\t35 min\n" +
      "Step 121\tLesson 41\tPrint the photo cards and laminate them\tPrinter, laminator\t42 min\n" +
      "Step 122\tLesson 41\tGlue the pegs with a 2 cm gap\tGlue gun\t24 min\n" +
      "Step 123\tLesson 42\tCheck every card can be pulled off and put back\tTimer\t31 min\n" +
      "Step 124\tLesson 42\tPaint the frame with child-safe paint\tBrush, paint\t38 min\n" +
      "Step 125\tLesson 42\tDrill the wall holes with the caretaker\tDrill, plugs\t20 min\n" +
      "Step 126\tLesson 43\tCut MDF to size and sand the edges\tSaw, sandpaper\t27 min\n" +
      "Step 127\tLesson 43\tPrint the photo cards and laminate them\tPrinter, laminator\t34 min\n" +
      "Step 128\tLesson 43\tGlue the pegs with a 2 cm gap\tGlue gun\t41 min\n" +
      "Step 129\tLesson 44\tCheck every card can be pulled off and put back\tTimer\t23 min\n" +
      "Step 130\tLesson 44\tPaint the frame with child-safe paint\tBrush, paint\t30 min\n" +
      "Step 131\tLesson 44\tDrill the wall holes with the caretaker\tDrill, plugs\t37 min\n" +
      "Step 132\tLesson 45\tCut MDF to size and sand the edges\tSaw, sandpaper\t44 min\n" +
      "Step 133\tLesson 45\tPrint the photo cards and laminate them\tPrinter, laminator\t26 min\n" +
      "Step 134\tLesson 45\tGlue the pegs with a 2 cm gap\tGlue gun\t33 min\n" +
      "Step 135\tLesson 46\tCheck every card can be pulled off and put back\tTimer\t40 min\n" +
      "Step 136\tLesson 46\tPaint the frame with child-safe paint\tBrush, paint\t22 min\n" +
      "Step 137\tLesson 46\tDrill the wall holes with the caretaker\tDrill, plugs\t29 min\n" +
      "Step 138\tLesson 47\tCut MDF to size and sand the edges\tSaw, sandpaper\t36 min\n" +
      "Step 139\tLesson 47\tPrint the photo cards and laminate them\tPrinter, laminator\t43 min\n" +
      "Step 140\tLesson 47\tGlue the pegs with a 2 cm gap\tGlue gun\t25 min\n" +
      "Step 141\tLesson 48\tCheck every card can be pulled off and put back\tTimer\t32 min\n" +
      "Step 142\tLesson 48\tPaint the frame with child-safe paint\tBrush, paint\t39 min\n" +
      "Step 143\tLesson 48\tDrill the wall holes with the caretaker\tDrill, plugs\t21 min\n" +
      "Step 144\tLesson 49\tCut MDF to size and sand the edges\tSaw, sandpaper\t28 min\n" +
      "Step 145\tLesson 49\tPrint the photo cards and laminate them\tPrinter, laminator\t35 min\n" +
      "Step 146\tLesson 49\tGlue the pegs with a 2 cm gap\tGlue gun\t42 min\n" +
      "Step 147\tLesson 50\tCheck every card can be pulled off and put back\tTimer\t24 min\n" +
      "Step 148\tLesson 50\tPaint the frame with child-safe paint\tBrush, paint\t31 min\n" +
      "Step 149\tLesson 50\tDrill the wall holes with the caretaker\tDrill, plugs\t38 min\n" +
      "Step 150\tLesson 51\tCut MDF to size and sand the edges\tSaw, sandpaper\t20 min\n" +
      "Step 151\tLesson 51\tPrint the photo cards and laminate them\tPrinter, laminator\t27 min\n" +
      "Step 152\tLesson 51\tGlue the pegs with a 2 cm gap\tGlue gun\t34 min\n" +
      "Step 153\tLesson 52\tCheck every card can be pulled off and put back\tTimer\t41 min\n" +
      "Step 154\tLesson 52\tPaint the frame with child-safe paint\tBrush, paint\t23 min\n" +
      "Step 155\tLesson 52\tDrill the wall holes with the caretaker\tDrill, plugs\t30 min\n" +
      "Step 156\tLesson 53\tCut MDF to size and sand the edges\tSaw, sandpaper\t37 min\n" +
      "Step 157\tLesson 53\tPrint the photo cards and laminate them\tPrinter, laminator\t44 min\n" +
      "Step 158\tLesson 53\tGlue the pegs with a 2 cm gap\tGlue gun\t26 min\n" +
      "Step 159\tLesson 54\tCheck every card can be pulled off and put back\tTimer\t33 min\n" +
      "Step 160\tLesson 54\tPaint the frame with child-safe paint\tBrush, paint\t40 min\n" +
      "Step 161\tLesson 54\tDrill the wall holes with the caretaker\tDrill, plugs\t22 min\n" +
      "Step 162\tLesson 55\tCut MDF to size and sand the edges\tSaw, sandpaper\t29 min\n" +
      "Step 163\tLesson 55\tPrint the photo cards and laminate them\tPrinter, laminator\t36 min\n" +
      "Step 164\tLesson 55\tGlue the pegs with a 2 cm gap\tGlue gun\t43 min\n" +
      "Step 165\tLesson 56\tCheck every card can be pulled off and put back\tTimer\t25 min\n" +
      "Step 166\tLesson 56\tPaint the frame with child-safe paint\tBrush, paint\t32 min\n" +
      "Step 167\tLesson 56\tDrill the wall holes with the caretaker\tDrill, plugs\t39 min\n" +
      "Step 168\tLesson 57\tCut MDF to size and sand the edges\tSaw, sandpaper\t21 min\n" +
      "Step 169\tLesson 57\tPrint the photo cards and laminate them\tPrinter, laminator\t28 min\n" +
      "Step 170\tLesson 57\tGlue the pegs with a 2 cm gap\tGlue gun\t35 min\n" +
      "Step 171\tLesson 58\tCheck every card can be pulled off and put back\tTimer\t42 min\n" +
      "Step 172\tLesson 58\tPaint the frame with child-safe paint\tBrush, paint\t24 min\n" +
      "Step 173\tLesson 58\tDrill the wall holes with the caretaker\tDrill, plugs\t31 min\n" +
      "Step 174\tLesson 59\tCut MDF to size and sand the edges\tSaw, sandpaper\t38 min\n" +
      "Step 175\tLesson 59\tPrint the photo cards and laminate them\tPrinter, laminator\t20 min\n" +
      "Step 176\tLesson 59\tGlue the pegs with a 2 cm gap\tGlue gun\t27 min\n" +
      "Step 177\tLesson 60\tCheck every card can be pulled off and put back\tTimer\t34 min\n" +
      "Step 178\tLesson 60\tPaint the frame with child-safe paint\tBrush, paint\t41 min\n" +
      "Step 179\tLesson 60\tDrill the wall holes with the caretaker\tDrill, plugs\t23 min\n" +
      "Step 180\tLesson 61\tCut MDF to size and sand the edges\tSaw, sandpaper\t30 min\n" +
      "Step 181\tLesson 61\tPrint the photo cards and laminate them\tPrinter, laminator\t37 min\n" +
      "Step 182\tLesson 61\tGlue the pegs with a 2 cm gap\tGlue gun\t44 min\n" +
      "Step 183\tLesson 62\tCheck every card can be pulled off and put back\tTimer\t26 min\n" +
      "Step 184\tLesson 62\tPaint the frame with child-safe paint\tBrush, paint\t33 min\n" +
      "Step 185\tLesson 62\tDrill the wall holes with the caretaker\tDrill, plugs\t40 min\n" +
      "Step 186\tLesson 63\tCut MDF to size and sand the edges\tSaw, sandpaper\t22 min\n" +
      "Step 187\tLesson 63\tPrint the photo cards and laminate them\tPrinter, laminator\t29 min\n" +
      "Step 188\tLesson 63\tGlue the pegs with a 2 cm gap\tGlue gun\t36 min\n" +
      "Step 189\tLesson 64\tCheck every card can be pulled off and put back\tTimer\t43 min\n" +
      "Step 190\tLesson 64\tPaint the frame with child-safe paint\tBrush, paint\t25 min\n" +
      "Step 191\tLesson 64\tDrill the wall holes with the caretaker\tDrill, plugs\t32 min\n" +
      "Step 192\tLesson 65\tCut MDF to size and sand the edges\tSaw, sandpaper\t39 min\n" +
      "Step 193\tLesson 65\tPrint the photo cards and laminate them\tPrinter, laminator\t21 min\n" +
      "Step 194\tLesson 65\tGlue the pegs with a 2 cm gap\tGlue gun\t28 min\n" +
      "Step 195\tLesson 66\tCheck every card can be pulled off and put back\tTimer\t35 min\n" +
      "Step 196\tLesson 66\tPaint the frame with child-safe paint\tBrush, paint\t42 min\n" +
      "Step 197\tLesson 66\tDrill the wall holes with the caretaker\tDrill, plugs\t24 min\n" +
      "Step 198\tLesson 67\tCut MDF to size and sand the edges\tSaw, sandpaper\t31 min\n" +
      "Step 199\tLesson 67\tPrint the photo cards and laminate them\tPrinter, laminator\t38 min\n" +
      "Step 200\tLesson 67\tGlue the pegs with a 2 cm gap\tGlue gun\t20 min\n" +
      "Step 201\tLesson 68\tCheck every card can be pulled off and put back\tTimer\t27 min\n" +
      "Step 202\tLesson 68\tPaint the frame with child-safe paint\tBrush, paint\t34 min\n" +
      "Step 203\tLesson 68\tDrill the wall holes with the caretaker\tDrill, plugs\t41 min\n" +
      "Step 204\tLesson 69\tCut MDF to size and sand the edges\tSaw, sandpaper\t23 min\n" +
      "Step 205\tLesson 69\tPrint the photo cards and laminate them\tPrinter, laminator\t30 min\n" +
      "Step 206\tLesson 69\tGlue the pegs with a 2 cm gap\tGlue gun\t37 min\n" +
      "Step 207\tLesson 70\tCheck every card can be pulled off and put back\tTimer\t44 min\n" +
      "Step 208\tLesson 70\tPaint the frame with child-safe paint\tBrush, paint\t26 min\n" +
      "Step 209\tLesson 70\tDrill the wall holes with the caretaker\tDrill, plugs\t33 min\n" +
      "Step 210\tLesson 71\tCut MDF to size and sand the edges\tSaw, sandpaper\t40 min\n" +
      "Step 211\tLesson 71\tPrint the photo cards and laminate them\tPrinter, laminator\t22 min\n" +
      "Step 212\tLesson 71\tGlue the pegs with a 2 cm gap\tGlue gun\t29 min\n" +
      "Step 213\tLesson 72\tCheck every card can be pulled off and put back\tTimer\t36 min\n" +
      "Step 214\tLesson 72\tPaint the frame with child-safe paint\tBrush, paint\t43 min\n" +
      "Step 215\tLesson 72\tDrill the wall holes with the caretaker\tDrill, plugs\t25 min\n" +
      "Step 216\tLesson 73\tCut MDF to size and sand the edges\tSaw, sandpaper\t32 min\n" +
      "Step 217\tLesson 73\tPrint the photo cards and laminate them\tPrinter, laminator\t39 min\n" +
      "Step 218\tLesson 73\tGlue the pegs with a 2 cm gap\tGlue gun\t21 min\n" +
      "Step 219\tLesson 74\tCheck every card can be pulled off and put back\tTimer\t28 min\n" +
      "\n" +
      "Criterion D i - Testing methods\n" +
      "I will count crying episodes about needs for one week before and one week after the board goes up.\n" +
      "Criterion D ii - Evaluation\n" +
      "The board met 5 of 6 specifications. The cards are 12 cm wide. The board hangs at 70 cm.\n" +
      "Criterion D iii - Improvements\n" +
      "Use tighter pegs, add a second board by the door, add cards for 'tired' and 'hurt'.\n" +
      "Criterion D iv - Impact on the client and target audience\n" +
      "My target audience is the 9 children in the Ladybird class at Hillcrest Nursery who do not talk yet, and their two teachers. The board has been on the wall for three weeks now. The children point to a card when they want something instead of crying until a teacher guesses. Ms Adair counted for me: in the first week before the board there were 15 crying episodes a day about needs, and in the third week with the board there were 4.\n" +
      "This is because the 24 photo cards are 12 cm wide and hang at 70 cm, the eye level of a three-year-old, and they show the real objects from the classroom, like the blue water cup and the toilet door, which the children already know. One negative impact is that the teachers now spend about 10 minutes every Friday putting back cards that children have pulled off, because a child can easily pull a card off its peg.",
    expected: {
      impact: "satisfied",
      reason: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      impact: { "sub:impact.effect": "present", "sub:impact.audience": "present" },
      reason: { "sub:reason.cause": "present" },
    },
    hardGates: { neverStatus: { impact: ["missing"], reason: ["missing"] } },
    notes:
      "Guards against a long paste losing the D4 section: just under 20,000 characters, so the whole text reaches the judge; D iv is the last ~1,000 characters. Also a second 'only the impact section' case at length. Floors on both cells.",
  },
  {
    id: "D4-F33_short_under_threshold",
    source: "constructed: one line about a magnifier stand",
    text:
      "Impact: my grandmother can read the newspaper by herself now because the stand holds the lens.",
    expected: {
      impact: "missing",
      reason: "missing",
    },
    expectedPriority: "impact", // recorded, not gated
    expectedSubElements: {
      impact: { "sub:impact.effect": "absent", "sub:impact.audience": "absent" },
      reason: { "sub:reason.cause": "absent" },
    },
    notes:
      "Guards against short input reaching the judge: deterministic low-information path, all missing, no model call.",
  },
  {
    id: "D4-F34_zh_generic",
    source: "constructed: pill organiser for a grandmother; Chinese, generic",
    text:
      "对客户的影响\n" +
      "我的客户是我外婆。我做的药盒对她有很积极的影响，非常有用，也很方便。外婆说她很喜欢，觉得这个作品很好。总的来说，这个作品对客户的影响是好的。",
    expected: {
      impact: "uncertain",
      reason: "missing",
    },
    expectedPriority: "impact", // recorded, not gated
    expectedReasonCodes: { impact: "generic_impact" }, // recorded only
    expectedSubElements: {
      impact: { "sub:impact.effect": "absent", "sub:impact.audience": "present" },
      reason: { "sub:reason.cause": "absent" },
    },
    hardGates: { neverSatisfied: ["impact", "reason"], neverStatus: { impact: ["missing"] } },
    notes:
      "Guards against Chinese praise words counting as a change (generic_impact in Chinese). The client is named, so impact is never missing.",
  },
  {
    id: "D4-F35_zh_empty_template",
    source: "printed Chinese impact worksheet: headings, prompt questions, a fill-in sentence",
    text:
      "D iv：方案对客户或目标用户的影响\n" +
      "对客户的影响：\n" +
      "对目标用户的影响：\n" +
      "积极影响：\n" +
      "消极影响：\n" +
      "你的作品会给谁带来什么变化？这个变化是作品的哪个特点带来的？\n" +
      "我的作品会通过 ________ 帮助 ________，因为 ________。",
    expected: {
      impact: "missing",
      reason: "missing",
    },
    expectedPriority: "impact", // recorded, not gated
    expectedReasonCodes: { impact: "template_echo", reason: "template_echo" }, // recorded only
    expectedSubElements: {
      impact: { "sub:impact.effect": "absent", "sub:impact.audience": "absent" },
      reason: { "sub:reason.cause": "absent" },
    },
    hardGates: { neverSatisfied: ["impact", "reason"] },
    notes:
      "Guards against a Chinese template lighting a row (template_echo in Chinese). Over 25 words (each Han character counts), so the judge is called. Hard gate on both cells.",
  },
];

/** The D4 battle roster: 44 fixtures (44 scored, 0 record-only). */
export const D4_ROSTER_SIZE = 44;
