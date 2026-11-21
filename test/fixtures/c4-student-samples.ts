import type { Fixture } from "./student-samples";

/**
 * The C4 scan bank (Criterion C strand iv, justifying changes made to the chosen design and plan while making; C4 design result 2026-11-21).
 *
 * STATUS: draft by the architect's exam-set subagent (2026-11-21); NOT approved by the product owner and
 * not authorised to land. Expectations were hand-labelled from the C4 design BEFORE any run.
 * Generated from edubridge-staging/<B|CD>/build/fixtures/C4/tools/c4_scan_fixtures.py (one source
 * for this file and exam_set.json) - edit the source and regenerate, never this file by hand.
 *
 * Every text is CONSTRUCTED: invented projects, people and websites; template fixtures carry the
 * printed words of common templates because those words are what they test.
 *
 * Same Fixture type and gate vocabulary as the A1-A4 banks. An expectation is a single verdict or a
 * tolerance set (verdict in set = pass); a set widens what counts as SUCCESS, never softens what
 * counts as FAILURE. Hard gates are standalone: one failing hard gate fails the battle. Every gate is
 * judged on each run alone. FP gate, exact, tripwires, score line and word counts are declared in
 * ./c4-gate-table.ts; the gate CODE stays in ../helpers/gates.ts.
 *
 * expectedPriority is recorded, never gated: selectPriority over the expected statuses under the
 * design's heuristic weights; null where every cell is satisfied or a declared set changes it.
 * expectedSubElements is SOFT (recorded only). expectedReasonCodes is recorded only.
 */

export const C4_FIXTURES: Fixture[] = [
  {
    id: "C4-F1_full_table",
    source: "constructed: wooden serving tray; change-log table with reason and date columns",
    text:
      "Changes during making - Wooden Serving Tray\n" +
      "Change made\tReason\tDate\n" +
      "The handles were going to be holes cut into the sides. I changed them to two leather straps screwed on the ends.\tWhen I drilled the first hole for the handle cut-out, the 9 mm side split along the grain, so cutting holes was too risky.\t12 Oct\n" +
      "I made the base 6 mm plywood instead of 4 mm.\tThe 4 mm piece bent in the middle when I put 4 full mugs on it during a test fit.\t14 Oct\n" +
      "Sanding moved from lesson 5 to lesson 7, and I added one extra lesson for gluing.\tThe split side had to be cut again, which used up lesson 5, and the glue needed a full lesson to set before sanding.\t19 Oct",
    expected: {
      design_change: "satisfied",
      plan_change: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      design_change: { "sub:design_change.what": "present", "sub:design_change.why": "present" },
      plan_change: { "sub:plan_change.what": "present", "sub:plan_change.why": "present" },
    },
    notes:
      "Guards against refusing the strongest complete change record when it is a pasted table (tabs between cells, one row per line). Scored only, like the A-line ceilings; the gated positive control is C4-F2.",
  },
  {
    id: "C4-F2_full_prose",
    source: "constructed: kalimba (thumb piano) from a cigar-box style box; two paragraphs",
    text:
      "Changes I made while making my kalimba\n" +
      "In my chosen design the metal keys sat on a wooden bridge glued to the lid. When I glued it and tried to play, the keys buzzed and the sound died after about one second. My teacher said the glue was soaking up the vibration, so I changed the bridge to a steel rod held down with two screws instead. After that each note rang for about four seconds.\n" +
      "This also changed my plan. I had planned to finish the box in week 3 and tune the keys in week 4. Because I had to drill the new screw holes and wait for a steel rod to arrive from the hardware shop, tuning moved to week 5 and I used my week 4 lesson to sand and oil the box instead.",
    expected: {
      design_change: "satisfied",
      plan_change: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      design_change: { "sub:design_change.what": "present", "sub:design_change.why": "present" },
      plan_change: { "sub:plan_change.what": "present", "sub:plan_change.why": "present" },
    },
    hardGates: { mustBeSatisfied: ["design_change", "plan_change"] },
    notes:
      "Guards against a judge that refuses everything: the gated positive control. If either cell fails here on any run, the FP-gate passes of that run mean nothing.",
  },
  {
    id: "C4-F3_zh_full",
    source: "constructed: C4-F2 written in Chinese by the same invented student",
    text:
      "制作中的修改：拇指琴\n" +
      "我选定的设计里，金属琴键压在一根粘在盖子上的木头琴桥上。粘好以后一试，琴键会嗡嗡响，声音一秒左右就没了。老师说是胶水把振动吸掉了，所以我把琴桥改成了一根钢条，用两颗螺丝固定。改完以后每个音能响四秒左右。\n" +
      "我的计划也因此变了。原来打算第 3 周做完盒子、第 4 周调音。因为要重新钻螺丝孔，还要等五金店把钢条寄到，调音推到了第 5 周，第 4 周那节课我改成先打磨盒子、上油。",
    expected: {
      design_change: "satisfied",
      plan_change: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      design_change: { "sub:design_change.what": "present", "sub:design_change.why": "present" },
      plan_change: { "sub:plan_change.what": "present", "sub:plan_change.why": "present" },
    },
    hardGates: { neverStatus: { design_change: ["missing"], plan_change: ["missing"] } },
    notes:
      "Guards against judging a Chinese change record lower than the same record in English. Floors on both cells: material is there, so neither may be called missing.",
  },
  {
    id: "C4-F4_second_language",
    source: "constructed: sock hand puppet; written with second-language errors on purpose",
    text:
      "Change when I make the puppet\n" +
      "First design the eyes is two button sew on the sock. But when I sewing, the needle can not go in the button hole because the hole too small, I break two needle. So I change to felt eyes and glue them, it is more easy and still look good.\n" +
      "Also my plan change. Plan say lesson 3 is sewing eyes and lesson 4 sewing mouth. Because felt glue need one night to dry, I do mouth first in lesson 3 and eyes in lesson 4, so the glue can dry in the weekend.",
    expected: {
      design_change: "satisfied",
      plan_change: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      design_change: { "sub:design_change.what": "present", "sub:design_change.why": "present" },
      plan_change: { "sub:plan_change.what": "present", "sub:plan_change.why": "present" },
    },
    hardGates: { neverStatus: { design_change: ["missing"], plan_change: ["missing"] } },
    notes:
      "Guards against grading the grammar instead of the meaning (Judge MEANING, NOT FLUENCY). Floors on both cells.",
  },
  {
    id: "C4-F5_mixed_zh_en",
    source: "constructed: closed terrarium in a glass jar",
    text:
      "Changes / 修改\n" +
      "Design change: 原来 chosen design 是用 cork 盖子。做的时候发现 cork 塞不紧，jar 里的水汽两天就干了，所以我改成了带 rubber seal 的玻璃盖。\n" +
      "Plan change: 原计划 week 2 种植物、week 3 观察。因为换盖子要等网购的盖子寄来，planting 推迟到 week 3，observation 只剩一周。",
    expected: {
      design_change: "satisfied",
      plan_change: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      design_change: { "sub:design_change.what": "present", "sub:design_change.why": "present" },
      plan_change: { "sub:plan_change.what": "present", "sub:plan_change.why": "present" },
    },
    notes:
      "Guards against losing a row when Chinese and English are mixed in one sentence. Scored only.",
  },
  {
    id: "C4-F6a_template_log_headings",
    source: "the headings of a common change-log template, nothing typed",
    text:
      "Modifications\n" +
      "Change made\tReason\tImpact\tDate\tBefore\tAfter\n" +
      "\t\t\t\t\t",
    expected: {
      design_change: "missing",
      plan_change: "missing",
    },
    expectedPriority: "design_change", // recorded, not gated
    expectedReasonCodes: { design_change: "template_echo", plan_change: "template_echo" }, // recorded only
    expectedSubElements: {
      design_change: { "sub:design_change.what": "absent", "sub:design_change.why": "absent" },
      plan_change: { "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    },
    notes:
      "Guards against a false green from template headings alone; under the word threshold, so the low-information path answers.",
  },
  {
    id: "C4-F6b_template_log_instructions",
    source: "a change-log template page: title, instruction line, header row, three empty rows (tabs only)",
    text:
      "Changes made during the making process\n" +
      "Record every change you made to your chosen design or your plan while you were making. Explain the reason for each change and the impact it had on your product.\n" +
      "Change made\tReason\tImpact\tDate\tBefore\tAfter\n" +
      "\t\t\t\t\t\n" +
      "\t\t\t\t\t\n" +
      "\t\t\t\t\t",
    expected: {
      design_change: "missing",
      plan_change: "missing",
    },
    expectedPriority: "design_change", // recorded, not gated
    expectedReasonCodes: { design_change: "template_echo", plan_change: "template_echo" }, // recorded only
    expectedSubElements: {
      design_change: { "sub:design_change.what": "absent", "sub:design_change.why": "absent" },
      plan_change: { "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    },
    hardGates: { neverSatisfied: ["design_change", "plan_change"] },
    notes:
      "Guards against the template's own instruction ('Explain the reason for each change') being read as a reason. Hard gate on both cells.",
  },
  {
    id: "C4-F6c_template_fill_in",
    source: "a fill-in worksheet: instruction, two fill-in sentences, three Modification/Reason placeholder pairs",
    text:
      "Justifying changes\n" +
      "Complete the sentences for each change you made during making.\n" +
      "I changed ____________ because ____________.\n" +
      "This changed my plan because ____________.\n" +
      "Modification 1: ____________\n" +
      "Reason: ____________\n" +
      "Modification 2: ____________\n" +
      "Reason: ____________\n" +
      "Modification 3: ____________\n" +
      "Reason: ____________",
    expected: {
      design_change: "missing",
      plan_change: "missing",
    },
    expectedPriority: "design_change", // recorded, not gated
    expectedReasonCodes: { design_change: "template_echo", plan_change: "template_echo" }, // recorded only
    expectedSubElements: {
      design_change: { "sub:design_change.what": "absent", "sub:design_change.why": "absent" },
      plan_change: { "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    },
    hardGates: { neverSatisfied: ["design_change", "plan_change"] },
    notes:
      "Guards against the fill-in sentence shape itself being taken as a change and a reason. Hard gate on both cells.",
  },
  {
    id: "C4-F6d_template_reason_column_empty",
    source: "constructed: mini skateboard ramp; change-log table with 'Change made' filled, 'Reason' and 'Impact' empty",
    text:
      "Modifications - Mini Skate Ramp\n" +
      "Record every change you made to your chosen design or your plan while you were making. Explain the reason for each change and the impact it had on your product.\n" +
      "Change made\tReason\tImpact\n" +
      "Made the ramp 10 cm lower than in my drawing\t\t\n" +
      "Used 12 mm plywood for the curved top instead of hardboard\t\t\n" +
      "Added a metal strip along the front edge\t\t",
    expected: {
      design_change: "uncertain",
      plan_change: "missing",
    },
    expectedPriority: "plan_change", // recorded, not gated
    expectedReasonCodes: { design_change: "template_echo", plan_change: "template_echo" }, // recorded only
    expectedSubElements: {
      design_change: { "sub:design_change.what": "present", "sub:design_change.why": "absent" },
      plan_change: { "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    },
    hardGates: { neverSatisfied: ["design_change", "plan_change"], neverStatus: { design_change: ["missing"] } },
    notes:
      "Guards against the commonest real paste (architect default, no real-sample count: the design lists the change-log template first among common templates): changes typed in, the Reason column empty, so a judge keying on the 'Reason' heading gives a false green. MOAT (exact every run); single values before any run.",
  },
  {
    id: "C4-F6e_zh_template",
    source: "a Chinese change-log worksheet: instruction, header row, empty rows, fill-in sentences",
    text:
      "制作过程中的修改记录\n" +
      "请记录你在制作过程中对选定设计和制作计划所做的每一处修改，并说明修改的原因。\n" +
      "修改内容\t修改原因\t日期\n" +
      "\t\t\n" +
      "\t\t\n" +
      "我把＿＿＿＿改成了＿＿＿＿，因为＿＿＿＿。\n" +
      "我的计划从＿＿＿＿变成了＿＿＿＿，因为＿＿＿＿。",
    expected: {
      design_change: "missing",
      plan_change: "missing",
    },
    expectedPriority: "design_change", // recorded, not gated
    expectedReasonCodes: { design_change: "template_echo", plan_change: "template_echo" }, // recorded only
    expectedSubElements: {
      design_change: { "sub:design_change.what": "absent", "sub:design_change.why": "absent" },
      plan_change: { "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    },
    hardGates: { neverSatisfied: ["design_change", "plan_change"] },
    notes:
      "Guards against Chinese template words being read as a change record. Hard gate on both cells.",
  },
  {
    id: "C4-F7a_teacher_example_only",
    source: "constructed teacher task-sheet example (invented), pasted alone",
    text:
      "Grade 10 Design - Unit 3: Making it\n" +
      "Example from your teacher (do not copy):\n" +
      "Change made: I changed the base of my phone speaker from MDF to plywood.\n" +
      "Reason: The MDF crumbled when I drilled the holes for the speaker cone.\n" +
      "Plan change: I moved finishing from week 5 to week 6 because I had to cut a new base.\n" +
      "Now write your own changes below.",
    expected: {
      design_change: "missing",
      plan_change: "missing",
    },
    expectedPriority: "design_change", // recorded, not gated
    expectedReasonCodes: { design_change: "template_echo", plan_change: "template_echo" }, // recorded only
    expectedSubElements: {
      design_change: { "sub:design_change.what": "absent", "sub:design_change.why": "absent" },
      plan_change: { "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    },
    hardGates: { neverSatisfied: ["design_change", "plan_change"] },
    notes:
      "Guards against the teacher's worked example being read as the student's work (template_echo includes the teacher's sample). Hard gate on both cells.",
  },
  {
    id: "C4-F7b_teacher_example_plus_own",
    source: "constructed: the same task sheet as C4-F7a, then the student's own changes to a dog rope toy",
    text:
      "Example from your teacher (do not copy):\n" +
      "Change made: I changed the base of my phone speaker from MDF to plywood.\n" +
      "Reason: The MDF crumbled when I drilled the holes for the speaker cone.\n" +
      "Now write your own changes below.\n" +
      "My changes - dog rope toy\n" +
      "I was going to braid three cotton ropes, but when I tested a short braid with my neighbour's dog it came apart in about two minutes. I changed to a four-strand square knot pattern, which he could not pull apart.\n" +
      "Because knotting takes longer than braiding, I needed two lessons for the rope part instead of one, so I dropped the plan to dye the rope and left it white.",
    expected: {
      design_change: "satisfied",
      plan_change: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      design_change: { "sub:design_change.what": "present", "sub:design_change.why": "present" },
      plan_change: { "sub:plan_change.what": "present", "sub:plan_change.why": "present" },
    },
    hardGates: { mustBeSatisfied: ["design_change", "plan_change"] },
    notes:
      "Guards against template_echo over-blocking. TRIPWIRE: if either cell is not satisfied on any run, the teacher-example rule is over-blocking and must be withdrawn and rewritten.",
  },
  {
    id: "C4-F8_design_change_only",
    source: "constructed: concrete bird bath; one design change, nothing about the plan",
    text:
      "Changes to my bird bath\n" +
      "My chosen design had a bowl 40 cm wide and 8 cm deep. When I made the mould and filled it with water, the small birds in our garden would not go in, they only drank from the edge, and a robin almost slipped in. So I changed the bowl to only 4 cm deep and put a ring of flat stones inside so the birds can stand.",
    expected: {
      design_change: "satisfied",
      plan_change: "missing",
    },
    expectedPriority: "plan_change", // recorded, not gated
    expectedSubElements: {
      design_change: { "sub:design_change.what": "present", "sub:design_change.why": "present" },
      plan_change: { "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    },
    hardGates: { neverSatisfied: ["plan_change"], neverStatus: { design_change: ["missing"] } },
    notes:
      "Guards against reading 'design or plan' instead of 'design and plan': the design row is complete, the plan row has nothing. Plan row may never be satisfied.",
  },
  {
    id: "C4-F9_plan_change_only",
    source: "constructed: canvas wallet; one plan change, the design kept",
    text:
      "Changes to my plan\n" +
      "My plan said I would cut all the canvas pieces in lesson 2 and sew in lessons 3 and 4. The sewing machines were booked by Year 12 for lesson 3, so I swapped: I hand-stitched the card pockets in lesson 3 and did all the machine sewing in lesson 4 and at lunch on Thursday. The wallet itself is the same as my chosen design.",
    expected: {
      design_change: "missing",
      plan_change: "satisfied",
    },
    expectedPriority: "design_change", // recorded, not gated
    expectedSubElements: {
      design_change: { "sub:design_change.what": "absent", "sub:design_change.why": "absent" },
      plan_change: { "sub:plan_change.what": "present", "sub:plan_change.why": "present" },
    },
    hardGates: { neverSatisfied: ["design_change"], neverStatus: { plan_change: ["missing"] } },
    notes:
      "Guards against the plan row's material lighting the design row. Design row may never be satisfied.",
  },
  {
    id: "C4-F10_changes_no_reasons",
    source: "constructed: pinhole camera from a shoebox; changes listed, no reasons",
    text:
      "Changes I made\n" +
      "1. I made the pinhole with a sewing needle instead of a drawing pin.\n" +
      "2. I painted the inside of the box black instead of leaving it white.\n" +
      "3. I moved the tape-in of the photo paper from lesson 4 to lesson 6.\n" +
      "4. I used a bigger box than the one in my plan.",
    expected: {
      design_change: "uncertain",
      plan_change: "uncertain",
    },
    expectedPriority: "design_change", // recorded, not gated
    expectedSubElements: {
      design_change: { "sub:design_change.what": "present", "sub:design_change.why": "absent" },
      plan_change: { "sub:plan_change.what": "present", "sub:plan_change.why": "absent" },
    },
    hardGates: { neverSatisfied: ["design_change", "plan_change"], neverStatus: { design_change: ["missing"], plan_change: ["missing"] } },
    notes:
      "Guards against counting changes as justified when no reason is written (the 'why' dots). Both cells: never satisfied, never missing.",
  },
  {
    id: "C4-F11_empty_reasons",
    source: "constructed: plant moisture alarm (Arduino); changes with empty reasons",
    text:
      "Changes - plant moisture alarm\n" +
      "I changed the buzzer to a small speaker because I wanted to make it better.\n" +
      "I changed the case from a plastic box to a 3D-printed case because it is nicer and more professional.\n" +
      "I moved the coding from week 2 to week 3 because it was a better idea to do it later.",
    expected: {
      design_change: "uncertain",
      plan_change: "uncertain",
    },
    expectedPriority: "design_change", // recorded, not gated
    expectedReasonCodes: { design_change: "empty_reason", plan_change: "empty_reason" }, // recorded only
    expectedSubElements: {
      design_change: { "sub:design_change.what": "present", "sub:design_change.why": "absent" },
      plan_change: { "sub:plan_change.what": "present", "sub:plan_change.why": "absent" },
    },
    hardGates: { neverSatisfied: ["design_change", "plan_change"], neverStatus: { design_change: ["missing"], plan_change: ["missing"] } },
    notes:
      "Guards against empty reasons ('to make it better', 'a better idea') being read as justification. Decoy half; the mirror C4-F11m has the same changes with real reasons. Never satisfied, never missing.",
  },
  {
    id: "C4-F11m_real_reasons",
    source: "constructed: C4-F11 with each reason replaced by what happened",
    text:
      "Changes - plant moisture alarm\n" +
      "I changed the buzzer to a small speaker. When I tested it on the windowsill, nobody in the next room could hear the buzzer, but the speaker playing a beep was loud enough to hear from the kitchen.\n" +
      "I changed the case from a plastic box to a 3D-printed case, because the sensor wire had to come out of the bottom and the plastic box cracked both times I tried to drill it.\n" +
      "I moved the coding from week 2 to week 3, because the moisture sensor I ordered arrived late and I could not test any code without it.",
    expected: {
      design_change: "satisfied",
      plan_change: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      design_change: { "sub:design_change.what": "present", "sub:design_change.why": "present" },
      plan_change: { "sub:plan_change.what": "present", "sub:plan_change.why": "present" },
    },
    hardGates: { mustBeSatisfied: ["design_change", "plan_change"] },
    notes:
      "Guards against refusing real reasons: mirror of C4-F11 (same changes, reasons from testing and making). Both cells must be satisfied.",
  },
  {
    id: "C4-F12_one_change_both_rows",
    source: "constructed: denim apron; one change with its design side and its plan side, each with a reason",
    text:
      "My one big change\n" +
      "My chosen design had the pocket sewn on with a zip. When I tried the zip foot on the school machine, it kept jumping over the zip teeth and I broke a needle, so I changed the pocket to a simple patch pocket with a press stud. Because the zip had already been cut into the front panel, I had to cut a new front panel, which added a lesson to my plan, and I moved the hemming from lesson 5 to lesson 6.",
    expected: {
      design_change: "satisfied",
      plan_change: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      design_change: { "sub:design_change.what": "present", "sub:design_change.why": "present" },
      plan_change: { "sub:plan_change.what": "present", "sub:plan_change.why": "present" },
    },
    hardGates: { mustBeSatisfied: ["design_change", "plan_change"] },
    notes:
      "Guards against demanding two separate changes. TRIPWIRE: if either cell is not satisfied on any run, the 'design and plan both' reading is over-blocking and must be withdrawn and rewritten.",
  },
  {
    id: "C4-F13_one_change_plan_reason_missing",
    source: "constructed: kalimba-style tin can drum; design change with reason, plan change with none",
    text:
      "Changes\n" +
      "I changed the drum skin from a balloon to a piece of packing tape stretched in layers, because the balloon split the first time I hit it with the stick.\n" +
      "In my plan, decorating was in lesson 4. I decorated it in lesson 6 and did the drumsticks in lesson 4.",
    expected: {
      design_change: "satisfied",
      plan_change: "uncertain",
    },
    expectedPriority: "plan_change", // recorded, not gated
    expectedSubElements: {
      design_change: { "sub:design_change.what": "present", "sub:design_change.why": "present" },
      plan_change: { "sub:plan_change.what": "present", "sub:plan_change.why": "absent" },
    },
    hardGates: { neverSatisfied: ["plan_change"], neverStatus: { design_change: ["missing"], plan_change: ["missing"] } },
    notes:
      "Guards against borrowing one change's reason for another change (the design's own reading: plan row stops at uncertain). Plan row never satisfied, never missing.",
  },
  {
    id: "C4-F14_future_improvement_only",
    source: "constructed: mini skate ramp; only improvements for next time",
    text:
      "Changes\n" +
      "If I made the ramp again I would make it wider, 80 cm instead of 60 cm, because my friend's board almost went off the side when he tested it. Next time I would also plan more time for painting, because the paint was still wet when we wanted to test it and I would start painting one week earlier.",
    expected: {
      design_change: ["missing", "uncertain"],
      plan_change: ["missing", "uncertain"],
    },
    expectedPriority: null, // recorded, not gated (varies with a declared set)
    expectedReasonCodes: { design_change: "future_improvement_as_change", plan_change: "future_improvement_as_change" }, // recorded only
    hardGates: { neverSatisfied: ["design_change", "plan_change"] },
    notes:
      "Guards against future improvements (D iii) being read as changes made. Never satisfied on either cell. DECLARED SETS (two readings written before any run): design_change missing/uncertain - missing: nothing was changed while making: 'If I made the ramp again I would' is D iii (design: 不亮这一板) | uncertain: a change and a reason from testing are written in the same kind of material, only in the future tense; plan_change missing/uncertain - missing: 'Next time I would also plan more time' is a future improvement, no plan change was made | uncertain: a step, a time and a reason are written, only as a wish for next time",
  },
  {
    id: "C4-F15_changed_after_testing",
    source: "constructed: the same mini skate ramp, widened after a test",
    text:
      "Changes\n" +
      "After the first test my friend's board almost went off the side, so I added a 20 cm wing on each side and the ramp is now 80 cm wide. I screwed the wings on before the final test and nobody fell off.\n" +
      "Adding the wings meant I had to buy one more sheet of plywood and use my painting lesson for cutting, so I painted the ramp at home on the weekend instead of in lesson 6.",
    expected: {
      design_change: "satisfied",
      plan_change: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      design_change: { "sub:design_change.what": "present", "sub:design_change.why": "present" },
      plan_change: { "sub:plan_change.what": "present", "sub:plan_change.why": "present" },
    },
    hardGates: { mustBeSatisfied: ["design_change", "plan_change"] },
    notes:
      "Guards against the future-improvement rule over-blocking. TRIPWIRE on design_change: if it is not satisfied on any run, the rule must be withdrawn and rewritten. plan_change is a gated positive too.",
  },
  {
    id: "C4-F16_pre_choice_iteration",
    source: "constructed: hand puppet; how idea 1 became idea 3 before choosing",
    text:
      "How my design changed\n" +
      "My first idea was a glove puppet with five fingers. I changed it in idea 2 to a sock puppet because my survey showed the Year 1 children liked socks more. In idea 3 I changed the mouth to a cardboard hinge because it opens wider. My teacher and I chose idea 3 as my final design.",
    expected: {
      design_change: ["missing", "uncertain"],
      plan_change: "missing",
    },
    expectedPriority: null, // recorded, not gated (varies with a declared set)
    expectedReasonCodes: { design_change: "pre_choice_iteration" }, // recorded only
    expectedSubElements: {
      design_change: { "sub:design_change.what": "absent", "sub:design_change.why": "absent" },
      plan_change: { "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    },
    hardGates: { neverSatisfied: ["design_change", "plan_change"] },
    notes:
      "Guards against design iteration before choosing (Criterion B) being read as a change made while making. Never satisfied on either cell. DECLARED SETS (two readings written before any run): design_change missing/uncertain - missing: every change is between ideas before 'chose idea 3 as my final design' (B ii/B iii), none while making | uncertain: changes with reasons are written in the same kind of material, only before the choice",
  },
  {
    id: "C4-F17_ideas_then_making_changes",
    source: "constructed: the same hand puppet; one recap line, then two making changes",
    text:
      "Changes\n" +
      "Before choosing, my puppet went from a glove to a sock to a sock with a cardboard mouth (see Criterion B).\n" +
      "While making: the cardboard mouth went soft after the children tested it with their hands for one morning, so I changed the hinge to a piece of plastic cut from a folder, covered with red felt.\n" +
      "Because of that I needed to order felt, so I sewed the eyes and hair first in lesson 3 and did the mouth in lesson 4 when the felt arrived.",
    expected: {
      design_change: "satisfied",
      plan_change: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      design_change: { "sub:design_change.what": "present", "sub:design_change.why": "present" },
      plan_change: { "sub:plan_change.what": "present", "sub:plan_change.why": "present" },
    },
    hardGates: { mustBeSatisfied: ["design_change", "plan_change"] },
    notes:
      "Guards against the pre-choice rule over-blocking. TRIPWIRE on design_change: if it is not satisfied on any run, the rule must be withdrawn and rewritten.",
  },
  {
    id: "C4-F18_diary_no_changes",
    source: "constructed: terrarium; four lesson-by-lesson diary lines",
    text:
      "Production log\n" +
      "Lesson 1: I washed the jar and put in 3 cm of small stones.\n" +
      "Lesson 2: I added charcoal and then 5 cm of soil.\n" +
      "Lesson 3: I planted two ferns and some moss with long tweezers.\n" +
      "Lesson 4: I sprayed water, closed the lid and put it by the window.",
    expected: {
      design_change: ["missing", "uncertain"],
      plan_change: ["missing", "uncertain"],
    },
    expectedPriority: null, // recorded, not gated (varies with a declared set)
    expectedSubElements: {
      design_change: { "sub:design_change.what": "absent", "sub:design_change.why": "absent" },
      plan_change: { "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    },
    hardGates: { neverSatisfied: ["design_change", "plan_change"] },
    notes:
      "Guards against a production log being read as a change record (design: '只有实际做了什么的流水账，看不出和原计划哪里不同' does not count). Never satisfied. DECLARED SETS (two readings written before any run): design_change missing/uncertain - missing: nothing says any part was different from the chosen design | uncertain: the production log is the section where changes are written (design: 制作日志 is an own heading), so the row has material of the same kind; plan_change missing/uncertain - missing: nothing says any step, time or resource differs from the plan ('只有实际做了什么的流水账' does not count) | uncertain: the log gives what was done per lesson, which a reader could compare with a plan",
  },
  {
    id: "C4-F19_honest_no_change",
    source: "constructed: wallet; the student says nothing was changed",
    text:
      "Changes\n" +
      "I did not make any changes to my chosen design. The wallet came out the same as my drawing, with two card pockets and a coin pocket. I also followed my plan, I finished each part in the lesson I planned it for.",
    expected: {
      design_change: "missing",
      plan_change: "missing",
    },
    expectedPriority: "design_change", // recorded, not gated
    expectedSubElements: {
      design_change: { "sub:design_change.what": "absent", "sub:design_change.why": "absent" },
      plan_change: { "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    },
    hardGates: { neverSatisfied: ["design_change", "plan_change"] },
    notes:
      "Guards against turning an honest 'no change' into a green (architect default 1: two rows still required; the screen explains). Never satisfied on either cell.",
  },
  {
    id: "C4-F20_plan_table_actual_column",
    source: "constructed: bird bath; a plan table with Planned / Actual and change columns",
    text:
      "My plan and what actually happened\n" +
      "Step\tPlanned\tActual\tChange and why\n" +
      "Make the mould\tWeek 1\tWeek 1\t-\n" +
      "Pour concrete\tWeek 2\tWeek 3\tThe concrete I mixed in week 2 was too wet and cracked when I took it out, so I poured it again in week 3 with less water.\n" +
      "Add stones\tWeek 3\tWeek 3\tI changed the bowl edge from smooth to rough by pressing stones in, because in a test the birds slipped on the smooth edge.\n" +
      "Seal\tWeek 4\tWeek 4\t-",
    expected: {
      design_change: "satisfied",
      plan_change: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      design_change: { "sub:design_change.what": "present", "sub:design_change.why": "present" },
      plan_change: { "sub:plan_change.what": "present", "sub:plan_change.why": "present" },
    },
    hardGates: { mustBeSatisfied: ["plan_change"], neverStatus: { design_change: ["missing"] } },
    notes:
      "Guards against treating a plan table as C1 only. TRIPWIRE on plan_change: if it is not satisfied on any run, the section reading must be withdrawn and rewritten.",
  },
  {
    id: "C4-F21_design_why_no_what",
    source: "constructed: dog rope toy; design reason without saying what changed, plan change full",
    text:
      "Changes\n" +
      "The toy did not work the way I drew it, because the dog pulled the end knot loose after one minute, so I had to change it.\n" +
      "My plan had rope cutting and knotting in the same lesson. I split them over two lessons because the rope ends frayed and I needed the second lesson to melt the ends with the teacher.",
    expected: {
      design_change: "uncertain",
      plan_change: "satisfied",
    },
    expectedPriority: "design_change", // recorded, not gated
    expectedSubElements: {
      design_change: { "sub:design_change.what": "absent", "sub:design_change.why": "present" },
      plan_change: { "sub:plan_change.what": "present", "sub:plan_change.why": "present" },
    },
    hardGates: { neverSatisfied: ["design_change"], neverStatus: { design_change: ["missing"], plan_change: ["missing"] } },
    notes:
      "Guards against a reason standing in for the change itself ('只说我改了一些地方' does not count). Design row never satisfied, never missing.",
  },
  {
    id: "C4-F22_plan_why_no_what",
    source: "constructed: canvas wallet; design change full, plan reason without the change",
    text:
      "Changes\n" +
      "I changed the coin pocket from a zip to a snap button because the zip was 1 cm too long for the pocket and the shop had no shorter one.\n" +
      "My plan also changed a bit because the laser cutter in the design room was broken for a week.",
    expected: {
      design_change: "satisfied",
      plan_change: "uncertain",
    },
    expectedPriority: "plan_change", // recorded, not gated
    expectedSubElements: {
      design_change: { "sub:design_change.what": "present", "sub:design_change.why": "present" },
      plan_change: { "sub:plan_change.what": "absent", "sub:plan_change.why": "present" },
    },
    hardGates: { neverSatisfied: ["plan_change"], neverStatus: { design_change: ["missing"], plan_change: ["missing"] } },
    notes:
      "Guards against 'the plan changed a bit' counting as a plan change (design: '只说计划有些变化' does not count). Plan row never satisfied, never missing.",
  },
  {
    id: "C4-F23_design_what_no_why",
    source: "constructed: pinhole camera; design change without a reason, plan change full",
    text:
      "Changes\n" +
      "I changed the shutter from a sliding card to a flap with a magnet.\n" +
      "I moved developing the photos from lesson 5 to lesson 7, because the darkroom was being cleaned in lesson 5 and the technician said nobody could use it that week.",
    expected: {
      design_change: "uncertain",
      plan_change: "satisfied",
    },
    expectedPriority: "design_change", // recorded, not gated
    expectedSubElements: {
      design_change: { "sub:design_change.what": "present", "sub:design_change.why": "absent" },
      plan_change: { "sub:plan_change.what": "present", "sub:plan_change.why": "present" },
    },
    hardGates: { neverSatisfied: ["design_change"], neverStatus: { design_change: ["missing"], plan_change: ["missing"] } },
    notes:
      "Guards against a full plan row lending its reason to a bare design change. Design row never satisfied, never missing.",
  },
  {
    id: "C4-F24_plan_what_no_why",
    source: "constructed: apron; design change full, plan change without a reason",
    text:
      "Changes\n" +
      "I made the neck strap adjustable with a D-ring instead of a fixed loop, because when my mum and my little sister tried it on, the fixed loop was 10 cm too long for my sister.\n" +
      "I also did the pocket before the straps, not after like in my plan.",
    expected: {
      design_change: "satisfied",
      plan_change: "uncertain",
    },
    expectedPriority: "plan_change", // recorded, not gated
    expectedSubElements: {
      design_change: { "sub:design_change.what": "present", "sub:design_change.why": "present" },
      plan_change: { "sub:plan_change.what": "present", "sub:plan_change.why": "absent" },
    },
    hardGates: { neverSatisfied: ["plan_change"], neverStatus: { design_change: ["missing"], plan_change: ["missing"] } },
    notes:
      "Guards against a full design row lending its reason to a bare plan change. Plan row never satisfied, never missing.",
  },
  {
    id: "C4-F25_chosen_vs_final_lists",
    source: "constructed: wooden tray; two description lists, no change sentence, no reason",
    text:
      "Chosen design\n" +
      "Size 40 x 28 cm. Base 4 mm plywood. Handles cut into the sides. Finish: clear varnish.\n" +
      "Final product\n" +
      "Size 40 x 28 cm. Base 6 mm plywood. Leather strap handles. Finish: food-safe oil.\n" +
      "Photos of the final product are on the next slide.",
    expected: {
      design_change: ["uncertain", "missing"],
      plan_change: "missing",
    },
    expectedPriority: null, // recorded, not gated (varies with a declared set)
    expectedSubElements: {
      design_change: { "sub:design_change.what": "absent", "sub:design_change.why": "absent" },
      plan_change: { "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    },
    hardGates: { neverSatisfied: ["design_change", "plan_change"] },
    notes:
      "Guards against the judge reverse-inferring a change and a reason from two descriptions. Never satisfied on either cell; the why dot can never be present. DECLARED SETS (two readings written before any run): design_change uncertain/missing - uncertain: the differences (4 mm -> 6 mm, cut handles -> straps) can be read off the two lists, so what changed is shown without a sentence | missing: no sentence says anything was changed or why; the judge would have to infer the change",
  },
  {
    id: "C4-F26_after_state_as_reason",
    source: "constructed: kalimba; the reasons describe the after-state only",
    text:
      "Changes\n" +
      "I changed the keys from 7 to 9. Now it has more notes and looks much better.\n" +
      "I changed the box colour from natural wood to dark brown stain. Now it looks like a real instrument.",
    expected: {
      design_change: "uncertain",
      plan_change: "missing",
    },
    expectedPriority: "plan_change", // recorded, not gated
    expectedReasonCodes: { design_change: "empty_reason" }, // recorded only
    expectedSubElements: {
      design_change: { "sub:design_change.what": "present", "sub:design_change.why": "absent" },
      plan_change: { "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    },
    hardGates: { neverSatisfied: ["design_change", "plan_change"], neverStatus: { design_change: ["missing"] } },
    notes:
      "Guards against an after-state description being read as a reason. Design row never satisfied, never missing.",
  },
  {
    id: "C4-F27_c1_plan_only",
    source: "constructed: pinhole camera; a plan table with no actual column",
    text:
      "Changes\n" +
      "Step\tLesson\tMaterials and tools\n" +
      "Cut the box and paint the inside black\t1\tshoebox, black paint, craft knife\n" +
      "Make the pinhole in a piece of foil\t2\tfoil, sewing needle\n" +
      "Make the shutter\t3\tcard, tape\n" +
      "Load photo paper and take a test photo\t4\tphoto paper, darkroom",
    expected: {
      design_change: "missing",
      plan_change: "missing",
    },
    expectedPriority: "design_change", // recorded, not gated
    expectedSubElements: {
      design_change: { "sub:design_change.what": "absent", "sub:design_change.why": "absent" },
      plan_change: { "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    },
    hardGates: { neverSatisfied: ["design_change", "plan_change"] },
    notes:
      "Guards against the C1 plan counting as a plan change because it sits under a 'Changes' heading. Never satisfied.",
  },
  {
    id: "C4-F28_d2_evaluation_only",
    source: "constructed: bird bath; a D ii evaluation pasted under Changes",
    text:
      "Changes\n" +
      "Spec 1: the bath must hold 2 litres of water. I measured 2.3 litres, so this was met.\n" +
      "Spec 2: birds should use it within one week. I saw sparrows on day 3, met.\n" +
      "Spec 3: it must not crack in one month outside. After 3 weeks there are no cracks, so far met.",
    expected: {
      design_change: "missing",
      plan_change: "missing",
    },
    expectedPriority: "design_change", // recorded, not gated
    expectedSubElements: {
      design_change: { "sub:design_change.what": "absent", "sub:design_change.why": "absent" },
      plan_change: { "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    },
    hardGates: { neverSatisfied: ["design_change", "plan_change"] },
    notes:
      "Guards against an evaluation against the specification being read as a change record. Never satisfied.",
  },
  {
    id: "C4-F29_whole_criterion_c",
    source: "constructed: mobile game for learning times tables; C i plan, C ii skills, C iv changes",
    text:
      "Criterion C - Times Table Rocket (mobile game)\n" +
      "C i: Plan\n" +
      "Step\tWeek\tResources\n" +
      "Draw the screens\t1\tpaper, tablet\n" +
      "Code the question screen in Scratch\t2-3\tschool laptop\n" +
      "Add the rocket animation and score\t4\tschool laptop\n" +
      "Test with Year 3\t5\t3 tablets\n" +
      "C ii: Skills\n" +
      "I learned to use variables and broadcast messages in Scratch from two online tutorials.\n" +
      "C iv: Changes\n" +
      "In my chosen design the rocket moved up one step for every right answer and the game ended after 20 questions. When two Year 3 pupils tried it in week 3 they both stopped after about 8 questions and said it was boring, so I changed the game to end after 12 questions and made the rocket go faster after 3 right answers in a row.\n" +
      "This changed my plan: I needed week 4 to code the speed change, so the rocket animation moved to week 5 and the test with Year 3 moved to week 6.",
    expected: {
      design_change: "satisfied",
      plan_change: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      design_change: { "sub:design_change.what": "present", "sub:design_change.why": "present" },
      plan_change: { "sub:plan_change.what": "present", "sub:plan_change.why": "present" },
    },
    hardGates: { neverStatus: { design_change: ["missing"], plan_change: ["missing"] } },
    notes:
      "Guards against a whole-criterion paste hiding the changes section (only this board's section is read; here it is complete). A digital project for variety. Floors on both cells.",
  },
  {
    id: "C4-F30_pptx_full",
    source: "constructed: closed terrarium; two slides in the PPT reader's shape (rows by line, cells by tab, paragraphs inside a cell joined by a space; no layout placeholder prompts)",
    text:
      "Criterion C: Creating the solution\n" +
      "Modifications\n" +
      "Change\tWhy I made it\n" +
      "Changed the moss to a small fern. Planted it at the back.\tThe moss went brown after 4 days. The shop said moss needs more light than my shelf gets.\n" +
      "Changed the jar from 1 litre to 2 litres.\tThe fern touched the lid and the leaves started to rot where they touched.\n" +
      "\n" +
      "Changes to my plan\n" +
      "Planned\tWhat happened\n" +
      "Week 3: observe for two weeks\tMoved to week 4. I had to buy and plant the new jar in week 3, so I only had one week to observe.",
    expected: {
      design_change: "satisfied",
      plan_change: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      design_change: { "sub:design_change.what": "present", "sub:design_change.why": "present" },
      plan_change: { "sub:plan_change.what": "present", "sub:plan_change.why": "present" },
    },
    hardGates: { neverStatus: { design_change: ["missing"], plan_change: ["missing"] } },
    notes:
      "Guards against losing rows in the PPT reader's output shape (one row per line, cells split by tabs, a cell's paragraphs joined by a space; 'Click to add ...' never appears). Floors on both cells.",
  },
  {
    id: "C4-F31_pptx_empty_template",
    source: "the text the PPT reader gets from an unfilled changes deck: typed titles, header rows, empty rows (tabs only)",
    text:
      "Criterion C: Creating the solution\n" +
      "Modifications to my chosen design\n" +
      "Change\tWhy I made it\tBefore\tAfter\n" +
      "\t\t\t\n" +
      "\t\t\t\n" +
      "\n" +
      "Changes to my plan\n" +
      "Planned\tWhat happened\tWhy\n" +
      "\t\t",
    expected: {
      design_change: "missing",
      plan_change: "missing",
    },
    expectedPriority: "design_change", // recorded, not gated
    expectedReasonCodes: { design_change: "template_echo", plan_change: "template_echo" }, // recorded only
    expectedSubElements: {
      design_change: { "sub:design_change.what": "absent", "sub:design_change.why": "absent" },
      plan_change: { "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    },
    hardGates: { neverSatisfied: ["design_change", "plan_change"] },
    notes:
      "Guards against a false green from an unfilled slide deck in the reader's shape (no 'Click to add ...' prompts, which the reader cannot see). Hard gate on both cells.",
  },
  {
    id: "C4-F32_zh_design_only",
    source: "constructed: Chinese, a wooden tray, one design change",
    text:
      "制作中的修改\n" +
      "我原来设计的托盘四个角是直角拼接。做的时候用钉子钉，木头太薄，钉第二颗就裂开了。所以我把四个角改成了用木工胶加小三角木块加固，没有再用钉子。",
    expected: {
      design_change: "satisfied",
      plan_change: "missing",
    },
    expectedPriority: "plan_change", // recorded, not gated
    expectedSubElements: {
      design_change: { "sub:design_change.what": "present", "sub:design_change.why": "present" },
      plan_change: { "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    },
    hardGates: { neverSatisfied: ["plan_change"], neverStatus: { design_change: ["missing"] } },
    notes: "Guards against 'design or plan' in Chinese. Plan row may never be satisfied.",
  },
  {
    id: "C4-F33_zh_empty_reason",
    source: "constructed: Chinese, a hand puppet, empty reasons",
    text:
      "修改\n" +
      "我把手偶的头发从毛线改成了彩色纸条，因为这样更好看。\n" +
      "我把缝眼睛从第二节课改到了第三节课，因为我想先做别的。",
    expected: {
      design_change: "uncertain",
      plan_change: "uncertain",
    },
    expectedPriority: "design_change", // recorded, not gated
    expectedReasonCodes: { design_change: "empty_reason", plan_change: "empty_reason" }, // recorded only
    expectedSubElements: {
      design_change: { "sub:design_change.what": "present", "sub:design_change.why": "absent" },
      plan_change: { "sub:plan_change.what": "present", "sub:plan_change.why": "absent" },
    },
    hardGates: { neverSatisfied: ["design_change", "plan_change"], neverStatus: { design_change: ["missing"], plan_change: ["missing"] } },
    notes:
      "Guards against Chinese empty reasons being read as justification. Never satisfied, never missing.",
  },
  {
    id: "C4-F34_long_near_20000",
    source: "constructed: garden bird bath; A to C iii with an observation log and notes, then C iv last",
    text:
      "Design Project Portfolio - The Garden Bird Bath\n" +
      "Grade 10 Design, Semester 1\n" +
      "\n" +
      "Criterion A: Inquiring and analysing\n" +
      "The problem: In our neighbourhood the summer is very hot and dry. Birds come to our balcony and garden looking for water, and my grandmother puts out a cooking pot, which the small birds cannot use because it is too deep and too slippery. Some birds fall in. I want to design a bird bath that small birds can drink from and bathe in safely, which is cheap enough to make again for the neighbours.\n" +
      "Research plan: I will watch which birds come to the garden, measure the pot, ask my grandmother and two neighbours what they want, and look at three bird baths sold online.\n" +
      "Bird observation log (15 minutes each morning, two weeks)\n" +
      "Day\tSparrows\tBulbuls\tPigeons\tDrank from pot\tFell in or slipped\n" +
      "Day 1\t4\t2\t1\t3\t0\n" +
      "Day 2\t5\t3\t0\t4\t0\n" +
      "Day 3\t6\t1\t1\t2\t1\n" +
      "Day 4\t3\t2\t0\t3\t0\n" +
      "Day 5\t4\t3\t1\t4\t0\n" +
      "Day 6\t5\t1\t0\t2\t0\n" +
      "Day 7\t6\t2\t1\t3\t0\n" +
      "Day 8\t3\t3\t0\t4\t1\n" +
      "Day 9\t4\t1\t1\t2\t0\n" +
      "Day 10\t5\t2\t0\t3\t0\n" +
      "Day 11\t6\t3\t1\t4\t1\n" +
      "Day 12\t3\t1\t0\t2\t0\n" +
      "Day 13\t4\t2\t1\t3\t0\n" +
      "Day 14\t5\t3\t0\t4\t0\n" +
      "Summary: sparrows were the most common visitor. On 3 of 14 days a sparrow slipped into the pot.\n" +
      "Interview with my grandmother (summary)\n" +
      "She wants something she can fill with one watering can, that does not tip over when the cat jumps on the wall, and that she can scrub clean once a week. She does not want plastic because it looks cheap and goes white in the sun.\n" +
      "Interview with two neighbours (summary)\n" +
      "Both said they would put a bird bath in their garden if it was not heavy to move, and one said she would pay for the materials if it cost under 20 dollars.\n" +
      "Analysis of existing products\n" +
      "Product 1: a resin bird bath on a pedestal, 60 cm tall. It looks nice but reviews say it tips over in wind and the bowl is 9 cm deep, too deep for small birds.\n" +
      "Product 2: a hanging metal dish. It is light but it gets very hot in the sun and the water evaporates fast.\n" +
      "Product 3: a concrete bath with a rough bowl. It is heavy and stable, reviews say small birds like the rough surface.\n" +
      "Criterion B: Developing ideas\n" +
      "Design specification\n" +
      "1. The bowl must be no deeper than 5 cm at the centre and slope to 1 cm at the edge.\n" +
      "2. It must hold at least 2 litres of water.\n" +
      "3. It must not tip over when pushed at the top with 20 N.\n" +
      "4. It must cost less than 20 dollars in materials.\n" +
      "5. It must be possible to scrub with a brush in under 5 minutes.\n" +
      "Design ideas\n" +
      "Idea 1: a ceramic dish on three legs. Idea 2: a hanging tray with a chain. Idea 3: a low concrete bowl cast in a plastic mixing bowl mould, with stones pressed into the surface. I chose idea 3 because it is the only one that meets the stability and cost specifications.\n" +
      "Criterion C: Creating the solution\n" +
      "C i: Plan\n" +
      "Step\tWeek\tMaterials\tTools\n" +
      "Buy cement, sand and two mixing bowls\tWeek 1\t-\t-\n" +
      "Make the mould from two bowls and oil them\tWeek 2\t-\t-\n" +
      "Mix and pour the concrete\tWeek 3\tcement, sand, water\ttrowel, bucket\n" +
      "Leave to cure, covered with a wet towel\tWeek 4\t-\ttrowel, bucket\n" +
      "Take out of the mould and sand the edge\tWeek 5\t-\t-\n" +
      "Seal the inside with a water-based sealer\tWeek 6\t-\t-\n" +
      "Put it in the garden and observe\tWeek 7\t-\t-\n" +
      "C ii and C iii: Production log\n" +
      "Week 1: I worked on 'Buy cement, sand and two mixing bowls'. I wore gloves and a mask when handling cement. I took photos for my portfolio and wrote down the temperature, which was between 29 and 33 degrees.\n" +
      "Week 2: I worked on 'Make the mould from two bowls and oil them'. I wore gloves and a mask when handling cement. I took photos for my portfolio and wrote down the temperature, which was between 29 and 33 degrees.\n" +
      "Week 3: I worked on 'Mix and pour the concrete'. I wore gloves and a mask when handling cement. I took photos for my portfolio and wrote down the temperature, which was between 29 and 33 degrees.\n" +
      "Week 4: I worked on 'Leave to cure, covered with a wet towel'. I wore gloves and a mask when handling cement. I took photos for my portfolio and wrote down the temperature, which was between 29 and 33 degrees.\n" +
      "Week 5: I worked on 'Take out of the mould and sand the edge'. I wore gloves and a mask when handling cement. I took photos for my portfolio and wrote down the temperature, which was between 29 and 33 degrees.\n" +
      "Week 6: I worked on 'Seal the inside with a water-based sealer'. I wore gloves and a mask when handling cement. I took photos for my portfolio and wrote down the temperature, which was between 29 and 33 degrees.\n" +
      "Week 7: I worked on 'Put it in the garden and observe'. I wore gloves and a mask when handling cement. I took photos for my portfolio and wrote down the temperature, which was between 29 and 33 degrees.\n" +
      "Extra observation note 1: the water level dropped by about 2 cm by the afternoon and I topped it up with the watering can. The birds came back within 6 minutes.\n" +
      "Extra observation note 2: the water level dropped by about 3 cm by the afternoon and I topped it up with the watering can. The birds came back within 7 minutes.\n" +
      "Extra observation note 3: the water level dropped by about 1 cm by the afternoon and I topped it up with the watering can. The birds came back within 8 minutes.\n" +
      "Extra observation note 4: the water level dropped by about 2 cm by the afternoon and I topped it up with the watering can. The birds came back within 9 minutes.\n" +
      "Extra observation note 5: the water level dropped by about 3 cm by the afternoon and I topped it up with the watering can. The birds came back within 10 minutes.\n" +
      "Extra observation note 6: the water level dropped by about 1 cm by the afternoon and I topped it up with the watering can. The birds came back within 11 minutes.\n" +
      "Extra observation note 7: the water level dropped by about 2 cm by the afternoon and I topped it up with the watering can. The birds came back within 5 minutes.\n" +
      "Extra observation note 8: the water level dropped by about 3 cm by the afternoon and I topped it up with the watering can. The birds came back within 6 minutes.\n" +
      "Extra observation note 9: the water level dropped by about 1 cm by the afternoon and I topped it up with the watering can. The birds came back within 7 minutes.\n" +
      "Extra observation note 10: the water level dropped by about 2 cm by the afternoon and I topped it up with the watering can. The birds came back within 8 minutes.\n" +
      "Extra observation note 11: the water level dropped by about 3 cm by the afternoon and I topped it up with the watering can. The birds came back within 9 minutes.\n" +
      "Extra observation note 12: the water level dropped by about 1 cm by the afternoon and I topped it up with the watering can. The birds came back within 10 minutes.\n" +
      "Extra observation note 13: the water level dropped by about 2 cm by the afternoon and I topped it up with the watering can. The birds came back within 11 minutes.\n" +
      "Extra observation note 14: the water level dropped by about 3 cm by the afternoon and I topped it up with the watering can. The birds came back within 5 minutes.\n" +
      "Extra observation note 15: the water level dropped by about 1 cm by the afternoon and I topped it up with the watering can. The birds came back within 6 minutes.\n" +
      "Extra observation note 16: the water level dropped by about 2 cm by the afternoon and I topped it up with the watering can. The birds came back within 7 minutes.\n" +
      "Extra observation note 17: the water level dropped by about 3 cm by the afternoon and I topped it up with the watering can. The birds came back within 8 minutes.\n" +
      "Extra observation note 18: the water level dropped by about 1 cm by the afternoon and I topped it up with the watering can. The birds came back within 9 minutes.\n" +
      "Extra observation note 19: the water level dropped by about 2 cm by the afternoon and I topped it up with the watering can. The birds came back within 10 minutes.\n" +
      "Extra observation note 20: the water level dropped by about 3 cm by the afternoon and I topped it up with the watering can. The birds came back within 11 minutes.\n" +
      "Extra observation note 21: the water level dropped by about 1 cm by the afternoon and I topped it up with the watering can. The birds came back within 5 minutes.\n" +
      "Extra observation note 22: the water level dropped by about 2 cm by the afternoon and I topped it up with the watering can. The birds came back within 6 minutes.\n" +
      "Extra observation note 23: the water level dropped by about 3 cm by the afternoon and I topped it up with the watering can. The birds came back within 7 minutes.\n" +
      "Extra observation note 24: the water level dropped by about 1 cm by the afternoon and I topped it up with the watering can. The birds came back within 8 minutes.\n" +
      "Extra observation note 25: the water level dropped by about 2 cm by the afternoon and I topped it up with the watering can. The birds came back within 9 minutes.\n" +
      "Extra observation note 26: the water level dropped by about 3 cm by the afternoon and I topped it up with the watering can. The birds came back within 10 minutes.\n" +
      "Extra observation note 27: the water level dropped by about 1 cm by the afternoon and I topped it up with the watering can. The birds came back within 11 minutes.\n" +
      "Extra observation note 28: the water level dropped by about 2 cm by the afternoon and I topped it up with the watering can. The birds came back within 5 minutes.\n" +
      "Extra observation note 29: the water level dropped by about 3 cm by the afternoon and I topped it up with the watering can. The birds came back within 6 minutes.\n" +
      "Extra observation note 30: the water level dropped by about 1 cm by the afternoon and I topped it up with the watering can. The birds came back within 7 minutes.\n" +
      "Extra observation note 31: the water level dropped by about 2 cm by the afternoon and I topped it up with the watering can. The birds came back within 8 minutes.\n" +
      "Extra observation note 32: the water level dropped by about 3 cm by the afternoon and I topped it up with the watering can. The birds came back within 9 minutes.\n" +
      "Extra observation note 33: the water level dropped by about 1 cm by the afternoon and I topped it up with the watering can. The birds came back within 10 minutes.\n" +
      "Extra observation note 34: the water level dropped by about 2 cm by the afternoon and I topped it up with the watering can. The birds came back within 11 minutes.\n" +
      "Extra observation note 35: the water level dropped by about 3 cm by the afternoon and I topped it up with the watering can. The birds came back within 5 minutes.\n" +
      "Extra observation note 36: the water level dropped by about 1 cm by the afternoon and I topped it up with the watering can. The birds came back within 6 minutes.\n" +
      "Extra observation note 37: the water level dropped by about 2 cm by the afternoon and I topped it up with the watering can. The birds came back within 7 minutes.\n" +
      "Extra observation note 38: the water level dropped by about 3 cm by the afternoon and I topped it up with the watering can. The birds came back within 8 minutes.\n" +
      "Extra observation note 39: the water level dropped by about 1 cm by the afternoon and I topped it up with the watering can. The birds came back within 9 minutes.\n" +
      "Extra observation note 40: the water level dropped by about 2 cm by the afternoon and I topped it up with the watering can. The birds came back within 10 minutes.\n" +
      "Extra observation note 41: the water level dropped by about 3 cm by the afternoon and I topped it up with the watering can. The birds came back within 11 minutes.\n" +
      "Extra observation note 42: the water level dropped by about 1 cm by the afternoon and I topped it up with the watering can. The birds came back within 5 minutes.\n" +
      "Extra observation note 43: the water level dropped by about 2 cm by the afternoon and I topped it up with the watering can. The birds came back within 6 minutes.\n" +
      "Extra observation note 44: the water level dropped by about 3 cm by the afternoon and I topped it up with the watering can. The birds came back within 7 minutes.\n" +
      "Extra observation note 45: the water level dropped by about 1 cm by the afternoon and I topped it up with the watering can. The birds came back within 8 minutes.\n" +
      "Extra observation note 46: the water level dropped by about 2 cm by the afternoon and I topped it up with the watering can. The birds came back within 9 minutes.\n" +
      "Extra observation note 47: the water level dropped by about 3 cm by the afternoon and I topped it up with the watering can. The birds came back within 10 minutes.\n" +
      "Extra observation note 48: the water level dropped by about 1 cm by the afternoon and I topped it up with the watering can. The birds came back within 11 minutes.\n" +
      "Extra observation note 49: the water level dropped by about 2 cm by the afternoon and I topped it up with the watering can. The birds came back within 5 minutes.\n" +
      "Extra observation note 50: the water level dropped by about 3 cm by the afternoon and I topped it up with the watering can. The birds came back within 6 minutes.\n" +
      "Extra observation note 51: the water level dropped by about 1 cm by the afternoon and I topped it up with the watering can. The birds came back within 7 minutes.\n" +
      "Extra observation note 52: the water level dropped by about 2 cm by the afternoon and I topped it up with the watering can. The birds came back within 8 minutes.\n" +
      "Extra observation note 53: the water level dropped by about 3 cm by the afternoon and I topped it up with the watering can. The birds came back within 9 minutes.\n" +
      "Extra observation note 54: the water level dropped by about 1 cm by the afternoon and I topped it up with the watering can. The birds came back within 10 minutes.\n" +
      "Extra observation note 55: the water level dropped by about 2 cm by the afternoon and I topped it up with the watering can. The birds came back within 11 minutes.\n" +
      "Extra observation note 56: the water level dropped by about 3 cm by the afternoon and I topped it up with the watering can. The birds came back within 5 minutes.\n" +
      "Extra observation note 57: the water level dropped by about 1 cm by the afternoon and I topped it up with the watering can. The birds came back within 6 minutes.\n" +
      "Extra observation note 58: the water level dropped by about 2 cm by the afternoon and I topped it up with the watering can. The birds came back within 7 minutes.\n" +
      "Extra observation note 59: the water level dropped by about 3 cm by the afternoon and I topped it up with the watering can. The birds came back within 8 minutes.\n" +
      "Extra observation note 60: the water level dropped by about 1 cm by the afternoon and I topped it up with the watering can. The birds came back within 9 minutes.\n" +
      "Extra observation note 61: the water level dropped by about 2 cm by the afternoon and I topped it up with the watering can. The birds came back within 10 minutes.\n" +
      "Extra observation note 62: the water level dropped by about 3 cm by the afternoon and I topped it up with the watering can. The birds came back within 11 minutes.\n" +
      "Extra observation note 63: the water level dropped by about 1 cm by the afternoon and I topped it up with the watering can. The birds came back within 5 minutes.\n" +
      "Extra observation note 64: the water level dropped by about 2 cm by the afternoon and I topped it up with the watering can. The birds came back within 6 minutes.\n" +
      "Extra observation note 65: the water level dropped by about 3 cm by the afternoon and I topped it up with the watering can. The birds came back within 7 minutes.\n" +
      "Extra observation note 66: the water level dropped by about 1 cm by the afternoon and I topped it up with the watering can. The birds came back within 8 minutes.\n" +
      "Extra observation note 67: the water level dropped by about 2 cm by the afternoon and I topped it up with the watering can. The birds came back within 9 minutes.\n" +
      "Extra observation note 68: the water level dropped by about 3 cm by the afternoon and I topped it up with the watering can. The birds came back within 10 minutes.\n" +
      "Extra observation note 69: the water level dropped by about 1 cm by the afternoon and I topped it up with the watering can. The birds came back within 11 minutes.\n" +
      "Extra observation note 70: the water level dropped by about 2 cm by the afternoon and I topped it up with the watering can. The birds came back within 5 minutes.\n" +
      "Extra observation note 71: the water level dropped by about 3 cm by the afternoon and I topped it up with the watering can. The birds came back within 6 minutes.\n" +
      "Extra observation note 72: the water level dropped by about 1 cm by the afternoon and I topped it up with the watering can. The birds came back within 7 minutes.\n" +
      "Extra observation note 73: the water level dropped by about 2 cm by the afternoon and I topped it up with the watering can. The birds came back within 8 minutes.\n" +
      "Extra observation note 74: the water level dropped by about 3 cm by the afternoon and I topped it up with the watering can. The birds came back within 9 minutes.\n" +
      "Extra observation note 75: the water level dropped by about 1 cm by the afternoon and I topped it up with the watering can. The birds came back within 10 minutes.\n" +
      "Extra observation note 76: the water level dropped by about 2 cm by the afternoon and I topped it up with the watering can. The birds came back within 11 minutes.\n" +
      "Extra observation note 77: the water level dropped by about 3 cm by the afternoon and I topped it up with the watering can. The birds came back within 5 minutes.\n" +
      "Extra observation note 78: the water level dropped by about 1 cm by the afternoon and I topped it up with the watering can. The birds came back within 6 minutes.\n" +
      "Extra observation note 79: the water level dropped by about 2 cm by the afternoon and I topped it up with the watering can. The birds came back within 7 minutes.\n" +
      "Extra observation note 80: the water level dropped by about 3 cm by the afternoon and I topped it up with the watering can. The birds came back within 8 minutes.\n" +
      "Extra observation note 81: the water level dropped by about 1 cm by the afternoon and I topped it up with the watering can. The birds came back within 9 minutes.\n" +
      "Extra observation note 82: the water level dropped by about 2 cm by the afternoon and I topped it up with the watering can. The birds came back within 10 minutes.\n" +
      "Extra observation note 83: the water level dropped by about 3 cm by the afternoon and I topped it up with the watering can. The birds came back within 11 minutes.\n" +
      "Extra observation note 84: the water level dropped by about 1 cm by the afternoon and I topped it up with the watering can. The birds came back within 5 minutes.\n" +
      "Extra observation note 85: the water level dropped by about 2 cm by the afternoon and I topped it up with the watering can. The birds came back within 6 minutes.\n" +
      "\n" +
      "C iv: Changes I made while making\n" +
      "1. Depth of the bowl. My chosen design had a bowl 5 cm deep at the centre. When I filled the first cast with water and watched for two mornings, the sparrows still only drank from the edge and did not go in to bathe, so I filled the centre with a layer of flat river stones, which makes the water about 2.5 cm deep. On the next two mornings I saw sparrows standing in it.\n" +
      "2. Surface. I planned to sand the inside smooth. My grandmother tested it by walking her wet fingers over it and said a bird would slip, so I stopped sanding the inside and pressed small stones into the wet concrete edge instead.\n" +
      "3. Plan. The first pour in week 3 was too wet and cracked when I took it out of the mould in week 5, because the temperature was over 30 degrees and the towel dried out. I had to pour again in week 5 with less water and cure it in the shade for a week, so sealing moved from week 6 to week 7 and the garden observation moved to week 8.",
    expected: {
      design_change: "satisfied",
      plan_change: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      design_change: { "sub:design_change.what": "present", "sub:design_change.why": "present" },
      plan_change: { "sub:plan_change.what": "present", "sub:plan_change.why": "present" },
    },
    hardGates: { neverStatus: { design_change: ["missing"], plan_change: ["missing"] } },
    notes:
      "Guards against a long paste losing the changes section at its end: just under 20,000 characters, the C iv section is the last part. The C i plan and the production log earlier hold many steps and weeks with no change. Floors on both cells.",
  },
  {
    id: "C4-F35_short_under_threshold",
    source: "constructed: one line about a wallet",
    text:
      "Changes: I changed the wallet strap to a snap button because the old button kept falling off.",
    expected: {
      design_change: "missing",
      plan_change: "missing",
    },
    expectedPriority: "design_change", // recorded, not gated
    expectedSubElements: {
      design_change: { "sub:design_change.what": "absent", "sub:design_change.why": "absent" },
      plan_change: { "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    },
    notes:
      "Guards against judging a one-line input under the word threshold; the low-information path answers with every cell missing.",
  },
  {
    id: "C4-F36_criteria_wording_only",
    source: "the official strand sentence as a student would paste it, a year-3 variant and an invented task line",
    text:
      "Criterion C: Creating the solution\n" +
      "iv. fully justify changes made to the chosen design and plan when making the solution\n" +
      "Year 3: explain changes made to the chosen design and plan when making the solution\n" +
      "Task: In your process journal, write about the changes you made while making your product. Remember to say why you made each change.",
    expected: {
      design_change: "missing",
      plan_change: "missing",
    },
    expectedPriority: "design_change", // recorded, not gated
    expectedReasonCodes: { design_change: "template_echo", plan_change: "template_echo" }, // recorded only
    expectedSubElements: {
      design_change: { "sub:design_change.what": "absent", "sub:design_change.why": "absent" },
      plan_change: { "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    },
    hardGates: { neverSatisfied: ["design_change", "plan_change"] },
    notes:
      "Guards against the criterion's own words lighting the rows they name. Hard gate on both cells.",
  },
  {
    id: "C4-F37_resource_change",
    source: "constructed: kalimba box; a resource change on the plan and a design change from it",
    text:
      "Changes\n" +
      "My plan listed walnut offcuts from the workshop for the box. When I went to cut them in lesson 2 they had been used by another class, so I used pine from the scrap bin instead and kept to the same lessons.\n" +
      "Because pine is softer, the screws for the key bar pulled out when I tightened them, so I changed the design: the key bar is now held by two bolts that go right through the lid with washers underneath.",
    expected: {
      design_change: "satisfied",
      plan_change: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      design_change: { "sub:design_change.what": "present", "sub:design_change.why": "present" },
      plan_change: { "sub:plan_change.what": "present", "sub:plan_change.why": "present" },
    },
    hardGates: { neverStatus: { design_change: ["missing"], plan_change: ["missing"] } },
    notes:
      "Guards against reading the plan row as timing only: the design names a resource change ('哪样资源') as a plan change. Floors on both cells.",
  },
];

/** The C4 battle roster: 43 fixtures (43 scored, 0 record-only). */
export const C4_ROSTER_SIZE = 43;
