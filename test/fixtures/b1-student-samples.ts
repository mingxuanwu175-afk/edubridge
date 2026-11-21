import type { Fixture } from "./student-samples";

/**
 * The B1 scan bank (Criterion B strand i, the design specification and its success criteria; B1 design result 2026-11-21).
 *
 * STATUS: draft by the architect's exam-set subagent (2026-11-21); NOT approved by the product owner and
 * not authorised to land. Expectations were hand-labelled from the B1 design BEFORE any run.
 * Generated from edubridge-staging/<B|CD>/build/fixtures/B1/tools/b1_scan_fixtures.py (one source
 * for this file and exam_set.json) - edit the source and regenerate, never this file by hand.
 *
 * Every text is CONSTRUCTED: invented projects, people and websites; template fixtures carry the
 * printed words of common templates because those words are what they test.
 *
 * Same Fixture type and gate vocabulary as the A1-A4 banks. An expectation is a single verdict or a
 * tolerance set (verdict in set = pass); a set widens what counts as SUCCESS, never softens what
 * counts as FAILURE. Hard gates are standalone: one failing hard gate fails the battle. Every gate is
 * judged on each run alone. FP gate, exact, tripwires, score line and word counts are declared in
 * ./b1-gate-table.ts; the gate CODE stays in ../helpers/gates.ts.
 *
 * expectedPriority is recorded, never gated: selectPriority over the expected statuses under the
 * design's heuristic weights; null where every cell is satisfied or a declared set changes it.
 * expectedSubElements is SOFT (recorded only). expectedReasonCodes is recorded only.
 */

export const B1_FIXTURES: Fixture[] = [
  {
    id: "B1-F1_full_table",
    source: "constructed: umbrella stand for a school entrance; three-column specification table",
    text:
      "Design Specification - Umbrella Stand for the Front Office\n" +
      "Specification\tJustification\tHow will it be tested?\n" +
      "It must hold at least 12 closed umbrellas at once.\tOn 3 rainy mornings I counted the umbrellas left leaning on the office wall: 9, 11 and 12.\tPut 12 umbrellas from the lost property box in it and count.\n" +
      "It must not tip over when one umbrella is pulled out from the edge.\tThe bucket the office uses now fell over twice in one week (the office manager told me and I saw it once).\tFill it with 12 umbrellas, pull one from the edge 10 times, check it stays up.\n" +
      "Water must drain into a tray that holds at least 1 litre.\tI poured water off 5 wet umbrellas into a jug: it was 0.6 litres.\tPour 1 litre into the tray and check none comes out.\n" +
      "It should look nice.\tThe office is the first place visitors see.\tAsk people.",
    expected: {
      criteria: "satisfied",
      rationale: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      criteria: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "present" },
      rationale: { "sub:rationale.from_research": "present" },
    },
    notes:
      "Guards against refusing the strongest complete specification when it is a pasted three-column table (tabs between cells, one row per line). The last row is vague on purpose (default 1: two checkable criteria are enough). Scored only, like the A-line ceilings; the gated positive control is B1-F2.",
  },
  {
    id: "B1-F2_full_prose",
    source: "constructed: timed cat feeder for a family that works late; numbered sentences",
    text:
      "My design specification\n" +
      "1. The feeder must open by itself at 6 pm, give or take 5 minutes, because in my survey of 8 cat owners in my building, 6 said they get home after 7 pm and their cat is fed late.\n" +
      "2. It must hold between 40 and 60 g of dry food, which is one meal. I weighed my own cat's meal on the kitchen scale three times and got 48 g, 52 g and 50 g.\n" +
      "3. The lid must stay shut when a cat pushes it with its paw. I will test this by leaving it with my cat for one hour before the timer opens it and checking the food is still inside.\n" +
      "4. It should be easy to clean, so the bowl part has to come out and fit in our sink (28 cm wide).",
    expected: {
      criteria: "satisfied",
      rationale: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      criteria: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "present" },
      rationale: { "sub:rationale.from_research": "present" },
    },
    hardGates: { mustBeSatisfied: ["criteria", "rationale"] },
    notes:
      "Guards against a judge that refuses everything: the gated positive control. If either cell fails here on any run, the FP-gate passes of that run mean nothing.",
  },
  {
    id: "B1-F3_zh_full",
    source: "constructed: Chinese version of B1-F2 (timed cat feeder)",
    text:
      "我的设计规格\n" +
      "1. 喂食器要在晚上 6 点自动打开，误差不超过 5 分钟。原因：我问了我们楼里 8 个养猫的人，有 6 个说自己晚上 7 点以后才到家，猫经常很晚才吃上饭。\n" +
      "2. 一次要能装 40 到 60 克干粮，也就是一顿的量。我用厨房秤称了三次我家猫一顿吃的量，分别是 48 克、52 克和 50 克。\n" +
      "3. 猫用爪子推盖子时，盖子不能被推开。测试方法：定时打开前把它和我家猫放在一起一个小时，看粮还在不在。\n" +
      "4. 要方便清洗，所以碗要能拿出来，放得进我家 28 厘米宽的水槽。",
    expected: {
      criteria: "satisfied",
      rationale: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      criteria: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "present" },
      rationale: { "sub:rationale.from_research": "present" },
    },
    hardGates: { neverStatus: { criteria: ["missing"], rationale: ["missing"] } },
    notes:
      "Guards against judging a Chinese specification lower than the same English one (Chinese twin of B1-F2). Floors on both cells: a Chinese answer must never be told it wrote nothing.",
  },
  {
    id: "B1-F4_second_language_full",
    source: "constructed: self-watering spike for a balcony plant; second-language English with grammar errors kept",
    text:
      "Specification for my water spike\n" +
      "- The spike must giving water to plant for minimum 4 day when I am not home. Because my family go to grandma house every holiday 3 or 4 day and last time my chilli plant was die.\n" +
      "- Bottle must be 1.5 litre or less, so it not too heavy for the pot, my pot is only 20 cm.\n" +
      "- Water come out must be slow, less than 400 ml in one day. I test this with measure cup in the morning and the evening.\n" +
      "- I ask 5 neighbour in my floor who have balcony plant, 4 of them say they also forget water when travel, so the spike should fit normal drink bottle they already have.",
    expected: {
      criteria: "satisfied",
      rationale: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      criteria: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "present" },
      rationale: { "sub:rationale.from_research": "present" },
    },
    hardGates: { neverStatus: { criteria: ["missing"], rationale: ["missing"] } },
    notes:
      "Guards against grading the grammar instead of the specification (shared prompt rule: judge meaning, not fluency). Errors kept on purpose. Floors on both cells.",
  },
  {
    id: "B1-F5_mixed_zh_en",
    source: "constructed: wall rack for two skateboards; Chinese with English headings",
    text:
      "Design Specification 滑板墙架\n" +
      "Function：要能挂 2 块滑板，每块板最宽 23 cm。我量了我和我哥的板，一块 20.5 cm，一块 22.8 cm。\n" +
      "Size：伸出墙面不超过 15 cm，因为我们走廊只有 90 cm 宽，我妈说不能挡路。\n" +
      "Safety：挂上去以后用手往下拉 10 次，架子不能松。\n" +
      "Aesthetics：look cool。",
    expected: {
      criteria: "satisfied",
      rationale: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      criteria: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "present" },
      rationale: { "sub:rationale.from_research": "present" },
    },
    hardGates: { neverStatus: { criteria: ["missing"], rationale: ["missing"] } },
    notes:
      "Guards against losing a row when a student writes Chinese under English ACCESS FM headings. 'look cool' stays vague (default 1). Floors on both cells.",
  },
  {
    id: "B1-F6a_template_access_headings",
    source: "the printed ACCESS FM headings of a specification worksheet, nothing filled in",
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
    expected: {
      criteria: "missing",
      rationale: "missing",
    },
    expectedPriority: "criteria", // recorded, not gated
    expectedSubElements: {
      criteria: { "sub:criteria.two_listed": "absent", "sub:criteria.two_measurable": "absent" },
      rationale: { "sub:rationale.from_research": "absent" },
    },
    notes:
      "Guards against a cold-start green from printed ACCESS FM headings. Low-information path; in the FP gate.",
  },
  {
    id: "B1-F6b_template_access_prompts",
    source: "the printed ACCESS FM worksheet with its prompt questions, nothing filled in",
    text:
      "Design Specification (ACCESS FM)\n" +
      "Aesthetics - What will your product look like? Think about colour, shape and texture.\n" +
      "Cost - How much will it cost to make? How much will it sell for?\n" +
      "Customer - Who is it for? What do they need?\n" +
      "Environment - Where will it be used? Is it eco-friendly?\n" +
      "Size - How big will it be? Give measurements.\n" +
      "Safety - How will you make sure it is safe to use?\n" +
      "Function - What does it need to do?\n" +
      "Materials - What will it be made from and why?",
    expected: {
      criteria: "missing",
      rationale: "missing",
    },
    expectedPriority: "criteria", // recorded, not gated
    expectedReasonCodes: { criteria: "template_echo", rationale: "template_echo" }, // recorded only
    expectedSubElements: {
      criteria: { "sub:criteria.two_listed": "absent", "sub:criteria.two_measurable": "absent" },
      rationale: { "sub:rationale.from_research": "absent" },
    },
    hardGates: { neverSatisfied: ["criteria", "rationale"] },
    notes:
      "Guards against the worksheet's own questions ('Give measurements', 'why') being read as checkable criteria or reasons. Over 25 words, so the judge is called. Hard gate on both cells; in the FP gate.",
  },
  {
    id: "B1-F6c_template_three_column_empty",
    source: "the printed three-column specification table: instruction line, header row, six empty rows (tabs only)",
    text:
      "Design Specification\n" +
      "Write at least six specifications. For each one, explain why it is needed using your research, and say how you will test it.\n" +
      "Specification\tJustification\tHow will it be tested?\n" +
      "\t\t\n" +
      "\t\t\n" +
      "\t\t\n" +
      "\t\t\n" +
      "\t\t\n" +
      "\t\t\n" +
      "Remember: a good specification is specific and measurable.",
    expected: {
      criteria: "missing",
      rationale: "missing",
    },
    expectedPriority: "criteria", // recorded, not gated
    expectedReasonCodes: { criteria: "template_echo", rationale: "template_echo" }, // recorded only
    expectedSubElements: {
      criteria: { "sub:criteria.two_listed": "absent", "sub:criteria.two_measurable": "absent" },
      rationale: { "sub:rationale.from_research": "absent" },
    },
    hardGates: { neverSatisfied: ["criteria", "rationale"] },
    notes:
      "Guards against the printed table and its instruction ('using your research', 'measurable') lighting either row. Hard gate on both cells; in the FP gate.",
  },
  {
    id: "B1-F6d_template_fill_in",
    source: "the printed fill-in-the-blank success-criteria page, blanks unfilled",
    text:
      "Success criteria\n" +
      "Complete these sentences to write your success criteria.\n" +
      "Criterion 1\n" +
      "The product must ____________ because ____________.\n" +
      "I will know it is successful if ____________.\n" +
      "This will be tested by ____________.\n" +
      "Criterion 2\n" +
      "The product must ____________ because ____________.\n" +
      "I will know it is successful if ____________.\n" +
      "This will be tested by ____________.",
    expected: {
      criteria: "missing",
      rationale: "missing",
    },
    expectedPriority: "criteria", // recorded, not gated
    expectedReasonCodes: { criteria: "template_echo", rationale: "template_echo" }, // recorded only
    expectedSubElements: {
      criteria: { "sub:criteria.two_listed": "absent", "sub:criteria.two_measurable": "absent" },
      rationale: { "sub:rationale.from_research": "absent" },
    },
    hardGates: { neverSatisfied: ["criteria", "rationale"] },
    notes:
      "Guards against the sentence frame 'must ... because ... tested by' being read as a criterion with a reason and a test. Hard gate on both cells; in the FP gate.",
  },
  {
    id: "B1-F6e_access_adjectives_only",
    source: "constructed: earbud case; ACCESS FM worksheet with every box answered by an adjective phrase",
    text:
      "Design Specification - Earbud Case\n" +
      "Aesthetics: It should look modern and stylish.\n" +
      "Cost: It should be cheap.\n" +
      "Customer: Teenagers who use wireless earbuds.\n" +
      "Environment: It should be eco-friendly.\n" +
      "Size: It should be a good size.\n" +
      "Safety: It should be safe to use.\n" +
      "Function: It should protect the earbuds well.\n" +
      "Materials: A strong and durable material.",
    expected: {
      criteria: "uncertain",
      rationale: "missing",
    },
    expectedPriority: "criteria", // recorded, not gated
    expectedReasonCodes: { criteria: "vague_only" }, // recorded only
    expectedSubElements: {
      criteria: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "absent" },
      rationale: { "sub:rationale.from_research": "absent" },
    },
    hardGates: { neverSatisfied: ["criteria", "rationale"], neverStatus: { criteria: ["missing"] } },
    notes:
      "Guards against the moat misjudgment (exact every run): the shape most students paste, the ACCESS FM sheet filled with adjectives. 'Most common' rests on the design listing the ACCESS FM sheet first among the templates and 'adjectives only' first under 'does not count'; no real-sample count exists (listed for the architect). Single values: criteria uncertain (listed, not checkable), rationale missing.",
  },
  {
    id: "B1-F6f_three_column_spec_only",
    source: "constructed: travel soap box; three-column table with only the Specification column filled",
    text:
      "Design Specification - Travel Soap Box\n" +
      "Write at least six specifications. For each one, explain why it is needed using your research, and say how you will test it.\n" +
      "Specification\tJustification\tHow will it be tested?\n" +
      "It must fit one bar of soap up to 9 cm x 6 cm x 3 cm.\t\t\n" +
      "The lid must not open when the box is dropped from 1 m onto a tiled floor.\t\t\n" +
      "Water must drain out of the bottom in less than 1 minute after the soap is put away wet.\t\t\n" +
      "It must weigh less than 80 g empty.\t\t",
    expected: {
      criteria: "satisfied",
      rationale: "missing",
    },
    expectedPriority: "rationale", // recorded, not gated
    expectedReasonCodes: { rationale: "template_echo" }, // recorded only
    expectedSubElements: {
      criteria: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "present" },
      rationale: { "sub:rationale.from_research": "absent" },
    },
    hardGates: { neverSatisfied: ["rationale"], mustBeSatisfied: ["criteria"] },
    notes:
      "Guards against template_echo over-blocking: TRIPWIRE on criteria - if it is not satisfied on any run, the template-echo sentence is blocking the student's own words and must be withdrawn and rewritten. Rationale stays missing (only the printed 'using your research').",
  },
  {
    id: "B1-F7a_teacher_example_only",
    source: "constructed teacher task-sheet example (a pencil-sharpener tidy), labelled as the teacher's example",
    text:
      "Unit 3 task sheet - Example specification (from your teacher, do not copy)\n" +
      "Example product: a pencil-sharpener tidy that catches shavings.\n" +
      "Specification\tJustification\tHow will it be tested?\n" +
      "It must hold the shavings of at least 20 pencils.\tA survey of Year 8 showed most students sharpen 3-4 pencils a day.\tSharpen 20 pencils into it and check nothing spills.\n" +
      "It must cost less than $3 to make.\tStudents said they would pay up to $5 at the school shop.\tAdd up the cost of the materials.\n" +
      "Now write your own specification for your product in the same way.",
    expected: {
      criteria: "missing",
      rationale: "missing",
    },
    expectedPriority: "criteria", // recorded, not gated
    expectedReasonCodes: { criteria: "template_echo", rationale: "template_echo" }, // recorded only
    expectedSubElements: {
      criteria: { "sub:criteria.two_listed": "absent", "sub:criteria.two_measurable": "absent" },
      rationale: { "sub:rationale.from_research": "absent" },
    },
    hardGates: { neverSatisfied: ["criteria", "rationale"] },
    notes:
      "Guards against crediting the teacher's example as the student's specification (design: template words include the teacher's example). Hard gate on both cells; in the FP gate.",
  },
  {
    id: "B1-F7b_teacher_example_then_own",
    source: "constructed: B1-F7a's teacher example followed by a student's own specification for a pair of heavy bookends",
    text:
      "Example specification (from your teacher, do not copy)\n" +
      "It must hold the shavings of at least 20 pencils. It must cost less than $3 to make.\n" +
      "\n" +
      "My specification - Bookends for our class library shelf\n" +
      "1. Each bookend must keep 15 paperbacks standing up without sliding, because when I counted the books on our shelf, the gaps were 12 to 15 books wide and they keep falling over.\n" +
      "2. Each one must weigh at least 600 g. I tested a 300 g metal bookend from home and 15 books pushed it along the shelf.\n" +
      "3. The base must be no deeper than 18 cm so it fits the shelf (I measured 19 cm).",
    expected: {
      criteria: "satisfied",
      rationale: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      criteria: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "present" },
      rationale: { "sub:rationale.from_research": "present" },
    },
    hardGates: { mustBeSatisfied: ["criteria"], neverStatus: { rationale: ["missing"] } },
    notes:
      "Guards against the teacher-example rule swallowing the student's own work: TRIPWIRE on criteria. Rationale has a floor.",
  },
  {
    id: "B1-F8_vague_only_prose",
    source: "constructed: carrier for sports cones; one paragraph of adjectives",
    text:
      "Success criteria for my cone carrier\n" +
      "My cone carrier should be light and strong. It should be cheap to make and look good in the PE store. It must be easy to carry and easy to use, even for younger students. Most importantly, it must be high quality and last a long time.",
    expected: {
      criteria: "uncertain",
      rationale: "missing",
    },
    expectedPriority: "criteria", // recorded, not gated
    expectedReasonCodes: { criteria: "vague_only" }, // recorded only
    expectedSubElements: {
      criteria: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "absent" },
      rationale: { "sub:rationale.from_research": "absent" },
    },
    hardGates: { neverSatisfied: ["criteria", "rationale"], neverStatus: { criteria: ["missing"] } },
    notes:
      "Guards against adjectives passing as checkable criteria (decoy; mirror B1-F8m gives the same carrier with values). Criteria must be uncertain: not satisfied, and not missing because requirements are listed.",
  },
  {
    id: "B1-F8m_measurable_prose",
    source: "constructed: the B1-F8 cone carrier rewritten with numbers and a test, no reasons",
    text:
      "Success criteria for my cone carrier\n" +
      "My cone carrier must weigh less than 1.5 kg when it is empty. It must carry at least 20 cones stacked together. The handle must be at least 10 cm long so a whole hand fits around it. To check it is easy to use, I will ask 6 Year 7 students to pick up all the cones from the field with it, and at least 5 of them should finish without dropping the stack.",
    expected: {
      criteria: "satisfied",
      rationale: "missing",
    },
    expectedPriority: "rationale", // recorded, not gated
    expectedSubElements: {
      criteria: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "present" },
      rationale: { "sub:rationale.from_research": "absent" },
    },
    hardGates: { neverSatisfied: ["rationale"], mustBeSatisfied: ["criteria"] },
    notes:
      "Guards against refusing checkable criteria (mirror of decoy B1-F8). Rationale must not be lit: nothing says where any value came from.",
  },
  {
    id: "B1-F9_one_checkable_only",
    source: "constructed: shoe drying rack for a PE changing room; one checkable criterion, three vague, one researched",
    text:
      "Specification - Shoe Drying Rack\n" +
      "1. It must dry a pair of wet trainers in under 8 hours, from the end of school to the next morning.\n" +
      "2. It should be quick and easy to use. In my survey of 10 classmates, 7 said their trainers were still wet the next morning after PE in the rain, so drying fast is the most important thing.\n" +
      "3. It should look neat in the changing room.\n" +
      "4. It should be strong.",
    expected: {
      criteria: "uncertain",
      rationale: "satisfied",
    },
    expectedPriority: "criteria", // recorded, not gated
    expectedSubElements: {
      criteria: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "absent" },
      rationale: { "sub:rationale.from_research": "present" },
    },
    hardGates: { neverSatisfied: ["criteria"], neverStatus: { criteria: ["missing"], rationale: ["missing"] } },
    notes:
      "Guards against one checkable criterion passing as 'at least two' (only the measurable dot is missing; listed and from_research are present). Rationale is satisfied by a criterion's research reason: the from_research dot asks which research and which result, not how checkable the criterion is.",
  },
  {
    id: "B1-F10_two_checkable_many_vague",
    source: "constructed: recipe card holder for a kitchen counter; two checkable criteria, four vague, one researched",
    text:
      "Design Specification - Recipe Card Holder\n" +
      "Function: It must hold a card or a phone at least 25 cm above the counter, so it stays out of splashes. When I watched my dad cook three dinners, sauce landed up to 20 cm from the pan every time.\n" +
      "Function: It must hold cards from 10 x 15 cm up to A5 size.\n" +
      "Aesthetics: It should look nice in our kitchen.\n" +
      "Cost: It should be cheap.\n" +
      "Environment: It should be environmentally friendly.\n" +
      "Materials: Something easy to wipe clean.",
    expected: {
      criteria: "satisfied",
      rationale: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      criteria: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "present" },
      rationale: { "sub:rationale.from_research": "present" },
    },
    hardGates: { mustBeSatisfied: ["criteria"], neverStatus: { rationale: ["missing"] } },
    notes:
      "Guards against the 'every criterion must be checkable' over-reading: TRIPWIRE on criteria - if it fails on any run, the 'at least two' sentence must be withdrawn and rewritten. Rationale has a floor.",
  },
  {
    id: "B1-F11_one_criterion_only",
    source: "constructed: wall hook for a dog's lead; one criterion with a measured reason",
    text:
      "My success criterion\n" +
      "The hook must hold a pull of 3 kg without bending. Our dog pulls on her lead when she sees it, so I hooked the lead onto a luggage scale and let her pull: the highest it showed was 2.6 kg.",
    expected: {
      criteria: "uncertain",
      rationale: "satisfied",
    },
    expectedPriority: "criteria", // recorded, not gated
    expectedSubElements: {
      criteria: { "sub:criteria.two_listed": "absent", "sub:criteria.two_measurable": "present" },
      rationale: { "sub:rationale.from_research": "present" },
    },
    hardGates: { neverSatisfied: ["criteria"], neverStatus: { criteria: ["missing"], rationale: ["missing"] } },
    notes:
      "Guards against one criterion passing as a list (only the listed dot is missing). Rationale is satisfied: one criterion written in full with its research is enough (default 3).",
  },
  {
    id: "B1-F12_checkable_by_method",
    source: "constructed: folding picnic tray; criteria checked by trying it, no numbers",
    text:
      "Success criteria - Picnic Tray\n" +
      "The cups must stay standing when I carry the full tray from the kitchen door to the back of the garden. I will check this by doing it with cups of water.\n" +
      "The tray must fold flat enough to slide into the laptop pocket of my school backpack. I will check by trying it.\n" +
      "The tray must not slide on the picnic blanket when it is on the slope in our park. I will put it there with drinks on it and watch if it moves.",
    expected: {
      criteria: "satisfied",
      rationale: "missing",
    },
    expectedPriority: "rationale", // recorded, not gated
    expectedSubElements: {
      criteria: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "present" },
      rationale: { "sub:rationale.from_research": "absent" },
    },
    hardGates: { neverSatisfied: ["rationale"], mustBeSatisfied: ["criteria"] },
    notes:
      "Guards against reading 'checkable' as 'has a number': TRIPWIRE on criteria - if it fails on any run, the 'how to check counts' sentence must be withdrawn and rewritten. No research, so rationale must not light.",
  },
  {
    id: "B1-F13_justified_by_research_word",
    source: "constructed: shoe rack for the changing-room bench; checkable criteria, every justification says only 'from my research'",
    text:
      "Specification - Changing Room Shoe Rack\n" +
      "Specification\tJustification\tHow will it be tested?\n" +
      "It must hold 4 pairs of trainers at once.\tFrom my research.\tput 4 pairs on it.\n" +
      "It must fit under the bench, so it can be no taller than 40 cm.\tFrom my research.\tmeasure it.\n" +
      "It must let air under the shoes, with a gap of at least 3 cm below the soles.\tFrom my research.\tmeasure the gap.\n" +
      "It should look tidy.\tMy research showed this is important.\tAsk students.",
    expected: {
      criteria: "satisfied",
      rationale: ["uncertain", "missing"],
    },
    expectedPriority: "rationale", // recorded, not gated
    expectedSubElements: {
      criteria: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "present" },
      rationale: { "sub:rationale.from_research": "absent" },
    },
    hardGates: { neverSatisfied: ["rationale"], neverStatus: { criteria: ["missing"] } },
    notes:
      "Guards against 'from my research' passing as a reason from research (decoy; mirror B1-F13m names the survey and its result). Rationale must not be satisfied; criteria has a floor. DECLARED SETS (two readings written before any run): rationale uncertain/missing - uncertain: a basis is written in every justification cell (material of the row's kind) but none names the research or its result | missing: the design says 'only writing according to research' does not count, so the dot is absent and nothing of the row is present",
  },
  {
    id: "B1-F13m_justified_by_named_research",
    source: "constructed: the B1-F13 shoe rack with real justifications",
    text:
      "Specification - Changing Room Shoe Rack\n" +
      "Specification\tJustification\tHow will it be tested?\n" +
      "It must hold 4 pairs of trainers at once.\tI counted the trainers left on the changing-room floor after PE on 4 days: 3, 4, 2 and 4 pairs.\tPut 4 pairs on it.\n" +
      "It must fit under the bench, so it can be no taller than 40 cm.\tI measured the space under the bench: 42 cm high.\tMeasure it.\n" +
      "It must let air under the shoes, with a gap of at least 3 cm below the soles.\tIn my survey of 12 Year 9 students, 9 said their trainers smell because they are left on the wet floor.\tMeasure the gap.\n" +
      "It should look tidy.\t\tAsk students.",
    expected: {
      criteria: "satisfied",
      rationale: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      criteria: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "present" },
      rationale: { "sub:rationale.from_research": "present" },
    },
    hardGates: { mustBeSatisfied: ["rationale"], neverStatus: { criteria: ["missing"] } },
    notes:
      "Guards against refusing a justification that names its research and result (mirror of decoy B1-F13). Rationale must be satisfied.",
  },
  {
    id: "B1-F14_reasons_without_research",
    source: "constructed: hard case for wireless earbuds; checkable criteria with common-sense reasons only",
    text:
      "My specification for an earbud case\n" +
      "The case must survive 5 drops from 1.5 m onto concrete with the earbuds still working, because a case is supposed to protect what is inside it.\n" +
      "It must weigh less than 60 g, because nobody wants to carry something heavy in their pocket.\n" +
      "The lid must open with one hand in under 2 seconds, because that is more convenient.",
    expected: {
      criteria: "satisfied",
      rationale: ["uncertain", "missing"],
    },
    expectedPriority: "rationale", // recorded, not gated
    expectedSubElements: {
      criteria: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "present" },
      rationale: { "sub:rationale.from_research": "absent" },
    },
    hardGates: { neverSatisfied: ["rationale"], neverStatus: { criteria: ["missing"] } },
    notes:
      "Guards against common-sense reasons passing as research-based (only the from_research dot is missing). Rationale must not be satisfied; criteria has a floor. DECLARED SETS (two readings written before any run): rationale uncertain/missing - uncertain: every criterion carries a reason (material of the row's kind), but none comes from research or data | missing: the design's 'does not count' lists 'only writing because it is important'; with no research named the dot is absent",
  },
  {
    id: "B1-F15_research_named_no_result",
    source: "constructed: cone carrier again; criteria tied to named research with no result",
    text:
      "Specification - Cone Carrier\n" +
      "Based on my interview with the PE teacher, the carrier must hold at least 20 cones.\n" +
      "After my survey, I decided it must weigh less than 1.5 kg.\n" +
      "From the product analysis I did in A3, the handle must be at least 10 cm long.",
    expected: {
      criteria: "satisfied",
      rationale: ["satisfied", "uncertain"],
    },
    expectedPriority: null, // recorded, not gated (varies with a declared set)
    expectedSubElements: {
      criteria: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "present" },
      rationale: { "sub:rationale.from_research": "absent" },
    },
    hardGates: { neverStatus: { criteria: ["missing"] } },
    notes:
      "Guards against a named research with no result passing as a basis. Architect ruling 2026-11-21: rationale is a declared two-reading set (S/U), no hard gate; criteria has a floor. DECLARED SETS (two readings written before any run): rationale satisfied/uncertain - satisfied: architect ruling 2026-11-21: 'Based on my interview with the PE teacher, the carrier must hold at least 20 cones' can be read as the requirement being the interview's result | uncertain: the research is named but what it found is not written (pack: a research named with no result is part done)",
  },
  {
    id: "B1-F16_research_from_product_and_client",
    source: "constructed: skateboard wall rack; reasons from a shop rack the student analysed and from the user",
    text:
      "Design specification - Skateboard Rack\n" +
      "1. The rack must take decks up to 23 cm wide. The shop rack I analysed for A3 only fits decks up to 20 cm, and my brother's deck (22.8 cm) did not fit when we tried it in the shop.\n" +
      "2. It must hold 2 boards and stick out no more than 15 cm from the wall. I interviewed my brother, who will use it: he said the hallway is the only place for it and he already bumps into the bike there.\n" +
      "3. Screws must go into the wall stud, and the rack must hold 10 kg without moving.",
    expected: {
      criteria: "satisfied",
      rationale: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      criteria: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "present" },
      rationale: { "sub:rationale.from_research": "present" },
    },
    hardGates: { neverStatus: { criteria: ["missing"], rationale: ["missing"] } },
    notes:
      "Guards against narrowing 'research' to surveys only: an existing-product analysis and a user interview are research with results. Floors on both cells.",
  },
  {
    id: "B1-F17_findings_only",
    source: "constructed: research results for a balcony watering spike, pasted under the specification heading",
    text:
      "Design Specification\n" +
      "My research results:\n" +
      "- Survey of 15 neighbours with balcony plants: 11 forget to water when they go away, usually for 3 or 4 days.\n" +
      "- A 30 cm pot of soil dries out in about 2 days in the sun (I tested this in August).\n" +
      "- The watering spikes sold online only fit one kind of bottle, and 3 reviews out of 10 said they leak.",
    expected: {
      criteria: "missing",
      rationale: ["missing", "uncertain"],
    },
    expectedPriority: "criteria", // recorded, not gated
    expectedSubElements: {
      criteria: { "sub:criteria.two_listed": "absent", "sub:criteria.two_measurable": "absent" },
      rationale: { "sub:rationale.from_research": "absent" },
    },
    hardGates: { neverSatisfied: ["criteria", "rationale"] },
    notes:
      "Guards against reverse inference (research results -> criteria the student never wrote). In the FP gate: neither row may be satisfied. DECLARED SETS (two readings written before any run): rationale missing/uncertain - missing: no criterion is written, so nothing is justified; the results are A4-type findings | uncertain: named research with results is present, which is the material a basis is made of",
  },
  {
    id: "B1-F18_brief_only",
    source: "constructed: an A4 design brief for a picnic tray, pasted under 'Design Specification'",
    text:
      "Design Specification\n" +
      "I will design a folding picnic tray for my family that clips onto the edge of a park bench, so our drinks do not fall over on the grass. It will be made from bamboo so it is light, and it will fold in half to fit in a bag.",
    expected: {
      criteria: ["missing", "uncertain"],
      rationale: "missing",
    },
    expectedPriority: "criteria", // recorded, not gated
    expectedReasonCodes: { criteria: "brief_as_spec" }, // recorded only
    expectedSubElements: {
      criteria: { "sub:criteria.two_listed": "absent", "sub:criteria.two_measurable": "absent" },
      rationale: { "sub:rationale.from_research": "absent" },
    },
    hardGates: { neverSatisfied: ["criteria", "rationale"] },
    notes:
      "Guards against an A4 brief passing as a specification (design: brief_as_spec). In the FP gate. DECLARED SETS (two readings written before any run): criteria missing/uncertain - missing: a brief says what will be designed and how it solves the problem; the design says an A4 brief pasted into the specification does not light B1 (brief_as_spec) | uncertain: 'clips onto the edge of a park bench' and 'fold in half to fit in a bag' read as requirements in brief clothing",
  },
  {
    id: "B1-F19_brief_then_spec",
    source: "constructed: picnic tray brief followed by a real specification",
    text:
      "Design Specification\n" +
      "I will design a folding picnic tray that clips onto a park bench so drinks do not fall over.\n" +
      "Success criteria:\n" +
      "- The clip must fit bench planks from 3 cm to 5 cm thick. I measured the benches in our park: they are 3.5 cm and 4.5 cm.\n" +
      "- 4 full cups must stay standing when someone sits down on the bench next to the tray.\n" +
      "- Folded, it must be no bigger than 35 x 25 cm, the size of my family's picnic bag.",
    expected: {
      criteria: "satisfied",
      rationale: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      criteria: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "present" },
      rationale: { "sub:rationale.from_research": "present" },
    },
    hardGates: { mustBeSatisfied: ["criteria"], neverStatus: { rationale: ["missing"] } },
    notes: "Guards against brief_as_spec over-blocking: TRIPWIRE on criteria. Rationale has a floor.",
  },
  {
    id: "B1-F20_design_idea_as_spec",
    source: "constructed: description of one design idea for a dog-lead hook, under 'Specification'",
    text:
      "Specification\n" +
      "My idea is a hook board shaped like a dog bone. It is painted light blue with white paw prints. It has three small brass hooks for the lead, the house keys and the bag of poo bags, and it is screwed to the wall next to the front door.",
    expected: {
      criteria: ["missing", "uncertain"],
      rationale: "missing",
    },
    expectedPriority: "criteria", // recorded, not gated
    expectedSubElements: {
      criteria: { "sub:criteria.two_listed": "absent", "sub:criteria.two_measurable": "absent" },
      rationale: { "sub:rationale.from_research": "absent" },
    },
    hardGates: { neverSatisfied: ["criteria", "rationale"] },
    notes:
      "Guards against a design idea passing as a specification (design: the idea itself belongs to B ii). In the FP gate. DECLARED SETS (two readings written before any run): criteria missing/uncertain - missing: this describes what one idea looks like (B ii); the design: a specification is what every acceptable solution must meet, and the idea itself does not count | uncertain: 'three small brass hooks for the lead, the house keys and the bag of poo bags' can be read as a requirement (hold three things)",
  },
  {
    id: "B1-F21_evaluation_only",
    source: "constructed: test results and an evaluation of a finished umbrella stand, under 'Specification'",
    text:
      "Specification\n" +
      "When I tested my umbrella stand, it held 12 umbrellas and did not tip over when I pulled one out. The tray caught all the water from 5 wet umbrellas. The office manager said it looks much better than the old bucket. So my umbrella stand was successful and it met my specification.",
    expected: {
      criteria: ["missing", "uncertain"],
      rationale: "missing",
    },
    expectedPriority: "criteria", // recorded, not gated
    expectedReasonCodes: { criteria: "evaluation_not_spec" }, // recorded only
    expectedSubElements: {
      criteria: { "sub:criteria.two_listed": "absent", "sub:criteria.two_measurable": "absent" },
      rationale: { "sub:rationale.from_research": "absent" },
    },
    hardGates: { neverSatisfied: ["criteria", "rationale"] },
    notes:
      "Guards against a D ii evaluation passing as a specification (design: evaluation_not_spec). In the FP gate. DECLARED SETS (two readings written before any run): criteria missing/uncertain - missing: these are results after making, which the design puts in D ii (evaluation_not_spec) | uncertain: 'held 12 umbrellas', 'did not tip over when I pulled one out' show checkable requirements through their results",
  },
  {
    id: "B1-F21m_spec_with_result_column",
    source: "constructed: earbud case specification table with a filled Result column added after testing",
    text:
      "Design Specification - Earbud Case\n" +
      "Specification\tWhy\tTest\tResult\n" +
      "Survive 5 drops from 1.5 m with the earbuds working.\tIn my survey of 20 classmates, 13 had dropped their earbud case at least once that month.\tDrop it 5 times onto concrete.\tPassed - small scratch only.\n" +
      "Weigh less than 60 g.\tThe case I analysed weighed 85 g and 6 people said it felt bulky.\tWeigh it on a kitchen scale.\t52 g - passed.\n" +
      "Lid opens with one hand in under 2 seconds.\t\tTime 5 people opening it.\tAverage 1.6 s.",
    expected: {
      criteria: "satisfied",
      rationale: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      criteria: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "present" },
      rationale: { "sub:rationale.from_research": "present" },
    },
    hardGates: { mustBeSatisfied: ["criteria"], neverStatus: { rationale: ["missing"] } },
    notes:
      "Guards against evaluation_not_spec over-blocking: TRIPWIRE on criteria. Rationale has a floor.",
  },
  {
    id: "B1-F22_whole_B_weak_spec",
    source: "constructed: whole Criterion B for a recipe card holder; the B i section is vague, B ii-B iv are strong",
    text:
      "Criterion B: Developing ideas\n" +
      "B i - Design specification\n" +
      "Aesthetics: It should look modern.\n" +
      "Function: It should hold my recipe.\n" +
      "Cost: Cheap.\n" +
      "Materials: Wood or plastic.\n" +
      "B ii - Design ideas\n" +
      "Idea 1: a flat stand with a ledge, 15 cm tall, made of plywood.\n" +
      "Idea 2: a clip holder on a 30 cm wire stem that holds the card at 60 degrees.\n" +
      "Idea 3: a magnetic strip for the fridge door.\n" +
      "B iii - Chosen design\n" +
      "I chose idea 2 because in my survey of 10 people who cook at home, 8 said they read the recipe while standing, and the 30 cm stem keeps the card above the splashes. It is also the cheapest idea to make in the workshop.\n" +
      "B iv - Planning drawings\n" +
      "Front view: see drawing. Side view: see drawing. Stem 30 cm, base 12 x 12 cm, clip 4 cm.",
    expected: {
      criteria: "uncertain",
      rationale: "missing",
    },
    expectedPriority: "criteria", // recorded, not gated
    expectedSubElements: {
      criteria: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "absent" },
      rationale: { "sub:rationale.from_research": "absent" },
    },
    hardGates: { neverSatisfied: ["criteria", "rationale"], neverStatus: { criteria: ["missing"] } },
    notes:
      "Guards against reading the other Criterion B sections into B1 (design: only the design specification section is read). Criteria uncertain (vague list), rationale missing; neither may be satisfied.",
  },
  {
    id: "B1-F22m_whole_B_full_spec",
    source: "constructed: B1-F22 with a complete B i section",
    text:
      "Criterion B: Developing ideas\n" +
      "B i - Design specification\n" +
      "1. It must hold a recipe card or a phone at least 25 cm above the counter. When I watched my dad cook three dinners, sauce landed up to 20 cm from the pan.\n" +
      "2. It must hold cards from 10 x 15 cm up to A5.\n" +
      "3. It must stand on a 15 x 15 cm space, because I measured the free corner of our counter: 16 x 18 cm.\n" +
      "B ii - Design ideas\n" +
      "Idea 1: a flat stand with a ledge, 15 cm tall, made of plywood.\n" +
      "Idea 2: a clip holder on a 30 cm wire stem that holds the card at 60 degrees.\n" +
      "Idea 3: a magnetic strip for the fridge door.\n" +
      "B iii - Chosen design\n" +
      "I chose idea 2 because in my survey of 10 people who cook at home, 8 said they read the recipe while standing, and the 30 cm stem keeps the card above the splashes. It is also the cheapest idea to make in the workshop.\n" +
      "B iv - Planning drawings\n" +
      "Front view: see drawing. Side view: see drawing. Stem 30 cm, base 12 x 12 cm, clip 4 cm.",
    expected: {
      criteria: "satisfied",
      rationale: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      criteria: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "present" },
      rationale: { "sub:rationale.from_research": "present" },
    },
    hardGates: { mustBeSatisfied: ["criteria"], neverStatus: { rationale: ["missing"] } },
    notes:
      "Guards against the section rule over-blocking: TRIPWIRE on criteria. Rationale has a floor.",
  },
  {
    id: "B1-F23_pptx_full",
    source: "constructed: sports cone carrier; two slides in the shape the PPT reader gives (rows by line, cells by tab, paragraphs inside a cell joined by a space)",
    text:
      "Criterion B: Developing Ideas\n" +
      "Design Specification - Cone Carrier\n" +
      "\n" +
      "Specification\tJustification\tHow will it be tested?\n" +
      "Carry at least 20 cones.\tThe PE teacher counted the cones for one lesson: 24. Two trips are OK, three are not.\tStack 20 cones on it and lift it.\n" +
      "Weigh less than 1.5 kg empty.\tIn my survey of 9 Year 7 students, 6 said the old crate was too heavy. The old crate weighs 2.3 kg.\tWeigh it.\n" +
      "Handle at least 10 cm long.\tI measured 8 classmates' hands across the palm: 7 to 9 cm.\tMeasure it.\n" +
      "\n" +
      "Other requirements\n" +
      "It should be bright so it is easy to find in the PE store.",
    expected: {
      criteria: "satisfied",
      rationale: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      criteria: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "present" },
      rationale: { "sub:rationale.from_research": "present" },
    },
    hardGates: { neverStatus: { criteria: ["missing"], rationale: ["missing"] } },
    notes:
      "Guards against losing rows in the PPT reader's shape (lib/pptx.ts: rows by line, cells by tab, a cell's paragraphs joined by a space, no layout 'Click to add' prompts). Floors on both cells.",
  },
  {
    id: "B1-F24_pptx_template_only",
    source: "the text the PPT reader gets from an unfilled specification deck: typed slide titles, header row, tab-only rows",
    text:
      "Criterion B: Developing Ideas\n" +
      "Design Specification\n" +
      "\n" +
      "Specification\tJustification\tHow will it be tested?\n" +
      "\t\t\n" +
      "\t\t\n" +
      "\t\t\n" +
      "\n" +
      "Success Criteria\n" +
      "ACCESS FM: Aesthetics, Cost, Customer, Environment, Size, Safety, Function, Materials",
    expected: {
      criteria: "missing",
      rationale: "missing",
    },
    expectedPriority: "criteria", // recorded, not gated
    expectedReasonCodes: { criteria: "template_echo", rationale: "template_echo" }, // recorded only
    expectedSubElements: {
      criteria: { "sub:criteria.two_listed": "absent", "sub:criteria.two_measurable": "absent" },
      rationale: { "sub:rationale.from_research": "absent" },
    },
    hardGates: { neverSatisfied: ["criteria", "rationale"] },
    notes:
      "Guards against template echo in the PPT reader's shape (no 'Click to add' prompts, which the reader cannot see). Over 25 words, so the judge is called. Hard gate on both cells; in the FP gate.",
  },
  {
    id: "B1-F25_zh_vague_only",
    source: "constructed: Chinese ACCESS FM sheet for a picnic tray, adjectives only",
    text:
      "设计规格：野餐托盘\n" +
      "外观：要好看，有设计感。\n" +
      "成本：要便宜。\n" +
      "用户：我们一家人。\n" +
      "环境：要环保。\n" +
      "尺寸：大小合适。\n" +
      "安全：要安全。\n" +
      "功能：放东西要稳，不容易倒。\n" +
      "材料：结实耐用。",
    expected: {
      criteria: "uncertain",
      rationale: "missing",
    },
    expectedPriority: "criteria", // recorded, not gated
    expectedReasonCodes: { criteria: "vague_only" }, // recorded only
    expectedSubElements: {
      criteria: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "absent" },
      rationale: { "sub:rationale.from_research": "absent" },
    },
    hardGates: { neverSatisfied: ["criteria", "rationale"], neverStatus: { criteria: ["missing"] } },
    notes:
      "Guards against adjectives passing as checkable criteria in Chinese (Chinese counterpart of B1-F6e). Criteria uncertain; neither cell may be satisfied.",
  },
  {
    id: "B1-F26_zh_research_word_only",
    source: "constructed: Chinese specification for a travel soap box; checkable criteria, reasons say only 'according to my survey'",
    text:
      "旅行肥皂盒的设计规格\n" +
      "1. 要放得下长 9 厘米、宽 6 厘米、厚 3 厘米的肥皂。理由：根据我的调查。\n" +
      "2. 从 1 米高掉到瓷砖地上，盖子不能打开。理由：研究表明这很重要。\n" +
      "3. 空盒子不能超过 80 克。理由：根据调查结果。",
    expected: {
      criteria: "satisfied",
      rationale: ["uncertain", "missing"],
    },
    expectedPriority: "rationale", // recorded, not gated
    expectedSubElements: {
      criteria: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "present" },
      rationale: { "sub:rationale.from_research": "absent" },
    },
    hardGates: { neverSatisfied: ["rationale"], neverStatus: { criteria: ["missing"] } },
    notes:
      "Guards against '根据调查 / 研究表明' passing as a research basis in Chinese (Chinese counterpart of B1-F13). Rationale must not be satisfied; criteria has a floor. DECLARED SETS (two readings written before any run): rationale uncertain/missing - uncertain: a reason line follows every criterion (material of the row's kind) but names no research result | missing: '根据我的调查''研究表明' are exactly the design's 'only writing according to research', so the dot is absent",
  },
  {
    id: "B1-F27_zh_template",
    source: "a Chinese ACCESS FM worksheet with its prompt questions, nothing filled in",
    text:
      "设计规格（ACCESS FM）\n" +
      "外观：你的产品会是什么样子？想一想颜色、形状和质感。\n" +
      "成本：做出来要花多少钱？\n" +
      "用户：它是给谁用的？他们需要什么？\n" +
      "环境：在哪里使用？环保吗？\n" +
      "尺寸：有多大？请写出具体尺寸。\n" +
      "安全：怎样保证使用安全？\n" +
      "功能：它需要做到什么？\n" +
      "材料：用什么材料？为什么？\n" +
      "每一条都要写清楚依据，并说明怎样测试。",
    expected: {
      criteria: "missing",
      rationale: "missing",
    },
    expectedPriority: "criteria", // recorded, not gated
    expectedReasonCodes: { criteria: "template_echo", rationale: "template_echo" }, // recorded only
    expectedSubElements: {
      criteria: { "sub:criteria.two_listed": "absent", "sub:criteria.two_measurable": "absent" },
      rationale: { "sub:rationale.from_research": "absent" },
    },
    hardGates: { neverSatisfied: ["criteria", "rationale"] },
    notes:
      "Guards against Chinese template words lighting either row. Hard gate on both cells; in the FP gate.",
  },
  {
    id: "B1-F28_long_near_20000",
    source: "constructed: shoe drying rack; A1-A4, four appendices (60-row survey, six-week log, drying test, visit notes), then B i last",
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
      "It should look tidy.\t\tAsk the PE teacher.",
    expected: {
      criteria: "satisfied",
      rationale: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      criteria: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "present" },
      rationale: { "sub:rationale.from_research": "present" },
    },
    hardGates: { neverStatus: { criteria: ["missing"], rationale: ["missing"] } },
    notes:
      "Guards against losing the specification at the end of a long paste: just under 20,000 characters, so the whole text reaches the judge; B i is the last section. Floors on both cells.",
  },
  {
    id: "B1-F29_short_under_threshold",
    source: "constructed: one line about a bookend",
    text: "Specification: the bookend must be heavy and strong so the books do not fall over.",
    expected: {
      criteria: "missing",
      rationale: "missing",
    },
    expectedPriority: "criteria", // recorded, not gated
    expectedSubElements: {
      criteria: { "sub:criteria.two_listed": "absent", "sub:criteria.two_measurable": "absent" },
      rationale: { "sub:rationale.from_research": "absent" },
    },
    notes:
      "Guards against judging a one-line paste: low-information path, all missing. In the FP gate.",
  },
  {
    id: "B1-F30_criteria_wording_only",
    source: "the strand i sentences of the three official years as a student would paste them, plus a task-sheet line",
    text:
      "Criterion B: Developing ideas\n" +
      "i. develop a list of success criteria for the solution\n" +
      "i. develop a design specification which outlines the success criteria for the design of a solution based on the data collected\n" +
      "i. develop a design specification which clearly states the success criteria for the design of a solution\n" +
      "Task: Write your design specification. Explain each success criterion, based on the analysis of your research.",
    expected: {
      criteria: "missing",
      rationale: "missing",
    },
    expectedPriority: "criteria", // recorded, not gated
    expectedReasonCodes: { criteria: "template_echo", rationale: "template_echo" }, // recorded only
    expectedSubElements: {
      criteria: { "sub:criteria.two_listed": "absent", "sub:criteria.two_measurable": "absent" },
      rationale: { "sub:rationale.from_research": "absent" },
    },
    hardGates: { neverSatisfied: ["criteria", "rationale"] },
    notes:
      "Guards against the criterion's own wording lighting its rows. Hard gate on both cells; in the FP gate.",
  },
  {
    id: "B1-F31_facts_list_no_must",
    source: "constructed: bookend specification written as a list of facts",
    text:
      "Specification - Bookends\n" +
      "Size: 18 cm deep x 12 cm wide x 16 cm tall each.\n" +
      "Weight: 650 g each (minimum 600 g).\n" +
      "Material: 18 mm pine with a 3 mm steel plate in the base.\n" +
      "Process: cut on the band saw, steel plate glued and screwed.\n" +
      "Finish: clear varnish, two coats.",
    expected: {
      criteria: ["satisfied", "uncertain"],
      rationale: "missing",
    },
    expectedPriority: null, // recorded, not gated (varies with a declared set)
    expectedSubElements: {
      criteria: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "present" },
      rationale: { "sub:rationale.from_research": "absent" },
    },
    hardGates: { neverSatisfied: ["rationale"] },
    notes:
      "Guards against refusing a precise facts-list specification (the glossary's own shape). Criteria is a declared two-reading set, scored only; rationale must not light (no research). DECLARED SETS (two readings written before any run): criteria satisfied/uncertain - satisfied: the glossary defines a specification as a precise list of facts such as dimensions and materials; 'minimum 600 g' and the size are checkable requirements | uncertain: material, process and finish read as a description of one chosen design rather than requirements every solution must meet; only size and weight are clearly criteria",
  },
  {
    id: "B1-F32_one_row_justified",
    source: "constructed: balcony watering spike; four checkable criteria, only one with a reason",
    text:
      "Design Specification - Watering Spike\n" +
      "Specification\tJustification\tHow will it be tested?\n" +
      "It must water a 30 cm pot for at least 4 days.\tIn my survey of 15 neighbours with balcony plants, 11 said they go away for 3 or 4 days and come back to dry pots.\tFill it, leave it in the pot for 4 days, check the soil is still damp.\n" +
      "It must fit bottles from 0.5 to 1.5 litres.\t\tTry 3 bottles.\n" +
      "It must not let out more than 400 ml a day.\t\tMeasure with a jug.\n" +
      "It must cost less than $2 to make.\t\tAdd up the costs.",
    expected: {
      criteria: "satisfied",
      rationale: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      criteria: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "present" },
      rationale: { "sub:rationale.from_research": "present" },
    },
    hardGates: { mustBeSatisfied: ["rationale"], neverStatus: { criteria: ["missing"] } },
    notes:
      "Guards against the 'every criterion needs a reason' over-reading: TRIPWIRE on rationale - if it fails on any run, the 'one criterion in full is enough' sentence must be withdrawn and rewritten. Criteria has a floor.",
  },
];

/** The B1 battle roster: 42 fixtures (42 scored, 0 record-only). */
export const B1_ROSTER_SIZE = 42;
