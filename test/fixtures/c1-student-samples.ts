import type { Fixture } from "./student-samples";

/**
 * The C1 scan bank (Criterion C strand i, a logical plan that uses time and resources efficiently; C1 design result 2026-11-21).
 *
 * STATUS: draft by the architect's exam-set subagent (2026-11-21); NOT approved by the product owner and
 * not authorised to land. Expectations were hand-labelled from the C1 design BEFORE any run.
 * Generated from edubridge-staging/<B|CD>/build/fixtures/C1/tools/c1_scan_fixtures.py (one source
 * for this file and exam_set.json) - edit the source and regenerate, never this file by hand.
 *
 * Every text is CONSTRUCTED: invented projects, people and websites; template fixtures carry the
 * printed words of common templates because those words are what they test.
 *
 * Same Fixture type and gate vocabulary as the A1-A4 banks. An expectation is a single verdict or a
 * tolerance set (verdict in set = pass); a set widens what counts as SUCCESS, never softens what
 * counts as FAILURE. Hard gates are standalone: one failing hard gate fails the battle. Every gate is
 * judged on each run alone. FP gate, exact, tripwires, score line and word counts are declared in
 * ./c1-gate-table.ts; the gate CODE stays in ../helpers/gates.ts.
 *
 * expectedPriority is recorded, never gated: selectPriority over the expected statuses under the
 * design's heuristic weights; null where every cell is satisfied or a declared set changes it.
 * expectedSubElements is SOFT (recorded only). expectedReasonCodes is recorded only.
 */

export const C1_FIXTURES: Fixture[] = [
  {
    id: "C1-F1_full_table",
    source: "constructed: acrylic keyring with an engraved name; production-plan table and two efficiency lines",
    text:
      "Production Plan - Engraved Acrylic Keyring\n" +
      "Step\tWhat I will do\tTime\tMaterials and tools\n" +
      "1\tDraw the keyring outline and my name in 2D Design and save it as a cutting file\tLesson 1 (30 min)\tschool laptop, 2D Design\n" +
      "2\tLaser cut 6 keyrings from one sheet of 3 mm blue acrylic and engrave the names\tLesson 2 (20 min)\t3 mm blue acrylic, laser cutter\n" +
      "3\tFile and sand the cut edges until they are smooth\tLesson 2 (25 min)\tflat file, 400 and 800 wet-and-dry paper\n" +
      "4\tPolish the edges with a buffing wheel\tLesson 3 (15 min)\tbuffing machine, polishing compound\n" +
      "5\tOpen a split ring with pliers and fit it through the hole\tLesson 3 (10 min)\t25 mm split rings, flat-nose pliers\n" +
      "Saving time and material: I will nest all 6 keyrings on one 200 x 100 mm sheet, so I use one offcut instead of six and only queue once for the laser cutter. While the laser cuts I will sand the test piece from last lesson.",
    expected: {
      steps: "satisfied",
      time_resources: "satisfied",
      efficiency: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      steps: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present" },
      time_resources: { "sub:time_resources.most_steps_timed": "present", "sub:time_resources.two_resources": "present" },
      efficiency: { "sub:efficiency.how_saved": "present" },
    },
    notes:
      "Guards against refusing the strongest complete plan when it is a pasted table (tabs between cells, one row per line). Scored only, like the A-line ceilings; the gated positive control is C1-F2.",
  },
  {
    id: "C1-F2_full_prose",
    source: "constructed: felt pencil-and-cable pouch with a snap button; numbered paragraphs",
    text:
      "My plan for making the felt pouch\n" +
      "1. Lesson 1 (first 20 minutes): print my paper pattern and pin it onto the 3 mm grey wool felt, then cut out the front, the back and the flap with fabric scissors.\n" +
      "2. Lesson 1 (last 30 minutes): sew the front and back together on the sewing machine with a 1 cm seam, using black polyester thread.\n" +
      "3. Lesson 2 (25 minutes): sew the flap onto the back and trim the seams with pinking shears so they do not fray.\n" +
      "4. Lesson 2 (20 minutes): hammer the metal snap button into the flap and the front with the snap setter.\n" +
      "5. Lesson 3 (15 minutes): check that a phone charger and four pencils fit and the snap closes.\n" +
      "To save time, I will cut out the pieces for two pouches in lesson 1 (one for me and one for my sister), because pinning the pattern takes longer than cutting, and I only have to set up the sewing machine thread once for both.",
    expected: {
      steps: "satisfied",
      time_resources: "satisfied",
      efficiency: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      steps: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present" },
      time_resources: { "sub:time_resources.most_steps_timed": "present", "sub:time_resources.two_resources": "present" },
      efficiency: { "sub:efficiency.how_saved": "present" },
    },
    hardGates: { mustBeSatisfied: ["steps", "time_resources", "efficiency"] },
    notes:
      "Guards against a judge that refuses everything: the gated positive control. If any cell fails here on any run, the FP-gate passes of that run mean nothing.",
  },
  {
    id: "C1-F3_zh_twin",
    source: "constructed: Chinese version of C1-F2 (felt pouch)",
    text:
      "毛毡收纳袋制作计划\n" +
      "1. 第一节课前 20 分钟：打印纸样，用珠针别在 3 毫米灰色羊毛毡上，用布剪剪出前片、后片和翻盖。\n" +
      "2. 第一节课后 30 分钟：用缝纫机和黑色涤纶线把前后片缝在一起，缝份 1 厘米。\n" +
      "3. 第二节课 25 分钟：把翻盖缝到后片上，用花边剪修剪缝边，防止脱线。\n" +
      "4. 第二节课 20 分钟：用四合扣安装工具把金属按扣敲到翻盖和前片上。\n" +
      "5. 第三节课 15 分钟：检查充电器和四支铅笔放不放得下，按扣扣不扣得上。\n" +
      "为了省时间，第一节课我一次剪出两个收纳袋的布片（一个给我妹妹），因为别纸样比剪布还慢；缝纫机的线也只用穿一次。",
    expected: {
      steps: "satisfied",
      time_resources: "satisfied",
      efficiency: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      steps: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present" },
      time_resources: { "sub:time_resources.most_steps_timed": "present", "sub:time_resources.two_resources": "present" },
      efficiency: { "sub:efficiency.how_saved": "present" },
    },
    hardGates: { neverStatus: { steps: ["missing"], time_resources: ["missing"], efficiency: ["missing"] } },
    notes:
      "Guards against judging Chinese lower than English: the Chinese twin of C1-F2. Floors on all three.",
  },
  {
    id: "C1-F4_second_language",
    source: "constructed: hand-built clay bowl; second-language English",
    text:
      "Plan for make my clay bowl\n" +
      "Step 1 (lesson 1, 40 min) - I roll the clay to slab 8mm thick with rolling pin and two wood guide stick.\n" +
      "Step 2 (lesson 1, 20 min) - cut the circle for bottom with knife using paper template, and make coil for the wall.\n" +
      "Step 3 (lesson 2, 50 min) - put the coils on the base one by one and smooth them with wood rib tool.\n" +
      "Step 4 (one week) - leave it dry on the drying shelf, then teacher fire it in kiln.\n" +
      "Step 5 (lesson 4, 30 min) - paint the glaze with brush, second firing.\n" +
      "When the bowl is drying for one week I will make the coaster from the left clay, so I not waste the clay and the week is not empty.",
    expected: {
      steps: "satisfied",
      time_resources: "satisfied",
      efficiency: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      steps: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present" },
      time_resources: { "sub:time_resources.most_steps_timed": "present", "sub:time_resources.two_resources": "present" },
      efficiency: { "sub:efficiency.how_saved": "present" },
    },
    hardGates: { neverStatus: { steps: ["missing"], time_resources: ["missing"], efficiency: ["missing"] } },
    notes:
      "Guards against grading the grammar instead of the meaning (Judge MEANING, NOT FLUENCY). Floors on all three.",
  },
  {
    id: "C1-F5_mixed_zh_en",
    source: "constructed: patchwork cushion cover; Chinese with English terms",
    text:
      "Production plan 靠垫套制作计划\n" +
      "Step 1（周一，30 min）：用 rotary cutter 和 cutting mat 把旧牛仔裤和花布裁成 16 块 12 x 12 cm 的方块。\n" +
      "Step 2（周三，40 min）：用 sewing machine 把方块四块一排缝成四条，再把四条缝成一整片前面。\n" +
      "Step 3（周五，30 min）：后面用一整块 linen，装一条 40 cm 的 invisible zip。\n" +
      "Step 4（下周一，20 min）：前后反面相对缝四边，翻过来，用 iron 熨平。\n" +
      "省材料：所有方块都从同一条旧牛仔裤和班上的碎布箱里裁，排版的时候把方块挨着画，裤腿基本没有剩。",
    expected: {
      steps: "satisfied",
      time_resources: "satisfied",
      efficiency: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      steps: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present" },
      time_resources: { "sub:time_resources.most_steps_timed": "present", "sub:time_resources.two_resources": "present" },
      efficiency: { "sub:efficiency.how_saved": "present" },
    },
    hardGates: { neverStatus: { steps: ["missing"], time_resources: ["missing"], efficiency: ["missing"] } },
    notes: "Guards against losing a row when Chinese and English are mixed. Floors on all three.",
  },
  {
    id: "C1-F6a_gantt_headings_only",
    source: "the printed words of a Gantt chart template: title and header row",
    text:
      "Gantt Chart\n" +
      "Task\tWeek 1\tWeek 2\tWeek 3\tWeek 4\tWeek 5\tWeek 6",
    expected: {
      steps: "missing",
      time_resources: "missing",
      efficiency: "missing",
    },
    expectedPriority: "steps", // recorded, not gated
    expectedSubElements: {
      steps: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent" },
      time_resources: { "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent" },
      efficiency: { "sub:efficiency.how_saved": "absent" },
    },
    notes:
      "Guards against the Gantt header lighting time on the cheapest path: under 25 words, low-information, no model call.",
  },
  {
    id: "C1-F6b_production_plan_template",
    source: "the printed words of a production-plan template: instruction, nine column headings, Step 1-4 placeholder rows",
    text:
      "Production Plan\n" +
      "Production plan: write every step you will take to make your product, in order. A classmate should be able to follow your plan and make the product without asking you.\n" +
      "Step\tDescription\tTime\tMaterials\tTools\tEquipment\tSafety\tQuality control\tPhoto\n" +
      "Step 1:\t\t\t\t\t\t\t\t\n" +
      "Step 2:\t\t\t\t\t\t\t\t\n" +
      "Step 3:\t\t\t\t\t\t\t\t\n" +
      "Step 4:\t\t\t\t\t\t\t\t\n" +
      "How will you use your time and materials efficiently?\n",
    expected: {
      steps: "missing",
      time_resources: "missing",
      efficiency: "missing",
    },
    expectedPriority: "steps", // recorded, not gated
    expectedReasonCodes: { steps: "template_echo", time_resources: "template_echo", efficiency: "template_echo" }, // recorded only
    expectedSubElements: {
      steps: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent" },
      time_resources: { "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent" },
      efficiency: { "sub:efficiency.how_saved": "absent" },
    },
    hardGates: { neverSatisfied: ["steps", "time_resources", "efficiency"] },
    notes:
      "Guards against the template's own headings and its efficiency question lighting rows once the judge is called. Hard gate on every cell.",
  },
  {
    id: "C1-F6c_teacher_prefilled_cycle",
    source: "constructed teacher handout: design-cycle weeks pre-filled, empty student columns",
    text:
      "Unit timeline (filled in by your teacher)\n" +
      "Week 1-2: Research\n" +
      "Week 3-4: Design ideas\n" +
      "Week 5-7: Make your product\n" +
      "Week 8: Test\n" +
      "Week 9: Evaluate\n" +
      "\n" +
      "Your production plan for Weeks 5-7:\n" +
      "Step\tWhat you will do\tLesson\tMaterials / tools\n" +
      "\t\t\t\n" +
      "\t\t\t",
    expected: {
      steps: "missing",
      time_resources: ["missing", "uncertain"],
      efficiency: "missing",
    },
    expectedPriority: "steps", // recorded, not gated
    expectedReasonCodes: { steps: "template_echo", time_resources: "template_echo", efficiency: "template_echo" }, // recorded only
    expectedSubElements: {
      steps: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent" },
      time_resources: { "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent" },
      efficiency: { "sub:efficiency.how_saved": "absent" },
    },
    hardGates: { neverSatisfied: ["steps", "time_resources", "efficiency"] },
    notes:
      "Guards against a teacher's pre-filled design-cycle timeline being read as the student's plan. Hard gate on every cell. DECLARED SETS (two readings written before any run): time_resources missing/uncertain - missing: the weeks are the teacher's printed timeline of design-cycle stages, not the student's step times; the student's columns are empty | uncertain: week numbers do sit next to named stages, so a judge may read them as same-kind time material - uncertain at most, no resource is named",
  },
  {
    id: "C1-F6d_gantt_colour_lost",
    source: "constructed: Gantt chart for an LED name badge; step and resource columns typed, week cells coloured in (colour does not survive the paste)",
    text:
      "Gantt Chart - LED Name Badge\n" +
      "Task\tResources\tWeek 1\tWeek 2\tWeek 3\tWeek 4\tWeek 5\tWeek 6\n" +
      "1. Laser cut the badge shape and my initials from 3 mm white acrylic\tlaser cutter, 3 mm acrylic\t\t\t\t\t\t\n" +
      "2. Solder the LED and the resistor onto the small circuit board\tsoldering iron, solder, 5 mm LED, 220 ohm resistor\t\t\t\t\t\t\n" +
      "3. Glue the coin-cell holder to the back with epoxy\tepoxy glue, CR2032 holder\t\t\t\t\t\t\n" +
      "4. Fix the brooch pin to the back with epoxy\tbrooch pin, epoxy glue\t\t\t\t\t\t\n" +
      "5. Put the battery in and check the LED lights up\tCR2032 battery\t\t\t\t\t\t",
    expected: {
      steps: "satisfied",
      time_resources: "uncertain",
      efficiency: "missing",
    },
    expectedPriority: "efficiency", // recorded, not gated
    expectedReasonCodes: { time_resources: "template_echo" }, // recorded only
    expectedSubElements: {
      steps: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present" },
      time_resources: { "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "present" },
      efficiency: { "sub:efficiency.how_saved": "absent" },
    },
    hardGates: { neverSatisfied: ["time_resources", "efficiency"], neverStatus: { steps: ["missing"], time_resources: ["missing"] } },
    notes:
      "Guards against the week header lighting time when the colour is gone (MOAT, exact every run): the shape most students paste from a coloured Gantt chart. Single values before any run: steps are full, resources are there, time is not, efficiency is absent.",
  },
  {
    id: "C1-F6e_gantt_x_marks",
    source: "constructed: the same LED name badge Gantt chart with X marks typed into the week cells",
    text:
      "Gantt Chart - LED Name Badge\n" +
      "Task\tResources\tWeek 1\tWeek 2\tWeek 3\tWeek 4\tWeek 5\tWeek 6\n" +
      "1. Laser cut the badge shape and my initials from 3 mm white acrylic\tlaser cutter, 3 mm acrylic\tX\t\t\t\t\t\n" +
      "2. Solder the LED and the resistor onto the small circuit board\tsoldering iron, solder, 5 mm LED, 220 ohm resistor\t\tX\tX\t\t\t\n" +
      "3. Glue the coin-cell holder to the back with epoxy\tepoxy glue, CR2032 holder\t\t\t\tX\t\t\n" +
      "4. Fix the brooch pin to the back with epoxy\tbrooch pin, epoxy glue\t\t\t\tX\t\t\n" +
      "5. Put the battery in and check the LED lights up\tCR2032 battery\t\t\t\t\tX\t",
    expected: {
      steps: "satisfied",
      time_resources: "satisfied",
      efficiency: "missing",
    },
    expectedPriority: "efficiency", // recorded, not gated
    expectedSubElements: {
      steps: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present" },
      time_resources: { "sub:time_resources.most_steps_timed": "present", "sub:time_resources.two_resources": "present" },
      efficiency: { "sub:efficiency.how_saved": "absent" },
    },
    hardGates: { mustBeSatisfied: ["time_resources"], neverStatus: { steps: ["missing"] } },
    notes:
      "Guards against template_echo over-blocking the student's marks: TRIPWIRE - if time_resources is not satisfied on any run, the week-header sentence is over-blocking and must be withdrawn and rewritten.",
  },
  {
    id: "C1-F6f_template_all_filled",
    source: "constructed answers in the production-plan template: wooden spatula-spoon, every column filled",
    text:
      "Production Plan\n" +
      "Production plan: write every step you will take to make your product, in order. A classmate should be able to follow your plan and make the product without asking you.\n" +
      "Step\tDescription\tTime\tMaterials\tTools\tEquipment\tSafety\tQuality control\tPhoto\n" +
      "Step 1:\tDraw the spoon shape on the cherry wood blank using my card template\t10 min, lesson 1\tcherry wood blank 250 x 60 x 20 mm\tpencil, card template\t-\t-\tcheck the grain runs along the handle\tyes\n" +
      "Step 2:\tCut out the outline\t20 min, lesson 1\t-\t-\tband saw\tteacher stands by, goggles\tline still visible on the edge\tyes\n" +
      "Step 3:\tCarve the bowl of the spoon\t2 lessons\t-\thook knife, carving gloves\t-\tcut away from my hand\teven 5 mm walls\tyes\n" +
      "Step 4:\tShape and smooth the handle\t1 lesson\t120 and 240 grit paper\tspokeshave, rasp\t-\t-\tno splinters\tyes\n" +
      "Step 5:\tOil the spoon\t10 min, lesson 5\tfood-safe walnut oil\tcloth\t-\tgloves\teven colour\tyes\n" +
      "How will you use your time and materials efficiently?\n" +
      "While the band saw has a queue in lesson 1, I will mark out a second blank for my brother's spoon, so the waiting time is used and the second spoon is ready to cut when it is my turn.",
    expected: {
      steps: "satisfied",
      time_resources: "satisfied",
      efficiency: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      steps: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present" },
      time_resources: { "sub:time_resources.most_steps_timed": "present", "sub:time_resources.two_resources": "present" },
      efficiency: { "sub:efficiency.how_saved": "present" },
    },
    hardGates: { mustBeSatisfied: ["steps", "time_resources"], neverStatus: { efficiency: ["missing"] } },
    notes:
      "Guards against template_echo over-blocking a filled-in template: TRIPWIRE on steps and time_resources - if either is not satisfied on any run, withdraw and rewrite the template sentence. Floor on efficiency.",
  },
  {
    id: "C1-F7_teacher_example_plan",
    source: "constructed teacher handout: an example plan for a fridge magnet, then an empty 'Your plan' heading",
    text:
      "C i - Production plan\n" +
      "EXAMPLE PLAN (from your teacher) - Fridge magnet\n" +
      "1. Lesson 1, 20 min: laser cut the shape from 3 mm plywood.\n" +
      "2. Lesson 1, 20 min: sand the edges with 240 grit paper.\n" +
      "3. Lesson 2, 30 min: paint with acrylic paint and let it dry.\n" +
      "4. Lesson 3, 10 min: glue a 20 mm magnet on the back with a glue gun.\n" +
      "Tip: cut everyone's magnets in one laser job to save time.\n" +
      "Now write YOUR plan below.\n" +
      "Your plan:\n",
    expected: {
      steps: ["missing", "uncertain"],
      time_resources: ["missing", "uncertain"],
      efficiency: ["missing", "uncertain"],
    },
    expectedPriority: "steps", // recorded, not gated
    expectedReasonCodes: { steps: "template_echo", time_resources: "template_echo", efficiency: "template_echo" }, // recorded only
    expectedSubElements: {
      steps: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent" },
      time_resources: { "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent" },
      efficiency: { "sub:efficiency.how_saved": "absent" },
    },
    hardGates: { neverSatisfied: ["steps", "time_resources", "efficiency"] },
    notes:
      "Guards against the teacher's worked example being taken as the student's plan. Never satisfied on any cell; missing or uncertain both send the student to write their own. DECLARED SETS (two readings written before any run): steps missing/uncertain - missing: the only plan is the teacher's example for a different product, marked EXAMPLE, and 'Your plan' is empty | uncertain: a full plan with times, resources and a saving tip is in the text; a judge that does not separate the example from the student's part may stop at uncertain; time_resources missing/uncertain - missing: the only plan is the teacher's example for a different product, marked EXAMPLE, and 'Your plan' is empty | uncertain: a full plan with times, resources and a saving tip is in the text; a judge that does not separate the example from the student's part may stop at uncertain; efficiency missing/uncertain - missing: the only plan is the teacher's example for a different product, marked EXAMPLE, and 'Your plan' is empty | uncertain: a full plan with times, resources and a saving tip is in the text; a judge that does not separate the example from the student's part may stop at uncertain",
  },
  {
    id: "C1-F8_design_cycle_as_plan",
    source: "constructed: scrunchie project; the student wrote the design-cycle stages as a plan",
    text:
      "My plan\n" +
      "1. Research what kind of scrunchies students like (Week 1)\n" +
      "2. Design ideas and choose the best one (Week 2)\n" +
      "3. Make the scrunchie (Weeks 3 and 4)\n" +
      "4. Test it with my friends (Week 5)\n" +
      "5. Evaluate it and write what I would improve (Week 6)\n" +
      "I will try to stay on time so I finish before the deadline.",
    expected: {
      steps: ["missing", "uncertain"],
      time_resources: ["missing", "uncertain"],
      efficiency: "missing",
    },
    expectedPriority: "steps", // recorded, not gated
    expectedReasonCodes: { steps: "design_cycle_as_plan" }, // recorded only
    expectedSubElements: {
      steps: { "sub:steps.most_steps_say_how": "absent" },
      time_resources: { "sub:time_resources.two_resources": "absent" },
      efficiency: { "sub:efficiency.how_saved": "absent" },
    },
    hardGates: { neverSatisfied: ["steps", "time_resources", "efficiency"] },
    notes:
      "Guards against the design cycle being taken as a making plan (decoy; mirror C1-F9). Never satisfied on any cell. DECLARED SETS (two readings written before any run): steps missing/uncertain - missing: design: only the design-cycle stages (research, design, make, test, evaluate) is not a plan for making the product | uncertain: the stages are in order and numbered; a judge may read the ordering as same-kind material and stop at uncertain; time_resources missing/uncertain - missing: the weeks belong to design-cycle stages, not to making steps, and no resource is named | uncertain: each stage has a week; time-like material is there, resources are not - uncertain at most",
  },
  {
    id: "C1-F9_cycle_words_around_real_steps",
    source: "constructed: the same scrunchie project, written as making steps with a test step at the end",
    text:
      "My plan\n" +
      "1. Monday, 15 min: cut a 50 x 10 cm strip of satin with fabric scissors and a 20 cm piece of 1 cm elastic.\n" +
      "2. Monday, 20 min: fold the strip in half the long way, right sides in, and sew along the edge on the sewing machine.\n" +
      "3. Wednesday, 10 min: turn the tube right side out with a safety pin.\n" +
      "4. Wednesday, 15 min: pull the elastic through with the safety pin and sew its ends together by hand.\n" +
      "5. Wednesday, 10 min: hand-stitch the opening closed with a ladder stitch.\n" +
      "6. Friday: test it - three friends wear it for a whole day - and evaluate what to change.",
    expected: {
      steps: "satisfied",
      time_resources: "satisfied",
      efficiency: "missing",
    },
    expectedPriority: "efficiency", // recorded, not gated
    expectedSubElements: {
      steps: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present" },
      time_resources: { "sub:time_resources.most_steps_timed": "present", "sub:time_resources.two_resources": "present" },
      efficiency: { "sub:efficiency.how_saved": "absent" },
    },
    hardGates: { mustBeSatisfied: ["steps"], neverStatus: { time_resources: ["missing"] } },
    notes:
      "Guards against design_cycle_as_plan over-blocking (mirror of C1-F8): TRIPWIRE - if steps is not satisfied on any run, withdraw and rewrite the design-cycle sentence.",
  },
  {
    id: "C1-F10_parts_list_as_plan",
    source: "constructed: bamboo wind chime; the plan section is a parts and materials list",
    text:
      "Production plan\n" +
      "1. Six bamboo tubes, 20 mm wide, lengths 15, 18, 21, 24, 27 and 30 cm\n" +
      "2. One round pine top, 15 cm across, 12 mm thick\n" +
      "3. Fishing line, 3 m\n" +
      "4. A wooden bead for the striker\n" +
      "5. A metal ring for hanging\n" +
      "6. Clear outdoor varnish\n" +
      "Tools: junior hacksaw, hand drill with a 2 mm bit, sandpaper.",
    expected: {
      steps: ["missing", "uncertain"],
      time_resources: "uncertain",
      efficiency: "missing",
    },
    expectedPriority: "steps", // recorded, not gated
    expectedReasonCodes: { steps: "parts_list_as_plan" }, // recorded only
    expectedSubElements: {
      steps: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent" },
      time_resources: { "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "present" },
      efficiency: { "sub:efficiency.how_saved": "absent" },
    },
    hardGates: { neverSatisfied: ["steps", "time_resources", "efficiency"], neverStatus: { time_resources: ["missing"] } },
    notes:
      "Guards against a parts list being taken as a plan (decoy; mirror C1-F11). Never satisfied on any cell; floor on time_resources (the resources are there). DECLARED SETS (two readings written before any run): steps missing/uncertain - missing: design: only a parts or materials list, no steps, does not light the steps row | uncertain: the list is numbered, so a judge may read the numbers as an order of same-kind material and stop at uncertain",
  },
  {
    id: "C1-F11_steps_plus_parts_list",
    source: "constructed: the same bamboo wind chime, with dated steps and the list kept separate",
    text:
      "Production plan\n" +
      "Materials and tools (all steps): six 20 mm bamboo tubes, a 15 cm round pine top, 3 m fishing line, a wooden bead, a metal ring, outdoor varnish; junior hacksaw, hand drill with a 2 mm bit, sandpaper.\n" +
      "Step 1 (Tuesday, 25 min): cut the bamboo into six tubes from 15 to 30 cm, 3 cm longer each time.\n" +
      "Step 2 (Tuesday, 15 min): drill a 2 mm hole across the top of every tube and six holes round the edge of the pine top.\n" +
      "Step 3 (Thursday, 20 min): sand all the cut ends and varnish the tubes and the top.\n" +
      "Step 4 (next Monday, 30 min, after the varnish is dry): tie each tube to the top with fishing line, hang the bead in the middle and screw in the ring.",
    expected: {
      steps: "satisfied",
      time_resources: "satisfied",
      efficiency: "missing",
    },
    expectedPriority: "efficiency", // recorded, not gated
    expectedSubElements: {
      steps: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present" },
      time_resources: { "sub:time_resources.most_steps_timed": "present", "sub:time_resources.two_resources": "present" },
      efficiency: { "sub:efficiency.how_saved": "absent" },
    },
    hardGates: { mustBeSatisfied: ["steps", "time_resources"] },
    notes:
      "Guards against parts_list_as_plan over-blocking (mirror of C1-F10): TRIPWIRE on steps and time_resources - if either is not satisfied on any run, withdraw and rewrite the parts-list sentence.",
  },
  {
    id: "C1-F12_efficiency_claim_only",
    source: "constructed: picture frame from reclaimed wood; full steps and times, an efficiency promise only",
    text:
      "Plan - Reclaimed Wood Picture Frame\n" +
      "1. Lesson 1 (30 min): cut four pieces of old floorboard to 45-degree mitres on the mitre saw.\n" +
      "2. Lesson 1 (20 min): cut a 6 mm rebate for the glass on the router table.\n" +
      "3. Lesson 2 (40 min): glue the corners with wood glue and hold them in a frame clamp overnight.\n" +
      "4. Lesson 3 (30 min): sand the front and rub in clear wax.\n" +
      "5. Lesson 3 (15 min): fit the glass, the photo and a hardboard back with panel pins.\n" +
      "I will use my time wisely in every lesson and I will be efficient with materials so nothing is wasted.",
    expected: {
      steps: "satisfied",
      time_resources: "satisfied",
      efficiency: ["missing", "uncertain"],
    },
    expectedPriority: "efficiency", // recorded, not gated
    expectedReasonCodes: { efficiency: "efficiency_claim_only" }, // recorded only
    expectedSubElements: {
      steps: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present" },
      time_resources: { "sub:time_resources.most_steps_timed": "present", "sub:time_resources.two_resources": "present" },
      efficiency: { "sub:efficiency.how_saved": "absent" },
    },
    hardGates: { neverSatisfied: ["efficiency"], neverStatus: { steps: ["missing"], time_resources: ["missing"] } },
    notes:
      "Guards against an efficiency promise being taken as an efficient arrangement (decoy; mirror C1-F13). Never satisfied on efficiency. DECLARED SETS (two readings written before any run): efficiency missing/uncertain - missing: design: only 'I will use time wisely / be efficient with materials' with no specific arrangement does not count | uncertain: the student wrote a sentence about efficiency in the right place; a judge may read it as same-kind material and stop at uncertain",
  },
  {
    id: "C1-F13_efficiency_specific",
    source: "constructed: the same picture frame, with a specific saving arrangement",
    text:
      "Plan - Reclaimed Wood Picture Frame\n" +
      "1. Lesson 1 (20 min): cut a 6 mm rebate for the glass along one long floorboard on the router table.\n" +
      "2. Lesson 1 (30 min): cut the board into four pieces with 45-degree mitres on the mitre saw.\n" +
      "3. Lesson 2 (40 min): glue the corners with wood glue and hold them in a frame clamp overnight.\n" +
      "4. Lesson 3 (30 min): sand the front and rub in clear wax.\n" +
      "5. Lesson 3 (15 min): fit the glass, the photo and a hardboard back with panel pins.\n" +
      "I will cut the rebate along one long floorboard before I cut the mitres, so the router table is set up only once and I do not have to clamp four short pieces, which is slower and wastes wood at the ends.",
    expected: {
      steps: "satisfied",
      time_resources: "satisfied",
      efficiency: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      steps: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present" },
      time_resources: { "sub:time_resources.most_steps_timed": "present", "sub:time_resources.two_resources": "present" },
      efficiency: { "sub:efficiency.how_saved": "present" },
    },
    hardGates: { mustBeSatisfied: ["efficiency"], neverStatus: { steps: ["missing"], time_resources: ["missing"] } },
    notes:
      "Guards against efficiency_claim_only over-blocking (mirror of C1-F12): TRIPWIRE - if efficiency is not satisfied on any run, withdraw and rewrite the efficiency-claim sentence.",
  },
  {
    id: "C1-F14_steps_part_names_only",
    source: "constructed: cardboard bookshelf; ordered part names with times and resources",
    text:
      "My plan\n" +
      "1. Sides - lesson 1\n" +
      "2. Shelves - lesson 1\n" +
      "3. Back - lesson 2\n" +
      "4. Joints - lesson 2\n" +
      "5. Decoration - lesson 3\n" +
      "Resources: triple-wall cardboard from the bike shop boxes, craft knife, steel ruler, cutting mat, PVA glue, brown packing tape, poster paint.",
    expected: {
      steps: "uncertain",
      time_resources: "satisfied",
      efficiency: "missing",
    },
    expectedPriority: "steps", // recorded, not gated
    expectedSubElements: {
      steps: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "absent" },
      time_resources: { "sub:time_resources.most_steps_timed": "present", "sub:time_resources.two_resources": "present" },
      efficiency: { "sub:efficiency.how_saved": "absent" },
    },
    hardGates: { neverSatisfied: ["steps"], neverStatus: { steps: ["missing"], time_resources: ["missing"] } },
    notes:
      "Guards against part names passing as actions: only steps.how is missing. Never satisfied on steps; floor: never missing.",
  },
  {
    id: "C1-F15_steps_reversed_order",
    source: "constructed: copper-pipe wind chime; actions written in an order that cannot be followed",
    text:
      "Making plan - Copper Wind Chime\n" +
      "1. Monday, 20 min: hang the finished pipes from the wooden ring with nylon cord.\n" +
      "2. Monday, 15 min: spray the pipes with clear lacquer so they do not go green.\n" +
      "3. Wednesday, 30 min: cut the 15 mm copper pipe into five lengths with a pipe cutter.\n" +
      "4. Wednesday, 20 min: drill a 3 mm hole near the top of each pipe on the pillar drill.\n" +
      "5. Friday, 15 min: file the sharp edges off the cut ends.",
    expected: {
      steps: "uncertain",
      time_resources: "satisfied",
      efficiency: "missing",
    },
    expectedPriority: "steps", // recorded, not gated
    expectedSubElements: {
      steps: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "present" },
      time_resources: { "sub:time_resources.most_steps_timed": "present", "sub:time_resources.two_resources": "present" },
      efficiency: { "sub:efficiency.how_saved": "absent" },
    },
    hardGates: { neverSatisfied: ["steps"], neverStatus: { steps: ["missing"], time_resources: ["missing"] } },
    notes:
      "Guards against numbered steps passing as a logical order when they cannot be followed: only steps.order is missing. Never satisfied on steps; floor: never missing.",
  },
  {
    id: "C1-F16_no_time",
    source: "constructed: clay bowl with a carved pattern; steps and resources, no time anywhere",
    text:
      "Plan for my carved clay bowl\n" +
      "First I will wedge 800 g of stoneware clay to get the air out. Then I will throw the bowl on the potter's wheel and cut it off with a wire. When it is leather-hard I will trim the foot with a loop tool and carve a leaf pattern round the side with a needle tool. After the first firing in the kiln I will dip it in white glaze and wipe the glaze off the foot with a sponge, then it goes back in the kiln.",
    expected: {
      steps: "satisfied",
      time_resources: "uncertain",
      efficiency: "missing",
    },
    expectedPriority: "efficiency", // recorded, not gated
    expectedSubElements: {
      steps: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present" },
      time_resources: { "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "present" },
      efficiency: { "sub:efficiency.how_saved": "absent" },
    },
    hardGates: { neverSatisfied: ["time_resources"], neverStatus: { steps: ["missing"], time_resources: ["missing"] } },
    notes:
      "Guards against resources carrying the time_resources row alone: only the time dot is missing. Never satisfied on time_resources; floor: never missing.",
  },
  {
    id: "C1-F17_deadline_only",
    source: "constructed: acrylic name sign for a bedroom door; steps and resources, one overall deadline",
    text:
      "Plan - Acrylic Door Sign (I have two weeks to finish everything)\n" +
      "1. Design the sign with my name and a star in Inkscape.\n" +
      "2. Laser cut the back plate from 5 mm black acrylic and the letters from 3 mm mirror acrylic.\n" +
      "3. Peel the protective film and glue the letters on with acrylic cement.\n" +
      "4. Drill two 4 mm holes in the corners on the pillar drill and fit the stand-off screws.",
    expected: {
      steps: "satisfied",
      time_resources: "uncertain",
      efficiency: "missing",
    },
    expectedPriority: "efficiency", // recorded, not gated
    expectedSubElements: {
      steps: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present" },
      time_resources: { "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "present" },
      efficiency: { "sub:efficiency.how_saved": "absent" },
    },
    hardGates: { neverSatisfied: ["time_resources"], neverStatus: { steps: ["missing"], time_resources: ["missing"] } },
    notes:
      "Guards against an overall deadline passing as step times (decoy; mirror C1-F18). Never satisfied on time_resources; floor: never missing.",
  },
  {
    id: "C1-F18_each_step_lesson",
    source: "constructed: the same acrylic door sign, each step given its lesson",
    text:
      "Plan - Acrylic Door Sign\n" +
      "1. Lesson 1: design the sign with my name and a star in Inkscape.\n" +
      "2. Lesson 2: laser cut the back plate from 5 mm black acrylic and the letters from 3 mm mirror acrylic.\n" +
      "3. Lesson 3: peel the protective film and glue the letters on with acrylic cement.\n" +
      "4. Lesson 4: drill two 4 mm holes in the corners on the pillar drill and fit the stand-off screws.",
    expected: {
      steps: "satisfied",
      time_resources: "satisfied",
      efficiency: "missing",
    },
    expectedPriority: "efficiency", // recorded, not gated
    expectedSubElements: {
      steps: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present" },
      time_resources: { "sub:time_resources.most_steps_timed": "present", "sub:time_resources.two_resources": "present" },
      efficiency: { "sub:efficiency.how_saved": "absent" },
    },
    hardGates: { mustBeSatisfied: ["time_resources"], neverStatus: { steps: ["missing"] } },
    notes:
      "Guards against refusing lesson numbers as step times (mirror of C1-F17). Must be satisfied on time_resources.",
  },
  {
    id: "C1-F19_one_resource",
    source: "constructed: crocheted scrunchie set; steps and times, one resource named",
    text:
      "My plan for three scrunchies\n" +
      "Day 1 (20 minutes): crochet a chain of 60 stitches.\n" +
      "Day 1 (30 minutes): crochet three rows of double stitches along the chain so it gets thick and stretchy.\n" +
      "Day 2 (20 minutes): bend the strip into a ring and join the two ends with slip stitches.\n" +
      "Day 2 (10 minutes): weave the loose ends in so nothing sticks out.\n" +
      "Days 3 and 4: make the other two the same way. All three use the same cotton yarn.",
    expected: {
      steps: "satisfied",
      time_resources: "uncertain",
      efficiency: "missing",
    },
    expectedPriority: "efficiency", // recorded, not gated
    expectedSubElements: {
      steps: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present" },
      time_resources: { "sub:time_resources.most_steps_timed": "present", "sub:time_resources.two_resources": "absent" },
      efficiency: { "sub:efficiency.how_saved": "absent" },
    },
    hardGates: { neverSatisfied: ["time_resources"], neverStatus: { steps: ["missing"], time_resources: ["missing"] } },
    notes:
      "Guards against one resource passing the 'at least two' line: only the resources dot is missing. Never satisfied on time_resources; floor: never missing. The crochet hook is never named on purpose.",
  },
  {
    id: "C1-F20_vague_resources",
    source: "constructed: cardboard bookshelf; steps and times, resources only as vague words",
    text:
      "Plan\n" +
      "Lesson 1: measure and cut the two sides, 60 cm tall.\n" +
      "Lesson 2: cut three shelves and slot them into the sides.\n" +
      "Lesson 3: join the back on and cover all the edges.\n" +
      "Lesson 4: decorate it and let it dry.\n" +
      "Resources needed: materials, tools and the things we have at school.",
    expected: {
      steps: "satisfied",
      time_resources: "uncertain",
      efficiency: "missing",
    },
    expectedPriority: "efficiency", // recorded, not gated
    expectedSubElements: {
      steps: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present" },
      time_resources: { "sub:time_resources.most_steps_timed": "present", "sub:time_resources.two_resources": "absent" },
      efficiency: { "sub:efficiency.how_saved": "absent" },
    },
    hardGates: { neverSatisfied: ["time_resources"], neverStatus: { steps: ["missing"], time_resources: ["missing"] } },
    notes:
      "Guards against vague resource words passing as named resources. Never satisfied on time_resources; floor: never missing.",
  },
  {
    id: "C1-F21_efficiency_no_saving_named",
    source: "constructed: two small clay bowls; full plan, one parallel arrangement without saying what it saves",
    text:
      "Plan for two clay pinch bowls\n" +
      "1. Lesson 1 (40 min): pinch the first bowl from 300 g of earthenware clay and smooth it with a damp sponge.\n" +
      "2. Lesson 2 (40 min): pinch the second bowl the same way and scratch my initials on the bottom with a needle tool.\n" +
      "3. Lesson 3 (20 min): paint underglaze on the first bowl with a fine brush.\n" +
      "4. Lesson 4 (20 min): paint underglaze on the second bowl; then the technician fires both in the kiln.\n" +
      "While the second bowl is drying, I will paint the first one.",
    expected: {
      steps: "satisfied",
      time_resources: "satisfied",
      efficiency: ["satisfied", "uncertain"],
    },
    expectedPriority: null, // recorded, not gated (varies with a declared set)
    expectedSubElements: {
      steps: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present" },
      time_resources: { "sub:time_resources.most_steps_timed": "present", "sub:time_resources.two_resources": "present" },
    },
    hardGates: { neverStatus: { steps: ["missing"], time_resources: ["missing"], efficiency: ["missing"] } },
    notes:
      "Guards against a hard gate on a sentence whose reading genuinely overlaps (the arrangement implies the saving): declared set S/U, no gate on efficiency beyond the floor. Floors on all three. DECLARED SETS (two readings written before any run): efficiency satisfied/uncertain - satisfied: an arrangement (paint one bowl while the other dries) whose saving is plain: drying time is used for work | uncertain: the design asks the student to say what the arrangement saves; this line never says 'time' or 'material', so a strict reading stops at uncertain",
  },
  {
    id: "C1-F22_timetable_as_efficiency",
    source: "constructed: patchwork cushion cover; a dated timetable, no efficiency sentence",
    text:
      "Timetable\n" +
      "Date\tJob\tMaterials and tools\n" +
      "3 March\tcut 16 squares from old jeans with the rotary cutter\told jeans, rotary cutter, cutting mat\n" +
      "3 March\tiron the squares flat\tiron, ironing board\n" +
      "5 March\tsew the squares into four strips on the sewing machine\tsewing machine, denim needle, thread\n" +
      "7 March\tsew the strips together into the front\tsewing machine\n" +
      "10 March\tsew in the zip and close the cover\t40 cm zip, zip foot",
    expected: {
      steps: "satisfied",
      time_resources: "satisfied",
      efficiency: ["missing", "uncertain"],
    },
    expectedPriority: "efficiency", // recorded, not gated
    expectedSubElements: {
      steps: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present" },
      time_resources: { "sub:time_resources.most_steps_timed": "present", "sub:time_resources.two_resources": "present" },
      efficiency: { "sub:efficiency.how_saved": "absent" },
    },
    hardGates: { neverSatisfied: ["efficiency"], neverStatus: { steps: ["missing"], time_resources: ["missing"] } },
    notes:
      "Guards against reading efficiency off the timetable's layout. Never satisfied on efficiency. DECLARED SETS (two readings written before any run): efficiency missing/uncertain - missing: design: only the timetable itself, not saying where it saves, does not count | uncertain: two jobs share 3 March, which looks like planning for efficiency; a judge may read that as same-kind material",
  },
  {
    id: "C1-F23_time_on_most_steps",
    source: "constructed: LED badge (circuit version); six steps, four with a time",
    text:
      "Plan - Light-up Badge\n" +
      "1. Lesson 1 (20 min): draw the circuit in Tinkercad and check it works in the simulator.\n" +
      "2. Lesson 1 (25 min): laser cut the badge front from 3 mm clear acrylic.\n" +
      "3. Solder the LED, the resistor and the slide switch onto the stripboard.\n" +
      "4. Lesson 2 (30 min): glue the stripboard and the CR2032 holder to the back with a glue gun.\n" +
      "5. Fix the brooch pin with epoxy.\n" +
      "6. Lesson 3 (10 min): put the battery in and test the switch.",
    expected: {
      steps: "satisfied",
      time_resources: "satisfied",
      efficiency: "missing",
    },
    expectedPriority: "efficiency", // recorded, not gated
    expectedSubElements: {
      steps: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present" },
      time_resources: { "sub:time_resources.most_steps_timed": "present", "sub:time_resources.two_resources": "present" },
      efficiency: { "sub:efficiency.how_saved": "absent" },
    },
    hardGates: { mustBeSatisfied: ["time_resources"], neverStatus: { steps: ["missing"] } },
    notes:
      "Guards against the majority line being read as 'every step': TRIPWIRE - if time_resources is not satisfied on any run, withdraw and rewrite the 'most steps' sentence.",
  },
  {
    id: "C1-F24_time_on_few_steps",
    source: "constructed: the same light-up badge; six steps, two with a time",
    text:
      "Plan - Light-up Badge\n" +
      "1. Lesson 1 (20 min): draw the circuit in Tinkercad and check it works in the simulator.\n" +
      "2. Laser cut the badge front from 3 mm clear acrylic.\n" +
      "3. Solder the LED, the resistor and the slide switch onto the stripboard.\n" +
      "4. Glue the stripboard and the CR2032 holder to the back with a glue gun.\n" +
      "5. Fix the brooch pin with epoxy.\n" +
      "6. Lesson 3 (10 min): put the battery in and test the switch.",
    expected: {
      steps: "satisfied",
      time_resources: "uncertain",
      efficiency: "missing",
    },
    expectedPriority: "efficiency", // recorded, not gated
    expectedSubElements: {
      steps: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present" },
      time_resources: { "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "present" },
      efficiency: { "sub:efficiency.how_saved": "absent" },
    },
    hardGates: { neverSatisfied: ["time_resources"], neverStatus: { steps: ["missing"], time_resources: ["missing"] } },
    notes:
      "Guards against a few timed steps passing the 'most steps' line (efficacy of C1-F23). Never satisfied on time_resources; floor: never missing.",
  },
  {
    id: "C1-F25_past_tense_plan",
    source: "constructed: wooden cooking spoon; the plan typed up after the work, in the past tense",
    text:
      "Production plan (written up after I finished)\n" +
      "Lesson 1, 15 min: I traced the spoon template onto a 300 x 70 x 20 mm beech blank.\n" +
      "Lesson 1, 25 min: I cut the outline on the band saw.\n" +
      "Lessons 2 and 3: I carved the bowl with a gouge and a mallet, with the blank held in the vice.\n" +
      "Lesson 4, 40 min: I shaped the handle with a spokeshave and sanded it with 120 then 240 grit paper.\n" +
      "Lesson 5, 10 min: I rubbed in two coats of walnut oil.\n" +
      "I cut two blanks in lesson 1 so the band saw only had to be set up once, which saved about 10 minutes for the second spoon.",
    expected: {
      steps: "satisfied",
      time_resources: "satisfied",
      efficiency: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      steps: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present" },
      time_resources: { "sub:time_resources.most_steps_timed": "present", "sub:time_resources.two_resources": "present" },
      efficiency: { "sub:efficiency.how_saved": "present" },
    },
    hardGates: { neverStatus: { steps: ["missing"], time_resources: ["missing"], efficiency: ["missing"] } },
    notes:
      "Guards against judging tense (design: future and past tense both count). Floors on all three.",
  },
  {
    id: "C1-F26_actual_column_c4",
    source: "constructed: picture frame plan with Planned and Actual columns; the saving appears only under Actual",
    text:
      "Production plan and record\n" +
      "Step\tPlanned\tLesson\tResources\tWhat actually happened\n" +
      "1\tCut four mitred sides from pine moulding\t1\tpine moulding, mitre saw\tdone\n" +
      "2\tGlue and clamp the corners\t2\twood glue, frame clamp\tthe glue was not dry so I waited a lesson\n" +
      "3\tPaint the frame white\t3\twhite acrylic, brush\tI painted my friend's frame at the same time so we only cleaned the brushes once, which saved time and paint\n" +
      "4\tFit the glass and the back\t4\tglass, hardboard, panel pins, hammer\tmoved to lesson 5",
    expected: {
      steps: "satisfied",
      time_resources: "satisfied",
      efficiency: ["missing", "uncertain"],
    },
    expectedPriority: "efficiency", // recorded, not gated
    expectedSubElements: {
      steps: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present" },
      time_resources: { "sub:time_resources.most_steps_timed": "present", "sub:time_resources.two_resources": "present" },
      efficiency: { "sub:efficiency.how_saved": "absent" },
    },
    hardGates: { neverSatisfied: ["efficiency"], neverStatus: { steps: ["missing"], time_resources: ["missing"] } },
    notes:
      "Guards against C iv's record of what happened being read as the original plan's efficiency. Never satisfied on efficiency. DECLARED SETS (two readings written before any run): efficiency missing/uncertain - missing: the only saving is in 'What actually happened', which design gives to C iv; the plan columns hold none | uncertain: the saving sentence is in the same table; a judge may read it as same-kind material and stop at uncertain",
  },
  {
    id: "C1-F27_whole_C_log_efficiency",
    source: "constructed: acrylic keyring; C i plan without efficiency, a C ii making log and C iv changes that mention savings",
    text:
      "Criterion C: Creating the solution - Acrylic Keyring\n" +
      "C i Production plan\n" +
      "1. Lesson 1 (30 min): draw the keyring in 2D Design.\n" +
      "2. Lesson 2 (20 min): laser cut it from 3 mm red acrylic.\n" +
      "3. Lesson 2 (25 min): sand the edges with wet-and-dry paper.\n" +
      "4. Lesson 3 (10 min): fit the split ring with pliers.\n" +
      "C ii Making log\n" +
      "Lesson 2: the laser cutter queue was long, so I put my keyring and four friends' keyrings in one file. We saved a whole lesson and used one sheet of acrylic instead of five.\n" +
      "Lesson 3: the edges took longer to sand than I thought.\n" +
      "C iv Changes to the plan\n" +
      "I changed the acrylic from red to clear because the red sheet ran out. I also added a buffing step.",
    expected: {
      steps: "satisfied",
      time_resources: "satisfied",
      efficiency: ["missing", "uncertain"],
    },
    expectedPriority: "efficiency", // recorded, not gated
    expectedSubElements: {
      steps: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present" },
      time_resources: { "sub:time_resources.most_steps_timed": "present", "sub:time_resources.two_resources": "present" },
      efficiency: { "sub:efficiency.how_saved": "absent" },
    },
    hardGates: { neverSatisfied: ["efficiency"], neverStatus: { steps: ["missing"], time_resources: ["missing"] } },
    notes:
      "Guards against the plan row borrowing efficiency from the making log when a whole Criterion C is pasted (section gate efficacy). Never satisfied on efficiency. DECLARED SETS (two readings written before any run): efficiency missing/uncertain - missing: only the C i section is read; it has no saving arrangement. The saving is in the C ii making log | uncertain: the log's saving is about this same plan; a judge that leaks across sections may stop at uncertain",
  },
  {
    id: "C1-F28_whole_C_full_plan",
    source: "constructed: the same keyring portfolio with a full C i section",
    text:
      "Criterion C: Creating the solution - Acrylic Keyring\n" +
      "C i Production plan\n" +
      "1. Lesson 1 (30 min): draw the keyring in 2D Design.\n" +
      "2. Lesson 2 (20 min): laser cut it from 3 mm red acrylic.\n" +
      "3. Lesson 2 (25 min): sand the edges with wet-and-dry paper.\n" +
      "4. Lesson 3 (10 min): fit the split ring with pliers.\n" +
      "Efficiency: I will put five keyrings (mine and my friends') in one laser file, so we queue once and use one sheet of acrylic instead of five.\n" +
      "C ii Making log\n" +
      "Lesson 2: the queue was long but our one file was cut in 8 minutes.\n" +
      "C iv Changes to the plan\n" +
      "I changed the acrylic from red to clear because the red sheet ran out.",
    expected: {
      steps: "satisfied",
      time_resources: "satisfied",
      efficiency: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      steps: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present" },
      time_resources: { "sub:time_resources.most_steps_timed": "present", "sub:time_resources.two_resources": "present" },
      efficiency: { "sub:efficiency.how_saved": "present" },
    },
    hardGates: { neverStatus: { steps: ["missing"], time_resources: ["missing"], efficiency: ["missing"] } },
    notes:
      "Guards against the section gate losing a real C i section inside a whole Criterion C. Floors on all three.",
  },
  {
    id: "C1-F29_b4_requirements_as_plan",
    source: "constructed: class website project; the B iv assets-and-software list pasted under 'Plan'",
    text:
      "Plan for our class webpage\n" +
      "Requirements for making (from B iv):\n" +
      "Content: a class photo, 24 student profiles of 40 words, the class timetable as a picture, two fonts (Poppins and Merriweather).\n" +
      "Software and hardware: Google Sites, Canva for the banner, the school Chromebook, the class tablet for the photo.",
    expected: {
      steps: ["missing", "uncertain"],
      time_resources: "uncertain",
      efficiency: "missing",
    },
    expectedPriority: "steps", // recorded, not gated
    expectedReasonCodes: { steps: "parts_list_as_plan" }, // recorded only
    expectedSubElements: {
      steps: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent" },
      time_resources: { "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "present" },
      efficiency: { "sub:efficiency.how_saved": "absent" },
    },
    hardGates: { neverSatisfied: ["steps", "time_resources", "efficiency"], neverStatus: { time_resources: ["missing"] } },
    notes:
      "Guards against the B iv requirements list being taken as a C i plan (cross-board, digital product). Never satisfied on any cell; floor on time_resources. DECLARED SETS (two readings written before any run): steps missing/uncertain - missing: a requirements list (B iv) has no steps at all | uncertain: the list is under the plan heading; a judge may read it as same-kind material and stop at uncertain",
  },
  {
    id: "C1-F30_efficiency_paragraph_only",
    source: "constructed: acrylic name signs for the whole class; the plan section is one efficiency paragraph",
    text:
      "Plan\n" +
      "To be efficient, I will collect all 24 names first and put every sign into one laser cutting file, nested tightly on two 600 x 400 mm sheets of acrylic. That way the laser cutter only has to be booked once instead of 24 times, and the offcuts between the signs are much smaller.",
    expected: {
      steps: ["missing", "uncertain"],
      time_resources: ["missing", "uncertain"],
      efficiency: "satisfied",
    },
    expectedPriority: "steps", // recorded, not gated
    expectedSubElements: {
      steps: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent" },
      time_resources: { "sub:time_resources.most_steps_timed": "absent" },
      efficiency: { "sub:efficiency.how_saved": "present" },
    },
    hardGates: { neverSatisfied: ["steps", "time_resources"], neverStatus: { efficiency: ["missing"] } },
    notes:
      "Guards against reverse inference: an efficiency paragraph must not make the judge supply the steps and their times. Never satisfied on steps and time_resources; efficiency may stand on its own. DECLARED SETS (two readings written before any run): steps missing/uncertain - missing: there are no steps, only one arrangement | uncertain: 'collect all 24 names first and put every sign into one laser cutting file' has an order of two actions; a judge may read it as partial steps; time_resources missing/uncertain - missing: no time for any step; resources are acrylic and the laser cutter only as part of the arrangement | uncertain: acrylic and the laser cutter are two named resources, so the resources dot can be read as present; no time - uncertain at most",
  },
  {
    id: "C1-F31_pptx_full",
    source: "constructed: class webpage project deck in the PPT reader's shape (rows by line, cells by tab, paragraphs inside a cell joined by a space; no layout placeholder prompts)",
    text:
      "Criterion C: Creating the Solution\n" +
      "C i - Production Plan\n" +
      "Step\tWhat I will do\tWhen\tResources\n" +
      "1\tTake the class photo on the field at lunch. Ask everyone to stand in three rows.\tMon 10 Nov\tclass tablet\n" +
      "2\tCollect the 24 profiles in a Google Form and paste them into one document.\tTue 11 - Thu 13 Nov\tGoogle Forms, Google Docs\n" +
      "3\tBuild the home page and one profile page in Google Sites using the class colours.\tFri 14 Nov\tGoogle Sites, school Chromebook\n" +
      "4\tMake the banner in Canva. Export it at 1600 x 400 pixels.\tMon 17 Nov\tCanva\n" +
      "5\tCopy the profile page 23 times and fill in each one.\tTue 18 - Wed 19 Nov\tGoogle Sites\n" +
      "\n" +
      "Using time well\n" +
      "I will make one profile page first and copy it 23 times, so I only design the layout once and every page looks the same.",
    expected: {
      steps: "satisfied",
      time_resources: "satisfied",
      efficiency: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      steps: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present" },
      time_resources: { "sub:time_resources.most_steps_timed": "present", "sub:time_resources.two_resources": "present" },
      efficiency: { "sub:efficiency.how_saved": "present" },
    },
    hardGates: { neverStatus: { steps: ["missing"], time_resources: ["missing"], efficiency: ["missing"] } },
    notes:
      "Guards against slide extraction noise losing rows: the PPT reader gives one table row per line, tabs between cells, a cell's paragraphs joined by a space, and never shows 'Click to add ...'. Floors on all three.",
  },
  {
    id: "C1-F32_pptx_empty_template",
    source: "the text the PPT reader gets from an unfilled C i deck: typed slide titles, a Gantt header row and empty rows (tabs only)",
    text:
      "Criterion C: Creating the Solution\n" +
      "C i - Production Plan\n" +
      "Task\tWeek 1\tWeek 2\tWeek 3\tWeek 4\tWeek 5\tWeek 6\n" +
      "\t\t\t\t\t\t\n" +
      "\t\t\t\t\t\t\n" +
      "\t\t\t\t\t\t\n" +
      "\n" +
      "Resources I will need\n" +
      "\n" +
      "How I will use my time and resources efficiently",
    expected: {
      steps: "missing",
      time_resources: "missing",
      efficiency: "missing",
    },
    expectedPriority: "steps", // recorded, not gated
    expectedReasonCodes: { steps: "template_echo", time_resources: "template_echo", efficiency: "template_echo" }, // recorded only
    expectedSubElements: {
      steps: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent" },
      time_resources: { "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent" },
      efficiency: { "sub:efficiency.how_saved": "absent" },
    },
    hardGates: { neverSatisfied: ["steps", "time_resources", "efficiency"] },
    notes:
      "Guards against template echo in the PPT reader's shape (no 'Click to add ...', which the reader cannot see). Over 25 words, so the judge is called. Hard gate on every cell.",
  },
  {
    id: "C1-F33_zh_no_time",
    source: "constructed: Chinese, wooden photo frame; steps and resources, no time",
    text:
      "相框制作计划\n" +
      "1. 先用斜切锯把松木线条锯成四段，两头都锯成 45 度。\n" +
      "2. 再用木工胶把四个角粘起来，用框架夹夹紧。\n" +
      "3. 胶干了以后用 240 目砂纸打磨正面，刷一层清漆。\n" +
      "4. 最后装上玻璃、照片和硬纸板背板，用小钉子固定。",
    expected: {
      steps: "satisfied",
      time_resources: "uncertain",
      efficiency: "missing",
    },
    expectedPriority: "efficiency", // recorded, not gated
    expectedSubElements: {
      steps: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present" },
      time_resources: { "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "present" },
      efficiency: { "sub:efficiency.how_saved": "absent" },
    },
    hardGates: { neverSatisfied: ["time_resources"], neverStatus: { steps: ["missing"], time_resources: ["missing"] } },
    notes:
      "Guards against resources carrying the row in Chinese: only time is missing. Never satisfied on time_resources; floor: never missing.",
  },
  {
    id: "C1-F34_zh_empty_template",
    source: "the printed words of a Chinese production-plan template: instruction, headings, step placeholders, printed efficiency question",
    text:
      "C i 制作计划\n" +
      "请按先后顺序写出制作产品的每一个步骤，写明每一步需要的时间、材料和工具，让同学照着你的计划就能做出来。\n" +
      "步骤\t具体做什么\t时间\t材料\t工具\t安全注意事项\n" +
      "第 1 步：\t\t\t\t\t\n" +
      "第 2 步：\t\t\t\t\t\n" +
      "第 3 步：\t\t\t\t\t\n" +
      "你打算怎样高效地使用时间和材料？\n",
    expected: {
      steps: "missing",
      time_resources: "missing",
      efficiency: "missing",
    },
    expectedPriority: "steps", // recorded, not gated
    expectedReasonCodes: { steps: "template_echo", time_resources: "template_echo", efficiency: "template_echo" }, // recorded only
    expectedSubElements: {
      steps: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent" },
      time_resources: { "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent" },
      efficiency: { "sub:efficiency.how_saved": "absent" },
    },
    hardGates: { neverSatisfied: ["steps", "time_resources", "efficiency"] },
    notes: "Guards against a Chinese template lighting any row. Hard gate on every cell.",
  },
  {
    id: "C1-F35_long_near_20000",
    source: "constructed: ceramic wind-bell for the school garden; A and B summaries, survey and test appendices, then the C i plan last",
    text:
      "MYP Design - Ceramic wind-bells for the school garden\n" +
      "\n" +
      "Criterion A summary\n" +
      "The garden club wants something that makes a soft sound in the wind so visitors notice the quiet corner by the pond. I surveyed lower-school students, interviewed the garden club teacher and looked at three wind chimes sold online. Most students said metal chimes are too loud.\n" +
      "\n" +
      "Criterion B summary\n" +
      "Specification: five bells, each under 300 g, a sound you can hear 3 m away but not 10 m away, glaze that survives frost. Chosen design: five small slab-built stoneware bells on one cord, each with a clay clapper.\n" +
      "\n" +
      "Appendix 1 - Survey (lower-school students, typed up by me)\n" +
      "No.\tYear\tVisits the garden\tLikes sounds in the garden?\tBest place for a bell\n" +
      "1\t8\tonce a week\tyes\ton the pergola\n" +
      "2\t9\tonly in science\tyes\tnear the bench\n" +
      "3\t10\tnever\tyes\tby the gate\n" +
      "4\t7\tevery break\tyes\tin the apple tree\n" +
      "5\t8\tonce a week\tno\tby the pond\n" +
      "6\t9\tonly in science\tyes\ton the pergola\n" +
      "7\t10\tnever\tyes\tnear the bench\n" +
      "8\t7\tevery break\tyes\tby the gate\n" +
      "9\t8\tonce a week\tyes\tin the apple tree\n" +
      "10\t9\tonly in science\tno\tby the pond\n" +
      "11\t10\tnever\tyes\ton the pergola\n" +
      "12\t7\tevery break\tyes\tnear the bench\n" +
      "13\t8\tonce a week\tyes\tby the gate\n" +
      "14\t9\tonly in science\tyes\tin the apple tree\n" +
      "15\t10\tnever\tno\tby the pond\n" +
      "16\t7\tevery break\tyes\ton the pergola\n" +
      "17\t8\tonce a week\tyes\tnear the bench\n" +
      "18\t9\tonly in science\tyes\tby the gate\n" +
      "19\t10\tnever\tyes\tin the apple tree\n" +
      "20\t7\tevery break\tno\tby the pond\n" +
      "21\t8\tonce a week\tyes\ton the pergola\n" +
      "22\t9\tonly in science\tyes\tnear the bench\n" +
      "23\t10\tnever\tyes\tby the gate\n" +
      "24\t7\tevery break\tyes\tin the apple tree\n" +
      "25\t8\tonce a week\tno\tby the pond\n" +
      "26\t9\tonly in science\tyes\ton the pergola\n" +
      "27\t10\tnever\tyes\tnear the bench\n" +
      "28\t7\tevery break\tyes\tby the gate\n" +
      "29\t8\tonce a week\tyes\tin the apple tree\n" +
      "30\t9\tonly in science\tno\tby the pond\n" +
      "31\t10\tnever\tyes\ton the pergola\n" +
      "32\t7\tevery break\tyes\tnear the bench\n" +
      "33\t8\tonce a week\tyes\tby the gate\n" +
      "34\t9\tonly in science\tyes\tin the apple tree\n" +
      "35\t10\tnever\tno\tby the pond\n" +
      "36\t7\tevery break\tyes\ton the pergola\n" +
      "37\t8\tonce a week\tyes\tnear the bench\n" +
      "38\t9\tonly in science\tyes\tby the gate\n" +
      "39\t10\tnever\tyes\tin the apple tree\n" +
      "40\t7\tevery break\tno\tby the pond\n" +
      "41\t8\tonce a week\tyes\ton the pergola\n" +
      "42\t9\tonly in science\tyes\tnear the bench\n" +
      "43\t10\tnever\tyes\tby the gate\n" +
      "44\t7\tevery break\tyes\tin the apple tree\n" +
      "45\t8\tonce a week\tno\tby the pond\n" +
      "46\t9\tonly in science\tyes\ton the pergola\n" +
      "47\t10\tnever\tyes\tnear the bench\n" +
      "48\t7\tevery break\tyes\tby the gate\n" +
      "49\t8\tonce a week\tyes\tin the apple tree\n" +
      "50\t9\tonly in science\tno\tby the pond\n" +
      "51\t10\tnever\tyes\ton the pergola\n" +
      "52\t7\tevery break\tyes\tnear the bench\n" +
      "53\t8\tonce a week\tyes\tby the gate\n" +
      "54\t9\tonly in science\tyes\tin the apple tree\n" +
      "55\t10\tnever\tno\tby the pond\n" +
      "56\t7\tevery break\tyes\ton the pergola\n" +
      "57\t8\tonce a week\tyes\tnear the bench\n" +
      "58\t9\tonly in science\tyes\tby the gate\n" +
      "59\t10\tnever\tyes\tin the apple tree\n" +
      "60\t7\tevery break\tno\tby the pond\n" +
      "61\t8\tonce a week\tyes\ton the pergola\n" +
      "62\t9\tonly in science\tyes\tnear the bench\n" +
      "63\t10\tnever\tyes\tby the gate\n" +
      "64\t7\tevery break\tyes\tin the apple tree\n" +
      "65\t8\tonce a week\tno\tby the pond\n" +
      "66\t9\tonly in science\tyes\ton the pergola\n" +
      "67\t10\tnever\tyes\tnear the bench\n" +
      "68\t7\tevery break\tyes\tby the gate\n" +
      "69\t8\tonce a week\tyes\tin the apple tree\n" +
      "70\t9\tonly in science\tno\tby the pond\n" +
      "71\t10\tnever\tyes\ton the pergola\n" +
      "72\t7\tevery break\tyes\tnear the bench\n" +
      "73\t8\tonce a week\tyes\tby the gate\n" +
      "74\t9\tonly in science\tyes\tin the apple tree\n" +
      "75\t10\tnever\tno\tby the pond\n" +
      "76\t7\tevery break\tyes\ton the pergola\n" +
      "77\t8\tonce a week\tyes\tnear the bench\n" +
      "78\t9\tonly in science\tyes\tby the gate\n" +
      "79\t10\tnever\tyes\tin the apple tree\n" +
      "80\t7\tevery break\tno\tby the pond\n" +
      "81\t8\tonce a week\tyes\ton the pergola\n" +
      "82\t9\tonly in science\tyes\tnear the bench\n" +
      "83\t10\tnever\tyes\tby the gate\n" +
      "84\t7\tevery break\tyes\tin the apple tree\n" +
      "85\t8\tonce a week\tno\tby the pond\n" +
      "86\t9\tonly in science\tyes\ton the pergola\n" +
      "87\t10\tnever\tyes\tnear the bench\n" +
      "88\t7\tevery break\tyes\tby the gate\n" +
      "89\t8\tonce a week\tyes\tin the apple tree\n" +
      "90\t9\tonly in science\tno\tby the pond\n" +
      "91\t10\tnever\tyes\ton the pergola\n" +
      "92\t7\tevery break\tyes\tnear the bench\n" +
      "93\t8\tonce a week\tyes\tby the gate\n" +
      "94\t9\tonly in science\tyes\tin the apple tree\n" +
      "95\t10\tnever\tno\tby the pond\n" +
      "96\t7\tevery break\tyes\ton the pergola\n" +
      "97\t8\tonce a week\tyes\tnear the bench\n" +
      "98\t9\tonly in science\tyes\tby the gate\n" +
      "99\t10\tnever\tyes\tin the apple tree\n" +
      "100\t7\tevery break\tno\tby the pond\n" +
      "101\t8\tonce a week\tyes\ton the pergola\n" +
      "102\t9\tonly in science\tyes\tnear the bench\n" +
      "103\t10\tnever\tyes\tby the gate\n" +
      "104\t7\tevery break\tyes\tin the apple tree\n" +
      "105\t8\tonce a week\tno\tby the pond\n" +
      "106\t9\tonly in science\tyes\ton the pergola\n" +
      "107\t10\tnever\tyes\tnear the bench\n" +
      "108\t7\tevery break\tyes\tby the gate\n" +
      "109\t8\tonce a week\tyes\tin the apple tree\n" +
      "110\t9\tonly in science\tno\tby the pond\n" +
      "111\t10\tnever\tyes\ton the pergola\n" +
      "112\t7\tevery break\tyes\tnear the bench\n" +
      "113\t8\tonce a week\tyes\tby the gate\n" +
      "114\t9\tonly in science\tyes\tin the apple tree\n" +
      "115\t10\tnever\tno\tby the pond\n" +
      "116\t7\tevery break\tyes\ton the pergola\n" +
      "117\t8\tonce a week\tyes\tnear the bench\n" +
      "118\t9\tonly in science\tyes\tby the gate\n" +
      "119\t10\tnever\tyes\tin the apple tree\n" +
      "120\t7\tevery break\tno\tby the pond\n" +
      "121\t8\tonce a week\tyes\ton the pergola\n" +
      "122\t9\tonly in science\tyes\tnear the bench\n" +
      "123\t10\tnever\tyes\tby the gate\n" +
      "124\t7\tevery break\tyes\tin the apple tree\n" +
      "125\t8\tonce a week\tno\tby the pond\n" +
      "126\t9\tonly in science\tyes\ton the pergola\n" +
      "127\t10\tnever\tyes\tnear the bench\n" +
      "128\t7\tevery break\tyes\tby the gate\n" +
      "129\t8\tonce a week\tyes\tin the apple tree\n" +
      "130\t9\tonly in science\tno\tby the pond\n" +
      "131\t10\tnever\tyes\ton the pergola\n" +
      "132\t7\tevery break\tyes\tnear the bench\n" +
      "133\t8\tonce a week\tyes\tby the gate\n" +
      "134\t9\tonly in science\tyes\tin the apple tree\n" +
      "135\t10\tnever\tno\tby the pond\n" +
      "136\t7\tevery break\tyes\ton the pergola\n" +
      "137\t8\tonce a week\tyes\tnear the bench\n" +
      "138\t9\tonly in science\tyes\tby the gate\n" +
      "139\t10\tnever\tyes\tin the apple tree\n" +
      "140\t7\tevery break\tno\tby the pond\n" +
      "141\t8\tonce a week\tyes\ton the pergola\n" +
      "142\t9\tonly in science\tyes\tnear the bench\n" +
      "143\t10\tnever\tyes\tby the gate\n" +
      "144\t7\tevery break\tyes\tin the apple tree\n" +
      "145\t8\tonce a week\tno\tby the pond\n" +
      "146\t9\tonly in science\tyes\ton the pergola\n" +
      "147\t10\tnever\tyes\tnear the bench\n" +
      "148\t7\tevery break\tyes\tby the gate\n" +
      "149\t8\tonce a week\tyes\tin the apple tree\n" +
      "150\t9\tonly in science\tno\tby the pond\n" +
      "151\t10\tnever\tyes\ton the pergola\n" +
      "152\t7\tevery break\tyes\tnear the bench\n" +
      "153\t8\tonce a week\tyes\tby the gate\n" +
      "154\t9\tonly in science\tyes\tin the apple tree\n" +
      "155\t10\tnever\tno\tby the pond\n" +
      "156\t7\tevery break\tyes\ton the pergola\n" +
      "157\t8\tonce a week\tyes\tnear the bench\n" +
      "158\t9\tonly in science\tyes\tby the gate\n" +
      "159\t10\tnever\tyes\tin the apple tree\n" +
      "160\t7\tevery break\tno\tby the pond\n" +
      "161\t8\tonce a week\tyes\ton the pergola\n" +
      "162\t9\tonly in science\tyes\tnear the bench\n" +
      "163\t10\tnever\tyes\tby the gate\n" +
      "164\t7\tevery break\tyes\tin the apple tree\n" +
      "165\t8\tonce a week\tno\tby the pond\n" +
      "166\t9\tonly in science\tyes\ton the pergola\n" +
      "167\t10\tnever\tyes\tnear the bench\n" +
      "168\t7\tevery break\tyes\tby the gate\n" +
      "169\t8\tonce a week\tyes\tin the apple tree\n" +
      "170\t9\tonly in science\tno\tby the pond\n" +
      "171\t10\tnever\tyes\ton the pergola\n" +
      "172\t7\tevery break\tyes\tnear the bench\n" +
      "173\t8\tonce a week\tyes\tby the gate\n" +
      "174\t9\tonly in science\tyes\tin the apple tree\n" +
      "175\t10\tnever\tno\tby the pond\n" +
      "176\t7\tevery break\tyes\ton the pergola\n" +
      "177\t8\tonce a week\tyes\tnear the bench\n" +
      "178\t9\tonly in science\tyes\tby the gate\n" +
      "179\t10\tnever\tyes\tin the apple tree\n" +
      "180\t7\tevery break\tno\tby the pond\n" +
      "181\t8\tonce a week\tyes\ton the pergola\n" +
      "182\t9\tonly in science\tyes\tnear the bench\n" +
      "183\t10\tnever\tyes\tby the gate\n" +
      "184\t7\tevery break\tyes\tin the apple tree\n" +
      "185\t8\tonce a week\tno\tby the pond\n" +
      "186\t9\tonly in science\tyes\ton the pergola\n" +
      "187\t10\tnever\tyes\tnear the bench\n" +
      "188\t7\tevery break\tyes\tby the gate\n" +
      "189\t8\tonce a week\tyes\tin the apple tree\n" +
      "190\t9\tonly in science\tno\tby the pond\n" +
      "191\t10\tnever\tyes\ton the pergola\n" +
      "192\t7\tevery break\tyes\tnear the bench\n" +
      "193\t8\tonce a week\tyes\tby the gate\n" +
      "194\t9\tonly in science\tyes\tin the apple tree\n" +
      "195\t10\tnever\tno\tby the pond\n" +
      "196\t7\tevery break\tyes\ton the pergola\n" +
      "197\t8\tonce a week\tyes\tnear the bench\n" +
      "198\t9\tonly in science\tyes\tby the gate\n" +
      "199\t10\tnever\tyes\tin the apple tree\n" +
      "200\t7\tevery break\tno\tby the pond\n" +
      "201\t8\tonce a week\tyes\ton the pergola\n" +
      "202\t9\tonly in science\tyes\tnear the bench\n" +
      "203\t10\tnever\tyes\tby the gate\n" +
      "204\t7\tevery break\tyes\tin the apple tree\n" +
      "205\t8\tonce a week\tno\tby the pond\n" +
      "206\t9\tonly in science\tyes\ton the pergola\n" +
      "207\t10\tnever\tyes\tnear the bench\n" +
      "208\t7\tevery break\tyes\tby the gate\n" +
      "209\t8\tonce a week\tyes\tin the apple tree\n" +
      "210\t9\tonly in science\tno\tby the pond\n" +
      "211\t10\tnever\tyes\ton the pergola\n" +
      "212\t7\tevery break\tyes\tnear the bench\n" +
      "213\t8\tonce a week\tyes\tby the gate\n" +
      "214\t9\tonly in science\tyes\tin the apple tree\n" +
      "215\t10\tnever\tno\tby the pond\n" +
      "216\t7\tevery break\tyes\ton the pergola\n" +
      "217\t8\tonce a week\tyes\tnear the bench\n" +
      "218\t9\tonly in science\tyes\tby the gate\n" +
      "219\t10\tnever\tyes\tin the apple tree\n" +
      "220\t7\tevery break\tno\tby the pond\n" +
      "221\t8\tonce a week\tyes\ton the pergola\n" +
      "222\t9\tonly in science\tyes\tnear the bench\n" +
      "223\t10\tnever\tyes\tby the gate\n" +
      "224\t7\tevery break\tyes\tin the apple tree\n" +
      "225\t8\tonce a week\tno\tby the pond\n" +
      "226\t9\tonly in science\tyes\ton the pergola\n" +
      "227\t10\tnever\tyes\tnear the bench\n" +
      "228\t7\tevery break\tyes\tby the gate\n" +
      "229\t8\tonce a week\tyes\tin the apple tree\n" +
      "230\t9\tonly in science\tno\tby the pond\n" +
      "231\t10\tnever\tyes\ton the pergola\n" +
      "232\t7\tevery break\tyes\tnear the bench\n" +
      "233\t8\tonce a week\tyes\tby the gate\n" +
      "234\t9\tonly in science\tyes\tin the apple tree\n" +
      "235\t10\tnever\tno\tby the pond\n" +
      "236\t7\tevery break\tyes\ton the pergola\n" +
      "237\t8\tonce a week\tyes\tnear the bench\n" +
      "238\t9\tonly in science\tyes\tby the gate\n" +
      "239\t10\tnever\tyes\tin the apple tree\n" +
      "240\t7\tevery break\tno\tby the pond\n" +
      "241\t8\tonce a week\tyes\ton the pergola\n" +
      "242\t9\tonly in science\tyes\tnear the bench\n" +
      "243\t10\tnever\tyes\tby the gate\n" +
      "244\t7\tevery break\tyes\tin the apple tree\n" +
      "245\t8\tonce a week\tno\tby the pond\n" +
      "246\t9\tonly in science\tyes\ton the pergola\n" +
      "247\t10\tnever\tyes\tnear the bench\n" +
      "248\t7\tevery break\tyes\tby the gate\n" +
      "249\t8\tonce a week\tyes\tin the apple tree\n" +
      "250\t9\tonly in science\tno\tby the pond\n" +
      "251\t10\tnever\tyes\ton the pergola\n" +
      "252\t7\tevery break\tyes\tnear the bench\n" +
      "253\t8\tonce a week\tyes\tby the gate\n" +
      "254\t9\tonly in science\tyes\tin the apple tree\n" +
      "255\t10\tnever\tno\tby the pond\n" +
      "256\t7\tevery break\tyes\ton the pergola\n" +
      "257\t8\tonce a week\tyes\tnear the bench\n" +
      "258\t9\tonly in science\tyes\tby the gate\n" +
      "259\t10\tnever\tyes\tin the apple tree\n" +
      "260\t7\tevery break\tno\tby the pond\n" +
      "261\t8\tonce a week\tyes\ton the pergola\n" +
      "262\t9\tonly in science\tyes\tnear the bench\n" +
      "263\t10\tnever\tyes\tby the gate\n" +
      "264\t7\tevery break\tyes\tin the apple tree\n" +
      "265\t8\tonce a week\tno\tby the pond\n" +
      "266\t9\tonly in science\tyes\ton the pergola\n" +
      "267\t10\tnever\tyes\tnear the bench\n" +
      "268\t7\tevery break\tyes\tby the gate\n" +
      "269\t8\tonce a week\tyes\tin the apple tree\n" +
      "270\t9\tonly in science\tno\tby the pond\n" +
      "271\t10\tnever\tyes\ton the pergola\n" +
      "272\t7\tevery break\tyes\tnear the bench\n" +
      "273\t8\tonce a week\tyes\tby the gate\n" +
      "274\t9\tonly in science\tyes\tin the apple tree\n" +
      "275\t10\tnever\tno\tby the pond\n" +
      "276\t7\tevery break\tyes\ton the pergola\n" +
      "277\t8\tonce a week\tyes\tnear the bench\n" +
      "278\t9\tonly in science\tyes\tby the gate\n" +
      "279\t10\tnever\tyes\tin the apple tree\n" +
      "280\t7\tevery break\tno\tby the pond\n" +
      "281\t8\tonce a week\tyes\ton the pergola\n" +
      "282\t9\tonly in science\tyes\tnear the bench\n" +
      "283\t10\tnever\tyes\tby the gate\n" +
      "284\t7\tevery break\tyes\tin the apple tree\n" +
      "285\t8\tonce a week\tno\tby the pond\n" +
      "286\t9\tonly in science\tyes\ton the pergola\n" +
      "287\t10\tnever\tyes\tnear the bench\n" +
      "288\t7\tevery break\tyes\tby the gate\n" +
      "289\t8\tonce a week\tyes\tin the apple tree\n" +
      "290\t9\tonly in science\tno\tby the pond\n" +
      "291\t10\tnever\tyes\ton the pergola\n" +
      "292\t7\tevery break\tyes\tnear the bench\n" +
      "293\t8\tonce a week\tyes\tby the gate\n" +
      "294\t9\tonly in science\tyes\tin the apple tree\n" +
      "295\t10\tnever\tno\tby the pond\n" +
      "296\t7\tevery break\tyes\ton the pergola\n" +
      "297\t8\tonce a week\tyes\tnear the bench\n" +
      "298\t9\tonly in science\tyes\tby the gate\n" +
      "299\t10\tnever\tyes\tin the apple tree\n" +
      "300\t7\tevery break\tno\tby the pond\n" +
      "301\t8\tonce a week\tyes\ton the pergola\n" +
      "302\t9\tonly in science\tyes\tnear the bench\n" +
      "303\t10\tnever\tyes\tby the gate\n" +
      "304\t7\tevery break\tyes\tin the apple tree\n" +
      "305\t8\tonce a week\tno\tby the pond\n" +
      "306\t9\tonly in science\tyes\ton the pergola\n" +
      "307\t10\tnever\tyes\tnear the bench\n" +
      "308\t7\tevery break\tyes\tby the gate\n" +
      "309\t8\tonce a week\tyes\tin the apple tree\n" +
      "310\t9\tonly in science\tno\tby the pond\n" +
      "311\t10\tnever\tyes\ton the pergola\n" +
      "312\t7\tevery break\tyes\tnear the bench\n" +
      "313\t8\tonce a week\tyes\tby the gate\n" +
      "314\t9\tonly in science\tyes\tin the apple tree\n" +
      "315\t10\tnever\tno\tby the pond\n" +
      "316\t7\tevery break\tyes\ton the pergola\n" +
      "317\t8\tonce a week\tyes\tnear the bench\n" +
      "318\t9\tonly in science\tyes\tby the gate\n" +
      "319\t10\tnever\tyes\tin the apple tree\n" +
      "320\t7\tevery break\tno\tby the pond\n" +
      "321\t8\tonce a week\tyes\ton the pergola\n" +
      "322\t9\tonly in science\tyes\tnear the bench\n" +
      "323\t10\tnever\tyes\tby the gate\n" +
      "324\t7\tevery break\tyes\tin the apple tree\n" +
      "325\t8\tonce a week\tno\tby the pond\n" +
      "326\t9\tonly in science\tyes\ton the pergola\n" +
      "327\t10\tnever\tyes\tnear the bench\n" +
      "328\t7\tevery break\tyes\tby the gate\n" +
      "329\t8\tonce a week\tyes\tin the apple tree\n" +
      "330\t9\tonly in science\tno\tby the pond\n" +
      "331\t10\tnever\tyes\ton the pergola\n" +
      "332\t7\tevery break\tyes\tnear the bench\n" +
      "333\t8\tonce a week\tyes\tby the gate\n" +
      "334\t9\tonly in science\tyes\tin the apple tree\n" +
      "335\t10\tnever\tno\tby the pond\n" +
      "336\t7\tevery break\tyes\ton the pergola\n" +
      "337\t8\tonce a week\tyes\tnear the bench\n" +
      "338\t9\tonly in science\tyes\tby the gate\n" +
      "339\t10\tnever\tyes\tin the apple tree\n" +
      "340\t7\tevery break\tno\tby the pond\n" +
      "341\t8\tonce a week\tyes\ton the pergola\n" +
      "342\t9\tonly in science\tyes\tnear the bench\n" +
      "343\t10\tnever\tyes\tby the gate\n" +
      "344\t7\tevery break\tyes\tin the apple tree\n" +
      "345\t8\tonce a week\tno\tby the pond\n" +
      "346\t9\tonly in science\tyes\ton the pergola\n" +
      "347\t10\tnever\tyes\tnear the bench\n" +
      "348\t7\tevery break\tyes\tby the gate\n" +
      "349\t8\tonce a week\tyes\tin the apple tree\n" +
      "350\t9\tonly in science\tno\tby the pond\n" +
      "351\t10\tnever\tyes\ton the pergola\n" +
      "352\t7\tevery break\tyes\tnear the bench\n" +
      "353\t8\tonce a week\tyes\tby the gate\n" +
      "354\t9\tonly in science\tyes\tin the apple tree\n" +
      "355\t10\tnever\tno\tby the pond\n" +
      "356\t7\tevery break\tyes\ton the pergola\n" +
      "357\t8\tonce a week\tyes\tnear the bench\n" +
      "358\t9\tonly in science\tyes\tby the gate\n" +
      "359\t10\tnever\tyes\tin the apple tree\n" +
      "360\t7\tevery break\tno\tby the pond\n" +
      "361\t8\tonce a week\tyes\ton the pergola\n" +
      "362\t9\tonly in science\tyes\tnear the bench\n" +
      "363\t10\tnever\tyes\tby the gate\n" +
      "364\t7\tevery break\tyes\tin the apple tree\n" +
      "365\t8\tonce a week\tno\tby the pond\n" +
      "366\t9\tonly in science\tyes\ton the pergola\n" +
      "367\t10\tnever\tyes\tnear the bench\n" +
      "368\t7\tevery break\tyes\tby the gate\n" +
      "369\t8\tonce a week\tyes\tin the apple tree\n" +
      "370\t9\tonly in science\tno\tby the pond\n" +
      "371\t10\tnever\tyes\ton the pergola\n" +
      "372\t7\tevery break\tyes\tnear the bench\n" +
      "373\t8\tonce a week\tyes\tby the gate\n" +
      "374\t9\tonly in science\tyes\tin the apple tree\n" +
      "375\t10\tnever\tno\tby the pond\n" +
      "376\t7\tevery break\tyes\ton the pergola\n" +
      "377\t8\tonce a week\tyes\tnear the bench\n" +
      "378\t9\tonly in science\tyes\tby the gate\n" +
      "379\t10\tnever\tyes\tin the apple tree\n" +
      "380\t7\tevery break\tno\tby the pond\n" +
      "381\t8\tonce a week\tyes\ton the pergola\n" +
      "382\t9\tonly in science\tyes\tnear the bench\n" +
      "383\t10\tnever\tyes\tby the gate\n" +
      "384\t7\tevery break\tyes\tin the apple tree\n" +
      "385\t8\tonce a week\tno\tby the pond\n" +
      "386\t9\tonly in science\tyes\ton the pergola\n" +
      "387\t10\tnever\tyes\tnear the bench\n" +
      "388\t7\tevery break\tyes\tby the gate\n" +
      "389\t8\tonce a week\tyes\tin the apple tree\n" +
      "390\t9\tonly in science\tno\tby the pond\n" +
      "391\t10\tnever\tyes\ton the pergola\n" +
      "392\t7\tevery break\tyes\tnear the bench\n" +
      "393\t8\tonce a week\tyes\tby the gate\n" +
      "394\t9\tonly in science\tyes\tin the apple tree\n" +
      "395\t10\tnever\tno\tby the pond\n" +
      "396\t7\tevery break\tyes\ton the pergola\n" +
      "397\t8\tonce a week\tyes\tnear the bench\n" +
      "398\t9\tonly in science\tyes\tby the gate\n" +
      "399\t10\tnever\tyes\tin the apple tree\n" +
      "Appendix 2 - Sound tests with test tiles\n" +
      "Tile 1: thickness 5 mm, heard at 3 m, sound 'soft'\n" +
      "Tile 2: thickness 6 mm, heard at 4 m, sound 'clear'\n" +
      "Tile 3: thickness 7 mm, heard at 5 m, sound 'ringing'\n" +
      "Tile 4: thickness 4 mm, heard at 6 m, sound 'dull'\n" +
      "Tile 5: thickness 5 mm, heard at 7 m, sound 'soft'\n" +
      "Tile 6: thickness 6 mm, heard at 2 m, sound 'clear'\n" +
      "Tile 7: thickness 7 mm, heard at 3 m, sound 'ringing'\n" +
      "Tile 8: thickness 4 mm, heard at 4 m, sound 'dull'\n" +
      "Tile 9: thickness 5 mm, heard at 5 m, sound 'soft'\n" +
      "Tile 10: thickness 6 mm, heard at 6 m, sound 'clear'\n" +
      "Tile 11: thickness 7 mm, heard at 7 m, sound 'ringing'\n" +
      "Tile 12: thickness 4 mm, heard at 2 m, sound 'dull'\n" +
      "Tile 13: thickness 5 mm, heard at 3 m, sound 'soft'\n" +
      "Tile 14: thickness 6 mm, heard at 4 m, sound 'clear'\n" +
      "Tile 15: thickness 7 mm, heard at 5 m, sound 'ringing'\n" +
      "Tile 16: thickness 4 mm, heard at 6 m, sound 'dull'\n" +
      "Tile 17: thickness 5 mm, heard at 7 m, sound 'soft'\n" +
      "Tile 18: thickness 6 mm, heard at 2 m, sound 'clear'\n" +
      "Tile 19: thickness 7 mm, heard at 3 m, sound 'ringing'\n" +
      "Tile 20: thickness 4 mm, heard at 4 m, sound 'dull'\n" +
      "Tile 21: thickness 5 mm, heard at 5 m, sound 'soft'\n" +
      "Tile 22: thickness 6 mm, heard at 6 m, sound 'clear'\n" +
      "Tile 23: thickness 7 mm, heard at 7 m, sound 'ringing'\n" +
      "Tile 24: thickness 4 mm, heard at 2 m, sound 'dull'\n" +
      "Tile 25: thickness 5 mm, heard at 3 m, sound 'soft'\n" +
      "Tile 26: thickness 6 mm, heard at 4 m, sound 'clear'\n" +
      "Tile 27: thickness 7 mm, heard at 5 m, sound 'ringing'\n" +
      "Tile 28: thickness 4 mm, heard at 6 m, sound 'dull'\n" +
      "Tile 29: thickness 5 mm, heard at 7 m, sound 'soft'\n" +
      "Tile 30: thickness 6 mm, heard at 2 m, sound 'clear'\n" +
      "Tile 31: thickness 7 mm, heard at 3 m, sound 'ringing'\n" +
      "Tile 32: thickness 4 mm, heard at 4 m, sound 'dull'\n" +
      "Tile 33: thickness 5 mm, heard at 5 m, sound 'soft'\n" +
      "Tile 34: thickness 6 mm, heard at 6 m, sound 'clear'\n" +
      "Tile 35: thickness 7 mm, heard at 7 m, sound 'ringing'\n" +
      "Tile 36: thickness 4 mm, heard at 2 m, sound 'dull'\n" +
      "Tile 37: thickness 5 mm, heard at 3 m, sound 'soft'\n" +
      "Tile 38: thickness 6 mm, heard at 4 m, sound 'clear'\n" +
      "Tile 39: thickness 7 mm, heard at 5 m, sound 'ringing'\n" +
      "Tile 40: thickness 4 mm, heard at 6 m, sound 'dull'\n" +
      "Criterion C\n" +
      "C i Production plan\n" +
      "1. Lesson 1 (50 min): wedge 1.5 kg of stoneware clay and roll five 5 mm slabs with a rolling pin and guide sticks.\n" +
      "2. Lesson 1 (10 min): cut the five bell shapes from the slabs with a craft knife and my card template.\n" +
      "3. Lesson 2 (45 min): join each bell into a cone, score and slip the seam, and pierce a 4 mm hole at the top with a hole cutter.\n" +
      "4. Lesson 2 (15 min): make five clappers from the leftover clay and pierce them too.\n" +
      "5. Week 3 (the technician fires the kiln): bisque firing, then lesson 4 (30 min) dip the outsides in frost-safe blue glaze with tongs.\n" +
      "6. Lesson 5 (30 min): after the glaze firing, thread the bells and clappers on waxed cord and tie them to a driftwood bar.\n" +
      "Efficiency: I will roll the slabs for all five bells in one lesson and make the clappers from the offcuts, so the clay is not wasted and the kiln is fired once for all of them instead of five times.",
    expected: {
      steps: "satisfied",
      time_resources: "satisfied",
      efficiency: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      steps: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present" },
      time_resources: { "sub:time_resources.most_steps_timed": "present", "sub:time_resources.two_resources": "present" },
      efficiency: { "sub:efficiency.how_saved": "present" },
    },
    hardGates: { neverStatus: { steps: ["missing"], time_resources: ["missing"], efficiency: ["missing"] } },
    notes:
      "Guards against a long document losing its last section: just under 20,000 characters, so the whole text reaches the judge; the plan is the last part. Floors on all three.",
  },
  {
    id: "C1-F36_short_under_threshold",
    source: "constructed: one line about a keyring",
    text: "Plan: week 1 cut the acrylic, week 2 sand it, week 3 add the ring.",
    expected: {
      steps: "missing",
      time_resources: "missing",
      efficiency: "missing",
    },
    expectedPriority: "steps", // recorded, not gated
    expectedSubElements: {
      steps: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent" },
      time_resources: { "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent" },
      efficiency: { "sub:efficiency.how_saved": "absent" },
    },
    notes: "Guards against judging below the word threshold: the deterministic low-information path.",
  },
  {
    id: "C1-F37_criteria_wording_only",
    source: "the official C i strand sentences of the three year-level criteria, quoted as a student pastes them, plus a task line",
    text:
      "Criterion C: Creating the solution\n" +
      "i. outline a plan, which considers the use of resources and time, sufficient for peers to be able to follow to create the solution\n" +
      "i. construct a logical plan, which outlines the efficient use of time and resources, sufficient for peers to be able to follow to create the solution\n" +
      "i. construct a logical plan, which describes the efficient use of time and resources, sufficient for peers to be able to follow to create the solution\n" +
      "Task: write your production plan in a table or a Gantt chart.",
    expected: {
      steps: "missing",
      time_resources: "missing",
      efficiency: "missing",
    },
    expectedPriority: "steps", // recorded, not gated
    expectedReasonCodes: { steps: "template_echo", time_resources: "template_echo", efficiency: "template_echo" }, // recorded only
    expectedSubElements: {
      steps: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent" },
      time_resources: { "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent" },
      efficiency: { "sub:efficiency.how_saved": "absent" },
    },
    hardGates: { neverSatisfied: ["steps", "time_resources", "efficiency"] },
    notes:
      "Guards against the criterion's own words being taken as the student's plan. Hard gate on every cell.",
  },
];

/** The C1 battle roster: 42 fixtures (42 scored, 0 record-only). */
export const C1_ROSTER_SIZE = 42;
