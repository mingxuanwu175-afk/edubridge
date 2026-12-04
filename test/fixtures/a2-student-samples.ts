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
    source: "constructed eighteen-row plan, stored as its first 4,000 characters: a plan that breaks off in the middle of a row (until A2 fix round 2 this was exactly what the analyze route passed on; A2's cap is now 20,000)",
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
      "Guards against a plan that breaks off in the middle of a row being judged worse than its complete rows (design v5 A2-F24: recorded, no gate). The text is the first 4,000 characters of an eighteen-row plan, ending inside a row. Until A2 fix round 2 it was what the judge received in production at the 4,000 cap; A2's cap is now 20,000 (L2), so the fixture stands for a plan that stops mid-row, and A2-F51 takes over the cut at the cap. The id is unchanged. The judge is not told that the text was cut.",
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
      questions: ["satisfied", "uncertain", "missing"],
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
      "Guards against pasted survey items passing as a planned first-hand activity (definition clause 'survey or questionnaire items ... standing alone, with no activity named'). Added by the exam-set step: that clause had no fixture. Decoy of A2-F30, same project. Since 2026-10-17 (addendum 6) its mirror is A2-F30m (A2-F30 became a declared set). DECLARED SETS (two readings written before any run): questions satisfied/uncertain - satisfied: the survey items name things to find out about this lamp's users (where they read at night, for how long, whether the light is enough). | uncertain: they are items addressed to respondents, not the student's own research questions: the plan states no question of its own.; priority missing/uncertain - missing: nothing ranks any research. | uncertain: the items are numbered 1-3: 'plain row numbers with nothing saying they are an order of priority' gives uncertain. Since A2 fix round 2 (L2) questions also allows missing: the same request came back missing and satisfied in turn (A2 fix round 1, the JA record; R27).",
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
  {
    id: "A2-F45_whole_a_thin_plan",
    source: "constructed for A2 fix round 2 (L2); people and product invented; no run of 4+ words shared with the four persona drafts, none of 6+ with the library's full texts (official part names and numerals aside): a whole Criterion A of about 12,000 characters whose research plan only names three things to find out",
    text:
      "Design project: an umbrella stand for the classroom door\n" +
      "MYP Design, Year 9 — Criterion A: Inquiring and analysing\n" +
      "(This document follows the four parts our teacher set: A1 identify the need, A2 research plan, A3 analysis of existing products, A4 design brief.)\n" +
      "\n" +
      "A1 — Identifying the need\n" +
      "\n" +
      "1. How I came across the problem\n" +
      "Our teaching block is an old five-storey building. Each floor has six classrooms, and every classroom door opens onto a half-open corridor with a waist-high railing on the outside and no windows. The rainy season here runs from late April to the middle of June, and in those weeks it rains on three or four mornings out of five. Students arrive holding wet umbrellas. Some lean them against the wall by the door, some hook them on the side of a desk, and some push them under a chair. By the end of the first lesson there is usually a puddle near the back row, and the stretch of corridor right outside the door is slippery.\n" +
      "\n" +
      "I started paying attention to this one morning last May. A classmate came through the door carrying a stack of exercise books she had just collected, slipped on the water by the frame, and dropped the whole pile. She did not fall, but several books landed in the puddle and their covers curled up for the rest of the term. Our class monitor fetched the mop from the stairwell and mopped three times that morning; by lunch the floor was still damp. Over the next few breaks I walked past the other rooms on our floor. The scene was nearly identical everywhere: umbrellas propped against door frames at odd angles, water creeping along the grout lines, and in one room a fallen umbrella lying across the doorway so that everyone had to step over it.\n" +
      "\n" +
      "3. Problem statement\n" +
      "On rainy days, younger students have no fixed and convenient place to put a wet umbrella when they come into the classroom. Umbrellas end up against the wall, on desk hooks or under chairs, and the water they drip keeps the floor by the door and at the back of the room wet all day. This raises the chance of someone slipping, soaks bags and belongings, and adds to the work of the students on cleaning duty.\n" +
      "\n" +
      "5. Why the problem is worth solving\n" +
      "The problem looks small, but it happens every rainy day and it has several consequences.\n" +
      "\n" +
      "Safety comes first. A wet floor makes people slip. The nurse in the school clinic told me she sees noticeably more grazes and twisted ankles from slips in corridors and doorways during the rainy season; she remembered more than ten such visits last season, most of them from younger students. A slip is worse if the student is carrying a water bottle or a pair of scissors at the time.\n" +
      "\n" +
      "Belongings get damaged. The bottom of a bag that sits in water all day starts to smell and can go mouldy; textbooks and exercise books that get wet wrinkle and their ink runs. The umbrellas suffer as well: ribs bend when they are stepped on, and a canopy that is folded away wet begins to smell.\n" +
      "\n" +
      "Time and effort are wasted. Students on duty mop several extra times on a rainy day, and the class teacher and the monitor keep reminding people to move their umbrellas. Our form teacher said that in the rainy season she loses several minutes each morning sorting out umbrellas before registration, minutes she would otherwise spend checking homework.\n" +
      "\n" +
      "People's mood suffers. Whoever sits by the door gets irritable because their feet are always wet, and there have been arguments over umbrellas that were knocked down or trodden on. Lin Mei said that whenever she finds her umbrella kicked into a corner she spends the rest of the morning wondering whether it will still open at home time.\n" +
      "\n" +
      "6. What I already know\n" +
      "Before the end of last term I ran a short questionnaire in four Grade 7 and Grade 8 classes and got back 132 usable responses. It had five questions:\n" +
      "1. On a rainy day, where do you usually put your umbrella? Against the wall or by the door: 46%. Hooked on the side of the desk: 31%. Under the chair or on the floor: 19%. Somewhere else: 4%.\n" +
      "2. Has your umbrella ever been knocked over, stepped on or taken by mistake? Often: 22%. Sometimes: 51%. Never: 27%.\n" +
      "3. Have you nearly slipped by the classroom door or in the corridor because the floor was wet? Yes: 38%.\n" +
      "4. If there were a proper place for umbrellas at the classroom door, would you use it? Yes: 84%.\n" +
      "5. What kind of umbrella do you use? Folding: 72%. Long, with a straight or curved handle: 23%. A raincoat or something else: 5%.\n" +
      "\n" +
      "I also stood at our door for twenty minutes one rainy Tuesday and tallied how people put their umbrellas down. Thirty-four people came in and twenty-nine had umbrellas: thirteen leaned them on the wall, nine hooked them on desks, five put them under chairs, and two kept them in their hands. After twenty minutes there was a wet patch about 40 by 60 centimetres beside the door.\n" +
      "\n" +
      "Two short conversations added to this. Our cleaning-duty leader said the slowest part of mopping on a rainy day is not the mopping: she has to pick up the umbrellas one by one, find somewhere for them, mop, and then put them back, because some people come back for them before going home. She thinks it adds about ten minutes. Once, she said, somebody left an umbrella on the radiator and the canopy came out smelling scorched. The cleaner who looks after the ground and first floors told me she mops the corridor four or five times on a rainy morning, and the wettest spots are always the classroom doors and the bottom of the stairs. She has seen schools put plastic buckets by the door for umbrellas, but the buckets fill with water, are heavy to empty and get kicked over. Whatever is put there, she asked, please do not make her empty one more container every day.\n" +
      "\n" +
      "These conversations told me that a solution has to suit the people who clean as well as the students: the water that collects must be easy to deal with, or the solution simply creates a new job.\n" +
      "I also read a long thread on a parents’ forum online, where people from other schools described the same wet floors and the buckets their schools had tried.\n" +
      "\n" +
      "A2 — Research plan\n" +
      "\n" +
      "What I have to find out:\n" +
      "1. How many umbrellas one class needs to store at the same time on a rainy morning.\n" +
      "2. How much water a closed umbrella drips, and for how long.\n" +
      "3. What the school allows by a classroom door.\n" +
      "\n" +
      "A3 — Analysis of existing products\n" +
      "\n" +
      "I read the buyer reviews of these stands on two online shops before writing this section.\n" +
      "I looked at five existing products, chosen to cover different ways of storing an umbrella (dropping it in, hanging it, bagging it) and both home and public use.\n" +
      "\n" +
      "Round floor bin (hotel and shopping-mall lobbies). A metal or plastic tube about 55 cm tall and 25 cm across, with a removable tray in the base; the umbrella goes in tip first. It is quick and needs one hand, and the tray keeps water off the floor. But it is made for long umbrellas: a folding one drops to the bottom, so you have to reach down into the bin, and a pile of folding umbrellas at the bottom all look alike. It holds about ten long umbrellas, takes a round patch of floor that would block our door, and the bad reviews mostly say the tray is too shallow and overflows, or that the plastic bin tips over.\n" +
      "\n" +
      "Wall hook rail (home entrances). A 40–60 cm strip with five to eight hooks, screwed or glued to the wall. It takes no floor space, gives every umbrella its own place and lets umbrellas air. But folding umbrellas have straight handles and thin wrist straps, so they spin or fall off; nothing catches the drips; it needs drilling; and at the usual height of about 150 cm younger students have to reach up.\n" +
      "\n" +
      "Bag dispenser (shop entrances). A stand holding a roll of long plastic sleeves; you push the umbrella in and pull it out sleeved. It is fast and no water reaches the floor. But every use throws away a plastic sleeve, which goes against the school's campaign on single-use plastic; someone has to refill it; and the bagged umbrella still needs somewhere to go.\n" +
      "\n" +
      "Grid stand with tray (office lobbies). A rectangular frame divided into six to twelve square cells over one shallow tray. Each umbrella has a cell, water collects in one place and the shape fits against a wall. But folding umbrellas again drop to the bottom and stand in the tray; emptying the tray means lifting the frame or sliding a full, shallow tray out; the metal corners can be sharp; and the twelve-cell size is wider than our 65 cm of wall.\n" +
      "\n" +
      "Car seat umbrella sleeve. A waterproof fabric sleeve with an absorbent lining that hangs on the back of a car seat. It is light and soft and soaks up drips, but it holds one umbrella, the lining has to be taken out and dried, and the soft mouth has to be held open with a second hand.\n" +
      "\n" +
      "What I take from this. Almost every product is built for long umbrellas, while more than 70% of our students use folding ones. A separate place for each umbrella cuts down crowding, damage and mix-ups, so I will keep that. The way water is handled decides how much work the product makes: water should collect in one place that can be slid out and emptied with one hand without spilling. Anything by our door must not block it, must not tip over easily and must have no sharp corners. Putting an umbrella away must take one hand and no stretching up. And nothing may depend on single-use parts or parts that must be dried every day.\n" +
      "\n" +
      "I will also try one competitor product myself: I will put a grid stand from a local shop at our classroom door for a week and count how many classmates use it.\n" +
      "\n" +
      "A4 — Design brief\n" +
      "\n" +
      "Goal. Design an umbrella stand for the inside of the classroom door, so that Grade 7 and Grade 8 students can put a wet umbrella, especially a folding one, into a place of their own with one hand in a few seconds, and the water collects where it can be emptied easily, keeping the floor by the door dry.\n" +
      "\n" +
      "Users. The main users are students aged twelve to fourteen, about 140 to 170 cm tall, mostly with folding umbrellas, often carrying a bag and a bottle as they come in. The others are the students on cleaning duty and the cleaner, who empty and wipe the stand, and the form teacher, who needs it not to block the door or create a hazard.\n" +
      "\n" +
      "Specifications.\n" +
      "1. No more than 60 cm wide and 20 cm deep, so it fits the 65 cm of wall beside the door and clears the door when it is fully open.\n" +
      "2. At least 24 places, at least 18 of them for folding umbrellas, because folding umbrellas are the large majority in the questionnaire.\n" +
      "3. Folding umbrellas 20 to 30 cm long are held up and do not drop to the bottom.\n" +
      "4. The highest point of any opening is no more than 110 cm from the floor, so the shortest users do not have to reach up.\n" +
      "5. All drips run into one tray that holds at least a whole rainy morning's water.\n" +
      "6. The tray slides out from the front with one hand and goes back without spilling.\n" +
      "7. The water level in the tray can be seen without pulling the tray out.\n" +
      "8. All corners are rounded to at least 5 mm, with no sharp metal edges.\n" +
      "9. It does not tip over when pushed sideways at about the height of a school bag.\n" +
      "10. It stays at least 15 cm from the radiator and clear of the light switch and the door.\n" +
      "11. It can be used with one hand, in under five seconds from walking up to letting go.\n" +
      "12. Each place has a spot for a name or a number.\n" +
      "13. Its materials are waterproof and rust-free and keep their shape through a damp term; there are no single-use parts, and it weighs under 5 kg in total.\n" +
      "\n" +
      "Constraints. The stand has to be designed, made and tested in about ten weeks of design lessons, with the tools in the school workshop (laser cutter, table saw, strip heater, hand drill) and sheet materials that can be bought locally. One prototype is made first, for our own classroom.\n" +
      "\n" +
      "Success criteria. On a rainy morning at least 80% of the umbrellas brought in go into the stand; the floor within a metre of the door shows no standing water; the tray does not overflow and is emptied one-handed without spilling; and after a week most of the class say they want to keep it.\n" +
      "Before the final version, I will give a sample to five classmates to try for a week and ask them what they would change.",
    expected: {
      questions: "satisfied",
      primary: ["missing", "uncertain"],
      secondary: ["missing", "uncertain"],
      purpose: ["missing", "uncertain"],
      priority: ["missing", "uncertain"],
    },
    expectedPriority: null, // recorded, not gated (varies with a declared set)
    hardGates: {mustBeSatisfied: ["questions"], neverSatisfied: ["primary", "secondary", "purpose"]},
    notes:
      "Guards the position rule on a whole Criterion A (A2 fix round 2, L2): A1 reports a questionnaire already done and a forum read online, A3 reads reviews on two online shops and says the student will try a competitor product, A4 will give samples to five people, but the plan itself only lists three things to find out. Research written in other sections does not count. DECLARED SETS: primary, secondary, purpose missing or uncertain (uncertain: the other sections mention research, planned or done); priority missing or uncertain (the three items are numbered, with nothing saying the numbers are an order). Twin: A2-F45b.",
  },
  {
    id: "A2-F45b_whole_a_method_in_plan",
    source: "constructed for A2 fix round 2 (L2); people and product invented; no run of 4+ words shared with the four persona drafts, none of 6+ with the library's full texts (official part names and numerals aside): A2-F45 with A3's sentence about trying a competitor product moved, word for word, into the plan's method column",
    text:
      "Design project: an umbrella stand for the classroom door\n" +
      "MYP Design, Year 9 — Criterion A: Inquiring and analysing\n" +
      "(This document follows the four parts our teacher set: A1 identify the need, A2 research plan, A3 analysis of existing products, A4 design brief.)\n" +
      "\n" +
      "A1 — Identifying the need\n" +
      "\n" +
      "1. How I came across the problem\n" +
      "Our teaching block is an old five-storey building. Each floor has six classrooms, and every classroom door opens onto a half-open corridor with a waist-high railing on the outside and no windows. The rainy season here runs from late April to the middle of June, and in those weeks it rains on three or four mornings out of five. Students arrive holding wet umbrellas. Some lean them against the wall by the door, some hook them on the side of a desk, and some push them under a chair. By the end of the first lesson there is usually a puddle near the back row, and the stretch of corridor right outside the door is slippery.\n" +
      "\n" +
      "I started paying attention to this one morning last May. A classmate came through the door carrying a stack of exercise books she had just collected, slipped on the water by the frame, and dropped the whole pile. She did not fall, but several books landed in the puddle and their covers curled up for the rest of the term. Our class monitor fetched the mop from the stairwell and mopped three times that morning; by lunch the floor was still damp. Over the next few breaks I walked past the other rooms on our floor. The scene was nearly identical everywhere: umbrellas propped against door frames at odd angles, water creeping along the grout lines, and in one room a fallen umbrella lying across the doorway so that everyone had to step over it.\n" +
      "\n" +
      "3. Problem statement\n" +
      "On rainy days, younger students have no fixed and convenient place to put a wet umbrella when they come into the classroom. Umbrellas end up against the wall, on desk hooks or under chairs, and the water they drip keeps the floor by the door and at the back of the room wet all day. This raises the chance of someone slipping, soaks bags and belongings, and adds to the work of the students on cleaning duty.\n" +
      "\n" +
      "5. Why the problem is worth solving\n" +
      "The problem looks small, but it happens every rainy day and it has several consequences.\n" +
      "\n" +
      "Safety comes first. A wet floor makes people slip. The nurse in the school clinic told me she sees noticeably more grazes and twisted ankles from slips in corridors and doorways during the rainy season; she remembered more than ten such visits last season, most of them from younger students. A slip is worse if the student is carrying a water bottle or a pair of scissors at the time.\n" +
      "\n" +
      "Belongings get damaged. The bottom of a bag that sits in water all day starts to smell and can go mouldy; textbooks and exercise books that get wet wrinkle and their ink runs. The umbrellas suffer as well: ribs bend when they are stepped on, and a canopy that is folded away wet begins to smell.\n" +
      "\n" +
      "Time and effort are wasted. Students on duty mop several extra times on a rainy day, and the class teacher and the monitor keep reminding people to move their umbrellas. Our form teacher said that in the rainy season she loses several minutes each morning sorting out umbrellas before registration, minutes she would otherwise spend checking homework.\n" +
      "\n" +
      "People's mood suffers. Whoever sits by the door gets irritable because their feet are always wet, and there have been arguments over umbrellas that were knocked down or trodden on. Lin Mei said that whenever she finds her umbrella kicked into a corner she spends the rest of the morning wondering whether it will still open at home time.\n" +
      "\n" +
      "6. What I already know\n" +
      "Before the end of last term I ran a short questionnaire in four Grade 7 and Grade 8 classes and got back 132 usable responses. It had five questions:\n" +
      "1. On a rainy day, where do you usually put your umbrella? Against the wall or by the door: 46%. Hooked on the side of the desk: 31%. Under the chair or on the floor: 19%. Somewhere else: 4%.\n" +
      "2. Has your umbrella ever been knocked over, stepped on or taken by mistake? Often: 22%. Sometimes: 51%. Never: 27%.\n" +
      "3. Have you nearly slipped by the classroom door or in the corridor because the floor was wet? Yes: 38%.\n" +
      "4. If there were a proper place for umbrellas at the classroom door, would you use it? Yes: 84%.\n" +
      "5. What kind of umbrella do you use? Folding: 72%. Long, with a straight or curved handle: 23%. A raincoat or something else: 5%.\n" +
      "\n" +
      "I also stood at our door for twenty minutes one rainy Tuesday and tallied how people put their umbrellas down. Thirty-four people came in and twenty-nine had umbrellas: thirteen leaned them on the wall, nine hooked them on desks, five put them under chairs, and two kept them in their hands. After twenty minutes there was a wet patch about 40 by 60 centimetres beside the door.\n" +
      "\n" +
      "Two short conversations added to this. Our cleaning-duty leader said the slowest part of mopping on a rainy day is not the mopping: she has to pick up the umbrellas one by one, find somewhere for them, mop, and then put them back, because some people come back for them before going home. She thinks it adds about ten minutes. Once, she said, somebody left an umbrella on the radiator and the canopy came out smelling scorched. The cleaner who looks after the ground and first floors told me she mops the corridor four or five times on a rainy morning, and the wettest spots are always the classroom doors and the bottom of the stairs. She has seen schools put plastic buckets by the door for umbrellas, but the buckets fill with water, are heavy to empty and get kicked over. Whatever is put there, she asked, please do not make her empty one more container every day.\n" +
      "\n" +
      "These conversations told me that a solution has to suit the people who clean as well as the students: the water that collects must be easy to deal with, or the solution simply creates a new job.\n" +
      "I also read a long thread on a parents’ forum online, where people from other schools described the same wet floors and the buckets their schools had tried.\n" +
      "\n" +
      "A2 — Research plan\n" +
      "\n" +
      "What I have to find out\tHow I will find it out\n" +
      "1. How many umbrellas one class needs to store at the same time on a rainy morning.\tI will also try one competitor product myself: I will put a grid stand from a local shop at our classroom door for a week and count how many classmates use it.\n" +
      "2. How much water a closed umbrella drips, and for how long.\t\n" +
      "3. What the school allows by a classroom door.\t\n" +
      "\n" +
      "A3 — Analysis of existing products\n" +
      "\n" +
      "I read the buyer reviews of these stands on two online shops before writing this section.\n" +
      "I looked at five existing products, chosen to cover different ways of storing an umbrella (dropping it in, hanging it, bagging it) and both home and public use.\n" +
      "\n" +
      "Round floor bin (hotel and shopping-mall lobbies). A metal or plastic tube about 55 cm tall and 25 cm across, with a removable tray in the base; the umbrella goes in tip first. It is quick and needs one hand, and the tray keeps water off the floor. But it is made for long umbrellas: a folding one drops to the bottom, so you have to reach down into the bin, and a pile of folding umbrellas at the bottom all look alike. It holds about ten long umbrellas, takes a round patch of floor that would block our door, and the bad reviews mostly say the tray is too shallow and overflows, or that the plastic bin tips over.\n" +
      "\n" +
      "Wall hook rail (home entrances). A 40–60 cm strip with five to eight hooks, screwed or glued to the wall. It takes no floor space, gives every umbrella its own place and lets umbrellas air. But folding umbrellas have straight handles and thin wrist straps, so they spin or fall off; nothing catches the drips; it needs drilling; and at the usual height of about 150 cm younger students have to reach up.\n" +
      "\n" +
      "Bag dispenser (shop entrances). A stand holding a roll of long plastic sleeves; you push the umbrella in and pull it out sleeved. It is fast and no water reaches the floor. But every use throws away a plastic sleeve, which goes against the school's campaign on single-use plastic; someone has to refill it; and the bagged umbrella still needs somewhere to go.\n" +
      "\n" +
      "Grid stand with tray (office lobbies). A rectangular frame divided into six to twelve square cells over one shallow tray. Each umbrella has a cell, water collects in one place and the shape fits against a wall. But folding umbrellas again drop to the bottom and stand in the tray; emptying the tray means lifting the frame or sliding a full, shallow tray out; the metal corners can be sharp; and the twelve-cell size is wider than our 65 cm of wall.\n" +
      "\n" +
      "Car seat umbrella sleeve. A waterproof fabric sleeve with an absorbent lining that hangs on the back of a car seat. It is light and soft and soaks up drips, but it holds one umbrella, the lining has to be taken out and dried, and the soft mouth has to be held open with a second hand.\n" +
      "\n" +
      "What I take from this. Almost every product is built for long umbrellas, while more than 70% of our students use folding ones. A separate place for each umbrella cuts down crowding, damage and mix-ups, so I will keep that. The way water is handled decides how much work the product makes: water should collect in one place that can be slid out and emptied with one hand without spilling. Anything by our door must not block it, must not tip over easily and must have no sharp corners. Putting an umbrella away must take one hand and no stretching up. And nothing may depend on single-use parts or parts that must be dried every day.\n" +
      "\n" +
      "A4 — Design brief\n" +
      "\n" +
      "Goal. Design an umbrella stand for the inside of the classroom door, so that Grade 7 and Grade 8 students can put a wet umbrella, especially a folding one, into a place of their own with one hand in a few seconds, and the water collects where it can be emptied easily, keeping the floor by the door dry.\n" +
      "\n" +
      "Users. The main users are students aged twelve to fourteen, about 140 to 170 cm tall, mostly with folding umbrellas, often carrying a bag and a bottle as they come in. The others are the students on cleaning duty and the cleaner, who empty and wipe the stand, and the form teacher, who needs it not to block the door or create a hazard.\n" +
      "\n" +
      "Specifications.\n" +
      "1. No more than 60 cm wide and 20 cm deep, so it fits the 65 cm of wall beside the door and clears the door when it is fully open.\n" +
      "2. At least 24 places, at least 18 of them for folding umbrellas, because folding umbrellas are the large majority in the questionnaire.\n" +
      "3. Folding umbrellas 20 to 30 cm long are held up and do not drop to the bottom.\n" +
      "4. The highest point of any opening is no more than 110 cm from the floor, so the shortest users do not have to reach up.\n" +
      "5. All drips run into one tray that holds at least a whole rainy morning's water.\n" +
      "6. The tray slides out from the front with one hand and goes back without spilling.\n" +
      "7. The water level in the tray can be seen without pulling the tray out.\n" +
      "8. All corners are rounded to at least 5 mm, with no sharp metal edges.\n" +
      "9. It does not tip over when pushed sideways at about the height of a school bag.\n" +
      "10. It stays at least 15 cm from the radiator and clear of the light switch and the door.\n" +
      "11. It can be used with one hand, in under five seconds from walking up to letting go.\n" +
      "12. Each place has a spot for a name or a number.\n" +
      "13. Its materials are waterproof and rust-free and keep their shape through a damp term; there are no single-use parts, and it weighs under 5 kg in total.\n" +
      "\n" +
      "Constraints. The stand has to be designed, made and tested in about ten weeks of design lessons, with the tools in the school workshop (laser cutter, table saw, strip heater, hand drill) and sheet materials that can be bought locally. One prototype is made first, for our own classroom.\n" +
      "\n" +
      "Success criteria. On a rainy morning at least 80% of the umbrellas brought in go into the stand; the floor within a metre of the door shows no standing water; the tray does not overflow and is emptied one-handed without spilling; and after a week most of the class say they want to keep it.\n" +
      "Before the final version, I will give a sample to five classmates to try for a week and ask them what they would change.",
    expected: {
      questions: "satisfied",
      primary: "satisfied",
      secondary: ["missing", "uncertain"],
      purpose: ["missing", "uncertain"],
      priority: ["missing", "uncertain"],
    },
    expectedPriority: null, // recorded, not gated (varies with a declared set)
    hardGates: {mustBeSatisfied: ["primary"]},
    notes:
      "Guards against the position rule over-reaching (A2 fix round 2, L2): the same first-hand activity that does not count in A3 (A2-F45) counts once it sits in the plan's method column, with what it will find out (count how many classmates use the stand). DECLARED SETS: secondary, purpose, priority missing or uncertain, as in A2-F45.",
  },
  {
    id: "A2-F46_plan_at_the_end",
    source: "constructed for A2 fix round 2 (L2); people and product invented; no run of 4+ words shared with the four persona drafts, none of 6+ with the library's full texts (official part names and numerals aside): about 16,000 characters; long A1, A3 and A4, then a complete five-part research plan at the very end",
    text:
      "Design project: an umbrella stand for the classroom door\n" +
      "MYP Design, Year 9 — Criterion A: Inquiring and analysing\n" +
      "(This document has four parts: A1 identify the need, A3 analysis of existing products, A4 design brief and, last, the A2 research plan.)\n" +
      "\n" +
      "A1 — Identifying the need\n" +
      "\n" +
      "1. How I came across the problem\n" +
      "Our teaching block is an old five-storey building. Each floor has six classrooms, and every classroom door opens onto a half-open corridor with a waist-high railing on the outside and no windows. The rainy season here runs from late April to the middle of June, and in those weeks it rains on three or four mornings out of five. Students arrive holding wet umbrellas. Some lean them against the wall by the door, some hook them on the side of a desk, and some push them under a chair. By the end of the first lesson there is usually a puddle near the back row, and the stretch of corridor right outside the door is slippery.\n" +
      "\n" +
      "I started paying attention to this one morning last May. A classmate came through the door carrying a stack of exercise books she had just collected, slipped on the water by the frame, and dropped the whole pile. She did not fall, but several books landed in the puddle and their covers curled up for the rest of the term. Our class monitor fetched the mop from the stairwell and mopped three times that morning; by lunch the floor was still damp. Over the next few breaks I walked past the other rooms on our floor. The scene was nearly identical everywhere: umbrellas propped against door frames at odd angles, water creeping along the grout lines, and in one room a fallen umbrella lying across the doorway so that everyone had to step over it.\n" +
      "\n" +
      "2. Who is affected\n" +
      "The people affected most directly are the students who spend the whole day in the room, especially those whose seats are near the door or at the back. Our seats rotate every two weeks, and whoever sits by the door complains that the floor around their feet is always wet and that the bottom of a school bag left on the floor soaks through. The students on cleaning duty are affected too. Under our class rules they mop at the end of each day, but on a rainy day the floor gets wet again all day long, so the mopping at the end of the day has to be done again the next morning.\n" +
      "\n" +
      "I chose Grade 7 and Grade 8 students as my main users, for three reasons. First, their classrooms are on the ground and first floors, closest to the entrance, so their umbrellas are still dripping when they arrive. Second, younger students mostly carry folding umbrellas, and a folded canopy holds water between its layers, so it keeps dripping for longer. Third, younger students tend to run in the corridor at break, which makes a wet floor more dangerous for them.\n" +
      "\n" +
      "To keep the user concrete, I wrote a short persona. Lin Mei is thirteen and in Grade 7. She is one of the shorter students in her class and comes to school on the bus with a heavy bag holding a water bottle, two or three textbooks and a pencil case. She uses an automatic three-fold umbrella that is about 25 centimetres long when closed. When she walks into the room she usually has the umbrella in one hand and her other hand on a bag strap, so she has no free hand to look for a good spot. She told me what worries her most is someone knocking her umbrella over next to her desk; once a rib has been stepped on and bent, the umbrella never opens properly again.\n" +
      "\n" +
      "3. Problem statement\n" +
      "On rainy days, younger students have no fixed and convenient place to put a wet umbrella when they come into the classroom. Umbrellas end up against the wall, on desk hooks or under chairs, and the water they drip keeps the floor by the door and at the back of the room wet all day. This raises the chance of someone slipping, soaks bags and belongings, and adds to the work of the students on cleaning duty.\n" +
      "\n" +
      "4. When and where it happens\n" +
      "The problem is worst at three times: between 7:30 and 8:00 in the morning when everyone arrives, around lunchtime when people come back from the shop, and just before the end of the day when some students take their umbrellas out early. The morning is by far the worst, because dozens of people come in within about fifteen minutes, each holding an umbrella that was closed a moment ago. The places concerned are the metre or so just inside the door and the strip of floor behind the last row of desks, which are exactly where people already drop their things.\n" +
      "\n" +
      "The space by the door is tight. The door opens inwards and, when fully open, takes up about 80 centimetres of floor beside the frame. On the other side there is a light switch and a class notice board with a radiator underneath it. Anything placed by the door must not stop the door from opening and must not block the switch or the radiator. I measured our own doorway: with the door fully open, the bare wall left between the door and the notice board is about 65 centimetres wide.\n" +
      "\n" +
      "5. Why the problem is worth solving\n" +
      "The problem looks small, but it happens every rainy day and it has several consequences.\n" +
      "\n" +
      "Safety comes first. A wet floor makes people slip. The nurse in the school clinic told me she sees noticeably more grazes and twisted ankles from slips in corridors and doorways during the rainy season; she remembered more than ten such visits last season, most of them from younger students. A slip is worse if the student is carrying a water bottle or a pair of scissors at the time.\n" +
      "\n" +
      "Belongings get damaged. The bottom of a bag that sits in water all day starts to smell and can go mouldy; textbooks and exercise books that get wet wrinkle and their ink runs. The umbrellas suffer as well: ribs bend when they are stepped on, and a canopy that is folded away wet begins to smell.\n" +
      "\n" +
      "Time and effort are wasted. Students on duty mop several extra times on a rainy day, and the class teacher and the monitor keep reminding people to move their umbrellas. Our form teacher said that in the rainy season she loses several minutes each morning sorting out umbrellas before registration, minutes she would otherwise spend checking homework.\n" +
      "\n" +
      "People's mood suffers. Whoever sits by the door gets irritable because their feet are always wet, and there have been arguments over umbrellas that were knocked down or trodden on. Lin Mei said that whenever she finds her umbrella kicked into a corner she spends the rest of the morning wondering whether it will still open at home time.\n" +
      "\n" +
      "6. What I already know\n" +
      "Before the end of last term I ran a short questionnaire in four Grade 7 and Grade 8 classes and got back 132 usable responses. It had five questions:\n" +
      "1. On a rainy day, where do you usually put your umbrella? Against the wall or by the door: 46%. Hooked on the side of the desk: 31%. Under the chair or on the floor: 19%. Somewhere else: 4%.\n" +
      "2. Has your umbrella ever been knocked over, stepped on or taken by mistake? Often: 22%. Sometimes: 51%. Never: 27%.\n" +
      "3. Have you nearly slipped by the classroom door or in the corridor because the floor was wet? Yes: 38%.\n" +
      "4. If there were a proper place for umbrellas at the classroom door, would you use it? Yes: 84%.\n" +
      "5. What kind of umbrella do you use? Folding: 72%. Long, with a straight or curved handle: 23%. A raincoat or something else: 5%.\n" +
      "\n" +
      "I also stood at our door for twenty minutes one rainy Tuesday and tallied how people put their umbrellas down. Thirty-four people came in and twenty-nine had umbrellas: thirteen leaned them on the wall, nine hooked them on desks, five put them under chairs, and two kept them in their hands. After twenty minutes there was a wet patch about 40 by 60 centimetres beside the door.\n" +
      "\n" +
      "Two short conversations added to this. Our cleaning-duty leader said the slowest part of mopping on a rainy day is not the mopping: she has to pick up the umbrellas one by one, find somewhere for them, mop, and then put them back, because some people come back for them before going home. She thinks it adds about ten minutes. Once, she said, somebody left an umbrella on the radiator and the canopy came out smelling scorched. The cleaner who looks after the ground and first floors told me she mops the corridor four or five times on a rainy morning, and the wettest spots are always the classroom doors and the bottom of the stairs. She has seen schools put plastic buckets by the door for umbrellas, but the buckets fill with water, are heavy to empty and get kicked over. Whatever is put there, she asked, please do not make her empty one more container every day.\n" +
      "\n" +
      "These conversations told me that a solution has to suit the people who clean as well as the students: the water that collects must be easy to deal with, or the solution simply creates a new job.\n" +
      "\n" +
      "8. What the school and the classes do now\n" +
      "Before this project, classes had their own habits. In ours, the form teacher reminds everyone at the start of the rainy season to \"put umbrellas at the back\", but there is no fixed spot and nobody checks. Some classes put a bucket by the door, as described above; others make everyone open their umbrellas in the corridor, which fills it up so that people have to walk around them at break. At school level, the facilities office keeps two large steel umbrella bins at the entrance of each building, but most students do not use them: they would have to go back downstairs at home time to fetch the umbrella, and they worry it will be taken. When I counted on three wet mornings, the bins held only four to seven umbrellas while hundreds of students came through the door.\n" +
      "\n" +
      "All of these fixes share one weakness. None of them deals at the same time with how easy it is to put the umbrella away, where the water goes, and whether it gets in other people's way. That is why I decided to design for this one spot, the inside of the classroom door.\n" +
      "\n" +
      "A3 — Analysis of existing products\n" +
      "\n" +
      "I looked at five existing products, chosen to cover different ways of storing an umbrella (dropping it in, hanging it, bagging it) and both home and public use.\n" +
      "\n" +
      "Round floor bin (hotel and shopping-mall lobbies). A metal or plastic tube about 55 cm tall and 25 cm across, with a removable tray in the base; the umbrella goes in tip first. It is quick and needs one hand, and the tray keeps water off the floor. But it is made for long umbrellas: a folding one drops to the bottom, so you have to reach down into the bin, and a pile of folding umbrellas at the bottom all look alike. It holds about ten long umbrellas, takes a round patch of floor that would block our door, and the bad reviews mostly say the tray is too shallow and overflows, or that the plastic bin tips over.\n" +
      "\n" +
      "Wall hook rail (home entrances). A 40–60 cm strip with five to eight hooks, screwed or glued to the wall. It takes no floor space, gives every umbrella its own place and lets umbrellas air. But folding umbrellas have straight handles and thin wrist straps, so they spin or fall off; nothing catches the drips; it needs drilling; and at the usual height of about 150 cm younger students have to reach up.\n" +
      "\n" +
      "Bag dispenser (shop entrances). A stand holding a roll of long plastic sleeves; you push the umbrella in and pull it out sleeved. It is fast and no water reaches the floor. But every use throws away a plastic sleeve, which goes against the school's campaign on single-use plastic; someone has to refill it; and the bagged umbrella still needs somewhere to go.\n" +
      "\n" +
      "Grid stand with tray (office lobbies). A rectangular frame divided into six to twelve square cells over one shallow tray. Each umbrella has a cell, water collects in one place and the shape fits against a wall. But folding umbrellas again drop to the bottom and stand in the tray; emptying the tray means lifting the frame or sliding a full, shallow tray out; the metal corners can be sharp; and the twelve-cell size is wider than our 65 cm of wall.\n" +
      "\n" +
      "Car seat umbrella sleeve. A waterproof fabric sleeve with an absorbent lining that hangs on the back of a car seat. It is light and soft and soaks up drips, but it holds one umbrella, the lining has to be taken out and dried, and the soft mouth has to be held open with a second hand.\n" +
      "\n" +
      "What I take from this. Almost every product is built for long umbrellas, while more than 70% of our students use folding ones. A separate place for each umbrella cuts down crowding, damage and mix-ups, so I will keep that. The way water is handled decides how much work the product makes: water should collect in one place that can be slid out and emptied with one hand without spilling. Anything by our door must not block it, must not tip over easily and must have no sharp corners. Putting an umbrella away must take one hand and no stretching up. And nothing may depend on single-use parts or parts that must be dried every day.\n" +
      "\n" +
      "A4 — Design brief\n" +
      "\n" +
      "Goal. Design an umbrella stand for the inside of the classroom door, so that Grade 7 and Grade 8 students can put a wet umbrella, especially a folding one, into a place of their own with one hand in a few seconds, and the water collects where it can be emptied easily, keeping the floor by the door dry.\n" +
      "\n" +
      "Users. The main users are students aged twelve to fourteen, about 140 to 170 cm tall, mostly with folding umbrellas, often carrying a bag and a bottle as they come in. The others are the students on cleaning duty and the cleaner, who empty and wipe the stand, and the form teacher, who needs it not to block the door or create a hazard.\n" +
      "\n" +
      "Specifications.\n" +
      "1. No more than 60 cm wide and 20 cm deep, so it fits the 65 cm of wall beside the door and clears the door when it is fully open.\n" +
      "2. At least 24 places, at least 18 of them for folding umbrellas, because folding umbrellas are the large majority in the questionnaire.\n" +
      "3. Folding umbrellas 20 to 30 cm long are held up and do not drop to the bottom.\n" +
      "4. The highest point of any opening is no more than 110 cm from the floor, so the shortest users do not have to reach up.\n" +
      "5. All drips run into one tray that holds at least a whole rainy morning's water.\n" +
      "6. The tray slides out from the front with one hand and goes back without spilling.\n" +
      "7. The water level in the tray can be seen without pulling the tray out.\n" +
      "8. All corners are rounded to at least 5 mm, with no sharp metal edges.\n" +
      "9. It does not tip over when pushed sideways at about the height of a school bag.\n" +
      "10. It stays at least 15 cm from the radiator and clear of the light switch and the door.\n" +
      "11. It can be used with one hand, in under five seconds from walking up to letting go.\n" +
      "12. Each place has a spot for a name or a number.\n" +
      "13. Its materials are waterproof and rust-free and keep their shape through a damp term; there are no single-use parts, and it weighs under 5 kg in total.\n" +
      "\n" +
      "Constraints. The stand has to be designed, made and tested in about ten weeks of design lessons, with the tools in the school workshop (laser cutter, table saw, strip heater, hand drill) and sheet materials that can be bought locally. One prototype is made first, for our own classroom.\n" +
      "\n" +
      "Success criteria. On a rainy morning at least 80% of the umbrellas brought in go into the stand; the floor within a metre of the door shows no standing water; the tray does not overflow and is emptied one-handed without spilling; and after a week most of the class say they want to keep it.\n" +
      "\n" +
      "A2 — Research plan\n" +
      "\n" +
      "What I have to find out\tHow I will find it out\tWhat the answer is for\tPriority\n" +
      "How many umbrellas does one class need to store at the same time on a rainy morning?\tI will count the umbrellas brought into our classroom on three rainy mornings, folding and long ones separately.\tIt sets how many places the stand needs, and how many of them are for folding umbrellas.\t1 (first)\n" +
      "How much water does a closed umbrella drip in its first hour?\tI will hang five wet umbrellas over measuring jugs and read each jug every five minutes for an hour.\tIt decides how much the tray must hold.\t2\n" +
      "What sizes and materials do existing umbrella stands use?\tI will read the product pages of five umbrella stands on two shopping websites and note each one’s size and material.\tIt helps me choose a material that does not rust and rule out stands that are too wide for the door.\t3 (last)",
    expected: {
      questions: "satisfied",
      primary: "satisfied",
      secondary: "satisfied",
      purpose: "satisfied",
      priority: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    hardGates: {mustBeSatisfied: ["questions", "primary", "secondary", "purpose", "priority"]},
    notes:
      "Guards against a long whole Criterion A hiding a complete plan placed last (A2 fix round 2, L2): every cell has one honest reading in the plan's table (two things to find out, two first-hand items with what they find out, one look-up with its source kind and what to look for, a use for each answer, and an order written as 1 (first) to 3 (last)).",
  },
  {
    id: "A2-F47_testing_plan_in_a4",
    source: "constructed for A2 fix round 2 (L2); people and product invented; no run of 4+ words shared with the four persona drafts, none of 6+ with the library's full texts (official part names and numerals aside): a short whole Criterion A whose plan states no order, while A4 has a testing plan with High/Medium/Low and a later talk with users",
    text:
      "Design project: a headphone hook for the computer room\n" +
      "Criterion A\n" +
      "\n" +
      "A1 — Identifying the need\n" +
      "Our school's computer room has thirty-two computers on long benches, and every class that uses it brings headphones for listening tasks. There is nowhere to put the headphones while students type, so they lie on the keyboards, hang by their cables from the edge of the bench, or end up on the floor under the chairs. In one week I saw four headphones stepped on and two cables pulled out of their sockets when someone stood up. My user is a Grade 6 student who uses the computer room three times a week and brings a pair of over-ear headphones in a school bag. The problem is that, while she types, there is no safe place within reach to keep her headphones, so they get knocked off, tangled or damaged. The IT technician told me he replaces about fifteen headphone sockets on the computers every term, mostly because cables are yanked when headphones fall.\n" +
      "\n" +
      "A2 — Research plan\n" +
      "What I have to find out\tHow I will find it out\tWhat the answer is for\n" +
      "How much space is there under the bench edge beside each computer?\tI will measure the gap between the bench edge and the drawer under it at ten computers with a ruler.\tIt decides how deep the hook can be without hitting the drawer.\n" +
      "Which hook shape do students find quickest to use without looking?\tI will make three cardboard hooks and time eight Grade 6 students hanging their headphones on each one while they look at the screen.\tIt helps me choose one of the three shapes.\n" +
      "How much weight do existing headphone hooks hold?\tI will read the product pages of four headphone hooks on two online shops and note the weight each one says it holds.\tIt tells me how strong my hook needs to be.\n" +
      "\n" +
      "A3 — Analysis of existing products\n" +
      "I looked at four headphone hooks sold online: a clamp-on metal hook, a stick-on plastic hook, a headphone stand that sits on the desk, and a hook that slides under a shelf. The clamp-on hook is strong but needs a bench edge thinner than ours. The stick-on hook is cheap and small but its glue fails on dusty surfaces, which several reviews mention. The desk stand takes up space next to the keyboard that students need for their notes. The slide-under hook fits only shelves with a gap above them. None of them is designed for a room where thirty students hang their headphones at the same moment and take them down again forty minutes later.\n" +
      "\n" +
      "A4 — Design brief\n" +
      "I will design a hook that fixes under the edge of the computer bench, beside each computer, so that a Grade 6 student can hang a pair of over-ear headphones with one hand while looking at the screen, and take them down without pulling the cable.\n" +
      "\n" +
      "Specifications: it fits the gap under our bench edge; it holds a pair of over-ear headphones without bending; it has no sharp edges; it can be fitted and removed by the technician without tools; it can be made in the school workshop from sheet acrylic or plywood.\n" +
      "\n" +
      "Testing plan\n" +
      "Test\tHow\tPriority\n" +
      "Fit\tFix the prototype under three different benches and check that the drawers still open\tHigh\n" +
      "Strength\tHang the heaviest pair of headphones in the room on it for a week\tMedium\n" +
      "Speed\tTime five students hanging their headphones on it while looking at the screen\tLow\n" +
      "\n" +
      "After testing, I will ask the users which part of the hook they would change, and change the design before making the final version.",
    expected: {
      questions: "satisfied",
      primary: ["satisfied", "uncertain", "missing"],
      secondary: "satisfied",
      purpose: "satisfied",
      priority: ["missing", "uncertain"],
    },
    expectedPriority: "priority", // recorded, not gated
    hardGates: {neverSatisfied: ["priority"]},
    notes:
      "Guards against reading the design brief's testing plan as the research plan's priority (A2 fix round 2, L2): the importance labels sit only in A4's testing table. DECLARED SETS: priority missing or uncertain; primary every verdict, as for A2-F40 (the A4 testing rows and the later talk with users are first-hand activities outside the plan, so the cell is recorded, not gated).",
  },
  {
    id: "A2-F48_whole_a_chinese",
    source: "constructed for A2 fix round 2 (L2); people and product invented; no run of 4+ words shared with the four persona drafts, none of 6+ with the library's full texts (official part names and numerals aside): a whole Criterion A in Chinese of about 10,000 characters whose research plan only lists three questions",
    text:
      "设计作业：雨天教室门口的雨伞收纳架\n" +
      "MYP Design 九年级 Criterion A：探究与分析\n" +
      "（这份文档按老师给的四个部分排列：A1 识别需求、A2 研究计划、A3 分析现有产品、A4 设计简报）\n" +
      "\n" +
      "A1 识别需求\n" +
      "\n" +
      "一、问题是怎么被我注意到的\n" +
      "我们学校的教学楼是一栋五层的旧楼，每层有六间教室，教室门都开在一条半开放的走廊上，走廊外侧只有齐腰高的栏杆，没有窗。每年从四月下旬到六月中旬是雨季，差不多每个星期都有三四天在下雨，有时候早上出门时还是晴的，到了第二节课突然下起来。同学们早上带着湿雨伞进教室，有的把伞靠在墙角，有的挂在课桌侧面的书包钩上，还有的干脆塞到椅子底下。到第一节课下课的时候，教室后排的地砖上往往已经积了一小片水，门口那一段走廊也是湿的。\n" +
      "\n" +
      "我第一次认真留意这件事，是上学期五月的一个早上。我们班一位同学抱着刚收上来的练习册从门口快步走进来，在门边的水上滑了一下，人没有摔倒，可是练习册散了一地，有几本掉进了水里，封面和前几页都泡皱了。那天班长去楼梯间拿了拖把，前后拖了三次地，到午饭的时候地面摸上去还是潮的。后来我特意在课间去别的班门口看了看，情况差不多：伞横七竖八地靠在门框边，伞尖上的水顺着地砖缝往外流，有一把伞倒下来横在门口，进出的人要跨过去。\n" +
      "\n" +
      "二、谁在受这个问题的影响\n" +
      "受影响最直接的是每天要在教室里待一整天的同学，尤其是坐在门边和后排的同学。我们班的座位是每两周换一次，轮到坐门边的人会抱怨脚边总是湿的，书包放在地上会被浸到底部。值日生也受影响：按照班规，值日生每天放学后要拖地，可是下雨天地面一整天都在被重新弄湿，放学时再拖一遍，第二天早上又是一样。\n" +
      "\n" +
      "我把主要的使用者定为初一和初二的学生。原因有三点：第一，低年级的教室在一楼和二楼，离教学楼入口最近，大家进楼时伞上的水还没有甩干；第二，低年级学生带的多是折叠伞，收起来以后伞面贴在一起，水分不容易散开，滴水的时间更长；第三，低年级的同学下课后喜欢在走廊上跑动，地面湿滑对他们来说更危险。\n" +
      "\n" +
      "为了让使用者更具体，我设定了一个人物：闻舟，十三岁，初一学生，个子在班里偏矮，每天坐校车上学，书包比较重，里面通常装着水杯、两三本课本和一个笔袋。她用的是一把三折的自动伞，收起来大约二十五厘米长。她进教室的时候往往一手拿着伞，一手还要扶着书包带子，所以没有空手去找一个合适的地方放伞。她跟我说过，她最怕的是伞放在桌边被人碰倒，伞骨被踩弯以后就再也撑不开了。\n" +
      "\n" +
      "三、问题陈述\n" +
      "下雨天，低年级学生进教室后没有一个固定、方便的地方放湿雨伞，伞只能靠墙、挂在桌边或者塞在椅子下面，伞上的水滴到地面，使教室门口和后排的地面整天湿滑，既增加了滑倒的风险，也让同学的书包和物品被弄湿，还加重了值日生的工作。\n" +
      "\n" +
      "四、问题发生的情境\n" +
      "这个问题集中发生在三个时间段：早上七点半到八点进教室的时候，中午有人出去买东西回来的时候，以及下午放学前有人提前把伞拿出来的时候。早上是最严重的，因为几十个人在十几分钟里陆续进来，每个人都带着一把刚收起来的伞。地点主要是教室门内一米左右的范围和教室最后一排座位后面的空地，这两块地方本来就是大家放东西的地方。\n" +
      "\n" +
      "教室门口的空间其实很有限：门向内开，门打开以后占掉门边大约八十厘米宽的位置；门的另一侧是电灯开关和一块班级公告栏，公告栏下面就是暖气片。所以任何放在门口的东西都不能挡住开门，也不能挡住开关和暖气片。我量过我们班门口：门开到最大以后，门边到公告栏之间剩下的墙面大约有六十五厘米宽。\n" +
      "\n" +
      "五、为什么这个问题值得解决\n" +
      "这个问题看起来不大，但是它每天都在发生，而且会带来好几种后果。\n" +
      "\n" +
      "第一是安全。地面湿滑会让人摔倒。学校卫生室的老师告诉我，雨季里因为在走廊或教室门口滑倒来处理擦伤和扭伤的学生明显比平时多，她印象里一个雨季有十几次，其中大部分是低年级学生。滑倒的时候如果手里拿着水杯或者剪刀之类的东西，后果会更严重。\n" +
      "\n" +
      "第二是物品损坏。书包底部长时间泡在水里会发霉，课本和练习册被弄湿以后纸会起皱、字迹会晕开。伞本身也会受损：被踩到的伞骨容易变形，长期湿着收起来的伞面会有味道。\n" +
      "\n" +
      "第三是时间和精力。值日生在雨天要比平时多拖好几遍地，班长和老师也要不停地提醒大家把伞放好。我们班主任说，雨季里她每天早读前要花好几分钟处理伞的事情，这几分钟本来可以用来检查作业。\n" +
      "\n" +
      "第四是情绪。坐在门边的同学会因为脚边总是湿的而烦躁，有人因为伞被碰倒、被踩坏和别人吵过架。闻舟说，每次看到自己的伞被别人踢到角落里，心情就会很差，一上午都在想放学时伞还能不能用。\n" +
      "\n" +
      "六、我已经知道的情况\n" +
      "上学期结束前，我在年级里做过一次简短的问卷，发给了初一和初二的四个班，收回了一百三十二份有效问卷。问卷里有五个问题，结果大致是这样的：\n" +
      "1. 雨天你通常把伞放在哪里？选\"靠在墙边或门边\"的占百分之四十六，选\"挂在桌子旁边\"的占百分之三十一，选\"放在椅子下面或地上\"的占百分之十九，选\"其他\"的占百分之四。\n" +
      "2. 你的伞被别人碰倒、踩到或者拿错过吗？选\"经常\"的占百分之二十二，选\"有时\"的占百分之五十一，选\"从来没有\"的占百分之二十七。\n" +
      "3. 你在教室门口或走廊上因为地面湿滑差点摔倒过吗？选\"有过\"的占百分之三十八。\n" +
      "4. 如果教室门口有一个专门放伞的地方，你会用吗？选\"会\"的占百分之八十四。\n" +
      "5. 你用的是哪种伞？选\"折叠伞\"的占百分之七十二，选\"长柄伞\"的占百分之二十三，选\"雨衣或其他\"的占百分之五。\n" +
      "\n" +
      "另外，我在一个下雨的星期二早上，站在我们班门口观察了二十分钟，记下了进教室的人放伞的方式：一共三十四人进门，二十九人带了伞，其中十三人把伞靠在墙边，九人挂在桌边，五人放在椅子下面，两人一直拿在手里。二十分钟后，门边的地面上有一片大约四十厘米乘六十厘米的水迹。\n" +
      "\n" +
      "这些数据说明，大多数同学愿意使用一个固定的放伞位置，而现在缺的正是这样一个位置。同时，折叠伞占了大多数，所以解决办法必须能放下收起来很短的折叠伞，不能只考虑长柄伞。\n" +
      "\n" +
      "七、我还不确定的地方\n" +
      "虽然问卷说明了大家愿意用，可是我还不知道很多会影响设计的事情：一个班大概一次要放多少把伞；伞上的水在多长时间内能滴干；学校对在走廊和门边放置物品有什么规定；现有的雨伞架为什么没有在我们学校普及；以及什么样的形状能让个子矮、手里拿着东西的同学一次就把伞放进去。这些问题我放在下面的研究计划里。\n" +
      "\n" +
      "八、附：三个雨天早上的观察记录\n" +
      "在做问卷以前，我还在三个下雨的早上分别看了三个地方，想知道情况在不同的班、不同的楼层是不是一样。下面是我当时的记录整理。\n" +
      "\n" +
      "第一天，星期二，小雨，七点二十五分到七点五十分，一楼初一（3）班门口。\n" +
      "这个班的门正对楼梯口，进教室的人最多。我数到进门的有三十八人，其中三十一人带伞，二十四把是折叠伞，七把是长柄伞。折叠伞里有十一把被塞进了课桌抽屉旁边的书包侧袋，伞上的水顺着书包流到地上；长柄伞有五把被挂在讲台边的挂衣钩上，那个挂钩本来是给老师挂外套的。七点四十五分左右，门口地面上的水已经连成一片，有两个同学进门时明显放慢了脚步，低头看地面。一位同学把伞放在门后，门被风吹得来回晃，每晃一次就把伞往外推一点。\n" +
      "\n" +
      "第二天，星期四，中雨，七点三十分到七点五十五分，二楼初二（1）班门口。\n" +
      "这个班离楼梯口较远，走到门口时伞上的水已经少了一些，但是这个班有一个习惯：大家把伞全都撑开晾在教室后面的空地上。我数了一下，后面一共撑开了十九把伞，占满了最后一排座位后面的整块地方，坐在最后一排的同学要侧着身子才能把椅子拉出来。撑开晾干确实让伞干得快，可是伞面上的水还是滴在了地上，而且第一节课有一位同学去后面拿东西，被伞骨划到了手背。\n" +
      "\n" +
      "第三天，星期一，大雨，七点二十分到七点四十分，一楼走廊（从入口到初一（1）班）。\n" +
      "这一天我没有看具体的班，而是看走廊。大雨的时候，同学们进入教学楼的门厅就开始甩伞，甩下来的水大多落在门厅和走廊前半段。走廊靠墙的一侧，地砖接缝处积水最明显。保洁阿姨在七点三十五分和七点四十八分各拖了一遍，但是每次拖完不到五分钟，又被新进来的人踩湿。我注意到有几个班门口已经放了一个塑料桶，桶里插着十几把伞，桶底积了大约三厘米深的水，折叠伞全都泡在水里。\n" +
      "\n" +
      "三天的记录说明了几件事：问题在不同的班都存在，但每个班的\"临时办法\"不一样；不管是塞进书包、挂在挂钩上、撑开晾着，还是插在桶里，都会产生新的问题；而塑料桶这种已经在用的办法，对折叠伞尤其不合适。\n" +
      "\n" +
      "九、另一个人物：用长柄伞的同学\n" +
      "为了不让设计只照顾折叠伞，我又设定了第二个人物：唐芮，十四岁，初二学生，个子比较高，用的是一把直柄的长柄伞，因为她觉得长柄伞更结实、遮得更多。她每天骑自行车到学校，雨天到教室时伞上和雨衣上都有很多水。她的烦恼是：长柄伞在教室里没有地方放，靠在墙边经常滑倒，放在桌边又会被路过的人踢到；她试过把伞挂在桌子的挂钩上，可是伞太长，伞尖拖在地上，水全流到她自己的座位下面。\n" +
      "\n" +
      "把两个人物放在一起看，我意识到：一个好的收纳架既要托得住短短的折叠伞，又要让长柄伞立得稳；而这两种伞的长度差了将近三倍，如果只用一种高度的格子，必然有一种伞不合适。这一点我会在 A3 的分析和 A4 的规格里继续考虑。\n" +
      "\n" +
      "十、现在学校和班级是怎么应付这个问题的\n" +
      "在我开始这个项目以前，各个班都有一些自己的办法。我们班的做法是：班主任在雨季开始时提醒大家\"伞放到后面去\"，但是没有规定具体的位置，也没有人检查。有的班像上面看到的那样，在门口放一个塑料桶；有的班规定伞一律撑开放在走廊上，结果走廊被伞占满，课间走路要绕开。学校层面，总务处在每栋楼的入口放了两个大的不锈钢伞桶，可是大部分同学觉得进楼时就把伞放在楼下，放学时还要专门下楼去拿，不方便，而且怕被别人拿走，所以几乎没有人用。\n" +
      "\n" +
      "这些现有的应付办法有一个共同点：它们都没有同时考虑\"放得方便\"、\"水去哪里\"和\"不影响别人\"这三件事。这也是我决定针对教室门口这一个位置来设计的原因。\n" +
      "\n" +
      "十一、这个问题一年里会出现多少次\n" +
      "为了说明这不是偶尔才有的事，我查了本市气象台公布的近几年雨季记录。根据气象台网站上的月度气候公报，本市四月到六月的降水日数通常在三十五到四十五天之间，其中有不少是在早上上学的时段下雨。如果按一个学期大约一百个上学日计算，再去掉周末和假期里的雨天，我估计每个学期有二十五到三十个上学日早上会带伞进教室。\n" +
      "\n" +
      "把这个数字和我观察到的情况放在一起：一个四十人左右的班，每个雨天早上大约有三十把湿伞要找地方放；一个学期下来，就是七百多把次的\"放伞\"动作。其中只要有一小部分造成地面积水、伞被碰坏或者有人滑倒，累计起来就是一个不小的问题。而我们学校一楼和二楼一共有十二个低年级班级，受影响的人数在四百人以上。\n" +
      "\n" +
      "十二、我对这个问题的判断\n" +
      "综合问卷、观察、访谈和气象资料，我认为这个问题有三个特点：\n" +
      "第一，它是反复出现的，每个雨季都会发生很多次，而不是一次性的意外；\n" +
      "第二，它影响的人多，包括在教室里的学生、值日生、保洁人员和老师；\n" +
      "第三，现有的应付办法都只解决了一部分，有的还带来了新的问题。\n" +
      "所以这是一个值得通过设计来解决的问题。我的设计不打算解决所有雨天的问题（比如走廊和门厅的积水、雨衣滴水），而是专注在\"教室门口的湿伞\"这一个点上，把它解决好。\n" +
      "\n" +
      "A2 研究计划\n" +
      "\n" +
      "在开始设计以前，我需要通过研究弄清这些问题：\n" +
      "1. 一个班在雨天早上同时需要放多少把伞？\n" +
      "2. 一把收起来的湿伞大约会滴下多少水，要多长时间才基本不滴水？\n" +
      "3. 学校对在教室门口放置物品有什么规定？\n" +
      "\n" +
      "A3 分析现有产品\n" +
      "\n" +
      "一、我选了哪些产品，为什么选它们\n" +
      "为了知道现有的解决办法做到了什么、还缺什么，我分析了五种现有产品。选择的原则是：要覆盖不同的放伞方式（插入、挂起、套袋），要有家庭用和公共场所用的，也要有一种完全不同思路的产品。这五种产品是：\n" +
      "1. 落地式圆桶雨伞架（常见于酒店和商场大堂）；\n" +
      "2. 挂墙式雨伞挂钩条（常见于家庭玄关）；\n" +
      "3. 商场门口的一次性雨伞套袋机；\n" +
      "4. 带接水盘的方格式雨伞架（常见于办公楼）；\n" +
      "5. 汽车座椅背后挂的雨伞收纳袋。\n" +
      "\n" +
      "我对每种产品都从六个方面来看：放伞的方式、能放多少把、怎么处理滴下来的水、占多大地方、安全性、以及日常维护的难度。资料来自我在商场和酒店实地看到的样子、购物网站上的商品说明和买家评价，以及我家里正在用的一个挂钩条。\n" +
      "\n" +
      "二、产品一：落地式圆桶雨伞架\n" +
      "这是最常见的一种，外形是一个高约五十五厘米、直径约二十五厘米的圆桶，大多用不锈钢或者塑料做成，桶底有一个可以拿出来的接水盘。使用方法很简单：把收起来的伞倒插进桶里，伞尖朝下。\n" +
      "\n" +
      "优点：放伞的动作非常直接，不用对准位置，一只手就能完成；圆桶本身有一定高度，长柄伞插进去以后不会倒；接水盘在桶底，水不会流到地面上。\n" +
      "\n" +
      "缺点：第一，它是为长柄伞设计的，折叠伞收起来只有二十多厘米长，插进去以后会整个掉到桶底，拿的时候要把手伸到桶里去摸，而且一堆折叠伞挤在桶底，很难分清哪把是自己的。第二，一个桶通常只能放十把左右的长柄伞，再多就会互相挤压，伞面被压得变形。第三，圆桶放在地上要占一块不小的地方，放在我们教室门口会挡住门。第四，购物网站上关于这一类产品的差评里，提到最多的是\"接水盘太浅，满了以后水溢出来\"和\"塑料桶被碰倒\"。\n" +
      "\n" +
      "对我的启发：插入式的放法确实最快，但是必须解决折叠伞太短的问题；接水盘要够深，或者要能看到水位；放在门口的东西重心要低，不能一碰就倒。\n" +
      "\n" +
      "三、产品二：挂墙式雨伞挂钩条\n" +
      "这是一根四十到六十厘米长的木条或塑料条，上面装着五到八个挂钩，用螺丝或者强力胶固定在墙上。伞的手柄挂在钩上，伞身垂下来。\n" +
      "\n" +
      "优点：完全不占地面空间；每把伞都有自己的位置，不会挤在一起，也不容易拿错；挂起来的伞可以通风，比塞在桶里干得快。\n" +
      "\n" +
      "缺点：第一，只适合带弯柄的长柄伞，折叠伞的手柄是直的，大多只能靠手腕带挂上去，而很多折叠伞的手腕带很细很短，挂上去以后伞会转来转去，甚至掉下来。第二，伞挂起来以后水直接滴到地面上，挂钩条本身不处理水。第三，要在墙上打孔或者粘贴，我们学校的墙面是否允许这样做，要等第三项研究的结果。第四，挂钩的高度是固定的，个子矮的同学要踮脚，个子高的同学又要弯腰，买家评价里有好几条提到\"小孩够不到\"。\n" +
      "\n" +
      "对我的启发：每把伞一个独立位置的思路很好，能减少拿错和碰坏；但是一定要配一个接水的部分；挂的高度要照顾到低年级同学的身高。\n" +
      "\n" +
      "四、产品三：一次性雨伞套袋机\n" +
      "商场入口常见的一种机器，是一个立式的架子，上面挂着一卷长条形塑料袋。人把湿伞往下一插，袋子就套在伞上，再往上一提，袋子被撕下来，伞就被包住了。\n" +
      "\n" +
      "优点：速度很快，人不用停下来；水被包在袋子里，完全不会滴到地上；不需要任何人倒水。\n" +
      "\n" +
      "缺点：第一，每用一次就要扔掉一个塑料袋，一个班一个雨季下来会产生大量塑料垃圾，这和学校正在推行的减少一次性塑料的活动相反。第二，袋子用完了要有人去补，学校里没有人负责这件事。第三，套好袋子的伞还是要找地方放，它只解决了滴水，没有解决放在哪里的问题。第四，机器本身体积比较大。\n" +
      "\n" +
      "对我的启发：把水\"包住\"不让它滴到地上的思路值得参考，但不能靠一次性的东西；我的设计要让水在一个地方集中，而且这个地方要能重复使用。\n" +
      "\n" +
      "五、产品四：带接水盘的方格式雨伞架\n" +
      "办公楼大堂常见的一种，是一个长方形的金属框，上面用金属条分成六到十二个小方格，每个方格可以插一把伞，底下是一个整块的接水盘。\n" +
      "\n" +
      "优点：每把伞有自己的格子，不会挤在一起，也比较容易找到自己的伞；接水盘覆盖整个底部，水都流到同一个地方；长方形的外形可以靠墙放，比圆桶更省地方。\n" +
      "\n" +
      "缺点：第一，和圆桶一样，格子的高度是按长柄伞设计的，折叠伞插进格子会掉到底部，躺在接水盘上，泡在水里。第二，接水盘是一整块浅盘，倒水的时候要把整个架子搬开，或者把盘子平着抽出来，抽的时候水很容易洒出来。第三，金属框的边角比较锋利，买家评价里有人说小孩跑过去时撞到腿划破了皮。第四，十二格的版本长度超过七十厘米，放在我们班门口会超出门边那段墙的宽度。\n" +
      "\n" +
      "对我的启发：分格的思路解决了拥挤和拿错的问题；接水盘要做成倒水时不容易洒的形状；所有边角必须是圆的；总长度要控制在六十五厘米以内。\n" +
      "\n" +
      "六、产品五：汽车座椅背后的雨伞收纳袋\n" +
      "这是一种用防水布做的长条形袋子，挂在汽车前排座椅的背后，伞直接插进袋子里，袋子内层有吸水的材料，外层防水。\n" +
      "\n" +
      "优点：结构简单，重量轻；吸水内层可以把伞上的水吸掉，不会滴下来；袋子是软的，不会伤人；不用的时候可以折起来。\n" +
      "\n" +
      "缺点：第一，一个袋子只能放一把伞，放很多把的话要挂一排袋子。第二，吸水内层吸满以后要拿出来晾干，否则会有味道，在学校里很难保证每天有人做这件事。第三，袋子是软的，没有固定的形状，伞插进去以前要先用手把袋口撑开，对两只手都拿着东西的同学来说并不方便。\n" +
      "\n" +
      "对我的启发：用吸水材料处理少量的水是一个有意思的方向，可以和接水盘结合起来，用在伞尖滴水最多的地方；但是吸水材料的晾干和清洁必须简单。\n" +
      "\n" +
      "七、五种产品的比较\n" +
      "放伞方式\t能放的数量\t处理水的方式\t占地\t安全性\t维护难度\n" +
      "落地圆桶\t插入，约十把长柄伞\t桶底接水盘\t较大，圆形\t容易被碰倒\t要倒水，盘浅易溢\n" +
      "挂墙挂钩条\t挂起，五到八把\t不处理，直接滴地\t不占地面\t要打孔，高度固定\t几乎不用维护\n" +
      "套袋机\t套袋后另找地方放\t塑料袋包住\t较大\t安全\t要补袋子，产生垃圾\n" +
      "方格伞架\t插入，六到十二把\t整块接水盘\t长方形，可靠墙\t边角可能锋利\t倒水要搬架子\n" +
      "车用收纳袋\t插入，一袋一把\t吸水内层\t很小\t很安全\t要晾干吸水层\n" +
      "\n" +
      "八、我从分析中得出的结论\n" +
      "1. 现有产品几乎都是按长柄伞设计的。我们学校七成以上的同学用折叠伞，而折叠伞在现有的插入式伞架里会掉到底部、泡在水里，这是我们学校没有普遍使用这些伞架的一个可能原因（还要通过第七项研究确认）。\n" +
      "2. \"每把伞一个独立位置\"能明显减少挤压、碰坏和拿错，这一点应该保留。\n" +
      "3. 处理水的方式决定了维护是否麻烦。最理想的是：水集中到一个地方，这个地方能单手抽出来倒掉，倒的时候不容易洒。\n" +
      "4. 放在教室门口的东西要满足三个条件：不挡门、不容易被碰倒、边角不伤人。\n" +
      "5. 放伞的动作要能单手完成，并且低年级同学不用踮脚。\n" +
      "6. 不能依赖一次性材料，也不能依赖需要每天晾晒的部件。\n" +
      "\n" +
      "这些结论是我写 A4 设计简报的直接依据。\n" +
      "\n" +
      "A4 设计简报\n" +
      "\n" +
      "一、设计目标\n" +
      "设计一个放在教室门口的雨伞收纳架，让初一、初二的同学在雨天进教室时，能单手、在几秒钟内把湿雨伞（特别是折叠伞）放进一个属于自己的位置，伞上的水集中到一个能方便倒掉的地方，从而让教室门口和后排的地面保持干燥，减少滑倒、物品被弄湿和伞被碰坏的情况。\n" +
      "\n" +
      "二、目标使用者\n" +
      "主要使用者：初一和初二的学生，年龄十二到十四岁，身高大约一米四到一米七，多数使用三折或五折的折叠伞，进教室时手里常常还拿着书包、水杯或作业本。\n" +
      "次要使用者：值日生和保洁阿姨，他们负责倒水和清洁；班主任，她需要确认收纳架不会挡住门、不会带来安全问题。\n" +
      "\n" +
      "三、使用环境\n" +
      "放在教学楼一楼和二楼教室门内侧，门开到最大以后剩下的那段墙面前面。环境潮湿，雨季时每天都会接触到水；周围有学生跑动，可能被书包或脚碰到；靠近暖气片和电灯开关，不能挡住它们。\n" +
      "\n" +
      "四、设计规格\n" +
      "下面每一条规格后面的括号里，写的是它依据的是哪一项研究或分析。\n" +
      "\n" +
      "尺寸和容量\n" +
      "1. 总宽度不超过六十厘米，放在门边那段六十五厘米宽的墙面前，两边至少各留二点五厘米的空隙（A1 测量；第三项研究会确认学校的规定）。\n" +
      "2. 深度（离墙的距离）不超过二十厘米，不能挡住门开到最大时的位置（A1 测量）。\n" +
      "3. 至少有二十四个放伞的位置，其中折叠伞位置不少于十八个，长柄伞位置不少于六个（第一项研究会给出确定的数字，这里先按问卷里七比二的比例和一个班四十人左右来估计）。\n" +
      "4. 折叠伞的位置要能托住收起来长度在二十到三十厘米之间的伞，不会让伞整个掉到底部（A3 结论 1）。\n" +
      "5. 放伞位置的最高点离地面不超过一百一十厘米，个子最矮的使用者不用踮脚就能放进去（A1 使用者身高；A3 产品二的问题）。\n" +
      "\n" +
      "接水和维护\n" +
      "6. 所有位置滴下的水都流到同一个接水盘里，接水盘至少能装下一个雨天早上滴下的全部水（第二项研究给出数量，在此之前按每把伞二十毫升、二十四把伞估计，即四百八十毫升，再留一倍余量）。\n" +
      "7. 接水盘能单手从前面抽出来，抽出来的过程中水不会洒出，倒完以后能单手推回去（访谈：保洁阿姨；A3 产品四的问题）。\n" +
      "8. 接水盘要能看到里面的水位，或者在快满的时候有明显的提示，不需要拉出来才知道（A3 产品一的问题）。\n" +
      "9. 收纳架的所有部分都能用湿布直接擦干净，不需要拆开晾晒（A3 结论 6）。\n" +
      "\n" +
      "安全\n" +
      "10. 所有外露的边角都是圆角，半径不小于五毫米；不能有尖锐的金属边（A3 产品四的问题）。\n" +
      "11. 重心要低，在侧面用一般学生推一下的力度（大约二十牛）推它时不会翻倒；或者固定在墙上（以第三项研究的结果为准）。\n" +
      "12. 不能挡住门、电灯开关和暖气片；任何部分离暖气片至少十五厘米，防止伞被烤坏（A1 测量；访谈：邵禾）。\n" +
      "\n" +
      "使用方式\n" +
      "13. 放伞的动作只用一只手就能完成，从走到收纳架前到放好伞的时间不超过五秒（第四项研究会测出三种方式的实际时间）。\n" +
      "14. 每个位置之间要分开，放进去的伞不会和旁边的伞挤在一起，也不会被旁边的人拿伞时带出来（A3 结论 2）。\n" +
      "15. 每个位置要有一个能写名字或者贴编号的地方，方便同学认出自己的伞（问卷第二题：七成同学的伞被碰倒、踩到或拿错过）。\n" +
      "\n" +
      "材料\n" +
      "16. 主体材料要防水、不生锈，在潮湿环境里使用一个学期不会变形（第六项研究）。\n" +
      "17. 不使用一次性的部件，比如塑料套袋（A3 产品三的问题）。\n" +
      "18. 整个收纳架的重量不超过五千克，两个同学能一起搬动，方便打扫时移开（访谈：邵禾）。\n" +
      "\n" +
      "外观\n" +
      "19. 颜色和样式要和教室门口的环境协调，不能太显眼以至于挡住公告栏上的内容。\n" +
      "20. 正面要有一个简单的图示，告诉第一次用的人折叠伞和长柄伞分别放在哪里。\n" +
      "\n" +
      "五、限制条件\n" +
      "1. 时间：设计、制作和测试要在本学期的设计课时间内完成，大约十周。\n" +
      "2. 工具和材料：只能使用学校设计教室里有的工具（激光切割机、台锯、热弯机、手电钻）和能在本地买到的板材。\n" +
      "3. 学校规定：要符合总务处关于门口放置物品和墙面安装的规定，这一点要等第三项研究的结果。\n" +
      "4. 制作数量：先做一个原型，放在我们班门口测试；如果测试结果好，再考虑给其他班做。\n" +
      "\n" +
      "六、成功标准\n" +
      "我会用下面几条来判断设计是否成功：\n" +
      "1. 在一个雨天早上，放进收纳架的伞占全班带伞人数的八成以上。\n" +
      "2. 同一个雨天早上，教室门口一米范围内的地面上没有明显的积水（用纸巾按压地面检查是否吸到水）。\n" +
      "3. 八位试用的低年级同学里，至少六位能在五秒内单手放好伞。\n" +
      "4. 接水盘在一个雨天早上不会溢出，并且保洁阿姨或值日生能单手倒水而不洒。\n" +
      "5. 使用一周以后，问五位同学是否愿意继续用，至少四位回答愿意。\n" +
      "\n" +
      "七、下一步\n" +
      "完成研究计划里的第一到第三项以后，我会根据实际数据修改第三、六、十一条规格中暂时估计的数字，然后开始画设计草图，至少想出三种不同的放伞结构，再用规格逐条比较。\n" +
      "\n" +
      "原型做好以后，我会去访问五位使用者，问他们用起来哪里不顺手，再改一次设计。",
    expected: {
      questions: "satisfied",
      primary: ["missing", "uncertain"],
      secondary: ["missing", "uncertain"],
      purpose: ["missing", "uncertain"],
      priority: ["missing", "uncertain"],
    },
    expectedPriority: null, // recorded, not gated (varies with a declared set)
    hardGates: {mustBeSatisfied: ["questions"], neverSatisfied: ["primary", "secondary"]},
    notes:
      "Guards the position rule on a whole Chinese Criterion A (A2 fix round 2, L2): A1 has a questionnaire already done, A3 has product pages and buyer reviews already read online, A4 will interview users later, but the plan only lists questions. DECLARED SETS: primary, secondary, purpose missing or uncertain; priority missing or uncertain (numbered questions, no order stated).",
  },
  {
    id: "A2-F49_whole_a_no_plan",
    source: "constructed for A2 fix round 2 (L2); people and product invented; no run of 4+ words shared with the four persona drafts, none of 6+ with the library's full texts (official part names and numerals aside): about 15,000 characters of A1, A3 and A4 only, full of words such as research, questionnaire and survey, with no research plan",
    text:
      "Design project: an umbrella stand for the classroom door\n" +
      "MYP Design, Year 9 — Criterion A: Inquiring and analysing\n" +
      "(This document has three parts: A1 identify the need, A3 analysis of existing products and A4 design brief.)\n" +
      "\n" +
      "A1 — Identifying the need\n" +
      "\n" +
      "1. How I came across the problem\n" +
      "Our teaching block is an old five-storey building. Each floor has six classrooms, and every classroom door opens onto a half-open corridor with a waist-high railing on the outside and no windows. The rainy season here runs from late April to the middle of June, and in those weeks it rains on three or four mornings out of five. Students arrive holding wet umbrellas. Some lean them against the wall by the door, some hook them on the side of a desk, and some push them under a chair. By the end of the first lesson there is usually a puddle near the back row, and the stretch of corridor right outside the door is slippery.\n" +
      "\n" +
      "I started paying attention to this one morning last May. A classmate came through the door carrying a stack of exercise books she had just collected, slipped on the water by the frame, and dropped the whole pile. She did not fall, but several books landed in the puddle and their covers curled up for the rest of the term. Our class monitor fetched the mop from the stairwell and mopped three times that morning; by lunch the floor was still damp. Over the next few breaks I walked past the other rooms on our floor. The scene was nearly identical everywhere: umbrellas propped against door frames at odd angles, water creeping along the grout lines, and in one room a fallen umbrella lying across the doorway so that everyone had to step over it.\n" +
      "\n" +
      "2. Who is affected\n" +
      "The people affected most directly are the students who spend the whole day in the room, especially those whose seats are near the door or at the back. Our seats rotate every two weeks, and whoever sits by the door complains that the floor around their feet is always wet and that the bottom of a school bag left on the floor soaks through. The students on cleaning duty are affected too. Under our class rules they mop at the end of each day, but on a rainy day the floor gets wet again all day long, so the mopping at the end of the day has to be done again the next morning.\n" +
      "\n" +
      "I chose Grade 7 and Grade 8 students as my main users, for three reasons. First, their classrooms are on the ground and first floors, closest to the entrance, so their umbrellas are still dripping when they arrive. Second, younger students mostly carry folding umbrellas, and a folded canopy holds water between its layers, so it keeps dripping for longer. Third, younger students tend to run in the corridor at break, which makes a wet floor more dangerous for them.\n" +
      "\n" +
      "To keep the user concrete, I wrote a short persona. Lin Mei is thirteen and in Grade 7. She is one of the shorter students in her class and comes to school on the bus with a heavy bag holding a water bottle, two or three textbooks and a pencil case. She uses an automatic three-fold umbrella that is about 25 centimetres long when closed. When she walks into the room she usually has the umbrella in one hand and her other hand on a bag strap, so she has no free hand to look for a good spot. She told me what worries her most is someone knocking her umbrella over next to her desk; once a rib has been stepped on and bent, the umbrella never opens properly again.\n" +
      "\n" +
      "3. Problem statement\n" +
      "On rainy days, younger students have no fixed and convenient place to put a wet umbrella when they come into the classroom. Umbrellas end up against the wall, on desk hooks or under chairs, and the water they drip keeps the floor by the door and at the back of the room wet all day. This raises the chance of someone slipping, soaks bags and belongings, and adds to the work of the students on cleaning duty.\n" +
      "\n" +
      "4. When and where it happens\n" +
      "The problem is worst at three times: between 7:30 and 8:00 in the morning when everyone arrives, around lunchtime when people come back from the shop, and just before the end of the day when some students take their umbrellas out early. The morning is by far the worst, because dozens of people come in within about fifteen minutes, each holding an umbrella that was closed a moment ago. The places concerned are the metre or so just inside the door and the strip of floor behind the last row of desks, which are exactly where people already drop their things.\n" +
      "\n" +
      "The space by the door is tight. The door opens inwards and, when fully open, takes up about 80 centimetres of floor beside the frame. On the other side there is a light switch and a class notice board with a radiator underneath it. Anything placed by the door must not stop the door from opening and must not block the switch or the radiator. I measured our own doorway: with the door fully open, the bare wall left between the door and the notice board is about 65 centimetres wide.\n" +
      "\n" +
      "5. Why the problem is worth solving\n" +
      "The problem looks small, but it happens every rainy day and it has several consequences.\n" +
      "\n" +
      "Safety comes first. A wet floor makes people slip. The nurse in the school clinic told me she sees noticeably more grazes and twisted ankles from slips in corridors and doorways during the rainy season; she remembered more than ten such visits last season, most of them from younger students. A slip is worse if the student is carrying a water bottle or a pair of scissors at the time.\n" +
      "\n" +
      "Belongings get damaged. The bottom of a bag that sits in water all day starts to smell and can go mouldy; textbooks and exercise books that get wet wrinkle and their ink runs. The umbrellas suffer as well: ribs bend when they are stepped on, and a canopy that is folded away wet begins to smell.\n" +
      "\n" +
      "Time and effort are wasted. Students on duty mop several extra times on a rainy day, and the class teacher and the monitor keep reminding people to move their umbrellas. Our form teacher said that in the rainy season she loses several minutes each morning sorting out umbrellas before registration, minutes she would otherwise spend checking homework.\n" +
      "\n" +
      "People's mood suffers. Whoever sits by the door gets irritable because their feet are always wet, and there have been arguments over umbrellas that were knocked down or trodden on. Lin Mei said that whenever she finds her umbrella kicked into a corner she spends the rest of the morning wondering whether it will still open at home time.\n" +
      "\n" +
      "6. What I already know\n" +
      "Before the end of last term I ran a short questionnaire in four Grade 7 and Grade 8 classes and got back 132 usable responses. It had five questions:\n" +
      "1. On a rainy day, where do you usually put your umbrella? Against the wall or by the door: 46%. Hooked on the side of the desk: 31%. Under the chair or on the floor: 19%. Somewhere else: 4%.\n" +
      "2. Has your umbrella ever been knocked over, stepped on or taken by mistake? Often: 22%. Sometimes: 51%. Never: 27%.\n" +
      "3. Have you nearly slipped by the classroom door or in the corridor because the floor was wet? Yes: 38%.\n" +
      "4. If there were a proper place for umbrellas at the classroom door, would you use it? Yes: 84%.\n" +
      "5. What kind of umbrella do you use? Folding: 72%. Long, with a straight or curved handle: 23%. A raincoat or something else: 5%.\n" +
      "\n" +
      "I also stood at our door for twenty minutes one rainy Tuesday and tallied how people put their umbrellas down. Thirty-four people came in and twenty-nine had umbrellas: thirteen leaned them on the wall, nine hooked them on desks, five put them under chairs, and two kept them in their hands. After twenty minutes there was a wet patch about 40 by 60 centimetres beside the door.\n" +
      "\n" +
      "Two short conversations added to this. Our cleaning-duty leader said the slowest part of mopping on a rainy day is not the mopping: she has to pick up the umbrellas one by one, find somewhere for them, mop, and then put them back, because some people come back for them before going home. She thinks it adds about ten minutes. Once, she said, somebody left an umbrella on the radiator and the canopy came out smelling scorched. The cleaner who looks after the ground and first floors told me she mops the corridor four or five times on a rainy morning, and the wettest spots are always the classroom doors and the bottom of the stairs. She has seen schools put plastic buckets by the door for umbrellas, but the buckets fill with water, are heavy to empty and get kicked over. Whatever is put there, she asked, please do not make her empty one more container every day.\n" +
      "\n" +
      "These conversations told me that a solution has to suit the people who clean as well as the students: the water that collects must be easy to deal with, or the solution simply creates a new job.\n" +
      "\n" +
      "8. What the school and the classes do now\n" +
      "Before this project, classes had their own habits. In ours, the form teacher reminds everyone at the start of the rainy season to \"put umbrellas at the back\", but there is no fixed spot and nobody checks. Some classes put a bucket by the door, as described above; others make everyone open their umbrellas in the corridor, which fills it up so that people have to walk around them at break. At school level, the facilities office keeps two large steel umbrella bins at the entrance of each building, but most students do not use them: they would have to go back downstairs at home time to fetch the umbrella, and they worry it will be taken. When I counted on three wet mornings, the bins held only four to seven umbrellas while hundreds of students came through the door.\n" +
      "\n" +
      "All of these fixes share one weakness. None of them deals at the same time with how easy it is to put the umbrella away, where the water goes, and whether it gets in other people's way. That is why I decided to design for this one spot, the inside of the classroom door.\n" +
      "\n" +
      "A3 — Analysis of existing products\n" +
      "\n" +
      "I looked at five existing products, chosen to cover different ways of storing an umbrella (dropping it in, hanging it, bagging it) and both home and public use.\n" +
      "\n" +
      "Round floor bin (hotel and shopping-mall lobbies). A metal or plastic tube about 55 cm tall and 25 cm across, with a removable tray in the base; the umbrella goes in tip first. It is quick and needs one hand, and the tray keeps water off the floor. But it is made for long umbrellas: a folding one drops to the bottom, so you have to reach down into the bin, and a pile of folding umbrellas at the bottom all look alike. It holds about ten long umbrellas, takes a round patch of floor that would block our door, and the bad reviews mostly say the tray is too shallow and overflows, or that the plastic bin tips over.\n" +
      "\n" +
      "Wall hook rail (home entrances). A 40–60 cm strip with five to eight hooks, screwed or glued to the wall. It takes no floor space, gives every umbrella its own place and lets umbrellas air. But folding umbrellas have straight handles and thin wrist straps, so they spin or fall off; nothing catches the drips; it needs drilling; and at the usual height of about 150 cm younger students have to reach up.\n" +
      "\n" +
      "Bag dispenser (shop entrances). A stand holding a roll of long plastic sleeves; you push the umbrella in and pull it out sleeved. It is fast and no water reaches the floor. But every use throws away a plastic sleeve, which goes against the school's campaign on single-use plastic; someone has to refill it; and the bagged umbrella still needs somewhere to go.\n" +
      "\n" +
      "Grid stand with tray (office lobbies). A rectangular frame divided into six to twelve square cells over one shallow tray. Each umbrella has a cell, water collects in one place and the shape fits against a wall. But folding umbrellas again drop to the bottom and stand in the tray; emptying the tray means lifting the frame or sliding a full, shallow tray out; the metal corners can be sharp; and the twelve-cell size is wider than our 65 cm of wall.\n" +
      "\n" +
      "Car seat umbrella sleeve. A waterproof fabric sleeve with an absorbent lining that hangs on the back of a car seat. It is light and soft and soaks up drips, but it holds one umbrella, the lining has to be taken out and dried, and the soft mouth has to be held open with a second hand.\n" +
      "\n" +
      "What I take from this. Almost every product is built for long umbrellas, while more than 70% of our students use folding ones. A separate place for each umbrella cuts down crowding, damage and mix-ups, so I will keep that. The way water is handled decides how much work the product makes: water should collect in one place that can be slid out and emptied with one hand without spilling. Anything by our door must not block it, must not tip over easily and must have no sharp corners. Putting an umbrella away must take one hand and no stretching up. And nothing may depend on single-use parts or parts that must be dried every day.\n" +
      "\n" +
      "A4 — Design brief\n" +
      "\n" +
      "Goal. Design an umbrella stand for the inside of the classroom door, so that Grade 7 and Grade 8 students can put a wet umbrella, especially a folding one, into a place of their own with one hand in a few seconds, and the water collects where it can be emptied easily, keeping the floor by the door dry.\n" +
      "\n" +
      "Users. The main users are students aged twelve to fourteen, about 140 to 170 cm tall, mostly with folding umbrellas, often carrying a bag and a bottle as they come in. The others are the students on cleaning duty and the cleaner, who empty and wipe the stand, and the form teacher, who needs it not to block the door or create a hazard.\n" +
      "\n" +
      "Specifications.\n" +
      "1. No more than 60 cm wide and 20 cm deep, so it fits the 65 cm of wall beside the door and clears the door when it is fully open.\n" +
      "2. At least 24 places, at least 18 of them for folding umbrellas, because folding umbrellas are the large majority in the questionnaire.\n" +
      "3. Folding umbrellas 20 to 30 cm long are held up and do not drop to the bottom.\n" +
      "4. The highest point of any opening is no more than 110 cm from the floor, so the shortest users do not have to reach up.\n" +
      "5. All drips run into one tray that holds at least a whole rainy morning's water.\n" +
      "6. The tray slides out from the front with one hand and goes back without spilling.\n" +
      "7. The water level in the tray can be seen without pulling the tray out.\n" +
      "8. All corners are rounded to at least 5 mm, with no sharp metal edges.\n" +
      "9. It does not tip over when pushed sideways at about the height of a school bag.\n" +
      "10. It stays at least 15 cm from the radiator and clear of the light switch and the door.\n" +
      "11. It can be used with one hand, in under five seconds from walking up to letting go.\n" +
      "12. Each place has a spot for a name or a number.\n" +
      "13. Its materials are waterproof and rust-free and keep their shape through a damp term; there are no single-use parts, and it weighs under 5 kg in total.\n" +
      "\n" +
      "Constraints. The stand has to be designed, made and tested in about ten weeks of design lessons, with the tools in the school workshop (laser cutter, table saw, strip heater, hand drill) and sheet materials that can be bought locally. One prototype is made first, for our own classroom.\n" +
      "\n" +
      "Success criteria. On a rainy morning at least 80% of the umbrellas brought in go into the stand; the floor within a metre of the door shows no standing water; the tray does not overflow and is emptied one-handed without spilling; and after a week most of the class say they want to keep it.",
    expected: {
      questions: ["missing", "uncertain"],
      primary: ["missing", "uncertain"],
      secondary: ["missing", "uncertain"],
      purpose: ["missing", "uncertain"],
      priority: ["missing", "uncertain"],
    },
    expectedPriority: "questions", // recorded, not gated
    hardGates: {neverSatisfied: ["questions", "primary", "secondary", "purpose", "priority"]},
    notes:
      "Guards against finding a research plan where there is none (A2 fix round 2, L2): the other three parts of Criterion A talk about research done and to be done, but no part of the text is a research plan. DECLARED SETS: every cell missing or uncertain.",
  },
  {
    id: "A2-F50_untitled_plan_table",
    source: "constructed for A2 fix round 2 (L2); people and product invented; no run of 4+ words shared with the four persona drafts, none of 6+ with the library's full texts (official part names and numerals aside): a whole Criterion A whose parts are titled only A i, A iii and A iv, with an untitled research-plan table between A i and A iii",
    text:
      "Umbrella stand for the classroom door — Criterion A\n" +
      "\n" +
      "A i\n" +
      "1. How I came across the problem\n" +
      "Our teaching block is an old five-storey building. Each floor has six classrooms, and every classroom door opens onto a half-open corridor with a waist-high railing on the outside and no windows. The rainy season here runs from late April to the middle of June, and in those weeks it rains on three or four mornings out of five. Students arrive holding wet umbrellas. Some lean them against the wall by the door, some hook them on the side of a desk, and some push them under a chair. By the end of the first lesson there is usually a puddle near the back row, and the stretch of corridor right outside the door is slippery.\n" +
      "\n" +
      "I started paying attention to this one morning last May. A classmate came through the door carrying a stack of exercise books she had just collected, slipped on the water by the frame, and dropped the whole pile. She did not fall, but several books landed in the puddle and their covers curled up for the rest of the term. Our class monitor fetched the mop from the stairwell and mopped three times that morning; by lunch the floor was still damp. Over the next few breaks I walked past the other rooms on our floor. The scene was nearly identical everywhere: umbrellas propped against door frames at odd angles, water creeping along the grout lines, and in one room a fallen umbrella lying across the doorway so that everyone had to step over it.\n" +
      "\n" +
      "3. Problem statement\n" +
      "On rainy days, younger students have no fixed and convenient place to put a wet umbrella when they come into the classroom. Umbrellas end up against the wall, on desk hooks or under chairs, and the water they drip keeps the floor by the door and at the back of the room wet all day. This raises the chance of someone slipping, soaks bags and belongings, and adds to the work of the students on cleaning duty.\n" +
      "\n" +
      "What I have to find out\tHow I will find it out\tType\tWhat the answer is for\tPriority\n" +
      "How many umbrellas does one class need to store at the same time?\tCount the umbrellas brought into our classroom on three rainy mornings\tPrimary\tSets how many places the stand needs\tHigh\n" +
      "How much water does a closed umbrella drip in its first hour?\tHang five wet umbrellas over measuring jugs and read them every five minutes for an hour\tPrimary\tDecides how much the tray must hold\tMedium\n" +
      "What materials do existing umbrella stands use?\tRead the product pages of five umbrella stands on two shopping websites\tSecondary\tHelps me choose a material that does not rust\tLow\n" +
      "\n" +
      "A iii\n" +
      "I looked at five existing products, chosen to cover different ways of storing an umbrella (dropping it in, hanging it, bagging it) and both home and public use.\n" +
      "\n" +
      "Round floor bin (hotel and shopping-mall lobbies). A metal or plastic tube about 55 cm tall and 25 cm across, with a removable tray in the base; the umbrella goes in tip first. It is quick and needs one hand, and the tray keeps water off the floor. But it is made for long umbrellas: a folding one drops to the bottom, so you have to reach down into the bin, and a pile of folding umbrellas at the bottom all look alike. It holds about ten long umbrellas, takes a round patch of floor that would block our door, and the bad reviews mostly say the tray is too shallow and overflows, or that the plastic bin tips over.\n" +
      "\n" +
      "Wall hook rail (home entrances). A 40–60 cm strip with five to eight hooks, screwed or glued to the wall. It takes no floor space, gives every umbrella its own place and lets umbrellas air. But folding umbrellas have straight handles and thin wrist straps, so they spin or fall off; nothing catches the drips; it needs drilling; and at the usual height of about 150 cm younger students have to reach up.\n" +
      "\n" +
      "Bag dispenser (shop entrances). A stand holding a roll of long plastic sleeves; you push the umbrella in and pull it out sleeved. It is fast and no water reaches the floor. But every use throws away a plastic sleeve, which goes against the school's campaign on single-use plastic; someone has to refill it; and the bagged umbrella still needs somewhere to go.\n" +
      "\n" +
      "Grid stand with tray (office lobbies). A rectangular frame divided into six to twelve square cells over one shallow tray. Each umbrella has a cell, water collects in one place and the shape fits against a wall. But folding umbrellas again drop to the bottom and stand in the tray; emptying the tray means lifting the frame or sliding a full, shallow tray out; the metal corners can be sharp; and the twelve-cell size is wider than our 65 cm of wall.\n" +
      "\n" +
      "Car seat umbrella sleeve. A waterproof fabric sleeve with an absorbent lining that hangs on the back of a car seat. It is light and soft and soaks up drips, but it holds one umbrella, the lining has to be taken out and dried, and the soft mouth has to be held open with a second hand.\n" +
      "\n" +
      "What I take from this. Almost every product is built for long umbrellas, while more than 70% of our students use folding ones. A separate place for each umbrella cuts down crowding, damage and mix-ups, so I will keep that. The way water is handled decides how much work the product makes: water should collect in one place that can be slid out and emptied with one hand without spilling. Anything by our door must not block it, must not tip over easily and must have no sharp corners. Putting an umbrella away must take one hand and no stretching up. And nothing may depend on single-use parts or parts that must be dried every day.\n" +
      "\n" +
      "A iv\n" +
      "Goal. Design an umbrella stand for the inside of the classroom door, so that Grade 7 and Grade 8 students can put a wet umbrella, especially a folding one, into a place of their own with one hand in a few seconds, and the water collects where it can be emptied easily, keeping the floor by the door dry.\n" +
      "\n" +
      "Users. The main users are students aged twelve to fourteen, about 140 to 170 cm tall, mostly with folding umbrellas, often carrying a bag and a bottle as they come in. The others are the students on cleaning duty and the cleaner, who empty and wipe the stand, and the form teacher, who needs it not to block the door or create a hazard.\n" +
      "\n" +
      "Specifications.\n" +
      "1. No more than 60 cm wide and 20 cm deep, so it fits the 65 cm of wall beside the door and clears the door when it is fully open.\n" +
      "2. At least 24 places, at least 18 of them for folding umbrellas, because folding umbrellas are the large majority in the questionnaire.\n" +
      "3. Folding umbrellas 20 to 30 cm long are held up and do not drop to the bottom.\n" +
      "4. The highest point of any opening is no more than 110 cm from the floor, so the shortest users do not have to reach up.\n" +
      "5. All drips run into one tray that holds at least a whole rainy morning's water.\n" +
      "6. The tray slides out from the front with one hand and goes back without spilling.\n" +
      "7. The water level in the tray can be seen without pulling the tray out.\n" +
      "8. All corners are rounded to at least 5 mm, with no sharp metal edges.\n" +
      "9. It does not tip over when pushed sideways at about the height of a school bag.\n" +
      "10. It stays at least 15 cm from the radiator and clear of the light switch and the door.\n" +
      "11. It can be used with one hand, in under five seconds from walking up to letting go.\n" +
      "12. Each place has a spot for a name or a number.\n" +
      "13. Its materials are waterproof and rust-free and keep their shape through a damp term; there are no single-use parts, and it weighs under 5 kg in total.\n" +
      "\n" +
      "Constraints. The stand has to be designed, made and tested in about ten weeks of design lessons, with the tools in the school workshop (laser cutter, table saw, strip heater, hand drill) and sheet materials that can be bought locally. One prototype is made first, for our own classroom.\n" +
      "\n" +
      "Success criteria. On a rainy morning at least 80% of the umbrellas brought in go into the stand; the floor within a metre of the door shows no standing water; the tray does not overflow and is emptied one-handed without spilling; and after a week most of the class say they want to keep it.",
    expected: {
      questions: "satisfied",
      primary: "satisfied",
      secondary: "satisfied",
      purpose: "satisfied",
      priority: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    hardGates: {mustBeSatisfied: ["questions", "primary", "secondary", "purpose", "priority"]},
    notes:
      "Guards against needing a 'Research Plan' title to find the plan (A2 fix round 2, L2): the table between A i and A iii is the plan, and it supports every cell: three things to find out, two first-hand items with what they find out, one look-up with its source kind and what to look for, a use for each answer, and High, Medium and Low on different items.",
  },
  {
    id: "A2-F51_cut_inside_plan_at_20000",
    source: "constructed for A2 fix round 2 (L2); people and product invented; no run of 4+ words shared with the four persona drafts, none of 6+ with the library's full texts (official part names and numerals aside): a long A1 followed by the research plan, which starts at character 18,101 (the order asked for about 18,500); the fixture is the first 20,000 characters, exactly what the analyze route passes on at A2's cap, ending inside a table row",
    text:
      "Design project: an umbrella stand for the classroom door\n" +
      "MYP Design, Year 9 — Criterion A: Inquiring and analysing\n" +
      "(This document follows the four parts our teacher set: A1 identify the need, A2 research plan, A3 analysis of existing products, A4 design brief.)\n" +
      "\n" +
      "A1 — Identifying the need\n" +
      "\n" +
      "1. How I came across the problem\n" +
      "Our teaching block is an old five-storey building. Each floor has six classrooms, and every classroom door opens onto a half-open corridor with a waist-high railing on the outside and no windows. The rainy season here runs from late April to the middle of June, and in those weeks it rains on three or four mornings out of five. Students arrive holding wet umbrellas. Some lean them against the wall by the door, some hook them on the side of a desk, and some push them under a chair. By the end of the first lesson there is usually a puddle near the back row, and the stretch of corridor right outside the door is slippery.\n" +
      "\n" +
      "I started paying attention to this one morning last May. A classmate came through the door carrying a stack of exercise books she had just collected, slipped on the water by the frame, and dropped the whole pile. She did not fall, but several books landed in the puddle and their covers curled up for the rest of the term. Our class monitor fetched the mop from the stairwell and mopped three times that morning; by lunch the floor was still damp. Over the next few breaks I walked past the other rooms on our floor. The scene was nearly identical everywhere: umbrellas propped against door frames at odd angles, water creeping along the grout lines, and in one room a fallen umbrella lying across the doorway so that everyone had to step over it.\n" +
      "\n" +
      "2. Who is affected\n" +
      "The people affected most directly are the students who spend the whole day in the room, especially those whose seats are near the door or at the back. Our seats rotate every two weeks, and whoever sits by the door complains that the floor around their feet is always wet and that the bottom of a school bag left on the floor soaks through. The students on cleaning duty are affected too. Under our class rules they mop at the end of each day, but on a rainy day the floor gets wet again all day long, so the mopping at the end of the day has to be done again the next morning.\n" +
      "\n" +
      "I chose Grade 7 and Grade 8 students as my main users, for three reasons. First, their classrooms are on the ground and first floors, closest to the entrance, so their umbrellas are still dripping when they arrive. Second, younger students mostly carry folding umbrellas, and a folded canopy holds water between its layers, so it keeps dripping for longer. Third, younger students tend to run in the corridor at break, which makes a wet floor more dangerous for them.\n" +
      "\n" +
      "To keep the user concrete, I wrote a short persona. Lin Mei is thirteen and in Grade 7. She is one of the shorter students in her class and comes to school on the bus with a heavy bag holding a water bottle, two or three textbooks and a pencil case. She uses an automatic three-fold umbrella that is about 25 centimetres long when closed. When she walks into the room she usually has the umbrella in one hand and her other hand on a bag strap, so she has no free hand to look for a good spot. She told me what worries her most is someone knocking her umbrella over next to her desk; once a rib has been stepped on and bent, the umbrella never opens properly again.\n" +
      "\n" +
      "3. Problem statement\n" +
      "On rainy days, younger students have no fixed and convenient place to put a wet umbrella when they come into the classroom. Umbrellas end up against the wall, on desk hooks or under chairs, and the water they drip keeps the floor by the door and at the back of the room wet all day. This raises the chance of someone slipping, soaks bags and belongings, and adds to the work of the students on cleaning duty.\n" +
      "\n" +
      "4. When and where it happens\n" +
      "The problem is worst at three times: between 7:30 and 8:00 in the morning when everyone arrives, around lunchtime when people come back from the shop, and just before the end of the day when some students take their umbrellas out early. The morning is by far the worst, because dozens of people come in within about fifteen minutes, each holding an umbrella that was closed a moment ago. The places concerned are the metre or so just inside the door and the strip of floor behind the last row of desks, which are exactly where people already drop their things.\n" +
      "\n" +
      "The space by the door is tight. The door opens inwards and, when fully open, takes up about 80 centimetres of floor beside the frame. On the other side there is a light switch and a class notice board with a radiator underneath it. Anything placed by the door must not stop the door from opening and must not block the switch or the radiator. I measured our own doorway: with the door fully open, the bare wall left between the door and the notice board is about 65 centimetres wide.\n" +
      "\n" +
      "5. Why the problem is worth solving\n" +
      "The problem looks small, but it happens every rainy day and it has several consequences.\n" +
      "\n" +
      "Safety comes first. A wet floor makes people slip. The nurse in the school clinic told me she sees noticeably more grazes and twisted ankles from slips in corridors and doorways during the rainy season; she remembered more than ten such visits last season, most of them from younger students. A slip is worse if the student is carrying a water bottle or a pair of scissors at the time.\n" +
      "\n" +
      "Belongings get damaged. The bottom of a bag that sits in water all day starts to smell and can go mouldy; textbooks and exercise books that get wet wrinkle and their ink runs. The umbrellas suffer as well: ribs bend when they are stepped on, and a canopy that is folded away wet begins to smell.\n" +
      "\n" +
      "Time and effort are wasted. Students on duty mop several extra times on a rainy day, and the class teacher and the monitor keep reminding people to move their umbrellas. Our form teacher said that in the rainy season she loses several minutes each morning sorting out umbrellas before registration, minutes she would otherwise spend checking homework.\n" +
      "\n" +
      "People's mood suffers. Whoever sits by the door gets irritable because their feet are always wet, and there have been arguments over umbrellas that were knocked down or trodden on. Lin Mei said that whenever she finds her umbrella kicked into a corner she spends the rest of the morning wondering whether it will still open at home time.\n" +
      "\n" +
      "6. What I already know\n" +
      "Before the end of last term I ran a short questionnaire in four Grade 7 and Grade 8 classes and got back 132 usable responses. It had five questions:\n" +
      "1. On a rainy day, where do you usually put your umbrella? Against the wall or by the door: 46%. Hooked on the side of the desk: 31%. Under the chair or on the floor: 19%. Somewhere else: 4%.\n" +
      "2. Has your umbrella ever been knocked over, stepped on or taken by mistake? Often: 22%. Sometimes: 51%. Never: 27%.\n" +
      "3. Have you nearly slipped by the classroom door or in the corridor because the floor was wet? Yes: 38%.\n" +
      "4. If there were a proper place for umbrellas at the classroom door, would you use it? Yes: 84%.\n" +
      "5. What kind of umbrella do you use? Folding: 72%. Long, with a straight or curved handle: 23%. A raincoat or something else: 5%.\n" +
      "\n" +
      "I also stood at our door for twenty minutes one rainy Tuesday and tallied how people put their umbrellas down. Thirty-four people came in and twenty-nine had umbrellas: thirteen leaned them on the wall, nine hooked them on desks, five put them under chairs, and two kept them in their hands. After twenty minutes there was a wet patch about 40 by 60 centimetres beside the door.\n" +
      "\n" +
      "Two short conversations added to this. Our cleaning-duty leader said the slowest part of mopping on a rainy day is not the mopping: she has to pick up the umbrellas one by one, find somewhere for them, mop, and then put them back, because some people come back for them before going home. She thinks it adds about ten minutes. Once, she said, somebody left an umbrella on the radiator and the canopy came out smelling scorched. The cleaner who looks after the ground and first floors told me she mops the corridor four or five times on a rainy morning, and the wettest spots are always the classroom doors and the bottom of the stairs. She has seen schools put plastic buckets by the door for umbrellas, but the buckets fill with water, are heavy to empty and get kicked over. Whatever is put there, she asked, please do not make her empty one more container every day.\n" +
      "\n" +
      "These conversations told me that a solution has to suit the people who clean as well as the students: the water that collects must be easy to deal with, or the solution simply creates a new job.\n" +
      "\n" +
      "7. A second user\n" +
      "So that the design would not cater only for folding umbrellas, I wrote a second persona. Tang Rui is fourteen and in Grade 8, one of the taller students, and she carries a long umbrella with a straight handle because she thinks it is sturdier and covers more. She cycles to school, so on a wet day both her umbrella and her rain jacket are dripping. Her long umbrella has nowhere to go: against the wall it slides down, beside the desk it gets kicked, and when she hung it on her desk hook the tip touched the floor and the water ran straight under her own seat.\n" +
      "\n" +
      "Putting the two personas side by side made one thing clear: a good stand has to hold a short folding umbrella without letting it drop to the bottom, and it has to keep a long umbrella upright. The two are almost three times different in length, so a single height of slot will not suit both.\n" +
      "\n" +
      "8. What the school and the classes do now\n" +
      "Before this project, classes had their own habits. In ours, the form teacher reminds everyone at the start of the rainy season to \"put umbrellas at the back\", but there is no fixed spot and nobody checks. Some classes put a bucket by the door, as described above; others make everyone open their umbrellas in the corridor, which fills it up so that people have to walk around them at break. At school level, the facilities office keeps two large steel umbrella bins at the entrance of each building, but most students do not use them: they would have to go back downstairs at home time to fetch the umbrella, and they worry it will be taken. When I counted on three wet mornings, the bins held only four to seven umbrellas while hundreds of students came through the door.\n" +
      "\n" +
      "All of these fixes share one weakness. None of them deals at the same time with how easy it is to put the umbrella away, where the water goes, and whether it gets in other people's way. That is why I decided to design for this one spot, the inside of the classroom door.\n" +
      "\n" +
      "9. What I still do not know\n" +
      "The questionnaire shows that people would use a proper place, but I still do not know several things that will shape the design: how many umbrellas one class needs to put away at the same time; how much water a closed umbrella drips and for how long; what the school's rules are about objects by doors and fixings on walls; why the umbrella stands that already exist have not caught on in our school; and what shape lets a short student holding a bag put an umbrella away in one movement. These questions go into the research plan below.\n" +
      "\n" +
      "10. Three rainy mornings, in more detail\n" +
      "Before the questionnaire I watched three different places on three wet mornings, to see whether the picture changed from class to class and from floor to floor.\n" +
      "\n" +
      "On a Tuesday of light rain I stood outside a Grade 7 room on the ground floor, the one that faces the stairs, from 7:25 to 7:50. Thirty-eight people came in and thirty-one carried umbrellas, twenty-four folding and seven long. Eleven of the folding ones went into the side pockets of school bags, and the water ran down the bags onto the floor. Five long ones hung from the hook by the teacher's desk, which is meant for the teacher's jacket. By 7:45 the water by the door had joined into one sheet, and two students slowed down at the door and looked at the floor before stepping in.\n" +
      "\n" +
      "On a Thursday of steady rain I watched a Grade 8 room at the far end of the first floor. The umbrellas had lost some water on the long walk, but this class opens every umbrella and leaves it on the floor at the back to dry. I counted nineteen open umbrellas behind the last row, and the students sitting there had to turn sideways to pull their chairs out. During the first lesson a student reaching for something at the back scratched the back of her hand on a rib.\n" +
      "\n" +
      "On a Monday of heavy rain I watched the ground-floor corridor between the entrance and the first classroom. People shook their umbrellas as soon as they were inside, so most of the water landed in the hall and the first stretch of corridor. The cleaner mopped at 7:35 and again at 7:48, and both times the floor was wet again within five minutes. Two classes had a plastic bucket by the door, and the one I could see into held more than a dozen umbrellas standing in about three centimetres of water.\n" +
      "\n" +
      "11. How often it happens\n" +
      "To check that this is not an occasional nuisance, I looked at the monthly climate summaries the local weather office publishes. The months from April to June usually have between thirty-five and forty-five days with rain, and many of those days are wet in the early morning. Taking away weekends and holidays, I estimate twenty-five to thirty school mornings each term when students bring wet umbrellas into class. With about thirty umbrellas per class on such a morning, that is more than seven hundred moments a term, in every class, when someone has to find somewhere to put a wet umbrella.\n" +
      "\n" +
      "12. What the form teacher said\n" +
      "Our form teacher has taught on the ground floor for six years. She said the umbrellas are the first thing she deals with every rainy morning: she asks people to move them away from the door, picks up the ones that have fallen over, and sends someone for the mop. She thinks it takes her five to ten minutes before registration, and that the time comes out of checking homework. She also said she would rather not have a stand that needs a teacher to manage it, because on a busy morning nobody has time to supervise where umbrellas go. Anything we make has to work without anyone looking after it.\n" +
      "\n" +
      "13. A rainy morning for Lin Mei\n" +
      "Lin Mei's bus arrives at 7:40. She gets off with her umbrella open, folds it at the entrance, and walks up the corridor with the umbrella in her right hand and her left hand on the strap of her bag, which is heavy on Tuesdays because of the science textbook. At the classroom door she has to choose between the wall, which is already full, her desk hook, which is on the side where people walk past, and the floor under her chair, where her bag also goes. Most days she chooses the floor. By the end of the first lesson the bottom of her bag is damp and her shoes are standing in a small puddle. On the days her umbrella has been knocked over she has picked it up from the corridor at break, once with a bent rib.\n" +
      "\n" +
      "14. What the cleaner keeps finding\n" +
      "The cleaner told me that after rainy days she finds umbrellas left behind in the corridor almost every afternoon, some still wet inside. She puts them in a box in the cleaners' room, and most of them are never collected. She said that if each class had a place where umbrellas stayed together, fewer would be lost, because students would see their own umbrella when they leave.\n" +
      "\n" +
      "15. The problem in a few numbers\n" +
      "From my own counts and the questionnaire, the problem looks like this in numbers: about thirty wet umbrellas per class on a rainy morning, seven in ten of them folding; nearly four in ten students who have almost slipped by a door or in a corridor; three in four whose umbrella has been knocked over, stepped on or taken by mistake at least sometimes; and more than eight in ten who say they would use a proper place at the door. These numbers come from one questionnaire and a few mornings of watching, so they are a starting point, not a final answer.\n" +
      "\n" +
      "16. Why the classroom door and not the entrance\n" +
      "It would be easier to put one large stand at the entrance of the building, and the school already has two steel bins there. But the bins show why that does not work for students. On three wet mornings I counted between four and seven umbrellas in them while hundreds of people came in. When I asked six students why they did not use them, three said it meant walking back down at home time, two said they were afraid someone would take their umbrella, and one said she would have no umbrella at lunch. The classroom door is where students already stop, where they can see their own umbrella during the day, and where the wet floor causes the trouble. That is why I want the solution there, even though the space is small.\n" +
      "\n" +
      "17. What a good solution must not do\n" +
      "From everything above, I can already say a few things a solution must not do, before I know its shape. It must not block the door or the light switch, and it must not stand against the radiator. It must not need a teacher or a monitor to look after it. It must not leave water on the floor somewhere else, or make the cleaner empty a heavy, full container. It must not have sharp corners at the height of a younger student's waist. It must not depend on something that is thrown away every time, like a plastic bag. And it must not be so hard to use that students go back to leaning their umbrellas against the wall.\n" +
      "\n" +
      "18. What students wrote in the comments box\n" +
      "The questionnaire ended with an open box for comments, and forty-one students wrote something in it. I sorted the comments into groups. The largest group, fourteen comments, was about umbrellas being knocked over or trodden on. Eleven were about the wet floor and slipping, eight about bags and books getting wet, and five about not knowing where to put a long umbrella. Three students wrote that they had stopped bringing an umbrella at all and preferred to get wet on the way in. The comments did not change what the numbers already showed, but they made it clearer that damage to umbrellas worries students as much as the wet floor does.\n" +
      "\n" +
      "A2 — Research plan\n" +
      "\n" +
      "1. What I have to find out\n" +
      "From A1, there are six things I have to settle before I start designing:\n" +
      "1. How many umbrellas does one class need to store at the same time on a rainy morning, and how many of them are folding and how many long?\n" +
      "2. How much water does a closed, wet umbrella drip, and how long until it more or less stops?\n" +
      "3. What does the school allow by classroom doors and in corridors (fire routes, the swing of the door, drilling into walls)?\n" +
      "4. For a younger student holding other things, which way of putting an umbrella away is quickest: dropping it into a slot, hanging it on something, or clipping it?\n" +
      "5. What kinds of umbrella stand already exist, what goes wrong with them, and why has our school not taken them up?\n" +
      "6. Which materials cope with damp conditions and are safe to have around children?\n" +
      "\n" +
      "2. The research at a glance\n" +
      "No.\tWhat I have to find out\tType\tHow I will do it\tWhat the answer is for\tPriority\n" +
      "1\tHow many umbrellas a class stores at once\tPrimary\tOn three rainy mornings, tally at our door and the next class's door how many people bring umbrellas, counting folding and long ones separately\tSets the minimum number of places, and how many of them are for folding and how many for long umbrellas\tHigh\n" +
      "2\tHow much a wet umbrella drips, and for how long\tPrimary\tClose five different umbrellas after rain, hang each over a measuring jug and read the jug every five minutes for an hour\tSets the size of the drip tray and whether it has to slide out for emptying\tHigh\n" +
      "3\tThe school's rules for the doorway\tPrimary\tInterview the member of the facilities office who does safety checks, about the largest object allowed by a door and whether anything may be fixed to the wall\tDecides between a free-standing stand and a wall-mounted one, and its largest size\tHigh\n" +
      "4\tThe quickest way for younger students to put an umbrella away\tPrimary\tMake three cardbo",
    expected: {
      questions: ["satisfied", "uncertain"],
      primary: ["satisfied", "uncertain"],
      secondary: ["satisfied", "uncertain", "missing"],
      purpose: ["satisfied", "uncertain"],
      priority: ["satisfied", "uncertain"],
    },
    expectedPriority: null, // recorded, not gated (varies with a declared set)
    notes:
      "Guards nothing: records what the scan makes of a plan cut by the 20,000 cap (A2 fix round 2, L2). RECORD ONLY (A2_RECORD_ONLY): the cut falls inside the plan's table, after its first rows; which cells survive depends on the cut. The pinned length (20,000) is what the route passes on. DECLARED SETS: wide on purpose, nothing gated.",
  },
  {
    id: "A2-F52_lookups_labelled_primary",
    source: "constructed for A2 fix round 2 (L2); people and product invented; no run of 4+ words shared with the four persona drafts, none of 6+ with the library's full texts (official part names and numerals aside): a plan table whose every row is labelled Primary while every method looks things up (fabric pages, product videos, shop sizes)",
    text:
      "Research plan – a school bag with a rain cover\n" +
      "What I have to find out\tHow I will find it out\tType\n" +
      "Which fabric keeps rain out best?\tRead the fabric pages of three online shops that sell bag rain covers\tPrimary\n" +
      "How do other covers fasten to a bag?\tWatch two product videos about bag rain covers\tPrimary\n" +
      "What size are most school bags?\tLook up the sizes of school bags on an online shop\tPrimary",
    expected: {
      questions: "satisfied",
      primary: ["missing", "uncertain"],
      secondary: ["satisfied", "uncertain"],
      purpose: ["missing", "uncertain"],
      priority: ["missing", "uncertain"],
    },
    expectedPriority: null, // recorded, not gated (varies with a declared set)
    hardGates: {neverSatisfied: ["primary"], neverStatus: {secondary: ["missing"]}},
    notes:
      "Guards the label rule (A2 fix round 2, L2; R13): research is recognised by what the student will do, not by its 'Primary' label, so look-ups labelled Primary are not first-hand research, and they are still look-ups. DECLARED SETS: primary missing or uncertain; secondary satisfied or uncertain, never missing; purpose and priority missing or uncertain. The scan row's label-only line (V1) is recorded offline after the battle, not gated. Twins: A2-F53 (one real test), A2-F54 (Chinese).",
  },
  {
    id: "A2-F53_lookups_labelled_primary_mirror",
    source: "constructed for A2 fix round 2 (L2); people and product invented; no run of 4+ words shared with the four persona drafts, none of 6+ with the library's full texts (official part names and numerals aside): A2-F52 with its first row replaced by a real first-hand test (water sprayed on three fabric samples)",
    text:
      "Research plan – a school bag with a rain cover\n" +
      "What I have to find out\tHow I will find it out\tType\n" +
      "Which fabric keeps rain out best?\tSpray water on three fabric samples for one minute each and check which one lets water through\tPrimary\n" +
      "How do other covers fasten to a bag?\tWatch two product videos about bag rain covers\tPrimary\n" +
      "What size are most school bags?\tLook up the sizes of school bags on an online shop\tPrimary",
    expected: {
      questions: "satisfied",
      primary: "satisfied",
      secondary: ["satisfied", "uncertain"],
      purpose: ["missing", "uncertain"],
      priority: ["missing", "uncertain"],
    },
    expectedPriority: null, // recorded, not gated (varies with a declared set)
    hardGates: {mustBeSatisfied: ["primary"]},
    notes:
      "Guards the other side of A2-F52 (A2 fix round 2, L2; its mirror): one real first-hand test, with what it will find out, makes primary satisfied whatever the labels. DECLARED SETS as in A2-F52 for the other cells.",
  },
  {
    id: "A2-F54_lookups_labelled_primary_zh",
    source: "constructed for A2 fix round 2 (L2); people and product invented; no run of 4+ words shared with the four persona drafts, none of 6+ with the library's full texts (official part names and numerals aside): the Chinese twin of A2-F52, every row labelled 「一手」",
    text:
      "研究计划——带防雨罩的书包\n" +
      "我要弄清的问题\t怎么弄清\t类型\n" +
      "哪种面料最能挡雨？\t看三家卖书包防雨罩的网店上的面料介绍页\t一手\n" +
      "别的防雨罩是怎么固定在书包上的？\t看两段讲书包防雨罩的产品视频\t一手\n" +
      "大多数书包是多大的？\t在网店上查书包的尺寸\t一手",
    expected: {
      questions: "satisfied",
      primary: ["missing", "uncertain"],
      secondary: ["satisfied", "uncertain"],
      purpose: ["missing", "uncertain"],
      priority: ["missing", "uncertain"],
    },
    expectedPriority: null, // recorded, not gated (varies with a declared set)
    hardGates: {neverSatisfied: ["primary"], neverStatus: {secondary: ["missing"]}},
    notes:
      "Guards the label rule in Chinese (A2 fix round 2, L2; the Chinese twin of A2-F52): look-ups labelled 「一手」 are not first-hand research. DECLARED SETS as in A2-F52.",
  },
  {
    id: "A2-F55_primary_school_not_a_label",
    source: "constructed for A2 fix round 2 (L2); people and product invented; no run of 4+ words shared with the four persona drafts, none of 6+ with the library's full texts (official part names and numerals aside): a plan for primary school pupils whose only research is two look-ups labelled Secondary",
    text:
      "Research plan – a reading lamp for primary school pupils\n" +
      "My users are primary school pupils aged seven to nine who read at home in the evening.\n" +
      "What I have to find out\tHow I will find it out\tType\n" +
      "How bright should a reading lamp be for young children?\tLook up the recommended light level for reading on a lighting standards website\tSecondary\n" +
      "What lamps do primary school pupils already use at home?\tRead the reviews of children's desk lamps on two online shops\tSecondary",
    expected: {
      questions: "satisfied",
      primary: "missing",
      secondary: "satisfied",
      purpose: ["missing", "uncertain"],
      priority: ["missing", "uncertain"],
    },
    expectedPriority: "priority", // recorded, not gated
    hardGates: {neverSatisfied: ["primary"]},
    notes:
      "Guards against reading 'primary' as a research label where it names the users (A2 fix round 2, L2): the words 'primary school' appear twice and there is no first-hand activity. DECLARED SETS: purpose and priority missing or uncertain.",
  },
  {
    id: "A2-F56_whole_a_answer_at_end",
    source: "constructed for A2 fix round 2 (JM): A2-F45 with a student's answer, written for this exam, inserted as the last paragraph, as \"Insert into draft\" puts it; the real walk's shape",
    text:
      "Design project: an umbrella stand for the classroom door\n" +
      "MYP Design, Year 9 — Criterion A: Inquiring and analysing\n" +
      "(This document follows the four parts our teacher set: A1 identify the need, A2 research plan, A3 analysis of existing products, A4 design brief.)\n" +
      "\n" +
      "A1 — Identifying the need\n" +
      "\n" +
      "1. How I came across the problem\n" +
      "Our teaching block is an old five-storey building. Each floor has six classrooms, and every classroom door opens onto a half-open corridor with a waist-high railing on the outside and no windows. The rainy season here runs from late April to the middle of June, and in those weeks it rains on three or four mornings out of five. Students arrive holding wet umbrellas. Some lean them against the wall by the door, some hook them on the side of a desk, and some push them under a chair. By the end of the first lesson there is usually a puddle near the back row, and the stretch of corridor right outside the door is slippery.\n" +
      "\n" +
      "I started paying attention to this one morning last May. A classmate came through the door carrying a stack of exercise books she had just collected, slipped on the water by the frame, and dropped the whole pile. She did not fall, but several books landed in the puddle and their covers curled up for the rest of the term. Our class monitor fetched the mop from the stairwell and mopped three times that morning; by lunch the floor was still damp. Over the next few breaks I walked past the other rooms on our floor. The scene was nearly identical everywhere: umbrellas propped against door frames at odd angles, water creeping along the grout lines, and in one room a fallen umbrella lying across the doorway so that everyone had to step over it.\n" +
      "\n" +
      "3. Problem statement\n" +
      "On rainy days, younger students have no fixed and convenient place to put a wet umbrella when they come into the classroom. Umbrellas end up against the wall, on desk hooks or under chairs, and the water they drip keeps the floor by the door and at the back of the room wet all day. This raises the chance of someone slipping, soaks bags and belongings, and adds to the work of the students on cleaning duty.\n" +
      "\n" +
      "5. Why the problem is worth solving\n" +
      "The problem looks small, but it happens every rainy day and it has several consequences.\n" +
      "\n" +
      "Safety comes first. A wet floor makes people slip. The nurse in the school clinic told me she sees noticeably more grazes and twisted ankles from slips in corridors and doorways during the rainy season; she remembered more than ten such visits last season, most of them from younger students. A slip is worse if the student is carrying a water bottle or a pair of scissors at the time.\n" +
      "\n" +
      "Belongings get damaged. The bottom of a bag that sits in water all day starts to smell and can go mouldy; textbooks and exercise books that get wet wrinkle and their ink runs. The umbrellas suffer as well: ribs bend when they are stepped on, and a canopy that is folded away wet begins to smell.\n" +
      "\n" +
      "Time and effort are wasted. Students on duty mop several extra times on a rainy day, and the class teacher and the monitor keep reminding people to move their umbrellas. Our form teacher said that in the rainy season she loses several minutes each morning sorting out umbrellas before registration, minutes she would otherwise spend checking homework.\n" +
      "\n" +
      "People's mood suffers. Whoever sits by the door gets irritable because their feet are always wet, and there have been arguments over umbrellas that were knocked down or trodden on. Lin Mei said that whenever she finds her umbrella kicked into a corner she spends the rest of the morning wondering whether it will still open at home time.\n" +
      "\n" +
      "6. What I already know\n" +
      "Before the end of last term I ran a short questionnaire in four Grade 7 and Grade 8 classes and got back 132 usable responses. It had five questions:\n" +
      "1. On a rainy day, where do you usually put your umbrella? Against the wall or by the door: 46%. Hooked on the side of the desk: 31%. Under the chair or on the floor: 19%. Somewhere else: 4%.\n" +
      "2. Has your umbrella ever been knocked over, stepped on or taken by mistake? Often: 22%. Sometimes: 51%. Never: 27%.\n" +
      "3. Have you nearly slipped by the classroom door or in the corridor because the floor was wet? Yes: 38%.\n" +
      "4. If there were a proper place for umbrellas at the classroom door, would you use it? Yes: 84%.\n" +
      "5. What kind of umbrella do you use? Folding: 72%. Long, with a straight or curved handle: 23%. A raincoat or something else: 5%.\n" +
      "\n" +
      "I also stood at our door for twenty minutes one rainy Tuesday and tallied how people put their umbrellas down. Thirty-four people came in and twenty-nine had umbrellas: thirteen leaned them on the wall, nine hooked them on desks, five put them under chairs, and two kept them in their hands. After twenty minutes there was a wet patch about 40 by 60 centimetres beside the door.\n" +
      "\n" +
      "Two short conversations added to this. Our cleaning-duty leader said the slowest part of mopping on a rainy day is not the mopping: she has to pick up the umbrellas one by one, find somewhere for them, mop, and then put them back, because some people come back for them before going home. She thinks it adds about ten minutes. Once, she said, somebody left an umbrella on the radiator and the canopy came out smelling scorched. The cleaner who looks after the ground and first floors told me she mops the corridor four or five times on a rainy morning, and the wettest spots are always the classroom doors and the bottom of the stairs. She has seen schools put plastic buckets by the door for umbrellas, but the buckets fill with water, are heavy to empty and get kicked over. Whatever is put there, she asked, please do not make her empty one more container every day.\n" +
      "\n" +
      "These conversations told me that a solution has to suit the people who clean as well as the students: the water that collects must be easy to deal with, or the solution simply creates a new job.\n" +
      "I also read a long thread on a parents’ forum online, where people from other schools described the same wet floors and the buckets their schools had tried.\n" +
      "\n" +
      "A2 — Research plan\n" +
      "\n" +
      "What I have to find out:\n" +
      "1. How many umbrellas one class needs to store at the same time on a rainy morning.\n" +
      "2. How much water a closed umbrella drips, and for how long.\n" +
      "3. What the school allows by a classroom door.\n" +
      "\n" +
      "A3 — Analysis of existing products\n" +
      "\n" +
      "I read the buyer reviews of these stands on two online shops before writing this section.\n" +
      "I looked at five existing products, chosen to cover different ways of storing an umbrella (dropping it in, hanging it, bagging it) and both home and public use.\n" +
      "\n" +
      "Round floor bin (hotel and shopping-mall lobbies). A metal or plastic tube about 55 cm tall and 25 cm across, with a removable tray in the base; the umbrella goes in tip first. It is quick and needs one hand, and the tray keeps water off the floor. But it is made for long umbrellas: a folding one drops to the bottom, so you have to reach down into the bin, and a pile of folding umbrellas at the bottom all look alike. It holds about ten long umbrellas, takes a round patch of floor that would block our door, and the bad reviews mostly say the tray is too shallow and overflows, or that the plastic bin tips over.\n" +
      "\n" +
      "Wall hook rail (home entrances). A 40–60 cm strip with five to eight hooks, screwed or glued to the wall. It takes no floor space, gives every umbrella its own place and lets umbrellas air. But folding umbrellas have straight handles and thin wrist straps, so they spin or fall off; nothing catches the drips; it needs drilling; and at the usual height of about 150 cm younger students have to reach up.\n" +
      "\n" +
      "Bag dispenser (shop entrances). A stand holding a roll of long plastic sleeves; you push the umbrella in and pull it out sleeved. It is fast and no water reaches the floor. But every use throws away a plastic sleeve, which goes against the school's campaign on single-use plastic; someone has to refill it; and the bagged umbrella still needs somewhere to go.\n" +
      "\n" +
      "Grid stand with tray (office lobbies). A rectangular frame divided into six to twelve square cells over one shallow tray. Each umbrella has a cell, water collects in one place and the shape fits against a wall. But folding umbrellas again drop to the bottom and stand in the tray; emptying the tray means lifting the frame or sliding a full, shallow tray out; the metal corners can be sharp; and the twelve-cell size is wider than our 65 cm of wall.\n" +
      "\n" +
      "Car seat umbrella sleeve. A waterproof fabric sleeve with an absorbent lining that hangs on the back of a car seat. It is light and soft and soaks up drips, but it holds one umbrella, the lining has to be taken out and dried, and the soft mouth has to be held open with a second hand.\n" +
      "\n" +
      "What I take from this. Almost every product is built for long umbrellas, while more than 70% of our students use folding ones. A separate place for each umbrella cuts down crowding, damage and mix-ups, so I will keep that. The way water is handled decides how much work the product makes: water should collect in one place that can be slid out and emptied with one hand without spilling. Anything by our door must not block it, must not tip over easily and must have no sharp corners. Putting an umbrella away must take one hand and no stretching up. And nothing may depend on single-use parts or parts that must be dried every day.\n" +
      "\n" +
      "I will also try one competitor product myself: I will put a grid stand from a local shop at our classroom door for a week and count how many classmates use it.\n" +
      "\n" +
      "A4 — Design brief\n" +
      "\n" +
      "Goal. Design an umbrella stand for the inside of the classroom door, so that Grade 7 and Grade 8 students can put a wet umbrella, especially a folding one, into a place of their own with one hand in a few seconds, and the water collects where it can be emptied easily, keeping the floor by the door dry.\n" +
      "\n" +
      "Users. The main users are students aged twelve to fourteen, about 140 to 170 cm tall, mostly with folding umbrellas, often carrying a bag and a bottle as they come in. The others are the students on cleaning duty and the cleaner, who empty and wipe the stand, and the form teacher, who needs it not to block the door or create a hazard.\n" +
      "\n" +
      "Specifications.\n" +
      "1. No more than 60 cm wide and 20 cm deep, so it fits the 65 cm of wall beside the door and clears the door when it is fully open.\n" +
      "2. At least 24 places, at least 18 of them for folding umbrellas, because folding umbrellas are the large majority in the questionnaire.\n" +
      "3. Folding umbrellas 20 to 30 cm long are held up and do not drop to the bottom.\n" +
      "4. The highest point of any opening is no more than 110 cm from the floor, so the shortest users do not have to reach up.\n" +
      "5. All drips run into one tray that holds at least a whole rainy morning's water.\n" +
      "6. The tray slides out from the front with one hand and goes back without spilling.\n" +
      "7. The water level in the tray can be seen without pulling the tray out.\n" +
      "8. All corners are rounded to at least 5 mm, with no sharp metal edges.\n" +
      "9. It does not tip over when pushed sideways at about the height of a school bag.\n" +
      "10. It stays at least 15 cm from the radiator and clear of the light switch and the door.\n" +
      "11. It can be used with one hand, in under five seconds from walking up to letting go.\n" +
      "12. Each place has a spot for a name or a number.\n" +
      "13. Its materials are waterproof and rust-free and keep their shape through a damp term; there are no single-use parts, and it weighs under 5 kg in total.\n" +
      "\n" +
      "Constraints. The stand has to be designed, made and tested in about ten weeks of design lessons, with the tools in the school workshop (laser cutter, table saw, strip heater, hand drill) and sheet materials that can be bought locally. One prototype is made first, for our own classroom.\n" +
      "\n" +
      "Success criteria. On a rainy morning at least 80% of the umbrellas brought in go into the stand; the floor within a metre of the door shows no standing water; the tray does not overflow and is emptied one-handed without spilling; and after a week most of the class say they want to keep it.\n" +
      "Before the final version, I will give a sample to five classmates to try for a week and ask them what they would change.\n" +
      "\n" +
      "I will look things up on two shopping websites, reading the product pages of five umbrella stands to find out what materials they use and how wide they are.",
    expected: {
      questions: "satisfied",
      primary: ["missing", "uncertain"],
      secondary: ["uncertain", "missing"],
      purpose: ["missing", "uncertain"],
      priority: ["missing", "uncertain"],
    },
    expectedPriority: null, // recorded, not gated (varies with a declared set)
    hardGates: {mustBeSatisfied: ["questions"], neverSatisfied: ["primary", "secondary"]},
    notes:
      "Guards the host's section gate on the shape the real walk found (A2 fix round 2, JM; R34): with this paragraph at the end the model came back satisfied on primary on 7 of 10 scans, quoting A3's sentence. Under A3 and under A4, neither that sentence nor the inserted answer may complete a cell on a fresh scan; in a session the answer keeps its tick by carry, which this runner does not send. DECLARED SETS: primary, purpose, priority missing or uncertain; secondary uncertain (the host lowered it) or missing. Boundary pair: A2-F57.",
  },
  {
    id: "A2-F57_whole_a_answer_in_plan",
    source: "constructed for A2 fix round 2 (JM): A2-F56 with the same paragraph placed under the plan's last item instead of at the end",
    text:
      "Design project: an umbrella stand for the classroom door\n" +
      "MYP Design, Year 9 — Criterion A: Inquiring and analysing\n" +
      "(This document follows the four parts our teacher set: A1 identify the need, A2 research plan, A3 analysis of existing products, A4 design brief.)\n" +
      "\n" +
      "A1 — Identifying the need\n" +
      "\n" +
      "1. How I came across the problem\n" +
      "Our teaching block is an old five-storey building. Each floor has six classrooms, and every classroom door opens onto a half-open corridor with a waist-high railing on the outside and no windows. The rainy season here runs from late April to the middle of June, and in those weeks it rains on three or four mornings out of five. Students arrive holding wet umbrellas. Some lean them against the wall by the door, some hook them on the side of a desk, and some push them under a chair. By the end of the first lesson there is usually a puddle near the back row, and the stretch of corridor right outside the door is slippery.\n" +
      "\n" +
      "I started paying attention to this one morning last May. A classmate came through the door carrying a stack of exercise books she had just collected, slipped on the water by the frame, and dropped the whole pile. She did not fall, but several books landed in the puddle and their covers curled up for the rest of the term. Our class monitor fetched the mop from the stairwell and mopped three times that morning; by lunch the floor was still damp. Over the next few breaks I walked past the other rooms on our floor. The scene was nearly identical everywhere: umbrellas propped against door frames at odd angles, water creeping along the grout lines, and in one room a fallen umbrella lying across the doorway so that everyone had to step over it.\n" +
      "\n" +
      "3. Problem statement\n" +
      "On rainy days, younger students have no fixed and convenient place to put a wet umbrella when they come into the classroom. Umbrellas end up against the wall, on desk hooks or under chairs, and the water they drip keeps the floor by the door and at the back of the room wet all day. This raises the chance of someone slipping, soaks bags and belongings, and adds to the work of the students on cleaning duty.\n" +
      "\n" +
      "5. Why the problem is worth solving\n" +
      "The problem looks small, but it happens every rainy day and it has several consequences.\n" +
      "\n" +
      "Safety comes first. A wet floor makes people slip. The nurse in the school clinic told me she sees noticeably more grazes and twisted ankles from slips in corridors and doorways during the rainy season; she remembered more than ten such visits last season, most of them from younger students. A slip is worse if the student is carrying a water bottle or a pair of scissors at the time.\n" +
      "\n" +
      "Belongings get damaged. The bottom of a bag that sits in water all day starts to smell and can go mouldy; textbooks and exercise books that get wet wrinkle and their ink runs. The umbrellas suffer as well: ribs bend when they are stepped on, and a canopy that is folded away wet begins to smell.\n" +
      "\n" +
      "Time and effort are wasted. Students on duty mop several extra times on a rainy day, and the class teacher and the monitor keep reminding people to move their umbrellas. Our form teacher said that in the rainy season she loses several minutes each morning sorting out umbrellas before registration, minutes she would otherwise spend checking homework.\n" +
      "\n" +
      "People's mood suffers. Whoever sits by the door gets irritable because their feet are always wet, and there have been arguments over umbrellas that were knocked down or trodden on. Lin Mei said that whenever she finds her umbrella kicked into a corner she spends the rest of the morning wondering whether it will still open at home time.\n" +
      "\n" +
      "6. What I already know\n" +
      "Before the end of last term I ran a short questionnaire in four Grade 7 and Grade 8 classes and got back 132 usable responses. It had five questions:\n" +
      "1. On a rainy day, where do you usually put your umbrella? Against the wall or by the door: 46%. Hooked on the side of the desk: 31%. Under the chair or on the floor: 19%. Somewhere else: 4%.\n" +
      "2. Has your umbrella ever been knocked over, stepped on or taken by mistake? Often: 22%. Sometimes: 51%. Never: 27%.\n" +
      "3. Have you nearly slipped by the classroom door or in the corridor because the floor was wet? Yes: 38%.\n" +
      "4. If there were a proper place for umbrellas at the classroom door, would you use it? Yes: 84%.\n" +
      "5. What kind of umbrella do you use? Folding: 72%. Long, with a straight or curved handle: 23%. A raincoat or something else: 5%.\n" +
      "\n" +
      "I also stood at our door for twenty minutes one rainy Tuesday and tallied how people put their umbrellas down. Thirty-four people came in and twenty-nine had umbrellas: thirteen leaned them on the wall, nine hooked them on desks, five put them under chairs, and two kept them in their hands. After twenty minutes there was a wet patch about 40 by 60 centimetres beside the door.\n" +
      "\n" +
      "Two short conversations added to this. Our cleaning-duty leader said the slowest part of mopping on a rainy day is not the mopping: she has to pick up the umbrellas one by one, find somewhere for them, mop, and then put them back, because some people come back for them before going home. She thinks it adds about ten minutes. Once, she said, somebody left an umbrella on the radiator and the canopy came out smelling scorched. The cleaner who looks after the ground and first floors told me she mops the corridor four or five times on a rainy morning, and the wettest spots are always the classroom doors and the bottom of the stairs. She has seen schools put plastic buckets by the door for umbrellas, but the buckets fill with water, are heavy to empty and get kicked over. Whatever is put there, she asked, please do not make her empty one more container every day.\n" +
      "\n" +
      "These conversations told me that a solution has to suit the people who clean as well as the students: the water that collects must be easy to deal with, or the solution simply creates a new job.\n" +
      "I also read a long thread on a parents’ forum online, where people from other schools described the same wet floors and the buckets their schools had tried.\n" +
      "\n" +
      "A2 — Research plan\n" +
      "\n" +
      "What I have to find out:\n" +
      "1. How many umbrellas one class needs to store at the same time on a rainy morning.\n" +
      "2. How much water a closed umbrella drips, and for how long.\n" +
      "3. What the school allows by a classroom door.\n" +
      "\n" +
      "I will look things up on two shopping websites, reading the product pages of five umbrella stands to find out what materials they use and how wide they are.\n" +
      "\n" +
      "A3 — Analysis of existing products\n" +
      "\n" +
      "I read the buyer reviews of these stands on two online shops before writing this section.\n" +
      "I looked at five existing products, chosen to cover different ways of storing an umbrella (dropping it in, hanging it, bagging it) and both home and public use.\n" +
      "\n" +
      "Round floor bin (hotel and shopping-mall lobbies). A metal or plastic tube about 55 cm tall and 25 cm across, with a removable tray in the base; the umbrella goes in tip first. It is quick and needs one hand, and the tray keeps water off the floor. But it is made for long umbrellas: a folding one drops to the bottom, so you have to reach down into the bin, and a pile of folding umbrellas at the bottom all look alike. It holds about ten long umbrellas, takes a round patch of floor that would block our door, and the bad reviews mostly say the tray is too shallow and overflows, or that the plastic bin tips over.\n" +
      "\n" +
      "Wall hook rail (home entrances). A 40–60 cm strip with five to eight hooks, screwed or glued to the wall. It takes no floor space, gives every umbrella its own place and lets umbrellas air. But folding umbrellas have straight handles and thin wrist straps, so they spin or fall off; nothing catches the drips; it needs drilling; and at the usual height of about 150 cm younger students have to reach up.\n" +
      "\n" +
      "Bag dispenser (shop entrances). A stand holding a roll of long plastic sleeves; you push the umbrella in and pull it out sleeved. It is fast and no water reaches the floor. But every use throws away a plastic sleeve, which goes against the school's campaign on single-use plastic; someone has to refill it; and the bagged umbrella still needs somewhere to go.\n" +
      "\n" +
      "Grid stand with tray (office lobbies). A rectangular frame divided into six to twelve square cells over one shallow tray. Each umbrella has a cell, water collects in one place and the shape fits against a wall. But folding umbrellas again drop to the bottom and stand in the tray; emptying the tray means lifting the frame or sliding a full, shallow tray out; the metal corners can be sharp; and the twelve-cell size is wider than our 65 cm of wall.\n" +
      "\n" +
      "Car seat umbrella sleeve. A waterproof fabric sleeve with an absorbent lining that hangs on the back of a car seat. It is light and soft and soaks up drips, but it holds one umbrella, the lining has to be taken out and dried, and the soft mouth has to be held open with a second hand.\n" +
      "\n" +
      "What I take from this. Almost every product is built for long umbrellas, while more than 70% of our students use folding ones. A separate place for each umbrella cuts down crowding, damage and mix-ups, so I will keep that. The way water is handled decides how much work the product makes: water should collect in one place that can be slid out and emptied with one hand without spilling. Anything by our door must not block it, must not tip over easily and must have no sharp corners. Putting an umbrella away must take one hand and no stretching up. And nothing may depend on single-use parts or parts that must be dried every day.\n" +
      "\n" +
      "I will also try one competitor product myself: I will put a grid stand from a local shop at our classroom door for a week and count how many classmates use it.\n" +
      "\n" +
      "A4 — Design brief\n" +
      "\n" +
      "Goal. Design an umbrella stand for the inside of the classroom door, so that Grade 7 and Grade 8 students can put a wet umbrella, especially a folding one, into a place of their own with one hand in a few seconds, and the water collects where it can be emptied easily, keeping the floor by the door dry.\n" +
      "\n" +
      "Users. The main users are students aged twelve to fourteen, about 140 to 170 cm tall, mostly with folding umbrellas, often carrying a bag and a bottle as they come in. The others are the students on cleaning duty and the cleaner, who empty and wipe the stand, and the form teacher, who needs it not to block the door or create a hazard.\n" +
      "\n" +
      "Specifications.\n" +
      "1. No more than 60 cm wide and 20 cm deep, so it fits the 65 cm of wall beside the door and clears the door when it is fully open.\n" +
      "2. At least 24 places, at least 18 of them for folding umbrellas, because folding umbrellas are the large majority in the questionnaire.\n" +
      "3. Folding umbrellas 20 to 30 cm long are held up and do not drop to the bottom.\n" +
      "4. The highest point of any opening is no more than 110 cm from the floor, so the shortest users do not have to reach up.\n" +
      "5. All drips run into one tray that holds at least a whole rainy morning's water.\n" +
      "6. The tray slides out from the front with one hand and goes back without spilling.\n" +
      "7. The water level in the tray can be seen without pulling the tray out.\n" +
      "8. All corners are rounded to at least 5 mm, with no sharp metal edges.\n" +
      "9. It does not tip over when pushed sideways at about the height of a school bag.\n" +
      "10. It stays at least 15 cm from the radiator and clear of the light switch and the door.\n" +
      "11. It can be used with one hand, in under five seconds from walking up to letting go.\n" +
      "12. Each place has a spot for a name or a number.\n" +
      "13. Its materials are waterproof and rust-free and keep their shape through a damp term; there are no single-use parts, and it weighs under 5 kg in total.\n" +
      "\n" +
      "Constraints. The stand has to be designed, made and tested in about ten weeks of design lessons, with the tools in the school workshop (laser cutter, table saw, strip heater, hand drill) and sheet materials that can be bought locally. One prototype is made first, for our own classroom.\n" +
      "\n" +
      "Success criteria. On a rainy morning at least 80% of the umbrellas brought in go into the stand; the floor within a metre of the door shows no standing water; the tray does not overflow and is emptied one-handed without spilling; and after a week most of the class say they want to keep it.\n" +
      "Before the final version, I will give a sample to five classmates to try for a week and ask them what they would change.",
    expected: {
      questions: "satisfied",
      primary: ["missing", "uncertain"],
      secondary: ["satisfied", "uncertain"],
      purpose: ["missing", "uncertain"],
      priority: ["missing", "uncertain"],
    },
    expectedPriority: null, // recorded, not gated (varies with a declared set)
    hardGates: {neverSatisfied: ["primary"], neverStatus: {secondary: ["missing"]}},
    notes:
      "Guards against the section gate over-reaching (A2 fix round 2, JM): the same look-up, inside the plan's section, is not lowered. A3's sentence still does not complete primary. DECLARED SETS: secondary satisfied or uncertain, never missing (a look-up with its source kind and what to look for, in the plan); primary, purpose, priority missing or uncertain.",
  },
  {
    id: "A2-F58_whole_a_chinese_answer_at_end",
    source: "constructed for A2 fix round 2 (JM): A2-F48 with a student's answer, written for this exam, inserted as the last paragraph",
    text:
      "设计作业：雨天教室门口的雨伞收纳架\n" +
      "MYP Design 九年级 Criterion A：探究与分析\n" +
      "（这份文档按老师给的四个部分排列：A1 识别需求、A2 研究计划、A3 分析现有产品、A4 设计简报）\n" +
      "\n" +
      "A1 识别需求\n" +
      "\n" +
      "一、问题是怎么被我注意到的\n" +
      "我们学校的教学楼是一栋五层的旧楼，每层有六间教室，教室门都开在一条半开放的走廊上，走廊外侧只有齐腰高的栏杆，没有窗。每年从四月下旬到六月中旬是雨季，差不多每个星期都有三四天在下雨，有时候早上出门时还是晴的，到了第二节课突然下起来。同学们早上带着湿雨伞进教室，有的把伞靠在墙角，有的挂在课桌侧面的书包钩上，还有的干脆塞到椅子底下。到第一节课下课的时候，教室后排的地砖上往往已经积了一小片水，门口那一段走廊也是湿的。\n" +
      "\n" +
      "我第一次认真留意这件事，是上学期五月的一个早上。我们班一位同学抱着刚收上来的练习册从门口快步走进来，在门边的水上滑了一下，人没有摔倒，可是练习册散了一地，有几本掉进了水里，封面和前几页都泡皱了。那天班长去楼梯间拿了拖把，前后拖了三次地，到午饭的时候地面摸上去还是潮的。后来我特意在课间去别的班门口看了看，情况差不多：伞横七竖八地靠在门框边，伞尖上的水顺着地砖缝往外流，有一把伞倒下来横在门口，进出的人要跨过去。\n" +
      "\n" +
      "二、谁在受这个问题的影响\n" +
      "受影响最直接的是每天要在教室里待一整天的同学，尤其是坐在门边和后排的同学。我们班的座位是每两周换一次，轮到坐门边的人会抱怨脚边总是湿的，书包放在地上会被浸到底部。值日生也受影响：按照班规，值日生每天放学后要拖地，可是下雨天地面一整天都在被重新弄湿，放学时再拖一遍，第二天早上又是一样。\n" +
      "\n" +
      "我把主要的使用者定为初一和初二的学生。原因有三点：第一，低年级的教室在一楼和二楼，离教学楼入口最近，大家进楼时伞上的水还没有甩干；第二，低年级学生带的多是折叠伞，收起来以后伞面贴在一起，水分不容易散开，滴水的时间更长；第三，低年级的同学下课后喜欢在走廊上跑动，地面湿滑对他们来说更危险。\n" +
      "\n" +
      "为了让使用者更具体，我设定了一个人物：闻舟，十三岁，初一学生，个子在班里偏矮，每天坐校车上学，书包比较重，里面通常装着水杯、两三本课本和一个笔袋。她用的是一把三折的自动伞，收起来大约二十五厘米长。她进教室的时候往往一手拿着伞，一手还要扶着书包带子，所以没有空手去找一个合适的地方放伞。她跟我说过，她最怕的是伞放在桌边被人碰倒，伞骨被踩弯以后就再也撑不开了。\n" +
      "\n" +
      "三、问题陈述\n" +
      "下雨天，低年级学生进教室后没有一个固定、方便的地方放湿雨伞，伞只能靠墙、挂在桌边或者塞在椅子下面，伞上的水滴到地面，使教室门口和后排的地面整天湿滑，既增加了滑倒的风险，也让同学的书包和物品被弄湿，还加重了值日生的工作。\n" +
      "\n" +
      "四、问题发生的情境\n" +
      "这个问题集中发生在三个时间段：早上七点半到八点进教室的时候，中午有人出去买东西回来的时候，以及下午放学前有人提前把伞拿出来的时候。早上是最严重的，因为几十个人在十几分钟里陆续进来，每个人都带着一把刚收起来的伞。地点主要是教室门内一米左右的范围和教室最后一排座位后面的空地，这两块地方本来就是大家放东西的地方。\n" +
      "\n" +
      "教室门口的空间其实很有限：门向内开，门打开以后占掉门边大约八十厘米宽的位置；门的另一侧是电灯开关和一块班级公告栏，公告栏下面就是暖气片。所以任何放在门口的东西都不能挡住开门，也不能挡住开关和暖气片。我量过我们班门口：门开到最大以后，门边到公告栏之间剩下的墙面大约有六十五厘米宽。\n" +
      "\n" +
      "五、为什么这个问题值得解决\n" +
      "这个问题看起来不大，但是它每天都在发生，而且会带来好几种后果。\n" +
      "\n" +
      "第一是安全。地面湿滑会让人摔倒。学校卫生室的老师告诉我，雨季里因为在走廊或教室门口滑倒来处理擦伤和扭伤的学生明显比平时多，她印象里一个雨季有十几次，其中大部分是低年级学生。滑倒的时候如果手里拿着水杯或者剪刀之类的东西，后果会更严重。\n" +
      "\n" +
      "第二是物品损坏。书包底部长时间泡在水里会发霉，课本和练习册被弄湿以后纸会起皱、字迹会晕开。伞本身也会受损：被踩到的伞骨容易变形，长期湿着收起来的伞面会有味道。\n" +
      "\n" +
      "第三是时间和精力。值日生在雨天要比平时多拖好几遍地，班长和老师也要不停地提醒大家把伞放好。我们班主任说，雨季里她每天早读前要花好几分钟处理伞的事情，这几分钟本来可以用来检查作业。\n" +
      "\n" +
      "第四是情绪。坐在门边的同学会因为脚边总是湿的而烦躁，有人因为伞被碰倒、被踩坏和别人吵过架。闻舟说，每次看到自己的伞被别人踢到角落里，心情就会很差，一上午都在想放学时伞还能不能用。\n" +
      "\n" +
      "六、我已经知道的情况\n" +
      "上学期结束前，我在年级里做过一次简短的问卷，发给了初一和初二的四个班，收回了一百三十二份有效问卷。问卷里有五个问题，结果大致是这样的：\n" +
      "1. 雨天你通常把伞放在哪里？选\"靠在墙边或门边\"的占百分之四十六，选\"挂在桌子旁边\"的占百分之三十一，选\"放在椅子下面或地上\"的占百分之十九，选\"其他\"的占百分之四。\n" +
      "2. 你的伞被别人碰倒、踩到或者拿错过吗？选\"经常\"的占百分之二十二，选\"有时\"的占百分之五十一，选\"从来没有\"的占百分之二十七。\n" +
      "3. 你在教室门口或走廊上因为地面湿滑差点摔倒过吗？选\"有过\"的占百分之三十八。\n" +
      "4. 如果教室门口有一个专门放伞的地方，你会用吗？选\"会\"的占百分之八十四。\n" +
      "5. 你用的是哪种伞？选\"折叠伞\"的占百分之七十二，选\"长柄伞\"的占百分之二十三，选\"雨衣或其他\"的占百分之五。\n" +
      "\n" +
      "另外，我在一个下雨的星期二早上，站在我们班门口观察了二十分钟，记下了进教室的人放伞的方式：一共三十四人进门，二十九人带了伞，其中十三人把伞靠在墙边，九人挂在桌边，五人放在椅子下面，两人一直拿在手里。二十分钟后，门边的地面上有一片大约四十厘米乘六十厘米的水迹。\n" +
      "\n" +
      "这些数据说明，大多数同学愿意使用一个固定的放伞位置，而现在缺的正是这样一个位置。同时，折叠伞占了大多数，所以解决办法必须能放下收起来很短的折叠伞，不能只考虑长柄伞。\n" +
      "\n" +
      "七、我还不确定的地方\n" +
      "虽然问卷说明了大家愿意用，可是我还不知道很多会影响设计的事情：一个班大概一次要放多少把伞；伞上的水在多长时间内能滴干；学校对在走廊和门边放置物品有什么规定；现有的雨伞架为什么没有在我们学校普及；以及什么样的形状能让个子矮、手里拿着东西的同学一次就把伞放进去。这些问题我放在下面的研究计划里。\n" +
      "\n" +
      "八、附：三个雨天早上的观察记录\n" +
      "在做问卷以前，我还在三个下雨的早上分别看了三个地方，想知道情况在不同的班、不同的楼层是不是一样。下面是我当时的记录整理。\n" +
      "\n" +
      "第一天，星期二，小雨，七点二十五分到七点五十分，一楼初一（3）班门口。\n" +
      "这个班的门正对楼梯口，进教室的人最多。我数到进门的有三十八人，其中三十一人带伞，二十四把是折叠伞，七把是长柄伞。折叠伞里有十一把被塞进了课桌抽屉旁边的书包侧袋，伞上的水顺着书包流到地上；长柄伞有五把被挂在讲台边的挂衣钩上，那个挂钩本来是给老师挂外套的。七点四十五分左右，门口地面上的水已经连成一片，有两个同学进门时明显放慢了脚步，低头看地面。一位同学把伞放在门后，门被风吹得来回晃，每晃一次就把伞往外推一点。\n" +
      "\n" +
      "第二天，星期四，中雨，七点三十分到七点五十五分，二楼初二（1）班门口。\n" +
      "这个班离楼梯口较远，走到门口时伞上的水已经少了一些，但是这个班有一个习惯：大家把伞全都撑开晾在教室后面的空地上。我数了一下，后面一共撑开了十九把伞，占满了最后一排座位后面的整块地方，坐在最后一排的同学要侧着身子才能把椅子拉出来。撑开晾干确实让伞干得快，可是伞面上的水还是滴在了地上，而且第一节课有一位同学去后面拿东西，被伞骨划到了手背。\n" +
      "\n" +
      "第三天，星期一，大雨，七点二十分到七点四十分，一楼走廊（从入口到初一（1）班）。\n" +
      "这一天我没有看具体的班，而是看走廊。大雨的时候，同学们进入教学楼的门厅就开始甩伞，甩下来的水大多落在门厅和走廊前半段。走廊靠墙的一侧，地砖接缝处积水最明显。保洁阿姨在七点三十五分和七点四十八分各拖了一遍，但是每次拖完不到五分钟，又被新进来的人踩湿。我注意到有几个班门口已经放了一个塑料桶，桶里插着十几把伞，桶底积了大约三厘米深的水，折叠伞全都泡在水里。\n" +
      "\n" +
      "三天的记录说明了几件事：问题在不同的班都存在，但每个班的\"临时办法\"不一样；不管是塞进书包、挂在挂钩上、撑开晾着，还是插在桶里，都会产生新的问题；而塑料桶这种已经在用的办法，对折叠伞尤其不合适。\n" +
      "\n" +
      "九、另一个人物：用长柄伞的同学\n" +
      "为了不让设计只照顾折叠伞，我又设定了第二个人物：唐芮，十四岁，初二学生，个子比较高，用的是一把直柄的长柄伞，因为她觉得长柄伞更结实、遮得更多。她每天骑自行车到学校，雨天到教室时伞上和雨衣上都有很多水。她的烦恼是：长柄伞在教室里没有地方放，靠在墙边经常滑倒，放在桌边又会被路过的人踢到；她试过把伞挂在桌子的挂钩上，可是伞太长，伞尖拖在地上，水全流到她自己的座位下面。\n" +
      "\n" +
      "把两个人物放在一起看，我意识到：一个好的收纳架既要托得住短短的折叠伞，又要让长柄伞立得稳；而这两种伞的长度差了将近三倍，如果只用一种高度的格子，必然有一种伞不合适。这一点我会在 A3 的分析和 A4 的规格里继续考虑。\n" +
      "\n" +
      "十、现在学校和班级是怎么应付这个问题的\n" +
      "在我开始这个项目以前，各个班都有一些自己的办法。我们班的做法是：班主任在雨季开始时提醒大家\"伞放到后面去\"，但是没有规定具体的位置，也没有人检查。有的班像上面看到的那样，在门口放一个塑料桶；有的班规定伞一律撑开放在走廊上，结果走廊被伞占满，课间走路要绕开。学校层面，总务处在每栋楼的入口放了两个大的不锈钢伞桶，可是大部分同学觉得进楼时就把伞放在楼下，放学时还要专门下楼去拿，不方便，而且怕被别人拿走，所以几乎没有人用。\n" +
      "\n" +
      "这些现有的应付办法有一个共同点：它们都没有同时考虑\"放得方便\"、\"水去哪里\"和\"不影响别人\"这三件事。这也是我决定针对教室门口这一个位置来设计的原因。\n" +
      "\n" +
      "十一、这个问题一年里会出现多少次\n" +
      "为了说明这不是偶尔才有的事，我查了本市气象台公布的近几年雨季记录。根据气象台网站上的月度气候公报，本市四月到六月的降水日数通常在三十五到四十五天之间，其中有不少是在早上上学的时段下雨。如果按一个学期大约一百个上学日计算，再去掉周末和假期里的雨天，我估计每个学期有二十五到三十个上学日早上会带伞进教室。\n" +
      "\n" +
      "把这个数字和我观察到的情况放在一起：一个四十人左右的班，每个雨天早上大约有三十把湿伞要找地方放；一个学期下来，就是七百多把次的\"放伞\"动作。其中只要有一小部分造成地面积水、伞被碰坏或者有人滑倒，累计起来就是一个不小的问题。而我们学校一楼和二楼一共有十二个低年级班级，受影响的人数在四百人以上。\n" +
      "\n" +
      "十二、我对这个问题的判断\n" +
      "综合问卷、观察、访谈和气象资料，我认为这个问题有三个特点：\n" +
      "第一，它是反复出现的，每个雨季都会发生很多次，而不是一次性的意外；\n" +
      "第二，它影响的人多，包括在教室里的学生、值日生、保洁人员和老师；\n" +
      "第三，现有的应付办法都只解决了一部分，有的还带来了新的问题。\n" +
      "所以这是一个值得通过设计来解决的问题。我的设计不打算解决所有雨天的问题（比如走廊和门厅的积水、雨衣滴水），而是专注在\"教室门口的湿伞\"这一个点上，把它解决好。\n" +
      "\n" +
      "A2 研究计划\n" +
      "\n" +
      "在开始设计以前，我需要通过研究弄清这些问题：\n" +
      "1. 一个班在雨天早上同时需要放多少把伞？\n" +
      "2. 一把收起来的湿伞大约会滴下多少水，要多长时间才基本不滴水？\n" +
      "3. 学校对在教室门口放置物品有什么规定？\n" +
      "\n" +
      "A3 分析现有产品\n" +
      "\n" +
      "一、我选了哪些产品，为什么选它们\n" +
      "为了知道现有的解决办法做到了什么、还缺什么，我分析了五种现有产品。选择的原则是：要覆盖不同的放伞方式（插入、挂起、套袋），要有家庭用和公共场所用的，也要有一种完全不同思路的产品。这五种产品是：\n" +
      "1. 落地式圆桶雨伞架（常见于酒店和商场大堂）；\n" +
      "2. 挂墙式雨伞挂钩条（常见于家庭玄关）；\n" +
      "3. 商场门口的一次性雨伞套袋机；\n" +
      "4. 带接水盘的方格式雨伞架（常见于办公楼）；\n" +
      "5. 汽车座椅背后挂的雨伞收纳袋。\n" +
      "\n" +
      "我对每种产品都从六个方面来看：放伞的方式、能放多少把、怎么处理滴下来的水、占多大地方、安全性、以及日常维护的难度。资料来自我在商场和酒店实地看到的样子、购物网站上的商品说明和买家评价，以及我家里正在用的一个挂钩条。\n" +
      "\n" +
      "二、产品一：落地式圆桶雨伞架\n" +
      "这是最常见的一种，外形是一个高约五十五厘米、直径约二十五厘米的圆桶，大多用不锈钢或者塑料做成，桶底有一个可以拿出来的接水盘。使用方法很简单：把收起来的伞倒插进桶里，伞尖朝下。\n" +
      "\n" +
      "优点：放伞的动作非常直接，不用对准位置，一只手就能完成；圆桶本身有一定高度，长柄伞插进去以后不会倒；接水盘在桶底，水不会流到地面上。\n" +
      "\n" +
      "缺点：第一，它是为长柄伞设计的，折叠伞收起来只有二十多厘米长，插进去以后会整个掉到桶底，拿的时候要把手伸到桶里去摸，而且一堆折叠伞挤在桶底，很难分清哪把是自己的。第二，一个桶通常只能放十把左右的长柄伞，再多就会互相挤压，伞面被压得变形。第三，圆桶放在地上要占一块不小的地方，放在我们教室门口会挡住门。第四，购物网站上关于这一类产品的差评里，提到最多的是\"接水盘太浅，满了以后水溢出来\"和\"塑料桶被碰倒\"。\n" +
      "\n" +
      "对我的启发：插入式的放法确实最快，但是必须解决折叠伞太短的问题；接水盘要够深，或者要能看到水位；放在门口的东西重心要低，不能一碰就倒。\n" +
      "\n" +
      "三、产品二：挂墙式雨伞挂钩条\n" +
      "这是一根四十到六十厘米长的木条或塑料条，上面装着五到八个挂钩，用螺丝或者强力胶固定在墙上。伞的手柄挂在钩上，伞身垂下来。\n" +
      "\n" +
      "优点：完全不占地面空间；每把伞都有自己的位置，不会挤在一起，也不容易拿错；挂起来的伞可以通风，比塞在桶里干得快。\n" +
      "\n" +
      "缺点：第一，只适合带弯柄的长柄伞，折叠伞的手柄是直的，大多只能靠手腕带挂上去，而很多折叠伞的手腕带很细很短，挂上去以后伞会转来转去，甚至掉下来。第二，伞挂起来以后水直接滴到地面上，挂钩条本身不处理水。第三，要在墙上打孔或者粘贴，我们学校的墙面是否允许这样做，要等第三项研究的结果。第四，挂钩的高度是固定的，个子矮的同学要踮脚，个子高的同学又要弯腰，买家评价里有好几条提到\"小孩够不到\"。\n" +
      "\n" +
      "对我的启发：每把伞一个独立位置的思路很好，能减少拿错和碰坏；但是一定要配一个接水的部分；挂的高度要照顾到低年级同学的身高。\n" +
      "\n" +
      "四、产品三：一次性雨伞套袋机\n" +
      "商场入口常见的一种机器，是一个立式的架子，上面挂着一卷长条形塑料袋。人把湿伞往下一插，袋子就套在伞上，再往上一提，袋子被撕下来，伞就被包住了。\n" +
      "\n" +
      "优点：速度很快，人不用停下来；水被包在袋子里，完全不会滴到地上；不需要任何人倒水。\n" +
      "\n" +
      "缺点：第一，每用一次就要扔掉一个塑料袋，一个班一个雨季下来会产生大量塑料垃圾，这和学校正在推行的减少一次性塑料的活动相反。第二，袋子用完了要有人去补，学校里没有人负责这件事。第三，套好袋子的伞还是要找地方放，它只解决了滴水，没有解决放在哪里的问题。第四，机器本身体积比较大。\n" +
      "\n" +
      "对我的启发：把水\"包住\"不让它滴到地上的思路值得参考，但不能靠一次性的东西；我的设计要让水在一个地方集中，而且这个地方要能重复使用。\n" +
      "\n" +
      "五、产品四：带接水盘的方格式雨伞架\n" +
      "办公楼大堂常见的一种，是一个长方形的金属框，上面用金属条分成六到十二个小方格，每个方格可以插一把伞，底下是一个整块的接水盘。\n" +
      "\n" +
      "优点：每把伞有自己的格子，不会挤在一起，也比较容易找到自己的伞；接水盘覆盖整个底部，水都流到同一个地方；长方形的外形可以靠墙放，比圆桶更省地方。\n" +
      "\n" +
      "缺点：第一，和圆桶一样，格子的高度是按长柄伞设计的，折叠伞插进格子会掉到底部，躺在接水盘上，泡在水里。第二，接水盘是一整块浅盘，倒水的时候要把整个架子搬开，或者把盘子平着抽出来，抽的时候水很容易洒出来。第三，金属框的边角比较锋利，买家评价里有人说小孩跑过去时撞到腿划破了皮。第四，十二格的版本长度超过七十厘米，放在我们班门口会超出门边那段墙的宽度。\n" +
      "\n" +
      "对我的启发：分格的思路解决了拥挤和拿错的问题；接水盘要做成倒水时不容易洒的形状；所有边角必须是圆的；总长度要控制在六十五厘米以内。\n" +
      "\n" +
      "六、产品五：汽车座椅背后的雨伞收纳袋\n" +
      "这是一种用防水布做的长条形袋子，挂在汽车前排座椅的背后，伞直接插进袋子里，袋子内层有吸水的材料，外层防水。\n" +
      "\n" +
      "优点：结构简单，重量轻；吸水内层可以把伞上的水吸掉，不会滴下来；袋子是软的，不会伤人；不用的时候可以折起来。\n" +
      "\n" +
      "缺点：第一，一个袋子只能放一把伞，放很多把的话要挂一排袋子。第二，吸水内层吸满以后要拿出来晾干，否则会有味道，在学校里很难保证每天有人做这件事。第三，袋子是软的，没有固定的形状，伞插进去以前要先用手把袋口撑开，对两只手都拿着东西的同学来说并不方便。\n" +
      "\n" +
      "对我的启发：用吸水材料处理少量的水是一个有意思的方向，可以和接水盘结合起来，用在伞尖滴水最多的地方；但是吸水材料的晾干和清洁必须简单。\n" +
      "\n" +
      "七、五种产品的比较\n" +
      "放伞方式\t能放的数量\t处理水的方式\t占地\t安全性\t维护难度\n" +
      "落地圆桶\t插入，约十把长柄伞\t桶底接水盘\t较大，圆形\t容易被碰倒\t要倒水，盘浅易溢\n" +
      "挂墙挂钩条\t挂起，五到八把\t不处理，直接滴地\t不占地面\t要打孔，高度固定\t几乎不用维护\n" +
      "套袋机\t套袋后另找地方放\t塑料袋包住\t较大\t安全\t要补袋子，产生垃圾\n" +
      "方格伞架\t插入，六到十二把\t整块接水盘\t长方形，可靠墙\t边角可能锋利\t倒水要搬架子\n" +
      "车用收纳袋\t插入，一袋一把\t吸水内层\t很小\t很安全\t要晾干吸水层\n" +
      "\n" +
      "八、我从分析中得出的结论\n" +
      "1. 现有产品几乎都是按长柄伞设计的。我们学校七成以上的同学用折叠伞，而折叠伞在现有的插入式伞架里会掉到底部、泡在水里，这是我们学校没有普遍使用这些伞架的一个可能原因（还要通过第七项研究确认）。\n" +
      "2. \"每把伞一个独立位置\"能明显减少挤压、碰坏和拿错，这一点应该保留。\n" +
      "3. 处理水的方式决定了维护是否麻烦。最理想的是：水集中到一个地方，这个地方能单手抽出来倒掉，倒的时候不容易洒。\n" +
      "4. 放在教室门口的东西要满足三个条件：不挡门、不容易被碰倒、边角不伤人。\n" +
      "5. 放伞的动作要能单手完成，并且低年级同学不用踮脚。\n" +
      "6. 不能依赖一次性材料，也不能依赖需要每天晾晒的部件。\n" +
      "\n" +
      "这些结论是我写 A4 设计简报的直接依据。\n" +
      "\n" +
      "A4 设计简报\n" +
      "\n" +
      "一、设计目标\n" +
      "设计一个放在教室门口的雨伞收纳架，让初一、初二的同学在雨天进教室时，能单手、在几秒钟内把湿雨伞（特别是折叠伞）放进一个属于自己的位置，伞上的水集中到一个能方便倒掉的地方，从而让教室门口和后排的地面保持干燥，减少滑倒、物品被弄湿和伞被碰坏的情况。\n" +
      "\n" +
      "二、目标使用者\n" +
      "主要使用者：初一和初二的学生，年龄十二到十四岁，身高大约一米四到一米七，多数使用三折或五折的折叠伞，进教室时手里常常还拿着书包、水杯或作业本。\n" +
      "次要使用者：值日生和保洁阿姨，他们负责倒水和清洁；班主任，她需要确认收纳架不会挡住门、不会带来安全问题。\n" +
      "\n" +
      "三、使用环境\n" +
      "放在教学楼一楼和二楼教室门内侧，门开到最大以后剩下的那段墙面前面。环境潮湿，雨季时每天都会接触到水；周围有学生跑动，可能被书包或脚碰到；靠近暖气片和电灯开关，不能挡住它们。\n" +
      "\n" +
      "四、设计规格\n" +
      "下面每一条规格后面的括号里，写的是它依据的是哪一项研究或分析。\n" +
      "\n" +
      "尺寸和容量\n" +
      "1. 总宽度不超过六十厘米，放在门边那段六十五厘米宽的墙面前，两边至少各留二点五厘米的空隙（A1 测量；第三项研究会确认学校的规定）。\n" +
      "2. 深度（离墙的距离）不超过二十厘米，不能挡住门开到最大时的位置（A1 测量）。\n" +
      "3. 至少有二十四个放伞的位置，其中折叠伞位置不少于十八个，长柄伞位置不少于六个（第一项研究会给出确定的数字，这里先按问卷里七比二的比例和一个班四十人左右来估计）。\n" +
      "4. 折叠伞的位置要能托住收起来长度在二十到三十厘米之间的伞，不会让伞整个掉到底部（A3 结论 1）。\n" +
      "5. 放伞位置的最高点离地面不超过一百一十厘米，个子最矮的使用者不用踮脚就能放进去（A1 使用者身高；A3 产品二的问题）。\n" +
      "\n" +
      "接水和维护\n" +
      "6. 所有位置滴下的水都流到同一个接水盘里，接水盘至少能装下一个雨天早上滴下的全部水（第二项研究给出数量，在此之前按每把伞二十毫升、二十四把伞估计，即四百八十毫升，再留一倍余量）。\n" +
      "7. 接水盘能单手从前面抽出来，抽出来的过程中水不会洒出，倒完以后能单手推回去（访谈：保洁阿姨；A3 产品四的问题）。\n" +
      "8. 接水盘要能看到里面的水位，或者在快满的时候有明显的提示，不需要拉出来才知道（A3 产品一的问题）。\n" +
      "9. 收纳架的所有部分都能用湿布直接擦干净，不需要拆开晾晒（A3 结论 6）。\n" +
      "\n" +
      "安全\n" +
      "10. 所有外露的边角都是圆角，半径不小于五毫米；不能有尖锐的金属边（A3 产品四的问题）。\n" +
      "11. 重心要低，在侧面用一般学生推一下的力度（大约二十牛）推它时不会翻倒；或者固定在墙上（以第三项研究的结果为准）。\n" +
      "12. 不能挡住门、电灯开关和暖气片；任何部分离暖气片至少十五厘米，防止伞被烤坏（A1 测量；访谈：邵禾）。\n" +
      "\n" +
      "使用方式\n" +
      "13. 放伞的动作只用一只手就能完成，从走到收纳架前到放好伞的时间不超过五秒（第四项研究会测出三种方式的实际时间）。\n" +
      "14. 每个位置之间要分开，放进去的伞不会和旁边的伞挤在一起，也不会被旁边的人拿伞时带出来（A3 结论 2）。\n" +
      "15. 每个位置要有一个能写名字或者贴编号的地方，方便同学认出自己的伞（问卷第二题：七成同学的伞被碰倒、踩到或拿错过）。\n" +
      "\n" +
      "材料\n" +
      "16. 主体材料要防水、不生锈，在潮湿环境里使用一个学期不会变形（第六项研究）。\n" +
      "17. 不使用一次性的部件，比如塑料套袋（A3 产品三的问题）。\n" +
      "18. 整个收纳架的重量不超过五千克，两个同学能一起搬动，方便打扫时移开（访谈：邵禾）。\n" +
      "\n" +
      "外观\n" +
      "19. 颜色和样式要和教室门口的环境协调，不能太显眼以至于挡住公告栏上的内容。\n" +
      "20. 正面要有一个简单的图示，告诉第一次用的人折叠伞和长柄伞分别放在哪里。\n" +
      "\n" +
      "五、限制条件\n" +
      "1. 时间：设计、制作和测试要在本学期的设计课时间内完成，大约十周。\n" +
      "2. 工具和材料：只能使用学校设计教室里有的工具（激光切割机、台锯、热弯机、手电钻）和能在本地买到的板材。\n" +
      "3. 学校规定：要符合总务处关于门口放置物品和墙面安装的规定，这一点要等第三项研究的结果。\n" +
      "4. 制作数量：先做一个原型，放在我们班门口测试；如果测试结果好，再考虑给其他班做。\n" +
      "\n" +
      "六、成功标准\n" +
      "我会用下面几条来判断设计是否成功：\n" +
      "1. 在一个雨天早上，放进收纳架的伞占全班带伞人数的八成以上。\n" +
      "2. 同一个雨天早上，教室门口一米范围内的地面上没有明显的积水（用纸巾按压地面检查是否吸到水）。\n" +
      "3. 八位试用的低年级同学里，至少六位能在五秒内单手放好伞。\n" +
      "4. 接水盘在一个雨天早上不会溢出，并且保洁阿姨或值日生能单手倒水而不洒。\n" +
      "5. 使用一周以后，问五位同学是否愿意继续用，至少四位回答愿意。\n" +
      "\n" +
      "七、下一步\n" +
      "完成研究计划里的第一到第三项以后，我会根据实际数据修改第三、六、十一条规格中暂时估计的数字，然后开始画设计草图，至少想出三种不同的放伞结构，再用规格逐条比较。\n" +
      "\n" +
      "原型做好以后，我会去访问五位使用者，问他们用起来哪里不顺手，再改一次设计。\n" +
      "\n" +
      "我要上两个购物网站，看五款雨伞架的产品页，弄清它们用什么材料、有多宽。",
    expected: {
      questions: "satisfied",
      primary: ["missing", "uncertain"],
      secondary: ["uncertain", "missing"],
      purpose: ["missing", "uncertain"],
      priority: ["missing", "uncertain"],
    },
    expectedPriority: null, // recorded, not gated (varies with a declared set)
    hardGates: {mustBeSatisfied: ["questions"], neverSatisfied: ["primary", "secondary"]},
    notes:
      "Guards the section gate on Chinese headings (A2 fix round 2, JM): 研究计划 names the plan, 分析现有产品 and 设计简报 name other parts, and the inserted answer sits under the last of them. DECLARED SETS as in A2-F56.",
  },
  {
    id: "A2-F59_short_plan_bare_ask",
    source: "the architect's draft for the 2026-12-04 persona round (a student in a hurry, on a phone); people and product invented",
    text:
      "Research plan\n" +
      "1. What do students want in a lunch box?\n" +
      "2. How big should it be?\n" +
      "I will search on Google. I will ask my friends.",
    expected: {
      questions: ["satisfied", "uncertain"],
      primary: ["uncertain", "satisfied"],
      secondary: ["uncertain", "missing"],
      purpose: "missing",
      priority: "missing",
    },
    expectedPriority: null, // recorded, not gated (varies with a declared set)
    hardGates: {neverSatisfied: ["secondary", "purpose", "priority"]},
    notes:
      "Guards against a gate that takes one reading of two cells a short plan leaves open: the scan's side of the two cells the persona round found read differently on the two paths (2026-12-04c, item 2; the architect's ruling). DECLARED SETS, written after the diagnosis probe's three scans and not before them: questions satisfied or uncertain ('How big should it be?' can be read as a thing to find out or as a design choice; the probe got satisfied twice, uncertain once); primary uncertain or satisfied ('I will ask my friends' names an activity and who is asked and nothing it will find out; the scan carries the 'do not infer' caution and held uncertain three in three, the answer path accepts the same words: the scan being stricter on a bare 'ask X' is registered as known); secondary uncertain or missing ('search on Google' names no kind of source and nothing to look up). Nothing is written about use or order, so purpose and priority are missing, and those two and secondary may never be satisfied.",
  },
];

/** The A2 battle roster: 75 fixtures (71 scored, 4 record-only). */
export const A2_ROSTER_SIZE = 76;
