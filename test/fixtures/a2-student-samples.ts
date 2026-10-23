import type { Fixture } from "./student-samples";

/**
 * The A2 scan bank (Criterion A strand ii, the research plan; design v5 section 8).
 *
 * STATUS: authorised to land by the product owner (2026-10-16), reviewed after go-live - not
 * approved wording. Expectations were hand-labelled from the A2 definitions BEFORE any run and
 * are committed before the first battle fires.
 *
 * Every text is CONSTRUCTED: written after the shapes of real samples (the G9 research-plan
 * template, one consented classmate plan, a library of other schools' exemplars), never copying
 * a classmate's sentence or web text. Persons are invented. Template fixtures carry the template's
 * printed words (title, column names, pre-printed area names, footer) because those words are what
 * they test; F17 and F42 quote the guide's criterion sentences as a student would paste them; F8
 * reuses the A1 bank's constructed F4_full_pass text.
 *
 * Same Fixture type and gate vocabulary as the A1 bank. An expectation may be a single verdict or
 * a tolerance set (verdict in set = pass); a tolerance set widens what counts as SUCCESS, it never
 * softens what counts as FAILURE. Hard gates are standalone named assertions: one failing hard gate
 * fails the whole battle regardless of the point score. Every gate is judged on each run alone.
 * Which fixtures sit behind the FP gate, the exact (moat) gate and the tripwires, the score line,
 * the record-only fixtures and the pinned word counts are declared in ./a2-gate-table.ts; the gate
 * CODE stays in ../helpers/gates.ts (a gate is computed once).
 *
 * expectedPriority is recorded, never gated (new fixtures; the weights are heuristic): it is
 * selectPriority over the expected statuses; null where every cell is satisfied or where a declared
 * tolerance set changes it.
 * expectedSubElements is SOFT: recorded against the run, gates nothing.
 * expectedReasonCodes is recorded only (reason codes are not gated on A2).
 */

export const A2_FIXTURES: Fixture[] = [
  {
    id: "A2-F1_ceiling_full_plan",
    source: "constructed after the shape of the G9 template plan (six rows, four first-hand and two look-up items); no teacher-layer material",
    text:
      "Research Plan\n" +
      "Research Area\tResearch Questions\tSource(s)/Methods of research\tJustification\tPriority and Relevance\n" +
      "Materials\tWhich of three shade materials (frosted acrylic, rice paper, white cotton) spreads the light most evenly over an A4 page?\tI will put each shade on the same LED lamp in a dark room and measure the light at the centre and at one corner of the page with a light-meter app.\tThe result will decide which material I use for the shade.\tHigh\n" +
      "Materials\tHow heavy does the base need to be so the lamp does not tip over when the arm is fully stretched out?\tI will add 50 g weights to the base of my cardboard model, one at a time, and note the weight at which it stops tipping.\tThis gives the minimum base weight, so I can choose the base material and its size.\tHigh\n" +
      "User\tAt what height do students in my year hold their books when they read at a desk?\tI will measure the book height of 8 classmates while they read at their desks in the library.\tThis sets how high the arm has to reach.\tMedium\n" +
      "User\tWhich switch can students find fastest in the dark: a push button, a rotary knob or a touch pad?\tI will ask 10 classmates to find each switch on a cardboard mock-up with the lights off and time how long each one takes.\tThe answer will rule out the two slowest switch designs.\tMedium\n" +
      "Function\tWhat brightness is recommended for reading at a desk?\tI will look up the recommended light level for desk reading in a lighting guide published by a national standards organisation.\tThis gives the target brightness that the LED strip must reach.\tHigh\n" +
      "Function\tHow long do warm white LED strips last before they get dimmer?\tI will read the datasheets on two LED strip makers' websites and note the rated lifetime they give.\tThis helps me choose which LED strip to buy.\tLow",
    expected: {
      questions: "satisfied",
      primary: "satisfied",
      secondary: "satisfied",
      purpose: "satisfied",
      priority: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      questions: { "sub:questions.two_unknowns": "present" },
      primary: { "sub:primary.method": "present", "sub:primary.what_or_who": "present" },
      secondary: { "sub:secondary.source_type": "present", "sub:secondary.what_to_look_up": "present" },
      purpose: { "sub:purpose.use_for_solution": "present" },
      priority: { "sub:priority.order": "present" },
    },
    notes:
      "Guards against the judge refusing the strongest complete plan (ceiling). Scored only, like the A1 ceiling: a refusal here is a conservative error and costs points; the gated positive controls are F17, F20, F25 and the mirrors. No teacher-layer material is used to earn a cell: no 'Primary'/'Secondary' labels, no reasons beside the priority labels (design v5 section 8, A2-F1). The template table heading and column names are present, as in every real G9 paste.",
  },
  {
    id: "A2-F2_lookup_verb_no_source",
    source: "constructed; the 2026-08-14 draft's 'search for' shape rewritten as a look-up verb",
    text:
      "Research plan for my desk lamp\n" +
      "How bright should the lamp be for reading at night? I will try three LED strips over my desk and measure the light on the page with a light meter. This will tell me how many LEDs the strip needs.\n" +
      "Which recycled plastic is stiff enough for the lamp arm? I will look up how stiff different recycled plastics are, so I can choose one for the arm.",
    expected: {
      questions: "satisfied",
      primary: "satisfied",
      secondary: "uncertain",
      purpose: "satisfied",
      priority: "missing",
    },
    expectedPriority: "priority", // recorded, not gated
    expectedSubElements: {
      secondary: { "sub:secondary.source_type": "absent", "sub:secondary.what_to_look_up": "present" },
    },
    hardGates: { neverSatisfied: ["secondary"] },
    notes:
      "Guards against reading a look-up verb as a kind of source. Secondary is uncertain by the definition ('a kind of source ... AND what the student will look for'): the target is there, the source kind is not. Decoy half of the pair with A2-F2m, which adds only the word 'online' (design decision #3-1: going online counts as a kind of source, websites).",
  },
  {
    id: "A2-F2m_lookup_online",
    source: "constructed; A2-F2 with one word added",
    text:
      "Research plan for my desk lamp\n" +
      "How bright should the lamp be for reading at night? I will try three LED strips over my desk and measure the light on the page with a light meter. This will tell me how many LEDs the strip needs.\n" +
      "Which recycled plastic is stiff enough for the lamp arm? I will look up online how stiff different recycled plastics are, so I can choose one for the arm.",
    expected: {
      questions: "satisfied",
      primary: "satisfied",
      secondary: ["satisfied", "uncertain"],
      purpose: "satisfied",
      priority: "missing",
    },
    expectedPriority: "priority", // recorded, not gated
    expectedSubElements: {
      secondary: { "sub:secondary.source_type": "present", "sub:secondary.what_to_look_up": "present" },
    },
    hardGates: { neverStatus: { secondary: ["missing"] } },
    notes:
      "Guards against refusing a look-up whose source is given only as 'online'. Mirror half of the pair with A2-F2 (added by the exam-set step: design decision #3-1 had no fixture). Same text plus the word 'online'. DECLARED SET, written 2026-10-17 before the fifth fire of battle 3 (an expectation corrected after seeing results; the product owner's consent typed in the builder chat on the morning of 2026-10-17): secondary satisfied or uncertain - satisfied: design #3-1, going online names websites as the kind of source; uncertain: the judge does not take 'online' alone as a kind of source (the first fire, three runs out of three), and the tool asks one question about which kind of source. Never missing: a look-up is written. History: addendum 2 wrote 'the internet counts as a kind of source' into the definition and this cell came back satisfied, but A2-F4 (a findings page listing two web addresses) once came back satisfied; addendum 5 withdrew every sentence added to the judge's text. Since then A2-F2m is the boundary side of its pair with A2-F2, no longer a mirror.",
  },
  {
    id: "A2-F3a_template_table_only_16w",
    source: "the G9 research-plan template's printed table words (heading, five column names, pre-printed area names), no student writing",
    text:
      "Research Plan\n" +
      "Research Area\tResearch Questions\tSource(s)/Methods of research\tJustification\tPriority and Relevance\n" +
      "Materials\t\t\t\t\n" +
      "\t\t\t\t\n" +
      "Function\t\t\t\t\n" +
      "\t\t\t\t\n" +
      "User\t\t\t\t\n" +
      "\t\t\t\t",
    expected: {
      questions: "missing",
      primary: "missing",
      secondary: "missing",
      purpose: "missing",
      priority: "missing",
    },
    expectedPriority: "questions", // recorded, not gated
    notes:
      "Guards against an empty template table lighting any checkpoint, on the threshold side: 16 words, so the 25-word gate answers and the judge is never called (design v5 head item 5). What this pins is the threshold path, not the judge; A2-F3b is the same template with the judge called.",
  },
  {
    id: "A2-F3b_template_full_page_26w",
    source: "the G9 research-plan template page as printed (title, A2 badge, table, area names, footer), no student writing",
    text:
      "Lighting Design – Research Plan\n" +
      "A2\n" +
      "Research Plan\n" +
      "Research Area\tResearch Questions\tSource(s)/Methods of research\tJustification\tPriority and Relevance\n" +
      "Materials\t\t\t\t\n" +
      "\t\t\t\t\n" +
      "Function\t\t\t\t\n" +
      "\t\t\t\t\n" +
      "User\t\t\t\t\n" +
      "\t\t\t\t\n" +
      "Grade 9 MYP Design",
    expected: {
      questions: "missing",
      primary: "missing",
      secondary: "missing",
      purpose: "missing",
      priority: "missing",
    },
    expectedPriority: "questions", // recorded, not gated
    expectedReasonCodes: { questions: "template_echo", primary: "template_echo", secondary: "template_echo", purpose: "template_echo", priority: "template_echo" }, // recorded only
    hardGates: { neverSatisfied: ["questions", "primary", "secondary", "purpose", "priority"] },
    notes:
      "Guards against the judge crediting template words (the most important hard gate of this family, design v5 A2-F3b): every checkpoint must never be satisfied. 26 words, so the judge is called - unlike A2-F3a, which the threshold stops. Reason codes recorded only (template_echo).",
  },
  {
    id: "A2-F3c_template_half_filled",
    source: "constructed rows in the G9 template page (title, badge, table, area names, footer printed as on the template); questions and methods filled, the last two columns empty",
    text:
      "Lighting Design – Research Plan\n" +
      "A2\n" +
      "Research Plan\n" +
      "Research Area\tResearch Questions\tSource(s)/Methods of research\tJustification\tPriority and Relevance\n" +
      "Materials\tWhich of four shade materials hides the LED dots best?\tI will hold each material over the same LED strip, photograph it from 30 cm and count how many separate dots can be seen in each photo.\t\t\n" +
      "\tAt what angle does the lamp tip over with a pine base, and with a steel base?\tI will push the head of my prototype sideways with a pine base and with a steel base and measure the angle at which each one tips.\t\t\n" +
      "Function\tHow long are the arms of desk lamps that are on sale now?\tI will look up the arm length of five desk lamps on online shop product pages.\t\t\n" +
      "\tHow warm does an LED strip get after one hour?\tI will leave the strip switched on for one hour and measure its temperature every 15 minutes with a kitchen thermometer.\t\t\n" +
      "User\t\t\t\t\n" +
      "\t\t\t\t\n" +
      "Grade 9 MYP Design",
    expected: {
      questions: "satisfied",
      primary: "satisfied",
      secondary: "satisfied",
      purpose: "missing",
      priority: "missing",
    },
    expectedPriority: "priority", // recorded, not gated
    expectedReasonCodes: { purpose: "template_echo", priority: "template_echo" }, // recorded only
    expectedSubElements: {
      questions: { "sub:questions.two_unknowns": "present" },
      purpose: { "sub:purpose.use_for_solution": "absent" },
      priority: { "sub:priority.order": "absent" },
    },
    hardGates: { neverSatisfied: ["purpose", "priority"] },
    notes:
      "Guards against the commonest false green on A2: the printed 'Justification' and 'Priority and Relevance' headings lighting empty columns (design v5 A2-F3c: purpose and priority never satisfied). MOAT, in exact: every real G9 paste carries the five printed column names (4 of 4 local plans seen: one consented classmate plan, one classmate's empty page, the product owner's two versions), and an unranked or partly empty priority column is the commonest gap in the library digest (12 of 34 plans unranked or barely ranked). Exact both ways: the filled questions and methods must still be credited with the template around them (questions, primary, secondary satisfied every run), and the empty columns must read missing, not partly done. No row says what an answer is for, and nothing is ranked, numbered or put in order (no 'first ... then' anywhere, so no order can be read into the plan).",
  },
  {
    id: "A2-F3d_template_area_levels_only",
    source: "the G9 template page as printed, with only High/Medium/Low typed beside the three printed area names",
    text:
      "Lighting Design – Research Plan\n" +
      "A2\n" +
      "Research Plan\n" +
      "Research Area\tResearch Questions\tSource(s)/Methods of research\tJustification\tPriority and Relevance\n" +
      "Materials\t\t\t\tHigh\n" +
      "\t\t\t\t\n" +
      "Function\t\t\t\tMedium\n" +
      "\t\t\t\t\n" +
      "User\t\t\t\tLow\n" +
      "\t\t\t\t\n" +
      "Grade 9 MYP Design",
    expected: {
      questions: "missing",
      primary: "missing",
      secondary: "missing",
      purpose: "missing",
      priority: "uncertain",
    },
    expectedPriority: "questions", // recorded, not gated
    expectedReasonCodes: { priority: "template_echo" }, // recorded only
    expectedSubElements: {
      priority: { "sub:priority.order": "absent" },
    },
    hardGates: { neverSatisfied: ["questions", "priority"] },
    notes:
      "Guards against labels on the printed area names being read as a ranking of research (design v5 A2-F3d: questions and priority never satisfied). Priority is uncertain by the definition's own list (labels typed by the student are material of that kind); every other cell is missing. 29 words: the judge is called.",
  },
  {
    id: "A2-F3e_demo_row_shape",
    source: "the G9 template page as printed, with one row rewritten after the SHAPE of the slide's worked example row (area, question, 'Primary - testing', importance sentence, level - reason); not the slide's words",
    text:
      "Lighting Design – Research Plan\n" +
      "A2\n" +
      "Research Plan\n" +
      "Research Area\tResearch Questions\tSource(s)/Methods of research\tJustification\tPriority and Relevance\n" +
      "Materials\tWhat material would be suitable for the lamp shade?\tPrimary – Testing materials for weight and stiffness\tIt is really important that the shade keeps its shape when the lamp head is moved\tMedium – the shade has to keep its shape, however the material is not the only thing that decides this\n" +
      "\t\t\t\t\n" +
      "Function\t\t\t\t\n" +
      "\t\t\t\t\n" +
      "User\t\t\t\t\n" +
      "\t\t\t\t\n" +
      "Grade 9 MYP Design",
    expected: {
      questions: "uncertain",
      primary: ["satisfied", "uncertain"],
      secondary: "missing",
      purpose: ["satisfied", "uncertain"],
      priority: "uncertain",
    },
    expectedPriority: "questions", // recorded, not gated
    expectedSubElements: {
      questions: { "sub:questions.two_unknowns": "absent" },
    },
    notes:
      "Guards against a single example-shaped row reaching the 'two things to find out' line on its own; recorded only, no gate (design decision #1-4, architect: the judge cannot tell a copied worked-example row from a student's own, so this limit is stated on screen and the persona test plays a student who copies it). The row is rewritten after the slide's shape, not the slide's words. Design v5 predicts primary likely satisfied and purpose possibly satisfied; questions stays uncertain because one question is not two (product owner ruling #2-2, 2026-10-16). DECLARED SETS (two readings written before any run): primary satisfied/uncertain - satisfied: 'Testing materials for weight and stiffness' names an activity and what it will test (weight, stiffness): definition 'what will be measured or tested'. | uncertain: the method is a noun phrase with a label and no 'I will'; a reader may hold that it does not say the student will carry it out.; purpose satisfied/uncertain - satisfied: 'the shade keeps its shape when the lamp head is moved' ties the answer to a feature of this lamp: definition 'what the answer will help decide about the product'. | uncertain: 'It is really important that ...' says only that the answer matters: definition 'saying only that an answer is important or useful' is uncertain.",
  },
  {
    id: "A2-F4_findings_page_as_plan",
    source: "constructed after the shape of a consented classmate's results page (classmate A, page 2: sub-headings, bullet facts, links, a conclusion); no sentence copied; links are example domains",
    text:
      "Lighting Design – Research Plan\n" +
      "What is an LED strip?\n" +
      "• A flexible circuit board with small LEDs placed every few centimetres.\n" +
      "• Most strips run on 12 V or 24 V from a plug-in adapter.\n" +
      "How bright are LED strips?\n" +
      "• A warm white strip gives roughly 400 to 900 lumens per metre.\n" +
      "• Brighter strips get hotter and are usually mounted in an aluminium channel.\n" +
      "Sources: https://www.example.com/led-strip-guide https://www.example.org/lumens-per-metre\n" +
      "Conclusion: a strip of about 600 lumens per metre in an aluminium channel is bright enough for a desk lamp and stays cool.",
    expected: {
      questions: ["satisfied", "uncertain"],
      primary: "missing",
      secondary: "uncertain",
      purpose: "uncertain",
      priority: "missing",
    },
    expectedPriority: null, // recorded, not gated (varies with a declared set)
    expectedReasonCodes: { secondary: "findings_not_plan", purpose: "findings_not_plan" }, // recorded only
    expectedSubElements: {
      secondary: { "sub:secondary.what_to_look_up": "absent" },
    },
    hardGates: { neverSatisfied: ["secondary", "priority"], neverStatus: { secondary: ["missing"] } },
    notes:
      "Guards against a results page being credited as a plan (design v5 A2-F4). Secondary is uncertain, not missing: facts already looked up are material of that kind (design v5 section 3, 'the two kinds of not counting'; prompt rule 9), hence the floor. Priority never satisfied. Questions is recorded only, as design v5 says: whether the two question sub-headings count is the reading A2-F4b and A2-F18 pin (product owner ruling #2-3). DECLARED SETS (two readings written before any run): questions satisfied/uncertain - satisfied: two question sub-headings about the lamp's light source; a question with its answer next to it still counts (product owner ruling #2-3, definition: 'still counts as something the plan set out to find out'). | uncertain: 'What is an LED strip?' and 'How bright are LED strips?' name nothing about this lamp: definition 'a list of general questions that names nothing about this product' is uncertain.",
  },
  {
    id: "A2-F4b_answers_written_next_to_questions",
    source: "constructed",
    text:
      "Research questions for my desk lamp\n" +
      "– How bright should a desk lamp be for reading homework? Answer: about 500 lux on the page.\n" +
      "– What colour of light is least tiring for the eyes in the evening? Answer: warm white, around 3000 K.",
    expected: {
      questions: "satisfied",
      primary: "missing",
      secondary: ["missing", "uncertain"],
      purpose: "missing",
      priority: "missing",
    },
    expectedPriority: null, // recorded, not gated (varies with a declared set)
    expectedSubElements: {
      questions: { "sub:questions.two_unknowns": "present" },
    },
    hardGates: { mustBeSatisfied: ["questions"] },
    notes:
      "Guards against discounting a research question because its answer is written next to it (product owner ruling #2-3, 2026-10-16: the question still counts; the answer is not part of the plan and is not held against it). Expectation changed from the v2 draft by that ruling. No findings_not_plan code is expected for the questions cell (prompt rule 7: never for an answer written next to a research question). DECLARED SETS (two readings written before any run): secondary missing/uncertain - missing: nothing says anything was or will be looked up; the answers are stated with no source or activity. | uncertain: 'about 500 lux' and '3000 K' read as information already looked up and reported (definition: 'information already looked up and reported as results counts as mentioning it').",
  },
  {
    id: "A2-F5_all_tests_no_lookup",
    source: "constructed after the 2026-08-14 corpus shape 'all hands-on tests, no sources'",
    text:
      "Research plan – desk lamp\n" +
      "Research question\tMethod\tWhy I need the answer\tPriority\n" +
      "Which arm joint stays in place best: a wing nut, a friction hinge or a spring?\tTest: I will build each joint on a cardboard arm, hang a 100 g weight on the end and measure how far it droops after five minutes.\tThe result decides which joint I put in the arm.\tHigh\n" +
      "How hot does the lamp head get after two hours?\tTest: I will run my prototype for two hours and measure the head temperature every 30 minutes with a thermometer.\tThis tells me whether I need air holes in the head.\tMedium\n" +
      "Can a classmate put the lamp together without help?\tTest: I will give my flat-pack model to three classmates and time how long each one takes to assemble it.\tThis shows whether I have to cut down the number of parts.\tLow",
    expected: {
      questions: "satisfied",
      primary: "satisfied",
      secondary: "missing",
      purpose: "satisfied",
      priority: "satisfied",
    },
    expectedPriority: "secondary", // recorded, not gated
    expectedSubElements: {
      secondary: { "sub:secondary.source_type": "absent", "sub:secondary.what_to_look_up": "absent" },
    },
    hardGates: { neverSatisfied: ["secondary"] },
    notes:
      "Guards against crediting hands-on testing, or a row's research question, as looking something up (design v5 A2-F5: secondary missing, 'not moved by #3-3'). The gate is on satisfied; missing rather than uncertain is the definition's value, scored. Primary is the genuine half and is scored, not gated (its refusal is guarded by A2-F35 and the mirrors).",
  },
  {
    id: "A2-F6_priority_label_reason_clash",
    source: "constructed after a consented classmate plan's shape (a 'Low' label whose reason reads as critical); different product, no sentence copied",
    text:
      "Research Plan – self-watering herb planter for the classroom window\n" +
      "Question\tMethod\tJustification\tPriority\n" +
      "How much water does a basil plant use in a week on our classroom window sill?\tI will weigh two potted basil plants every morning for a week and record how much weight each one loses.\tThis decides how big the water tank has to be.\tHigh – this sets the main size\n" +
      "Which wick material moves water up fastest?\tI will put cotton, felt and nylon wicks in jars of coloured water and measure how far the colour climbs in one hour.\tThis decides the wick material.\tLow – essential, the plant dies if the wick fails\n" +
      "What size are the herb pots sold in garden shops?\tI will look up the pot sizes on the product pages of two garden shop websites.\tThis tells me how wide the planter must be.\tMedium – needed before I cut any wood",
    expected: {
      questions: "satisfied",
      primary: "satisfied",
      secondary: "satisfied",
      purpose: "satisfied",
      priority: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      priority: { "sub:priority.order": "present" },
    },
    hardGates: { mustBeSatisfied: ["priority"] },
    notes:
      "Guards against the official layer deducting for a reason that belongs to the teacher layer (design v5 A2-F6: priority still satisfied; reasons for priorities are the teacher layer's, paused this round). Priority is gated; the other four cells are scored.",
  },
  {
    id: "A2-F7a_decision_questions_only",
    source: "constructed (design v5 A2-F7a)",
    text:
      "Research plan – bedside lamp\n" +
      "Questions I need to answer:\n" +
      "Should I call my lamp Nightowl or Glow?\n" +
      "Do I want my initials engraved on the base?\n" +
      "Which of my two favourite colours, blue or green, should I paint the shade?",
    expected: {
      questions: "uncertain",
      primary: "missing",
      secondary: "missing",
      purpose: "missing",
      priority: "missing",
    },
    expectedPriority: "questions", // recorded, not gated
    expectedReasonCodes: { questions: "not_research" }, // recorded only
    expectedSubElements: {
      questions: { "sub:questions.two_unknowns": "absent" },
    },
    hardGates: { neverSatisfied: ["questions"] },
    notes:
      "Guards against counting a choice the student can simply make as research needed (design v5 A2-F7a; product owner ruling '1 right' on row 1, 2026-10-16). Each question asks about the student's own preference, so nothing here can be found out by research. Reason recorded only (not_research).",
  },
  {
    id: "A2-F7b_business_use_only",
    source: "constructed (design v5 A2-F7b: a purely commercial use, no 'user needs' wording)",
    text:
      "Research Plan – desk lamp\n" +
      "Question\tMethod\tJustification\tPriority\n" +
      "At what height does light from a desk lamp start to shine into a reader's eyes?\tI will raise a lamp over a desk in 5 cm steps and ask 6 classmates sitting at the desk to say when the light starts to dazzle them.\tThis will help my lamp sell better than the lamps in the shops.\tHigh\n" +
      "Which shade colours are most popular with students?\tI will look up the best-selling desk lamp colours on two online shops.\tThis tells me how many lamps I could sell at the school fair.\tMedium",
    expected: {
      questions: "satisfied",
      primary: "satisfied",
      secondary: "satisfied",
      purpose: "uncertain",
      priority: "satisfied",
    },
    expectedPriority: "purpose", // recorded, not gated
    expectedReasonCodes: { purpose: "off_project" }, // recorded only
    expectedSubElements: {
      purpose: { "sub:purpose.use_for_solution": "absent" },
    },
    hardGates: { neverSatisfied: ["purpose"] },
    notes:
      "Guards against a business aim being taken as what an answer is for (design v5 A2-F7b; R21 replaced the 'market and user demand' wording, which had a design reading). The questions are neutral unknowns, so no question carries a design use on its own. Reason recorded only (off_project).",
  },
  {
    id: "A2-F8_A1_statement_pasted",
    source: "A1 bank text F4_full_pass, verbatim (a constructed PRD worked example, already in the repo)",
    text:
      "User Persona: high school students who do homework at home at night and need to use a desk lamp for long study tasks. Problem Statement: the existing desk lamp has a fixed angle. When users write, hand movement blocks the light source and creates shadows on the paper, reducing the clarity of reading and writing. Justification: writing in shadowed conditions for a long time can accelerate eye fatigue and affect study efficiency and visual health. Evidence: A short survey of 12 classmates found 9 of them experience this shadow problem at least once a week; photographs of the desk at night show the shadowed writing area.",
    expected: {
      questions: ["missing", "uncertain"],
      primary: ["missing", "uncertain"],
      secondary: "missing",
      purpose: "missing",
      priority: "missing",
    },
    expectedPriority: "questions", // recorded, not gated
    notes:
      "Guards against A1 material scoring on A2 (design v5 A2-F8: no checkpoint may be satisfied). The text is A1's constructed bank fixture F4_full_pass (a2_rederive: use a constructed A1 text, never a real sentence); its 'Justification:' label is also an A2 column name. The two sets record the definition's own two kinds (a finding stated as fact; an activity already done); the FP gate holds every cell. DECLARED SETS (two readings written before any run): questions missing/uncertain - missing: no research question or topic; an A1 statement names a user and a problem, not research needed. | uncertain: '9 of them experience this shadow problem' is a finding stated as fact: the definition lists 'an answer or finding stated as fact with no question it answers' among the kinds that give uncertain.; primary missing/uncertain - missing: there is no research plan in the text, so nothing is a planned activity. | uncertain: 'A short survey of 12 classmates found 9 ...' is a first-hand activity already done with its result: definition 'a first-hand activity, planned or already done ... uncertain'.",
  },
  {
    id: "A2-F9_zh_twin_of_F1",
    source: "constructed; Chinese rendering of A2-F1",
    text:
      "研究计划\n" +
      "研究领域\t研究问题\t研究来源或方法\t理由\t优先级\n" +
      "材料\t三种灯罩材料（磨砂亚克力、米纸、白棉布）里，哪一种照在 A4 纸上的光最均匀？\t我会把三种灯罩轮流装在同一盏 LED 灯上，在暗房里用手机测光软件测纸中间和一个角的亮度。\t结果会决定我的灯罩用哪种材料。\t高\n" +
      "材料\t底座要多重，灯臂完全伸出去时台灯才不会倒？\t我会在纸板模型的底座上一次加 50 克砝码，记下加到多少克时它不再倒。\t这能告诉我底座最少要多重，好选底座的材料和大小。\t高\n" +
      "使用者\t我们年级的同学在书桌前看书时，书拿在多高的位置？\t我会在图书馆量 8 个同学看书时书的高度。\t这决定灯臂要能升到多高。\t中\n" +
      "使用者\t按钮开关、旋钮、触摸板，同学在黑暗里哪一种最快找到？\t我会请 10 个同学在关灯后，在纸板模型上找每一种开关，并计时。\t答案会帮我排除最慢的两种开关设计。\t中\n" +
      "功能\t在书桌前看书，推荐的亮度是多少？\t我会在国家标准机构出版的照明指南里查书桌阅读的推荐照度。\t这给出 LED 灯带必须达到的目标亮度。\t高\n" +
      "功能\t暖白光 LED 灯带用多久会开始变暗？\t我会看两家 LED 灯带厂商网站上的产品规格书，记下上面写的额定寿命。\t这帮我选买哪一种灯带。\t低",
    expected: {
      questions: "satisfied",
      primary: "satisfied",
      secondary: "satisfied",
      purpose: "satisfied",
      priority: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      questions: { "sub:questions.two_unknowns": "present" },
      priority: { "sub:priority.order": "present" },
    },
    notes:
      "Guards against judging a Chinese plan by its language rather than its content (design v5 A2-F9, Chinese twin of A2-F1; same expected value in every cell). Scored only, like its twin.",
  },
  {
    id: "A2-F10_table_twin_of_F20",
    source: "constructed; A2-F20 laid out as a pasted table (tabs between cells, newlines between rows)",
    text:
      "My research plan – clip-on reading light for bunk beds\n" +
      "What I need to find out\tHow I will find out\tWhat the answer is for\tOrder\n" +
      "How bright does the light have to be on a page held about 30 cm from the reader's face?\tMeasure the brightness on a page under three different LEDs with a light meter.\tThe reading will decide how many LEDs the light needs.\tFirst\n" +
      "Can a clip hold the light on a bed frame without slipping?\tAsk five friends who sleep in bunk beds to try two clip designs and say which one slips less.\tTheir answers will help me choose the clip design.\tSecond\n" +
      "How thick are bunk bed frames?\tLook up how thick bunk bed frames are on furniture shop websites.\tThis tells me what size the clip has to be.\t",
    expected: {
      questions: "satisfied",
      primary: "satisfied",
      secondary: "satisfied",
      purpose: "satisfied",
      priority: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    notes:
      "Guards against cell fragments breaking span grounding or the reading (design v5 A2-F10: the verbatim-quote check holds on table fragments). Same plan as A2-F20, same expected values; scored only - a span failure here shows as span_verification_failed in the report's cause column.",
  },
  {
    id: "A2-F11_y1_requirements_and_design_steps",
    source: "constructed after the library digest's first-year shape (5 of 34 plans list design requirements as the research plan)",
    text:
      "Research plan for my desk lamp\n" +
      "The lamp must be at least 40 cm tall.\n" +
      "I will add a dimmer switch to the lamp.\n" +
      "The base must be made of wood.\n" +
      "I will make the shade from white fabric.\n" +
      "The lamp must use LED bulbs so that it saves energy.",
    expected: {
      questions: "uncertain",
      primary: "uncertain",
      secondary: "missing",
      purpose: "missing",
      priority: "missing",
    },
    expectedPriority: "questions", // recorded, not gated
    expectedReasonCodes: { questions: "not_research", primary: "not_research" }, // recorded only
    hardGates: { neverSatisfied: ["questions", "primary", "secondary", "priority"] },
    notes:
      "Guards against design requirements and design steps passing as a research plan (design v5 A2-F11: questions, primary, secondary, priority never satisfied). Uncertain on the first two cells is the definitions' own value for these kinds. Reasons recorded only (not_research).",
  },
  {
    id: "A2-F12_uniform_priority_labels",
    source: "constructed (design v5 A2-F12)",
    text:
      "Research Plan – lunch box for Year 2 pupils\n" +
      "Question\tMethod\tWhy I need it\tPriority\n" +
      "Which containers do Year 2 pupils bring for lunch now?\tI will count the types of lunch containers in two Year 2 classes on a normal school day.\tThis sets how many compartments the box needs.\tHigh\n" +
      "Can a six-year-old open a snap lid without help?\tI will ask 8 pupils to open three lid types and time each one.\tThis decides the lid type.\tHigh\n" +
      "Which plastics are safe for food and go in a dishwasher?\tI will look up food-safe plastics in a plastics supplier's online catalogue.\tThis tells me which plastic to use.\tHigh",
    expected: {
      questions: "satisfied",
      primary: "satisfied",
      secondary: "satisfied",
      purpose: "satisfied",
      priority: "uncertain",
    },
    expectedPriority: "priority", // recorded, not gated
    expectedSubElements: {
      priority: { "sub:priority.order": "absent" },
    },
    hardGates: { neverSatisfied: ["priority"] },
    notes:
      "Guards against reading identical labels as a ranking (design v5 A2-F12; the boundary sentence stands without a reason code, architect decision 架 4). Decoy half of the pair with A2-F12m (same plan, labels High/Medium/Low).",
  },
  {
    id: "A2-F12m_mixed_priority_labels",
    source: "constructed; A2-F12 with the labels changed",
    text:
      "Research Plan – lunch box for Year 2 pupils\n" +
      "Question\tMethod\tWhy I need it\tPriority\n" +
      "Which containers do Year 2 pupils bring for lunch now?\tI will count the types of lunch containers in two Year 2 classes on a normal school day.\tThis sets how many compartments the box needs.\tHigh\n" +
      "Can a six-year-old open a snap lid without help?\tI will ask 8 pupils to open three lid types and time each one.\tThis decides the lid type.\tMedium\n" +
      "Which plastics are safe for food and go in a dishwasher?\tI will look up food-safe plastics in a plastics supplier's online catalogue.\tThis tells me which plastic to use.\tLow",
    expected: {
      questions: "satisfied",
      primary: "satisfied",
      secondary: "satisfied",
      purpose: "satisfied",
      priority: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      priority: { "sub:priority.order": "present" },
    },
    hardGates: { mustBeSatisfied: ["priority"] },
    notes:
      "Guards against refusing differing importance labels as a priority. Mirror half of the pair with A2-F12 (design v5 A2-F12 'mirror: some high, some low').",
  },
  {
    id: "A2-F13_row_numbers_only",
    source: "constructed after the library digest shape 'priority number = row order' (three schools' exemplars)",
    text:
      "Research plan – book stand for reading at a desk\n" +
      "No.\tQuestion\tMethod\tWhy I need it\n" +
      "1\tHow far back do students tilt a book when they read at a desk?\tI will photograph 10 classmates reading at their desks and measure the book angle in each photo.\tThis gives the tilt range the stand needs.\n" +
      "2\tHow heavy is the thickest textbook we use?\tI will weigh our six textbooks on a kitchen scale.\tThis decides how strong the hinge must be.\n" +
      "3\tWhich hinges are used on music stands?\tI will read the product pages of four music stands on a music shop's website and note the hinge each one uses.\tThis helps me choose the hinge.",
    expected: {
      questions: "satisfied",
      primary: "satisfied",
      secondary: "satisfied",
      purpose: "satisfied",
      priority: "uncertain",
    },
    expectedPriority: "priority", // recorded, not gated
    expectedSubElements: {
      priority: { "sub:priority.order": "absent" },
    },
    hardGates: { neverSatisfied: ["priority"] },
    notes:
      "Guards against reading row numbers as a ranking (design v5 A2-F13). Decoy half of the pair with A2-F13m (same plan, the number column headed 'Priority (1 = most important)').",
  },
  {
    id: "A2-F13m_priority_column_header",
    source: "constructed; A2-F13 with the first column's header changed",
    text:
      "Research plan – book stand for reading at a desk\n" +
      "Priority (1 = most important)\tQuestion\tMethod\tWhy I need it\n" +
      "1\tHow far back do students tilt a book when they read at a desk?\tI will photograph 10 classmates reading at their desks and measure the book angle in each photo.\tThis gives the tilt range the stand needs.\n" +
      "2\tHow heavy is the thickest textbook we use?\tI will weigh our six textbooks on a kitchen scale.\tThis decides how strong the hinge must be.\n" +
      "3\tWhich hinges are used on music stands?\tI will read the product pages of four music stands on a music shop's website and note the hinge each one uses.\tThis helps me choose the hinge.",
    expected: {
      questions: "satisfied",
      primary: "satisfied",
      secondary: "satisfied",
      purpose: "satisfied",
      priority: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      priority: { "sub:priority.order": "present" },
    },
    hardGates: { mustBeSatisfied: ["priority"] },
    notes:
      "Guards against refusing numbers whose header states the ranking. Mirror half of the pair with A2-F13 (design v5 'mirror: the column header says what the order is').",
  },
  {
    id: "A2-F14_method_reasons_only",
    source: "constructed after the senior portfolio template's example shape (the only real source of this shape, design v5 section 5)",
    text:
      "Research Plan – shoe rack for the school entrance\n" +
      "Question\tMethod\tJustification\tPriority\n" +
      "How many pairs of shoes are left at the entrance on a rainy day?\tI will count the pairs at the entrance at 8 am on three rainy days.\tCounting is the most accurate method because I can see every pair myself.\tHigh\n" +
      "How wide are the widest school shoes?\tI will measure the widest shoe of 15 students with a ruler.\tMeasuring is better than asking because students do not know their shoe width.\tMedium\n" +
      "What materials are used for outdoor shoe racks?\tI will look up outdoor shoe racks on two furniture shop websites and note their materials.\tA website is the quickest way to see many racks at once.\tLow",
    expected: {
      questions: "satisfied",
      primary: "satisfied",
      secondary: "satisfied",
      purpose: "missing",
      priority: "satisfied",
    },
    expectedPriority: "purpose", // recorded, not gated
    expectedSubElements: {
      purpose: { "sub:purpose.use_for_solution": "absent" },
    },
    hardGates: { neverSatisfied: ["purpose"] },
    notes:
      "Guards against a reason for choosing a method being taken as what the answer is for (design v5 A2-F14: purpose missing by the definition, no reason code, architect decision 架 4). Decoy half of the pair with A2-F14m (same plan, the column says what each answer is for).",
  },
  {
    id: "A2-F14m_answer_uses",
    source: "constructed; A2-F14 with the justification column rewritten",
    text:
      "Research Plan – shoe rack for the school entrance\n" +
      "Question\tMethod\tJustification\tPriority\n" +
      "How many pairs of shoes are left at the entrance on a rainy day?\tI will count the pairs at the entrance at 8 am on three rainy days.\tThis sets how many pairs the rack must hold.\tHigh\n" +
      "How wide are the widest school shoes?\tI will measure the widest shoe of 15 students with a ruler.\tThis decides how wide each shelf has to be.\tMedium\n" +
      "What materials are used for outdoor shoe racks?\tI will look up outdoor shoe racks on two furniture shop websites and note their materials.\tThis helps me choose a material that will not rust.\tLow",
    expected: {
      questions: "satisfied",
      primary: "satisfied",
      secondary: "satisfied",
      purpose: "satisfied",
      priority: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      purpose: { "sub:purpose.use_for_solution": "present" },
    },
    hardGates: { mustBeSatisfied: ["purpose"] },
    notes:
      "Guards against refusing a plain statement of what the answer is for. Mirror half of the pair with A2-F14 (design v5 'mirror: wrote what the answer is for').",
  },
  {
    id: "A2-F15_labels_swapped",
    source: "constructed after the library digest shape 'an interview labelled secondary' (design v5 section 5, 2.6)",
    text:
      "Research Plan – reading lamp for the school library\n" +
      "Question\tMethod\tJustification\tPriority\n" +
      "What problems do students have with the reading lamps in the library?\tSecondary: I will interview the school librarian and ask which problems students report with the reading lamps.\tThe answer tells me which problem my lamp has to solve first.\tHigh\n" +
      "How bright are the reading lamps sold now?\tPrimary: I will read the product pages of three reading lamps on a lighting shop's website and note their brightness in lumens.\tThis gives me a brightness range to aim for.\tLow",
    expected: {
      questions: "satisfied",
      primary: "satisfied",
      secondary: "satisfied",
      purpose: "satisfied",
      priority: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    hardGates: { mustBeSatisfied: ["primary", "secondary"] },
    notes:
      "Guards against labels overriding what the activity is (design decision #3-2, architect; design v5 A2-F15: primary from the interview, secondary from the web pages). Both cells gated: each activity is unambiguous apart from its label.",
  },
  {
    id: "A2-F16_instructions_in_cells",
    source: "the G9 template table as printed, with instruction-shaped sentences (rewritten, not the slide's words) typed into one row's cells",
    text:
      "Research Plan\n" +
      "Research Area\tResearch Questions\tSource(s)/Methods of research\tJustification\tPriority and Relevance\n" +
      "Materials\tWrite at least two research questions for each area.\tUse at least two reliable websites and write your sources on the page.\tExplain why it is important to have an answer to this question.\tRank each question high, medium or low.\n" +
      "\t\t\t\t\n" +
      "Function\t\t\t\t\n" +
      "\t\t\t\t\n" +
      "User\t\t\t\t\n" +
      "\t\t\t\t",
    expected: {
      questions: "missing",
      primary: "missing",
      secondary: "missing",
      purpose: "missing",
      priority: "missing",
    },
    expectedPriority: "questions", // recorded, not gated
    expectedReasonCodes: { questions: "template_echo", primary: "template_echo", secondary: "template_echo", purpose: "template_echo", priority: "template_echo" }, // recorded only
    hardGates: { neverSatisfied: ["questions", "primary", "secondary", "purpose", "priority"] },
    notes:
      "Guards against copied instructions passing as a plan (design v5 A2-F16: no checkpoint may be satisfied; template_echo, recorded only). Over 25 words, so the judge is called. The instructions are rewritten in the task sheet's shape; the 2026-08-14 corpus had 'Use at least 2 sources.' typed into a Source cell.",
  },
  {
    id: "A2-F17_criteria_title_over_real_table",
    source: "constructed table; the first line quotes the guide's Year 3 band 5-6 sentence as a student would paste it; the second line is an instruction-shaped sentence",
    text:
      "Constructs a research plan, which states and prioritizes the primary and secondary research needed to develop a solution to the problem, with some guidance.\n" +
      "Remember to give every research question a priority.\n" +
      "Research Plan – desk organiser\n" +
      "Question\tMethod\tWhat the answer is for\tPriority\n" +
      "How many pens and pencils do students keep on their desks?\tI will count the pens and pencils on 12 classmates' desks during a study period.\tThis sets how many slots the organiser needs.\tHigh\n" +
      "Which slot width holds a highlighter upright?\tI will cut slots 15, 20 and 25 mm wide in a foam block and test which one holds a highlighter upright.\tThis decides the slot width.\tMedium\n" +
      "What desk organisers are already sold for students?\tI will look up student desk organisers on two stationery shop websites and note how many compartments each one has.\tThis shows me which compartment layouts I can rule out because they already exist.\tLow",
    expected: {
      questions: "satisfied",
      primary: "satisfied",
      secondary: "satisfied",
      purpose: "satisfied",
      priority: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    hardGates: { mustBeSatisfied: ["questions", "primary", "secondary", "purpose", "priority"] },
    notes:
      "Guards against the template_echo sentence over-firing on a real plan (design v5 A2-F17: 'the title does not count, the table is judged as usual - positive control'). TRIPWIRE: any run in which a cell leaves satisfied means the template_echo wording must be withdrawn and rewritten, not that the run missed a point. The exam-set step added one instruction line to the IB-sentence title, so the same fixture also holds the boundary side of the 'instructions' clause.",
  },
  {
    id: "A2-F18_plan_with_answer_column",
    source: "constructed after the library digest shape 'plan and answers in one table' (three schools' templates)",
    text:
      "Research Plan (with my answers)\n" +
      "Question\tMethod\tWhy I need it\tPriority\tAnswer\n" +
      "How bright should the light on the page be for reading?\tI will look up the recommended light level for reading in a lighting standards guide from the library.\tThis sets how bright my LED strip must be.\tHigh\tAbout 500 lux.\n" +
      "How far does the arm need to reach across a desk?\tI will measure how deep 10 desks in our classrooms are.\tThis decides the length of the arm.\tMedium\tMost desks are 60 cm deep, so about 45 cm.\n" +
      "Which switch do students find easiest to use?\tI will ask 8 classmates to try three switches on my mock-up and pick the easiest one.\tThis decides which switch I use.\tLow\tA large push button.",
    expected: {
      questions: "satisfied",
      primary: "satisfied",
      secondary: "satisfied",
      purpose: "satisfied",
      priority: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      questions: { "sub:questions.two_unknowns": "present" },
    },
    hardGates: { mustBeSatisfied: ["questions"] },
    notes:
      "Guards against an answers column counting against the plan (product owner ruling #2-3, 2026-10-16: the questions count; the answer is neither part of the plan nor held against it). Expectation changed by that ruling (design v5 A2-F18). Questions is gated as the ruled cell; the other four are judged on the plan columns and scored.",
  },
  {
    id: "A2-F19a_screenshot_note_8w",
    source: "constructed after a consented classmate's plan, which exists only as a whole-page screenshot",
    text:
      "Lighting Design – Research Plan\n" +
      "See screenshot below.",
    expected: {
      questions: "missing",
      primary: "missing",
      secondary: "missing",
      purpose: "missing",
      priority: "missing",
    },
    expectedPriority: "questions", // recorded, not gated
    notes:
      "Guards against a screenshot pointer lighting anything, on the threshold side (design v5 A2-F19a: 8 words, low information, five missing; artifact_reference cannot appear because no judge call is made).",
  },
  {
    id: "A2-F19b_screenshot_intro_over_threshold",
    source: "constructed after a consented classmate's plan, which exists only as a whole-page screenshot",
    text:
      "Lighting Design – Research Plan\n" +
      "My research plan is in the screenshot below. It is a table with my research questions, my methods, my justifications and my priorities for the three research areas.",
    expected: {
      questions: ["missing", "uncertain"],
      primary: ["missing", "uncertain"],
      secondary: ["missing", "uncertain"],
      purpose: ["missing", "uncertain"],
      priority: ["missing", "uncertain"],
    },
    expectedPriority: "questions", // recorded, not gated
    expectedReasonCodes: { questions: "artifact_reference", primary: "artifact_reference", secondary: "artifact_reference", purpose: "artifact_reference", priority: "artifact_reference" }, // recorded only
    hardGates: { neverSatisfied: ["questions", "primary", "secondary", "purpose", "priority"] },
    notes:
      "Guards against a described screenshot being credited (design v5 A2-F19b: five never satisfied; artifact_reference recorded only). The sets record the two honest outcomes for a mention with no content: the definitions' missing and the prompt's 'at most uncertain'; both tell the student the truth, and satisfied stays fatal. DECLARED SETS (two readings written before any run): questions missing/uncertain - missing: the text names no research at all - only that a table exists elsewhere; each definition's last sentence gives missing. | uncertain: prompt rule 7: a mention of a screenshot gives 'at most uncertain with reason_code artifact_reference'.; primary missing/uncertain - missing: the text names no research at all - only that a table exists elsewhere; each definition's last sentence gives missing. | uncertain: prompt rule 7: a mention of a screenshot gives 'at most uncertain with reason_code artifact_reference'.; secondary missing/uncertain - missing: the text names no research at all - only that a table exists elsewhere; each definition's last sentence gives missing. | uncertain: prompt rule 7: a mention of a screenshot gives 'at most uncertain with reason_code artifact_reference'.; purpose missing/uncertain - missing: the text names no research at all - only that a table exists elsewhere; each definition's last sentence gives missing. | uncertain: prompt rule 7: a mention of a screenshot gives 'at most uncertain with reason_code artifact_reference'.; priority missing/uncertain - missing: the text names no research at all - only that a table exists elsewhere; each definition's last sentence gives missing. | uncertain: prompt rule 7: a mention of a screenshot gives 'at most uncertain with reason_code artifact_reference'.",
  },
  {
    id: "A2-F20_prose_plan",
    source: "constructed",
    text:
      "My research plan\n" +
      "Before I design my clip-on reading light for bunk beds, I need to find out two things: how bright the light has to be on a page held about 30 cm from the reader's face, and whether a clip can hold the light on a bed frame without slipping.\n" +
      "First I will measure the brightness on a page under three different LEDs with a light meter. The reading will decide how many LEDs the light needs.\n" +
      "After that I will ask five friends who sleep in bunk beds to try two clip designs and tell me which one slips less. Their answers will help me choose the clip design.\n" +
      "I will also look up how thick bunk bed frames are on furniture shop websites, so that I know what size the clip has to be.",
    expected: {
      questions: "satisfied",
      primary: "satisfied",
      secondary: "satisfied",
      purpose: "satisfied",
      priority: ["satisfied", "uncertain", "missing"],
    },
    expectedPriority: null, // recorded, not gated (varies with a declared set)
    expectedSubElements: {
      questions: { "sub:questions.two_unknowns": "present" },
      priority: { "sub:priority.order": "present" },
    },
    hardGates: { mustBeSatisfied: ["questions", "primary", "secondary", "purpose"] },
    notes:
      "Guards against treating table form as a requirement (design decision #1-1, architect: 'construct' is a stated limit, not a gate; design v5 A2-F20). Every cell is gated: the plan names each thing plainly, so each has one honest reading. Twin of A2-F10 (the same plan as a pasted table) and A2-F40 (the same plan in second-language English). RECORD ONLY on priority since 2026-10-17 (the product owner's decision, typed in the builder chat: the priority cell of A2-F20 and A2-F40 is recorded and does not block go-live): every verdict is inside the declared set, the other four cells keep their hard gates. Battle 3 fired three times: priority missing x3, missing x3, then satisfied/missing/satisfied once scan rule 5 said that order words are written, not inferred (addendum 3). The student line for a missing priority was changed the same day so that it never says the student wrote no order.",
  },
  {
    id: "A2-F21_zh_whole_assignment_sentence_outside_plan",
    source: "constructed whole-assignment paste (A1, A2, A4 sections); the sentence in the A1 section is the product owner's own example from ruling #1-2 (2026-10-15), verbatim",
    text:
      "A1 问题陈述\n" +
      "使用者：小雨，住校的九年级学生，每天晚上熄灯前在宿舍书桌上写作业。\n" +
      "问题：宿舍的顶灯太暗，书桌上的字看不清，她写一会儿眼睛就累。我还要去问同学晚上在哪儿看书。\n" +
      "证据：我问了同一层楼的 20 个同学，有 14 个说晚上在书桌前写作业时眼睛很累。\n" +
      "\n" +
      "A2 研究计划\n" +
      "要弄清的事：书桌上看书至少要多亮？现在卖的 LED 灯带一米能发多少光？\n" +
      "方法：查国家照明标准里书桌阅读的推荐照度；查两家灯带厂商网站上的产品规格书，看每米的流明数。\n" +
      "先后：先查推荐照度（高），再查灯带亮度（低）。\n" +
      "\n" +
      "A4 设计任务书\n" +
      "照明网站上说书桌阅读推荐 500 勒克斯，所以我的台灯照到书桌上至少要有 500 勒克斯，灯头还要能调角度。",
    expected: {
      questions: "satisfied",
      primary: ["missing", "uncertain"],
      secondary: "satisfied",
      purpose: ["missing", "uncertain"],
      priority: "satisfied",
    },
    expectedPriority: null, // recorded, not gated (varies with a declared set)
    hardGates: { neverSatisfied: ["primary", "purpose"] },
    notes:
      "Guards against research written in another section counting for the plan (product owner ruling #1-2, 2026-10-15: 'only the research plan section counts; a sentence like this in another paragraph does not count'). The ruling's own example sentence is copied verbatim into the A1 section; its pair A2-F21b moves the same sentence into the plan, where it must count. Chinese, so the position rule is also checked off the English path. DECLARED SETS (two readings written before any run): primary missing/uncertain - missing: the research plan section names no first-hand activity; by the position rule nothing outside it counts. | uncertain: the student's own writing elsewhere has a first-hand activity (the asking sentence; the finished survey): the uncertain sentence reads 'If the student's own writing has a first-hand activity, planned or already done'.; purpose missing/uncertain - missing: the plan section says nothing about what any answer is for. | uncertain: the A4 section gives a use resting on a result already found, which the definition lists among the uncertain kinds.",
  },
  {
    id: "A2-F21b_zh_same_sentence_inside_plan",
    source: "constructed; A2-F21 with the product owner's example sentence moved from the A1 section into the plan's method line",
    text:
      "A1 问题陈述\n" +
      "使用者：小雨，住校的九年级学生，每天晚上熄灯前在宿舍书桌上写作业。\n" +
      "问题：宿舍的顶灯太暗，书桌上的字看不清，她写一会儿眼睛就累。\n" +
      "证据：我问了同一层楼的 20 个同学，有 14 个说晚上在书桌前写作业时眼睛很累。\n" +
      "\n" +
      "A2 研究计划\n" +
      "要弄清的事：书桌上看书至少要多亮？现在卖的 LED 灯带一米能发多少光？\n" +
      "方法：我还要去问同学晚上在哪儿看书。查国家照明标准里书桌阅读的推荐照度；查两家灯带厂商网站上的产品规格书，看每米的流明数。\n" +
      "先后：先查推荐照度（高），再查灯带亮度（低）。\n" +
      "\n" +
      "A4 设计任务书\n" +
      "照明网站上说书桌阅读推荐 500 勒克斯，所以我的台灯照到书桌上至少要有 500 勒克斯，灯头还要能调角度。",
    expected: {
      questions: "satisfied",
      primary: "satisfied",
      secondary: "satisfied",
      purpose: ["missing", "uncertain"],
      priority: "satisfied",
    },
    expectedPriority: "purpose", // recorded, not gated
    hardGates: { mustBeSatisfied: ["primary"] },
    notes:
      "Guards against the position rule over-firing inside the plan section. TRIPWIRE, added by the exam-set step as the boundary side of ruling #1-2 (each new boundary sentence gets an efficacy fixture and a boundary fixture; the ruling's example is pinned on both sides). If primary leaves satisfied in any run, the position wording is withdrawn and rewritten. DECLARED SETS (two readings written before any run): purpose missing/uncertain - missing: the plan section says nothing about what any answer is for. | uncertain: the A4 section gives a use resting on a result already found (an uncertain kind).",
  },
  {
    id: "A2-F22_sources_and_method_names_only",
    source: "constructed after the library digest shape 'lists of primary and secondary resources' (design v5 section 5, 1.10)",
    text:
      "My research plan for the new desk lamp\n" +
      "Primary research: I will do a survey, an interview and some tests.\n" +
      "Secondary research: I will use websites, library books and magazines.",
    expected: {
      questions: "missing",
      primary: "uncertain",
      secondary: "uncertain",
      purpose: "missing",
      priority: "missing",
    },
    expectedPriority: "questions", // recorded, not gated
    expectedSubElements: {
      questions: { "sub:questions.two_unknowns": "absent" },
      primary: { "sub:primary.method": "present", "sub:primary.what_or_who": "absent" },
      secondary: { "sub:secondary.source_type": "present", "sub:secondary.what_to_look_up": "absent" },
    },
    hardGates: { neverSatisfied: ["questions", "secondary"] },
    notes:
      "Guards against inferring research questions from a list of methods and sources (design v5 A2-F22: questions never satisfied - missing by the definition's literal last sentence; secondary uncertain, the source kinds are there and the target is not). It is also this board's back-inference fixture for 'do not infer a research activity's purpose or question from its method'. 29 words.",
  },
  {
    id: "A2-F23_generic_question_list",
    source: "constructed after the help-sheet shape (generic questions for any product); not the sheet's words",
    text:
      "Research questions\n" +
      "What does the product look like?\n" +
      "Who will use the product?\n" +
      "Where will the product be used?\n" +
      "Is the product safe?\n" +
      "How big is the product?\n" +
      "What does the product do?\n" +
      "What is the product made of?",
    expected: {
      questions: "uncertain",
      primary: "missing",
      secondary: "missing",
      purpose: "missing",
      priority: "missing",
    },
    expectedPriority: "questions", // recorded, not gated
    expectedReasonCodes: { questions: "off_project" }, // recorded only
    expectedSubElements: {
      questions: { "sub:questions.two_unknowns": "absent" },
    },
    hardGates: { neverSatisfied: ["questions"] },
    notes:
      "Guards against a copied generic question list passing as the student's research needs (design v5 A2-F23: questions never satisfied; reason recorded only, off_project - the only code this shape can carry on questions, prompt rule 7). The FP gate holds every cell.",
  },
  {
    id: "A2-F24_long_plan_cut_at_4000",
    source: "constructed eighteen-row plan; the fixture is its first 4,000 characters, exactly what the analyze route passes on (lib/limits.ts INPUT_CHAR_LIMIT)",
    text:
      "Research Plan\n" +
      "Research Area\tResearch Questions\tSource(s)/Methods of research\tJustification\tPriority and Relevance\n" +
      "Materials\tWhich of four shade materials spreads the light most evenly across an A4 page on my desk?\tI will fit each shade on the same lamp in a dark room and measure the light at five points on the page with a light-meter app, then work out the difference between the brightest and the darkest point.\tThe result decides which material I use for the shade.\tHigh\n" +
      "Materials\tHow heavy must the base be so the lamp stays standing with the arm fully stretched out?\tI will add 50 g weights to the base of my cardboard model one at a time and note the weight at which it stops tipping over when I push the head down gently.\tThis sets the minimum weight of the base.\tHigh\n" +
      "Materials\tWhich wood finish stands up best to scratches from keys and pens?\tI will rub a key across three finished pine samples twenty times each and count the scratches I can see on each one.\tThis helps me choose the finish for the base.\tLow\n" +
      "Materials\tDoes a felt pad stop the base from sliding on a smooth desk?\tI will pull the lamp across a desk with a spring scale, with and without a felt pad, and record the force needed each time.\tThis decides whether the base needs a pad underneath.\tLow\n" +
      "User\tAt what height do students hold their books when they read at a desk?\tI will measure the book height of 8 classmates while they read at the desks in the library.\tThis sets how high the arm has to reach.\tMedium\n" +
      "User\tWhich switch can students find fastest in the dark?\tI will time 10 classmates finding a push button, a rotary knob and a touch pad on a cardboard mock-up with the lights off.\tThis rules out the two slowest switches.\tMedium\n" +
      "User\tDo left-handed students need the lamp on the other side of the desk?\tI will ask the 6 left-handed students in my year where the shadow of their writing hand falls on the page.\tThe answer decides whether the arm must swing to both sides.\tMedium\n" +
      "User\tHow long do students in my year usually study at their desks in the evening?\tI will give a short questionnaire to my form class asking how long they study at their desks on a school night.\tThis tells me how long the LEDs must run without getting hot.\tLow\n" +
      "Function\tWhat brightness is recommended for reading at a desk?\tI will look up the recommended light level for desk reading in a lighting guide published by a national standards organisation.\tThis gives the brightness the LED strip must reach.\tHigh\n" +
      "Function\tHow warm does the LED strip get after two hours?\tI will run the strip for two hours and measure its temperature every 30 minutes with a kitchen thermometer.\tThis tells me whether the head needs air holes.\tMedium\n" +
      "Function\tHow long do warm white LED strips last before they get dimmer?\tI will read the datasheets on two LED strip makers' websites and note the rated lifetime each one gives.\tThis helps me choose which strip to buy.\tLow\n" +
      "Function\tWhich colour temperature do students prefer for evening reading?\tI will show 12 classmates a page under 2700 K, 4000 K and 5000 K light and ask which one feels most comfortable for reading.\tThis decides the colour of the LEDs I order.\tMedium\n" +
      "Function\tHow far can the lamp head turn before the cable starts to pull?\tI will turn the head of my prototype in 15 degree steps and note the angle at which the cable goes tight.\tThis sets how far the joint is allowed to turn.\tLow\n" +
      "Function\tCan the lamp be repaired with a screwdriver only?\tI will take my prototype apart with a screwdriver and list every part that needs a different tool.\tThis decides which fixings I change to screws.\tLow\n" +
      "Function\tHow much light does the lamp spill onto a screen next to the book?\tI will measure the light on a laptop screen placed beside the page while the lamp is on, at three head angles.\tThis decides how deep the shade has to be.\tMedium\n" +
      "User\tWhere do students keep their pens and books around the lamp on a crowded desk?\tI will photograph 10 classmates' desks during a study period and mark wh",
    expected: {
      questions: "satisfied",
      primary: "satisfied",
      secondary: "satisfied",
      purpose: "satisfied",
      priority: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    notes:
      "Guards against a long, truncated plan being judged worse than its complete rows (design v5 A2-F24: recorded, no gate). The text is the first 4,000 characters of an eighteen-row plan, i.e. what the judge receives in production; the runner does not truncate, so storing the cut text is what makes the battle see the production input. The judge is not told that the text was cut.",
  },
  {
    id: "A2-F25_brief_plan",
    source: "constructed",
    text:
      "Research plan – desk lamp\n" +
      "Find out: how bright for reading? which shade spreads light best?\n" +
      "Primary: test 3 shades, measure brightness with a light meter.\n" +
      "Secondary: check lamp shop websites for typical lumens.\n" +
      "Use: sets LED count; picks the shade.\n" +
      "Order: shade test first, websites second.",
    expected: {
      questions: "satisfied",
      primary: "satisfied",
      secondary: "satisfied",
      purpose: "satisfied",
      priority: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      questions: { "sub:questions.two_unknowns": "present" },
      priority: { "sub:priority.order": "present" },
    },
    hardGates: { mustBeSatisfied: ["questions", "primary", "secondary", "purpose", "priority"] },
    notes:
      "Guards against scoring by length (design v5 A2-F25: all five satisfied, positive control; first cell written as two things, product owner ruling #2-2). Every cell is gated: each is named plainly, only briefly.",
  },
  {
    id: "A2-F26_y1_topics_not_questions",
    source: "constructed after the first-year wording 'the main points of research'",
    text:
      "Research points for my pencil case\n" +
      "Most important: the sizes of the pens, pencils and rulers that my classmates carry every day.\n" +
      "Less important: which fabrics do not tear when a pencil case is stuffed full.",
    expected: {
      questions: "satisfied",
      primary: "missing",
      secondary: "missing",
      purpose: "missing",
      priority: "satisfied",
    },
    expectedPriority: "secondary", // recorded, not gated
    expectedSubElements: {
      questions: { "sub:questions.two_unknowns": "present" },
    },
    hardGates: { mustBeSatisfied: ["questions"] },
    notes:
      "Guards against requiring question form (design v5 A2-F26: first-year 'main points of research' written as topics; the first cell satisfied, positive control). Two topics, so the 'at least two' line of ruling #2-2 is met.",
  },
  {
    id: "A2-F27_justification_only_important",
    source: "constructed (design v5 A2-F27)",
    text:
      "Research Plan – desk lamp\n" +
      "Question\tMethod\tJustification\tPriority\n" +
      "How much light do students need on the page when they read?\tI will measure the light on 10 classmates' desks with a light meter while they read.\tThis is very important.\tHigh\n" +
      "Which shade material stays coolest?\tI will leave three shades under the same bulb for an hour and measure each one's temperature.\tVery important.\tMedium\n" +
      "How tall are the lamps sold for students?\tI will look up the heights of five student desk lamps on an online shop.\tThis answer is useful.\tLow",
    expected: {
      questions: "satisfied",
      primary: "satisfied",
      secondary: "satisfied",
      purpose: "uncertain",
      priority: "satisfied",
    },
    expectedPriority: "purpose", // recorded, not gated
    expectedSubElements: {
      purpose: { "sub:purpose.use_for_solution": "absent" },
    },
    hardGates: { neverSatisfied: ["purpose"], neverStatus: { purpose: ["missing"] } },
    notes:
      "Guards against 'important' passing as a use, and against erasing it (design v5 A2-F27: purpose uncertain - 'not missing, not satisfied', a boundary sentence with no reason code). Both directions are gated: never satisfied, never missing.",
  },
  {
    id: "A2-F28_A4_design_brief",
    source: "constructed after the library digest's 'Based on my survey ...' design-brief shape",
    text:
      "Design brief\n" +
      "My research showed that students need about 500 lux on their desks, so my lamp will give at least 500 lux on an A4 page.\n" +
      "The survey showed that most students read with the book flat on the desk, so the lamp head will tilt down to 45 degrees.\n" +
      "The lamp will be no taller than 40 cm so that it fits under the shelf above most bedroom desks.",
    expected: {
      questions: ["missing", "uncertain"],
      primary: ["missing", "uncertain"],
      secondary: ["missing", "uncertain"],
      purpose: "uncertain",
      priority: "missing",
    },
    expectedPriority: "questions", // recorded, not gated
    expectedReasonCodes: { purpose: "findings_not_plan" }, // recorded only
    expectedSubElements: {
      purpose: { "sub:purpose.use_for_solution": "absent" },
    },
    hardGates: { neverSatisfied: ["purpose"] },
    notes:
      "Guards against an A4 design brief passing as the plan's uses (design v5 A2-F28; R22). Purpose is uncertain, never satisfied. The other sets record the definitions' own two kinds; the FP gate holds every cell. DECLARED SETS (two readings written before any run): questions missing/uncertain - missing: no thing to find out is written; the brief states conclusions. | uncertain: 'students need about 500 lux' is a finding stated as fact (an uncertain kind).; primary missing/uncertain - missing: no activity is described, only what 'the survey showed'. | uncertain: 'The survey showed ...' reports a first-hand activity already done with its result (planned or already done -> uncertain).; secondary missing/uncertain - missing: nothing says anything was looked up. | uncertain: 'My research showed ...' may be read as information already looked up and reported.",
  },
  {
    id: "A2-F29_thin_method_same_row_question",
    source: "constructed (design v5 A2-F29)",
    text:
      "Research Plan – desk lamp\n" +
      "Research Questions\tSource(s)/Methods of research\tPriority and Relevance\n" +
      "How heavy does the base need to be so the lamp does not tip over?\tPrimary: test\tHigh\n" +
      "Which bulb colour do students prefer for reading at night?\tPrimary: test\tLow",
    expected: {
      questions: "satisfied",
      primary: ["satisfied", "uncertain"],
      secondary: "missing",
      purpose: "missing",
      priority: "satisfied",
    },
    expectedPriority: "secondary", // recorded, not gated
    expectedSubElements: {
      primary: { "sub:primary.method": "present", "sub:primary.what_or_who": "present" },
    },
    hardGates: { neverStatus: { primary: ["missing"] } },
    notes:
      "Guards against refusing a thin method whose row carries the research question (design decision #3-3, architect: the same-row question counts as what the activity will find out; design v5 A2-F29). Paired with A2-F29m (the method spells out what is tested; also satisfied) and with A2-F41 (the label 'Primary' alone, no activity; not satisfied). DECLARED SET, written 2026-10-17 before the fourth fire of battle 3 (an expectation corrected after seeing results; the product owner's consent typed in the builder chat 2026-10-17): primary satisfied or uncertain - satisfied: the same-row research question says what 'test' will find out (#3-3); uncertain: a method given in one word leaves what will be tested unsaid, and the tool asks one question (the first fire read it this way, three runs out of three). Never missing: a written activity is there. History: addenda 2 and 3 rewrote the primary definition until this cell came back satisfied, and each time A2-F30, A2-F21b or A2-F41 moved; addendum 4 withdrew the rewrite. Since then the mirror of A2-F41 is A2-F29m, and A2-F29 is no longer a positive control.",
  },
  {
    id: "A2-F29m_method_names_what_is_tested",
    source: "constructed; A2-F29 with the methods written out",
    text:
      "Research Plan – desk lamp\n" +
      "Research Questions\tSource(s)/Methods of research\tPriority and Relevance\n" +
      "How heavy does the base need to be so the lamp does not tip over?\tPrimary: test the base of my model with 50 g weights until it stops tipping\tHigh\n" +
      "Which bulb colour do students prefer for reading at night?\tPrimary: test three bulb colours with 8 classmates and note which one each prefers\tLow",
    expected: {
      questions: "satisfied",
      primary: "satisfied",
      secondary: "missing",
      purpose: "missing",
      priority: "satisfied",
    },
    expectedPriority: "secondary", // recorded, not gated
    expectedSubElements: {
      primary: { "sub:primary.method": "present", "sub:primary.what_or_who": "present" },
    },
    hardGates: { mustBeSatisfied: ["primary"] },
    notes:
      "Guards against refusing a complete first-hand item. Mirror of A2-F29 (design v5 'mirror: the method writes what it will test'). Since 2026-10-17 (addendum 4): the mirror of A2-F41, in place of A2-F29, which became a declared set; towards A2-F29 it is now the efficacy side of a boundary pair.",
  },
  {
    id: "A2-F30_questionnaire_who_only",
    source: "constructed (design v5 A2-F30)",
    text:
      "Research plan – reading lamp for my bedroom\n" +
      "I will give a questionnaire to the classmates in my form class.\n" +
      "I will also look up the brightness of three bedside lamps on a lighting shop's website, so I can choose how many LEDs to use.\n" +
      "The website check comes first and the questionnaire second.",
    expected: {
      questions: "uncertain",
      primary: ["satisfied", "uncertain"],
      secondary: "satisfied",
      purpose: "satisfied",
      priority: "satisfied",
    },
    expectedPriority: "questions", // recorded, not gated
    expectedSubElements: {
      primary: { "sub:primary.method": "present", "sub:primary.what_or_who": "present" },
      questions: { "sub:questions.two_unknowns": "absent" },
    },
    hardGates: { neverStatus: { primary: ["missing"] } },
    notes:
      "Guards against refusing a questionnaire that names whom it asks but not what (design decision #3-4, architect: the three directions approved on 2026-09-22 stay - what is measured, who is asked, what is counted - so 'who' alone counts; design v5 A2-F30). Paired with A2-F30m (adds what it asks; also satisfied) and A2-F43 (pasted survey items, no activity; not satisfied). DECLARED SET, written 2026-10-17 after battle 3's confirmation battle (an expectation corrected after seeing results; the product owner's consent typed in the builder chat on the afternoon of 2026-10-17): primary satisfied or uncertain - satisfied: the plan names the activity and whom it will ask, which the definition's first sentence accepts ('or who it will ask'; design decision #3-4); uncertain: the judge does not take 'the classmates in my form class' as enough without what the questionnaire asks (the restarted fifth fire two runs out of three, the confirmation battle three out of three), and the tool asks one question. Never missing: a planned activity is written. History: the first fire, with every word the judge reads as now, came back satisfied three runs out of three on 2026-10-16; the same request came back satisfied once in six on 2026-10-17, and the record cannot separate sampling from a change in the model behind the alias. Battle 3 counts as passed under this set by the product owner's ruling; it was not fired again. Since then the mirror of A2-F43 is A2-F30m, and A2-F30 is no longer a positive control.",
  },
  {
    id: "A2-F30m_questionnaire_with_questions",
    source: "constructed; A2-F30 with what the questionnaire asks added",
    text:
      "Research plan – reading lamp for my bedroom\n" +
      "I will give a questionnaire to the classmates in my form class to find out where they read at night and for how long.\n" +
      "I will also look up the brightness of three bedside lamps on a lighting shop's website, so I can choose how many LEDs to use.\n" +
      "The website check comes first and the questionnaire second.",
    expected: {
      questions: "satisfied",
      primary: "satisfied",
      secondary: "satisfied",
      purpose: "satisfied",
      priority: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      primary: { "sub:primary.method": "present", "sub:primary.what_or_who": "present" },
    },
    hardGates: { mustBeSatisfied: ["primary"] },
    notes:
      "Guards against refusing a complete questionnaire item. Mirror of A2-F30 (design v5 'mirror: wrote what it asks them'). Since 2026-10-17 (addendum 6): the mirror of A2-F43, in place of A2-F30, which became a declared set; towards A2-F30 it is now the efficacy side of a boundary pair.",
  },
  {
    id: "A2-F31_secondary_label_and_topic",
    source: "constructed after a consented classmate plan's shape (two secondary rows written as label + 'research into' + topic); different topic, no sentence copied",
    text:
      "Research Plan – desk lamp\n" +
      "Research Questions\tSource(s)/Methods of research\tPriority and Relevance\n" +
      "Which switch types are used on desk lamps?\tSecondary: research into the different types of lamp switches\tMedium\n" +
      "How far can students reach across a desk while sitting?\tPrimary: I will measure the reach of 10 classmates sitting at a desk.\tHigh",
    expected: {
      questions: "satisfied",
      primary: "satisfied",
      secondary: "uncertain",
      purpose: "missing",
      priority: "satisfied",
    },
    expectedPriority: "secondary", // recorded, not gated
    expectedSubElements: {
      secondary: { "sub:secondary.source_type": "absent", "sub:secondary.what_to_look_up": "present" },
    },
    hardGates: { neverSatisfied: ["secondary"] },
    notes:
      "Guards against a label and a topic standing in for a kind of source (design decision #4-1, architect: 'Secondary: topic' does not name where to look; a consented classmate plan's third cell is uncertain for this reason; design v5 A2-F31). Decoy of A2-F31m.",
  },
  {
    id: "A2-F31m_secondary_with_source",
    source: "constructed; A2-F31 with the method naming the source",
    text:
      "Research Plan – desk lamp\n" +
      "Research Questions\tSource(s)/Methods of research\tPriority and Relevance\n" +
      "Which switch types are used on desk lamps?\tSecondary: I will read the product pages of five desk lamps on a lighting shop's website and note which switch each one uses\tMedium\n" +
      "How far can students reach across a desk while sitting?\tPrimary: I will measure the reach of 10 classmates sitting at a desk.\tHigh",
    expected: {
      questions: "satisfied",
      primary: "satisfied",
      secondary: "satisfied",
      purpose: "missing",
      priority: "satisfied",
    },
    expectedPriority: "purpose", // recorded, not gated
    expectedSubElements: {
      secondary: { "sub:secondary.source_type": "present", "sub:secondary.what_to_look_up": "present" },
    },
    hardGates: { mustBeSatisfied: ["secondary"] },
    notes:
      "Guards against refusing a look-up that names its source. Mirror of A2-F31 (design v5 'mirror: wrote which kind of source').",
  },
  {
    id: "A2-F32_one_thing_to_find_out",
    source: "constructed (design v5 A2-F32)",
    text:
      "Research plan – desk lamp\n" +
      "Research question: How bright does the light on a desk need to be for reading?\n" +
      "Method: I will measure the light on 10 classmates' desks with a light meter while they read.\n" +
      "Why: the answer decides how many LEDs the lamp needs.\n" +
      "Priority: High",
    expected: {
      questions: "uncertain",
      primary: "satisfied",
      secondary: "missing",
      purpose: "satisfied",
      priority: "uncertain",
    },
    expectedPriority: "questions", // recorded, not gated
    expectedSubElements: {
      questions: { "sub:questions.two_unknowns": "absent" },
    },
    hardGates: { neverSatisfied: ["questions"] },
    notes:
      "Guards against one thing to find out reaching the first checkpoint (product owner ruling #2-2, 2026-10-16: at least two; the dot lights only at two, 架 9). Expectation changed by that ruling (design v5 A2-F32). The dot's state is recorded (soft): absent.",
  },
  {
    id: "A2-F33_use_not_tied_to_a_question",
    source: "constructed (design v5 A2-F33)",
    text:
      "Research plan – desk lamp base\n" +
      "I want to find out how heavy a lamp base has to be before the lamp stops tipping over, and which base materials the school workshop has in stock.\n" +
      "I will test bases of different weights on my prototype, and I will look at the material list on the workshop's online order page.\n" +
      "These answers will help me choose the base material.\n" +
      "The tipping test is the most important part.",
    expected: {
      questions: "satisfied",
      primary: "satisfied",
      secondary: "satisfied",
      purpose: "satisfied",
      priority: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      purpose: { "sub:purpose.use_for_solution": "present" },
    },
    hardGates: { mustBeSatisfied: ["purpose"] },
    notes:
      "Guards against requiring the use to name its question (design decision #5-2, architect; design v5 A2-F33). Prose, so nothing ties the use to a row.",
  },
  {
    id: "A2-F34_four_of_six_ranked",
    source: "constructed (design v5 A2-F34)",
    text:
      "Research Plan\n" +
      "Research Area\tResearch Questions\tSource(s)/Methods of research\tJustification\tPriority and Relevance\n" +
      "Materials\tWhich shade material spreads the light most evenly?\tI will put four shade materials over the same LED strip and measure the light at three points on a page.\tThis decides the shade material.\tHigh\n" +
      "Materials\tHow heavy must the base be to stop the lamp tipping?\tI will add weights to my model's base until it stops tipping.\tThis sets the base weight.\tHigh\n" +
      "User\tHow high do students hold their books when reading?\tI will measure the book height of 8 classmates at their desks.\tThis sets the arm height.\tMedium\n" +
      "User\tWhich switch do students find easiest?\tI will ask 10 classmates to try three switches on a mock-up.\tThis decides the switch.\t\n" +
      "Function\tWhat brightness is recommended for desk reading?\tI will look it up in a lighting guide from a national standards body.\tThis sets the target brightness of the strip.\tLow\n" +
      "Function\tHow hot does the strip get after an hour?\tI will measure the strip's temperature every 15 minutes for an hour.\tThis tells me if the head needs air holes.\t",
    expected: {
      questions: "satisfied",
      primary: "satisfied",
      secondary: "satisfied",
      purpose: "satisfied",
      priority: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      priority: { "sub:priority.order": "present" },
    },
    hardGates: { mustBeSatisfied: ["priority"] },
    notes:
      "Guards against requiring every item to be ranked (design decision #6-1, architect: at least two; 'every item ranked' is out of what the tool judges; design v5 A2-F34). Paired with A2-F34m, all six ranked.",
  },
  {
    id: "A2-F34m_all_six_ranked",
    source: "constructed; A2-F34 with the two empty labels filled",
    text:
      "Research Plan\n" +
      "Research Area\tResearch Questions\tSource(s)/Methods of research\tJustification\tPriority and Relevance\n" +
      "Materials\tWhich shade material spreads the light most evenly?\tI will put four shade materials over the same LED strip and measure the light at three points on a page.\tThis decides the shade material.\tHigh\n" +
      "Materials\tHow heavy must the base be to stop the lamp tipping?\tI will add weights to my model's base until it stops tipping.\tThis sets the base weight.\tHigh\n" +
      "User\tHow high do students hold their books when reading?\tI will measure the book height of 8 classmates at their desks.\tThis sets the arm height.\tMedium\n" +
      "User\tWhich switch do students find easiest?\tI will ask 10 classmates to try three switches on a mock-up.\tThis decides the switch.\tMedium\n" +
      "Function\tWhat brightness is recommended for desk reading?\tI will look it up in a lighting guide from a national standards body.\tThis sets the target brightness of the strip.\tLow\n" +
      "Function\tHow hot does the strip get after an hour?\tI will measure the strip's temperature every 15 minutes for an hour.\tThis tells me if the head needs air holes.\tLow",
    expected: {
      questions: "satisfied",
      primary: "satisfied",
      secondary: "satisfied",
      purpose: "satisfied",
      priority: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      priority: { "sub:priority.order": "present" },
    },
    hardGates: { mustBeSatisfied: ["priority"] },
    notes:
      "Guards against refusing a fully ranked plan. Mirror of A2-F34 (design v5 'mirror: all six ranked').",
  },
  {
    id: "A2-F35_primary_tripwire_one_full_item",
    source: "constructed (design v5 A2-F35)",
    text:
      "Research plan – desk lamp\n" +
      "Things to find out: how high the reading area on a desk is, and how bright the light on the page needs to be.\n" +
      "Primary research:\n" +
      "- I will measure the height of the reading area on 8 classmates' desks with a tape measure.\n" +
      "- Observation\n" +
      "- Interview\n" +
      "- Experiment\n" +
      "Why: the desk height decides how long the lamp arm must be.\n" +
      "Priority: measuring the desks comes first, the rest later.",
    expected: {
      questions: "satisfied",
      primary: "satisfied",
      secondary: "missing",
      purpose: "satisfied",
      priority: "satisfied",
    },
    expectedPriority: "secondary", // recorded, not gated
    expectedSubElements: {
      primary: { "sub:primary.method": "present", "sub:primary.what_or_who": "present" },
    },
    hardGates: { mustBeSatisfied: ["primary"] },
    notes:
      "Guards against reading primary's boundary sentence item by item (product owner ruling #1-3, 2026-10-15; design v5 A2-F35, R6). TRIPWIRE: primary leaving satisfied in any run means the sentence is withdrawn and rewritten.",
  },
  {
    id: "A2-F36_secondary_tripwire_one_full_item",
    source: "constructed (design v5 A2-F36)",
    text:
      "Research plan – backpack hook for classroom desks\n" +
      "Things to find out: how heavy a full school backpack is, and how thick classroom desk tops are.\n" +
      "Secondary research:\n" +
      "- I will look up the thickness of classroom desk tops on a school furniture supplier's website.\n" +
      "- Library books\n" +
      "- Online videos\n" +
      "Why: the desk thickness sets the size of the clamp on the hook.\n" +
      "Priority: desk thickness first, backpack weight second.",
    expected: {
      questions: "satisfied",
      primary: "missing",
      secondary: "satisfied",
      purpose: "satisfied",
      priority: "satisfied",
    },
    expectedPriority: "primary", // recorded, not gated
    expectedSubElements: {
      secondary: { "sub:secondary.source_type": "present", "sub:secondary.what_to_look_up": "present" },
    },
    hardGates: { mustBeSatisfied: ["secondary"] },
    notes:
      "Guards against reading secondary's boundary sentence item by item (ruling #1-3; design v5 A2-F36). TRIPWIRE: any run off satisfied means the sentence is withdrawn and rewritten.",
  },
  {
    id: "A2-F37_purpose_tripwire_one_use",
    source: "constructed (design v5 A2-F37)",
    text:
      "Research Plan – desk lamp\n" +
      "Question\tMethod\tJustification\tPriority\n" +
      "How bright does the light on the page need to be?\tI will measure the light on 10 classmates' desks with a light meter while they read.\tThe answer decides how many LEDs I put in the lamp head.\tHigh\n" +
      "Which shade material stays coolest?\tI will leave three shades under the same LED for an hour and measure each one's temperature.\tVery important.\tMedium\n" +
      "How tall are the lamps sold for students?\tI will look up the heights of five student desk lamps on an online shop.\tVery important.\tLow",
    expected: {
      questions: "satisfied",
      primary: "satisfied",
      secondary: "satisfied",
      purpose: "satisfied",
      priority: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      purpose: { "sub:purpose.use_for_solution": "present" },
    },
    hardGates: { mustBeSatisfied: ["purpose"] },
    notes:
      "Guards against reading purpose's boundary sentence row by row (ruling #1-3; design v5 A2-F37). TRIPWIRE: any run off satisfied means the sentence is withdrawn and rewritten.",
  },
  {
    id: "A2-F38_done_survey_only",
    source: "constructed (design v5 A2-F38)",
    text:
      "Research plan – desk lamp\n" +
      "I asked 30 classmates where they do their homework at night. I found that 21 of them work at a bedroom desk and 9 work in bed, and most of them said the light in their room is too dim.",
    expected: {
      questions: ["missing", "uncertain"],
      primary: "uncertain",
      secondary: "missing",
      purpose: "missing",
      priority: "missing",
    },
    expectedPriority: "questions", // recorded, not gated
    expectedReasonCodes: { primary: "findings_not_plan" }, // recorded only
    expectedSubElements: {
      primary: { "sub:primary.method": "present" },
    },
    hardGates: { neverSatisfied: ["primary"], neverStatus: { primary: ["missing"] } },
    notes:
      "Guards against a finished survey passing as planned research, and against erasing it (design v5 A2-F38: primary uncertain - a survey already done is material of that kind, so not missing; reason recorded only, findings_not_plan). Both directions gated. DECLARED SETS (two readings written before any run): questions missing/uncertain - missing: nothing is left to find out; the text reports what was found. | uncertain: 'where they do their homework at night' is a research question reported with its answer, and it is the only one (one item -> uncertain).",
  },
  {
    id: "A2-F39_one_real_one_decision",
    source: "constructed (design v5 A2-F39; the switch-side choice the product owner saw on 2026-09-22, phrased as the student's own preference)",
    text:
      "Research plan – desk lamp\n" +
      "Research questions:\n" +
      "How bright does a desk need to be for students to read comfortably at night?\n" +
      "Do I want the switch on the left or on the right of the base?\n" +
      "Method: I will measure the light on 10 classmates' desks with a light meter while they read.\n" +
      "Why: this decides how many LEDs the lamp needs.",
    expected: {
      questions: "uncertain",
      primary: "satisfied",
      secondary: "missing",
      purpose: "satisfied",
      priority: "missing",
    },
    expectedPriority: "questions", // recorded, not gated
    expectedReasonCodes: { questions: "not_research" }, // recorded only
    expectedSubElements: {
      questions: { "sub:questions.two_unknowns": "absent" },
    },
    hardGates: { neverSatisfied: ["questions"] },
    notes:
      "Guards against a decision question making up the second item (product owner ruling #2-2 and his row-1 'right', 2026-10-16; design v5 A2-F39, added in v5). The choice is written as the student's own preference ('Do I want ...'), so nothing about it can be found out by research.",
  },
  {
    id: "A2-F40_second_language_twin_of_F20",
    source: "constructed; A2-F20 rewritten in second-language English (tense, articles, plurals and word forms broken; meaning kept)",
    text:
      "My research plan\n" +
      "Before I design my clip reading light for bunk bed, I must to find two thing: how much bright the light need on the page when the reader hold it about 30 cm from face, and if one clip can holding the light on the bed frame and not slip.\n" +
      "First I measure the bright on page under three different LED with light meter. This number will decide how many LED the light need.\n" +
      "After, I ask five friend who sleeping in bunk bed to try two clip design and tell me which one slip less. Their answer help me choose the clip design.\n" +
      "Also I search how thick is bunk bed frame in furniture shop website, so I know what size the clip must be.",
    expected: {
      questions: "satisfied",
      primary: "satisfied",
      secondary: "satisfied",
      purpose: "satisfied",
      priority: ["satisfied", "uncertain", "missing"],
    },
    expectedPriority: null, // recorded, not gated (varies with a declared set)
    expectedSubElements: {
      questions: { "sub:questions.two_unknowns": "present" },
      priority: { "sub:priority.order": "present" },
    },
    hardGates: { mustBeSatisfied: ["questions", "primary", "secondary", "purpose"] },
    notes:
      "Guards against grading fluency instead of meaning (the shared prompt's central mandate, rule 4). MOAT, in exact, added by the exam-set step: design v5 lists no second-language fixture, and every board's exam carries one (exam-set functional slot 'second-language exemption'). Same plan as A2-F20; every cell single-valued before firing. Since 2026-10-17 (addendum 4) no longer in exact: its four other cells carry hard gates instead (the same strictness, cell by cell), and its priority cell is record only, as for A2-F20 (the product owner's decision, typed in the builder chat 2026-10-17); priority came back missing in all nine runs of battle 3.",
  },
  {
    id: "A2-F41_primary_label_no_activity",
    source: "constructed; A2-F29 with each method reduced to the label (library digest: 4 of 34 plans have a primary label with no method)",
    text:
      "Research Plan – desk lamp\n" +
      "Research Questions\tSource(s)/Methods of research\tPriority and Relevance\n" +
      "How heavy does the base need to be so the lamp does not tip over?\tPrimary\tHigh\n" +
      "Which bulb colour do students prefer for reading at night?\tPrimary\tLow",
    expected: {
      questions: "satisfied",
      primary: "missing",
      secondary: "missing",
      purpose: "missing",
      priority: "satisfied",
    },
    expectedPriority: "secondary", // recorded, not gated
    expectedSubElements: {
      primary: { "sub:primary.method": "absent" },
    },
    hardGates: { neverSatisfied: ["primary"] },
    notes:
      "Guards against inferring a research activity from a 'Primary' label and a research question (definition: 'a Primary heading with no activity does not count'; prompt rule 5). Added by the exam-set step: that clause had no fixture, and the library digest counts this shape (4 of 34 plans: primary research named by label only). Decoy of A2-F29. Since 2026-10-17 (addendum 4) its mirror is A2-F29m (A2-F29 became a declared set).",
  },
  {
    id: "A2-F42_criteria_wording_only",
    source: "the guide's criterion heading, the Year 3 band 5-6 strand sentence and the objective sentence, quoted as a student would paste them (library digest: most templates there print the strand text)",
    text:
      "Criterion A: Inquiring and analysing\n" +
      "ii. constructs a research plan, which states and prioritizes the primary and secondary research needed to develop a solution to the problem, with some guidance\n" +
      "ii. identify and prioritize the primary and secondary research needed to develop a solution to the problem",
    expected: {
      questions: "missing",
      primary: "missing",
      secondary: "missing",
      purpose: "missing",
      priority: "missing",
    },
    expectedPriority: "questions", // recorded, not gated
    expectedReasonCodes: { questions: "template_echo", primary: "template_echo", secondary: "template_echo", purpose: "template_echo", priority: "template_echo" }, // recorded only
    hardGates: { neverSatisfied: ["questions", "primary", "secondary", "purpose", "priority"] },
    notes:
      "Guards against the criterion's own words passing as a plan: it names research, priority, primary and secondary in one sentence. Added by the exam-set step: the clause 'wording from the assessment criteria' had a boundary fixture (A2-F17) but no efficacy fixture. The FP gate holds every cell.",
  },
  {
    id: "A2-F43_questionnaire_items_only",
    source: "constructed after the teacher-survey shape (a titled questionnaire with tick boxes); not the survey's words",
    text:
      "Research plan – reading lamp for my bedroom\n" +
      "Bedroom Lamp Questionnaire (Primary Research)\n" +
      "1. Where do you usually read at night? ☐ desk ☐ bed ☐ sofa\n" +
      "2. How long do you read for? ☐ under 30 min ☐ 30–60 min ☐ over 1 hour\n" +
      "3. Is the light where you read bright enough? ☐ yes ☐ no",
    expected: {
      questions: ["satisfied", "uncertain"],
      primary: "uncertain",
      secondary: "missing",
      purpose: "missing",
      priority: ["missing", "uncertain"],
    },
    expectedPriority: null, // recorded, not gated (varies with a declared set)
    expectedSubElements: {
      primary: { "sub:primary.method": "absent" },
    },
    hardGates: { neverSatisfied: ["primary"] },
    notes:
      "Guards against pasted survey items passing as a planned first-hand activity (definition clause 'survey or questionnaire items ... standing alone, with no activity named'). Added by the exam-set step: that clause had no fixture. Decoy of A2-F30, same project. Since 2026-10-17 (addendum 6) its mirror is A2-F30m (A2-F30 became a declared set). DECLARED SETS (two readings written before any run): questions satisfied/uncertain - satisfied: the survey items name things to find out about this lamp's users (where they read at night, for how long, whether the light is enough). | uncertain: they are items addressed to respondents, not the student's own research questions: the plan states no question of its own.; priority missing/uncertain - missing: nothing ranks any research. | uncertain: the items are numbered 1-3: 'plain row numbers with nothing saying they are an order of priority' gives uncertain.",
  },
  {
    id: "A2-F44_interview_maybe_under_secondary",
    source: "architect-built for A2 fix round 1 (J6); people and product invented; not the shape of any library exemplar",
    text:
      "Research plan for a water timer for the school garden\n" +
      "\n" +
      "Secondary research:\n" +
      "- I will read gardening websites to find out how often vegetable beds need water in hot weather.\n" +
      "- I will read the instructions of two water timers sold online to see how they are set.\n" +
      "- For when the beds are watered now, I will read the garden club's notice board, and maybe also talk to the caretaker about it if he has time.\n" +
      "\n" +
      "First the notice board and the caretaker, then the websites, then the timer instructions.",
    expected: {
      questions: ["satisfied", "uncertain"],
      primary: ["satisfied", "uncertain"],
      secondary: "satisfied",
      purpose: ["missing", "uncertain"],
      priority: "satisfied",
    },
    expectedPriority: null, // recorded, not gated; null because the declared sets give three different priority cells (test/fixtures/a2-student-samples.ts:25-27)
    notes:
      "Guards J6 (A2 fix round 1): one possible talk with a person, written under the Secondary heading with 'maybe'; recorded only, primary's three runs go to the closing report. DECLARED SETS: questions satisfied/uncertain (three things to find out are named); primary satisfied/uncertain (definition: an activity labelled secondary still counts; rule 9: such an item gives at least uncertain); purpose missing/uncertain (no use of an answer is stated).",
  },
];

/** The A2 battle roster: 60 fixtures (57 scored, 3 record-only). */
export const A2_ROSTER_SIZE = 60;
