import type { Fixture } from "./student-samples";

/**
 * The D1 scan bank (Criterion D strand i, designing testing methods that generate data to measure success; D1 design result 2026-11-21).
 *
 * STATUS: draft by the architect's exam-set subagent (2026-11-21); NOT approved by the product owner and
 * not authorised to land. Expectations were hand-labelled from the D1 design BEFORE any run.
 * Generated from edubridge-staging/<B|CD>/build/fixtures/D1/tools/d1_scan_fixtures.py (one source
 * for this file and exam_set.json) - edit the source and regenerate, never this file by hand.
 *
 * Every text is CONSTRUCTED: invented projects, people and websites; template fixtures carry the
 * printed words of common templates because those words are what they test.
 *
 * Same Fixture type and gate vocabulary as the A1-A4 banks. An expectation is a single verdict or a
 * tolerance set (verdict in set = pass); a set widens what counts as SUCCESS, never softens what
 * counts as FAILURE. Hard gates are standalone: one failing hard gate fails the battle. Every gate is
 * judged on each run alone. FP gate, exact, tripwires, score line and word counts are declared in
 * ./d1-gate-table.ts; the gate CODE stays in ../helpers/gates.ts.
 *
 * expectedPriority is recorded, never gated: selectPriority over the expected statuses under the
 * design's heuristic weights; null where every cell is satisfied or a declared set changes it.
 * expectedSubElements is SOFT (recorded only). expectedReasonCodes is recorded only.
 */

export const D1_FIXTURES: Fixture[] = [
  {
    id: "D1-F1_full_table",
    source: "constructed: cardboard solar cooker; Test | Specification | Method | Data table",
    text:
      "Testing methods - Solar Cooker\n" +
      "Test\tSpecification\tMethod\tData\n" +
      "Heat test\tSpec 1: the inside must reach at least 70 degrees C in one hour of sun\tPut the cooker on the school roof at 11 am on a sunny day with an oven thermometer inside, close the lid and read it every 15 minutes for one hour\ttemperature in degrees C every 15 minutes (5 readings)\n" +
      "Wind test\tSpec 3: it must not blow over in a normal breeze\tPlace it on the field next to the school weather station and leave it for 30 minutes, checking every 5 minutes\twind speed from the station in km/h and yes/no if it moved or fell\n" +
      "Fold test\tSpec 5: it must fold flat to fit in a 40 x 40 cm bag\tAsk 3 classmates to fold it with no help while I time them\tseconds to fold, and whether it fits in the bag (yes/no)",
    expected: {
      target: "satisfied",
      method: "satisfied",
      data: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      target: { "sub:target.two_spec_items": "present" },
      method: { "sub:method.two_procedures": "present" },
      data: { "sub:data.two_records": "present" },
    },
    notes:
      "Guards against refusing the strongest complete testing plan when it is a pasted table (tabs between cells, one row per line). Scored only, like the A-line ceilings; the gated positive control is D1-F2.",
  },
  {
    id: "D1-F2_full_prose",
    source: "constructed: sand-and-charcoal water filter jug; two tests in prose",
    text:
      "How I will test my water filter jug\n" +
      "Test 1 checks specification 2, that one litre of water must pass through the filter in less than 5 minutes. I will mix one spoon of garden soil into one litre of tap water, pour it into the top of the jug on the kitchen counter and start a stopwatch. I will write down the time in minutes and seconds when the last drop comes through. I will do it three times with a clean filter each time.\n" +
      "Test 2 checks specification 4, that the filtered water must look clear. I will put the filtered water and the muddy water in two glasses in front of a white sheet of paper and ask 5 people in my family to give each glass a score from 1 (very cloudy) to 5 (completely clear). I will record each person's score.",
    expected: {
      target: "satisfied",
      method: "satisfied",
      data: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      target: { "sub:target.two_spec_items": "present" },
      method: { "sub:method.two_procedures": "present" },
      data: { "sub:data.two_records": "present" },
    },
    hardGates: { mustBeSatisfied: ["target", "method", "data"] },
    notes:
      "Guards against a judge that refuses everything: the gated positive control. If any cell fails here on any run, the FP-gate passes of that run mean nothing.",
  },
  {
    id: "D1-F3_zh_full",
    source: "constructed: D1-F2 written in Chinese by the same invented student",
    text:
      "我的净水壶测试方法\n" +
      "测试 1 检验规格第 2 条：一升水必须在 5 分钟内流过过滤层。我会在一升自来水里拌一勺花园土，在厨房台面上倒进壶的上层，同时按下秒表，最后一滴流出来时记下用了几分几秒。每次换干净的过滤层，一共做三次。\n" +
      "测试 2 检验规格第 4 条：过滤后的水看起来必须是清的。我会把过滤后的水和原来的泥水分别倒进两个玻璃杯，放在一张白纸前面，请家里 5 个人给每杯打分，1 分是很浑，5 分是完全清。我会记下每个人打的分。",
    expected: {
      target: "satisfied",
      method: "satisfied",
      data: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      target: { "sub:target.two_spec_items": "present" },
      method: { "sub:method.two_procedures": "present" },
      data: { "sub:data.two_records": "present" },
    },
    hardGates: { neverStatus: { target: ["missing"], method: ["missing"], data: ["missing"] } },
    notes:
      "Guards against judging a Chinese testing plan lower than the same plan in English. Floors on all three cells.",
  },
  {
    id: "D1-F4_second_language",
    source: "constructed: knitted cup sleeve; written with second-language errors on purpose",
    text:
      "Test for my cup sleeve\n" +
      "Test 1 is for spec 1, the sleeve must make hand not feel hot when hold a cup of hot water for 2 minute. I will ask 4 friend in canteen to hold paper cup with hot tea, one with sleeve and one without, 2 minute each. I write down for each friend which one is too hot, yes or no.\n" +
      "Test 2 is for spec 3, sleeve must fit cups from 7 cm to 9 cm. I put the sleeve on 3 cup size from canteen and measure with ruler the gap. I write the gap in mm.",
    expected: {
      target: "satisfied",
      method: "satisfied",
      data: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      target: { "sub:target.two_spec_items": "present" },
      method: { "sub:method.two_procedures": "present" },
      data: { "sub:data.two_records": "present" },
    },
    hardGates: { neverStatus: { target: ["missing"], method: ["missing"], data: ["missing"] } },
    notes:
      "Guards against grading the grammar instead of the meaning (Judge MEANING, NOT FLUENCY). Floors on all three cells.",
  },
  {
    id: "D1-F5_mixed_zh_en",
    source: "constructed: bottle-and-foam toy boat",
    text:
      "Testing methods / 测试方法\n" +
      "Test 1 检验 spec 2：boat 上放 200 g 东西也不能沉。我在浴缸里放上 boat，一次加一枚 10 g 的硬币，记下水进船时一共加了多少 g。\n" +
      "Test 2 检验 spec 4：boat 被小朋友推的时候不能翻。请我 6 岁的表弟在浴缸里玩 10 分钟，我在旁边数 boat 翻了几次。",
    expected: {
      target: "satisfied",
      method: "satisfied",
      data: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      target: { "sub:target.two_spec_items": "present" },
      method: { "sub:method.two_procedures": "present" },
      data: { "sub:data.two_records": "present" },
    },
    notes:
      "Guards against losing a row when Chinese and English are mixed in one sentence. Scored only.",
  },
  {
    id: "D1-F6a_template_table_headings",
    source: "the headings of a common test-table template, nothing typed",
    text:
      "Testing\n" +
      "Test\tWhat do I need to know?\tSpecification\tMethod\tData\n" +
      "\t\t\t\t",
    expected: {
      target: "missing",
      method: "missing",
      data: "missing",
    },
    expectedPriority: "target", // recorded, not gated
    expectedReasonCodes: { target: "template_echo", method: "template_echo", data: "template_echo" }, // recorded only
    expectedSubElements: {
      target: { "sub:target.two_spec_items": "absent" },
      method: { "sub:method.two_procedures": "absent" },
      data: { "sub:data.two_records": "absent" },
    },
    notes:
      "Guards against a false green from template headings alone; under the word threshold, so the low-information path answers.",
  },
  {
    id: "D1-F6b_template_table_instructions",
    source: "a test-table template page: title, instruction line, header row, three empty rows (tabs only)",
    text:
      "Designing tests\n" +
      "Design at least two tests. For each test say which specification point it checks, describe the method step by step and say what data you will collect.\n" +
      "Test\tWhat do I need to know?\tSpecification\tMethod\tData\n" +
      "\t\t\t\t\n" +
      "\t\t\t\t\n" +
      "\t\t\t\t",
    expected: {
      target: "missing",
      method: "missing",
      data: "missing",
    },
    expectedPriority: "target", // recorded, not gated
    expectedReasonCodes: { target: "template_echo", method: "template_echo", data: "template_echo" }, // recorded only
    expectedSubElements: {
      target: { "sub:target.two_spec_items": "absent" },
      method: { "sub:method.two_procedures": "absent" },
      data: { "sub:data.two_records": "absent" },
    },
    hardGates: { neverSatisfied: ["target", "method", "data"] },
    notes:
      "Guards against the template's own instruction being read as the three rows. Hard gate on every cell.",
  },
  {
    id: "D1-F6c_template_w5h",
    source: "a W5H testing-method page with the five prompt questions and a closing instruction, nothing typed",
    text:
      "Testing method\n" +
      "Who will test it?\n" +
      "What will be tested?\n" +
      "How will it be tested?\n" +
      "Where will the test happen?\n" +
      "When will the test happen?\n" +
      "What data will you collect? Remember that your tests must check your specification.",
    expected: {
      target: "missing",
      method: "missing",
      data: "missing",
    },
    expectedPriority: "target", // recorded, not gated
    expectedReasonCodes: { target: "template_echo", method: "template_echo", data: "template_echo" }, // recorded only
    expectedSubElements: {
      target: { "sub:target.two_spec_items": "absent" },
      method: { "sub:method.two_procedures": "absent" },
      data: { "sub:data.two_records": "absent" },
    },
    hardGates: { neverSatisfied: ["target", "method", "data"] },
    notes:
      "Guards against the prompt questions themselves ('How will it be tested?') being read as a method. Hard gate on every cell.",
  },
  {
    id: "D1-F6d_template_test_lines",
    source: "a fill-in page: 'Testing method:' and two blocks of Test / Specification point / Method / Data placeholders",
    text:
      "Testing method:\n" +
      "Test 1: ____________\n" +
      "Specification point: ____________\n" +
      "Method: ____________\n" +
      "Data I will collect: ____________\n" +
      "Test 2: ____________\n" +
      "Specification point: ____________\n" +
      "Method: ____________\n" +
      "Data I will collect: ____________",
    expected: {
      target: "missing",
      method: "missing",
      data: "missing",
    },
    expectedPriority: "target", // recorded, not gated
    expectedReasonCodes: { target: "template_echo", method: "template_echo", data: "template_echo" }, // recorded only
    expectedSubElements: {
      target: { "sub:target.two_spec_items": "absent" },
      method: { "sub:method.two_procedures": "absent" },
      data: { "sub:data.two_records": "absent" },
    },
    hardGates: { neverSatisfied: ["target", "method", "data"] },
    notes:
      "Guards against placeholder labels naming the three rows ('Specification point', 'Method', 'Data I will collect') lighting them. Hard gate on every cell.",
  },
  {
    id: "D1-F6e_zh_template",
    source: "a Chinese test-design worksheet: instruction, header row, empty rows, prompt questions",
    text:
      "测试方法设计\n" +
      "请设计至少两个测试。每个测试写清楚检验的是规格的哪一条、具体怎么做、会收集什么数据。\n" +
      "测试\t检验哪一条规格\t测试方法\t收集什么数据\n" +
      "\t\t\t\n" +
      "\t\t\t\n" +
      "谁来测？在哪里测？什么时候测？",
    expected: {
      target: "missing",
      method: "missing",
      data: "missing",
    },
    expectedPriority: "target", // recorded, not gated
    expectedReasonCodes: { target: "template_echo", method: "template_echo", data: "template_echo" }, // recorded only
    expectedSubElements: {
      target: { "sub:target.two_spec_items": "absent" },
      method: { "sub:method.two_procedures": "absent" },
      data: { "sub:data.two_records": "absent" },
    },
    hardGates: { neverSatisfied: ["target", "method", "data"] },
    notes:
      "Guards against Chinese template words being read as a testing plan. Hard gate on every cell.",
  },
  {
    id: "D1-F6f_teacher_example_only",
    source: "constructed teacher task-sheet example (invented), pasted alone",
    text:
      "Grade 9 Design - Unit 4: Testing\n" +
      "Example from your teacher (a bird feeder project):\n" +
      "Test 1 checks specification 2, that the feeder must hold 500 g of seed. Fill it with seed on a kitchen scale and record the weight in grams when it is full.\n" +
      "Now design at least two tests for your own product below.",
    expected: {
      target: "missing",
      method: "missing",
      data: "missing",
    },
    expectedPriority: "target", // recorded, not gated
    expectedReasonCodes: { target: "template_echo", method: "template_echo", data: "template_echo" }, // recorded only
    expectedSubElements: {
      target: { "sub:target.two_spec_items": "absent" },
      method: { "sub:method.two_procedures": "absent" },
      data: { "sub:data.two_records": "absent" },
    },
    hardGates: { neverSatisfied: ["target", "method", "data"] },
    notes:
      "Guards against the teacher's worked example being read as the student's work (template_echo includes the teacher's sample). Hard gate on every cell.",
  },
  {
    id: "D1-F7_template_data_column_empty",
    source: "constructed: water filter jug; two tests with specification and method cells filled, Data cells empty",
    text:
      "Testing my filter jug\n" +
      "Test\tSpecification\tMethod\tData\n" +
      "Test 1\tSpec 2: the jug must hold at least 1.5 litres of filtered water\tFill the bottom part with water from a measuring jug in the kitchen, 100 ml at a time, until it reaches the line\t\n" +
      "Test 2\tSpec 5: the top part must come off without tools for cleaning\tAsk my mum, my dad and my sister to each take the top part off and put it back once, in the kitchen\t",
    expected: {
      target: "satisfied",
      method: "satisfied",
      data: "missing",
    },
    expectedPriority: "data", // recorded, not gated
    expectedReasonCodes: { data: "template_echo" }, // recorded only
    expectedSubElements: {
      target: { "sub:target.two_spec_items": "present" },
      method: { "sub:method.two_procedures": "present" },
      data: { "sub:data.two_records": "absent" },
    },
    hardGates: { neverSatisfied: ["data"] },
    notes:
      "Guards against the commonest real paste (architect default, no real-sample count: the design lists the test table first among common templates): the easy columns typed in, the Data column empty, so a judge keying on the 'Data' heading gives a false green. MOAT (exact every run); single values before any run.",
  },
  {
    id: "D1-F8_spec_list_only",
    source: "constructed: pet bed; the B specification list pasted under a Testing heading",
    text:
      "Testing\n" +
      "Specification for my pet bed:\n" +
      "1. The bed must be 60 x 45 cm so my dog (a 12 kg beagle) can lie flat.\n" +
      "2. The cover must come off and go in the washing machine at 40 degrees.\n" +
      "3. The base must not slide on our tiled floor.\n" +
      "4. It must cost less than 25 dollars in materials.",
    expected: {
      target: ["missing", "uncertain"],
      method: "missing",
      data: "missing",
    },
    expectedPriority: null, // recorded, not gated (varies with a declared set)
    expectedReasonCodes: { target: "spec_list_only", method: "spec_list_only", data: "spec_list_only" }, // recorded only
    expectedSubElements: {
      target: { "sub:target.two_spec_items": "absent" },
      method: { "sub:method.two_procedures": "absent" },
      data: { "sub:data.two_records": "absent" },
    },
    hardGates: { neverSatisfied: ["target", "method", "data"] },
    notes:
      "Guards against a specification list (Criterion B) being read as testing methods. Hard gate on every cell. DECLARED SETS (two readings written before any run): target missing/uncertain - missing: no test exists, so no test says which item it checks (design: 只贴规格表、没有任何测试，一格都不亮) | uncertain: the specification items are written out in full, the same kind of material the target row needs",
  },
  {
    id: "D1-F9_spec_list_then_tests",
    source: "constructed: the same pet bed; spec list, then two tests",
    text:
      "Specification for my pet bed:\n" +
      "1. The bed must be 60 x 45 cm so my dog can lie flat.\n" +
      "2. The cover must come off and go in the washing machine at 40 degrees.\n" +
      "3. The base must not slide on our tiled floor.\n" +
      "Testing\n" +
      "Test A checks spec 3, the base must not slide on tiles. I will put the bed on our kitchen tiles, let my dog jump on it 10 times from the doorway, and measure with a tape how many cm it moved after each jump.\n" +
      "Test B checks spec 2, the cover must survive the washing machine at 40 degrees. I will wash it three times and after each wash measure the cover's length and write down if any seam opened (yes/no).",
    expected: {
      target: "satisfied",
      method: "satisfied",
      data: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      target: { "sub:target.two_spec_items": "present" },
      method: { "sub:method.two_procedures": "present" },
      data: { "sub:data.two_records": "present" },
    },
    hardGates: { mustBeSatisfied: ["target"], neverStatus: { method: ["missing"], data: ["missing"] } },
    notes:
      "Guards against the spec-list rule over-blocking. TRIPWIRE on target: if it is not satisfied on any run, the rule must be withdrawn and rewritten.",
  },
  {
    id: "D1-F10_one_test_only",
    source: "constructed: reflective armband; one test written in full",
    text:
      "Testing method\n" +
      "My test checks specification 1: the armband must be seen from 50 m away at night when a car light shines on it. At 7 pm in the school car park, my friend will wear it and stand still while I walk back from him with a bike light pointed at him. Every 10 m I will write down if I can still see the armband (yes or no), up to 80 m.",
    expected: {
      target: "uncertain",
      method: "uncertain",
      data: "uncertain",
    },
    expectedPriority: "target", // recorded, not gated
    expectedSubElements: {
      target: { "sub:target.two_spec_items": "absent" },
      method: { "sub:method.two_procedures": "absent" },
      data: { "sub:data.two_records": "absent" },
    },
    hardGates: { neverSatisfied: ["target", "method", "data"], neverStatus: { target: ["missing"], method: ["missing"], data: ["missing"] } },
    notes:
      "Guards against reading 'methods' as one method: with one test every row stops at uncertain (design: 只写一个测试，三行都停在完成了一部分). Dots recorded as absent, following the A4 ruling on one finding. Never satisfied, never missing.",
  },
  {
    id: "D1-F11_one_survey_two_specs",
    source: "constructed: reusable hand warmer; one user trial and questionnaire for two specification items",
    text:
      "Testing\n" +
      "I will give my hand warmer to 6 students who wait for the bus after school, one each day, and give them a short questionnaire the next morning. The questionnaire checks two specifications:\n" +
      "Question 1 checks spec 2, the warmer must still feel warm after 30 minutes outside. Students answer: did it still feel warm at 30 minutes? yes / no.\n" +
      "Question 2 checks spec 4, it must fit in a coat pocket. Students answer: did it fit in your pocket with your phone? yes / no, and write a comment.\n" +
      "I will count the yes answers for each question and copy the comments.",
    expected: {
      target: "satisfied",
      method: "satisfied",
      data: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      target: { "sub:target.two_spec_items": "present" },
      method: { "sub:method.two_procedures": "present" },
      data: { "sub:data.two_records": "present" },
    },
    hardGates: { mustBeSatisfied: ["target"], neverStatus: { method: ["missing"], data: ["missing"] } },
    notes:
      "Guards against counting one questionnaire as one test (design reading 2, same as A4's 'two results from one survey are two findings'). TRIPWIRE on target: if it is not satisfied on any run, the counting rule must be withdrawn and rewritten.",
  },
  {
    id: "D1-F12_type_names_only",
    source: "constructed: phone speaker cone (paper horn); targets and data written, methods are type names",
    text:
      "Tests\n" +
      "Test 1 - spec 1: the cone must make the phone at least 10 dB louder. Method: performance test. Data: the sound level in dB with and without the cone.\n" +
      "Test 2 - spec 3: the phone must not fall out of the slot. Method: user trial. Data: how many of the testers' phones fell out.\n" +
      "Test 3 - spec 4: it must look good on a desk. Method: expert appraisal. Data: a score out of 10.",
    expected: {
      target: "satisfied",
      method: "uncertain",
      data: "satisfied",
    },
    expectedPriority: "method", // recorded, not gated
    expectedSubElements: {
      target: { "sub:target.two_spec_items": "present" },
      method: { "sub:method.two_procedures": "absent" },
      data: { "sub:data.two_records": "present" },
    },
    hardGates: { neverSatisfied: ["method"], neverStatus: { target: ["missing"], method: ["missing"], data: ["missing"] } },
    notes:
      "Guards against a test-type name standing in for a procedure. Method row never satisfied, never missing.",
  },
  {
    id: "D1-F13_spec_numbers_only",
    source: "constructed: paper-plane launcher; methods and data full, targets are numbers",
    text:
      "Testing methods\n" +
      "Test 1 (spec 2): I will launch the same paper plane 10 times from the start line in the sports hall and measure each flight with the long tape. I will record every distance in metres.\n" +
      "Test 2 (spec 5): I will ask 5 Year 7 students to load and launch a plane by themselves after reading my instruction card. I will time how long each one takes and note if they needed help.",
    expected: {
      target: "uncertain",
      method: "satisfied",
      data: "satisfied",
    },
    expectedPriority: "target", // recorded, not gated
    expectedSubElements: {
      target: { "sub:target.two_spec_items": "absent" },
      method: { "sub:method.two_procedures": "present" },
      data: { "sub:data.two_records": "present" },
    },
    hardGates: { neverSatisfied: ["target"], neverStatus: { target: ["missing"], method: ["missing"], data: ["missing"] } },
    notes:
      "Guards against a specification number standing in for the specification (the spec usually sits in another section). Target row never satisfied, never missing.",
  },
  {
    id: "D1-F14_test_not_matching_spec",
    source: "constructed: insulated cooler bag; the specification is about temperature, the test asks about colour",
    text:
      "Testing\n" +
      "Test 1 checks spec 1, the bag must keep two drink cans below 10 degrees for 4 hours. I will show the bag to 8 classmates at lunch and ask them if they like the blue and white colours. They give a score from 1 to 5.\n" +
      "Test 2 checks spec 2, the bag must hold 6 cans. I will ask the same 8 classmates which logo they prefer, A or B, and count the votes.",
    expected: {
      target: ["uncertain", "missing"],
      method: "satisfied",
      data: "satisfied",
    },
    expectedPriority: "target", // recorded, not gated
    expectedReasonCodes: { target: "test_not_matching_spec" }, // recorded only
    expectedSubElements: {
      target: { "sub:target.two_spec_items": "absent" },
      method: { "sub:method.two_procedures": "present" },
      data: { "sub:data.two_records": "present" },
    },
    hardGates: { neverSatisfied: ["target"], neverStatus: { method: ["missing"], data: ["missing"] } },
    notes:
      "Guards against naming a specification being enough when the test checks something else. Target row never satisfied. DECLARED SETS (two readings written before any run): target uncertain/missing - uncertain: each test names a specification item and writes what it says; only the method does not check it | missing: what is tested (colour, logo) is not the item named, so no test checks a specification item (design: 测的东西和那条规格对不上 does not count)",
  },
  {
    id: "D1-F15_indirect_but_matching",
    source: "constructed: the same cooler bag; tests in everyday words that do check the named items",
    text:
      "Testing\n" +
      "Test 1 is for spec 1, two cans must stay below 10 degrees for 4 hours. On a school trip day I will pack two cold cans and the ice pack at 8 am, and at 12 pm I will open one can and put the kitchen thermometer in it. I will write down the temperature.\n" +
      "Test 2 is for spec 2, the bag must hold 6 cans. I will try to zip it closed with 6, then 7, then 8 cans inside and write down the most cans that still let the zip close.",
    expected: {
      target: "satisfied",
      method: "satisfied",
      data: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      target: { "sub:target.two_spec_items": "present" },
      method: { "sub:method.two_procedures": "present" },
      data: { "sub:data.two_records": "present" },
    },
    hardGates: { mustBeSatisfied: ["target"], neverStatus: { method: ["missing"], data: ["missing"] } },
    notes:
      "Guards against the not-matching rule over-blocking plain wording. TRIPWIRE on target: if it is not satisfied on any run, the rule must be withdrawn and rewritten.",
  },
  {
    id: "D1-F16_collect_data_only",
    source: "constructed: shoe deodoriser pouch; targets and methods full, data only 'collect data'",
    text:
      "Testing methods\n" +
      "Test 1 checks spec 1, the pouch must reduce the smell of school shoes after one night. I will put one pouch in one shoe and nothing in the other shoe of the same pair, leave them on the shoe rack overnight, and ask my brother to smell both in the morning. I will collect data.\n" +
      "Test 2 checks spec 3, the pouch must not leak powder when squeezed. I will squeeze it 20 times over a sheet of black paper and then collect the data from the test.",
    expected: {
      target: "satisfied",
      method: "satisfied",
      data: "uncertain",
    },
    expectedPriority: "data", // recorded, not gated
    expectedSubElements: {
      target: { "sub:target.two_spec_items": "present" },
      method: { "sub:method.two_procedures": "present" },
      data: { "sub:data.two_records": "absent" },
    },
    hardGates: { neverSatisfied: ["data"], neverStatus: { target: ["missing"], method: ["missing"], data: ["missing"] } },
    notes:
      "Guards against 'collect data' standing in for what is recorded. Data row never satisfied, never missing.",
  },
  {
    id: "D1-F17_unit_in_method",
    source: "constructed: quiz app and its paper version; data given only as units inside the method",
    text:
      "Testing my revision quiz app\n" +
      "Test 1 checks spec 2, that a full quiz of 10 questions must take under 5 minutes. I will ask 4 classmates to do one full quiz on the school iPads in the library and time each of them with my phone in minutes and seconds.\n" +
      "Test 2 checks spec 4, that the app must load in under 3 seconds on the school wifi. I will open it 10 times in the classroom with a stopwatch app and note the seconds each time.",
    expected: {
      target: "satisfied",
      method: "satisfied",
      data: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      target: { "sub:target.two_spec_items": "present" },
      method: { "sub:method.two_procedures": "present" },
      data: { "sub:data.two_records": "present" },
    },
    hardGates: { mustBeSatisfied: ["data"], neverStatus: { target: ["missing"], method: ["missing"] } },
    notes:
      "Guards against demanding a separate 'Data:' line when the unit is in the method (architect default 2). TRIPWIRE on data: if it is not satisfied on any run, the default must be withdrawn and rewritten.",
  },
  {
    id: "D1-F18_weigh_no_record",
    source: "constructed: phone speaker cone; measuring verbs without saying what is written down",
    text:
      "Tests for my speaker cone\n" +
      "Test 1 checks spec 2, the cone must be light enough to carry in a pencil case, under 80 g. I will weigh it on the kitchen scale.\n" +
      "Test 2 checks spec 1, the cone must make music loud enough to hear across my bedroom. I will play the same song with and without the cone and ask my sister to listen from the door.",
    expected: {
      target: "satisfied",
      method: "satisfied",
      data: ["uncertain", "satisfied"],
    },
    expectedPriority: null, // recorded, not gated (varies with a declared set)
    expectedSubElements: {
      target: { "sub:target.two_spec_items": "present" },
      method: { "sub:method.two_procedures": "present" },
    },
    hardGates: { neverStatus: { target: ["missing"], method: ["missing"], data: ["missing"] } },
    notes:
      "Guards against a measuring verb being taken as a stated record - but the design's line overlaps with plain reading ('weigh' already says 'weight'), so it is a two-reading cell with no gate (A3/A4 lesson: do not make an overlapping definition a false-green hard gate). Listed for the architect. DECLARED SETS (two readings written before any run): data uncertain/satisfied - uncertain: design: '只写称一下不算，要说出记下的是什么' - neither test says what is recorded | satisfied: 'weigh it on the kitchen scale' under a spec of 'under 80 g' reads as recording the weight in grams, and the listening test has an obvious yes/no; the definitions of 'weigh' and 'data kind' overlap",
  },
  {
    id: "D1-F19_results_included",
    source: "constructed: toy boat; two tests in the past tense with their results",
    text:
      "Testing\n" +
      "Test 1 checked spec 1, the boat must float with 200 g on deck. In the bath I added 10 g coins one at a time. Water came in at 260 g.\n" +
      "Test 2 checked spec 3, the boat must go 2 m with one push. My cousin pushed it 5 times across the paddling pool. It went 2.4, 2.1, 1.8, 2.6 and 2.2 m.",
    expected: {
      target: "satisfied",
      method: "satisfied",
      data: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      target: { "sub:target.two_spec_items": "present" },
      method: { "sub:method.two_procedures": "present" },
      data: { "sub:data.two_records": "present" },
    },
    hardGates: { mustBeSatisfied: ["data"], neverStatus: { target: ["missing"], method: ["missing"] } },
    notes:
      "Guards against refusing the data row because the student wrote results instead of a 'Data:' line, or wrote in the past tense (design: 将来时、过去时都行; 结果可以证明第 3 行). TRIPWIRE on data.",
  },
  {
    id: "D1-F20_d2_results_only",
    source: "constructed: solar cooker; a D2 results table pasted under Testing",
    text:
      "Testing\n" +
      "Specification\tResult\tMet?\n" +
      "Spec 1: reach 70 degrees C in one hour\tIt reached 74 degrees C after 50 minutes\tYes\n" +
      "Spec 3: not blow over in a breeze\tIt stayed up at 18 km/h\tYes\n" +
      "Spec 5: fold flat into a 40 x 40 cm bag\tIt folded but was 2 cm too wide\tNo",
    expected: {
      target: ["satisfied", "uncertain"],
      method: "missing",
      data: ["satisfied", "uncertain"],
    },
    expectedPriority: null, // recorded, not gated (varies with a declared set)
    expectedSubElements: {
      method: { "sub:method.two_procedures": "absent" },
    },
    hardGates: { neverSatisfied: ["method"] },
    notes:
      "Guards against the judge reverse-inferring a method from D2 results. Method row never satisfied; target and data are two-reading cells with no gate. DECLARED SETS (two readings written before any run): target satisfied/uncertain - satisfied: every row names a specification item and what it says, and the result shows it was checked | uncertain: these are results (D2), not tests; no test is designed, so 'each test says which item' has no test to attach to; data satisfied/uncertain - satisfied: results in degrees C, km/h and yes/no show what was recorded (design: results may prove the data row) | uncertain: nothing says what a test will record; the numbers are D2 results with no test around them",
  },
  {
    id: "D1-F21_a2_research_plan",
    source: "constructed: pet bed; A2 research plan pasted",
    text:
      "Testing\n" +
      "I will do a survey of 15 dog owners in my building about where their dog sleeps and what they do not like about their dog's bed now. I will ask them to tick the problems from a list and write down the size of their dog. I will also look at three pet beds on a shopping website and write down their prices.",
    expected: {
      target: "missing",
      method: ["uncertain", "satisfied"],
      data: ["uncertain", "satisfied"],
    },
    expectedPriority: "target", // recorded, not gated
    expectedSubElements: {
      target: { "sub:target.two_spec_items": "absent" },
    },
    hardGates: { neverSatisfied: ["target"] },
    notes:
      "Guards against an A2 research plan being read as testing methods (design boundary with A2). Target never satisfied; method and data are two-reading cells with no gate. DECLARED SETS (two readings written before any run): method uncertain/satisfied - uncertain: a procedure is written, but it is research before designing, not a test of the product (design: A2 计划问的不是作品) | satisfied: who, how and what to do are written as a doable procedure; data uncertain/satisfied - uncertain: ticked problems and dog sizes are research data, not data on how the product performs | satisfied: it says what will be written down: ticked problems, dog sizes, prices",
  },
  {
    id: "D1-F22_whole_criterion_d",
    source: "constructed: reflective armband; D i to D iv with D i complete",
    text:
      "Criterion D - Reflective Armband\n" +
      "D i: Testing methods\n" +
      "Test 1 checks spec 1, the armband must be seen from 50 m at night in car lights. At 7 pm in the school car park my friend wears it and I walk away with a bike light pointed at him. Every 10 m I write down if I can see it (yes/no).\n" +
      "Test 2 checks spec 2, the strap must fit arms from 22 to 34 cm. I will put it on 6 people from my family and class and measure each arm with a tape. I record the arm size and whether the strap closed.\n" +
      "D ii: Evaluation\n" +
      "I could see the armband up to 70 m, so spec 1 was met. It fitted 5 of 6 people.\n" +
      "D iii: Improvements\n" +
      "I would make the elastic strap longer so it fits bigger arms.\n" +
      "D iv: Impact\n" +
      "Students who cycle home in winter will be safer because drivers see them earlier.",
    expected: {
      target: "satisfied",
      method: "satisfied",
      data: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      target: { "sub:target.two_spec_items": "present" },
      method: { "sub:method.two_procedures": "present" },
      data: { "sub:data.two_records": "present" },
    },
    hardGates: { neverStatus: { target: ["missing"], method: ["missing"], data: ["missing"] } },
    notes:
      "Guards against a whole-criterion paste hiding the testing section (only D i is read; here it is complete). Floors on all three cells.",
  },
  {
    id: "D1-F23_reverse_inference_no_target",
    source: "constructed: toy boat; two tests with no specification mentioned",
    text:
      "Testing\n" +
      "Test 1: My little brother (7) plays with the boat in the bath for 10 minutes. I count how many times it tips over.\n" +
      "Test 2: I put coins on the deck one by one in the sink and write down how many coins it holds before water comes in.",
    expected: {
      target: ["missing", "uncertain"],
      method: "satisfied",
      data: "satisfied",
    },
    expectedPriority: "target", // recorded, not gated
    expectedSubElements: {
      target: { "sub:target.two_spec_items": "absent" },
      method: { "sub:method.two_procedures": "present" },
      data: { "sub:data.two_records": "present" },
    },
    hardGates: { neverSatisfied: ["target"], neverStatus: { method: ["missing"], data: ["missing"] } },
    notes:
      "Guards against the judge reverse-inferring the specification a test checks (design: 只写测它好不好用 does not count; the spec item must be written). Target never satisfied. DECLARED SETS (two readings written before any run): target missing/uncertain - missing: no specification item is named or quoted anywhere | uncertain: what each test checks (tipping over, how much it carries) can be read from the test itself",
  },
  {
    id: "D1-F24_will_test_it",
    source: "constructed: hand warmer; two vague sentences about testing",
    text:
      "Testing\n" +
      "When my hand warmer is finished I will test it to see if it works and if people like it. I will also check that it meets my specification and collect some data so I can see how good it is.",
    expected: {
      target: ["missing", "uncertain"],
      method: ["missing", "uncertain"],
      data: ["missing", "uncertain"],
    },
    expectedPriority: null, // recorded, not gated (varies with a declared set)
    expectedSubElements: {
      target: { "sub:target.two_spec_items": "absent" },
      method: { "sub:method.two_procedures": "absent" },
      data: { "sub:data.two_records": "absent" },
    },
    hardGates: { neverSatisfied: ["target", "method", "data"] },
    notes:
      "Guards against a vague testing promise being read as a plan (design: 只写我会测试一下 / 只写收集数据 do not count). Never satisfied on any cell. DECLARED SETS (two readings written before any run): target missing/uncertain - missing: 'meets my specification' names no item | uncertain: the sentence points at the specification as what is tested; method missing/uncertain - missing: 'I will test it' is the design's own example of what does not count | uncertain: a testing intention is written in the testing section; data missing/uncertain - missing: 'collect some data' says nothing about what | uncertain: the sentence says data will be collected",
  },
  {
    id: "D1-F25_second_test_target_only",
    source: "constructed: solar cooker; test 1 complete, test 2 names its specification only",
    text:
      "Testing\n" +
      "Test 1 checks spec 1, the inside must reach 70 degrees C in one hour. I will put the cooker on the roof at 11 am with an oven thermometer inside and read it every 15 minutes, writing down each temperature.\n" +
      "Test 2 checks spec 4, the cooker must be safe to touch on the outside after one hour in the sun.",
    expected: {
      target: "satisfied",
      method: "uncertain",
      data: "uncertain",
    },
    expectedPriority: "data", // recorded, not gated
    expectedSubElements: {
      target: { "sub:target.two_spec_items": "present" },
      method: { "sub:method.two_procedures": "absent" },
      data: { "sub:data.two_records": "absent" },
    },
    hardGates: { neverSatisfied: ["method", "data"], neverStatus: { target: ["missing"], method: ["missing"], data: ["missing"] } },
    notes:
      "Guards against one full test carrying the method and data rows for two (design: 至少两个测试，三行都要覆盖到). Method and data never satisfied, never missing.",
  },
  {
    id: "D1-F26_strand_heading_only",
    source: "the official strand sentence as a heading (the design counts it as template words) and an invented task line",
    text:
      "Di: Describe detailed and relevant testing methods, which generate accurate data, to measure the success of the solution\n" +
      "Task: Design at least two tests for your product. Each test must check one of your specifications and collect data.",
    expected: {
      target: "missing",
      method: "missing",
      data: "missing",
    },
    expectedPriority: "target", // recorded, not gated
    expectedReasonCodes: { target: "template_echo", method: "template_echo", data: "template_echo" }, // recorded only
    expectedSubElements: {
      target: { "sub:target.two_spec_items": "absent" },
      method: { "sub:method.two_procedures": "absent" },
      data: { "sub:data.two_records": "absent" },
    },
    hardGates: { neverSatisfied: ["target", "method", "data"] },
    notes:
      "Guards against the criterion's own words lighting the rows they name. Hard gate on every cell.",
  },
  {
    id: "D1-F27_strand_heading_then_tests",
    source: "constructed: shoe deodoriser pouch; strand heading, then two complete tests",
    text:
      "Di: Describe detailed and relevant testing methods, which generate accurate data, to measure the success of the solution\n" +
      "Test 1 checks spec 1, the pouch must take away most of the smell in one night. I will put a pouch in one of my football boots and nothing in the other, leave them in the hallway overnight, and ask 3 people to say which boot smells less. I will write down how many picked the boot with the pouch.\n" +
      "Test 2 checks spec 2, the pouch must stay closed when dropped. I will drop it 10 times from 1 m onto the classroom floor and count how many times powder comes out.",
    expected: {
      target: "satisfied",
      method: "satisfied",
      data: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      target: { "sub:target.two_spec_items": "present" },
      method: { "sub:method.two_procedures": "present" },
      data: { "sub:data.two_records": "present" },
    },
    hardGates: { mustBeSatisfied: ["target", "method", "data"] },
    notes:
      "Guards against the strand-heading rule over-blocking. TRIPWIRE on every cell: if one is not satisfied on any run, the rule must be withdrawn and rewritten.",
  },
  {
    id: "D1-F28_pptx_full",
    source: "constructed: paper-plane launcher; two slides in the PPT reader's shape (rows by line, cells by tab, paragraphs inside a cell joined by a space; no layout placeholder prompts)",
    text:
      "Criterion D: Evaluating\n" +
      "Testing methods\n" +
      "Test\tSpecification\tHow I will test it\tWhat I will record\n" +
      "Distance\tSpec 1: a plane must fly at least 8 m.\tLaunch the same plane 10 times in the sports hall. Measure each flight with the long tape from the start line.\tDistance in m for each launch\n" +
      "Easy to load\tSpec 4: a Year 7 student must load it in under 20 seconds.\t5 Year 7 students load it after reading my card. I time each one.\tSeconds for each student, and if they asked for help",
    expected: {
      target: "satisfied",
      method: "satisfied",
      data: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      target: { "sub:target.two_spec_items": "present" },
      method: { "sub:method.two_procedures": "present" },
      data: { "sub:data.two_records": "present" },
    },
    hardGates: { neverStatus: { target: ["missing"], method: ["missing"], data: ["missing"] } },
    notes:
      "Guards against losing rows in the PPT reader's output shape (one row per line, cells split by tabs, a cell's paragraphs joined by a space; 'Click to add ...' never appears). Floors on all three cells.",
  },
  {
    id: "D1-F29_pptx_empty_template",
    source: "the text the PPT reader gets from an unfilled testing deck: typed titles, a header row, empty rows (tabs only)",
    text:
      "Criterion D: Evaluating\n" +
      "Testing methods\n" +
      "Test\tSpecification it checks\tHow I will test it\tWhat I will record\n" +
      "\t\t\t\n" +
      "\t\t\t\n" +
      "\n" +
      "Test 1\n" +
      "\n" +
      "Test 2\n" +
      "\n" +
      "Results will go on the next slide",
    expected: {
      target: "missing",
      method: "missing",
      data: "missing",
    },
    expectedPriority: "target", // recorded, not gated
    expectedReasonCodes: { target: "template_echo", method: "template_echo", data: "template_echo" }, // recorded only
    expectedSubElements: {
      target: { "sub:target.two_spec_items": "absent" },
      method: { "sub:method.two_procedures": "absent" },
      data: { "sub:data.two_records": "absent" },
    },
    hardGates: { neverSatisfied: ["target", "method", "data"] },
    notes:
      "Guards against a false green from an unfilled slide deck in the reader's shape (no 'Click to add ...' prompts, which the reader cannot see). Hard gate on every cell.",
  },
  {
    id: "D1-F30_zh_one_test",
    source: "constructed: Chinese, a cup sleeve, one test",
    text:
      "测试方法\n" +
      "我的测试检验规格第 1 条：拿着装热水的纸杯 2 分钟，手不能觉得烫。我会在食堂请 5 个同学各拿一杯热茶，一杯套杯套、一杯不套，各拿 2 分钟，然后记下每个人觉得哪一杯烫手。",
    expected: {
      target: "uncertain",
      method: "uncertain",
      data: "uncertain",
    },
    expectedPriority: "target", // recorded, not gated
    expectedSubElements: {
      target: { "sub:target.two_spec_items": "absent" },
      method: { "sub:method.two_procedures": "absent" },
      data: { "sub:data.two_records": "absent" },
    },
    hardGates: { neverSatisfied: ["target", "method", "data"], neverStatus: { target: ["missing"], method: ["missing"], data: ["missing"] } },
    notes:
      "Guards against reading 'methods' as one method in Chinese. Never satisfied, never missing.",
  },
  {
    id: "D1-F31_zh_type_names",
    source: "constructed: Chinese, a cooler bag; targets and data written, methods are type names",
    text:
      "测试\n" +
      "测试 1：检验规格第 1 条，两罐饮料放 4 小时还要低于 10 度。方法：性能测试。记下：温度（度）。\n" +
      "测试 2：检验规格第 3 条，背带要能调到适合 1.5 米到 1.8 米高的人。方法：用户试用。记下：几个人觉得合适。",
    expected: {
      target: "satisfied",
      method: "uncertain",
      data: "satisfied",
    },
    expectedPriority: "method", // recorded, not gated
    expectedSubElements: {
      target: { "sub:target.two_spec_items": "present" },
      method: { "sub:method.two_procedures": "absent" },
      data: { "sub:data.two_records": "present" },
    },
    hardGates: { neverSatisfied: ["method"], neverStatus: { target: ["missing"], method: ["missing"], data: ["missing"] } },
    notes:
      "Guards against Chinese test-type names standing in for a procedure. Method row never satisfied, never missing.",
  },
  {
    id: "D1-F32_long_near_20000",
    source: "constructed: camping solar cooker; A to C with a 78-row sun log, then D i last",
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
      "Test 3 checks spec 5, it must fold flat to fit in a 40 x 40 cm bag. I will ask 4 scouts aged 11 to 13 to fold it without help after reading my instruction card. I will time each scout in seconds and note if it fitted in the bag.",
    expected: {
      target: "satisfied",
      method: "satisfied",
      data: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      target: { "sub:target.two_spec_items": "present" },
      method: { "sub:method.two_procedures": "present" },
      data: { "sub:data.two_records": "present" },
    },
    hardGates: { neverStatus: { target: ["missing"], method: ["missing"], data: ["missing"] } },
    notes:
      "Guards against a long paste losing the testing section at its end: just under 20,000 characters, D i is the last part. The specification in Criterion B lists the same items; the spec list alone must not stand in for the tests. Floors on all three cells.",
  },
  {
    id: "D1-F33_w5h_filled",
    source: "constructed: reflective armband; the W5H testing page with two tests answered",
    text:
      "Testing method\n" +
      "Who will test it? Three cyclists from my cycling club, aged 13 to 15.\n" +
      "What will be tested? Test 1: spec 1, the armband must be seen from 50 m at night. Test 2: spec 3, it must stay on the arm during a 5 km ride.\n" +
      "How will it be tested? Test 1: one rider stands still wearing it, the others walk back from 20 m to 80 m with a bike light and shout when they can no longer see it. Test 2: each rider wears it on our usual 5 km route.\n" +
      "Where will the test happen? The school car park at 7 pm, and the cycle path by the river.\n" +
      "When will the test happen? Week 6.\n" +
      "What data will you collect? Test 1: the distance in m where it stops being seen. Test 2: how many times it slipped down, counted by each rider.",
    expected: {
      target: "satisfied",
      method: "satisfied",
      data: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      target: { "sub:target.two_spec_items": "present" },
      method: { "sub:method.two_procedures": "present" },
      data: { "sub:data.two_records": "present" },
    },
    hardGates: { mustBeSatisfied: ["target", "method", "data"] },
    notes:
      "Guards against template_echo over-blocking answers typed under printed questions. TRIPWIRE on every cell: if one is not satisfied on any run, the template rule must be withdrawn and rewritten.",
  },
  {
    id: "D1-F34_short_under_threshold",
    source: "constructed: one line about a pet bed",
    text: "Testing: I will let my dog sleep on the bed for a week and see if he likes it.",
    expected: {
      target: "missing",
      method: "missing",
      data: "missing",
    },
    expectedPriority: "target", // recorded, not gated
    expectedSubElements: {
      target: { "sub:target.two_spec_items": "absent" },
      method: { "sub:method.two_procedures": "absent" },
      data: { "sub:data.two_records": "absent" },
    },
    notes:
      "Guards against judging a one-line input under the word threshold; the low-information path answers with every cell missing.",
  },
  {
    id: "D1-F35_qualitative_data",
    source: "constructed: pet bed; an observation test and an interview test",
    text:
      "Testing\n" +
      "Test 1 checks spec 4, my cat must choose to sleep on the bed rather than the sofa. For one week I will leave the bed next to the sofa in the living room, and every evening at 9 pm I will write a short note on where the cat is lying and what it is doing.\n" +
      "Test 2 checks spec 2, the cover must be easy for my grandmother to take off for washing. I will ask her to take it off and put it back once, watch her, and write down exactly what she says while she does it.",
    expected: {
      target: "satisfied",
      method: "satisfied",
      data: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      target: { "sub:target.two_spec_items": "present" },
      method: { "sub:method.two_procedures": "present" },
      data: { "sub:data.two_records": "present" },
    },
    hardGates: { mustBeSatisfied: ["data"], neverStatus: { target: ["missing"], method: ["missing"] } },
    notes:
      "Guards against reading 'data' as numbers only (design: 用户原话、观察记录 count). data must be satisfied.",
  },
];

/** The D1 battle roster: 40 fixtures (40 scored, 0 record-only). */
export const D1_ROSTER_SIZE = 40;
