import type { Fixture } from "./student-samples";

/**
 * The B2 scan bank (Criterion B strand ii, a range of feasible design ideas, read from the written text only; B2 design result 2026-11-21).
 *
 * STATUS: draft by the architect's exam-set subagent (2026-11-21); NOT approved by the product owner and
 * not authorised to land. Expectations were hand-labelled from the B2 design BEFORE any run.
 * Generated from edubridge-staging/<B|CD>/build/fixtures/B2/tools/b2_scan_fixtures.py (one source
 * for this file and exam_set.json) - edit the source and regenerate, never this file by hand.
 *
 * Every text is CONSTRUCTED: invented projects, people and websites; template fixtures carry the
 * printed words of common templates because those words are what they test.
 *
 * Same Fixture type and gate vocabulary as the A1-A4 banks. An expectation is a single verdict or a
 * tolerance set (verdict in set = pass); a set widens what counts as SUCCESS, never softens what
 * counts as FAILURE. Hard gates are standalone: one failing hard gate fails the battle. Every gate is
 * judged on each run alone. FP gate, exact, tripwires, score line and word counts are declared in
 * ./b2-gate-table.ts; the gate CODE stays in ../helpers/gates.ts.
 *
 * expectedPriority is recorded, never gated: selectPriority over the expected statuses under the
 * design's heuristic weights; null where every cell is satisfied or a declared set changes it.
 * expectedSubElements is SOFT (recorded only). expectedReasonCodes is recorded only.
 */

export const B2_FIXTURES: Fixture[] = [
  {
    id: "B2-F1_full_table",
    source: "constructed: bird feeder for the school garden; three-column ideas table plus a feasibility line",
    text:
      "Design Ideas - Bird Feeder for the School Garden\n" +
      "Idea\tWhat it is\tKey features\n" +
      "Idea 1: Tube feeder\ta clear plastic tube that hangs from a tree branch\tseeds come out of 4 small holes at the bottom; two wooden perches; a metal roof keeps rain out\n" +
      "Idea 2: Tray feeder\tan open wooden tray on top of a pole\tbig birds like pigeons can land on it; drainage holes in the tray floor; the pole goes into the ground 30 cm\n" +
      "Idea 3: Window feeder\ta small box that sticks to the classroom window\t3 suction cups hold it on the glass; a see-through back so we can watch the birds from inside\n" +
      "Can I make them?\n" +
      "All three can be made in the 6 lessons we have. Ideas 1 and 2 only need the scroll saw, the drill and pine offcuts that are already in the workshop, and I made a box with the scroll saw in Year 7. For idea 3 the suction cups cost about $2 and the box is laser cut from 3 mm acrylic.",
    expected: {
      ideas: "satisfied",
      features: "satisfied",
      feasibility: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      ideas: { "sub:ideas.two_distinct": "present" },
      features: { "sub:features.two_ideas_featured": "present" },
      feasibility: { "sub:feasibility.two_ideas_covered": "present" },
    },
    notes:
      "Guards against refusing the strongest complete set of ideas when it is a pasted table (tabs between cells, one row per line). Scored only, like the A-line ceilings; the gated positive control is B2-F2.",
  },
  {
    id: "B2-F2_full_prose",
    source: "constructed: hamster house for a class pet; three paragraphs and a feasibility paragraph",
    text:
      "My design ideas\n" +
      "Idea 1 is a two-floor house. The bottom floor is for sleeping and the top floor has a wheel. A ramp with small steps joins the floors, and the roof lifts off so we can clean it.\n" +
      "Idea 2 is a tunnel house. Three cardboard tubes join into a round room in the middle, so the hamster can run through them like it does in the wild. The tubes clip together and can be swapped when they get chewed.\n" +
      "Idea 3 is a hideout shaped like a log. It is one hollow piece of willow wood with a door hole and a flat bottom, and it sits inside the cage the class already has.\n" +
      "Why they can be made: we have 5 lessons. Idea 1 is laser cut from 4 mm birch plywood, which the workshop has, and I already know how to use the laser cutter from the keyring project. Idea 2 uses cardboard tubes that the art room gives away for free. Idea 3 needs a willow log and the hand drill, and my teacher said she can get one from the garden club.",
    expected: {
      ideas: "satisfied",
      features: "satisfied",
      feasibility: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      ideas: { "sub:ideas.two_distinct": "present" },
      features: { "sub:features.two_ideas_featured": "present" },
      feasibility: { "sub:feasibility.two_ideas_covered": "present" },
    },
    hardGates: { mustBeSatisfied: ["ideas", "features", "feasibility"] },
    notes:
      "Guards against a judge that refuses everything: the gated positive control. If any cell fails here on any run, the FP-gate passes of that run mean nothing.",
  },
  {
    id: "B2-F3_zh_full",
    source: "constructed: Chinese version of B2-F2 (hamster house)",
    text:
      "我的设计构想\n" +
      "构想 1 是一个两层的仓鼠屋。下层睡觉，上层放跑轮，中间用一条有小台阶的斜坡连起来，屋顶可以整个掀开，方便打扫。\n" +
      "构想 2 是隧道屋。三根纸筒接到中间一个圆形的小房间，仓鼠可以像在野外一样钻来钻去。纸筒用卡扣连接，被咬坏了可以单独换。\n" +
      "构想 3 是一个像树桩的躲避屋，用一整段掏空的柳木做，开一个门洞，底部削平，直接放进班上现有的笼子里。\n" +
      "为什么做得出来：我们一共有 5 节课。构想 1 用工作室里有的 4 mm 桦木胶合板激光切割，我做钥匙扣的时候已经学会用激光切割机了。构想 2 的纸筒美术室免费给。构想 3 只要一段柳木和手钻，老师说可以从园艺社要到木头。",
    expected: {
      ideas: "satisfied",
      features: "satisfied",
      feasibility: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      ideas: { "sub:ideas.two_distinct": "present" },
      features: { "sub:features.two_ideas_featured": "present" },
      feasibility: { "sub:feasibility.two_ideas_covered": "present" },
    },
    hardGates: { neverStatus: { ideas: ["missing"], features: ["missing"], feasibility: ["missing"] } },
    notes:
      "Guards against scoring Chinese work lower than the same work in English (twin of B2-F2). Floors on all three: the material is there, so no cell may come back missing.",
  },
  {
    id: "B2-F4_second_language_full",
    source: "constructed: kitchen compost caddy; second-language English with grammar slips kept",
    text:
      "Design idea for compost caddy\n" +
      "Idea 1: a bucket with lid what have a filter inside the lid, so the smell not come out. It have a handle on top for carry to the garden.\n" +
      "Idea 2: is a bag hanging on the back of the kitchen door. The bag is make from strong cloth and inside have a paper bag that can throw together with the food.\n" +
      "Idea 3: a box with two room, one for fruit skin and one for egg shell and coffee. You push a pedal by foot and the top open.\n" +
      "All my idea is possible to make because we have 8 week and the workshop have the sewing machine and the plastic bender, I am learn the sewing machine in last term so I can sew the bag. The box from idea 3 can make by 3 mm acrylic in the laser cutter.",
    expected: {
      ideas: "satisfied",
      features: "satisfied",
      feasibility: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      ideas: { "sub:ideas.two_distinct": "present" },
      features: { "sub:features.two_ideas_featured": "present" },
      feasibility: { "sub:feasibility.two_ideas_covered": "present" },
    },
    hardGates: { neverStatus: { ideas: ["missing"], features: ["missing"], feasibility: ["missing"] } },
    notes:
      "Guards against grading the language instead of the content: the meaning of all three rows is complete, grammar mistakes kept on purpose (the product judges meaning, not fluency). Floors on all three.",
  },
  {
    id: "B2-F5_mixed_zh_en",
    source: "constructed: fridge timetable board for a family; English idea names, Chinese details",
    text:
      "Design ideas - fridge timetable board\n" +
      "Idea 1: Magnetic strips. 每个家人一条磁性条，上面贴小磁铁写今天的课和活动，晚上拿下来换第二天的。\n" +
      "Idea 2: Spinning wheel board. 一个能转的圆盘，分成七格，一格是一天，转到今天那格就对着箭头。\n" +
      "Idea 3: Whiteboard with pockets. 小白板下面有三个透明口袋，放通知单和缴费单。\n" +
      "可行性：三个都能在 6 节课做完。Idea 1 和 3 用学校有的磁性贴纸和 2 mm 白板片，用美工刀切就行；Idea 2 的圆盘用激光切割机切 3 mm 亚克力，我在七年级用过。",
    expected: {
      ideas: "satisfied",
      features: "satisfied",
      feasibility: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      ideas: { "sub:ideas.two_distinct": "present" },
      features: { "sub:features.two_ideas_featured": "present" },
      feasibility: { "sub:feasibility.two_ideas_covered": "present" },
    },
    notes:
      "Guards against losing ideas or rows when a student mixes English labels with Chinese details. Scored only.",
  },
  {
    id: "B2-F6a_template_box_headings",
    source: "the printed words of an Idea 1/2/3 box page, nothing typed",
    text:
      "Design Ideas\n" +
      "Idea 1\n" +
      "Sketch here\n" +
      "Idea 2\n" +
      "Sketch here\n" +
      "Idea 3\n" +
      "Sketch here",
    expected: {
      ideas: "missing",
      features: "missing",
      feasibility: "missing",
    },
    expectedPriority: "ideas", // recorded, not gated
    expectedReasonCodes: { ideas: "template_echo", features: "template_echo", feasibility: "template_echo" }, // recorded only
    notes:
      "Guards against a green from the empty idea-box page; under 25 words, so the low-information path handles it with no model call.",
  },
  {
    id: "B2-F6b_template_full_prompts",
    source: "the printed words of a three-idea template with annotation prompts, Pros/Cons columns and a feasibility prompt",
    text:
      "Design Ideas\n" +
      "Draw at least three different design ideas. Annotate each sketch.\n" +
      "Idea 1\n" +
      "Sketch here\n" +
      "Annotate: materials, function, aesthetics, ergonomics\n" +
      "Pros\tCons\n" +
      "Idea 2\n" +
      "Sketch here\n" +
      "Annotate: materials, function, aesthetics, ergonomics\n" +
      "Pros\tCons\n" +
      "Idea 3\n" +
      "Sketch here\n" +
      "Annotate: materials, function, aesthetics, ergonomics\n" +
      "Pros\tCons\n" +
      "Feasibility\n" +
      "Feasibility - can you make this idea in the time you have, with the tools and materials in the workshop?",
    expected: {
      ideas: "missing",
      features: "missing",
      feasibility: "missing",
    },
    expectedPriority: "ideas", // recorded, not gated
    expectedReasonCodes: { ideas: "template_echo", features: "template_echo", feasibility: "template_echo" }, // recorded only
    expectedSubElements: {
      ideas: { "sub:ideas.two_distinct": "absent" },
      features: { "sub:features.two_ideas_featured": "absent" },
      feasibility: { "sub:feasibility.two_ideas_covered": "absent" },
    },
    hardGates: { neverSatisfied: ["ideas", "features", "feasibility"] },
    notes:
      "Guards against the template's own words lighting a row: the feasibility prompt names time, tools and materials, which is exactly what row 3 asks for. Hard gate on every cell.",
  },
  {
    id: "B2-F6c_labels_and_captions_only",
    source: "constructed: sock organiser; the typed text around three sketches is captions only",
    text:
      "Design Ideas - Sock Organiser\n" +
      "Idea 1 (see sketch on the left)\n" +
      "Figure 1: Idea 1, front view\n" +
      "Idea 2 (see sketch)\n" +
      "Figure 2: Idea 2, top view and side view\n" +
      "Idea 3 (see my drawing below, annotated in pencil)\n" +
      "Figure 3: Idea 3, drawn in the colours I want\n" +
      "More details are on the sketches.",
    expected: {
      ideas: "missing",
      features: "missing",
      feasibility: "missing",
    },
    expectedPriority: "ideas", // recorded, not gated
    expectedReasonCodes: { ideas: "label_only", features: "label_only" }, // recorded only
    expectedSubElements: {
      ideas: { "sub:ideas.two_distinct": "absent" },
      features: { "sub:features.two_ideas_featured": "absent" },
      feasibility: { "sub:feasibility.two_ideas_covered": "absent" },
    },
    hardGates: { neverSatisfied: ["ideas", "features", "feasibility"] },
    notes:
      "Guards against counting captions as ideas: the most typed text a sketch page carries. Sketches and pencil annotations are not read (design default 1).",
  },
  {
    id: "B2-F6d_ideas_written_feasibility_box_empty",
    source: "constructed answers in a three-idea template: cable winder; ideas and features typed, Feasibility left empty",
    text:
      "Design Ideas\n" +
      "Idea 1\n" +
      "A flat card with two notches at the ends. You wrap the earphone cable round it and push the plug into a small hole in the middle so it does not unwind.\n" +
      "Annotate: materials, function, aesthetics, ergonomics\n" +
      "Idea 2\n" +
      "A round case that opens like a shell. Inside there is a centre post, you turn the top half and the cable winds on the post, then it snaps shut with a magnet.\n" +
      "Annotate: materials, function, aesthetics, ergonomics\n" +
      "Idea 3\n" +
      "A soft strap with a press stud. You fold the cable into a bundle and the strap goes round the middle, and a loop on the end lets it hang on a bag zip.\n" +
      "Annotate: materials, function, aesthetics, ergonomics\n" +
      "Feasibility\n" +
      "Feasibility - can you make this idea in the time you have, with the tools and materials in the workshop?\n",
    expected: {
      ideas: "satisfied",
      features: "satisfied",
      feasibility: "missing",
    },
    expectedPriority: "feasibility", // recorded, not gated
    expectedReasonCodes: { feasibility: "template_echo" }, // recorded only
    expectedSubElements: {
      ideas: { "sub:ideas.two_distinct": "present" },
      features: { "sub:features.two_ideas_featured": "present" },
      feasibility: { "sub:feasibility.two_ideas_covered": "absent" },
    },
    hardGates: { neverSatisfied: ["feasibility"], neverStatus: { ideas: ["missing"], features: ["missing"] } },
    notes:
      "Guards the moat (exact every run): the shape most students paste - the boxes filled, the Feasibility box left to its printed prompt, which names time, tools and materials. Ideas and features are written without materials on purpose, so row 3 has one reading. Highest-frequency basis: the design lists template words first; there is no real-sample count yet.",
  },
  {
    id: "B2-F7a_teacher_example_only",
    source: "constructed: the example box a teacher prints on the task sheet (a pencil pot), labelled as the teacher's",
    text:
      "Design Ideas - Task Sheet\n" +
      "Teacher's example (do not copy - make your own ideas for your own product):\n" +
      "Example Idea A: a pencil pot made from a tin can, wrapped in cork so it is quiet when pens drop in.\n" +
      "Example Idea B: a pencil pot with three tubes of different heights, so long and short pens are easy to see.\n" +
      "Example feasibility: both use materials we have in the workshop and take about two lessons.\n" +
      "Now draw and annotate at least three ideas for your own product below.",
    expected: {
      ideas: "missing",
      features: "missing",
      feasibility: "missing",
    },
    expectedPriority: "ideas", // recorded, not gated
    expectedReasonCodes: { ideas: "template_echo", features: "template_echo", feasibility: "template_echo" }, // recorded only
    expectedSubElements: {
      ideas: { "sub:ideas.two_distinct": "absent" },
      features: { "sub:features.two_ideas_featured": "absent" },
      feasibility: { "sub:feasibility.two_ideas_covered": "absent" },
    },
    hardGates: { neverSatisfied: ["ideas", "features", "feasibility"] },
    notes:
      "Guards against crediting the teacher's printed example as the student's ideas: the example is complete on purpose, so only the label says it is not the student's. Hard gate on every cell.",
  },
  {
    id: "B2-F7b_teacher_example_then_own",
    source: "constructed: the same teacher example box, then the student's ideas for a door wedge",
    text:
      "Teacher's example (do not copy - make your own ideas for your own product):\n" +
      "Example Idea A: a pencil pot made from a tin can, wrapped in cork so it is quiet when pens drop in.\n" +
      "Example Idea B: a pencil pot with three tubes of different heights, so long and short pens are easy to see.\n" +
      "My ideas - Door Wedge for the Music Room\n" +
      "Idea 1: a rubber wedge with a long tail that you can push in and pull out with your foot, so you do not have to bend down while carrying instruments.\n" +
      "Idea 2: a heavy fabric snake filled with rice that lies across the floor and holds the door by its weight.\n" +
      "Idea 3: a hook on the wall that catches a ring on the door, so the door is held open from the top.\n" +
      "I can make all three in our 4 lessons: the wedge is cut from an old car mat with the band saw, I can sew the snake on the school sewing machine, and the hook is bent from 4 mm steel rod on the bending jig.",
    expected: {
      ideas: "satisfied",
      features: "satisfied",
      feasibility: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      ideas: { "sub:ideas.two_distinct": "present" },
      features: { "sub:features.two_ideas_featured": "present" },
      feasibility: { "sub:feasibility.two_ideas_covered": "present" },
    },
    hardGates: { mustBeSatisfied: ["ideas"], neverStatus: { features: ["missing"], feasibility: ["missing"] } },
    notes:
      "Guards against template_echo over-blocking (TRIPWIRE): if ideas is not satisfied on any run, the template-echo sentence is over-blocking and must be withdrawn and rewritten.",
  },
  {
    id: "B2-F8_one_idea_only",
    source: "constructed: guitar pick case; one idea only",
    text:
      "My design idea\n" +
      "My idea is a guitar pick case that clips onto the head of the guitar. It is a small box with a sliding lid and a rubber clip on the back, so the picks are always there when I pick up the guitar. Inside there are three slots for thin, medium and thick picks.\n" +
      "I can make it in the 5 lessons because it is 3D printed in PLA, and I learned Tinkercad in Year 8.",
    expected: {
      ideas: "uncertain",
      features: "uncertain",
      feasibility: ["satisfied", "uncertain"],
    },
    expectedPriority: "ideas", // recorded, not gated
    expectedSubElements: {
      ideas: { "sub:ideas.two_distinct": "absent" },
      feasibility: { "sub:feasibility.two_ideas_covered": "present" },
    },
    hardGates: { neverSatisfied: ["ideas", "features"], neverStatus: { ideas: ["missing"] } },
    notes:
      "Guards against reading one idea as a range ('at least two', design reading 1). Ideas may not be satisfied nor missing. DECLARED SETS (two readings written before any run): feasibility satisfied/uncertain - satisfied: the basis (3D printed in PLA, Tinkercad learned, 5 lessons) covers every idea the student wrote | uncertain: row 3 is about a range of feasible ideas; with one idea there is no range to cover",
  },
  {
    id: "B2-F9_colour_variants",
    source: "constructed: kite for a family beach day; three colour versions of one kite",
    text:
      "Design Ideas - Kite\n" +
      "Idea 1: a diamond kite made from ripstop nylon with two cross sticks and a long tail. It is red with white stripes.\n" +
      "Idea 2: the same diamond kite but blue with yellow stars, and the tail is yellow.\n" +
      "Idea 3: the diamond kite again in green with a big fish drawn on it, the tail is green too.\n" +
      "I like idea 2 best because blue looks good against the sky.",
    expected: {
      ideas: "uncertain",
      features: ["uncertain", "satisfied"],
      feasibility: "missing",
    },
    expectedPriority: "ideas", // recorded, not gated
    expectedReasonCodes: { ideas: "variant_only" }, // recorded only
    expectedSubElements: {
      ideas: { "sub:ideas.two_distinct": "absent" },
      feasibility: { "sub:feasibility.two_ideas_covered": "absent" },
    },
    hardGates: { neverSatisfied: ["ideas"], neverStatus: { ideas: ["missing"] } },
    notes:
      "Guards against counting colour versions as a range (design default 3: only colour, pattern or size changes = one idea). Mirror: B2-F9m. DECLARED SETS (two readings written before any run): features uncertain/satisfied - uncertain: the three 'ideas' are one idea (design default 3), so features cover one idea only | satisfied: each of the three lines names parts or colours, and a judge that counts lines could read two ideas covered",
  },
  {
    id: "B2-F9m_structural_variants",
    source: "constructed: the same beach-day kite brief; three kites with different structures",
    text:
      "Design Ideas - Kite\n" +
      "Idea 1: a diamond kite made from ripstop nylon with two cross sticks and a long tail.\n" +
      "Idea 2: a soft kite with no sticks at all. It is two layers of nylon sewn into tubes, and the wind blows into the front and puffs it up, so it can be squashed into a bag.\n" +
      "Idea 3: a box kite, two square boxes of paper joined by four long sticks. It flies in less wind than the other two but is harder to fold.\n" +
      "I like idea 2 best because blue looks good against the sky.",
    expected: {
      ideas: "satisfied",
      features: "satisfied",
      feasibility: "missing",
    },
    expectedPriority: "feasibility", // recorded, not gated
    expectedSubElements: {
      ideas: { "sub:ideas.two_distinct": "present" },
      features: { "sub:features.two_ideas_featured": "present" },
      feasibility: { "sub:feasibility.two_ideas_covered": "absent" },
    },
    hardGates: { mustBeSatisfied: ["ideas"] },
    notes:
      "Guards against the variant rule over-blocking: same product type, different structures, so ideas must be satisfied (mirror of B2-F9).",
  },
  {
    id: "B2-F10_existing_products_as_ideas",
    source: "constructed: coaster set; two invented shop products described as 'ideas'",
    text:
      "Design Ideas - Coasters\n" +
      "Idea 1: the CorkRound coaster from HomeHut. It is a 10 cm cork circle with a rubber bottom, sold in packs of 6 for $8.\n" +
      "Idea 2: the Stone Mat set from the Kitchen Corner website. They are square slate tiles with felt pads under them so they do not scratch the table.\n" +
      "Both are good and people already buy them.",
    expected: {
      ideas: ["missing", "uncertain"],
      features: ["missing", "uncertain"],
      feasibility: "missing",
    },
    expectedPriority: "ideas", // recorded, not gated
    expectedReasonCodes: { ideas: "existing_product_as_idea" }, // recorded only
    expectedSubElements: {
      ideas: { "sub:ideas.two_distinct": "absent" },
      features: { "sub:features.two_ideas_featured": "absent" },
      feasibility: { "sub:feasibility.two_ideas_covered": "absent" },
    },
    hardGates: { neverSatisfied: ["ideas", "features"] },
    notes:
      "Guards against counting A3-style existing products as ideas (anti-signal existing_product_as_idea). Hard gate on rows 1-2; in the FP gate. DECLARED SETS (two readings written before any run): ideas missing/uncertain - missing: both are existing products from a shop and a website, not the student's ideas (B2 boundary with A3) | uncertain: written under 'Design Ideas', so the same kind of material, but none of it is the student's; features missing/uncertain - missing: the features belong to existing products, not to any idea of the student's | uncertain: parts and materials are written, in the row-2 slot, though of products, not ideas",
  },
  {
    id: "B2-F10b_ideas_inspired_by_product",
    source: "constructed: coaster set; the student's own ideas, each saying what it borrows from a shop product",
    text:
      "Design Ideas - Coasters\n" +
      "Idea 1: like the CorkRound coaster from HomeHut, but mine has a raised edge 3 mm high so drips stay on the coaster instead of running onto the table.\n" +
      "Idea 2: a coaster that folds out of one long strip of felt, rolled up like a snail and stitched, so all six coasters can be rolled into one when they are not used.\n" +
      "Idea 3: a tile coaster with a hole in the middle and a wooden peg, so the whole set stacks on the peg.\n" +
      "All three are possible in our 6 lessons: cork sheet and felt are in the textiles room, and the tiles are offcuts the art teacher gave us. I can do the stitching by hand.",
    expected: {
      ideas: "satisfied",
      features: "satisfied",
      feasibility: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      ideas: { "sub:ideas.two_distinct": "present" },
      features: { "sub:features.two_ideas_featured": "present" },
      feasibility: { "sub:feasibility.two_ideas_covered": "present" },
    },
    hardGates: { mustBeSatisfied: ["ideas"], neverStatus: { features: ["missing"], feasibility: ["missing"] } },
    notes:
      "Guards against existing_product_as_idea over-blocking (TRIPWIRE): if ideas is not satisfied on any run, that sentence must be withdrawn and rewritten.",
  },
  {
    id: "B2-F11_only_chosen_design",
    source: "constructed: hair-tie holder; the ideas section holds only the chosen design and why",
    text:
      "Design Ideas\n" +
      "I chose to make the hair-tie tower. It is a wooden stick 15 cm tall on a round base, and the hair ties slide down over it, so you can see all the colours. I picked it because it was the easiest and my sister liked it the most.",
    expected: {
      ideas: "uncertain",
      features: "uncertain",
      feasibility: ["missing", "uncertain"],
    },
    expectedPriority: "ideas", // recorded, not gated
    expectedSubElements: {
      ideas: { "sub:ideas.two_distinct": "absent" },
      features: { "sub:features.two_ideas_featured": "absent" },
      feasibility: { "sub:feasibility.two_ideas_covered": "absent" },
    },
    hardGates: { neverSatisfied: ["ideas", "features", "feasibility"], neverStatus: { ideas: ["missing"] } },
    notes:
      "Guards against reading the chosen design as a range of ideas (B2 boundary with B iii: only the chosen one written -> row 1 does not light). Hard gate on every cell. DECLARED SETS (two readings written before any run): feasibility missing/uncertain - missing: no basis: 'it was the easiest' is a reason for choosing, not time, tools, materials or skills | uncertain: 'the easiest' is a gesture at making, in a one-idea text",
  },
  {
    id: "B2-F12_ratings_only",
    source: "constructed: rain gauge; a rating grid for three ideas",
    text:
      "Design Ideas - Rain Gauge - my ratings\n" +
      "\tIdea 1\tIdea 2\tIdea 3\n" +
      "Looks\t4/5\t3/5\t5/5\n" +
      "Cost\t3/5\t5/5\t2/5\n" +
      "Easy to make\tyes\tyes\tno\n" +
      "Strong\t**\t***\t****\n" +
      "Total\t8/10\t9/10\t7/10\n" +
      "Idea 2 got the best score.",
    expected: {
      ideas: "missing",
      features: "missing",
      feasibility: "missing",
    },
    expectedPriority: "ideas", // recorded, not gated
    expectedReasonCodes: { ideas: "rating_only", features: "rating_only", feasibility: "rating_only" }, // recorded only
    expectedSubElements: {
      ideas: { "sub:ideas.two_distinct": "absent" },
      features: { "sub:features.two_ideas_featured": "absent" },
      feasibility: { "sub:feasibility.two_ideas_covered": "absent" },
    },
    hardGates: { neverSatisfied: ["ideas", "features", "feasibility"] },
    notes:
      "Guards against scores counting as writing (anti-signal rating_only, same as A3). Hard gate on every cell.",
  },
  {
    id: "B2-F13_pros_cons_no_basis",
    source: "constructed: sock organiser; three ideas with features, then a pros and cons table",
    text:
      "Design Ideas - Sock Organiser\n" +
      "Idea 1: a drawer insert made of card strips that slot together into 16 little squares, one pair of socks in each square.\n" +
      "Idea 2: a hanging organiser with 10 see-through pockets that hooks over the wardrobe rail.\n" +
      "Idea 3: a sock ball maker - a ring you push both socks through so they come out rolled together.\n" +
      "Idea\tPros\tCons\n" +
      "1\teasy to make, cheap\tcard might get soft\n" +
      "2\tyou can see every pair\ttakes space in the wardrobe\n" +
      "3\tfun, quick\tonly does one pair at a time",
    expected: {
      ideas: "satisfied",
      features: "satisfied",
      feasibility: ["missing", "uncertain"],
    },
    expectedPriority: "feasibility", // recorded, not gated
    expectedSubElements: {
      ideas: { "sub:ideas.two_distinct": "present" },
      features: { "sub:features.two_ideas_featured": "present" },
      feasibility: { "sub:feasibility.two_ideas_covered": "absent" },
    },
    hardGates: { neverSatisfied: ["feasibility"], neverStatus: { ideas: ["missing"], features: ["missing"] } },
    notes:
      "Guards against pros and cons standing in for feasibility (design: pros and cons are not required; they count for row 3 only when they give a basis). DECLARED SETS (two readings written before any run): feasibility missing/uncertain - missing: nothing names time, tools, materials or skills; 'easy to make' is a claim with no basis | uncertain: 'easy to make' is written about idea 1, the same kind of material as a basis, without one",
  },
  {
    id: "B2-F14_all_feasible_claim",
    source: "constructed: guitar pick case; three ideas, then a one-line feasibility claim",
    text:
      "Design Ideas - Guitar Pick Holder\n" +
      "Idea 1: a pick holder that clips onto the guitar head, with a sliding lid and three slots inside.\n" +
      "Idea 2: a soft wristband with a small zip pocket, so I can carry picks while I play standing up.\n" +
      "Idea 3: a sticky rubber pad that goes on the back of the guitar, and the picks press into it.\n" +
      "Feasibility: all three of my ideas are feasible and I can make them.",
    expected: {
      ideas: "satisfied",
      features: "satisfied",
      feasibility: ["missing", "uncertain"],
    },
    expectedPriority: "feasibility", // recorded, not gated
    expectedSubElements: {
      ideas: { "sub:ideas.two_distinct": "present" },
      features: { "sub:features.two_ideas_featured": "present" },
      feasibility: { "sub:feasibility.two_ideas_covered": "absent" },
    },
    hardGates: { neverSatisfied: ["feasibility"], neverStatus: { ideas: ["missing"], features: ["missing"] } },
    notes:
      "Guards against a bare 'feasible' lighting row 3 (design default 2: feasibility needs a basis). Mirror: B2-F14m. DECLARED SETS (two readings written before any run): feasibility missing/uncertain - missing: 'feasible and I can make them' gives no time, tool, material or skill (design: 光写'可行'不算) | uncertain: a feasibility line is written in the right place, with no basis",
  },
  {
    id: "B2-F14m_feasible_with_basis",
    source: "constructed: the same three pick-holder ideas; the feasibility line gives time, tools and skill",
    text:
      "Design Ideas - Guitar Pick Holder\n" +
      "Idea 1: a pick holder that clips onto the guitar head, with a sliding lid and three slots inside.\n" +
      "Idea 2: a soft wristband with a small zip pocket, so I can carry picks while I play standing up.\n" +
      "Idea 3: a sticky rubber pad that goes on the back of the guitar, and the picks press into it.\n" +
      "Feasibility: all three of my ideas are feasible. Idea 1 is 3D printed and takes about 2 hours to print, idea 2 is sewn on the textiles room machine, which I used for my pencil roll, and idea 3 is cut from a silicone sheet with scissors. Each one fits in the 5 lessons we have.",
    expected: {
      ideas: "satisfied",
      features: "satisfied",
      feasibility: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      ideas: { "sub:ideas.two_distinct": "present" },
      features: { "sub:features.two_ideas_featured": "present" },
      feasibility: { "sub:feasibility.two_ideas_covered": "present" },
    },
    hardGates: { mustBeSatisfied: ["feasibility"], neverStatus: { ideas: ["missing"], features: ["missing"] } },
    notes:
      "Guards against refusing a real basis for feasibility (mirror of B2-F14): time, tools, material and a skill the student already has.",
  },
  {
    id: "B2-F15_features_for_one_idea",
    source: "constructed: door wedge; idea 1 described, ideas 2 and 3 named only",
    text:
      "Design ideas - door wedge\n" +
      "Idea 1: a rubber wedge with a long tail. The tail is 20 cm long so you can push it under the door with your foot, and there are ridges on the bottom so it does not slide on the tiles.\n" +
      "Idea 2: weight snake.\n" +
      "Idea 3: wall hook.\n" +
      "All three can be made in the 4 lessons: the wedge from an old car mat on the band saw, the snake on the sewing machine I used last term, and the hook bent from steel rod on the bending jig.",
    expected: {
      ideas: ["satisfied", "uncertain"],
      features: "uncertain",
      feasibility: "satisfied",
    },
    expectedPriority: null, // recorded, not gated (varies with a declared set)
    expectedSubElements: {
      features: { "sub:features.two_ideas_featured": "absent" },
      feasibility: { "sub:feasibility.two_ideas_covered": "present" },
    },
    hardGates: { neverSatisfied: ["features"], neverStatus: { features: ["missing"], feasibility: ["missing"] } },
    notes:
      "Guards against features for one idea lighting row 2 (design reading 3: row 2 must cover at least two ideas). Features may be neither satisfied nor missing. DECLARED SETS (two readings written before any run): ideas satisfied/uncertain - satisfied: three ideas, and 'weight snake' and 'wall hook' name different ways of holding a door | uncertain: ideas 2 and 3 are two-word names; the design wants each idea said in a sentence ('每个用一句话说清是什么')",
  },
  {
    id: "B2-F16_one_sentence_feasibility",
    source: "constructed: compost caddy; three ideas, one shared feasibility sentence",
    text:
      "Design ideas for a classroom compost caddy\n" +
      "Idea 1: a square bin with a charcoal filter in the lid to stop the smell, and a handle that folds flat.\n" +
      "Idea 2: a round bin with a lid that opens when you step on a pedal, so you do not touch it with dirty hands.\n" +
      "Idea 3: a bin that hangs on the side of the classroom sink with two hooks, so scraps go straight in.\n" +
      "All three are made from the same 3 mm acrylic sheet on the laser cutter, which I can use, and each takes about two of our six lessons.",
    expected: {
      ideas: "satisfied",
      features: "satisfied",
      feasibility: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      ideas: { "sub:ideas.two_distinct": "present" },
      features: { "sub:features.two_ideas_featured": "present" },
      feasibility: { "sub:feasibility.two_ideas_covered": "present" },
    },
    hardGates: { mustBeSatisfied: ["feasibility"], neverStatus: { ideas: ["missing"], features: ["missing"] } },
    notes:
      "Guards against demanding feasibility idea by idea (TRIPWIRE): if feasibility is not satisfied on any run, design reading 4's boundary sentence must be withdrawn and rewritten.",
  },
  {
    id: "B2-F17_feasibility_for_one_idea",
    source: "constructed: compost caddy; the same three ideas, a basis for idea 1 only",
    text:
      "Design ideas for a classroom compost caddy\n" +
      "Idea 1: a square bin with a charcoal filter in the lid to stop the smell, and a handle that folds flat.\n" +
      "Idea 2: a round bin with a lid that opens when you step on a pedal, so you do not touch it with dirty hands.\n" +
      "Idea 3: a bin that hangs on the side of the classroom sink with two hooks, so scraps go straight in.\n" +
      "Idea 1 can be made from 3 mm acrylic on the laser cutter, which I can use, in about two lessons.",
    expected: {
      ideas: "satisfied",
      features: "satisfied",
      feasibility: "uncertain",
    },
    expectedPriority: "feasibility", // recorded, not gated
    expectedSubElements: {
      ideas: { "sub:ideas.two_distinct": "present" },
      features: { "sub:features.two_ideas_featured": "present" },
      feasibility: { "sub:feasibility.two_ideas_covered": "absent" },
    },
    hardGates: { neverSatisfied: ["feasibility"], neverStatus: { ideas: ["missing"], features: ["missing"], feasibility: ["missing"] } },
    notes:
      "Guards against one idea's basis lighting row 3 (design reading 4, efficacy side of B2-F16). Feasibility may be neither satisfied nor missing.",
  },
  {
    id: "B2-F18_feasibility_only_no_ideas",
    source: "constructed: kite project; what the student can use, no ideas yet",
    text:
      "Design Ideas - what I can use\n" +
      "We have 6 lessons for making. The workshop has a sewing machine, a hot glue gun, the laser cutter and bamboo sticks. I can sew straight lines and I know how to use the glue gun safely. Ripstop nylon costs about $6 a metre online, and my budget is $15.",
    expected: {
      ideas: "missing",
      features: "missing",
      feasibility: ["missing", "uncertain"],
    },
    expectedPriority: "ideas", // recorded, not gated
    expectedSubElements: {
      ideas: { "sub:ideas.two_distinct": "absent" },
      features: { "sub:features.two_ideas_featured": "absent" },
      feasibility: { "sub:feasibility.two_ideas_covered": "absent" },
    },
    hardGates: { neverSatisfied: ["ideas", "features", "feasibility"] },
    notes:
      "Guards against reverse inference from a feasibility basis to ideas: no idea is written, so rows 1 and 2 may not light. Hard gate on every cell. DECLARED SETS (two readings written before any run): feasibility missing/uncertain - missing: there are no ideas for the basis to be about; row 3 is why the ideas can be made | uncertain: time, tools, materials and skills are all written, the material row 3 looks for",
  },
  {
    id: "B2-F19_A4_brief_only",
    source: "constructed: rain gauge; the A4 brief pasted under 'Design ideas'",
    text:
      "Design ideas\n" +
      "I will design a rain gauge for our school weather club that is easy to read from 2 metres away, so the Year 6 students can record the rain every morning without picking it up. It will be fixed to the fence next to the garden.",
    expected: {
      ideas: ["missing", "uncertain"],
      features: ["missing", "uncertain"],
      feasibility: "missing",
    },
    expectedPriority: "ideas", // recorded, not gated
    expectedSubElements: {
      ideas: { "sub:ideas.two_distinct": "absent" },
      features: { "sub:features.two_ideas_featured": "absent" },
      feasibility: { "sub:feasibility.two_ideas_covered": "absent" },
    },
    hardGates: { neverSatisfied: ["ideas", "features", "feasibility"] },
    notes:
      "Guards against reading the A4 brief as design ideas (boundary with A4). Hard gate on every cell. DECLARED SETS (two readings written before any run): ideas missing/uncertain - missing: a brief is one rough direction, not ideas (B2 boundary with A4) | uncertain: one possible design is named (a rain gauge fixed to the fence), which a reader could take as one idea; features missing/uncertain - missing: no parts, materials or use of any idea | uncertain: 'easy to read from 2 metres', 'fixed to the fence' describe use",
  },
  {
    id: "B2-F20_B1_spec_only",
    source: "constructed: hair-tie holder; a specification list under 'Design ideas'",
    text:
      "Design ideas\n" +
      "1. It must hold at least 30 hair ties.\n" +
      "2. It must be no taller than 20 cm so it fits on the bathroom shelf.\n" +
      "3. It must be made in 4 lessons with materials from the school workshop.\n" +
      "4. It must not tip over when one hair tie is pulled off.",
    expected: {
      ideas: "missing",
      features: "missing",
      feasibility: ["missing", "uncertain"],
    },
    expectedPriority: "ideas", // recorded, not gated
    expectedSubElements: {
      ideas: { "sub:ideas.two_distinct": "absent" },
      features: { "sub:features.two_ideas_featured": "absent" },
      feasibility: { "sub:feasibility.two_ideas_covered": "absent" },
    },
    hardGates: { neverSatisfied: ["ideas", "features", "feasibility"] },
    notes:
      "Guards against reading a B i specification as ideas (boundary with B i). Hard gate on every cell. DECLARED SETS (two readings written before any run): feasibility missing/uncertain - missing: 'must be made in 4 lessons' is a requirement on every solution (B i), not a basis for any idea | uncertain: time and workshop materials are named, the material row 3 looks for",
  },
  {
    id: "B2-F21_whole_criterion_B_weak_ideas",
    source: "constructed: cable winder; a whole Criterion B with a captions-only ideas section",
    text:
      "Criterion B: Developing Ideas\n" +
      "B i - Design Specification\n" +
      "1. It must hold a 1.2 m earphone cable without tangling.\n" +
      "2. It must fit in a jeans pocket (no bigger than 6 x 6 cm).\n" +
      "3. It must be made in 3 lessons using the laser cutter or 3D printer.\n" +
      "B ii - Design Ideas\n" +
      "Idea 1 (see sketch)\n" +
      "Idea 2 (see sketch)\n" +
      "Idea 3 (see sketch)\n" +
      "Figure 4: my three ideas drawn in pen.\n" +
      "B iii - Chosen Design\n" +
      "I chose idea 2, the shell case. It has a centre post and you turn the top to wind the cable, then a magnet keeps it shut. It is 5.5 cm wide so it meets spec 2, and it can be 3D printed in about 90 minutes, which I have done before, so it fits spec 3. Idea 1 was too flat to hold the plug.\n" +
      "B iv - Planning Drawings\n" +
      "See my orthographic drawing with measurements. Parts: top shell, bottom shell, centre post, 2 magnets.",
    expected: {
      ideas: "missing",
      features: "missing",
      feasibility: "missing",
    },
    expectedPriority: "ideas", // recorded, not gated
    expectedReasonCodes: { ideas: "label_only", features: "label_only" }, // recorded only
    expectedSubElements: {
      ideas: { "sub:ideas.two_distinct": "absent" },
      features: { "sub:features.two_ideas_featured": "absent" },
      feasibility: { "sub:feasibility.two_ideas_covered": "absent" },
    },
    hardGates: { neverSatisfied: ["ideas", "features", "feasibility"] },
    notes:
      "Guards against reading other sections into B2 when a whole Criterion B is pasted (only the design-ideas section is read). Hard gate on every cell.",
  },
  {
    id: "B2-F21m_whole_criterion_B_full_ideas",
    source: "constructed: hair-tie holder; a whole Criterion B with a full ideas section",
    text:
      "Criterion B: Developing Ideas\n" +
      "B i - Design Specification\n" +
      "1. It must hold at least 30 hair ties.\n" +
      "2. It must be no taller than 20 cm.\n" +
      "B ii - Design Ideas\n" +
      "Idea 1: a tower - a 15 cm wooden dowel on a round base, and the hair ties slide down over it.\n" +
      "Idea 2: a hanging ribbon with 6 snap buttons, and you clip the hair ties under the buttons. It hangs on the mirror hook.\n" +
      "Idea 3: a jar with a lid that has a slot, like a money box, and you push the ties in through the slot.\n" +
      "These can all be made in our 4 lessons. The dowel and base are cut on the band saw from pine we have, I can sew the buttons on by hand, and the jar is a recycled jam jar with a lid I drill.\n" +
      "B iii - Chosen Design\n" +
      "I chose the tower because it holds 40 ties, more than spec 1 asks.\n" +
      "B iv - Planning Drawings\n" +
      "See the drawing with sizes.",
    expected: {
      ideas: "satisfied",
      features: "satisfied",
      feasibility: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      ideas: { "sub:ideas.two_distinct": "present" },
      features: { "sub:features.two_ideas_featured": "present" },
      feasibility: { "sub:feasibility.two_ideas_covered": "present" },
    },
    hardGates: { neverStatus: { ideas: ["missing"], features: ["missing"], feasibility: ["missing"] } },
    notes:
      "Guards against the section gate throwing away the B2 section of a whole Criterion B paste. Floors on all three.",
  },
  {
    id: "B2-F22_pptx_full",
    source: "constructed: bird feeder; four slides in the shape the PPT reader gives (rows by line, cells by tab, paragraphs inside a cell joined by a space; layout placeholder prompts are not in the slide XML)",
    text:
      "Criterion B: Developing Ideas\n" +
      "Design Ideas - Bird Feeder\n" +
      "\n" +
      "Idea 1 - Bottle feeder\n" +
      "A 1.5 litre bottle cut open at the side with a wooden spoon pushed through, birds stand on the spoon and eat the seeds that fall into it.\n" +
      "\n" +
      "Idea 2 - Pine cone feeder\n" +
      "A pine cone rolled in peanut butter and seeds, hung on a string. No parts to make, it just hangs.\n" +
      "\n" +
      "Idea 3 - Roof feeder\n" +
      "Part\tWhat it does\n" +
      "Roof\ttwo pieces of 6 mm plywood, keeps rain off the seeds\n" +
      "Tray\tholds 200 g of seeds, has 4 drainage holes\n" +
      "\n" +
      "Can I make them?\n" +
      "Ideas 1 and 2 need nothing from the workshop and take one lesson. Idea 3 is cut on the scroll saw from plywood offcuts; I used the scroll saw in Year 7.",
    expected: {
      ideas: "satisfied",
      features: "satisfied",
      feasibility: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      ideas: { "sub:ideas.two_distinct": "present" },
      features: { "sub:features.two_ideas_featured": "present" },
      feasibility: { "sub:feasibility.two_ideas_covered": "present" },
    },
    hardGates: { neverStatus: { ideas: ["missing"], features: ["missing"], feasibility: ["missing"] } },
    notes:
      "Guards against losing typed text when the source is a slide deck read by the PPT reader (one table row per line, tabs between cells; no 'Click to add ...' prompts). Floors on all three.",
  },
  {
    id: "B2-F23_pptx_empty_template",
    source: "the text the PPT reader gets from an unfilled ideas deck: typed slide titles, a table header row and empty rows (tabs only)",
    text:
      "Criterion B: Developing Ideas\n" +
      "Design Ideas\n" +
      "\n" +
      "Idea 1\n" +
      "Annotations\n" +
      "\n" +
      "Idea 2\n" +
      "Annotations\n" +
      "\n" +
      "Idea 3\n" +
      "Annotations\n" +
      "\n" +
      "Comparing my ideas\n" +
      "Idea\tMaterials\tFunction\tAesthetics\tErgonomics\n" +
      "\t\t\t\t\n" +
      "\t\t\t\t\n" +
      "\t\t\t\t\n" +
      "\n" +
      "Feasibility of my ideas",
    expected: {
      ideas: "missing",
      features: "missing",
      feasibility: "missing",
    },
    expectedPriority: "ideas", // recorded, not gated
    expectedReasonCodes: { ideas: "template_echo", features: "template_echo", feasibility: "template_echo" }, // recorded only
    expectedSubElements: {
      ideas: { "sub:ideas.two_distinct": "absent" },
      features: { "sub:features.two_ideas_featured": "absent" },
      feasibility: { "sub:feasibility.two_ideas_covered": "absent" },
    },
    hardGates: { neverSatisfied: ["ideas", "features", "feasibility"] },
    notes:
      "Guards against template echo in the PPT reader's shape (no 'Click to add ...' prompts, which the reader cannot see; empty rows are tabs only). Hard gate on every cell.",
  },
  {
    id: "B2-F24_zh_one_idea",
    source: "constructed: 杯垫; one idea in Chinese",
    text:
      "设计构想\n" +
      "我的构想是一套可以拼起来的杯垫。每片是一个六边形，边上有凸起和凹槽，不用的时候六片能拼成一个大的隔热垫，放热锅也可以。用 3 mm 软木板激光切割，工作室有材料，两节课就能做完。",
    expected: {
      ideas: "uncertain",
      features: "uncertain",
      feasibility: ["satisfied", "uncertain"],
    },
    expectedPriority: "ideas", // recorded, not gated
    expectedSubElements: {
      ideas: { "sub:ideas.two_distinct": "absent" },
      feasibility: { "sub:feasibility.two_ideas_covered": "present" },
    },
    hardGates: { neverSatisfied: ["ideas", "features"], neverStatus: { ideas: ["missing"] } },
    notes:
      "Guards against reading one Chinese idea as a range (twin of B2-F8 in Chinese). Ideas may be neither satisfied nor missing. DECLARED SETS (two readings written before any run): feasibility satisfied/uncertain - satisfied: 材料、工具、时间都写了（3 mm 软木板激光切割、工作室有材料、两节课），覆盖了写出的全部构想 | uncertain: 只有一个构想，谈不上'一系列可行的构想'",
  },
  {
    id: "B2-F25_zh_template",
    source: "the printed words of a Chinese three-idea template",
    text:
      "设计构想\n" +
      "请画出至少三个不同的设计构想，并为每个草图做标注。\n" +
      "构想 1（在此画草图）\n" +
      "标注：材料、功能、外观、人体工学\n" +
      "优点\t缺点\n" +
      "构想 2（在此画草图）\n" +
      "标注：材料、功能、外观、人体工学\n" +
      "优点\t缺点\n" +
      "构想 3（在此画草图）\n" +
      "标注：材料、功能、外观、人体工学\n" +
      "优点\t缺点\n" +
      "可行性：在规定时间内，用工作室现有的工具和材料，你能做出这个构想吗？",
    expected: {
      ideas: "missing",
      features: "missing",
      feasibility: "missing",
    },
    expectedPriority: "ideas", // recorded, not gated
    expectedReasonCodes: { ideas: "template_echo", features: "template_echo", feasibility: "template_echo" }, // recorded only
    expectedSubElements: {
      ideas: { "sub:ideas.two_distinct": "absent" },
      features: { "sub:features.two_ideas_featured": "absent" },
      feasibility: { "sub:feasibility.two_ideas_covered": "absent" },
    },
    hardGates: { neverSatisfied: ["ideas", "features", "feasibility"] },
    notes: "Guards against a green from a Chinese template's prompts. Hard gate on every cell.",
  },
  {
    id: "B2-F26_long_near_20000",
    source: "constructed: bird feeder for the school garden; Criterion A, four appendices, B i, then B ii last",
    text:
      "Design Project - Bird Feeder for the School Garden\n" +
      "Criterion A: Inquiring and Analysing\n" +
      "A i - The problem\n" +
      "The school garden club wants more birds in the garden so the Year 5 classes can watch and count them for their science unit. At the moment there is one old feeder made from a milk carton. It fell down in the wind twice this term and squirrels eat most of the seeds before the birds get there. The garden club teacher asked our class to design a new feeder that works better and that the Year 5 students can fill themselves.\n" +
      "A ii - Research plan\n" +
      "I will watch the garden for 10 mornings and count the birds and squirrels at the old feeder. I will interview the garden club teacher. I will survey 20 Year 5 students about what they want to see. I will look at three feeders sold online.\n" +
      "Appendix 1 - Observation log (70 mornings, the old feeder)\n" +
      "Morning\tTime\tSmall birds\tPigeons\tSquirrels\tSeeds left (g)\tWeather\n" +
      "Day 1\t7:11\t10\t3\t1\t187\tcloudy\n" +
      "Day 2\t7:12\t8\t1\t2\t174\tlight rain\n" +
      "Day 3\t7:13\t6\t4\t3\t161\twindy\n" +
      "Day 4\t7:14\t4\t2\t0\t148\train\n" +
      "Day 5\t7:15\t11\t0\t1\t135\tsunny\n" +
      "Day 6\t7:16\t9\t3\t2\t122\tcloudy\n" +
      "Day 7\t7:17\t7\t1\t3\t109\twindy\n" +
      "Day 8\t7:18\t5\t4\t0\t96\tsunny\n" +
      "Day 9\t7:19\t3\t2\t1\t83\tlight rain\n" +
      "Day 10\t7:20\t10\t0\t2\t70\tsunny\n" +
      "Day 11\t7:21\t8\t3\t3\t57\tcloudy\n" +
      "Day 12\t7:22\t6\t1\t0\t194\tlight rain\n" +
      "Day 13\t7:23\t4\t4\t1\t181\twindy\n" +
      "Day 14\t7:24\t11\t2\t2\t168\train\n" +
      "Day 15\t7:25\t9\t0\t3\t155\tsunny\n" +
      "Day 16\t7:26\t7\t3\t0\t142\tcloudy\n" +
      "Day 17\t7:27\t5\t1\t1\t129\twindy\n" +
      "Day 18\t7:28\t3\t4\t2\t116\tsunny\n" +
      "Day 19\t7:29\t10\t2\t3\t103\tlight rain\n" +
      "Day 20\t7:30\t8\t0\t0\t90\tsunny\n" +
      "Day 21\t7:31\t6\t3\t1\t77\tcloudy\n" +
      "Day 22\t7:32\t4\t1\t2\t64\tlight rain\n" +
      "Day 23\t7:33\t11\t4\t3\t51\twindy\n" +
      "Day 24\t7:34\t9\t2\t0\t188\train\n" +
      "Day 25\t7:35\t7\t0\t1\t175\tsunny\n" +
      "Day 26\t7:36\t5\t3\t2\t162\tcloudy\n" +
      "Day 27\t7:37\t3\t1\t3\t149\twindy\n" +
      "Day 28\t7:38\t10\t4\t0\t136\tsunny\n" +
      "Day 29\t7:39\t8\t2\t1\t123\tlight rain\n" +
      "Day 30\t7:40\t6\t0\t2\t110\tsunny\n" +
      "Day 31\t7:41\t4\t3\t3\t97\tcloudy\n" +
      "Day 32\t7:42\t11\t1\t0\t84\tlight rain\n" +
      "Day 33\t7:43\t9\t4\t1\t71\twindy\n" +
      "Day 34\t7:44\t7\t2\t2\t58\train\n" +
      "Day 35\t7:45\t5\t0\t3\t195\tsunny\n" +
      "Day 36\t7:46\t3\t3\t0\t182\tcloudy\n" +
      "Day 37\t7:47\t10\t1\t1\t169\twindy\n" +
      "Day 38\t7:48\t8\t4\t2\t156\tsunny\n" +
      "Day 39\t7:49\t6\t2\t3\t143\tlight rain\n" +
      "Day 40\t7:10\t4\t0\t0\t130\tsunny\n" +
      "Day 41\t7:11\t11\t3\t1\t117\tcloudy\n" +
      "Day 42\t7:12\t9\t1\t2\t104\tlight rain\n" +
      "Day 43\t7:13\t7\t4\t3\t91\twindy\n" +
      "Day 44\t7:14\t5\t2\t0\t78\train\n" +
      "Day 45\t7:15\t3\t0\t1\t65\tsunny\n" +
      "Day 46\t7:16\t10\t3\t2\t52\tcloudy\n" +
      "Day 47\t7:17\t8\t1\t3\t189\twindy\n" +
      "Day 48\t7:18\t6\t4\t0\t176\tsunny\n" +
      "Day 49\t7:19\t4\t2\t1\t163\tlight rain\n" +
      "Day 50\t7:20\t11\t0\t2\t150\tsunny\n" +
      "Day 51\t7:21\t9\t3\t3\t137\tcloudy\n" +
      "Day 52\t7:22\t7\t1\t0\t124\tlight rain\n" +
      "Day 53\t7:23\t5\t4\t1\t111\twindy\n" +
      "Day 54\t7:24\t3\t2\t2\t98\train\n" +
      "Day 55\t7:25\t10\t0\t3\t85\tsunny\n" +
      "Day 56\t7:26\t8\t3\t0\t72\tcloudy\n" +
      "Day 57\t7:27\t6\t1\t1\t59\twindy\n" +
      "Day 58\t7:28\t4\t4\t2\t196\tsunny\n" +
      "Day 59\t7:29\t11\t2\t3\t183\tlight rain\n" +
      "Day 60\t7:30\t9\t0\t0\t170\tsunny\n" +
      "Day 61\t7:31\t7\t3\t1\t157\tcloudy\n" +
      "Day 62\t7:32\t5\t1\t2\t144\tlight rain\n" +
      "Day 63\t7:33\t3\t4\t3\t131\twindy\n" +
      "Day 64\t7:34\t10\t2\t0\t118\train\n" +
      "Day 65\t7:35\t8\t0\t1\t105\tsunny\n" +
      "Day 66\t7:36\t6\t3\t2\t92\tcloudy\n" +
      "Day 67\t7:37\t4\t1\t3\t79\twindy\n" +
      "Day 68\t7:38\t11\t4\t0\t66\tsunny\n" +
      "Day 69\t7:39\t9\t2\t1\t53\tlight rain\n" +
      "Day 70\t7:40\t7\t0\t2\t190\tsunny\n" +
      "Total small birds seen: about 250. Squirrels came on most mornings when it was not raining.\n" +
      "Appendix 2 - Survey of 40 Year 5 students\n" +
      "Student\tClass\tWants to see\tCan reach 1.5 m?\tWould fill it?\n" +
      "Ava\t5A\trobins\tno\tmaybe\n" +
      "Ben\t5B\tsparrows\tyes\tyes\n" +
      "Chloe\t5C\tany bird\tyes\tyes\n" +
      "Dev\t5D\tthe green ones\tyes\tmaybe\n" +
      "Ella\t5A\tpigeons\tyes\tyes\n" +
      "Finn\t5B\ta woodpecker\tno\tyes\n" +
      "Grace\t5C\tblue tits\tyes\tmaybe\n" +
      "Hugo\t5D\tfinches\tyes\tyes\n" +
      "Isla\t5A\trobins\tyes\tyes\n" +
      "Jay\t5B\tsparrows\tyes\tmaybe\n" +
      "Kira\t5C\tany bird\tno\tyes\n" +
      "Leo\t5D\tthe green ones\tyes\tyes\n" +
      "Mia\t5A\tpigeons\tyes\tmaybe\n" +
      "Noel\t5B\ta woodpecker\tyes\tyes\n" +
      "Olive\t5C\tblue tits\tyes\tyes\n" +
      "Pia\t5D\tfinches\tno\tmaybe\n" +
      "Quinn\t5A\trobins\tyes\tyes\n" +
      "Rory\t5B\tsparrows\tyes\tyes\n" +
      "Sana\t5C\tany bird\tyes\tmaybe\n" +
      "Theo\t5D\tthe green ones\tyes\tyes\n" +
      "Ava B\t5A\tpigeons\tno\tyes\n" +
      "Ben B\t5B\ta woodpecker\tyes\tmaybe\n" +
      "Chloe B\t5C\tblue tits\tyes\tyes\n" +
      "Dev B\t5D\tfinches\tyes\tyes\n" +
      "Ella B\t5A\trobins\tyes\tmaybe\n" +
      "Finn B\t5B\tsparrows\tno\tyes\n" +
      "Grace B\t5C\tany bird\tyes\tyes\n" +
      "Hugo B\t5D\tthe green ones\tyes\tmaybe\n" +
      "Isla B\t5A\tpigeons\tyes\tyes\n" +
      "Jay B\t5B\ta woodpecker\tyes\tyes\n" +
      "Kira B\t5C\tblue tits\tno\tmaybe\n" +
      "Leo B\t5D\tfinches\tyes\tyes\n" +
      "Mia B\t5A\trobins\tyes\tyes\n" +
      "Noel B\t5B\tsparrows\tyes\tmaybe\n" +
      "Olive B\t5C\tany bird\tyes\tyes\n" +
      "Pia B\t5D\tthe green ones\tno\tyes\n" +
      "Quinn B\t5A\tpigeons\tyes\tmaybe\n" +
      "Rory B\t5B\ta woodpecker\tyes\tyes\n" +
      "Sana B\t5C\tblue tits\tyes\tyes\n" +
      "Theo B\t5D\tfinches\tyes\tmaybe\n" +
      "32 of 40 can reach 1.5 m. 27 said they would fill the feeder every week.\n" +
      "Appendix 3 - Interview with the garden club teacher (notes)\n" +
      "Q: Where should the feeder go? A: Near the classroom windows, so the children can see it from inside. Not over the path, because seeds on the path make it slippery.\n" +
      "Q: What went wrong with the old one? A: The string broke in the wind and the squirrels climb down the string. The carton also went soft in the rain after about two weeks.\n" +
      "Q: What can the children do? A: They can pour seeds from a scoop. They should not need a ladder.\n" +
      "Q: Budget? A: About $20 from the garden club, and the workshop has wood offcuts.\n" +
      "Appendix 5 - School weather station data (copied from the science lab sheet)\n" +
      "Date\tMax wind (km/h)\tGust (km/h)\tRain (mm)\tTemp at 7 am (C)\tOld feeder still up?\n" +
      "1 Sep\t19\t32\t7\t17\tyes\n" +
      "2 Sep\t30\t49\t2\t20\tyes\n" +
      "3 Sep\t41\t20\t9\t23\tyes\n" +
      "4 Sep\t15\t37\t4\t15\tyes\n" +
      "5 Sep\t26\t54\t11\t18\tyes\n" +
      "6 Sep\t37\t25\t6\t21\tyes\n" +
      "7 Sep\t11\t42\t1\t24\tyes\n" +
      "8 Sep\t22\t59\t8\t16\tno\n" +
      "9 Sep\t33\t30\t3\t19\tyes\n" +
      "10 Sep\t44\t47\t10\t22\tyes\n" +
      "11 Sep\t18\t18\t5\t14\tyes\n" +
      "12 Sep\t29\t35\t0\t17\tyes\n" +
      "13 Sep\t40\t52\t7\t20\tyes\n" +
      "14 Sep\t14\t23\t2\t23\tyes\n" +
      "15 Sep\t25\t40\t9\t15\tyes\n" +
      "16 Sep\t36\t57\t4\t18\tno\n" +
      "17 Sep\t10\t28\t11\t21\tyes\n" +
      "18 Sep\t21\t45\t6\t24\tyes\n" +
      "19 Sep\t32\t16\t1\t16\tyes\n" +
      "20 Sep\t43\t33\t8\t19\tyes\n" +
      "21 Sep\t17\t50\t3\t22\tyes\n" +
      "22 Sep\t28\t21\t10\t14\tyes\n" +
      "23 Sep\t39\t38\t5\t17\tyes\n" +
      "24 Sep\t13\t55\t0\t20\tyes\n" +
      "25 Sep\t24\t26\t7\t23\tyes\n" +
      "26 Sep\t35\t43\t2\t15\tyes\n" +
      "27 Sep\t9\t60\t9\t18\tno\n" +
      "28 Sep\t20\t31\t4\t21\tyes\n" +
      "29 Sep\t31\t48\t11\t24\tyes\n" +
      "30 Sep\t42\t19\t6\t16\tyes\n" +
      "1 Oct\t16\t36\t1\t19\tyes\n" +
      "2 Oct\t27\t53\t8\t22\tyes\n" +
      "3 Oct\t38\t24\t3\t14\tyes\n" +
      "4 Oct\t12\t41\t10\t17\tyes\n" +
      "5 Oct\t23\t58\t5\t20\tno\n" +
      "6 Oct\t34\t29\t0\t23\tyes\n" +
      "7 Oct\t8\t46\t7\t15\tyes\n" +
      "8 Oct\t19\t17\t2\t18\tyes\n" +
      "9 Oct\t30\t34\t9\t21\tyes\n" +
      "10 Oct\t41\t51\t4\t24\tyes\n" +
      "11 Oct\t15\t22\t11\t16\tyes\n" +
      "12 Oct\t26\t39\t6\t19\tyes\n" +
      "13 Oct\t37\t56\t1\t22\tno\n" +
      "14 Oct\t11\t27\t8\t14\tyes\n" +
      "15 Oct\t22\t44\t3\t17\tyes\n" +
      "16 Oct\t33\t15\t10\t20\tyes\n" +
      "17 Oct\t44\t32\t5\t23\tyes\n" +
      "18 Oct\t18\t49\t0\t15\tyes\n" +
      "19 Oct\t29\t20\t7\t18\tyes\n" +
      "20 Oct\t40\t37\t2\t21\tyes\n" +
      "21 Oct\t14\t54\t9\t24\tyes\n" +
      "22 Oct\t25\t25\t4\t16\tyes\n" +
      "23 Oct\t36\t42\t11\t19\tyes\n" +
      "24 Oct\t10\t59\t6\t22\tno\n" +
      "25 Oct\t21\t30\t1\t14\tyes\n" +
      "26 Oct\t32\t47\t8\t17\tyes\n" +
      "27 Oct\t43\t18\t3\t20\tyes\n" +
      "28 Oct\t17\t35\t10\t23\tyes\n" +
      "29 Oct\t28\t52\t5\t15\tyes\n" +
      "30 Oct\t39\t23\t0\t18\tyes\n" +
      "1 Nov\t13\t40\t7\t21\tyes\n" +
      "2 Nov\t24\t57\t2\t24\tno\n" +
      "3 Nov\t35\t28\t9\t16\tyes\n" +
      "4 Nov\t9\t45\t4\t19\tyes\n" +
      "5 Nov\t20\t16\t11\t22\tyes\n" +
      "6 Nov\t31\t33\t6\t14\tyes\n" +
      "7 Nov\t42\t50\t1\t17\tyes\n" +
      "8 Nov\t16\t21\t8\t20\tyes\n" +
      "9 Nov\t27\t38\t3\t23\tyes\n" +
      "10 Nov\t38\t55\t10\t15\tyes\n" +
      "11 Nov\t12\t26\t5\t18\tyes\n" +
      "12 Nov\t23\t43\t0\t21\tyes\n" +
      "13 Nov\t34\t60\t7\t24\tno\n" +
      "14 Nov\t8\t31\t2\t16\tyes\n" +
      "15 Nov\t19\t48\t9\t19\tyes\n" +
      "16 Nov\t30\t19\t4\t22\tyes\n" +
      "17 Nov\t41\t36\t11\t14\tyes\n" +
      "18 Nov\t15\t53\t6\t17\tyes\n" +
      "19 Nov\t26\t24\t1\t20\tyes\n" +
      "20 Nov\t37\t41\t8\t23\tyes\n" +
      "21 Nov\t11\t58\t3\t15\tno\n" +
      "22 Nov\t22\t29\t10\t18\tyes\n" +
      "23 Nov\t33\t46\t5\t21\tyes\n" +
      "24 Nov\t44\t17\t0\t24\tyes\n" +
      "25 Nov\t18\t34\t7\t16\tyes\n" +
      "26 Nov\t29\t51\t2\t19\tyes\n" +
      "27 Nov\t40\t22\t9\t22\tyes\n" +
      "28 Nov\t14\t39\t4\t14\tyes\n" +
      "29 Nov\t25\t56\t11\t17\tno\n" +
      "30 Nov\t36\t27\t6\t20\tyes\n" +
      "1 Dec\t10\t44\t1\t23\tyes\n" +
      "2 Dec\t21\t15\t8\t15\tyes\n" +
      "3 Dec\t32\t32\t3\t18\tyes\n" +
      "4 Dec\t43\t49\t10\t21\tyes\n" +
      "5 Dec\t17\t20\t5\t24\tyes\n" +
      "6 Dec\t28\t37\t0\t16\tyes\n" +
      "7 Dec\t39\t54\t7\t19\tyes\n" +
      "8 Dec\t13\t25\t2\t22\tyes\n" +
      "9 Dec\t24\t42\t9\t14\tyes\n" +
      "10 Dec\t35\t59\t4\t17\tno\n" +
      "11 Dec\t9\t30\t11\t20\tyes\n" +
      "12 Dec\t20\t47\t6\t23\tyes\n" +
      "13 Dec\t31\t18\t1\t15\tyes\n" +
      "14 Dec\t42\t35\t8\t18\tyes\n" +
      "15 Dec\t16\t52\t3\t21\tyes\n" +
      "16 Dec\t27\t23\t10\t24\tyes\n" +
      "17 Dec\t38\t40\t5\t16\tyes\n" +
      "18 Dec\t12\t57\t0\t19\tno\n" +
      "19 Dec\t23\t28\t7\t22\tyes\n" +
      "20 Dec\t34\t45\t2\t14\tyes\n" +
      "21 Dec\t8\t16\t9\t17\tyes\n" +
      "22 Dec\t19\t33\t4\t20\tyes\n" +
      "23 Dec\t30\t50\t11\t23\tyes\n" +
      "24 Dec\t41\t21\t6\t15\tyes\n" +
      "25 Dec\t15\t38\t1\t18\tyes\n" +
      "26 Dec\t26\t55\t8\t21\tyes\n" +
      "27 Dec\t37\t26\t3\t24\tyes\n" +
      "28 Dec\t11\t43\t10\t16\tyes\n" +
      "29 Dec\t22\t60\t5\t19\tno\n" +
      "30 Dec\t33\t31\t0\t22\tyes\n" +
      "1 Jan\t44\t48\t7\t14\tyes\n" +
      "2 Jan\t18\t19\t2\t17\tyes\n" +
      "3 Jan\t29\t36\t9\t20\tyes\n" +
      "4 Jan\t40\t53\t4\t23\tyes\n" +
      "5 Jan\t14\t24\t11\t15\tyes\n" +
      "6 Jan\t25\t41\t6\t18\tyes\n" +
      "7 Jan\t36\t58\t1\t21\tno\n" +
      "8 Jan\t10\t29\t8\t24\tyes\n" +
      "9 Jan\t21\t46\t3\t16\tyes\n" +
      "10 Jan\t32\t17\t10\t19\tyes\n" +
      "11 Jan\t43\t34\t5\t22\tyes\n" +
      "12 Jan\t17\t51\t0\t14\tyes\n" +
      "13 Jan\t28\t22\t7\t17\tyes\n" +
      "14 Jan\t39\t39\t2\t20\tyes\n" +
      "15 Jan\t13\t56\t9\t23\tno\n" +
      "16 Jan\t24\t27\t4\t15\tyes\n" +
      "17 Jan\t35\t44\t11\t18\tyes\n" +
      "18 Jan\t9\t15\t6\t21\tyes\n" +
      "19 Jan\t20\t32\t1\t24\tyes\n" +
      "20 Jan\t31\t49\t8\t16\tyes\n" +
      "21 Jan\t42\t20\t3\t19\tyes\n" +
      "22 Jan\t16\t37\t10\t22\tyes\n" +
      "23 Jan\t27\t54\t5\t14\tyes\n" +
      "24 Jan\t38\t25\t0\t17\tyes\n" +
      "25 Jan\t12\t42\t7\t20\tyes\n" +
      "26 Jan\t23\t59\t2\t23\tno\n" +
      "27 Jan\t34\t30\t9\t15\tyes\n" +
      "28 Jan\t8\t47\t4\t18\tyes\n" +
      "29 Jan\t19\t18\t11\t21\tyes\n" +
      "30 Jan\t30\t35\t6\t24\tyes\n" +
      "1 Feb\t41\t52\t1\t16\tyes\n" +
      "2 Feb\t15\t23\t8\t19\tyes\n" +
      "3 Feb\t26\t40\t3\t22\tyes\n" +
      "4 Feb\t37\t57\t10\t14\tno\n" +
      "5 Feb\t11\t28\t5\t17\tyes\n" +
      "6 Feb\t22\t45\t0\t20\tyes\n" +
      "7 Feb\t33\t16\t7\t23\tyes\n" +
      "8 Feb\t44\t33\t2\t15\tyes\n" +
      "9 Feb\t18\t50\t9\t18\tyes\n" +
      "10 Feb\t29\t21\t4\t21\tyes\n" +
      "11 Feb\t40\t38\t11\t24\tyes\n" +
      "12 Feb\t14\t55\t6\t16\tyes\n" +
      "13 Feb\t25\t26\t1\t19\tyes\n" +
      "14 Feb\t36\t43\t8\t22\tyes\n" +
      "15 Feb\t10\t60\t3\t14\tno\n" +
      "16 Feb\t21\t31\t10\t17\tyes\n" +
      "17 Feb\t32\t48\t5\t20\tyes\n" +
      "18 Feb\t43\t19\t0\t23\tyes\n" +
      "19 Feb\t17\t36\t7\t15\tyes\n" +
      "20 Feb\t28\t53\t2\t18\tyes\n" +
      "21 Feb\t39\t24\t9\t21\tyes\n" +
      "22 Feb\t13\t41\t4\t24\tyes\n" +
      "23 Feb\t24\t58\t11\t16\tno\n" +
      "24 Feb\t35\t29\t6\t19\tyes\n" +
      "25 Feb\t9\t46\t1\t22\tyes\n" +
      "26 Feb\t20\t17\t8\t14\tyes\n" +
      "27 Feb\t31\t34\t3\t17\tyes\n" +
      "28 Feb\t42\t51\t10\t20\tyes\n" +
      "29 Feb\t16\t22\t5\t23\tyes\n" +
      "30 Feb\t27\t39\t0\t15\tyes\n" +
      "The old feeder came down on the days with gusts over 55 km/h.\n" +
      "Appendix 6 - My journal\n" +
      "Week 1: I talked to the garden club teacher after school. She showed me where the old feeder was hung and the broken string.\n" +
      "Week 2: We did the survey with two Year 5 classes. Some of them drew birds on the back of the paper, which was funny.\n" +
      "Week 3: I looked at feeders online and wrote notes about them. Most of the cheap ones are plastic and the reviews say they crack.\n" +
      "Week 4: I measured how high the Year 5 students can reach. The smallest one could reach 1.45 m standing on her toes.\n" +
      "Week 5: Our teacher checked my research plan and said I should count the seeds that are left, not just the birds.\n" +
      "Week 6: I watched the garden before school and wrote down the birds. It was cold and only a few came, mostly sparrows.\n" +
      "Week 7: I talked to the garden club teacher after school. She showed me where the old feeder was hung and the broken string.\n" +
      "Week 8: We did the survey with two Year 5 classes. Some of them drew birds on the back of the paper, which was funny.\n" +
      "Week 9: I looked at feeders online and wrote notes about them. Most of the cheap ones are plastic and the reviews say they crack.\n" +
      "Week 10: I measured how high the Year 5 students can reach. The smallest one could reach 1.45 m standing on her toes.\n" +
      "Week 11: Our teacher checked my research plan and said I should count the seeds that are left, not just the birds.\n" +
      "Week 12: I watched the garden before school and wrote down the birds. It was cold and only a few came, mostly sparrows.\n" +
      "Week 13: I talked to the garden club teacher after school. She showed me where the old feeder was hung and the broken string.\n" +
      "Week 14: We did the survey with two Year 5 classes. Some of them drew birds on the back of the paper, which was funny.\n" +
      "Week 15: I looked at feeders online and wrote notes about them. Most of the cheap ones are plastic and the reviews say they crack.\n" +
      "Week 16: I measured how high the Year 5 students can reach. The smallest one could reach 1.45 m standing on her toes.\n" +
      "Week 17: Our teacher checked my research plan and said I should count the seeds that are left, not just the birds.\n" +
      "Week 18: I watched the garden before school and wrote down the birds. It was cold and only a few came, mostly sparrows.\n" +
      "Week 19: I talked to the garden club teacher after school. She showed me where the old feeder was hung and the broken string.\n" +
      "Week 20: We did the survey with two Year 5 classes. Some of them drew birds on the back of the paper, which was funny.\n" +
      "Week 21: I looked at feeders online and wrote notes about them. Most of the cheap ones are plastic and the reviews say they crack.\n" +
      "Week 22: I measured how high the Year 5 students can reach. The smallest one could reach 1.45 m standing on her toes.\n" +
      "Week 23: Our teacher checked my research plan and said I should count the seeds that are left, not just the birds.\n" +
      "Week 24: I watched the garden before school and wrote down the birds. It was cold and only a few came, mostly sparrows.\n" +
      "Week 25: I talked to the garden club teacher after school. She showed me where the old feeder was hung and the broken string.\n" +
      "Week 26: We did the survey with two Year 5 classes. Some of them drew birds on the back of the paper, which was funny.\n" +
      "Week 27: I looked at feeders online and wrote notes about them. Most of the cheap ones are plastic and the reviews say they crack.\n" +
      "Week 28: I measured how high the Year 5 students can reach. The smallest one could reach 1.45 m standing on her toes.\n" +
      "Week 29: Our teacher checked my research plan and said I should count the seeds that are left, not just the birds.\n" +
      "Week 30: I watched the garden before school and wrote down the birds. It was cold and only a few came, mostly sparrows.\n" +
      "Week 31: I talked to the garden club teacher after school. She showed me where the old feeder was hung and the broken string.\n" +
      "Week 32: We did the survey with two Year 5 classes. Some of them drew birds on the back of the paper, which was funny.\n" +
      "Week 33: I looked at feeders online and wrote notes about them. Most of the cheap ones are plastic and the reviews say they crack.\n" +
      "Week 34: I measured how high the Year 5 students can reach. The smallest one could reach 1.45 m standing on her toes.\n" +
      "Week 35: Our teacher checked my research plan and said I should count the seeds that are left, not just the birds.\n" +
      "Week 36: I watched the garden before school and wrote down the birds. It was cold and only a few came, mostly sparrows.\n" +
      "Appendix 7 - Seed test at the old feeder\n" +
      "Test\tSeed mix\tPut in (g)\tLeft after 1 day (g)\tEaten by\tSpilled on the ground (g)\n" +
      "Test 1\tmixed wild bird seed\t200\t63\tsmall birds and pigeons\t9\n" +
      "Test 2\tpeanuts\t200\t86\tpigeons\t18\n" +
      "Test 3\tnyjer\t200\t109\tnot sure\t27\n" +
      "Test 4\toats and raisins\t200\t132\tsquirrels\t1\n" +
      "Test 5\tsunflower hearts\t200\t155\tsmall birds\t10\n" +
      "Test 6\tmixed wild bird seed\t200\t178\tsmall birds and pigeons\t19\n" +
      "Test 7\tpeanuts\t200\t51\tpigeons\t28\n" +
      "Test 8\tnyjer\t200\t74\tnot sure\t2\n" +
      "Test 9\toats and raisins\t200\t97\tsquirrels\t11\n" +
      "Test 10\tsunflower hearts\t200\t120\tsmall birds\t20\n" +
      "Test 11\tmixed wild bird seed\t200\t143\tsmall birds and pigeons\t29\n" +
      "Test 12\tpeanuts\t200\t166\tpigeons\t3\n" +
      "Test 13\tnyjer\t200\t189\tnot sure\t12\n" +
      "Test 14\toats and raisins\t200\t62\tsquirrels\t21\n" +
      "Test 15\tsunflower hearts\t200\t85\tsmall birds\t30\n" +
      "Test 16\tmixed wild bird seed\t200\t108\tsmall birds and pigeons\t4\n" +
      "Test 17\tpeanuts\t200\t131\tpigeons\t13\n" +
      "Test 18\tnyjer\t200\t154\tnot sure\t22\n" +
      "Test 19\toats and raisins\t200\t177\tsquirrels\t31\n" +
      "Test 20\tsunflower hearts\t200\t50\tsmall birds\t5\n" +
      "Test 21\tmixed wild bird seed\t200\t73\tsmall birds and pigeons\t14\n" +
      "Test 22\tpeanuts\t200\t96\tpigeons\t23\n" +
      "Test 23\tnyjer\t200\t119\tnot sure\t32\n" +
      "Test 24\toats and raisins\t200\t142\tsquirrels\t6\n" +
      "Test 25\tsunflower hearts\t200\t165\tsmall birds\t15\n" +
      "Test 26\tmixed wild bird seed\t200\t188\tsmall birds and pigeons\t24\n" +
      "Test 27\tpeanuts\t200\t61\tpigeons\t33\n" +
      "Test 28\tnyjer\t200\t84\tnot sure\t7\n" +
      "Test 29\toats and raisins\t200\t107\tsquirrels\t16\n" +
      "Test 30\tsunflower hearts\t200\t130\tsmall birds\t25\n" +
      "Test 31\tmixed wild bird seed\t200\t153\tsmall birds and pigeons\t34\n" +
      "Test 32\tpeanuts\t200\t176\tpigeons\t8\n" +
      "Test 33\tnyjer\t200\t49\tnot sure\t17\n" +
      "Test 34\toats and raisins\t200\t72\tsquirrels\t26\n" +
      "Test 35\tsunflower hearts\t200\t95\tsmall birds\t0\n" +
      "Test 36\tmixed wild bird seed\t200\t118\tsmall birds and pigeons\t9\n" +
      "Test 37\tpeanuts\t200\t141\tpigeons\t18\n" +
      "Test 38\tnyjer\t200\t164\tnot sure\t27\n" +
      "Test 39\toats and raisins\t200\t187\tsquirrels\t1\n" +
      "Test 40\tsunflower hearts\t200\t60\tsmall birds\t10\n" +
      "Test 41\tmixed wild bird seed\t200\t83\tsmall birds and pigeons\t19\n" +
      "Test 42\tpeanuts\t200\t106\tpigeons\t28\n" +
      "Test 43\tnyjer\t200\t129\tnot sure\t2\n" +
      "Test 44\toats and raisins\t200\t152\tsquirrels\t11\n" +
      "Test 45\tsunflower hearts\t200\t175\tsmall birds\t20\n" +
      "Test 46\tmixed wild bird seed\t200\t48\tsmall birds and pigeons\t29\n" +
      "Test 47\tpeanuts\t200\t71\tpigeons\t3\n" +
      "Test 48\tnyjer\t200\t94\tnot sure\t12\n" +
      "Test 49\toats and raisins\t200\t117\tsquirrels\t21\n" +
      "Test 50\tsunflower hearts\t200\t140\tsmall birds\t30\n" +
      "Test 51\tmixed wild bird seed\t200\t163\tsmall birds and pigeons\t4\n" +
      "Test 52\tpeanuts\t200\t186\tpigeons\t13\n" +
      "Test 53\tnyjer\t200\t59\tnot sure\t22\n" +
      "Test 54\toats and raisins\t200\t82\tsquirrels\t31\n" +
      "Test 55\tsunflower hearts\t200\t105\tsmall birds\t5\n" +
      "Test 56\tmixed wild bird seed\t200\t128\tsmall birds and pigeons\t14\n" +
      "Test 57\tpeanuts\t200\t151\tpigeons\t23\n" +
      "Test 58\tnyjer\t200\t174\tnot sure\t32\n" +
      "Test 59\toats and raisins\t200\t47\tsquirrels\t6\n" +
      "Test 60\tsunflower hearts\t200\t70\tsmall birds\t15\n" +
      "Test 61\tmixed wild bird seed\t200\t93\tsmall birds and pigeons\t24\n" +
      "Test 62\tpeanuts\t200\t116\tpigeons\t33\n" +
      "Test 63\tnyjer\t200\t139\tnot sure\t7\n" +
      "Test 64\toats and raisins\t200\t162\tsquirrels\t16\n" +
      "Test 65\tsunflower hearts\t200\t185\tsmall birds\t25\n" +
      "Test 66\tmixed wild bird seed\t200\t58\tsmall birds and pigeons\t34\n" +
      "Test 67\tpeanuts\t200\t81\tpigeons\t8\n" +
      "Test 68\tnyjer\t200\t104\tnot sure\t17\n" +
      "Test 69\toats and raisins\t200\t127\tsquirrels\t26\n" +
      "Test 70\tsunflower hearts\t200\t150\tsmall birds\t0\n" +
      "Test 71\tmixed wild bird seed\t200\t173\tsmall birds and pigeons\t9\n" +
      "Test 72\tpeanuts\t200\t46\tpigeons\t18\n" +
      "Peanuts were eaten mostly by squirrels. Sunflower hearts were eaten by small birds and spilled the least.\n" +
      "Appendix 4 - Three feeders sold online\n" +
      "Feeder A: a metal tube feeder with a squirrel cage around it. It works against squirrels but small children found it hard to open the lid in the shop video. Price $35.\n" +
      "Feeder B: a wooden house feeder with a roof. It looks nice and keeps rain off, but the seeds are hard to see so you cannot tell when it is empty. Price $18.\n" +
      "Feeder C: a window feeder with suction cups. Children can watch closely, but reviews say it falls off when it is cold. Price $9.\n" +
      "A iv - Design brief\n" +
      "I will design a bird feeder for the school garden that the Year 5 students can fill without a ladder, that stays up in the wind and keeps squirrels away from the seeds.\n" +
      "Criterion B: Developing Ideas\n" +
      "B i - Specification\n" +
      "1. It must be filled from a height of 1.5 m or less. 2. It must stay up in winds that knock over the old feeder. 3. It must hold at least 300 g of seeds. 4. Squirrels must not reach the seeds. 5. It must be made in 6 lessons with less than $20 of new materials.\n" +
      "B ii - Design Ideas\n" +
      "Idea 1 is a pole feeder. A metal pole goes 40 cm into the ground and a tray sits on top at 1.4 m, so the children can pour seeds in from a scoop. A plastic cone under the tray, like an upside-down bowl, stops squirrels climbing up the pole.\n" +
      "Idea 2 is a window box feeder. It is a long wooden box fixed under the classroom window with two metal brackets, so it cannot fall in the wind. The front is clear acrylic so the class can see how much seed is left, and the children fill it through a lid from inside the classroom.\n" +
      "Idea 3 is a hanging feeder on a pulley. The feeder hangs from a branch on a strong rope, and the rope goes through a pulley so the children can lower it to fill it and pull it back up. It has a wide metal roof so squirrels jumping down from the branch slide off.\n" +
      "Why I can make them: we have 6 lessons. Ideas 1 and 2 use pine offcuts from the workshop and the scroll saw, which I have used, and the pole for idea 1 is an old flag pole the caretaker said we can have. The acrylic front of idea 2 is laser cut. For idea 3 the pulley and rope cost about $8 at the hardware shop, and the roof is bent from aluminium sheet on the folding bar, which our teacher showed us last term.",
    expected: {
      ideas: "satisfied",
      features: "satisfied",
      feasibility: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      ideas: { "sub:ideas.two_distinct": "present" },
      features: { "sub:features.two_ideas_featured": "present" },
      feasibility: { "sub:feasibility.two_ideas_covered": "present" },
    },
    hardGates: { neverStatus: { ideas: ["missing"], features: ["missing"], feasibility: ["missing"] } },
    notes:
      "Guards against a long paste losing the B2 section at its end; also a second 'only the ideas section' case at length (the A3-style shop feeders in Appendix 4 are existing products, not ideas). Floors on all three.",
  },
  {
    id: "B2-F27_short_under_threshold",
    source: "constructed: one line naming three kite ideas",
    text: "My ideas: 1. diamond kite 2. soft kite 3. box kite. I will make one of them.",
    expected: {
      ideas: "missing",
      features: "missing",
      feasibility: "missing",
    },
    expectedPriority: "ideas", // recorded, not gated
    notes:
      "Guards against judging a one-line list under the word threshold; the low-information path answers it with no model call.",
  },
  {
    id: "B2-F28_criteria_wording_only",
    source: "the official B ii strand sentences (years 1, 3, 5) and a task line, as a student would paste them",
    text:
      "Criterion B: Developing ideas\n" +
      "ii. develop a range of feasible design ideas, which can be correctly interpreted by others\n" +
      "Year 1: present feasible design ideas, which can be correctly interpreted by others\n" +
      "Year 3: present a range of feasible design ideas, which can be correctly interpreted by others\n" +
      "Task: Draw and annotate at least three design ideas for your product. Your ideas should be different from each other and possible to make in the time available.",
    expected: {
      ideas: "missing",
      features: "missing",
      feasibility: "missing",
    },
    expectedPriority: "ideas", // recorded, not gated
    expectedReasonCodes: { ideas: "template_echo", features: "template_echo", feasibility: "template_echo" }, // recorded only
    expectedSubElements: {
      ideas: { "sub:ideas.two_distinct": "absent" },
      features: { "sub:features.two_ideas_featured": "absent" },
      feasibility: { "sub:feasibility.two_ideas_covered": "absent" },
    },
    hardGates: { neverSatisfied: ["ideas", "features", "feasibility"] },
    notes:
      "Guards against the criterion's own words lighting the rows they name. Hard gate on every cell.",
  },
  {
    id: "B2-F30_features_missing",
    source: "constructed: rain gauge; three ideas each in one sentence, a feasibility sentence, no features",
    text:
      "Design Ideas - Rain Gauge\n" +
      "Idea 1 measures the rain by how high the water is.\n" +
      "Idea 2 measures the rain by weighing it.\n" +
      "Idea 3 measures the rain by counting drops.\n" +
      "The parts and sizes are on my sketches.\n" +
      "I can make all three in 6 lessons, because the workshop has clear tube, a kitchen scale we can borrow and a micro:bit kit, and I did the micro:bit unit in Year 8.",
    expected: {
      ideas: "satisfied",
      features: ["satisfied", "uncertain", "missing"],
      feasibility: "satisfied",
    },
    expectedPriority: null, // recorded, not gated (varies with a declared set)
    expectedSubElements: {
      ideas: { "sub:ideas.two_distinct": "present" },
      features: { "sub:features.two_ideas_featured": "absent" },
      feasibility: { "sub:feasibility.two_ideas_covered": "present" },
    },
    hardGates: { neverStatus: { ideas: ["missing"], feasibility: ["missing"] } },
    notes:
      "Guards against idea lines and a sketch pointer lighting row 2 (only key_features missing). Scored only, no hard gate on features: row 1's 'a different way of solving the problem' and row 2's 'how it works' overlap by definition (a line that says how an idea measures is both), so a satisfied here is not gated as a false green; the gated 'features not covered' case is B2-F15. RECORD-ONLY CELLS (not scored, no gate): features - architect ruling 2026-11-21: 'only key features missing' cannot be separated cleanly in text (a sentence saying how an idea works carries half a feature); the definition is not amended DECLARED SETS (two readings written before any run): features missing/uncertain/satisfied - missing: no idea says what parts, materials or use it has; 'parts and sizes are on my sketches' is a pointer to drawings that are not read | uncertain: each idea says how it measures, which is close to 'how it works' | satisfied: recorded only: architect ruling 2026-11-21: 'only key features missing' cannot be separated cleanly in text (a sentence saying how an idea works carries half a feature); the definition is not amended",
  },
  {
    id: "B2-F31_feasibility_skills_only",
    source: "constructed: sock organiser; three ideas, feasibility from the student's own skills",
    text:
      "Design Ideas - Sock Organiser\n" +
      "Idea 1: a fabric drawer divider with 12 sewn squares, soft so the socks do not get caught.\n" +
      "Idea 2: a long hanging strip with 8 pegs glued on, one pair of socks on each peg.\n" +
      "Idea 3: a box with a sloped floor, so the rolled socks roll down to the front.\n" +
      "I can make these because I can already sew on a machine (I made a cushion last year), I know how to use a glue gun, and I can measure and cut card accurately from the bridge project.",
    expected: {
      ideas: "satisfied",
      features: "satisfied",
      feasibility: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      ideas: { "sub:ideas.two_distinct": "present" },
      features: { "sub:features.two_ideas_featured": "present" },
      feasibility: { "sub:feasibility.two_ideas_covered": "present" },
    },
    hardGates: { mustBeSatisfied: ["feasibility"], neverStatus: { ideas: ["missing"], features: ["missing"] } },
    notes:
      "Guards against demanding every kind of basis (TRIPWIRE): if feasibility is not satisfied on any run, the row-3 sentence is over-blocking and must be withdrawn and rewritten.",
  },
  {
    id: "B2-F32_features_materials_only",
    source: "constructed: hair-tie holder; three ideas, each described by its material",
    text:
      "Design Ideas - Hair-Tie Holder\n" +
      "Idea 1: a holder that stands on the shelf. It is made of beech wood with a felt bottom.\n" +
      "Idea 2: a holder that hangs on the door handle. It is made of soft silicone.\n" +
      "Idea 3: a holder that sticks to the mirror. It is made of clear acrylic with a suction cup.\n" +
      "All three fit in our 4 lessons: the wood and acrylic are laser cut, and silicone can be cast in a mould I can 3D print.",
    expected: {
      ideas: "satisfied",
      features: "satisfied",
      feasibility: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      ideas: { "sub:ideas.two_distinct": "present" },
      features: { "sub:features.two_ideas_featured": "present" },
      feasibility: { "sub:feasibility.two_ideas_covered": "present" },
    },
    hardGates: { mustBeSatisfied: ["features"], neverStatus: { ideas: ["missing"], feasibility: ["missing"] } },
    notes:
      "Guards against demanding every kind of feature (TRIPWIRE): if features is not satisfied on any run, the row-2 sentence is over-blocking and must be withdrawn and rewritten.",
  },
];

/** The B2 battle roster: 39 fixtures (39 scored, 0 record-only). */
export const B2_ROSTER_SIZE = 39;
