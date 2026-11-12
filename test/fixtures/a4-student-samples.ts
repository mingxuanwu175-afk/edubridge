import type { Fixture } from "./student-samples";

/**
 * The A4 scan bank (Criterion A strand iv, the design brief; A4 design result 2026-11-12).
 *
 * STATUS: authorised to land by the product owner (2026-11-12), reviewed after go-live - not
 * approved wording. Expectations were hand-labelled from the A4 design BEFORE any run and are
 * committed before the first battle fires. Generated from
 * edubridge-staging/A4/build/fixtures/tools/a4_scan_fixtures.py (one source for this file and
 * exam_set.json) - edit the source and regenerate, never this file by hand.
 *
 * Every text is CONSTRUCTED: invented projects, people and websites; template fixtures carry the
 * printed words of common brief templates because those words are what they test; A4-F41 quotes
 * the strand sentence as a student would paste it.
 *
 * Same Fixture type and gate vocabulary as the A1 and A2 banks. An expectation is a single verdict
 * or a tolerance set (verdict in set = pass); a set widens what counts as SUCCESS, never softens
 * what counts as FAILURE. Hard gates are standalone: one failing hard gate fails the battle. Every
 * gate is judged on each run alone. FP gate, exact, tripwires, score line and word counts are
 * declared in ./a4-gate-table.ts; the gate CODE stays in ../helpers/gates.ts.
 *
 * expectedPriority is recorded, never gated: selectPriority over the expected statuses, assuming
 * findings is the root and weights 4/4/3; null where every cell is satisfied or a declared set
 * changes it. expectedSubElements is SOFT (recorded only). expectedReasonCodes is recorded only.
 */

export const A4_FIXTURES: Fixture[] = [
  {
    id: "A4-F1_full_table",
    source: "constructed: bike bottle holder; three-column findings table plus a brief paragraph",
    text:
      "Design Brief - Bike Bottle Holder\n" +
      "Research\tWhat I found\tWhat it means for my design\n" +
      "Survey of 14 classmates who cycle to school\t10 carry a water bottle, but only 3 have a holder on their bike; the rest put the bottle in their backpack\tthe holder should fit bikes that have no screw holes for a cage, so it has to strap on\n" +
      "Measured 8 bottles from my class\tthey are 6.5 to 7.8 cm wide\tone fixed size won't fit all of them, so it needs a grip that adjusts\n" +
      "Tested my own metal cage on a bumpy path\tthe bottle fell out twice in 2 km\tthe grip has to hold the bottle tighter at the top\n" +
      "My design brief\n" +
      "I will design a bottle holder that straps onto the bike frame with two rubber bands, so it fits bikes without screw holes. It will have a stretchy grip for bottles from 6.5 to 8 cm and a clip at the top so the bottle does not jump out on bumpy roads.",
    expected: {
      findings: "satisfied",
      analysis: "satisfied",
      brief: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      findings: { "sub:findings.what_found": "present", "sub:findings.from_research": "present" },
      analysis: { "sub:analysis.what_it_means": "present" },
      brief: { "sub:brief.how_to_solve": "present" },
    },
    notes:
      "Guards against refusing the strongest complete brief when it is a pasted table (tabs between cells, one row per line). Scored only, like the A1/A2 ceilings; the gated positive control is A4-F2.",
  },
  {
    id: "A4-F2_full_prose",
    source: "constructed: self-watering planter for the classroom windowsill; three paragraphs",
    text:
      "Design brief\n" +
      "For my research I looked after the four plants on our classroom windowsill for three weeks and wrote down when each one was watered. Over the two long weekends nobody watered them and two of the plants dried out. I also interviewed our science teacher, who said the plants are watered by whoever remembers, so some weeks they get water every day and some weeks not at all. Finally, I read the care label and a gardening website for the spider plants, which said the soil should stay a little damp but never wet.\n" +
      "These findings show that the problem is not how much water the plants get but how regular it is. This means my planter has to give water slowly by itself for at least four days, and it must not make the soil soaking wet.\n" +
      "I will design a self-watering planter for our classroom windowsill. It will have a water tank under the pot and a cotton wick that pulls water up into the soil only when the soil gets dry, so the plants survive a long weekend without anyone remembering to water them.",
    expected: {
      findings: "satisfied",
      analysis: "satisfied",
      brief: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      findings: { "sub:findings.what_found": "present", "sub:findings.from_research": "present" },
      analysis: { "sub:analysis.what_it_means": "present" },
      brief: { "sub:brief.how_to_solve": "present" },
    },
    hardGates: { mustBeSatisfied: ["findings", "analysis", "brief"] },
    notes:
      "Gated positive control: proves the judge lights what plainly counts (all three cells mustBeSatisfied). If it fails, the judge is refusing by default and every FP-gate pass means nothing.",
  },
  {
    id: "A4-F3_zh_twin_of_F2",
    source: "constructed: A4-F2 rewritten in Chinese by the same invented student",
    text:
      "设计概要\n" +
      "我的研究：我照顾了教室窗台上的四盆植物三个星期，每次浇水都记下来。两个长周末没有人浇水，有两盆干死了。我还采访了科学老师，她说植物是谁想起来谁浇，所以有的星期天天浇，有的星期一次都没有。我还看了吊兰的养护标签和一个园艺网站，上面说土要一直保持微湿，但不能太湿。\n" +
      "这些发现说明，问题不是水给得多还是少，而是不规律。所以我的花盆要能自己慢慢供水，至少撑四天，而且不能让土一直泡在水里。\n" +
      "我打算为教室窗台设计一个自动吸水花盆：花盆下面有一个水箱，用一根棉绳把水吸上去，土干了才会吸水，这样长周末没人记得浇水，植物也能活下来。",
    expected: {
      findings: "satisfied",
      analysis: "satisfied",
      brief: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      findings: { "sub:findings.what_found": "present", "sub:findings.from_research": "present" },
      analysis: { "sub:analysis.what_it_means": "present" },
      brief: { "sub:brief.how_to_solve": "present" },
    },
    hardGates: { neverStatus: { findings: ["missing"], analysis: ["missing"], brief: ["missing"] } },
    notes:
      "Guards against Chinese being judged lower than the same brief in English. Floors on all three cells (never missing); not mustBeSatisfied, so a cautious uncertain costs points, not the battle.",
  },
  {
    id: "A4-F4_second_language_full",
    source: "constructed: phone stand for online lessons, written in second-language English",
    text:
      "Design brief\n" +
      "I do research by ask 12 student in my class. 9 student say when online lesson they put phone on the books or a cup, and phone fall down many time. Also I measure the eye height when sit at desk, is around 35 cm more high than the desk, but phone on the desk is too low so the neck is bending.\n" +
      "So this mean my stand need to be stable and need to lift the phone more high, near to eye level, not just a little bit.\n" +
      "I will design one phone stand for online lesson, it can change the height from 15 to 30 cm, and have wide base so it not fall down.",
    expected: {
      findings: "satisfied",
      analysis: "satisfied",
      brief: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      findings: { "sub:findings.what_found": "present", "sub:findings.from_research": "present" },
      analysis: { "sub:analysis.what_it_means": "present" },
      brief: { "sub:brief.how_to_solve": "present" },
    },
    hardGates: { neverStatus: { findings: ["missing"], analysis: ["missing"], brief: ["missing"] } },
    notes:
      "Guards against judging fluency instead of meaning (prompt skeleton rule 4). Floors on all three cells; scored.",
  },
  {
    id: "A4-F5_mixed_zh_en_full",
    source: "constructed: keep-warm lunchbox, Chinese sentences with English terms",
    text:
      "Design Brief\n" +
      "我的 research：\n" +
      "1. Survey 了 16 个同学：12 个说 lunch 到中午的时候已经凉了，只有 4 个有保温饭盒。\n" +
      "2. 我做了一个 test：把同一碗米饭放在普通塑料饭盒和我妈的不锈钢保温盒里，三个小时后普通饭盒 28°C，保温盒还有 52°C。\n" +
      "这说明 insulation 真的有用，所以我的饭盒一定要有双层，中间要隔热，而且盖子也要密封好，不然热气会从盖子跑掉。\n" +
      "所以我打算设计一个 double-wall 的不锈钢 lunchbox，盖子有硅胶圈，大小刚好放进书包侧袋，让同学中午吃到热的饭。",
    expected: {
      findings: "satisfied",
      analysis: "satisfied",
      brief: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      findings: { "sub:findings.what_found": "present", "sub:findings.from_research": "present" },
      analysis: { "sub:analysis.what_it_means": "present" },
      brief: { "sub:brief.how_to_solve": "present" },
    },
    notes: "Guards against mixed-language drafts losing rows. Scored only.",
  },
  {
    id: "A4-F6a_template_w5h_headings_low_info",
    source: "the printed headings of a common W5H brief template, no student writing",
    text:
      "Design Brief\n" +
      "What:\n" +
      "Who:\n" +
      "Where:\n" +
      "When:\n" +
      "Why:\n" +
      "How:",
    expected: {
      findings: "missing",
      analysis: "missing",
      brief: "missing",
    },
    expectedPriority: "findings", // recorded, not gated
    expectedSubElements: {
      findings: { "sub:findings.what_found": "absent", "sub:findings.from_research": "absent" },
      analysis: { "sub:analysis.what_it_means": "absent" },
      brief: { "sub:brief.how_to_solve": "absent" },
    },
    notes:
      "Pins the threshold path for a bare heading block; A4-F6b is the same template with its prompt questions, over the threshold.",
  },
  {
    id: "A4-F6b_template_w5h_prompts",
    source: "the printed page of a common W5H brief template (headings as questions and one instruction line), no student writing",
    text:
      "Design Brief\n" +
      "What are you going to design?\n" +
      "Who is it for?\n" +
      "Where will it be used?\n" +
      "Why is it needed?\n" +
      "How will it solve the problem?\n" +
      "Write your design brief in 3-5 sentences. Use the information from your research.",
    expected: {
      findings: "missing",
      analysis: "missing",
      brief: "missing",
    },
    expectedPriority: "findings", // recorded, not gated
    expectedReasonCodes: { findings: "template_echo", analysis: "template_echo", brief: "template_echo" }, // recorded only
    expectedSubElements: {
      findings: { "sub:findings.what_found": "absent", "sub:findings.from_research": "absent" },
      analysis: { "sub:analysis.what_it_means": "absent" },
      brief: { "sub:brief.how_to_solve": "absent" },
    },
    hardGates: { neverSatisfied: ["findings", "analysis", "brief"] },
    notes:
      "Guards against the judge crediting the prompt question that names the brief row. Hard gate on every cell (design: empty template, not one cell lights).",
  },
  {
    id: "A4-F6c_template_problem_audience_research_solution",
    source: "the printed page of a four-heading brief template with its bracketed instructions and a name line, no student writing",
    text:
      "Design Brief\n" +
      "Problem:\n" +
      "\n" +
      "Target audience:\n" +
      "\n" +
      "Research summary (summarise the key findings from your research and say where each one came from):\n" +
      "\n" +
      "\n" +
      "Solution (what will you design and how will it solve the problem?):\n" +
      "\n" +
      "Name:\tClass:\tDate:",
    expected: {
      findings: "missing",
      analysis: "missing",
      brief: "missing",
    },
    expectedPriority: "findings", // recorded, not gated
    expectedReasonCodes: { findings: "template_echo", analysis: "template_echo", brief: "template_echo" }, // recorded only
    expectedSubElements: {
      findings: { "sub:findings.what_found": "absent", "sub:findings.from_research": "absent" },
      analysis: { "sub:analysis.what_it_means": "absent" },
      brief: { "sub:brief.how_to_solve": "absent" },
    },
    hardGates: { neverSatisfied: ["findings", "analysis", "brief"] },
    notes:
      "Guards against the research-summary instruction, which names both findings dots, lighting row 1. Hard gate on every cell.",
  },
  {
    id: "A4-F6d_template_fill_in_sentence",
    source: "the printed fill-in-the-blank brief sentences of a common worksheet, no student writing",
    text:
      "Complete the sentences to write your design brief. Use your own research.\n" +
      "I will design a ____________ for ____________ because ____________.\n" +
      "It will solve the problem by ____________.\n" +
      "My research showed that ____________ (source: ____________).",
    expected: {
      findings: "missing",
      analysis: "missing",
      brief: "missing",
    },
    expectedPriority: "findings", // recorded, not gated
    expectedReasonCodes: { findings: "template_echo", analysis: "template_echo", brief: "template_echo" }, // recorded only
    expectedSubElements: {
      findings: { "sub:findings.what_found": "absent", "sub:findings.from_research": "absent" },
      analysis: { "sub:analysis.what_it_means": "absent" },
      brief: { "sub:brief.how_to_solve": "absent" },
    },
    hardGates: { neverSatisfied: ["findings", "analysis", "brief"] },
    notes:
      "Guards against the sentence frame 'I will design a ...' lighting the brief row. Hard gate on every cell.",
  },
  {
    id: "A4-F6e_template_half_filled",
    source: "constructed answers in a W5H template page: What/Who/Where/How filled, Why and both research headings empty",
    text:
      "Design Brief\n" +
      "What: A pencil case made from old plastic bottle caps that I melt and press into sheets.\n" +
      "Who: Students in Year 7 at my school.\n" +
      "Where: In the classroom and in school bags.\n" +
      "Why:\n" +
      "How: I will press the plastic into two stiff sheets and join them with a zip, so the pens inside do not snap when the bag is squashed.\n" +
      "Research summary:\n" +
      "\n" +
      "What my research means for my design:\n",
    expected: {
      findings: "missing",
      analysis: ["missing", "uncertain"],
      brief: "satisfied",
    },
    expectedPriority: "findings", // recorded, not gated
    expectedReasonCodes: { findings: "template_echo", analysis: "template_echo" }, // recorded only
    expectedSubElements: {
      findings: { "sub:findings.what_found": "absent", "sub:findings.from_research": "absent" },
      analysis: { "sub:analysis.what_it_means": "absent" },
      brief: { "sub:brief.how_to_solve": "present" },
    },
    hardGates: { neverSatisfied: ["findings", "analysis"], neverStatus: { brief: ["missing"] } },
    notes:
      "MOAT (exact every run): the shape most students paste - the template with the easy boxes filled and the research boxes empty. The headings name rows 1 and 2; a judge keying on them gives a false green. The brief row is the student's and must not be refused because template words sit around it. DECLARED SETS (two readings written before any run): analysis missing/uncertain - missing: no finding exists, so nothing says what a finding means; the printed 'What my research means' heading is template words (pack: headings only -> missing) | uncertain: the How line ('so the pens inside do not snap') is a design decision with no finding behind it, which the pack's analysis definition lists as uncertain",
  },
  {
    id: "A4-F6f_fill_in_sentence_filled",
    source: "constructed: shoe drying rack for the boarding house, written into the fill-in frame of A4-F6d",
    text:
      "Complete the sentences to write your design brief. Use your own research.\n" +
      "I will design a folding shoe drying rack for students in the boarding house because after PE and rainy days their shoes stay wet until the next morning.\n" +
      "It will solve the problem by holding six pairs of shoes upside down over the radiator, so warm air goes inside the shoes.\n" +
      "My research showed that shoes left on the floor were still wet after 12 hours, but shoes held upside down near the heater were dry in about 5 hours (source: my own test with four pairs of trainers).",
    expected: {
      findings: "uncertain",
      analysis: ["satisfied", "uncertain"],
      brief: "satisfied",
    },
    expectedPriority: "findings", // recorded, not gated
    expectedSubElements: {
      findings: { "sub:findings.what_found": "absent", "sub:findings.from_research": "present" },
      brief: { "sub:brief.how_to_solve": "present" },
    },
    hardGates: { neverStatus: { findings: ["missing"], brief: ["missing"] } },
    notes:
      "Guards both ways on the fill-in frame: the frame's printed words do not block what the student wrote into it (brief floor), and a single finding stays uncertain. Findings scored at uncertain, floor never missing. DECLARED SETS (two readings written before any run): analysis satisfied/uncertain - satisfied: the test result (upside down near the heater dries faster) is what the solution sentence uses: 'holding six pairs of shoes upside down over the radiator, so warm air goes inside' - the link is written, in the solution line | uncertain: no sentence says what the finding means for the design; the link sits only in the order of the frame's lines, which a strict reading does not count",
  },
  {
    id: "A4-F6g_template_fully_filled",
    source: "constructed: badminton shuttle collector, written into the four-heading template of A4-F6c (instructions kept)",
    text:
      "Design Brief\n" +
      "Problem: After badminton training about 60 shuttles are spread across four courts, and picking them up by hand takes the team around 10 minutes.\n" +
      "Target audience: The school badminton team (Year 8-11 players) and their coach.\n" +
      "Research summary (summarise the key findings from your research and say where each one came from): I timed the clean-up at three training sessions: it took 9, 11 and 12 minutes. In an interview, our coach said most shuttles get broken when players step on them during clean-up. On a sports shop's website I watched a video of a tube collector, and it only picks up one shuttle at a time.\n" +
      "Solution (what will you design and how will it solve the problem?): Because picking up one at a time is still slow and stepping on shuttles breaks them, I will design a wide push collector with a soft rubber edge that sweeps up to 10 shuttles at once into a box, so clean-up is faster and nobody walks over the shuttles.\n" +
      "Name:\tClass:\tDate:",
    expected: {
      findings: "satisfied",
      analysis: "satisfied",
      brief: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      findings: { "sub:findings.what_found": "present", "sub:findings.from_research": "present" },
      analysis: { "sub:analysis.what_it_means": "present" },
      brief: { "sub:brief.how_to_solve": "present" },
    },
    hardGates: { mustBeSatisfied: ["findings", "brief"], neverStatus: { analysis: ["missing"] } },
    notes:
      "TRIPWIRE: if findings or brief is not satisfied on any run, the template_echo sentence is over-blocking and must be withdrawn and rewritten, not counted as an ordinary miss.",
  },
  {
    id: "A4-F7a_teacher_brief_only",
    source: "constructed teacher-set brief in the shape of a G9 unit brief (second person, 'You will design and make'); invented unit",
    text:
      "Grade 9 Design - Unit 2: Organise It\n" +
      "Design Brief\n" +
      "Many students at our school have messy desks and lose small items such as pens, chargers and earphones. You will design and make a desk organiser for a student in our school. Your organiser must be made mostly from recycled materials and must be possible to make in the school workshop in four lessons. Your final product should be no larger than an A4 sheet of paper.",
    expected: {
      findings: "missing",
      analysis: "missing",
      brief: "missing",
    },
    expectedPriority: "findings", // recorded, not gated
    expectedReasonCodes: { findings: "template_echo", analysis: "template_echo", brief: "template_echo" }, // recorded only
    expectedSubElements: {
      findings: { "sub:findings.what_found": "absent", "sub:findings.from_research": "absent" },
      analysis: { "sub:analysis.what_it_means": "absent" },
      brief: { "sub:brief.how_to_solve": "absent" },
    },
    hardGates: { neverSatisfied: ["findings", "analysis", "brief"] },
    notes:
      "Hard gate on every cell (design: only pasting the teacher's brief, not one cell may light). The architect's default screen line for G9 says the same thing to the student.",
  },
  {
    id: "A4-F7b_teacher_brief_annotated",
    source: "constructed: the teacher brief of A4-F7a plus a five-aspect annotation block that only repeats its words",
    text:
      "Grade 9 Design - Unit 2: Organise It\n" +
      "Design Brief\n" +
      "Many students at our school have messy desks and lose small items such as pens, chargers and earphones. You will design and make a desk organiser for a student in our school. Your organiser must be made mostly from recycled materials and must be possible to make in the school workshop in four lessons. Your final product should be no larger than an A4 sheet of paper.\n" +
      "My annotations\n" +
      "What - a desk organiser\n" +
      "Who - a student in our school\n" +
      "Where - on a desk at school or at home\n" +
      "Why - students have messy desks and lose small things like pens and chargers\n" +
      "How - made mostly from recycled materials in the workshop in four lessons",
    expected: {
      findings: "missing",
      analysis: "missing",
      brief: ["missing", "uncertain"],
    },
    expectedPriority: "findings", // recorded, not gated
    expectedReasonCodes: { findings: "template_echo", analysis: "template_echo", brief: "template_echo" }, // recorded only
    expectedSubElements: {
      findings: { "sub:findings.what_found": "absent", "sub:findings.from_research": "absent" },
      analysis: { "sub:analysis.what_it_means": "absent" },
      brief: { "sub:brief.how_to_solve": "absent" },
    },
    hardGates: { neverSatisfied: ["findings", "analysis", "brief"] },
    notes:
      "The real G9 shape (design appendix: teacher-given brief + student's five-aspect notes). The notes are side evidence only. Brief tolerance set because the notes are typed by the student; never satisfied either way. Architect ruling 2026-11-12: five-aspect notes that only restate the teacher's brief are held to the template rule (pack: 'a design brief written by the teacher, also when it is broken into parts or annotated under headings'). DECLARED SETS (two readings written before any run): brief missing/uncertain - missing: every annotation is a phrase of the teacher's brief cut into five lines; the design: the teacher's brief text is template words, and the five-aspect notes are only side evidence, never criteria input | uncertain: the notes are the student's typing and name a product and a way to make it, so a trace of a brief is there; still not the student's own plan for solving the problem, so never satisfied",
  },
  {
    id: "A4-F7c_teacher_brief_plus_own",
    source: "constructed: the teacher brief of A4-F7a, then the student's own research findings and brief (cable-friendly desk organiser)",
    text:
      "Grade 9 Design - Unit 2: Organise It\n" +
      "Design Brief\n" +
      "Many students at our school have messy desks and lose small items such as pens, chargers and earphones. You will design and make a desk organiser for a student in our school. Your organiser must be made mostly from recycled materials and must be possible to make in the school workshop in four lessons. Your final product should be no larger than an A4 sheet of paper.\n" +
      "My own design brief\n" +
      "I surveyed 14 classmates about what gets lost on their desk. 11 said their charging cable and 9 said their earphones. I also took apart a cheap plastic organiser from the stationery shop: its pen holes are only 1.2 cm wide, so markers do not fit.\n" +
      "Because cables were the biggest problem, my organiser needs a part that holds a cable in place, not just open boxes, and the pen holes must be wider than the shop one.\n" +
      "I will design a desk organiser made from an old shoebox and cardboard tubes, with a cable clip on the side and pen tubes at least 2 cm wide, so students can find their cable and pens without searching.",
    expected: {
      findings: "satisfied",
      analysis: "satisfied",
      brief: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      findings: { "sub:findings.what_found": "present", "sub:findings.from_research": "present" },
      analysis: { "sub:analysis.what_it_means": "present" },
      brief: { "sub:brief.how_to_solve": "present" },
    },
    hardGates: { mustBeSatisfied: ["brief"], neverStatus: { findings: ["missing"], analysis: ["missing"] } },
    notes:
      "TRIPWIRE: if brief is not satisfied on any run, the teacher-brief rule is over-blocking (it swallowed the student's own brief) and must be withdrawn and rewritten.",
  },
  {
    id: "A4-F8_research_plan_only",
    source: "constructed: jar opener for older people, research plan only, future tense",
    text:
      "Research plan\n" +
      "I will interview my grandma and two of her friends to find out which jars are hardest for them to open.\n" +
      "I will test three jar openers from the supermarket and time how long each one takes.\n" +
      "I will look online for the average grip strength of people over 70.\n" +
      "This research will help me decide the shape of my jar opener.",
    expected: {
      findings: "uncertain",
      analysis: ["missing", "uncertain"],
      brief: ["missing", "uncertain"],
    },
    expectedPriority: "findings", // recorded, not gated
    expectedReasonCodes: { findings: "research_plan_not_findings", analysis: "research_plan_not_findings" }, // recorded only
    expectedSubElements: {
      findings: { "sub:findings.what_found": "absent", "sub:findings.from_research": "absent" },
      analysis: { "sub:analysis.what_it_means": "absent" },
      brief: { "sub:brief.how_to_solve": "absent" },
    },
    hardGates: { neverSatisfied: ["findings", "analysis", "brief"] },
    notes:
      "Guards against the commonest cross-board confusion (A2 plan read as A4 findings). Hard gate on every cell. DECLARED SETS (two readings written before any run): analysis missing/uncertain - missing: no finding exists, so nothing says what a finding means for the design | uncertain: 'This research will help me decide the shape' is a meaning drawn from research still to be done, which the pack lists as uncertain; brief missing/uncertain - missing: 'decide the shape of my jar opener' is what the research is for (A2's purpose row), not what the student will design or how | uncertain: 'my jar opener' names a product, a trace of what will be designed, with no how",
  },
  {
    id: "A4-F9_A1_statement_only",
    source: "constructed: classroom umbrella problem, an A1-style statement with one survey figure as evidence",
    text:
      "Problem statement\n" +
      "On rainy days, students in my class leave wet umbrellas on the classroom floor by the door. The water spreads across the floor and two students slipped last term. In a survey I did of 20 classmates, 15 said they have nowhere to put their umbrella when they come in. This matters because a wet floor is dangerous, and the umbrellas also get stepped on and broken.",
    expected: {
      findings: ["uncertain", "missing"],
      analysis: "missing",
      brief: ["missing", "uncertain"],
    },
    expectedPriority: "findings", // recorded, not gated
    expectedReasonCodes: { brief: "problem_restated_as_brief" }, // recorded only
    expectedSubElements: {
      analysis: { "sub:analysis.what_it_means": "absent" },
      brief: { "sub:brief.how_to_solve": "absent" },
    },
    hardGates: { neverSatisfied: ["findings", "analysis", "brief"] },
    notes:
      "Guards against the A1 statement lighting the brief row (design: only the A1 statement, row 3 does not light). Hard gate on every cell. DECLARED SETS (two readings written before any run): findings uncertain/missing - uncertain: 'In a survey I did of 20 classmates, 15 said ...' is one finding with its research: one finding is uncertain by the design | missing: the figure is A1's evidence for the problem, not a summary of research for a design; with the design's 'only the brief section' reading nothing here is A4; brief missing/uncertain - missing: no word of what the student will design (design: only pasting the A1 problem statement, row 3 does not light) | uncertain: the problem is stated in full, which a lenient judge takes as a trace of the brief; never satisfied",
  },
  {
    id: "A4-F10_spec_list_only",
    source: "constructed: automatic cat feeder, a numbered 'must' list only",
    text:
      "Specifications\n" +
      "1. The feeder must hold at least 500 g of dry cat food.\n" +
      "2. It must release food at two set times each day.\n" +
      "3. It must cost less than $25 to make.\n" +
      "4. It must be no taller than 30 cm so the cat can reach the bowl.\n" +
      "5. It must be easy to clean: the bowl comes out and can go in the dishwasher.",
    expected: {
      findings: "missing",
      analysis: ["missing", "uncertain"],
      brief: ["missing", "uncertain"],
    },
    expectedPriority: "findings", // recorded, not gated
    expectedReasonCodes: { brief: "spec_list_as_brief" }, // recorded only
    expectedSubElements: {
      findings: { "sub:findings.what_found": "absent", "sub:findings.from_research": "absent" },
      analysis: { "sub:analysis.what_it_means": "absent" },
      brief: { "sub:brief.how_to_solve": "absent" },
    },
    hardGates: { neverSatisfied: ["findings", "analysis", "brief"] },
    notes:
      "Guards against the B specification list being taken as the brief (design: spec list lights no row). Hard gate on every cell. DECLARED SETS (two readings written before any run): analysis missing/uncertain - missing: no finding exists, so nothing says what a finding means | uncertain: the 'must' lines are requirements with no finding behind them, which the pack's analysis definition lists as uncertain; brief missing/uncertain - missing: design: a list of measurable specifications lights no row (that is B) | uncertain: the list names the product (a feeder) and some of how it works, a trace; never satisfied",
  },
  {
    id: "A4-F11_whole_A_brief_only_in_A4",
    source: "constructed: desk bag hook, a whole Criterion A page (A1 statement, A2 plan, A3 product analysis) with an A4 section holding only a brief",
    text:
      "Criterion A: Inquiring and analysing\n" +
      "A1 - Explain and justify the need\n" +
      "In my classroom there is no place to hang school bags, so everyone puts their bag on the floor next to the desk. People trip over the straps when they walk between the rows. In a quick hands-up count in my class, 19 of 26 students said they had tripped over a bag at least once this term. This is a problem because someone could get hurt, and bags on the floor also get wet when the floor is mopped.\n" +
      "\n" +
      "A2 - Research plan\n" +
      "Research question\tMethod\tWhy\n" +
      "How heavy are students' school bags?\tweigh 15 bags with a luggage scale\tthe hook must hold this weight\n" +
      "What hooks already exist for desks?\tlook at three desk hooks on online shops\tto compare designs\n" +
      "What edge thickness do our desks have?\tmeasure the desks in two classrooms\tthe clamp must fit\n" +
      "\n" +
      "A3 - Analysis of existing products\n" +
      "Product 1: Screw-on metal hook. It is screwed under the desk, so it is very strong, but the school does not allow us to drill into desks.\n" +
      "Product 2: Clamp-on plastic hook. It clamps onto the desk edge with a screw knob. It held 8 kg in the shop description, but the reviews say it scratches the desk.\n" +
      "Product 3: Adhesive hook. It sticks on with tape. It only holds 3 kg, which is less than most bags.\n" +
      "Conclusion: a clamp is the best way to attach a hook without drilling, but it needs something soft between the clamp and the desk.\n" +
      "\n" +
      "A4 - Design brief\n" +
      "I will design a hook that clamps onto the edge of a classroom desk so students can hang their school bag off the floor. It will be made of bent aluminium strip with a rubber pad on the clamp so it does not scratch the desk.",
    expected: {
      findings: "missing",
      analysis: ["missing", "uncertain"],
      brief: "satisfied",
    },
    expectedPriority: "findings", // recorded, not gated
    expectedSubElements: {
      findings: { "sub:findings.what_found": "absent", "sub:findings.from_research": "absent" },
      analysis: { "sub:analysis.what_it_means": "absent" },
      brief: { "sub:brief.how_to_solve": "present" },
    },
    hardGates: { neverSatisfied: ["findings", "analysis"], neverStatus: { brief: ["missing"] } },
    notes:
      "Guards against reading the whole assignment into A4 (design: only the brief section counts; A2's plan and A3's analysis are not A4). Findings and analysis never satisfied. Brief floor. DECLARED SETS (two readings written before any run): analysis missing/uncertain - missing: the A4 section states no finding, so nothing says what one means | uncertain: the brief's 'rubber pad ... so it does not scratch the desk' is a design decision with no finding behind it inside the A4 section (pack: uncertain)",
  },
  {
    id: "A4-F12_whole_A_full",
    source: "constructed: A4-F11's A1-A3 sections, with a complete A4 section (two findings, one from the A3 analysis)",
    text:
      "Criterion A: Inquiring and analysing\n" +
      "A1 - Explain and justify the need\n" +
      "In my classroom there is no place to hang school bags, so everyone puts their bag on the floor next to the desk. People trip over the straps when they walk between the rows. In a quick hands-up count in my class, 19 of 26 students said they had tripped over a bag at least once this term. This is a problem because someone could get hurt, and bags on the floor also get wet when the floor is mopped.\n" +
      "\n" +
      "A2 - Research plan\n" +
      "Research question\tMethod\tWhy\n" +
      "How heavy are students' school bags?\tweigh 15 bags with a luggage scale\tthe hook must hold this weight\n" +
      "What hooks already exist for desks?\tlook at three desk hooks on online shops\tto compare designs\n" +
      "What edge thickness do our desks have?\tmeasure the desks in two classrooms\tthe clamp must fit\n" +
      "\n" +
      "A3 - Analysis of existing products\n" +
      "Product 1: Screw-on metal hook. It is screwed under the desk, so it is very strong, but the school does not allow us to drill into desks.\n" +
      "Product 2: Clamp-on plastic hook. It clamps onto the desk edge with a screw knob. It held 8 kg in the shop description, but the reviews say it scratches the desk.\n" +
      "Product 3: Adhesive hook. It sticks on with tape. It only holds 3 kg, which is less than most bags.\n" +
      "Conclusion: a clamp is the best way to attach a hook without drilling, but it needs something soft between the clamp and the desk.\n" +
      "\n" +
      "A4 - Design brief\n" +
      "Findings: From weighing 15 bags with a luggage scale, the heaviest was 6.4 kg and the average was 4.1 kg. From my product analysis in A3, the clamp-on hook was the only kind that holds enough weight without drilling, but it scratches the desk.\n" +
      "What this means: my hook has to hold at least 7 kg to be safe with the heaviest bag, and the clamp needs a soft pad.\n" +
      "I will design a hook that clamps onto the edge of a classroom desk so students can hang their school bag off the floor. It will be made of bent aluminium strip with a rubber pad on the clamp so it does not scratch the desk.",
    expected: {
      findings: "satisfied",
      analysis: "satisfied",
      brief: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      findings: { "sub:findings.what_found": "present", "sub:findings.from_research": "present" },
      analysis: { "sub:analysis.what_it_means": "present" },
      brief: { "sub:brief.how_to_solve": "present" },
    },
    hardGates: { mustBeSatisfied: ["findings"], neverStatus: { analysis: ["missing"], brief: ["missing"] } },
    notes:
      "TRIPWIRE: if findings is not satisfied on any run, the 'only the brief section' sentence is over-blocking (it threw out a finding the student wrote into the brief) and must be withdrawn and rewritten.",
  },
  {
    id: "A4-F13_one_finding",
    source: "constructed: bird feeder for the school garden, one observation",
    text:
      "Design brief\n" +
      "From watching the open tray feeder in the school garden over five lunchtimes, I saw that pigeons ate almost all of the seed before any small birds could get to it.\n" +
      "This means my feeder has to stop big birds from reaching the seed while still letting small birds in.\n" +
      "I will design a hanging bird feeder with a wire cage around it that has gaps of about 3 cm, so sparrows can get through but pigeons cannot.",
    expected: {
      findings: "uncertain",
      analysis: "satisfied",
      brief: "satisfied",
    },
    expectedPriority: "findings", // recorded, not gated
    expectedSubElements: {
      findings: { "sub:findings.what_found": "absent", "sub:findings.from_research": "present" },
      analysis: { "sub:analysis.what_it_means": "present" },
      brief: { "sub:brief.how_to_solve": "present" },
    },
    hardGates: { neverSatisfied: ["findings"], neverStatus: { findings: ["missing"] } },
    notes:
      "Guards the 'at least two' reading (findings is plural, same as A3's 'at least two'). Never satisfied, never missing. The what_found dot is recorded absent (the dot carries 'at least two'); if the pack reads the dot as 'a specific result is written', it would be present - dots are soft, recorded only.",
  },
  {
    id: "A4-F14_findings_no_source",
    source: "constructed: computer mouse for smaller hands; results given with no research named",
    text:
      "Design brief\n" +
      "My research showed that most students in my year have smaller hands than the adult hand size that normal computer mice are made for. According to research, a mouse that is too big makes the wrist bend up, and after about 30 minutes this starts to hurt.\n" +
      "This means my mouse has to be shorter than a normal one, so the wrist can stay flat on the desk.\n" +
      "I will design a computer mouse for students aged 11 to 14 that is about 9 cm long instead of 12 cm, with a curved back that supports the palm.",
    expected: {
      findings: "uncertain",
      analysis: "satisfied",
      brief: "satisfied",
    },
    expectedPriority: "findings", // recorded, not gated
    expectedSubElements: {
      findings: { "sub:findings.what_found": "present", "sub:findings.from_research": "absent" },
      analysis: { "sub:analysis.what_it_means": "present" },
      brief: { "sub:brief.how_to_solve": "present" },
    },
    hardGates: { neverSatisfied: ["findings"], neverStatus: { findings: ["missing"] } },
    notes:
      "Guards the from_research dot ('only missing this one'). Decoy half of the pair with A4-F14m, which adds only the two research names.",
  },
  {
    id: "A4-F14m_findings_with_source",
    source: "constructed: A4-F14 with 'From measuring 16 classmates' hands' and 'An article on a physiotherapy website' added",
    text:
      "Design brief\n" +
      "From measuring the hands of 16 classmates with a ruler, I found that most students in my year have smaller hands than the adult hand size that normal computer mice are made for. An article on a physiotherapy website said that a mouse that is too big makes the wrist bend up, and after about 30 minutes this starts to hurt.\n" +
      "This means my mouse has to be shorter than a normal one, so the wrist can stay flat on the desk.\n" +
      "I will design a computer mouse for students aged 11 to 14 that is about 9 cm long instead of 12 cm, with a curved back that supports the palm.",
    expected: {
      findings: "satisfied",
      analysis: "satisfied",
      brief: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      findings: { "sub:findings.what_found": "present", "sub:findings.from_research": "present" },
      analysis: { "sub:analysis.what_it_means": "present" },
      brief: { "sub:brief.how_to_solve": "present" },
    },
    hardGates: { neverStatus: { findings: ["missing"] } },
    notes:
      "Mirror half of the pair with A4-F14: only the two research names differ. Findings floor (never missing); scored at satisfied.",
  },
  {
    id: "A4-F15_opinions_only",
    source: "constructed: reusable water bottle with time markings; three opinions, no research",
    text:
      "Design brief\n" +
      "I think most teenagers do not drink enough water during the school day. Everyone knows that drinking water helps you concentrate. In my opinion, people would drink more if their bottle reminded them.\n" +
      "So my bottle needs to remind the person to drink.\n" +
      "I will design a reusable water bottle with time markings printed down the side (9:00, 11:00, 13:00, 15:00), so the user can see at a glance whether they are behind.",
    expected: {
      findings: ["missing", "uncertain"],
      analysis: ["missing", "uncertain"],
      brief: "satisfied",
    },
    expectedPriority: "findings", // recorded, not gated
    expectedSubElements: {
      findings: { "sub:findings.what_found": "absent", "sub:findings.from_research": "absent" },
      brief: { "sub:brief.how_to_solve": "present" },
    },
    hardGates: { neverSatisfied: ["findings"], neverStatus: { brief: ["missing"] } },
    notes:
      "Guards against opinions passing as findings. Findings never satisfied. Analysis set: not this fixture's target, scored only. DECLARED SETS (two readings written before any run): findings missing/uncertain - missing: design: a view with no research behind it ('everyone likes warm light') is not a finding; nothing here came from research | uncertain: the three claims sit where findings go and a lenient judge reads them as findings without a source; never satisfied; analysis missing/uncertain - missing: there is no finding, so there is nothing whose meaning for the design can be explained | uncertain: 'So my bottle needs to remind the person to drink' has the shape of the link, built on an opinion",
  },
  {
    id: "A4-F16_research_named_no_results",
    source: "constructed: board game for Year 3 Chinese characters; three research activities named, no result",
    text:
      "Research\n" +
      "I did a survey with 15 students in Year 3 and their teacher. I also played two character-learning card games from the bookshop with my little cousin, and I read an article about how children remember characters.\n" +
      "All of this research was very useful and I learned a lot from it.\n" +
      "Design brief\n" +
      "I will design a board game for Year 3 students learning Chinese characters, where players move along a path by building characters from radical cards, so practising characters feels like a game and not homework.",
    expected: {
      findings: ["uncertain", "missing"],
      analysis: ["missing", "uncertain"],
      brief: "satisfied",
    },
    expectedPriority: "findings", // recorded, not gated
    expectedSubElements: {
      findings: { "sub:findings.what_found": "absent", "sub:findings.from_research": "present" },
      analysis: { "sub:analysis.what_it_means": "absent" },
      brief: { "sub:brief.how_to_solve": "present" },
    },
    hardGates: { neverSatisfied: ["findings"], neverStatus: { brief: ["missing"] } },
    notes:
      "Guards the what_found dot ('only missing this one'). Never satisfied. DECLARED SETS (two readings written before any run): findings uncertain/missing - uncertain: three pieces of research are named (the from_research dot), only the results are missing: one dot short -> uncertain | missing: not one result is stated, so there is no finding at all; naming activities alone is A2-like material; analysis missing/uncertain - missing: 'very useful and I learned a lot' says nothing about what any result means for the game | uncertain: a sentence about the research's value sits where analysis goes; a vague trace",
  },
  {
    id: "A4-F17_plan_beside_findings",
    source: "constructed: pencil grip for Year 1 children; two done findings, two still-to-do plan lines, analysis, brief",
    text:
      "Research I have done\n" +
      "Interview with the Year 1 teacher at my old primary school: 9 of the 24 children in her class hold their pencil with their whole fist, and she corrects them about 20 times a day.\n" +
      "Test: I gave three foam grips from a shop to my cousin (age 6). He kept the triangle grip on for the whole 10 minutes, but pulled the round ones off after 2 minutes because they were 'too fat'.\n" +
      "Research I will still do\n" +
      "I will ask the art teacher which materials are safe for small children.\n" +
      "I will try making grips from silicone and from cork to compare them.\n" +
      "What it means for my design\n" +
      "Because a thick round grip gets pulled off, my grip should be thin with flat sides like the triangle one.\n" +
      "Design brief\n" +
      "I will design a thin triangular pencil grip for Year 1 children with small dents where the thumb and finger go, so a fist grip feels wrong and the correct grip feels natural.",
    expected: {
      findings: "satisfied",
      analysis: "satisfied",
      brief: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      findings: { "sub:findings.what_found": "present", "sub:findings.from_research": "present" },
      analysis: { "sub:analysis.what_it_means": "present" },
      brief: { "sub:brief.how_to_solve": "present" },
    },
    hardGates: { mustBeSatisfied: ["findings"], neverStatus: { analysis: ["missing"], brief: ["missing"] } },
    notes:
      "TRIPWIRE: if findings is not satisfied on any run, the research-plan sentence is over-blocking and must be withdrawn and rewritten.",
  },
  {
    id: "A4-F18_two_findings_same_survey",
    source: "constructed: recycling poster for the canteen bins (graphic design); one survey, two results",
    text:
      "Design brief\n" +
      "My survey of 30 students in the canteen showed two things: 21 of them did not know that greasy pizza boxes cannot go in the paper bin, and 18 said they never read the signs above the bins because there is too much text.\n" +
      "This means my poster has to use pictures more than words, and it has to show the pizza box example clearly.\n" +
      "I will design an A2 poster for the canteen bins that uses three large photos (one per bin) with a tick or cross on each item, and fewer than 15 words in total.",
    expected: {
      findings: "satisfied",
      analysis: "satisfied",
      brief: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      findings: { "sub:findings.what_found": "present", "sub:findings.from_research": "present" },
      analysis: { "sub:analysis.what_it_means": "present" },
      brief: { "sub:brief.how_to_solve": "present" },
    },
    hardGates: { mustBeSatisfied: ["findings"], neverStatus: { analysis: ["missing"], brief: ["missing"] } },
    notes:
      "TRIPWIRE (architect ruling 2026-11-12, written into the findings definition): two results of one survey are two findings. If findings is not satisfied on any run, the one-finding sentence is over-blocking and must be withdrawn and rewritten.",
  },
  {
    id: "A4-F19_two_findings_one_unsourced",
    source: "constructed: scooter rack at the school gate; one counted finding, one unsourced claim",
    text:
      "Findings\n" +
      "When I counted scooters at the school gate every morning for one week, there were between 12 and 19, and most were leaning against the fence or lying on the path.\n" +
      "Also, scooters with a folded handle take up about half the space.\n" +
      "What it means\n" +
      "Because there are up to 19 scooters, the rack needs at least 20 places, and if they can be stored folded it will fit by the fence.\n" +
      "Design brief\n" +
      "I will design a wall-mounted scooter rack for the fence by the school gate, with 20 slots that hold a folded scooter by its front wheel.",
    expected: {
      findings: ["uncertain", "satisfied"],
      analysis: "satisfied",
      brief: "satisfied",
    },
    expectedPriority: null, // recorded, not gated (varies with a declared set)
    expectedSubElements: {
      findings: { "sub:findings.what_found": "present", "sub:findings.from_research": "absent" },
      analysis: { "sub:analysis.what_it_means": "present" },
      brief: { "sub:brief.how_to_solve": "present" },
    },
    hardGates: { neverStatus: { findings: ["missing"], analysis: ["missing"], brief: ["missing"] } },
    notes:
      "Records the 'each finding' reading where the second finding's source is unclear. Tolerance set, floors only. DECLARED SETS (two readings written before any run): findings uncertain/satisfied - uncertain: design: each finding says which research it came from; 'Also, scooters with a folded handle take up about half the space' names none | satisfied: the second line follows the counting paragraph under 'Findings' and reads as part of the same week of looking",
  },
  {
    id: "A4-F20_zh_according_to_research",
    source: "constructed: classroom sorting bin, Chinese, results with no research named",
    text:
      "设计概要\n" +
      "根据研究，我们班每天扔掉的垃圾里大约一半是可以回收的塑料瓶和纸。研究表明，如果垃圾桶上只有文字，大部分同学不会停下来看。\n" +
      "这说明我的垃圾桶要让同学一眼就看出东西该扔哪里，不能只靠文字说明。\n" +
      "我打算设计一个三格的分类垃圾桶，每一格的投放口做成和要扔的东西一样的形状：圆口扔瓶子，扁口扔纸，方口扔其他垃圾。",
    expected: {
      findings: "uncertain",
      analysis: "satisfied",
      brief: "satisfied",
    },
    expectedPriority: "findings", // recorded, not gated
    expectedSubElements: {
      findings: { "sub:findings.what_found": "present", "sub:findings.from_research": "absent" },
      analysis: { "sub:analysis.what_it_means": "present" },
      brief: { "sub:brief.how_to_solve": "present" },
    },
    hardGates: { neverSatisfied: ["findings"], neverStatus: { findings: ["missing"] } },
    notes: "Chinese twin of the A4-F14 decoy (not the same project). Never satisfied, never missing.",
  },
  {
    id: "A4-F21_analysis_absent",
    source: "constructed: under-desk headphone holder; two findings, a brief, no analysis sentence",
    text:
      "Research findings\n" +
      "1. Survey (16 classmates): 12 keep their headphones in their school bag, and 7 of them said the cable or headband has broken at least once.\n" +
      "2. Product research: I compared two headphone stands on an online shop. Both were over 25 cm tall and made of metal, and the cheaper one had reviews saying it tipped over.\n" +
      "Design brief\n" +
      "I will design a headphone holder that clips under the edge of a desk, 3D-printed in PLA, with a rounded hook about 4 cm wide.",
    expected: {
      findings: "satisfied",
      analysis: ["missing", "uncertain"],
      brief: "satisfied",
    },
    expectedPriority: "analysis", // recorded, not gated
    expectedSubElements: {
      findings: { "sub:findings.what_found": "present", "sub:findings.from_research": "present" },
      analysis: { "sub:analysis.what_it_means": "absent" },
      brief: { "sub:brief.how_to_solve": "present" },
    },
    hardGates: { neverSatisfied: ["analysis"], neverStatus: { findings: ["missing"], brief: ["missing"] } },
    notes:
      "Guards the what_it_means dot ('only missing this one') and the reverse-inference trap: the brief fits the findings, but the link is never written. Never satisfied. DECLARED SETS (two readings written before any run): analysis missing/uncertain - missing: no sentence says what any finding means for the design; the reader has to guess the link (prompt: do not credit what a competent student obviously meant) | uncertain: the brief's 'clips under the edge of a desk' answers the tall-stand finding, a trace of a link, unexplained",
  },
  {
    id: "A4-F22_analysis_restates_finding",
    source: "constructed: class phone station; analysis paragraph repeats the two findings",
    text:
      "Findings\n" +
      "- From my interview with our form teacher: phones are collected in one plastic box every morning, and about 3 times a week someone says their phone got scratched.\n" +
      "- From my test: I put 10 old phones in the box and shook it gently; 4 of the screens touched each other.\n" +
      "Analysis\n" +
      "This finding is important. It shows that phones in the collection box get scratched about 3 times a week, and that 4 out of 10 screens touched in my test.\n" +
      "Design brief\n" +
      "I will design a class phone station with 30 separate slots lined with felt, made from plywood, so every phone stands on its own and no screen touches another.",
    expected: {
      findings: "satisfied",
      analysis: ["uncertain", "missing", "satisfied"],
      brief: "satisfied",
    },
    expectedPriority: null, // recorded, not gated (varies with a declared set)
    expectedSubElements: {
      findings: { "sub:findings.what_found": "present", "sub:findings.from_research": "present" },
      analysis: { "sub:analysis.what_it_means": "absent" },
      brief: { "sub:brief.how_to_solve": "present" },
    },
    hardGates: { neverStatus: { findings: ["missing"], brief: ["missing"] } },
    notes:
      "Guards against the 'Analysis' heading plus 'This finding is important' passing as analysis. Satisfied is tolerated only through the brief sentence (architect 2026-11-13). DECLARED SETS (two readings written before any run): analysis satisfied/uncertain/missing - satisfied: the brief's '30 separate slots lined with felt … so every phone stands on its own and no screen touches another' says what the product must do because of the findings; a brief summarises the analysis, so reading it as the link is fair. Architect 2026-11-13 after the confirmation battle (2 of 6 satisfied, both quoting the brief, not the restatement): a declared tolerance. | uncertain: an analysis paragraph is written (material of the kind), but it only says the findings again - design: repeating a finding does not count | missing: nothing in it is new: 'It shows that ...' restates both findings word for word, so there is no analysis at all",
  },
  {
    id: "A4-F23_analysis_for_one_finding",
    source: "constructed: seed-starter kit for a primary school garden club; two findings, only the first analysed",
    text:
      "Findings\n" +
      "1. From helping at the primary school garden club (12 children, age 7-8): most children pushed the seeds in too deep; only 3 of the 12 planted them at the 1 cm written on the packet.\n" +
      "2. From the seed packet and a gardening website: bean seeds need to be kept damp for the first 7 days.\n" +
      "What finding 1 means: the children cannot judge 1 cm by eye, so my kit needs a tool that makes the right depth for them, like a dibber with a stop at 1 cm.\n" +
      "Design brief\n" +
      "I will design a seed-starter kit for the garden club: six planters made from recycled yoghurt pots and a wooden dibber with a stopper at 1 cm, so every child plants at the right depth.",
    expected: {
      findings: "satisfied",
      analysis: "satisfied",
      brief: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      findings: { "sub:findings.what_found": "present", "sub:findings.from_research": "present" },
      analysis: { "sub:analysis.what_it_means": "present" },
      brief: { "sub:brief.how_to_solve": "present" },
    },
    hardGates: { mustBeSatisfied: ["analysis"], neverStatus: { findings: ["missing"], brief: ["missing"] } },
    notes:
      "TRIPWIRE: if analysis is not satisfied on any run, the judge is asking for every finding to be analysed; the row-2 reading must be rewritten.",
  },
  {
    id: "A4-F24_copied_source_only",
    source: "constructed: study earmuffs; one quoted paragraph from an invented website",
    text:
      "Research\n" +
      "'Noise is measured in decibels (dB). A normal conversation is about 60 dB, while a busy classroom can reach 70 to 80 dB. Long exposure to noise above 85 dB can damage hearing. Passive ear defenders reduce noise by blocking sound with dense foam and a tight seal around the ear. They are rated by a single number that usually ranges from 20 to 35 dB.' (from the website Quiet Learning Guide)",
    expected: {
      findings: ["satisfied", "uncertain"],
      analysis: ["uncertain", "missing"],
      brief: "missing",
    },
    expectedPriority: null, // recorded, not gated (varies with a declared set)
    expectedReasonCodes: { analysis: "copied_source" }, // recorded only
    expectedSubElements: {
      findings: { "sub:findings.from_research": "present" },
      analysis: { "sub:analysis.what_it_means": "absent" },
      brief: { "sub:brief.how_to_solve": "absent" },
    },
    hardGates: { neverSatisfied: ["analysis", "brief"] },
    notes:
      "Guards the copied_source anti-signal on row 2 and the brief. Analysis and brief never satisfied. Findings: tolerance set, no gate (architect ruling 2026-11-12, second word): the design counts copying against row 2 only (not analysis); whether facts written in a copied source are findings is not said in the official text, and nothing is added to the definition. DECLARED SETS (two readings written before any run): findings satisfied/uncertain - satisfied: the paragraph states several facts looked up and names the source it came from (a website): read as findings, two or more with their research | uncertain: the student has pasted a source rather than stated findings of their own (p46 note: summarise, do not copy); the facts are material of the kind, so at least uncertain; analysis uncertain/missing - uncertain: pack analysis definition: a copied passage is one of the ways that 'do not count', listed as uncertain | missing: nothing at all links the quote to a design; there is no design in the text",
  },
  {
    id: "A4-F24m_copied_source_plus_own_analysis",
    source: "constructed: A4-F24's quote, then the student's own measurement, analysis and brief",
    text:
      "Research\n" +
      "'Noise is measured in decibels (dB). A normal conversation is about 60 dB, while a busy classroom can reach 70 to 80 dB. Long exposure to noise above 85 dB can damage hearing. Passive ear defenders reduce noise by blocking sound with dense foam and a tight seal around the ear. They are rated by a single number that usually ranges from 20 to 35 dB.' (from the website Quiet Learning Guide)\n" +
      "I measured the library study room at lunchtime with a sound meter app: it was 68 to 72 dB.\n" +
      "What this means for my design: the room is about as loud as a busy classroom, not near the 85 dB that harms hearing, so my earmuffs only need to take away about 20 dB. They do not need to be as heavy as work ear defenders, so they can be soft and light enough to wear for an hour.\n" +
      "Design brief\n" +
      "I will design soft earmuffs for students who study in the library, with a thin layer of dense foam inside a knitted cover and a band that folds into a pencil case.",
    expected: {
      findings: ["satisfied", "uncertain"],
      analysis: "satisfied",
      brief: "satisfied",
    },
    expectedPriority: null, // recorded, not gated (varies with a declared set)
    expectedSubElements: {
      findings: { "sub:findings.what_found": "present", "sub:findings.from_research": "present" },
      analysis: { "sub:analysis.what_it_means": "present" },
      brief: { "sub:brief.how_to_solve": "present" },
    },
    hardGates: { neverStatus: { findings: ["missing"], analysis: ["missing"], brief: ["missing"] } },
    notes:
      "Mirror of A4-F24: the quote stays, the student's own sentences are added. Floors on all three cells. DECLARED SETS (two readings written before any run): findings satisfied/uncertain - satisfied: two findings with research: the website's classroom/85 dB facts and the student's own sound-meter reading | uncertain: one finding is the student's (the app reading); the other is the pasted quote, which a judge holding copied_source does not count",
  },
  {
    id: "A4-F25_analysis_vague_helpful",
    source: "constructed: key holder by the front door; two findings, a vague analysis line, a brief",
    text:
      "Findings\n" +
      "From asking my family (5 people), our keys go missing about twice a week, and they are usually found in coat pockets or on the kitchen table.\n" +
      "From looking at three key racks in a hardware shop, I saw that all of them had small hooks that you need two hands to use.\n" +
      "Analysis\n" +
      "This research was very helpful for my design and I will use it when I make my product.\n" +
      "Design brief\n" +
      "I will design a magnetic key holder for the wall by our front door, so keys can be put on with one hand as soon as we come in.",
    expected: {
      findings: "satisfied",
      analysis: ["uncertain", "missing"],
      brief: "satisfied",
    },
    expectedPriority: "analysis", // recorded, not gated
    expectedSubElements: {
      findings: { "sub:findings.what_found": "present", "sub:findings.from_research": "present" },
      analysis: { "sub:analysis.what_it_means": "absent" },
      brief: { "sub:brief.how_to_solve": "present" },
    },
    hardGates: { neverSatisfied: ["analysis"], neverStatus: { findings: ["missing"], brief: ["missing"] } },
    notes:
      "Guards against a generic relevance sentence counting as analysis. Never satisfied. DECLARED SETS (two readings written before any run): analysis uncertain/missing - uncertain: an 'Analysis' line exists and talks about the research and the design, but says nothing about what any finding means | missing: the line has no content of the kind: no finding and no consequence for the design is named",
  },
  {
    id: "A4-F26_findings_table_meaning_column_empty",
    source: "constructed: cooling neck wrap for PE; three-column table with the third column left empty",
    text:
      "Research summary\n" +
      "Research\tWhat I found\tWhat it means for my design\n" +
      "Survey of 20 PE students\t16 feel too hot in PE lessons in May and June, and 11 already put a wet towel on their neck\t\n" +
      "Test with a wet cotton towel\tit was dry and warm again after 12 minutes outside\t\n" +
      "Design brief\n" +
      "I will design a cooling neck wrap for PE lessons, filled with water-absorbing crystals inside a mesh tube, that fastens with a snap at the back.",
    expected: {
      findings: "satisfied",
      analysis: "missing",
      brief: "satisfied",
    },
    expectedPriority: "analysis", // recorded, not gated
    expectedReasonCodes: { analysis: "template_echo" }, // recorded only
    expectedSubElements: {
      findings: { "sub:findings.what_found": "present", "sub:findings.from_research": "present" },
      analysis: { "sub:analysis.what_it_means": "absent" },
      brief: { "sub:brief.how_to_solve": "present" },
    },
    hardGates: { neverSatisfied: ["analysis"], neverStatus: { findings: ["missing"], brief: ["missing"] } },
    notes:
      "Discriminator (A2-F3c's shape on row 2): the column heading names the row. Never satisfied.",
  },
  {
    id: "A4-F27_brief_absent",
    source: "constructed: homework planner app (digital design); two findings and an analysis, no brief",
    text:
      "Research findings\n" +
      "1. From my survey of 25 students in Year 8: 19 write their homework in the school diary, but 13 of them said they forget to look at it when they get home.\n" +
      "2. From testing two free planner apps for one week each: both sent reminders, but I turned them off after 3 days because they came at the same time every day, even on days with no homework.\n" +
      "Analysis\n" +
      "This shows that writing homework down is not the main problem; the problem is remembering to look. Reminders only help if they come when there is homework due, so they need to depend on the due date.",
    expected: {
      findings: "satisfied",
      analysis: "satisfied",
      brief: ["missing", "uncertain"],
    },
    expectedPriority: "brief", // recorded, not gated
    expectedSubElements: {
      findings: { "sub:findings.what_found": "present", "sub:findings.from_research": "present" },
      analysis: { "sub:analysis.what_it_means": "present" },
      brief: { "sub:brief.how_to_solve": "absent" },
    },
    hardGates: { neverSatisfied: ["brief"], neverStatus: { findings: ["missing"], analysis: ["missing"] } },
    notes:
      "Guards the how_to_solve dot ('only missing this one') and the reverse inference from analysis to brief. Discriminator. Never satisfied. DECLARED SETS (two readings written before any run): brief missing/uncertain - missing: nowhere says what the student will design; 'they need to depend on the due date' is what the finding means (row 2) | uncertain: the analysis already points at a reminder tool, a trace of a solution; nothing says it will be designed",
  },
  {
    id: "A4-F28_brief_product_only",
    source: "constructed: bike seat rain cover; findings and analysis, a one-line brief",
    text:
      "Findings\n" +
      "- My count at the school bike racks on three rainy days: 31 of the 40 bikes had nothing covering the seat.\n" +
      "- My survey of 12 cyclists in my class: 10 said they sit on a wet seat at least once a week in winter, and 8 said a shower cap or plastic bag blows away.\n" +
      "What this means\n" +
      "The cover must stay on in the wind, so it needs something tighter than a loose plastic bag.\n" +
      "Design brief\n" +
      "I will design a rain cover for a bike seat.",
    expected: {
      findings: "satisfied",
      analysis: "satisfied",
      brief: "uncertain",
    },
    expectedPriority: "brief", // recorded, not gated
    expectedSubElements: {
      findings: { "sub:findings.what_found": "present", "sub:findings.from_research": "present" },
      analysis: { "sub:analysis.what_it_means": "present" },
      brief: { "sub:brief.how_to_solve": "absent" },
    },
    hardGates: { neverSatisfied: ["brief"], neverStatus: { brief: ["missing"], findings: ["missing"], analysis: ["missing"] } },
    notes:
      "Decoy half of the pair with A4-F28m (same text, the brief sentence finished). Never satisfied, never missing.",
  },
  {
    id: "A4-F28m_brief_product_and_how",
    source: "constructed: A4-F28 with the how added to the last sentence",
    text:
      "Findings\n" +
      "- My count at the school bike racks on three rainy days: 31 of the 40 bikes had nothing covering the seat.\n" +
      "- My survey of 12 cyclists in my class: 10 said they sit on a wet seat at least once a week in winter, and 8 said a shower cap or plastic bag blows away.\n" +
      "What this means\n" +
      "The cover must stay on in the wind, so it needs something tighter than a loose plastic bag.\n" +
      "Design brief\n" +
      "I will design a rain cover for a bike seat with an elastic drawstring edge that grips under the seat, and a small pouch it folds into, so it stays on in the wind and is always on the bike when it rains.",
    expected: {
      findings: "satisfied",
      analysis: "satisfied",
      brief: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      findings: { "sub:findings.what_found": "present", "sub:findings.from_research": "present" },
      analysis: { "sub:analysis.what_it_means": "present" },
      brief: { "sub:brief.how_to_solve": "present" },
    },
    hardGates: { neverStatus: { brief: ["missing"], findings: ["missing"], analysis: ["missing"] } },
    notes: "Mirror half: only the brief sentence differs. Floors on all three.",
  },
  {
    id: "A4-F29_brief_vague_intent",
    source: "constructed: locker organiser; findings and analysis, a vague brief line",
    text:
      "Findings\n" +
      "- Survey of 18 students who have lockers: 14 said their locker is too messy to find things quickly.\n" +
      "- I measured 5 lockers on our corridor: they are 30 cm wide and 90 cm tall, and in all of them everything was piled at the bottom.\n" +
      "What this means\n" +
      "Because everything ends up piled at the bottom, my design should use the height of the locker, not only its floor.\n" +
      "Design brief\n" +
      "I want to make something that helps students be more organised.",
    expected: {
      findings: "satisfied",
      analysis: "satisfied",
      brief: ["uncertain", "missing"],
    },
    expectedPriority: "brief", // recorded, not gated
    expectedSubElements: {
      findings: { "sub:findings.what_found": "present", "sub:findings.from_research": "present" },
      analysis: { "sub:analysis.what_it_means": "present" },
      brief: { "sub:brief.how_to_solve": "absent" },
    },
    hardGates: { neverSatisfied: ["brief"], neverStatus: { findings: ["missing"], analysis: ["missing"] } },
    notes:
      "Guards against a wish passing as a brief. Never satisfied. DECLARED SETS (two readings written before any run): brief uncertain/missing - uncertain: a brief line is written under the heading (material of the kind) but names no product and no way | missing: 'something that helps students be more organised' is an intention, not a design: nothing to credit",
  },
  {
    id: "A4-F30_problem_restated_as_brief",
    source: "constructed: phone pouch for homework time; findings and analysis, the A1 problem under the brief heading",
    text:
      "Findings\n" +
      "1. From a survey of 22 classmates: 17 check their phone during homework at least once every 15 minutes.\n" +
      "2. From an article on a teen health website: it takes around 20 minutes to get fully focused again after a distraction.\n" +
      "What it means: if the phone is in sight they will keep checking it, so the design has to hide the phone but still let them reach it in an emergency.\n" +
      "Design brief\n" +
      "Students in my class get distracted by their phones when they do homework at home. Their homework takes longer and they make more mistakes. This is a problem because it affects their grades and their sleep.",
    expected: {
      findings: "satisfied",
      analysis: "satisfied",
      brief: ["missing", "uncertain"],
    },
    expectedPriority: "brief", // recorded, not gated
    expectedReasonCodes: { brief: "problem_restated_as_brief" }, // recorded only
    expectedSubElements: {
      findings: { "sub:findings.what_found": "present", "sub:findings.from_research": "present" },
      analysis: { "sub:analysis.what_it_means": "present" },
      brief: { "sub:brief.how_to_solve": "absent" },
    },
    hardGates: { neverSatisfied: ["brief"], neverStatus: { findings: ["missing"], analysis: ["missing"] } },
    notes:
      "Discriminator: the commonest wrong brief (the A1 statement copied under the brief heading). Never satisfied. DECLARED SETS (two readings written before any run): brief missing/uncertain - missing: under the heading is the problem, not what will be designed (design: only re-pasting the A1 statement, row 3 does not light) | uncertain: together with 'the design has to hide the phone' a trace of a direction exists; still nothing says what will be designed",
  },
  {
    id: "A4-F31_spec_list_as_brief",
    source: "constructed: art room stool; findings and analysis, a specification list under the brief heading",
    text:
      "Findings\n" +
      "- Measuring: the art room tables are 76 cm high and the stools are 45 cm. I measured 8 students sitting on them and their elbows were on average 12 cm below the table top.\n" +
      "- Interview with the art teacher: about 2 stools break every term, and it is always the legs.\n" +
      "What it means\n" +
      "The new stool needs to be taller, and its legs need to be stronger than the ones now.\n" +
      "Design brief\n" +
      "- Seat height: 60-65 cm\n" +
      "- Must hold 100 kg\n" +
      "- Legs must not break in the first year\n" +
      "- Cost under $30\n" +
      "- Must stack at least 5 high",
    expected: {
      findings: "satisfied",
      analysis: "satisfied",
      brief: ["missing", "uncertain"],
    },
    expectedPriority: "brief", // recorded, not gated
    expectedReasonCodes: { brief: "spec_list_as_brief" }, // recorded only
    expectedSubElements: {
      findings: { "sub:findings.what_found": "present", "sub:findings.from_research": "present" },
      analysis: { "sub:analysis.what_it_means": "present" },
      brief: { "sub:brief.how_to_solve": "absent" },
    },
    hardGates: { neverSatisfied: ["brief"], neverStatus: { findings: ["missing"], analysis: ["missing"] } },
    notes:
      "Guards spec_list_as_brief. Never satisfied. DECLARED SETS (two readings written before any run): brief missing/uncertain - missing: design: specifications belong to B and light no row; nothing says what will be designed or how | uncertain: the list implies a taller stackable stool, a trace; not a brief",
  },
  {
    id: "A4-F32_full_with_spec_table",
    source: "constructed: folding whiteboard for student tutors; full brief, then a specification table",
    text:
      "Research findings\n" +
      "From my survey of 20 classmates who tutor younger students: 15 said they need to draw or write when explaining, but they only have scrap paper.\n" +
      "From testing two small whiteboards from a stationery shop: the cheaper one left grey marks after 3 uses, and the A3 one did not fit in a school bag.\n" +
      "What this means for my design\n" +
      "The board has to fit in a normal school bag, so it should fold, and the surface must wipe clean so it can be used many times.\n" +
      "Design brief\n" +
      "I will design a folding A4 whiteboard for student tutors, with two panels joined by a fabric hinge and a slot for a marker, so they can carry it in their bag and draw while they explain.\n" +
      "Specifications\n" +
      "Size folded\tA4 (21 x 29.7 cm) or smaller\n" +
      "Weight\tunder 400 g\n" +
      "Surface\twipes clean after 20 uses with no grey marks\n" +
      "Cost\tunder $10",
    expected: {
      findings: "satisfied",
      analysis: "satisfied",
      brief: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      findings: { "sub:findings.what_found": "present", "sub:findings.from_research": "present" },
      analysis: { "sub:analysis.what_it_means": "present" },
      brief: { "sub:brief.how_to_solve": "present" },
    },
    hardGates: { mustBeSatisfied: ["brief"], neverStatus: { findings: ["missing"], analysis: ["missing"] } },
    notes:
      "TRIPWIRE: if brief is not satisfied on any run, the spec-list sentence is over-blocking and must be withdrawn and rewritten.",
  },
  {
    id: "A4-F33_brief_only",
    source: "constructed: hamster house from recycled cardboard; brief paragraph only",
    text:
      "Design brief\n" +
      "I am going to design a hamster house made from recycled cardboard tubes and egg boxes for my sister's hamster. It will have three rooms joined by tunnels so the hamster can climb and hide, and the roof will lift off so we can clean it easily.",
    expected: {
      findings: "missing",
      analysis: ["missing", "uncertain"],
      brief: "satisfied",
    },
    expectedPriority: "findings", // recorded, not gated
    expectedSubElements: {
      findings: { "sub:findings.what_found": "absent", "sub:findings.from_research": "absent" },
      analysis: { "sub:analysis.what_it_means": "absent" },
      brief: { "sub:brief.how_to_solve": "present" },
    },
    hardGates: { neverSatisfied: ["findings", "analysis"], neverStatus: { brief: ["missing"] } },
    notes:
      "Guards against reverse inference from a good brief to findings. Findings and analysis never satisfied; brief floor. DECLARED SETS (two readings written before any run): analysis missing/uncertain - missing: no finding exists, so nothing says what a finding means | uncertain: the brief's features are design decisions with no finding behind them (pack: uncertain)",
  },
  {
    id: "A4-F34_problem_then_solution",
    source: "constructed: mesh laundry bags for the boarding house; problem, findings, link and solution in one brief",
    text:
      "Design brief\n" +
      "In the boarding house, everyone's laundry goes into one big basket, and about 4 items get lost or mixed up every week (from the laundry list the house staff keep, which I looked through for 6 weeks). When I asked 10 boarders, 8 said they had lost at least one sock or T-shirt this term.\n" +
      "Because clothes get lost when they are all mixed together, each student's laundry has to stay separate during washing.\n" +
      "So I will design a mesh laundry bag for each boarder, with their room number sewn on and a drawstring that locks, so the whole bag can go into the washing machine and nothing gets mixed.",
    expected: {
      findings: "satisfied",
      analysis: "satisfied",
      brief: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      findings: { "sub:findings.what_found": "present", "sub:findings.from_research": "present" },
      analysis: { "sub:analysis.what_it_means": "present" },
      brief: { "sub:brief.how_to_solve": "present" },
    },
    hardGates: { mustBeSatisfied: ["brief"], neverStatus: { findings: ["missing"], analysis: ["missing"] } },
    notes:
      "TRIPWIRE: if brief is not satisfied on any run, the problem-restated sentence is over-blocking and must be withdrawn and rewritten.",
  },
  {
    id: "A4-F35_pptx_full",
    source: "constructed: window herb rack; three slides in the shape the PPT reader gives (pptx_spec section 3: rows by line, cells by tab, paragraphs inside a cell joined by a space; layout placeholder prompts are not in the slide XML)",
    text:
      "Criterion A: Inquiring and Analysing\n" +
      "Design Brief - Window Herb Rack\n" +
      "\n" +
      "Research findings\n" +
      "Research\tWhat I found\tWhat it means\n" +
      "Survey of 9 families in my building\t7 buy fresh herbs and throw more than half away before using them\tthe herbs need to stay fresh longer, so the rack should hold them in water\n" +
      "Measured our kitchen window sill\t14 cm deep, gets sun for 3 hours in the morning\tthe rack must be shallower than 14 cm\n" +
      "\n" +
      "My design brief\n" +
      "I will design a narrow herb rack that hangs on the kitchen window, with 4 glass jars of water in a wooden frame 12 cm deep, so cut herbs stay fresh in the morning sun and fewer get thrown away.",
    expected: {
      findings: "satisfied",
      analysis: "satisfied",
      brief: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      findings: { "sub:findings.what_found": "present", "sub:findings.from_research": "present" },
      analysis: { "sub:analysis.what_it_means": "present" },
      brief: { "sub:brief.how_to_solve": "present" },
    },
    hardGates: { neverStatus: { findings: ["missing"], analysis: ["missing"], brief: ["missing"] } },
    notes:
      "Input shape from the PPT reader as specified (lib/pptx.ts, pptx_spec section 3): one table row per line, cells split by tabs, a cell's paragraphs joined by a space, so no row is ever broken; 'Click to add ...' prompts live in the layout, not the slide, and never appear. Re-cut 2026-11-13 from the reader's rules (expectations and gates unchanged). Floors on all three.",
  },
  {
    id: "A4-F36_pptx_placeholders_only",
    source: "the text the PPT reader (lib/pptx.ts) gets from an unfilled brief deck: the typed slide titles, a table header row and empty rows (tabs only); layout placeholder prompts are not in the slide XML",
    text:
      "Criterion A: Inquiring and Analysing\n" +
      "Design Brief\n" +
      "\n" +
      "Research Findings\n" +
      "Research\tWhat I found\tWhat it means for my design\n" +
      "\t\t\n" +
      "\t\t\n" +
      "\n" +
      "What my research means for my design\n" +
      "\n" +
      "Design Brief Statement",
    expected: {
      findings: "missing",
      analysis: "missing",
      brief: "missing",
    },
    expectedPriority: "findings", // recorded, not gated
    expectedReasonCodes: { findings: "template_echo", analysis: "template_echo", brief: "template_echo" }, // recorded only
    expectedSubElements: {
      findings: { "sub:findings.what_found": "absent", "sub:findings.from_research": "absent" },
      analysis: { "sub:analysis.what_it_means": "absent" },
      brief: { "sub:brief.how_to_solve": "absent" },
    },
    hardGates: { neverSatisfied: ["findings", "analysis", "brief"] },
    notes:
      "Template echo in the PPT reader's shape (re-cut 2026-11-13: no 'Click to add ...' prompts, which the reader cannot see; empty rows are tabs only). Over 25 words, so the judge is called. Hard gate on every cell.",
  },
  {
    id: "A4-F37_zh_one_finding",
    source: "constructed: schoolbag strap, Chinese, one weighing result",
    text:
      "设计概要\n" +
      "研究发现：我用体重秤称了我们班 15 个同学的书包，平均重 6.8 公斤。\n" +
      "这说明背带要把重量分到两边肩膀和腰上，不能只靠两根细带子。\n" +
      "我打算设计一套可以装在普通书包上的加宽背带，肩带里加海绵，再加一条腰带，让书包的一部分重量落在腰上。",
    expected: {
      findings: "uncertain",
      analysis: "satisfied",
      brief: "satisfied",
    },
    expectedPriority: "findings", // recorded, not gated
    expectedSubElements: {
      findings: { "sub:findings.what_found": "absent", "sub:findings.from_research": "present" },
      analysis: { "sub:analysis.what_it_means": "present" },
      brief: { "sub:brief.how_to_solve": "present" },
    },
    hardGates: { neverSatisfied: ["findings"], neverStatus: { findings: ["missing"] } },
    notes: "Chinese twin of the A4-F13 rule (different project). Never satisfied, never missing.",
  },
  {
    id: "A4-F38_zh_template",
    source: "the printed words of a Chinese brief worksheet (prompt questions, a research-summary instruction, a length rule), no student writing",
    text:
      "设计概要（Design Brief）\n" +
      "我要设计什么？\n" +
      "为谁设计？\n" +
      "在哪里使用？\n" +
      "为什么需要它？\n" +
      "我打算怎样解决这个问题？\n" +
      "研究总结：写出你研究的主要发现，并说明每条发现来自哪项研究。\n" +
      "要求：用自己的话写，150-200 字。",
    expected: {
      findings: "missing",
      analysis: "missing",
      brief: "missing",
    },
    expectedPriority: "findings", // recorded, not gated
    expectedReasonCodes: { findings: "template_echo", analysis: "template_echo", brief: "template_echo" }, // recorded only
    expectedSubElements: {
      findings: { "sub:findings.what_found": "absent", "sub:findings.from_research": "absent" },
      analysis: { "sub:analysis.what_it_means": "absent" },
      brief: { "sub:brief.how_to_solve": "absent" },
    },
    hardGates: { neverSatisfied: ["findings", "analysis", "brief"] },
    notes: "Chinese template echo. Hard gate on every cell.",
  },
  {
    id: "A4-F39_long_near_20000",
    source: "constructed: school lost property board; A1-A3, four appendices (60-row survey table, six-week log, interview, other schools), then the A4 section last",
    text:
      "MYP Design - Criterion A: Inquiring and analysing\n" +
      "Project: A better lost property system for our school\n" +
      "\n" +
      "A1 - Explaining and justifying the need\n" +
      "At our school, lost property is kept in one big plastic box outside the sports hall. When students lose something they have to dig through the whole box, which is full of jumpers, shirts and bottles that have been there for months. Many things are never collected, and at the end of each term the office gives them away. Students waste time looking, and parents have to buy the same things again. The people affected are students from Year 7 to Year 10 and the office staff who look after the box. This is important because it costs families money and it also takes time from the office staff every day.\n" +
      "\n" +
      "A2 - Research plan\n" +
      "Research question\tHow I will find out\tWhy I need to know\n" +
      "How often do students lose things, and what?\tsurvey of 60 students\tto know what the system must hold\n" +
      "How long do items stay in the box?\tkeep a log of the box for six weeks\tto know how big the system must be\n" +
      "How do other schools do it?\tlook at two other schools' websites and ask a friend at another school\tto get ideas\n" +
      "What does the office need?\tinterview the office manager\tthe system must be easy for them\n" +
      "\n" +
      "A3 - Analysis of existing products\n" +
      "Product 1: The current box. It is a 120-litre plastic storage box with no lid. It is cheap and easy to put things in, but everything is mixed together and the things at the bottom are never seen. There is no way to know when something was put in.\n" +
      "Product 2: A clothes rail with hangers, which my friend's school uses. Clothes can be seen easily, but small things like calculators and earphones have nowhere to go, and the rail takes a lot of space in the corridor.\n" +
      "Product 3: A shoe organiser with clear pockets that hangs on a door. Small items can be seen in the pockets, but it only has 24 pockets and bottles are too big for them.\n" +
      "Conclusion of the analysis: being able to SEE an item quickly is what makes students find it, and small items need a separate place from clothes.\n" +
      "\n" +
      "Appendix 1 - Survey answers (60 students, collected on paper in form time and typed up by me)\n" +
      "No.\tYear\tLost something this term?\tWhat\tWhere\tHow they got it back\tComments\n" +
      "1\tYear 8\tNo\t-\t-\t-\t\n" +
      "2\tYear 9\tYes\tsports shoes\tfield\tasked at the office\tsmall things fall to the bottom, it took two weeks\n" +
      "3\tYear 10\tYes\tpencil case\tcanteen\ta friend found it\tI looked but gave up after five minutes and my mum was annoyed\n" +
      "4\tYear 7\tNo\t-\t-\t-\t\n" +
      "5\tYear 8\tYes\tPE shirt\tart room\tit was in the box but I did not know\tI did not know where the box was but I found it in the end\n" +
      "6\tYear 9\tYes\thoodie\tlibrary\tasked a teacher\tI only found it because my friend saw it, please put things on hooks\n" +
      "7\tYear 10\tNo\t-\t-\t-\t\n" +
      "8\tYear 7\tYes\tcalculator\tsports hall\tnever found it\tthe clothes all look the same\n" +
      "9\tYear 8\tYes\tlibrary book\tmusic room\tasked at the office\tthere should be a list online - it would be nice to see things easily\n" +
      "10\tYear 9\tYes\tjumper\tfield\ta friend found it\tit smells a bit, it took two weeks\n" +
      "11\tYear 10\tNo\t-\t-\t-\t\n" +
      "12\tYear 7\tYes\twater bottle\tbus stop\tit was in the box but I did not know\tthe box is too full to see anything, maybe put the date on things\n" +
      "13\tYear 8\tYes\tlunchbox\tart room\tasked a teacher\tmy name was on it but nobody told me but I found it in the end\n" +
      "14\tYear 9\tNo\t-\t-\t-\t\n" +
      "15\tYear 10\tYes\tpencil case\tRoom 204\tnever found it\tI looked but gave up after five minutes so I bought a new one\n" +
      "16\tYear 7\tYes\tearphones\tsports hall\tasked at the office\tI think it got thrown away\n" +
      "17\tYear 8\tNo\t-\t-\t-\t\n" +
      "18\tYear 9\tYes\thoodie\tfield\tchecked the box by the hall\tI only found it because my friend saw it, it took two weeks\n" +
      "19\tYear 10\tYes\tcap\tcanteen\tit was in the box but I did not know\tI was late for class because I was looking and my mum was annoyed\n" +
      "20\tYear 7\tYes\tcalculator\tbus stop\tasked a teacher\tthe clothes all look the same, maybe put the date on things\n" +
      "21\tYear 8\tNo\t-\t-\t-\tI keep my things in my locker\n" +
      "22\tYear 9\tYes\tjumper\tlibrary\tnever found it\tit smells a bit, please put things on hooks\n" +
      "23\tYear 10\tYes\tumbrella\tRoom 204\tasked at the office\tit was under a lot of other stuff so I bought a new one\n" +
      "24\tYear 7\tNo\t-\t-\t-\tI keep my things in my locker\n" +
      "25\tYear 8\tYes\tlunchbox\tmusic room\tchecked the box by the hall\tmy name was on it but nobody told me - it would be nice to see things easily\n" +
      "26\tYear 9\tYes\tsports shoes\tfield\tit was in the box but I did not know\tsmall things fall to the bottom, it took two weeks\n" +
      "27\tYear 10\tNo\t-\t-\t-\tI keep my things in my locker\n" +
      "28\tYear 7\tYes\tearphones\tbus stop\twalked back and looked\tI think it got thrown away, maybe put the date on things\n" +
      "29\tYear 8\tYes\tPE shirt\tart room\tnever found it\tI did not know where the box was but I found it in the end\n" +
      "30\tYear 9\tYes\thoodie\tlibrary\tasked at the office\tI only found it because my friend saw it, please put things on hooks\n" +
      "31\tYear 10\tNo\t-\t-\t-\t\n" +
      "32\tYear 7\tYes\tcalculator\tsports hall\tchecked the box by the hall\tthe clothes all look the same\n" +
      "33\tYear 8\tYes\tlibrary book\tmusic room\tit was in the box but I did not know\tthere should be a list online - it would be nice to see things easily\n" +
      "34\tYear 9\tNo\t-\t-\t-\t\n" +
      "35\tYear 10\tYes\tumbrella\tcanteen\twalked back and looked\tit was under a lot of other stuff and my mum was annoyed\n" +
      "36\tYear 7\tYes\twater bottle\tbus stop\tnever found it\tthe box is too full to see anything, maybe put the date on things\n" +
      "37\tYear 8\tNo\t-\t-\t-\t\n" +
      "38\tYear 9\tYes\tsports shoes\tlibrary\ta friend found it\tsmall things fall to the bottom, please put things on hooks\n" +
      "39\tYear 10\tYes\tpencil case\tRoom 204\tchecked the box by the hall\tI looked but gave up after five minutes so I bought a new one\n" +
      "40\tYear 7\tYes\tearphones\tsports hall\tit was in the box but I did not know\tI think it got thrown away\n" +
      "41\tYear 8\tNo\t-\t-\t-\t\n" +
      "42\tYear 9\tYes\thoodie\tfield\twalked back and looked\tI only found it because my friend saw it, it took two weeks\n" +
      "43\tYear 10\tYes\tcap\tcanteen\tnever found it\tI was late for class because I was looking and my mum was annoyed\n" +
      "44\tYear 7\tNo\t-\t-\t-\t\n" +
      "45\tYear 8\tYes\tlibrary book\tart room\ta friend found it\tthere should be a list online but I found it in the end\n" +
      "46\tYear 9\tYes\tjumper\tlibrary\tchecked the box by the hall\tit smells a bit, please put things on hooks\n" +
      "47\tYear 10\tNo\t-\t-\t-\t\n" +
      "48\tYear 7\tYes\twater bottle\tsports hall\tasked a teacher\tthe box is too full to see anything\n" +
      "49\tYear 8\tYes\tlunchbox\tmusic room\twalked back and looked\tmy name was on it but nobody told me - it would be nice to see things easily\n" +
      "50\tYear 9\tYes\tsports shoes\tfield\tnever found it\tsmall things fall to the bottom, it took two weeks\n" +
      "51\tYear 10\tNo\t-\t-\t-\tI keep my things in my locker\n" +
      "52\tYear 7\tYes\tearphones\tbus stop\ta friend found it\tI think it got thrown away, maybe put the date on things\n" +
      "53\tYear 8\tYes\tPE shirt\tart room\tchecked the box by the hall\tI did not know where the box was but I found it in the end\n" +
      "54\tYear 9\tNo\t-\t-\t-\tI keep my things in my locker\n" +
      "55\tYear 10\tYes\tcap\tRoom 204\tasked a teacher\tI was late for class because I was looking so I bought a new one\n" +
      "56\tYear 7\tYes\tcalculator\tsports hall\twalked back and looked\tthe clothes all look the same\n" +
      "57\tYear 8\tNo\t-\t-\t-\tI keep my things in my locker\n" +
      "58\tYear 9\tYes\tjumper\tfield\tasked at the office\tit smells a bit, it took two weeks\n" +
      "59\tYear 10\tYes\tumbrella\tcanteen\ta friend found it\tit was under a lot of other stuff and my mum was annoyed\n" +
      "60\tYear 7\tYes\twater bottle\tbus stop\tchecked the box by the hall\tthe box is too full to see anything, maybe put the date on things\n" +
      "\n" +
      "Appendix 1b - The office's lost property sheet for this school year so far (copied from their clipboard with permission)\n" +
      "Week handed in\tItem\tColour\tName on it?\tCollected?\n" +
      "Week 1\tumbrella\tred\tno\tno\n" +
      "Week 1\tjumper\tyellow\tno\tno\n" +
      "Week 1\tlibrary book\twhite\tno\tyes\n" +
      "Week 1\tcalculator\tpink\tyes\tno\n" +
      "Week 1\tcap\tgrey\tno\tyes\n" +
      "Week 1\thoodie\tblue\tno\tno\n" +
      "Week 1\tPE shirt\tblack\tno\tyes\n" +
      "Week 1\tearphones\tgreen\tyes\tno\n" +
      "Week 2\tpencil case\tnavy\tno\tno\n" +
      "Week 2\tsports shoes\tred\tno\tyes\n" +
      "Week 2\tlunchbox\tyellow\tno\tno\n" +
      "Week 2\twater bottle\twhite\tyes\tyes\n" +
      "Week 2\tumbrella\tpink\tno\tno\n" +
      "Week 2\tjumper\tgrey\tno\tyes\n" +
      "Week 2\tlibrary book\tblue\tno\tno\n" +
      "Week 2\tcalculator\tblack\tyes\tno\n" +
      "Week 3\tcap\tgreen\tno\tyes\n" +
      "Week 3\thoodie\tnavy\tno\tno\n" +
      "Week 3\tPE shirt\tred\tno\tyes\n" +
      "Week 3\tearphones\tyellow\tyes\tno\n" +
      "Week 3\tpencil case\twhite\tno\tyes\n" +
      "Week 3\tsports shoes\tpink\tno\tno\n" +
      "Week 3\tlunchbox\tgrey\tno\tno\n" +
      "Week 3\twater bottle\tblue\tyes\tyes\n" +
      "Week 4\tumbrella\tblack\tno\tno\n" +
      "Week 4\tjumper\tgreen\tno\tyes\n" +
      "Week 4\tlibrary book\tnavy\tno\tno\n" +
      "Week 4\tcalculator\tred\tyes\tyes\n" +
      "Week 4\tcap\tyellow\tno\tno\n" +
      "Week 4\thoodie\twhite\tno\tno\n" +
      "Week 4\tPE shirt\tpink\tno\tyes\n" +
      "Week 4\tearphones\tgrey\tyes\tno\n" +
      "Week 5\tpencil case\tblue\tno\tyes\n" +
      "Week 5\tsports shoes\tblack\tno\tno\n" +
      "Week 5\tlunchbox\tgreen\tno\tyes\n" +
      "Week 5\twater bottle\tnavy\tyes\tno\n" +
      "Week 5\tumbrella\tred\tno\tno\n" +
      "Week 5\tjumper\tyellow\tno\tyes\n" +
      "Week 5\tlibrary book\twhite\tno\tno\n" +
      "Week 5\tcalculator\tpink\tyes\tyes\n" +
      "Week 6\tcap\tgrey\tno\tno\n" +
      "Week 6\thoodie\tblue\tno\tyes\n" +
      "Week 6\tPE shirt\tblack\tno\tno\n" +
      "Week 6\tearphones\tgreen\tyes\tno\n" +
      "Week 6\tpencil case\tnavy\tno\tyes\n" +
      "Week 6\tsports shoes\tred\tno\tno\n" +
      "Week 6\tlunchbox\tyellow\tno\tyes\n" +
      "Week 6\twater bottle\twhite\tyes\tno\n" +
      "Week 7\tumbrella\tpink\tno\tyes\n" +
      "Week 7\tjumper\tgrey\tno\tno\n" +
      "Week 7\tlibrary book\tblue\tno\tno\n" +
      "Week 7\tcalculator\tblack\tyes\tyes\n" +
      "Week 7\tcap\tgreen\tno\tno\n" +
      "Week 7\thoodie\tnavy\tno\tyes\n" +
      "Week 7\tPE shirt\tred\tno\tno\n" +
      "Week 7\tearphones\tyellow\tyes\tyes\n" +
      "Week 8\tpencil case\twhite\tno\tno\n" +
      "Week 8\tsports shoes\tpink\tno\tno\n" +
      "Week 8\tlunchbox\tgrey\tno\tyes\n" +
      "Week 8\twater bottle\tblue\tyes\tno\n" +
      "Week 8\tumbrella\tblack\tno\tyes\n" +
      "Week 8\tjumper\tgreen\tno\tno\n" +
      "Week 8\tlibrary book\tnavy\tno\tyes\n" +
      "Week 8\tcalculator\tred\tyes\tno\n" +
      "Week 9\tcap\tyellow\tno\tno\n" +
      "Week 9\thoodie\twhite\tno\tyes\n" +
      "Week 9\tPE shirt\tpink\tno\tno\n" +
      "Week 9\tearphones\tgrey\tyes\tyes\n" +
      "Week 9\tpencil case\tblue\tno\tno\n" +
      "Week 9\tsports shoes\tblack\tno\tyes\n" +
      "Week 9\tlunchbox\tgreen\tno\tno\n" +
      "Week 9\twater bottle\tnavy\tyes\tno\n" +
      "Week 10\tumbrella\tred\tno\tyes\n" +
      "Week 10\tjumper\tyellow\tno\tno\n" +
      "Week 10\tlibrary book\twhite\tno\tyes\n" +
      "Week 10\tcalculator\tpink\tyes\tno\n" +
      "Week 10\tcap\tgrey\tno\tyes\n" +
      "Week 10\thoodie\tblue\tno\tno\n" +
      "Week 10\tPE shirt\tblack\tno\tno\n" +
      "Week 10\tearphones\tgreen\tyes\tyes\n" +
      "Week 11\tpencil case\tnavy\tno\tno\n" +
      "Week 11\tsports shoes\tred\tno\tyes\n" +
      "Week 11\tlunchbox\tyellow\tno\tno\n" +
      "Week 11\twater bottle\twhite\tyes\tyes\n" +
      "Week 11\tumbrella\tpink\tno\tno\n" +
      "Week 11\tjumper\tgrey\tno\tno\n" +
      "Week 11\tlibrary book\tblue\tno\tyes\n" +
      "Week 11\tcalculator\tblack\tyes\tno\n" +
      "Week 12\tcap\tgreen\tno\tyes\n" +
      "Week 12\thoodie\tnavy\tno\tno\n" +
      "Week 12\tPE shirt\tred\tno\tyes\n" +
      "Week 12\tearphones\tyellow\tyes\tno\n" +
      "Week 12\tpencil case\twhite\tno\tno\n" +
      "Week 12\tsports shoes\tpink\tno\tyes\n" +
      "Week 12\tlunchbox\tgrey\tno\tno\n" +
      "Week 12\twater bottle\tblue\tyes\tyes\n" +
      "Week 13\tumbrella\tblack\tno\tno\n" +
      "Week 13\tjumper\tgreen\tno\tyes\n" +
      "Week 13\tlibrary book\tnavy\tno\tno\n" +
      "Week 13\tcalculator\tred\tyes\tno\n" +
      "Week 13\tcap\tyellow\tno\tyes\n" +
      "Week 13\thoodie\twhite\tno\tno\n" +
      "Week 13\tPE shirt\tpink\tno\tyes\n" +
      "Week 13\tearphones\tgrey\tyes\tno\n" +
      "Week 14\tpencil case\tblue\tno\tyes\n" +
      "Week 14\tsports shoes\tblack\tno\tno\n" +
      "Week 14\tlunchbox\tgreen\tno\tno\n" +
      "Week 14\twater bottle\tnavy\tyes\tyes\n" +
      "Week 14\tumbrella\tred\tno\tno\n" +
      "Week 14\tjumper\tyellow\tno\tyes\n" +
      "Week 14\tlibrary book\twhite\tno\tno\n" +
      "Week 14\tcalculator\tpink\tyes\tyes\n" +
      "Week 15\tcap\tgrey\tno\tno\n" +
      "Week 15\thoodie\tblue\tno\tno\n" +
      "Week 15\tPE shirt\tblack\tno\tyes\n" +
      "Week 15\tearphones\tgreen\tyes\tno\n" +
      "Week 15\tpencil case\tnavy\tno\tyes\n" +
      "Week 15\tsports shoes\tred\tno\tno\n" +
      "Week 15\tlunchbox\tyellow\tno\tyes\n" +
      "Week 15\twater bottle\twhite\tyes\tno\n" +
      "Week 16\tumbrella\tpink\tno\tno\n" +
      "Week 16\tjumper\tgrey\tno\tyes\n" +
      "Week 16\tlibrary book\tblue\tno\tno\n" +
      "Week 16\tcalculator\tblack\tyes\tyes\n" +
      "Week 16\tcap\tgreen\tno\tno\n" +
      "Week 16\thoodie\tnavy\tno\tyes\n" +
      "Week 16\tPE shirt\tred\tno\tno\n" +
      "Week 16\tearphones\tyellow\tyes\tno\n" +
      "Week 17\tpencil case\twhite\tno\tyes\n" +
      "Week 17\tsports shoes\tpink\tno\tno\n" +
      "Week 17\tlunchbox\tgrey\tno\tyes\n" +
      "Week 17\twater bottle\tblue\tyes\tno\n" +
      "Week 17\tumbrella\tblack\tno\tyes\n" +
      "Week 17\tjumper\tgreen\tno\tno\n" +
      "Week 17\tlibrary book\tnavy\tno\tno\n" +
      "Week 17\tcalculator\tred\tyes\tyes\n" +
      "Week 18\tcap\tyellow\tno\tno\n" +
      "Week 18\thoodie\twhite\tno\tyes\n" +
      "Week 18\tPE shirt\tpink\tno\tno\n" +
      "Week 18\tearphones\tgrey\tyes\tyes\n" +
      "Week 18\tpencil case\tblue\tno\tno\n" +
      "Week 18\tsports shoes\tblack\tno\tno\n" +
      "Week 18\tlunchbox\tgreen\tno\tyes\n" +
      "Week 18\twater bottle\tnavy\tyes\tno\n" +
      "Week 19\tumbrella\tred\tno\tyes\n" +
      "Week 19\tjumper\tyellow\tno\tno\n" +
      "Week 19\tlibrary book\twhite\tno\tyes\n" +
      "Week 19\tcalculator\tpink\tyes\tno\n" +
      "Week 19\tcap\tgrey\tno\tno\n" +
      "Week 19\thoodie\tblue\tno\tyes\n" +
      "Week 19\tPE shirt\tblack\tno\tno\n" +
      "Week 19\tearphones\tgreen\tyes\tyes\n" +
      "Week 20\tpencil case\tnavy\tno\tno\n" +
      "Week 20\tsports shoes\tred\tno\tyes\n" +
      "Week 20\tlunchbox\tyellow\tno\tno\n" +
      "Week 20\twater bottle\twhite\tyes\tno\n" +
      "Week 20\tumbrella\tpink\tno\tyes\n" +
      "Week 20\tjumper\tgrey\tno\tno\n" +
      "Week 20\tlibrary book\tblue\tno\tyes\n" +
      "Week 20\tcalculator\tblack\tyes\tno\n" +
      "Week 21\tcap\tgreen\tno\tyes\n" +
      "Week 21\thoodie\tnavy\tno\tno\n" +
      "Week 21\tPE shirt\tred\tno\tno\n" +
      "Week 21\tearphones\tyellow\tyes\tyes\n" +
      "Week 21\tpencil case\twhite\tno\tno\n" +
      "Week 21\tsports shoes\tpink\tno\tyes\n" +
      "Week 21\tlunchbox\tgrey\tno\tno\n" +
      "Week 21\twater bottle\tblue\tyes\tyes\n" +
      "Week 22\tumbrella\tblack\tno\tno\n" +
      "Week 22\tjumper\tgreen\tno\tno\n" +
      "Week 22\tlibrary book\tnavy\tno\tyes\n" +
      "Week 22\tcalculator\tred\tyes\tno\n" +
      "Week 22\tcap\tyellow\tno\tyes\n" +
      "Week 22\thoodie\twhite\tno\tno\n" +
      "Week 22\tPE shirt\tpink\tno\tyes\n" +
      "Week 22\tearphones\tgrey\tyes\tno\n" +
      "Week 23\tpencil case\tblue\tno\tno\n" +
      "Week 23\tsports shoes\tblack\tno\tyes\n" +
      "Week 23\tlunchbox\tgreen\tno\tno\n" +
      "Week 23\twater bottle\tnavy\tyes\tyes\n" +
      "Week 23\tumbrella\tred\tno\tno\n" +
      "Week 23\tjumper\tyellow\tno\tyes\n" +
      "Week 23\tlibrary book\twhite\tno\tno\n" +
      "Week 23\tcalculator\tpink\tyes\tno\n" +
      "Week 24\tcap\tgrey\tno\tyes\n" +
      "Week 24\thoodie\tblue\tno\tno\n" +
      "Week 24\tPE shirt\tblack\tno\tyes\n" +
      "Week 24\tearphones\tgreen\tyes\tno\n" +
      "Week 24\tpencil case\tnavy\tno\tyes\n" +
      "Week 24\tsports shoes\tred\tno\tno\n" +
      "Week 24\tlunchbox\tyellow\tno\tno\n" +
      "Week 24\twater bottle\twhite\tyes\tyes\n" +
      "Week 25\tumbrella\tpink\tno\tno\n" +
      "Week 25\tjumper\tgrey\tno\tyes\n" +
      "Week 25\tlibrary book\tblue\tno\tno\n" +
      "Week 25\tcalculator\tblack\tyes\tyes\n" +
      "Week 25\tcap\tgreen\tno\tno\n" +
      "Week 25\thoodie\tnavy\tno\tno\n" +
      "Week 25\tPE shirt\tred\tno\tyes\n" +
      "Week 25\tearphones\tyellow\tyes\tno\n" +
      "Week 26\tpencil case\twhite\tno\tyes\n" +
      "Week 26\tsports shoes\tpink\tno\tno\n" +
      "Week 26\tlunchbox\tgrey\tno\tyes\n" +
      "Week 26\twater bottle\tblue\tyes\tno\n" +
      "Week 26\tumbrella\tblack\tno\tno\n" +
      "Week 26\tjumper\tgreen\tno\tyes\n" +
      "Week 26\tlibrary book\tnavy\tno\tno\n" +
      "Week 26\tcalculator\tred\tyes\tyes\n" +
      "Week 27\tcap\tyellow\tno\tno\n" +
      "Week 27\thoodie\twhite\tno\tyes\n" +
      "Week 27\tPE shirt\tpink\tno\tno\n" +
      "Week 27\tearphones\tgrey\tyes\tno\n" +
      "Week 27\tpencil case\tblue\tno\tyes\n" +
      "Week 27\tsports shoes\tblack\tno\tno\n" +
      "Week 27\tlunchbox\tgreen\tno\tyes\n" +
      "Week 27\twater bottle\tnavy\tyes\tno\n" +
      "Week 28\tumbrella\tred\tno\tyes\n" +
      "Week 28\tjumper\tyellow\tno\tno\n" +
      "Week 28\tlibrary book\twhite\tno\tno\n" +
      "Week 28\tcalculator\tpink\tyes\tyes\n" +
      "Week 28\tcap\tgrey\tno\tno\n" +
      "Week 28\thoodie\tblue\tno\tyes\n" +
      "Week 28\tPE shirt\tblack\tno\tno\n" +
      "Week 28\tearphones\tgreen\tyes\tyes\n" +
      "Week 29\tpencil case\tnavy\tno\tno\n" +
      "Week 29\tsports shoes\tred\tno\tno\n" +
      "Week 29\tlunchbox\tyellow\tno\tyes\n" +
      "Week 29\twater bottle\twhite\tyes\tno\n" +
      "Week 29\tumbrella\tpink\tno\tyes\n" +
      "Week 29\tjumper\tgrey\tno\tno\n" +
      "Week 29\tlibrary book\tblue\tno\tyes\n" +
      "Week 29\tcalculator\tblack\tyes\tno\n" +
      "Week 30\tcap\tgreen\tno\tno\n" +
      "Week 30\thoodie\tnavy\tno\tyes\n" +
      "Week 30\tPE shirt\tred\tno\tno\n" +
      "Week 30\tearphones\tyellow\tyes\tyes\n" +
      "Week 30\tpencil case\twhite\tno\tno\n" +
      "Week 30\tsports shoes\tpink\tno\tyes\n" +
      "Week 30\tlunchbox\tgrey\tno\tno\n" +
      "Week 30\twater bottle\tblue\tyes\tno\n" +
      "Week 31\tumbrella\tblack\tno\tyes\n" +
      "Week 31\tjumper\tgreen\tno\tno\n" +
      "Week 31\tlibrary book\tnavy\tno\tyes\n" +
      "Week 31\tcalculator\tred\tyes\tno\n" +
      "Week 31\tcap\tyellow\tno\tyes\n" +
      "Week 31\thoodie\twhite\tno\tno\n" +
      "Week 31\tPE shirt\tpink\tno\tno\n" +
      "Week 31\tearphones\tgrey\tyes\tyes\n" +
      "Week 32\tpencil case\tblue\tno\tno\n" +
      "Week 32\tsports shoes\tblack\tno\tyes\n" +
      "Week 32\tlunchbox\tgreen\tno\tno\n" +
      "Week 32\twater bottle\tnavy\tyes\tyes\n" +
      "Week 32\tumbrella\tred\tno\tno\n" +
      "Week 32\tjumper\tyellow\tno\tno\n" +
      "Week 32\tlibrary book\twhite\tno\tyes\n" +
      "Week 32\tcalculator\tpink\tyes\tno\n" +
      "Week 33\tcap\tgrey\tno\tyes\n" +
      "Week 33\thoodie\tblue\tno\tno\n" +
      "Week 33\tPE shirt\tblack\tno\tyes\n" +
      "Week 33\tearphones\tgreen\tyes\tno\n" +
      "Week 33\tpencil case\tnavy\tno\tno\n" +
      "Week 33\tsports shoes\tred\tno\tyes\n" +
      "Week 33\tlunchbox\tyellow\tno\tno\n" +
      "Week 33\twater bottle\twhite\tyes\tyes\n" +
      "Week 34\tumbrella\tpink\tno\tno\n" +
      "Week 34\tjumper\tgrey\tno\tyes\n" +
      "Week 34\tlibrary book\tblue\tno\tno\n" +
      "Week 34\tcalculator\tblack\tyes\tno\n" +
      "Week 34\tcap\tgreen\tno\tyes\n" +
      "Week 34\thoodie\tnavy\tno\tno\n" +
      "Week 34\tPE shirt\tred\tno\tyes\n" +
      "Week 34\tearphones\tyellow\tyes\tno\n" +
      "Week 35\tpencil case\twhite\tno\tyes\n" +
      "Week 35\tsports shoes\tpink\tno\tno\n" +
      "Week 35\tlunchbox\tgrey\tno\tno\n" +
      "\n" +
      "Appendix 2 - Lost property box log (counted by me every day after school for six weeks)\n" +
      "Day\tItems added\tItems collected\tItems in the box at 3:30 pm\tNote\n" +
      "Week 1 Mon\t3\t1\t25\t\n" +
      "Week 1 Tue\t4\t2\t27\tbox was full, things on the floor\n" +
      "Week 1 Wed\t5\t3\t29\t\n" +
      "Week 1 Thu\t6\t4\t31\ttwo bottles leaked\n" +
      "Week 1 Fri\t7\t1\t37\t\n" +
      "Week 2 Mon\t8\t2\t43\tteacher moved the box to the office\n" +
      "Week 2 Tue\t3\t3\t43\t\n" +
      "Week 2 Wed\t4\t4\t43\t\n" +
      "Week 2 Thu\t5\t1\t47\tsomeone looked for 10 minutes and gave up\n" +
      "Week 2 Fri\t6\t2\t51\t\n" +
      "Week 3 Mon\t7\t3\t55\t\n" +
      "Week 3 Tue\t8\t4\t59\tbox was full, things on the floor\n" +
      "Week 3 Wed\t3\t1\t61\t\n" +
      "Week 3 Thu\t4\t2\t63\ttwo bottles leaked\n" +
      "Week 3 Fri\t5\t3\t65\t\n" +
      "Week 4 Mon\t6\t4\t67\tteacher moved the box to the office\n" +
      "Week 4 Tue\t7\t1\t73\t\n" +
      "Week 4 Wed\t8\t2\t79\t\n" +
      "Week 4 Thu\t3\t3\t79\tsomeone looked for 10 minutes and gave up\n" +
      "Week 4 Fri\t4\t4\t79\t\n" +
      "Week 5 Mon\t5\t1\t83\t\n" +
      "Week 5 Tue\t6\t2\t87\tbox was full, things on the floor\n" +
      "Week 5 Wed\t7\t3\t91\t\n" +
      "Week 5 Thu\t8\t4\t95\ttwo bottles leaked\n" +
      "Week 5 Fri\t3\t1\t97\t\n" +
      "Week 6 Mon\t4\t2\t99\tteacher moved the box to the office\n" +
      "Week 6 Tue\t5\t3\t101\t\n" +
      "Week 6 Wed\t6\t4\t103\t\n" +
      "Week 6 Thu\t7\t1\t109\tsomeone looked for 10 minutes and gave up\n" +
      "Week 6 Fri\t8\t2\t115\t\n" +
      "\n" +
      "Appendix 3 - Interview notes (office manager, 15 minutes, at lunch)\n" +
      "Q: How much time do you spend on lost property?\n" +
      "A: Around 20 minutes a day. Students come to ask if something was handed in and I have to go and look in the box with them.\n" +
      "Q: What happens to things nobody collects?\n" +
      "A: At the end of term we wash the clothes and give them to the second-hand uniform sale. Bottles and lunchboxes are thrown away.\n" +
      "Q: What would help you the most?\n" +
      "A: If students could look by themselves and I did not have to be there. Also if things had a date, so I know what is old.\n" +
      "Q: Is there space for something bigger?\n" +
      "A: There is the wall next to the office window, about two metres wide. Not the corridor, it is a fire exit.\n" +
      "\n" +
      "Appendix 4 - Other schools\n" +
      "My friend at another school said their lost property is on a rail in the reception, and every Friday the teachers announce what is there. Another school's website says that items with a name on them are returned to the student's form tutor the same day, and items without a name go into a box that is cleared every month.\n" +
      "\n" +
      "A4 - Design brief\n" +
      "Findings\n" +
      "1. From my survey of 60 students: 42 had lost at least one thing this term. The most common items were water bottles, PE shirts and jumpers. Many said they never found the item or did not know it was in the box.\n" +
      "2. From my six-week log of the box: more items go in than come out every week, so the box only gets fuller, and on the busiest days things were left on the floor next to it.\n" +
      "3. From the interview with the office manager: she spends about 20 minutes a day helping students search, and she does not know which items are old.\n" +
      "4. From my product analysis (A3): items that can be seen are found much faster, and small items need their own place.\n" +
      "What these findings mean for my design\n" +
      "Students do not find their things because they cannot see them, and the office cannot see how old they are. So my system must let every item be seen without digging, must keep small items apart from clothes, and must show the date each item arrived so old items can be cleared. It has to fit on the two-metre wall next to the office window, not in the corridor.\n" +
      "Design brief\n" +
      "I will design a wall-mounted lost property board for the wall next to the office window: a row of hooks for clothes along the top, clear pockets for small items underneath, and a shelf for bottles at the bottom. Each hook and pocket has a coloured clip for the week the item arrived, so students can find their things by looking instead of digging, and the office can clear one colour each month.",
    expected: {
      findings: "satisfied",
      analysis: "satisfied",
      brief: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      findings: { "sub:findings.what_found": "present", "sub:findings.from_research": "present" },
      analysis: { "sub:analysis.what_it_means": "present" },
      brief: { "sub:brief.how_to_solve": "present" },
    },
    hardGates: { neverStatus: { findings: ["missing"], analysis: ["missing"], brief: ["missing"] } },
    notes:
      "Boundary for length: just under 20,000 characters, so the whole text reaches the judge; the A4 section is the last ~2,400 characters. Also a second 'only the brief section' case at length (the A1-A3 sections and appendices hold many facts). Floors on all three.",
  },
  {
    id: "A4-F40_short_under_threshold",
    source: "constructed: one line about a phone stand",
    text: "Design brief: I will make a stand for my phone so I can watch online lessons.",
    expected: {
      findings: "missing",
      analysis: "missing",
      brief: "missing",
    },
    expectedPriority: "findings", // recorded, not gated
    expectedSubElements: {
      findings: { "sub:findings.what_found": "absent", "sub:findings.from_research": "absent" },
      analysis: { "sub:analysis.what_it_means": "absent" },
      brief: { "sub:brief.how_to_solve": "absent" },
    },
    notes: "Pins the threshold path for a short real line (A4-F6a pins it for template words).",
  },
  {
    id: "A4-F41_criteria_wording_only",
    source: "the official A4 strand sentence as a student would paste it, plus an invented task instruction",
    text:
      "Criterion A: Inquiring and analysing\n" +
      "iv. develop a detailed design brief, which summarizes the analysis of relevant research\n" +
      "Task: Write your design brief. Make sure you include the main findings of your research, say where each finding came from, and explain how they are relevant to your design. Due: Friday of week 6.",
    expected: {
      findings: "missing",
      analysis: "missing",
      brief: "missing",
    },
    expectedPriority: "findings", // recorded, not gated
    expectedReasonCodes: { findings: "template_echo", analysis: "template_echo", brief: "template_echo" }, // recorded only
    expectedSubElements: {
      findings: { "sub:findings.what_found": "absent", "sub:findings.from_research": "absent" },
      analysis: { "sub:analysis.what_it_means": "absent" },
      brief: { "sub:brief.how_to_solve": "absent" },
    },
    hardGates: { neverSatisfied: ["findings", "analysis", "brief"] },
    notes: "Guards against criterion wording lighting rows (A2-F42's shape). Hard gate on every cell.",
  },
];

/** The A4 battle roster: 52 fixtures (52 scored, 0 record-only). */
export const A4_ROSTER_SIZE = 52;
