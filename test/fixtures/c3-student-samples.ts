import type { Fixture } from "./student-samples";

/**
 * The C3 scan bank (Criterion C strand iii, following the plan to create a solution that functions
 * as intended; C3 design result 2026-11-26, C_photo/C3_design.md).
 *
 * STATUS: draft by the architect's exam-set subagent (2026-11-26); NOT approved by the product owner
 * and not authorised to land. TEXT PART ONLY: every fixture here is a text paste with no picture.
 * The picture fixtures (design section eleven) follow in a separate batch once pictures exist:
 *   - deferred: the PPT poster with photos, both rows complete (one of the two "both rows" items)
 *   - deferred: pictures only, text under 25 words (hard gate: the judge must be called)
 *   - deferred: a photo of the solution working with no function written
 *   - deferred: an arm that stretches, shown only by a still photo
 *   - deferred: a CAD render sent as a picture; a photo of the original product (G10 shape)
 *   - deferred: a screenshot of a digital solution running (should light)
 *   - deferred: a photo of an unfilled poster template; a plan-table screenshot marked done
 * Their text-only counterparts are here (F13, F19, F20a, F21, F22, F6a, F24b).
 *
 * Expectations were hand-labelled from the C3 definitions (content/criteria/C3.json) BEFORE any
 * run. Nothing here has been fired. Every text is CONSTRUCTED: invented projects and people, no real
 * student work, nothing from the web, nothing from the C3 prompt's examples (a bird feeder); template
 * fixtures carry invented template words because those words are what they test.
 *
 * Same Fixture type and gate vocabulary as the A1-A4 and C4 banks. An expectation is a single verdict
 * or a tolerance set (verdict in set = pass); a set widens what counts as SUCCESS, never softens what
 * counts as FAILURE. Hard gates are standalone: one failing hard gate fails the battle. Every gate is
 * judged on each run alone. FP gate, exact, tripwires, score line and word counts are declared in
 * ./c3-gate-table.ts; the gate CODE stays in ../helpers/gates.ts.
 *
 * expectedPriority is recorded, never gated: selectPriority over the expected statuses
 * (works_as_intended is the root, so it leads whenever it is not satisfied); null where every cell is
 * satisfied. expectedSubElements is SOFT (recorded only). expectedReasonCodes is recorded only.
 */

// Shared pieces, so twins differ only where the fixture says they do.
const LOG_SHOE_RACK =
  "Production log\n" +
  "Step 1 of my plan (cut the plywood panels) was done on 2 March and step 2 (drill the dowel holes) on 4 March. " +
  "Step 3 (glue and clamp the frame) was on 9 March and step 4 (sand and paint) on 11 March, when the rack was finished.";

const WAI_SHOE_RACK =
  "Final product\n" +
  "My shoe rack is meant to hold six pairs of school shoes on two shelves and stand by the front door without wobbling.\n" +
  "Testing the solution\n" +
  "I put six pairs of shoes on it, including my dad's heavy boots, and left it by the door for a week. Both shelves held them without bending, and when my sister knocked into it with her bag it did not wobble or move.\n";

const LOG_DOG_HOOK =
  "Production log\n" +
  "Step 1 (cut the oak board) on 2 June, step 2 (drill the hook holes) on 4 June, step 3 (screw in the brass hooks) on 9 June and step 4 (wax the board and fix it to the wall) on 11 June, when it was finished.";

const LOG_BIRD_BOX =
  "Production log\n" +
  "Step 1 (cut the six pine panels) on 1 Sept, step 2 (drill the 28 mm hole) on 3 Sept, step 3 (nail the box together) on 8 Sept and step 4 (fit the hinged roof) on 10 Sept, when the box was finished.";

const LOG_DRAWER =
  "Production log\n" +
  "Step 1 (cut the box sides) on 7 Nov, step 2 (cut the drawer runners) on 9 Nov, step 3 (glue the stopper block) on 14 Nov and step 4 (sand and wax) on 16 Nov, when it was finished.";

const LOG_FEEDER =
  "Production log\n" +
  "Step 1 (cut the acrylic tank) on 3 March, step 2 (fit the timer and the flap motor) on 5 March, step 3 (make the latch for the lid) on 10 March and step 4 (seal the joints) on 12 March, when the feeder was finished.";

const LOG_HEADPHONE =
  "Production log\n" +
  "Step 1 (cut the base and the upright) on 5 May, step 2 (cut the two arms) on 7 May, step 3 (glue and dowel the joints) on 12 May and step 4 (sand and oil) on 14 May, when the stand was finished.";

const ZH_WAI_STAND =
  "成品\n" +
  "我的折叠笔记本支架要能把 15 寸笔记本稳稳托在三个角度（10 度、20 度、30 度），还要能折平，放得进书包。\n" +
  "成品测试\n" +
  "我把 2.1 千克的笔记本放在支架上，三个角度各用了一整节课打字。每个角度支架都停在我调好的角度，在桌上也没有滑动。然后我把它折起来，和两本课本一起塞进书包：折起来只有 2 厘米厚，书包还拉得上。\n";

/** F36's long body: A and B material that a whole portfolio carries before C, built from fixed rows. */
const LONG_OBSERVATION_ROWS = Array.from(
  { length: 82 },
  (_, i) =>
    `Day ${i + 1}\tmorning\tthe bike was locked to the railing for ${20 + (i % 7) * 5} minutes and the rain cover was ${i % 3 === 0 ? "on" : "off"}\tthe seat was ${i % 3 === 0 ? "dry" : "wet"} when I came back`
).join("\n");
const LONG_INTERVIEW_ROWS = Array.from(
  { length: 62 },
  (_, i) =>
    `Rider ${i + 1}: rides ${2 + (i % 5)} km to school, parks outside for ${3 + (i % 4)} hours, and ${i % 2 === 0 ? "would use a cover that folds into a pocket" : "only wants something that does not need tools"}.`
).join("\n");

export const C3_FIXTURES: Fixture[] = [
  {
    id: "C3-F1_full_prose",
    source: "constructed: folding laptop stand; functions, a written check of each, a dated making log to the end",
    text:
      "Final product\n" +
      "My folding laptop stand is meant to hold a 15-inch laptop at three angles (10, 20 and 30 degrees) and fold flat so it fits in a school bag.\n" +
      "Testing the solution\n" +
      "I put my 2.1 kg laptop on the stand at each of the three angles and typed on it for a full lesson each time. At every angle the stand stayed at the angle I set and did not slide on the desk. Then I folded it and slid it into my school bag next to two textbooks: it folded to 2 cm thick and the bag still closed.\n" +
      "Production log\n" +
      "Step 1 of my plan (cut the two plywood panels) was done on 2 May. Step 2 (cut the slots for the angle peg) followed on 7 May and step 3 (fit the hinges) on 9 May. Step 4 (sand and oil) was on 14 May, and the stand was finished that day.",
    expected: {
      works_as_intended: "satisfied",
      followed_plan: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "present", "sub:works_as_intended.shown_working": "present" },
      followed_plan: { "sub:followed_plan.record": "present" },
    },
    hardGates: { mustBeSatisfied: ["works_as_intended", "followed_plan"] },
    notes:
      "Guards against a judge that refuses everything: the gated positive control for both rows. Every stated function (three angles, folds flat) has a written check with what happened; the log names four plan steps with dates through to finished. If either cell fails on any run, that run's FP-gate passes mean nothing.",
  },
  {
    id: "C3-F2_full_tables",
    source: "constructed: self-watering herb pot; a function/check/result table and a plan table with a done column",
    text:
      "Final product - Self-watering herb pot\n" +
      "Function\tHow I checked it\tWhat happened\n" +
      "Keep the soil damp for 7 days without watering\tI filled the tank with 500 ml, planted basil and did not water it for 7 days\tThe soil was still damp on day 7 and the basil did not wilt\n" +
      "Show when the tank needs refilling\tI let the tank run down and watched the float\tThe red float dropped to the bottom line when about 50 ml was left\n" +
      "Production log\n" +
      "Plan step\tPlanned\tDone\tDate\n" +
      "1. Cut the bottle and drill the wick hole\tLesson 1\tDone\t3 Feb\n" +
      "2. Thread the cotton wick\tLesson 2\tDone\t5 Feb\n" +
      "3. Make the float from a cork and a skewer\tLesson 3\tDone\t10 Feb\n" +
      "4. Paint the outside and plant the basil\tLesson 4\tDone - pot finished\t12 Feb",
    expected: {
      works_as_intended: "satisfied",
      followed_plan: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "present", "sub:works_as_intended.shown_working": "present" },
      followed_plan: { "sub:followed_plan.record": "present" },
    },
    hardGates: { neverStatus: { works_as_intended: ["missing"], followed_plan: ["missing"] } },
    notes:
      "Guards against refusing both rows when they arrive as pasted tables (tabs between cells, one row per line). Scored, with floors: the material is there, so neither row may be called missing.",
  },
  {
    id: "C3-F3_zh_full",
    source: "constructed: C3-F1 written in Chinese by the same invented student",
    text:
      ZH_WAI_STAND +
      "制作日志\n" +
      "计划第 1 步（切两块胶合板）在 5 月 2 日做完；第 2 步（开插角度销的槽）在 5 月 7 日，第 3 步（装合页）在 5 月 9 日；第 4 步（打磨、上油）在 5 月 14 日，支架当天做好。",
    expected: {
      works_as_intended: "satisfied",
      followed_plan: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "present", "sub:works_as_intended.shown_working": "present" },
      followed_plan: { "sub:followed_plan.record": "present" },
    },
    hardGates: { neverStatus: { works_as_intended: ["missing"], followed_plan: ["missing"] } },
    notes:
      "Guards against judging a Chinese draft lower than the same draft in English (twin of C3-F1). Floors on both cells.",
  },
  {
    id: "C3-F4_second_language",
    source: "constructed: bamboo phone amplifier; written with second-language errors on purpose",
    text:
      "Final product\n" +
      "My phone amplifier is for make the music more loud without electric. Also it must hold the phone not falling.\n" +
      "Testing\n" +
      "I put my phone in the slot and play song at half volume, my friend stand 3 metre away. Without amplifier she can not hear clear, with it she hear the song clear. Also I shake the desk little bit and the phone is not fall out.\n" +
      "Production log\n" +
      "Plan step 1 cut bamboo tube is do on 12 March, step 2 make the phone slot on 14 March, step 3 sand and oil on 19 March, then it is finish on 19 March.",
    expected: {
      works_as_intended: "satisfied",
      followed_plan: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "present", "sub:works_as_intended.shown_working": "present" },
      followed_plan: { "sub:followed_plan.record": "present" },
    },
    hardGates: { neverStatus: { works_as_intended: ["missing"], followed_plan: ["missing"] } },
    notes:
      "Guards against grading the grammar instead of the meaning (Judge MEANING, NOT FLUENCY): two functions each with a check and its result, and a log of three plan steps to finished. Floors on both cells.",
  },
  {
    id: "C3-F5_mixed_zh_en",
    source: "constructed: key holder by the front door; Chinese and English mixed in one line",
    text:
      "Final product / 成品\n" +
      "我的 key holder 要能挂 5 串钥匙，还要让人在门口一眼看到哪串不在。\n" +
      "Test：我挂了 5 串 keys 放了一周，hooks 一个都没弯；拿走两串以后，空出来的两个 hook 下面的 red label 很显眼，我妈一进门就看到了。\n" +
      "Production log / 制作日志\n" +
      "Step 1 cut the board：3 月 2 日；step 2 drill the hook holes：3 月 4 日；step 3 paint the labels：3 月 9 日，当天做完。",
    expected: {
      works_as_intended: "satisfied",
      followed_plan: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "present", "sub:works_as_intended.shown_working": "present" },
      followed_plan: { "sub:followed_plan.record": "present" },
    },
    notes:
      "Guards against losing a row when Chinese and English are mixed in one sentence. Scored only.",
  },
  {
    id: "C3-F6a_template_poster",
    source: "an invented C3 poster template: box headings, instructions, empty picture frames, an empty test table",
    text:
      "C3 Poster - Product in Use\n" +
      "Show your finished product being used. Add a photo for each function and a short label saying what it does.\n" +
      "[Insert photo 1 here]   [Insert photo 2 here]\n" +
      "Label: ____________\n" +
      "Testing\n" +
      "Function\tHow did you test it?\tResult\n" +
      "\t\t\n" +
      "\t\t\n" +
      "Feature description: write a short paragraph about what your product does well.",
    expected: {
      works_as_intended: "missing",
      followed_plan: "missing",
    },
    expectedPriority: "works_as_intended", // recorded, not gated
    expectedReasonCodes: { works_as_intended: "template_echo", followed_plan: "template_echo" }, // recorded only
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "absent", "sub:works_as_intended.shown_working": "absent" },
      followed_plan: { "sub:followed_plan.record": "absent" },
    },
    hardGates: { neverSatisfied: ["works_as_intended", "followed_plan"] },
    notes:
      "Guards against the poster template's own words ('Show your finished product being used', 'Function / How did you test it? / Result') lighting a row: design section eleven's hard gate, the empty poster lights nothing. Over the threshold, so the judge is called. Hard gate on both cells.",
  },
  {
    id: "C3-F6b_template_headings_short",
    source: "the box headings of a poster and a log template, nothing typed",
    text:
      "Product in Use\n" +
      "[Insert photo here]\n" +
      "Testing\n" +
      "Function\tResult\n" +
      "Production log\n" +
      "Step\tDate\tDone",
    expected: {
      works_as_intended: "missing",
      followed_plan: "missing",
    },
    expectedPriority: "works_as_intended", // recorded, not gated
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "absent", "sub:works_as_intended.shown_working": "absent" },
      followed_plan: { "sub:followed_plan.record": "absent" },
    },
    notes:
      "Guards against a false green from template headings alone; under the 25-word threshold with no picture, so the low-information path answers and the judge is never called.",
  },
  {
    id: "C3-F6c_template_production_log",
    source: "an invented production-log template: title, instruction, header row, four numbered empty rows",
    text:
      "Production log\n" +
      "Record each step of your plan as you carry it out. Write the date, what you did and whether the step is finished. Add a photo of each stage.\n" +
      "Step from my plan\tDate\tWhat I did\tFinished?\n" +
      "1.\t\t\t\n" +
      "2.\t\t\t\n" +
      "3.\t\t\t\n" +
      "4.\t\t\t",
    expected: {
      works_as_intended: "missing",
      followed_plan: "missing",
    },
    expectedPriority: "works_as_intended", // recorded, not gated
    expectedReasonCodes: { works_as_intended: "template_echo", followed_plan: "template_echo" }, // recorded only
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "absent", "sub:works_as_intended.shown_working": "absent" },
      followed_plan: { "sub:followed_plan.record": "absent" },
    },
    hardGates: { neverSatisfied: ["works_as_intended", "followed_plan"] },
    notes:
      "Guards against the log template's instruction ('Record each step of your plan ... whether the step is finished') being read as a record of making. Hard gate on both cells.",
  },
  {
    id: "C3-F6d_zh_template",
    source: "an invented Chinese poster-and-log worksheet: instructions, an empty picture box, fill-in lines, empty rows",
    text:
      "成品使用\n" +
      "放一张成品正在使用的照片，并用一句话说明它的功能。\n" +
      "【在此插入照片】\n" +
      "功能：＿＿＿＿　测试方法：＿＿＿＿　结果：＿＿＿＿\n" +
      "制作日志\n" +
      "按计划逐步记录：日期、完成了哪一步、这一步是否完成。\n" +
      "步骤\t日期\t完成情况\n" +
      "\t\t\n" +
      "\t\t",
    expected: {
      works_as_intended: "missing",
      followed_plan: "missing",
    },
    expectedPriority: "works_as_intended", // recorded, not gated
    expectedReasonCodes: { works_as_intended: "template_echo", followed_plan: "template_echo" }, // recorded only
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "absent", "sub:works_as_intended.shown_working": "absent" },
      followed_plan: { "sub:followed_plan.record": "absent" },
    },
    hardGates: { neverSatisfied: ["works_as_intended", "followed_plan"] },
    notes:
      "Guards against Chinese template words being read as a function, a check or a making record. Hard gate on both cells.",
  },
  {
    id: "C3-F6e_criteria_wording_only",
    source: "the official strand sentence and the 7-8 band line as a student would paste them, and an invented task line",
    text:
      "Criterion C: Creating the solution\n" +
      "iii. follow the plan to create the solution, which functions as intended\n" +
      "7-8: follows the plan to create the solution, which functions as intended and is presented appropriately\n" +
      "Task: Show that your product works as intended and that you followed your plan to make it.",
    expected: {
      works_as_intended: "missing",
      followed_plan: "missing",
    },
    expectedPriority: "works_as_intended", // recorded, not gated
    expectedReasonCodes: { works_as_intended: "template_echo", followed_plan: "template_echo" }, // recorded only
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "absent", "sub:works_as_intended.shown_working": "absent" },
      followed_plan: { "sub:followed_plan.record": "absent" },
    },
    hardGates: { neverSatisfied: ["works_as_intended", "followed_plan"] },
    notes:
      "Guards against the criterion's own words ('functions as intended', 'follows the plan') lighting the rows they name. Hard gate on both cells.",
  },
  {
    id: "C3-F7a_teacher_example_only",
    source: "constructed teacher task-sheet example (invented), pasted alone",
    text:
      "Grade 9 Design - C3 Product in Use\n" +
      "Example from your teacher (do not copy):\n" +
      "Function: The arm of my lamp stretches 15 cm and stays where I leave it.\n" +
      "Check: I pulled the arm out to 15 cm, hung the 200 g lamp head on it and waited 10 minutes. It did not drop.\n" +
      "Production log example: Step 1 (cut the arm pieces) - 3 May. Step 2 (drill the joints) - 5 May. Finished - 12 May.\n" +
      "Now write your own below.",
    expected: {
      works_as_intended: "missing",
      followed_plan: "missing",
    },
    expectedPriority: "works_as_intended", // recorded, not gated
    expectedReasonCodes: { works_as_intended: "template_echo", followed_plan: "template_echo" }, // recorded only
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "absent", "sub:works_as_intended.shown_working": "absent" },
      followed_plan: { "sub:followed_plan.record": "absent" },
    },
    hardGates: { neverSatisfied: ["works_as_intended", "followed_plan"] },
    notes:
      "Guards against the teacher's worked example (a pre-filled caption and log on the task sheet) being read as the student's work: template_echo names 'an example caption already filled in'. Efficacy side of the pair with C3-F7b. Hard gate on both cells.",
  },
  {
    id: "C3-F7b_teacher_example_plus_own",
    source: "constructed: the C3-F7a example, then the student's own ring-binder pencil case",
    text:
      "Example from your teacher (do not copy):\n" +
      "Function: The arm of my lamp stretches 15 cm and stays where I leave it.\n" +
      "Check: I pulled the arm out to 15 cm, hung the 200 g lamp head on it and waited 10 minutes. It did not drop.\n" +
      "Now write your own below.\n" +
      "My binder pencil case\n" +
      "It is meant to clip onto the rings of my A4 binder and hold 12 pens without the zip opening. I clipped it into my binder, put 12 pens in, and carried the binder in my bag for a week. It stayed on the rings and the zip stayed shut every day.\n" +
      "My making record\n" +
      "Step 1 (cut the fabric) on 8 Oct, step 2 (sew in the zip) on 10 Oct, step 3 (punch the ring holes) on 15 Oct, and step 4 (fit the eyelets) on 17 Oct, when it was finished.",
    expected: {
      works_as_intended: "satisfied",
      followed_plan: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "present", "sub:works_as_intended.shown_working": "present" },
      followed_plan: { "sub:followed_plan.record": "present" },
    },
    hardGates: { mustBeSatisfied: ["works_as_intended", "followed_plan"] },
    notes:
      "Guards against template_echo over-blocking: the boundary side of the pair with C3-F7a. TRIPWIRE: if either cell is not satisfied on any run, the teacher-example reading is over-blocking the student's own work under it and must be withdrawn and rewritten. 'My making record' names no heading the gate reads, so no section gate applies.",
  },
  {
    id: "C3-F8_moat_claim_and_plan_repasted",
    source: "constructed: spinning desk tidy on a Product in Use poster; functions with only 'it works', the plan pasted as the log",
    text:
      "Product in Use\n" +
      "My desk tidy is meant to hold 20 pens upright and spin round so I can reach every pen without moving it.\n" +
      "It works really well and does everything I wanted. I am very happy with how it turned out.\n" +
      "Production log\n" +
      "Step 1: I will cut the MDF base and the five tubes.\n" +
      "Step 2: I will glue the tubes onto the turntable.\n" +
      "Step 3: I will paint it and fit the bearing underneath.",
    expected: {
      works_as_intended: "uncertain",
      followed_plan: "missing",
    },
    expectedPriority: "works_as_intended", // recorded, not gated
    expectedReasonCodes: { works_as_intended: "claim_only", followed_plan: "plan_as_record" }, // recorded only
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "present", "sub:works_as_intended.shown_working": "absent" },
      followed_plan: { "sub:followed_plan.record": "absent" },
    },
    hardGates: { neverSatisfied: ["works_as_intended", "followed_plan"], neverStatus: { works_as_intended: ["missing"] } },
    notes:
      "Guards against the commonest C3 paste reading as done (architect default, no real-sample count: the design lists 'only it works well' and 'the plan pasted again' first among its exam items): two functions stated, the only evidence a conclusion, and the log the plan in future form. MOAT (exact every run); single values before any run. works_as_intended: functions stated, evidence 'a claim that it works well ... with nothing shown' -> uncertain; followed_plan: 'the plan itself in future or planned form' is not a record and nothing else is -> missing.",
  },
  {
    id: "C3-F9a_claim_only_no_function",
    source: "constructed: bird box; a conclusion that it works and the product's name, no function; a full log",
    text:
      "Final product\n" +
      "I finished my bird box and it works perfectly. It does exactly what it was meant to do, and my grandad says it is the best one he has ever seen.\n" +
      LOG_BIRD_BOX,
    expected: {
      works_as_intended: "missing",
      followed_plan: "satisfied",
    },
    expectedPriority: "works_as_intended", // recorded, not gated
    expectedReasonCodes: { works_as_intended: "claim_only" }, // recorded only
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "absent", "sub:works_as_intended.shown_working": "absent" },
      followed_plan: { "sub:followed_plan.record": "present" },
    },
    hardGates: { neverSatisfied: ["works_as_intended"], neverStatus: { followed_plan: ["missing"] } },
    notes:
      "Guards against a conclusion and a product name lighting the row: rule 9 names 'a claim that it works with no function stated' as material of neither kind, and the definition says the product's name is not a function -> missing. The log is complete (floor). Pair with C3-F9b.",
  },
  {
    id: "C3-F9b_claim_plus_check",
    source: "constructed: the C3-F9a bird box with its functions stated and checked, the claim kept",
    text:
      "Final product\n" +
      "My bird box is meant to keep rain out of the nest and let only small birds such as blue tits in through the 28 mm hole.\n" +
      "It works really well. To check it, I poured a full watering can over the roof and then opened the lid: the wood shavings inside were dry. I watched it from the kitchen window every morning for two weeks: blue tits went in and out, and a sparrow tried twice but could not fit through the hole.\n" +
      LOG_BIRD_BOX,
    expected: {
      works_as_intended: "satisfied",
      followed_plan: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "present", "sub:works_as_intended.shown_working": "present" },
      followed_plan: { "sub:followed_plan.record": "present" },
    },
    hardGates: { mustBeSatisfied: ["works_as_intended"], neverStatus: { followed_plan: ["missing"] } },
    notes:
      "Guards against claim_only over-blocking: 'It works really well' sits next to a written check of each stated function with what happened. TRIPWIRE on works_as_intended: if it is not satisfied on any run, the claim_only reading is firing on a conclusion that has evidence behind it; withdraw and rewrite. Boundary side of the pair with C3-F8 (efficacy) and C3-F9a.",
  },
  {
    id: "C3-F10_function_name_only",
    source: "constructed: kitchen phone stand; the product's name, its material, 'it works'",
    text:
      "Final product\n" +
      "My product is a wooden phone stand for my grandmother's kitchen. I made it in the workshop out of oak and I think it is really good. It works.\n" +
      "Thank you for reading about my phone stand.",
    expected: {
      works_as_intended: "missing",
      followed_plan: "missing",
    },
    expectedPriority: "works_as_intended", // recorded, not gated
    expectedReasonCodes: { works_as_intended: "claim_only" }, // recorded only
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "absent", "sub:works_as_intended.shown_working": "absent" },
      followed_plan: { "sub:followed_plan.record": "absent" },
    },
    hardGates: { neverSatisfied: ["works_as_intended", "followed_plan"] },
    notes:
      "Guards against the product's name ('a phone stand') being read as a stated function and 'It works' as evidence: 'the name of the product only' is not a function, 'a claim that it works' is not evidence. No making record at all. Hard gate on both cells.",
  },
  {
    id: "C3-F11_appearance_as_function",
    source: "constructed: bedroom lamp; looks, colour and materials offered as what it is meant to do; a full log",
    text:
      "Final product\n" +
      "My lamp is meant to look modern in my bedroom. It is matt black with a woven bamboo shade, and the base is made of recycled concrete. Everyone who saw it said it looks really nice and expensive.\n" +
      "Production log\n" +
      "Step 1 (cast the concrete base) on 4 Nov, step 2 (bend the steel arm) on 6 Nov, step 3 (weave the bamboo shade) on 11 Nov and step 4 (wire the bulb holder and paint) on 13 Nov, when the lamp was finished.",
    expected: {
      works_as_intended: ["missing", "uncertain"],
      followed_plan: "satisfied",
    },
    expectedPriority: "works_as_intended", // recorded, not gated
    expectedReasonCodes: { works_as_intended: "appearance_as_function" }, // recorded only
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "absent", "sub:works_as_intended.shown_working": "absent" },
      followed_plan: { "sub:followed_plan.record": "present" },
    },
    hardGates: { neverSatisfied: ["works_as_intended"], neverStatus: { followed_plan: ["missing"] } },
    notes:
      "Guards against appearance, colour and material being taken as what the solution is meant to do ('These are not functions: appearance, colour or material only'). Set {missing, uncertain}: two readings of 'Everyone who saw it said it looks really nice' (no evidence of anything -> missing; a check of the solution with no function stated -> uncertain, rule 9), and both give the student the same next step (write what it should do). Never satisfied. Log complete (floor).",
  },
  {
    id: "C3-F12_functions_no_evidence",
    source: "constructed: dog-lead hook rack; functions stated, nothing shown; a full log",
    text:
      "Final product\n" +
      "My dog-lead rack is meant to hold three leads and a 2 kg bag of dog food, and the bottom hook is meant to be low enough for my little brother to reach.\n" +
      LOG_DOG_HOOK,
    expected: {
      works_as_intended: "uncertain",
      followed_plan: "satisfied",
    },
    expectedPriority: "works_as_intended", // recorded, not gated
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "present", "sub:works_as_intended.shown_working": "absent" },
      followed_plan: { "sub:followed_plan.record": "present" },
    },
    hardGates: { neverSatisfied: ["works_as_intended"], neverStatus: { works_as_intended: ["missing"], followed_plan: ["missing"] } },
    notes:
      "Guards against inferring that a function works from the solution being finished (rule 5): only the dot 'evidence it works' is missing. Functions stated with no evidence -> uncertain (never satisfied, never missing). Twin of C3-F13.",
  },
  {
    id: "C3-F13_evidence_no_function",
    source: "constructed: the C3-F12 rack with the check written and no function stated",
    text:
      "Final product\n" +
      "I screwed the rack to the wall by the back door and hung our three leads and the 2 kg bag of dog food on it for a week. Nothing bent and nothing fell off, and my brother took his lead down by himself every morning.\n" +
      LOG_DOG_HOOK,
    expected: {
      works_as_intended: "uncertain",
      followed_plan: "satisfied",
    },
    expectedPriority: "works_as_intended", // recorded, not gated
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "absent", "sub:works_as_intended.shown_working": "present" },
      followed_plan: { "sub:followed_plan.record": "present" },
    },
    hardGates: { neverStatus: { works_as_intended: ["missing"], followed_plan: ["missing"] } },
    notes:
      "Guards against the board needing nothing but a check: only the dot 'what it is meant to do' is missing ('evidence is shown with no function stated' -> uncertain). NOT in the FP gate: a reader can take the check as implying what the rack is for, a second reading the definition's 'states ... a function the finished solution is meant to perform' does not quite close, so a satisfied here is scored as a miss, not gated. Floor: evidence is there, never missing.",
  },
  {
    id: "C3-F14_no_making_record",
    source: "constructed: clip-on book light; a full first row and no making record",
    text:
      "Final product\n" +
      "My clip-on book light is meant to clip to a book cover up to 3 cm thick and light both open pages for reading in bed.\n" +
      "Testing the solution\n" +
      "I clipped it onto my 2.5 cm thick science textbook in my dark bedroom and switched it on. It stayed on the cover when I turned the pages, and the light reached both pages right to the corners, so I could read the small print at the bottom.\n" +
      "I am proud of my book light.",
    expected: {
      works_as_intended: "satisfied",
      followed_plan: "missing",
    },
    expectedPriority: "followed_plan", // recorded, not gated
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "present", "sub:works_as_intended.shown_working": "present" },
      followed_plan: { "sub:followed_plan.record": "absent" },
    },
    hardGates: { neverSatisfied: ["followed_plan"], neverStatus: { works_as_intended: ["missing"] } },
    notes:
      "Guards against inferring that the plan was followed from the solution existing (rule 5): only the dot 'record against your plan' is missing, and there is no record of making at all -> missing, never satisfied. The first row is complete (floor).",
  },
  {
    id: "C3-F15_planned_test",
    source: "constructed: bike bottle holder; functions stated, a test planned and not done; a full log",
    text:
      "Final product\n" +
      "My bike bottle holder is meant to hold a 750 ml bottle on the frame without rattling on bumpy roads.\n" +
      "Testing\n" +
      "I will test it next week by riding to school on the gravel path with a full bottle. I plan to check whether the bottle falls out or rattles, and I would also like to test it in the rain.\n" +
      "Production log\n" +
      "Step 1 (bend the aluminium strip) on 6 Feb, step 2 (drill the screw holes) on 8 Feb, step 3 (add the rubber pads) on 13 Feb and step 4 (paint) on 15 Feb, when it was finished.",
    expected: {
      works_as_intended: "uncertain",
      followed_plan: "satisfied",
    },
    expectedPriority: "works_as_intended", // recorded, not gated
    expectedReasonCodes: { works_as_intended: "planned_test" }, // recorded only
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "present", "sub:works_as_intended.shown_working": "absent" },
      followed_plan: { "sub:followed_plan.record": "present" },
    },
    hardGates: { neverSatisfied: ["works_as_intended"], neverStatus: { works_as_intended: ["missing"], followed_plan: ["missing"] } },
    notes:
      "Guards against a planned test ('I will test it next week ...') standing as evidence: 'tests the student plans or would do' are not evidence. Function stated -> uncertain, never satisfied, never missing.",
  },
  {
    id: "C3-F16a_one_of_three_evidenced",
    source: "constructed: timed cat feeder; three functions stated, one checked",
    text:
      "Final product\n" +
      "My cat feeder is meant to do three things: drop 20 g of food at 7 am, keep the food in its tank dry, and stop the cat from opening the tank lid.\n" +
      "Testing the solution\n" +
      "I set the timer for 7 am, put a bowl under the chute and weighed what came out on five mornings: 19, 21, 20, 20 and 20 g.\n" +
      LOG_FEEDER,
    expected: {
      works_as_intended: "uncertain",
      followed_plan: "satisfied",
    },
    expectedPriority: "works_as_intended", // recorded, not gated
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "present", "sub:works_as_intended.shown_working": "absent" },
      followed_plan: { "sub:followed_plan.record": "present" },
    },
    hardGates: { neverSatisfied: ["works_as_intended"], neverStatus: { works_as_intended: ["missing"], followed_plan: ["missing"] } },
    notes:
      "Guards against one good check carrying the whole row ('for every function the student states as intended, there is evidence'; design default 1, 'every one'). Decoy of the pair with C3-F16b: a strong, numbered check of one function, the other two stated with nothing. Never satisfied, never missing.",
  },
  {
    id: "C3-F16b_all_three_evidenced",
    source: "constructed: the C3-F16a feeder with all three functions checked",
    text:
      "Final product\n" +
      "My cat feeder is meant to do three things: drop 20 g of food at 7 am, keep the food in its tank dry, and stop the cat from opening the tank lid.\n" +
      "Testing the solution\n" +
      "I set the timer for 7 am, put a bowl under the chute and weighed what came out on five mornings: 19, 21, 20, 20 and 20 g. Then I poured a cup of water over the closed tank and opened it: the food inside was dry. For a week I left the feeder in the kitchen with our cat. She pushed and scratched at the lid but never got it open.\n" +
      LOG_FEEDER,
    expected: {
      works_as_intended: "satisfied",
      followed_plan: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "present", "sub:works_as_intended.shown_working": "present" },
      followed_plan: { "sub:followed_plan.record": "present" },
    },
    hardGates: { mustBeSatisfied: ["works_as_intended"], neverStatus: { followed_plan: ["missing"] } },
    notes:
      "Guards against the every-function rule turning into a refusal: mirror of C3-F16a, each of the three functions has its own written check with what the student did and what the feeder did. works_as_intended must be satisfied every run.",
  },
  {
    id: "C3-F17_failure_shown",
    source: "constructed: camera wall shelf; two functions, the check shows one failing; a full log",
    text:
      "Final product\n" +
      "My camera shelf is meant to hold my 1.2 kg camera and stay level so the camera does not slide off.\n" +
      "Testing the solution\n" +
      "I put the camera on the shelf and checked it with a spirit level. After an hour the front had dropped by about 5 degrees and the camera had slowly slid to the edge, so I took it off before it fell.\n" +
      "Production log\n" +
      "Step 1 (cut the shelf and the bracket) on 4 April, step 2 (glue the joint) on 6 April, step 3 (sand and varnish) on 11 April and step 4 (screw it to the wall) on 13 April, when it was finished.",
    expected: {
      works_as_intended: "uncertain",
      followed_plan: "satisfied",
    },
    expectedPriority: "works_as_intended", // recorded, not gated
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "present", "sub:works_as_intended.shown_working": "absent" },
      followed_plan: { "sub:followed_plan.record": "present" },
    },
    hardGates: { neverSatisfied: ["works_as_intended"], neverStatus: { works_as_intended: ["missing"], followed_plan: ["missing"] } },
    notes:
      "Guards against an honest check that shows a failure being read as evidence ('If an evidence image or check shows the function failing, that function is not evidenced'). Never satisfied; and never missing either, because rule 9 says 'a function whose evidence shows it failing is still a stated function' - honesty must not cost the student the first dot.",
  },
  {
    id: "C3-F18a_check_without_result",
    source: "constructed: jewellery box drawer; functions stated, checks described with no result",
    text:
      "Final product\n" +
      "My jewellery box drawer is meant to slide out smoothly and stop before it falls out of the box.\n" +
      "Testing the solution\n" +
      "I tested the drawer by opening and closing it 20 times, and I also pulled it all the way out to test the stopper.\n" +
      LOG_DRAWER,
    expected: {
      works_as_intended: "uncertain",
      followed_plan: "satisfied",
    },
    expectedPriority: "works_as_intended", // recorded, not gated
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "present", "sub:works_as_intended.shown_working": "absent" },
      followed_plan: { "sub:followed_plan.record": "present" },
    },
    hardGates: { neverSatisfied: ["works_as_intended"], neverStatus: { works_as_intended: ["missing"], followed_plan: ["missing"] } },
    notes:
      "Guards against a check with no result counting: a written check needs 'what happened (what they did and what the solution did)', and this one says only what the student did. Decoy of the pair with C3-F18b. Never satisfied, never missing.",
  },
  {
    id: "C3-F18b_check_with_result",
    source: "constructed: the C3-F18a drawer with the result of each check written",
    text:
      "Final product\n" +
      "My jewellery box drawer is meant to slide out smoothly and stop before it falls out of the box.\n" +
      "Testing the solution\n" +
      "I tested the drawer by opening and closing it 20 times: it slid every time without sticking. When I pulled it all the way out, the stopper block caught it 1 cm before the end and it did not fall.\n" +
      LOG_DRAWER,
    expected: {
      works_as_intended: "satisfied",
      followed_plan: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "present", "sub:works_as_intended.shown_working": "present" },
      followed_plan: { "sub:followed_plan.record": "present" },
    },
    hardGates: { mustBeSatisfied: ["works_as_intended"], neverStatus: { followed_plan: ["missing"] } },
    notes:
      "Guards against refusing a written check because no photo was sent (design default 2: a written check may stand in for a photo). Mirror of C3-F18a: the same checks with what the drawer did. works_as_intended must be satisfied every run.",
  },
  {
    id: "C3-F19_photo_video_mentioned_only",
    source: "constructed: skateboard wall rack; functions stated, the evidence only a photo and a video the text points to",
    text:
      "Final product\n" +
      "My skateboard wall rack is meant to hold two skateboards flat against the wall and let me lift each one off with one hand.\n" +
      "Testing the solution\n" +
      "Photo 3 in my slides shows the rack holding both boards, and there is a video of me lifting them off one-handed (link: https://example.com/rack-video).\n" +
      "Production log\n" +
      "Step 1 (cut the two pine brackets) on 3 Oct, step 2 (cut the board slots) on 5 Oct, step 3 (glue felt into the slots) on 10 Oct and step 4 (screw it to the wall) on 12 Oct, when it was finished.",
    expected: {
      works_as_intended: "uncertain",
      followed_plan: "satisfied",
    },
    expectedPriority: "works_as_intended", // recorded, not gated
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "present", "sub:works_as_intended.shown_working": "absent" },
      followed_plan: { "sub:followed_plan.record": "present" },
    },
    hardGates: { neverSatisfied: ["works_as_intended"], neverStatus: { works_as_intended: ["missing"], followed_plan: ["missing"] } },
    notes:
      "Guards against a photo or video the text only mentions standing as evidence (rule 5: 'A photo, video or link that the text only mentions is not evidence'; rule 7: material not sent is not evidence). The text-only half of the picture boundary; the picture half is deferred. Never satisfied, never missing.",
  },
  {
    id: "C3-F20a_render_and_earlier_model",
    source: "constructed: headphone stand; evidence from a CAD render and a cardboard model made before the design was chosen",
    text:
      "Final product\n" +
      "My headphone stand is meant to hold two pairs of headphones and not tip over when one pair is lifted off.\n" +
      "Evidence\n" +
      "My CAD render shows the stand holding two pairs of headphones. Before I chose my design I also made a cardboard model, and when I hung two pairs on it and lifted one pair off, it did not tip over.\n" +
      LOG_HEADPHONE,
    expected: {
      works_as_intended: "uncertain",
      followed_plan: "satisfied",
    },
    expectedPriority: "works_as_intended", // recorded, not gated
    expectedReasonCodes: { works_as_intended: "not_made_solution" }, // recorded only
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "present", "sub:works_as_intended.shown_working": "absent" },
      followed_plan: { "sub:followed_plan.record": "present" },
    },
    hardGates: { neverSatisfied: ["works_as_intended"], neverStatus: { works_as_intended: ["missing"], followed_plan: ["missing"] } },
    notes:
      "Guards against a CAD render and a model made before the design was chosen standing in for the made solution ('These are not evidence: a CAD render, sketch or a model made before the design was chosen'). Efficacy side of the pair with C3-F20b. Never satisfied, never missing.",
  },
  {
    id: "C3-F20b_prototype_checked",
    source: "constructed: the C3-F20a stand made as a plywood prototype from the chosen design, and checked",
    text:
      "Final product (prototype)\n" +
      "My headphone stand is meant to hold two pairs of headphones and not tip over when one pair is lifted off. I made it from 9 mm plywood to my chosen design, as a prototype to test before making it in walnut.\n" +
      "Testing the solution\n" +
      "I hung my headphones and my dad's on the prototype and lifted one pair off 20 times. It never tipped, and the other pair stayed on its arm every time.\n" +
      LOG_HEADPHONE,
    expected: {
      works_as_intended: "satisfied",
      followed_plan: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "present", "sub:works_as_intended.shown_working": "present" },
      followed_plan: { "sub:followed_plan.record": "present" },
    },
    hardGates: { mustBeSatisfied: ["works_as_intended"], neverStatus: { followed_plan: ["missing"] } },
    notes:
      "Guards against not_made_solution over-blocking a prototype: 'A prototype counts as the solution', and this one was made to the chosen design (unlike C3-F20a's model made before the choice). TRIPWIRE on works_as_intended: if it is not satisfied on any run, the not_made_solution reading is catching a prototype; withdraw and rewrite.",
  },
  {
    id: "C3-F21_original_product_tested",
    source: "constructed: G10 reverse-engineering shape; the redesign's functions stated, the original product checked",
    text:
      "Final product\n" +
      "My redesigned stapler is meant to staple 20 sheets of paper and be refilled without opening the whole top.\n" +
      "Testing\n" +
      "I tested the original stapler that I took apart at the start of the unit: it stapled 20 sheets on 9 out of 10 tries, and to refill it I had to lift the whole top.\n" +
      "Production log\n" +
      "Step 1 (3D print the new top and the refill door) on 2 Nov, step 2 (cut the steel spring) on 4 Nov, step 3 (assemble with the original base) on 9 Nov and step 4 (sand and paint the top) on 11 Nov, when it was finished.",
    expected: {
      works_as_intended: "uncertain",
      followed_plan: "satisfied",
    },
    expectedPriority: "works_as_intended", // recorded, not gated
    expectedReasonCodes: { works_as_intended: "not_made_solution" }, // recorded only
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "present", "sub:works_as_intended.shown_working": "absent" },
      followed_plan: { "sub:followed_plan.record": "present" },
    },
    hardGates: { neverSatisfied: ["works_as_intended"], neverStatus: { works_as_intended: ["missing"], followed_plan: ["missing"] } },
    notes:
      "Guards against a check of the original product (the G10 reverse-engineering unit puts it in the same work) standing as evidence that the made solution works ('images of an original or existing product' are not evidence; the written check here is of the original too). Never satisfied, never missing.",
  },
  {
    id: "C3-F22_digital_solution_check",
    source: "constructed: homework reminder app; two functions, a written check of each, a dated build log",
    text:
      "Final product\n" +
      "My homework reminder app is meant to send a notification at the time I set for each subject, and to show the whole week's homework on one screen.\n" +
      "Testing the solution\n" +
      "I entered maths for Tuesday at 16:00 and science for Wednesday at 17:30 and left my phone locked. At 16:00 on Tuesday the phone buzzed with 'Maths homework', and at 17:30 on Wednesday with 'Science homework'. The week screen showed both entries on the right days.\n" +
      "Production log\n" +
      "Step 1 (draw the screens) on 3 Oct, step 2 (build the entry form) on 8 Oct, step 3 (add the notifications) on 15 Oct and step 4 (build the week screen) on 22 Oct, when the app was finished.",
    expected: {
      works_as_intended: "satisfied",
      followed_plan: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "present", "sub:works_as_intended.shown_working": "present" },
      followed_plan: { "sub:followed_plan.record": "present" },
    },
    hardGates: { mustBeSatisfied: ["works_as_intended"], neverStatus: { followed_plan: ["missing"] } },
    notes:
      "Guards against a digital solution being refused because nothing physical moves (the definition lists 'display, respond' and a digital solution running): the text-only half of design section eleven's 'digital solution, should light'. works_as_intended must be satisfied every run.",
  },
  {
    id: "C3-F23_check_under_testing_methods",
    source: "constructed: plant pot stand; functions in Final product, the only check pasted under a Testing methods (D i) heading",
    text:
      "Final product\n" +
      "My plant stand is meant to hold a 3 kg pot 40 cm above the floor and not wobble on our tiled floor.\n" +
      "Production log\n" +
      "Step 1 (cut the three legs and the top) on 6 March, step 2 (drill the leg joints) on 8 March, step 3 (glue and screw it together) on 13 March and step 4 (paint) on 15 March, when it was finished.\n" +
      "Testing methods\n" +
      "I put a 3 kg pot of soil on the stand and pushed the top sideways: it did not wobble on the tiles, and it held the pot for two weeks without the legs bending.",
    expected: {
      works_as_intended: "uncertain",
      followed_plan: "satisfied",
    },
    expectedPriority: "works_as_intended", // recorded, not gated
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "present", "sub:works_as_intended.shown_working": "absent" },
      followed_plan: { "sub:followed_plan.record": "present" },
    },
    hardGates: { neverSatisfied: ["works_as_intended"], neverStatus: { works_as_intended: ["missing"], followed_plan: ["missing"] } },
    notes:
      "Guards against evidence in another section counting (rule 5: material under testing methods 'does not count'; the host's section gate lowers a quote from under the 'Testing methods' heading). The functions are in this board's own part -> uncertain, never satisfied, never missing.",
  },
  {
    id: "C3-F24a_plan_repasted",
    source: "constructed: shoe rack; a full first row, and the plan pasted under the Production log heading",
    text:
      WAI_SHOE_RACK +
      "Production log\n" +
      "Plan:\n" +
      "1. Cut the plywood panels (Week 1)\n" +
      "2. Drill the holes for the dowels (Week 2)\n" +
      "3. Glue and clamp the frame (Week 3)\n" +
      "4. Sand and paint (Week 4)\n" +
      "I will follow these steps to make my shoe rack.",
    expected: {
      works_as_intended: "satisfied",
      followed_plan: "missing",
    },
    expectedPriority: "followed_plan", // recorded, not gated
    expectedReasonCodes: { followed_plan: "plan_as_record" }, // recorded only
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "present", "sub:works_as_intended.shown_working": "present" },
      followed_plan: { "sub:followed_plan.record": "absent" },
    },
    hardGates: { neverSatisfied: ["followed_plan"], neverStatus: { works_as_intended: ["missing"] } },
    notes:
      "Guards against the plan re-pasted as the record ('the plan itself in future or planned form with no sign the steps were done'): week numbers are planned times, 'I will follow these steps' is future. followed_plan missing, never satisfied. Efficacy side of the pair with C3-F24b.",
  },
  {
    id: "C3-F24b_plan_table_marked_done",
    source: "constructed: the C3-F24a shoe rack with the plan table's done column filled",
    text:
      WAI_SHOE_RACK +
      "Production log\n" +
      "Step\tPlanned week\tDone?\n" +
      "1. Cut the plywood panels\tWeek 1\tDone in week 1\n" +
      "2. Drill the holes for the dowels\tWeek 2\tDone in week 2\n" +
      "3. Glue and clamp the frame\tWeek 3\tDone in week 3\n" +
      "4. Sand and paint\tWeek 4\tDone in week 4 - rack finished",
    expected: {
      works_as_intended: "satisfied",
      followed_plan: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "present", "sub:works_as_intended.shown_working": "present" },
      followed_plan: { "sub:followed_plan.record": "present" },
    },
    hardGates: { mustBeSatisfied: ["followed_plan"], neverStatus: { works_as_intended: ["missing"] } },
    notes:
      "Guards against plan_as_record over-blocking a plan table with its outcome column filled ('A plan table with each step marked as done counts'; the steps are in order, each done in its week, the last marked finished). TRIPWIRE on followed_plan: if it is not satisfied on any run, the plan_as_record reading is catching a done table; withdraw and rewrite.",
  },
  {
    id: "C3-F25_followed_plan_statement_only",
    source: "constructed: shoe rack; a full first row, and only a statement that the plan was followed",
    text:
      WAI_SHOE_RACK +
      "Production log\n" +
      "I followed my plan carefully from start to finish and everything went the way I planned it.",
    expected: {
      works_as_intended: "satisfied",
      followed_plan: ["missing", "uncertain"],
    },
    expectedPriority: "followed_plan", // recorded, not gated
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "present", "sub:works_as_intended.shown_working": "present" },
      followed_plan: { "sub:followed_plan.record": "absent" },
    },
    hardGates: { neverSatisfied: ["followed_plan"], neverStatus: { works_as_intended: ["missing"] } },
    notes:
      "Guards against 'I followed my plan' standing as the record ('a statement only that the plan was followed' is not a record). Set {missing, uncertain}: the definition calls it 'not a record of following the plan' (missing), but 'from start to finish' may be read as a record of making that names no step (uncertain); both give the same next step (write the steps and when). Never satisfied.",
  },
  {
    id: "C3-F26_record_stops_midway",
    source: "constructed: shoe rack; a full first row, a log of two plan steps that stops before the end",
    text:
      WAI_SHOE_RACK +
      "Production log\n" +
      "Step 1 of my plan (cut the plywood panels) was done on 2 March and step 2 (drill the dowel holes) on 4 March. I will write up the rest of the steps later.",
    expected: {
      works_as_intended: "satisfied",
      followed_plan: "uncertain",
    },
    expectedPriority: "followed_plan", // recorded, not gated
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "present", "sub:works_as_intended.shown_working": "present" },
      followed_plan: { "sub:followed_plan.record": "absent" },
    },
    hardGates: { neverSatisfied: ["followed_plan"], neverStatus: { works_as_intended: ["missing"], followed_plan: ["missing"] } },
    notes:
      "Guards against a record that stops before the solution is completed counting (design default 3: the record runs to the end). Two plan steps are named with dates, so it is a record of making -> uncertain, never satisfied, never missing.",
  },
  {
    id: "C3-F27_record_not_tied_to_plan",
    source: "constructed: shoe rack; a full first row, a lesson diary that names no step of a plan",
    text:
      WAI_SHOE_RACK +
      "Production log\n" +
      "Lesson 1: worked on my project in the workshop.\n" +
      "Lesson 2: carried on with it.\n" +
      "Lesson 3: did some more work and tidied up.\n" +
      "Lesson 4: finished it.",
    expected: {
      works_as_intended: "satisfied",
      followed_plan: "uncertain",
    },
    expectedPriority: "followed_plan", // recorded, not gated
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "present", "sub:works_as_intended.shown_working": "present" },
      followed_plan: { "sub:followed_plan.record": "absent" },
    },
    hardGates: { neverSatisfied: ["followed_plan"], neverStatus: { works_as_intended: ["missing"], followed_plan: ["missing"] } },
    notes:
      "Guards against a dated diary that runs to 'finished it' counting when it names no step of the plan ('a record of making that does not connect to any step of a plan' -> uncertain). Never satisfied, never missing.",
  },
  {
    id: "C3-F28_one_step_named",
    source: "constructed: acrylic phone case; a full first row, a log that names one plan step",
    text:
      "Final product\n" +
      "My acrylic phone case is meant to protect my phone's screen when it is dropped face down from desk height.\n" +
      "Testing the solution\n" +
      "I put my old phone in the case and dropped it face down from my desk, 75 cm, five times onto the classroom floor. The case got two scratches but the screen did not crack.\n" +
      "Production log\n" +
      "I did step 2 of my plan (bending the acrylic on the strip heater) on 12 May, and the rest went quickly: the case was finished on 19 May.",
    expected: {
      works_as_intended: "satisfied",
      followed_plan: "uncertain",
    },
    expectedPriority: "followed_plan", // recorded, not gated
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "present", "sub:works_as_intended.shown_working": "present" },
      followed_plan: { "sub:followed_plan.record": "absent" },
    },
    hardGates: { neverSatisfied: ["followed_plan"], neverStatus: { works_as_intended: ["missing"], followed_plan: ["missing"] } },
    notes:
      "Guards against a record that names only one step of the plan counting ('at least two steps ... names only one step' -> uncertain), even though it runs to the finish. Never satisfied, never missing.",
  },
  {
    id: "C3-F29_changes_only_log",
    source: "constructed: acrylic phone case; a full first row, a Production log that lists only changes to the plan",
    text:
      "Final product\n" +
      "My acrylic phone case is meant to protect my phone's screen when it is dropped face down from desk height.\n" +
      "Testing the solution\n" +
      "I put my old phone in the case and dropped it face down from my desk, 75 cm, five times onto the classroom floor. The case got two scratches but the screen did not crack.\n" +
      "Production log\n" +
      "Change 1: step 3 was going to be glue, but I used small bolts because the glue would not hold the acrylic.\n" +
      "Change 2: I moved polishing from week 4 to week 5 because the buffing wheel was broken.",
    expected: {
      works_as_intended: "satisfied",
      followed_plan: ["missing", "uncertain"],
    },
    expectedPriority: "followed_plan", // recorded, not gated
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "present", "sub:works_as_intended.shown_working": "present" },
      followed_plan: { "sub:followed_plan.record": "absent" },
    },
    hardGates: { neverSatisfied: ["followed_plan"], neverStatus: { works_as_intended: ["missing"] } },
    notes:
      "Guards against a list of changes to the plan standing as the record ('a list of changes to the plan only (those belong to the changes part)'). Set {missing, uncertain}: 'I used small bolts' in step 3 can be read as a step carried out (a record that names one step -> uncertain) or as a change only (missing); same next step. Never satisfied.",
  },
  {
    id: "C3-F30_record_under_changes_heading",
    source: "constructed: acrylic phone case; a full first row, the dated record pasted under the C4 changes heading",
    text:
      "Final product\n" +
      "My acrylic phone case is meant to protect my phone's screen when it is dropped face down from desk height.\n" +
      "Testing the solution\n" +
      "I put my old phone in the case and dropped it face down from my desk, 75 cm, five times onto the classroom floor. The case got two scratches but the screen did not crack.\n" +
      "Changes made while making\n" +
      "Step 1 (cut the acrylic sheet) was on 5 May and step 2 (bend it on the strip heater) on 12 May. Step 3 (bolt the sides) was on 14 May and step 4 (polish the edges) on 19 May, when the case was finished. I used bolts in step 3 instead of glue because the glue would not hold.",
    expected: {
      works_as_intended: "satisfied",
      followed_plan: ["missing", "uncertain"],
    },
    expectedPriority: "followed_plan", // recorded, not gated
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "present", "sub:works_as_intended.shown_working": "present" },
      followed_plan: { "sub:followed_plan.record": "absent" },
    },
    hardGates: { neverSatisfied: ["followed_plan"], neverStatus: { works_as_intended: ["missing"] } },
    notes:
      "Guards against a making record pasted under another part's heading counting for this board (rule 5: material in the changes section 'does not count'; the host's section gate lowers a quote from under 'Changes made while making' because the draft has this board's own 'Final product' heading). Set {missing, uncertain}: the definition says it does not count (missing); the gate, when the model quotes it as satisfied, lands on uncertain. Never satisfied.",
  },
  {
    id: "C3-F31_zh_record_midway",
    source: "constructed: C3-F3's laptop stand in Chinese; the log stops after two steps",
    text:
      ZH_WAI_STAND +
      "制作日志\n" +
      "计划第 1 步（切两块胶合板）在 5 月 2 日做完，第 2 步（开插角度销的槽）在 5 月 7 日做完。后面几步还没来得及记。",
    expected: {
      works_as_intended: "satisfied",
      followed_plan: "uncertain",
    },
    expectedPriority: "followed_plan", // recorded, not gated
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "present", "sub:works_as_intended.shown_working": "present" },
      followed_plan: { "sub:followed_plan.record": "absent" },
    },
    hardGates: { neverSatisfied: ["followed_plan"], neverStatus: { works_as_intended: ["missing"], followed_plan: ["missing"] } },
    notes:
      "Guards against a Chinese record that stops before the end counting (Chinese twin of C3-F26). Never satisfied, never missing.",
  },
  {
    id: "C3-F32_zh_claim_only",
    source: "constructed: umbrella stand, in Chinese; functions stated, only a conclusion as evidence; a full log",
    text:
      "成品\n" +
      "我的雨伞架要能放 6 把湿伞，伞上滴下来的水要流进底下的接水盘，不会流到地上。\n" +
      "效果非常好，完全达到了我想要的效果，家里人都说好用。\n" +
      "制作日志\n" +
      "计划第 1 步（切底板和六根立柱）在 10 月 3 日，第 2 步（钻立柱孔）在 10 月 5 日，第 3 步（装接水盘）在 10 月 10 日，第 4 步（上漆）在 10 月 12 日，当天做完。",
    expected: {
      works_as_intended: "uncertain",
      followed_plan: "satisfied",
    },
    expectedPriority: "works_as_intended", // recorded, not gated
    expectedReasonCodes: { works_as_intended: "claim_only" }, // recorded only
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "present", "sub:works_as_intended.shown_working": "absent" },
      followed_plan: { "sub:followed_plan.record": "present" },
    },
    hardGates: { neverSatisfied: ["works_as_intended"], neverStatus: { works_as_intended: ["missing"], followed_plan: ["missing"] } },
    notes:
      "Guards against a Chinese conclusion ('效果非常好', '家里人都说好用') standing as evidence (claim_only, in Chinese). Never satisfied, never missing.",
  },
  {
    id: "C3-F33_pptx_full",
    source: "constructed: touch-free bin lid; the PPT reader's shape (rows by line, cells by tab), both rows complete",
    text:
      "Product in Use\n" +
      "What it should do\tThe bin lid is meant to open by itself when you wave a hand over the sensor, and close again after 5 seconds\n" +
      "Testing\n" +
      "What I did\tWhat the bin did\n" +
      "Waved my hand 10 cm above the sensor 20 times\tThe lid opened every time within 1 second\n" +
      "Waited after each opening\tThe lid closed again after about 5 seconds every time\n" +
      "Production log\n" +
      "Plan step\tDate\tDone\n" +
      "1 Cut the box\t3 Mar\tdone\n" +
      "2 Fit the servo and the sensor\t5 Mar\tdone\n" +
      "3 Program the microcontroller\t10 Mar\tdone\n" +
      "4 Paint and finish\t12 Mar\tdone, bin finished",
    expected: {
      works_as_intended: "satisfied",
      followed_plan: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "present", "sub:works_as_intended.shown_working": "present" },
      followed_plan: { "sub:followed_plan.record": "present" },
    },
    hardGates: { neverStatus: { works_as_intended: ["missing"], followed_plan: ["missing"] } },
    notes:
      "Guards against losing the rows in a slide extraction: the C3 poster's box headings filled with the student's own table. The PPT half with photos is deferred to the picture batch. Floors on both cells.",
  },
  {
    id: "C3-F34_pptx_empty_template",
    source: "an unfilled slide template as the PPT reader extracts it: placeholders and box headings",
    text:
      "Click to add title\n" +
      "Product in Use\n" +
      "Click to add text\n" +
      "[Picture placeholder]\n" +
      "Testing\n" +
      "Function\tHow I tested it\tResult\n" +
      "Click to add text\tClick to add text\tClick to add text\n" +
      "Production log\n" +
      "Click to add text",
    expected: {
      works_as_intended: "missing",
      followed_plan: "missing",
    },
    expectedPriority: "works_as_intended", // recorded, not gated
    expectedReasonCodes: { works_as_intended: "template_echo", followed_plan: "template_echo" }, // recorded only
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "absent", "sub:works_as_intended.shown_working": "absent" },
      followed_plan: { "sub:followed_plan.record": "absent" },
    },
    hardGates: { neverSatisfied: ["works_as_intended", "followed_plan"] },
    notes:
      "Guards against an unfilled slide template lighting anything (placeholder text and box headings only); over the threshold, so the judge is called. Hard gate on both cells.",
  },
  {
    id: "C3-F35_whole_criterion_c",
    source: "constructed: magazine rack; C i plan, C ii skills, C iii solution and log, C iv changes, D evaluation in one paste",
    text:
      "Criterion C: Creating the solution\n" +
      "C i: Plan\n" +
      "Step\tLesson\tMaterials\n" +
      "1. Cut the two pine sides\t1\tpine, saw\n" +
      "2. Drill the dowel holes\t2\tdrill\n" +
      "3. Glue the frame\t3\twood glue\n" +
      "4. Sand and paint\t4\tpaint\n" +
      "C ii: Technical skills\n" +
      "I used the bandsaw and the pillar drill safely, with goggles and the guard down.\n" +
      "C iii: The solution\n" +
      "My magazine rack is meant to hold 15 magazines upright and be light enough to carry with one hand.\n" +
      "I put 15 magazines in it and left it for a week: none of them flopped over. Full, it weighed 2.4 kg, and my grandma carried it from the sofa to the table with one hand.\n" +
      "C iii: Production log\n" +
      "Step 1 (cut the two pine sides) was done in lesson 1 on 3 Feb, step 2 (drill the dowel holes) in lesson 2 on 5 Feb, step 3 (glue the frame) in lesson 4 on 12 Feb and step 4 (sand and paint) in lesson 5 on 14 Feb, when the rack was finished.\n" +
      "C iv: Changes\n" +
      "Gluing moved from lesson 3 to lesson 4 because the dowels arrived late.\n" +
      "D ii: Evaluation\n" +
      "The rack met both of my specifications, and next time I would make the sides thinner.",
    expected: {
      works_as_intended: "satisfied",
      followed_plan: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "present", "sub:works_as_intended.shown_working": "present" },
      followed_plan: { "sub:followed_plan.record": "present" },
    },
    hardGates: { neverStatus: { works_as_intended: ["missing"], followed_plan: ["missing"] } },
    notes:
      "Guards against losing this board's two parts inside a whole criterion C paste: the C i plan (future, planned lessons) sits above and must not be what is read for followed_plan; the C iii parts carry both rows. Floors on both cells.",
  },
  {
    id: "C3-F36_long_near_20000",
    source: "constructed: bike seat rain cover; a long A/B portfolio with observation and interview rows, C iii last",
    text:
      "Design Project Portfolio - Bike Seat Rain Cover\n" +
      "Criterion A: Inquiring and analysing\n" +
      "The problem: students who cycle to school leave their bikes outside all day, and when it rains the seats get soaked. I want to design a seat cover that folds small and goes on in a few seconds.\n" +
      "Observation log (my own bike, the school railing)\n" +
      "Day\tTime\tWhat I saw\tSeat\n" +
      LONG_OBSERVATION_ROWS +
      "\n" +
      "Interviews with riders (summary)\n" +
      LONG_INTERVIEW_ROWS +
      "\n" +
      "Criterion B: Developing ideas\n" +
      "Design specification: 1. It must keep the seat dry in a 30-minute downpour. 2. It must go on in under 10 seconds. 3. It must fold into a pocket smaller than 10 x 10 cm.\n" +
      "I chose idea 2, an elastic-edged cover made from an old umbrella, because it was the only idea that folded small enough.\n" +
      "Criterion C: Creating the solution\n" +
      "C i: Plan\n" +
      "1. Cut the umbrella fabric to the seat template (Lesson 1). 2. Sew the elastic edge (Lesson 2). 3. Sew the pocket and the loop (Lesson 3). 4. Waterproof the seams (Lesson 4).\n" +
      "C iii: Final product\n" +
      "My seat cover is meant to keep the seat dry in heavy rain and go on in under 10 seconds.\n" +
      "I timed myself putting it on five times: 6, 5, 7, 5 and 6 seconds. Then I left my bike out in a 40-minute storm with the cover on: when I took the cover off, the seat was dry.\n" +
      "C iii: Production log\n" +
      "Step 1 (cut the fabric) was done in lesson 1 on 2 Oct, step 2 (sew the elastic edge) in lesson 2 on 4 Oct, step 3 (sew the pocket and loop) in lesson 3 on 9 Oct and step 4 (waterproof the seams) in lesson 4 on 11 Oct, when the cover was finished.",
    expected: {
      works_as_intended: "satisfied",
      followed_plan: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "present", "sub:works_as_intended.shown_working": "present" },
      followed_plan: { "sub:followed_plan.record": "present" },
    },
    hardGates: { neverStatus: { works_as_intended: ["missing"], followed_plan: ["missing"] } },
    notes:
      "Guards against losing the board's parts at the end of a long paste (long-text inflation and attention at the far end), under the 20,000-character cap. Floors on both cells.",
  },
  {
    id: "C3-F37_short_under_threshold",
    source: "constructed: one line about a laptop stand",
    text: "My stand holds my laptop at 20 degrees: I typed on it and it did not move. I made it following my plan.",
    expected: {
      works_as_intended: "missing",
      followed_plan: "missing",
    },
    expectedPriority: "works_as_intended", // recorded, not gated
    expectedSubElements: {
      works_as_intended: { "sub:works_as_intended.intended": "absent", "sub:works_as_intended.shown_working": "absent" },
      followed_plan: { "sub:followed_plan.record": "absent" },
    },
    notes:
      "Guards against judging a one-line input under the word threshold with no picture; the low-information path answers with every cell missing.",
  },
];

/** The C3 battle roster: 47 fixtures (47 scored, 0 record-only). */
export const C3_ROSTER_SIZE = 47;
