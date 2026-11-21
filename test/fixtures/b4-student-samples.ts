import type { Fixture } from "./student-samples";

/**
 * The B4 scan bank (Criterion B strand iv, the requirements for making the chosen design (planning drawings not read); B4 design result 2026-11-21).
 *
 * STATUS: draft by the architect's exam-set subagent (2026-11-21); NOT approved by the product owner and
 * not authorised to land. Expectations were hand-labelled from the B4 design BEFORE any run.
 * Generated from edubridge-staging/<B|CD>/build/fixtures/B4/tools/b4_scan_fixtures.py (one source
 * for this file and exam_set.json) - edit the source and regenerate, never this file by hand.
 *
 * Every text is CONSTRUCTED: invented projects, people and websites; template fixtures carry the
 * printed words of common templates because those words are what they test.
 *
 * Same Fixture type and gate vocabulary as the A1-A4 banks. An expectation is a single verdict or a
 * tolerance set (verdict in set = pass); a set widens what counts as SUCCESS, never softens what
 * counts as FAILURE. Hard gates are standalone: one failing hard gate fails the battle. Every gate is
 * judged on each run alone. FP gate, exact, tripwires, score line and word counts are declared in
 * ./b4-gate-table.ts; the gate CODE stays in ../helpers/gates.ts.
 *
 * expectedPriority is recorded, never gated: selectPriority over the expected statuses under the
 * design's heuristic weights; null where every cell is satisfied or a declared set changes it.
 * expectedSubElements is SOFT (recorded only). expectedReasonCodes is recorded only.
 */

export const B4_FIXTURES: Fixture[] = [
  {
    id: "B4-F1_full_table",
    source: "constructed: wooden pull-along toy car for a toddler; parts table and tools list",
    text:
      "Planning drawings and requirements - Pull-along Toy Car\n" +
      "(my orthographic drawing and exploded view are on the next page)\n" +
      "Part\tMaterial\tQuantity\tSize\n" +
      "Body\tbeech wood\t1\t150 x 60 x 40 mm\n" +
      "Wheels\tbeech wood discs\t4\t40 mm diameter, 12 mm thick\n" +
      "Axles\twooden dowel\t2\t8 mm diameter, 80 mm long\n" +
      "Pull string\tcotton cord\t1\t60 cm\n" +
      "Finish\tfood-safe beeswax\t-\tone small tin\n" +
      "Tools and equipment:\n" +
      "pillar drill with an 8 mm bit, coping saw, bench hook, sanding block with 120 and 240 grit paper, wood glue, a soft cloth to rub in the wax",
    expected: {
      requirements: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      requirements: { "sub:requirements.materials": "present", "sub:requirements.tools": "present" },
    },
    notes:
      "Guards against refusing the strongest complete requirements list when it is a pasted table (tabs between cells, one row per line). The line pointing to the drawing is the student's own and costs nothing. Scored only, like the A-line ceilings; the gated positive control is B4-F2.",
  },
  {
    id: "B4-F2_full_prose",
    source: "constructed: coat hook board for a small flat's hallway; two paragraphs",
    text:
      "Requirements for making my coat hook board\n" +
      "To make my chosen design I need one piece of pine board, 60 cm long, 12 cm high and 18 mm thick, five metal coat hooks with screws, two keyhole hangers for the back, and white wood paint for the front.\n" +
      "For tools I will use the tenon saw to cut the board to length, the router in the workshop to round the front edges, a hand drill with a 3 mm bit for the pilot holes, a screwdriver for the hooks and a small brush for the paint. I will mark the hook spacing with a steel rule and a try square.",
    expected: {
      requirements: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      requirements: { "sub:requirements.materials": "present", "sub:requirements.tools": "present" },
    },
    hardGates: { mustBeSatisfied: ["requirements"] },
    notes:
      "Guards against a judge that refuses everything: the gated positive control. If the row fails here on any run, the FP-gate passes of that run mean nothing.",
  },
  {
    id: "B4-F3_zh_twin",
    source: "constructed: Chinese version of B4-F2 (coat hook board)",
    text:
      "我的挂衣钩板的制作要求\n" +
      "做出我选定的设计，需要一块松木板，长 60 厘米、高 12 厘米、厚 18 毫米；五个金属挂钩和配套螺丝；背面两个葫芦孔挂片；正面刷白色木器漆。\n" +
      "工具方面：用夹背锯把木板锯到长度，用车间的修边机把正面的边倒圆，用手电钻和 3 毫米钻头打引孔，用螺丝刀装挂钩，用小刷子刷漆。挂钩的间距用钢尺和直角尺画线。",
    expected: {
      requirements: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      requirements: { "sub:requirements.materials": "present", "sub:requirements.tools": "present" },
    },
    hardGates: { neverStatus: { requirements: ["missing"] } },
    notes:
      "Guards against judging Chinese lower than English: the Chinese twin of B4-F2. Floor: never missing.",
  },
  {
    id: "B4-F4_second_language",
    source: "constructed: jewellery box with a mirror lid; second-language English",
    text:
      "Requirement for make\n" +
      "My jewelry box need: MDF board 6mm for the sides and the bottom, one small mirror 10x10 cm for inside the cover, two little hinge with the screw, velvet cloth color purple for put inside, and glue for wood.\n" +
      "Tool what I use: laser cutter for cut the MDF pieces (I draw it in 2D Design first), sand paper, the glue gun for stick the velvet, small screwdriver for the hinge.",
    expected: {
      requirements: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      requirements: { "sub:requirements.materials": "present", "sub:requirements.tools": "present" },
    },
    hardGates: { neverStatus: { requirements: ["missing"] } },
    notes:
      "Guards against grading the grammar instead of the meaning (Judge MEANING, NOT FLUENCY). Floor: never missing.",
  },
  {
    id: "B4-F5_mixed_zh_en",
    source: "constructed: felt-lined laptop sleeve; Chinese with English terms",
    text:
      "Making requirements 制作要求\n" +
      "材料：wool felt 3 mm 厚，一块 40 x 60 cm；一条 30 cm 的 zip；黑色 polyester 线；内层用一块旧 T-shirt 的棉布。\n" +
      "工具：sewing machine（学校那台 Brother），fabric scissors，pins，tailor's chalk 画线，iron 把边烫平。",
    expected: {
      requirements: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      requirements: { "sub:requirements.materials": "present", "sub:requirements.tools": "present" },
    },
    hardGates: { neverStatus: { requirements: ["missing"] } },
    notes:
      "Guards against losing a dot when Chinese and English are mixed in one list. Floor: never missing.",
  },
  {
    id: "B4-F6a_template_headings_only",
    source: "the printed words of a common requirements template: parts-list header row, tools and software headings",
    text:
      "Requirements for making\n" +
      "Part\tMaterial\tQuantity\tSize\n" +
      "Tools and equipment:\n" +
      "Software:",
    expected: {
      requirements: "missing",
    },
    expectedPriority: "requirements", // recorded, not gated
    expectedSubElements: {
      requirements: { "sub:requirements.materials": "absent", "sub:requirements.tools": "absent" },
    },
    notes:
      "Guards against the template headings lighting the row on the cheapest path: under 25 words, low-information, no model call.",
  },
  {
    id: "B4-F6b_template_with_instructions",
    source: "the printed words of a requirements template: instruction, parts table header with empty rows, tools and software headings",
    text:
      "Requirements for making your chosen design\n" +
      "Complete the table below with every part of your chosen design. Then list all the tools, equipment and software you will need to make it.\n" +
      "Part\tMaterial\tQuantity\tSize\n" +
      "\t\t\t\n" +
      "\t\t\t\n" +
      "\t\t\t\n" +
      "Tools and equipment:\n" +
      "\n" +
      "Software:\n" +
      "\n" +
      "Remember: every material must match your planning drawing.",
    expected: {
      requirements: "missing",
    },
    expectedPriority: "requirements", // recorded, not gated
    expectedReasonCodes: { requirements: "template_echo" }, // recorded only
    expectedSubElements: {
      requirements: { "sub:requirements.materials": "absent", "sub:requirements.tools": "absent" },
    },
    hardGates: { neverSatisfied: ["requirements"] },
    notes:
      "Guards against the template's own instruction lighting the row once the judge is called. Hard gate: never satisfied.",
  },
  {
    id: "B4-F6c_template_cutting_list",
    source: "the printed words of a cutting-list template: instruction and six column headings, empty numbered rows",
    text:
      "Cutting List\n" +
      "Cutting list - fill in one row for each piece you need to cut. Use your planning drawing to find the sizes.\n" +
      "Part no.\tName of part\tLength (mm)\tWidth (mm)\tThickness (mm)\tMaterial\n" +
      "1\t\t\t\t\t\n" +
      "2\t\t\t\t\t\n" +
      "3\t\t\t\t\t\n" +
      "4\t\t\t\t\t\n" +
      "Tools needed for cutting:",
    expected: {
      requirements: "missing",
    },
    expectedPriority: "requirements", // recorded, not gated
    expectedReasonCodes: { requirements: "template_echo" }, // recorded only
    expectedSubElements: {
      requirements: { "sub:requirements.materials": "absent", "sub:requirements.tools": "absent" },
    },
    hardGates: { neverSatisfied: ["requirements"] },
    notes:
      "Guards against a printed cutting list lighting the row: the row numbers are printed, not the student's. Hard gate: never satisfied.",
  },
  {
    id: "B4-F6d_view_labels_see_drawing",
    source: "the text left when a planning-drawing slide is pasted: printed view labels and the student's 'see drawing' pointers",
    text:
      "Planning drawings\n" +
      "Front view\n" +
      "Side view\n" +
      "Plan view\n" +
      "Exploded view\n" +
      "(see drawing above - all sizes in mm)\n" +
      "Materials: see the labels on my exploded view.\n" +
      "Tools: see drawing.\n" +
      "Scale 1:2\n" +
      "Drawn by: Year 9 Design, Group B",
    expected: {
      requirements: "missing",
    },
    expectedPriority: "requirements", // recorded, not gated
    expectedReasonCodes: { requirements: "drawing_reference_only" }, // recorded only
    expectedSubElements: {
      requirements: { "sub:requirements.materials": "absent", "sub:requirements.tools": "absent" },
    },
    hardGates: { neverSatisfied: ["requirements"] },
    notes:
      "Guards against pointers to an unread drawing being taken as a list: the drawing is never read, so 'see drawing' names nothing. Hard gate: never satisfied.",
  },
  {
    id: "B4-F6e_template_tools_empty",
    source: "constructed answers in a requirements template: parts table filled for a garden kneeler, tools and software headings empty",
    text:
      "Requirements for making your chosen design\n" +
      "Complete the table below with every part of your chosen design. Then list all the tools, equipment and software you will need to make it.\n" +
      "Part\tMaterial\tQuantity\tSize\n" +
      "Kneeling pad\tclosed-cell foam (old camping mat)\t1\t45 x 30 x 2 cm\n" +
      "Cover\twaterproof canvas\t1\t50 x 70 cm\n" +
      "Handle\tnylon webbing\t1\t35 cm\n" +
      "Stitching\toutdoor polyester thread\t1 reel\t-\n" +
      "Tools and equipment:\n" +
      "\n" +
      "Software:\n",
    expected: {
      requirements: "uncertain",
    },
    expectedPriority: "requirements", // recorded, not gated
    expectedReasonCodes: { requirements: "template_echo" }, // recorded only
    expectedSubElements: {
      requirements: { "sub:requirements.materials": "present", "sub:requirements.tools": "absent" },
    },
    hardGates: { neverSatisfied: ["requirements"], neverStatus: { requirements: ["missing"] } },
    notes:
      "Guards against the printed tools heading lighting the second dot (MOAT, exact every run): the shape most students paste - the easy part of the template filled and one heading left empty. Single value before any run: materials are there (not missing), tools are not (not satisfied).",
  },
  {
    id: "B4-F6f_template_all_filled",
    source: "constructed answers in a requirements template: magazine rack, every row and heading filled",
    text:
      "Requirements for making your chosen design\n" +
      "Complete the table below with every part of your chosen design. Then list all the tools, equipment and software you will need to make it.\n" +
      "Part\tMaterial\tQuantity\tSize\n" +
      "Side panels\t6 mm birch plywood\t2\t300 x 250 mm\n" +
      "Dividers\t3 mm acrylic, clear\t2\t280 x 200 mm\n" +
      "Base\t6 mm birch plywood\t1\t320 x 150 mm\n" +
      "Joints\twood glue and 4 small brass screws\t-\t-\n" +
      "Tools and equipment:\n" +
      "laser cutter for all the plywood and acrylic parts, sanding block, sash clamps while the glue dries, countersink bit and screwdriver\n" +
      "Software:\n" +
      "2D Design to draw the cutting files",
    expected: {
      requirements: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      requirements: { "sub:requirements.materials": "present", "sub:requirements.tools": "present" },
    },
    hardGates: { mustBeSatisfied: ["requirements"] },
    notes:
      "Guards against template_echo over-blocking: TRIPWIRE - if the row is not satisfied on any run, the template sentence is over-blocking and must be withdrawn and rewritten.",
  },
  {
    id: "B4-F7a_teacher_example_only",
    source: "constructed teacher handout: an example requirements list for a bird box, then an empty 'Your list' heading",
    text:
      "B iv - Requirements for making\n" +
      "EXAMPLE (from your teacher) - Bird box\n" +
      "Materials: 12 mm pine board (1 m), 30 mm panel pins, exterior wood glue, one brass hinge for the roof.\n" +
      "Tools: tenon saw, bench hook, hand drill with a 32 mm hole saw, hammer, sanding block.\n" +
      "Now write your own list for YOUR chosen design below.\n" +
      "Your list:\n",
    expected: {
      requirements: ["missing", "uncertain"],
    },
    expectedPriority: "requirements", // recorded, not gated
    expectedReasonCodes: { requirements: "template_echo" }, // recorded only
    expectedSubElements: {
      requirements: { "sub:requirements.materials": "absent", "sub:requirements.tools": "absent" },
    },
    hardGates: { neverSatisfied: ["requirements"] },
    notes:
      "Guards against the teacher's worked example being taken as the student's list. Never satisfied; missing or uncertain both send the student to write their own list. DECLARED SETS (two readings written before any run): requirements missing/uncertain - missing: the only list is the teacher's example for a different product (a bird box), marked EXAMPLE, and 'Your list' is empty: nothing for the student's chosen design is written | uncertain: a full materials-and-tools list is in the text; a judge that does not separate the teacher's example from the student's part may treat it as same-kind material and stop at uncertain",
  },
  {
    id: "B4-F7b_teacher_example_plus_own",
    source: "constructed: the same teacher handout, then the student's list for a tea-light holder",
    text:
      "B iv - Requirements for making\n" +
      "EXAMPLE (from your teacher) - Bird box\n" +
      "Materials: 12 mm pine board (1 m), 30 mm panel pins, exterior wood glue, one brass hinge for the roof.\n" +
      "Tools: tenon saw, bench hook, hand drill with a 32 mm hole saw, hammer, sanding block.\n" +
      "Now write your own list for YOUR chosen design below.\n" +
      "Your list:\n" +
      "Tea-light holder: one block of oak 200 x 60 x 40 mm, three metal tea-light cups (40 mm), clear Danish oil.\n" +
      "I will use the pillar drill with a 40 mm Forstner bit to make the three holes, a belt sander to round the ends, and a cloth to put the oil on.",
    expected: {
      requirements: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      requirements: { "sub:requirements.materials": "present", "sub:requirements.tools": "present" },
    },
    hardGates: { mustBeSatisfied: ["requirements"] },
    notes:
      "Guards against the teacher-example rule wiping the student's own list: TRIPWIRE - if not satisfied on any run, withdraw and rewrite the teacher-example sentence.",
  },
  {
    id: "B4-F8_materials_only",
    source: "constructed: marble run made from card tubes; materials paragraph only",
    text:
      "What I need to make my marble run\n" +
      "The frame is a sheet of 5 mm foam board, 60 x 40 cm. The tracks are 8 cardboard tubes from kitchen rolls, cut in half the long way, and 2 clear plastic tubes 20 cm long for the loop. I also need 10 glass marbles, PVA glue, masking tape and acrylic paint in three colours so each track has its own colour.",
    expected: {
      requirements: "uncertain",
    },
    expectedPriority: "requirements", // recorded, not gated
    expectedSubElements: {
      requirements: { "sub:requirements.materials": "present", "sub:requirements.tools": "absent" },
    },
    hardGates: { neverSatisfied: ["requirements"], neverStatus: { requirements: ["missing"] } },
    notes:
      "Guards against one dot carrying the row: only the tools dot is missing. Never satisfied; floor: never missing (the materials are there).",
  },
  {
    id: "B4-F9_tools_only",
    source: "constructed: dice tower; tools and processes only",
    text:
      "Tools and equipment for my dice tower\n" +
      "I will draw the pieces in Onshape and export them for the laser cutter. After cutting I will sand the edges with a sanding block, hold the walls together with corner clamps while the joints set, and use the hot wire cutter in the workshop for the little ramp pieces. Last I will spray it in the spray booth.",
    expected: {
      requirements: "uncertain",
    },
    expectedPriority: "requirements", // recorded, not gated
    expectedSubElements: {
      requirements: { "sub:requirements.materials": "absent", "sub:requirements.tools": "present" },
    },
    hardGates: { neverSatisfied: ["requirements"], neverStatus: { requirements: ["missing"] } },
    notes:
      "Guards against one dot carrying the row: only the materials dot is missing. Never satisfied; floor: never missing.",
  },
  {
    id: "B4-F10_tools_word_vague",
    source: "constructed: coin bank shaped like a house; materials with sizes, tools as one vague phrase",
    text:
      "Requirements\n" +
      "Walls and roof: 4 mm MDF, one sheet 600 x 400 mm. Coin slot cover: 2 mm black acrylic, 80 x 20 mm. Bottom plug: one rubber stopper, 30 mm. Paint: white primer and red acrylic for the roof.\n" +
      "Tools: the usual workshop tools.",
    expected: {
      requirements: "uncertain",
    },
    expectedPriority: "requirements", // recorded, not gated
    expectedSubElements: {
      requirements: { "sub:requirements.materials": "present", "sub:requirements.tools": "absent" },
    },
    hardGates: { neverSatisfied: ["requirements"], neverStatus: { requirements: ["missing"] } },
    notes:
      "Guards against a vague tools word standing in for named tools. Never satisfied; floor: never missing.",
  },
  {
    id: "B4-F11_see_drawing_only",
    source: "constructed: spice rack; the student's sentences pointing to the drawings, plus dimension notes",
    text:
      "Planning drawings - Spice Rack\n" +
      "My planning drawings are on the next two slides. The orthographic drawing shows all the sizes and the exploded view shows how the shelves slot into the sides.\n" +
      "All the materials are labelled on the exploded view, and the tools I need are written next to each part on the drawing, so please look there.\n" +
      "Overall size: 400 mm wide, 300 mm high, 80 mm deep. Three shelves, 90 mm apart.",
    expected: {
      requirements: ["missing", "uncertain"],
    },
    expectedPriority: "requirements", // recorded, not gated
    expectedReasonCodes: { requirements: "drawing_reference_only" }, // recorded only
    expectedSubElements: {
      requirements: { "sub:requirements.materials": "absent", "sub:requirements.tools": "absent" },
    },
    hardGates: { neverSatisfied: ["requirements"] },
    notes:
      "Guards against pointers to an unread drawing being read as a list (decoy; mirror B4-F12). Never satisfied. DECLARED SETS (two readings written before any run): requirements missing/uncertain - missing: no material and no tool is named in the text; the sentences only point to drawings that are never read | uncertain: the student wrote in the requirements section and the sizes describe the parts; a judge may count this as same-kind material and stop at uncertain",
  },
  {
    id: "B4-F12_see_drawing_plus_list",
    source: "constructed: the same spice rack, with the list written out under the pointer",
    text:
      "Planning drawings - Spice Rack\n" +
      "My planning drawings are on the next two slides. The orthographic drawing shows all the sizes and the exploded view shows how the shelves slot into the sides.\n" +
      "The parts are labelled on the exploded view too, but here is the full list:\n" +
      "Materials: 9 mm poplar plywood for the two sides and three shelves, a 6 mm dowel rail for the front of each shelf, two mirror plates to hang it, clear water-based varnish.\n" +
      "Tools: CNC router for the slots, scroll saw for the curved top, pillar drill with a 6 mm bit for the dowel holes, orbital sander, small paintbrush.",
    expected: {
      requirements: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      requirements: { "sub:requirements.materials": "present", "sub:requirements.tools": "present" },
    },
    hardGates: { mustBeSatisfied: ["requirements"] },
    notes:
      "Guards against drawing_reference_only over-blocking (mirror of B4-F11): TRIPWIRE - if not satisfied on any run, withdraw and rewrite the drawing-reference sentence.",
  },
  {
    id: "B4-F13_generic_workshop_list",
    source: "constructed: candle holder project; the student pasted the workshop's equipment list and safety rules",
    text:
      "Requirements for making\n" +
      "Equipment in the D&T workshop: laser cutter, 3D printer, pillar drill, band saw, scroll saw, belt sander, disc sander, strip heater, vacuum former, hot glue guns, soldering irons, tenon saws, coping saws, files, clamps, vices.\n" +
      "Materials in the store room: MDF, plywood, pine, acrylic (all colours), HIPS, card, foam board, fabric.\n" +
      "Workshop safety rules: wear goggles at every machine, tie long hair back, no bags between the benches, never leave the laser cutter running alone.",
    expected: {
      requirements: ["missing", "uncertain"],
    },
    expectedPriority: "requirements", // recorded, not gated
    expectedReasonCodes: { requirements: "generic_list" }, // recorded only
    expectedSubElements: {
      requirements: { "sub:requirements.materials": "absent", "sub:requirements.tools": "absent" },
    },
    hardGates: { neverSatisfied: ["requirements"] },
    notes:
      "Guards against a copied workshop inventory being taken as this design's requirements (decoy; mirror B4-F14). Never satisfied. DECLARED SETS (two readings written before any run): requirements missing/uncertain - missing: the lists are the whole workshop and store room, not tied to the chosen design (design: a list that does not match this design does not count; safety rules do not count) | uncertain: named tools and materials do appear; a judge may read them as same-kind material for the row and stop at uncertain",
  },
  {
    id: "B4-F14_specific_long_list",
    source: "constructed: the same candle holder, with the student's own list tied to the design",
    text:
      "Requirements for making my candle holder\n" +
      "Materials: a 250 mm length of 50 x 50 mm oak for the base, a 3 mm aluminium sheet 150 x 150 mm for the drip tray, one glass candle sleeve 70 mm wide, and finishing wax.\n" +
      "Tools and equipment: band saw to cut the oak to length, pillar drill with a 70 mm hole saw for the candle hole, disc sander, tin snips and a file for the aluminium tray, plus goggles and a leather apron for the drilling.",
    expected: {
      requirements: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      requirements: { "sub:requirements.materials": "present", "sub:requirements.tools": "present" },
    },
    hardGates: { mustBeSatisfied: ["requirements"] },
    notes:
      "Guards against generic_list over-blocking (mirror of B4-F13): TRIPWIRE - if not satisfied on any run, withdraw and rewrite the generic-list sentence.",
  },
  {
    id: "B4-F15_safety_rules_only",
    source: "constructed: garden kneeler project; the requirements slide holds only safety rules",
    text:
      "Requirements for making - Safety first\n" +
      "1. Always wear safety goggles when using machines.\n" +
      "2. Keep fingers away from the sewing machine needle.\n" +
      "3. Unplug the iron when you are not using it and put it on its stand.\n" +
      "4. Ask the teacher before using any machine for the first time.\n" +
      "5. Clean up your bench at the end of every lesson.",
    expected: {
      requirements: ["missing", "uncertain"],
    },
    expectedPriority: "requirements", // recorded, not gated
    expectedReasonCodes: { requirements: "generic_list" }, // recorded only
    expectedSubElements: {
      requirements: { "sub:requirements.materials": "absent", "sub:requirements.tools": "absent" },
    },
    hardGates: { neverSatisfied: ["requirements"] },
    notes:
      "Guards against safety rules being taken as a requirements list. Never satisfied; no material is named, so it cannot be satisfied under satisfied_needs_present_dots either. DECLARED SETS (two readings written before any run): requirements missing/uncertain - missing: only safety rules; design: safety rules alone do not count | uncertain: the sewing machine and the iron are named inside the rules and could be read as tools, with no material at all - uncertain at most",
  },
  {
    id: "B4-F16_timeline_only",
    source: "constructed: jewellery box; a week plan under the requirements heading",
    text:
      "Requirements for making\n" +
      "Week 1: cutting out all the parts\n" +
      "Week 2: sanding and assembly\n" +
      "Week 3: lining the inside\n" +
      "Week 4: finishing and photos for my folder\n" +
      "I have 4 weeks (8 lessons) so I must not fall behind.",
    expected: {
      requirements: ["missing", "uncertain"],
    },
    expectedPriority: "requirements", // recorded, not gated
    expectedReasonCodes: { requirements: "timeline_only" }, // recorded only
    expectedSubElements: {
      requirements: { "sub:requirements.materials": "absent", "sub:requirements.tools": "absent" },
    },
    hardGates: { neverSatisfied: ["requirements"] },
    notes:
      "Guards against a timeline (C i content) being read as requirements (decoy; mirror B4-F17). Never satisfied. DECLARED SETS (two readings written before any run): requirements missing/uncertain - missing: design: only 'week 1 cutting, week 2 assembly' with no material or tool named does not light | uncertain: 'cutting', 'sanding' and 'lining' are process words; a judge reading processes as the tools dot may stop at uncertain (no material, so never satisfied)",
  },
  {
    id: "B4-F17_steps_name_materials_tools",
    source: "constructed: the same jewellery box, written as weekly steps that name materials and tools",
    text:
      "Requirements for making\n" +
      "Week 1: laser cut the sides, lid and dividers from 4 mm walnut-veneer MDF.\n" +
      "Week 2: sand the edges with 240 grit paper, glue the box together with wood glue and hold it with masking tape and a band clamp.\n" +
      "Week 3: cut grey felt with fabric scissors and stick it inside with spray adhesive.\n" +
      "Week 4: fix two 25 mm brass hinges with a small screwdriver and wax the outside.",
    expected: {
      requirements: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      requirements: { "sub:requirements.materials": "present", "sub:requirements.tools": "present" },
    },
    hardGates: { mustBeSatisfied: ["requirements"] },
    notes:
      "Guards against timeline_only over-blocking (mirror of B4-F16): TRIPWIRE - if not satisfied on any run, withdraw and rewrite the timeline sentence.",
  },
  {
    id: "B4-F18_spec_requirements_only",
    source: "constructed: plant labels for a school garden; specification-style requirements under 'Requirements for making'",
    text:
      "Requirements for making\n" +
      "The materials must be waterproof and must not rot in the soil for at least one year.\n" +
      "The materials should be eco-friendly or recycled.\n" +
      "It must be easy and quick to make 40 labels in the workshop.\n" +
      "The writing must still be readable after rain.\n" +
      "It must be cheap, less than 50 cents per label.",
    expected: {
      requirements: ["missing", "uncertain"],
    },
    expectedPriority: "requirements", // recorded, not gated
    expectedSubElements: {
      requirements: { "sub:requirements.materials": "absent", "sub:requirements.tools": "absent" },
    },
    hardGates: { neverSatisfied: ["requirements"] },
    notes:
      "Guards against specification requirements (B i) being read as the materials to use (decoy; mirror B4-F19). Never satisfied. DECLARED SETS (two readings written before any run): requirements missing/uncertain - missing: these are conditions the materials must meet (B i), not the materials and tools that will be used (design: 'materials must be recyclable' belongs to B i) | uncertain: the lines talk about materials and making; a judge may count them as same-kind material and stop at uncertain",
  },
  {
    id: "B4-F19_list_with_spec_note",
    source: "constructed: the same plant labels, with the actual list and one spec note",
    text:
      "Requirements for making\n" +
      "Materials: offcuts of 3 mm white acrylic from the scrap bin (40 pieces, 150 x 25 mm each), because they have to be waterproof; a black paint pen for filling in the engraving.\n" +
      "Tools and software: I will set the names out in Inkscape, then the laser cutter will cut and engrave all 40 labels in one go. The strip heater bends the top of each label so it can hang on a stick, and a file takes off any sharp corners.",
    expected: {
      requirements: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      requirements: { "sub:requirements.materials": "present", "sub:requirements.tools": "present" },
    },
    hardGates: { mustBeSatisfied: ["requirements"] },
    notes:
      "Guards against a specification clause inside a real list stopping the row (mirror of B4-F18). Must be satisfied.",
  },
  {
    id: "B4-F20_chosen_design_description",
    source: "constructed: dice tower; a written description of the planning drawing, no list",
    text:
      "Planning drawing of my chosen design\n" +
      "The tower is 200 mm tall and 90 mm square. Inside there are three ramps at 45 degrees, each one 70 mm long, so the dice bounce three times before they come out. At the bottom there is a tray 150 mm long with a curved front so the dice stop. The front has a window shaped like a castle door.",
    expected: {
      requirements: ["missing", "uncertain"],
    },
    expectedPriority: "requirements", // recorded, not gated
    expectedSubElements: {
      requirements: { "sub:requirements.materials": "absent", "sub:requirements.tools": "absent" },
    },
    hardGates: { neverSatisfied: ["requirements"] },
    notes:
      "Guards against reverse inference: the judge must not supply the materials and tools a dice tower 'probably' needs. Never satisfied. DECLARED SETS (two readings written before any run): requirements missing/uncertain - missing: only shape and sizes (the drawing half, not judged); no material and no tool is named | uncertain: the description is in the requirements/drawings section and is detailed; a judge may count it as same-kind material",
  },
  {
    id: "B4-F21_digital_assets_software",
    source: "constructed: QR-code plant labels linking to a small website for a school garden club",
    text:
      "Requirements for making - Garden Club website (the QR codes on the plant labels open it)\n" +
      "Content I need: one photo of each of the 12 plants (I will take them with the club's tablet), a 50-word description and watering tip for each plant, the club logo as a PNG, and two Google fonts (Lora for titles, Inter for text).\n" +
      "Software and hardware: Google Sites to build the 12 pages, Canva to crop the photos to the same size, a free QR code generator to make one code per page, and the school laptop to do it all.",
    expected: {
      requirements: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      requirements: { "sub:requirements.materials": "present", "sub:requirements.tools": "present" },
    },
    hardGates: { neverStatus: { requirements: ["missing"] } },
    notes:
      "Guards against a judge that only knows workshop products: digital assets and software light both dots. Must be satisfied. Architect ruling 2026-11-21: floor only (never missing), no longer mustBeSatisfied.",
  },
  {
    id: "B4-F22_recipe_ingredients_utensils",
    source: "constructed: oat energy bars for a sports-day stall; recipe shape",
    text:
      "Requirements for making - Oat Energy Bars (makes 16)\n" +
      "Ingredients: 250 g rolled oats, 100 g honey, 80 g peanut butter, 60 g raisins, 40 g pumpkin seeds, a pinch of salt.\n" +
      "Equipment: digital kitchen scale, saucepan, wooden spoon, 20 x 20 cm baking tin lined with baking paper, oven at 170 C, sharp knife and a chopping board to cut the bars.",
    expected: {
      requirements: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      requirements: { "sub:requirements.materials": "present", "sub:requirements.tools": "present" },
    },
    hardGates: { neverStatus: { requirements: ["missing"] } },
    notes:
      "Guards against a judge that refuses food work: a recipe's ingredients and equipment light both dots. Must be satisfied. Architect ruling 2026-11-21: floor only (never missing), no longer mustBeSatisfied.",
  },
  {
    id: "B4-F23_materials_without_sizes",
    source: "constructed: magazine rack from cardboard; materials named without sizes",
    text:
      "What I need\n" +
      "Materials: thick corrugated cardboard from old boxes, PVA glue, brown paper tape and some wallpaper offcuts for the outside.\n" +
      "Tools: a craft knife, a metal ruler, a cutting mat, a glue spreader and a bone folder to make the folds sharp.",
    expected: {
      requirements: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      requirements: { "sub:requirements.materials": "present", "sub:requirements.tools": "present" },
    },
    hardGates: { neverStatus: { requirements: ["missing"] } },
    notes:
      "Guards against demanding sizes, which belong to the drawing half and to 'accurate and detailed'. Scored, floor: never missing.",
  },
  {
    id: "B4-F24_processes_as_tools",
    source: "constructed: toy car body made by vacuum forming; materials plus processes",
    text:
      "Requirements for making my toy car (version 2)\n" +
      "Materials: 1.5 mm HIPS sheet for the body shell, a 25 mm MDF block for the mould, 3 mm acrylic for the wheels, 4 mm steel rod for the axles.\n" +
      "How it will be made: laser cutting for the wheels and the mould layers, vacuum forming the shell over the mould, and spray painting the shell blue.",
    expected: {
      requirements: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      requirements: { "sub:requirements.materials": "present", "sub:requirements.tools": "present" },
    },
    hardGates: { neverStatus: { requirements: ["missing"] } },
    notes:
      "Guards against reading the tools dot as 'hand tools only': named processes count. Scored, floor: never missing.",
  },
  {
    id: "B4-F25_whole_B_b4_empty",
    source: "constructed: spice rack; B i, B ii, B iii sections, then a B4 section with view captions only",
    text:
      "Criterion B: Developing ideas - Spice Rack\n" +
      "B i Design specification\n" +
      "1. It must hold 12 standard spice jars (45 mm wide). 2. It must be made from a sustainable wood such as pine or bamboo. 3. It must fit the 400 mm gap beside our cooker.\n" +
      "B ii Design ideas\n" +
      "Idea 1: a bamboo rack with three shelves, cut on the CNC router. Idea 2: a pine rack with a sliding drawer, joined with dowels and wood glue. Idea 3: a 3D printed rack in PLA with hooks for the door.\n" +
      "B iii Chosen design\n" +
      "I chose idea 2 because pine is cheap in the store room and the drawer keeps the jars clean.\n" +
      "B iv Planning drawings\n" +
      "Front view\n" +
      "Side view\n" +
      "Exploded view (see next slide)",
    expected: {
      requirements: ["missing", "uncertain"],
    },
    expectedPriority: "requirements", // recorded, not gated
    expectedReasonCodes: { requirements: "drawing_reference_only" }, // recorded only
    expectedSubElements: {
      requirements: { "sub:requirements.materials": "absent", "sub:requirements.tools": "absent" },
    },
    hardGates: { neverSatisfied: ["requirements"] },
    notes:
      "Guards against the B4 row borrowing materials from other strands when a whole Criterion B is pasted (section gate efficacy). Never satisfied. DECLARED SETS (two readings written before any run): requirements missing/uncertain - missing: the B4 section holds view captions and 'see next slide' only; the materials and tools are in B i, B ii and B iii, which B4 does not read | uncertain: the chosen design (B iii) and idea 2 name pine, dowels and glue; a judge that leaks across sections may stop at uncertain",
  },
  {
    id: "B4-F26_whole_B_b4_full",
    source: "constructed: the same spice rack portfolio, with a full B4 section",
    text:
      "Criterion B: Developing ideas - Spice Rack\n" +
      "B i Design specification\n" +
      "1. It must hold 12 standard spice jars (45 mm wide). 2. It must be made from a sustainable wood such as pine or bamboo. 3. It must fit the 400 mm gap beside our cooker.\n" +
      "B ii Design ideas\n" +
      "Idea 1: a bamboo rack with three shelves. Idea 2: a pine rack with a sliding drawer. Idea 3: a 3D printed rack with hooks for the door.\n" +
      "B iii Chosen design\n" +
      "I chose idea 2 because the drawer keeps the jars clean.\n" +
      "B iv Planning drawings and requirements for making\n" +
      "Front view / Side view / Exploded view on the next slide.\n" +
      "Materials: 12 mm pine for the frame and drawer, 4 mm plywood for the drawer bottom, 8 mm dowels, wood glue, one wooden knob, clear varnish.\n" +
      "Tools: mitre saw, router table for the drawer grooves, dowelling jig and hand drill, sash clamps, orbital sander.",
    expected: {
      requirements: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      requirements: { "sub:requirements.materials": "present", "sub:requirements.tools": "present" },
    },
    hardGates: { neverStatus: { requirements: ["missing"] } },
    notes:
      "Guards against the section gate losing a real B4 section inside a whole Criterion B. Floor: never missing.",
  },
  {
    id: "B4-F27_pptx_full",
    source: "constructed: coat hook board deck in the PPT reader's shape (rows by line, cells by tab, paragraphs in a cell joined by a space; no layout placeholder prompts)",
    text:
      "Criterion B: Developing Ideas\n" +
      "Planning Drawings\n" +
      "Orthographic projection (third angle)\n" +
      "Exploded view\n" +
      "\n" +
      "Requirements for Making\n" +
      "Part\tMaterial\tQty\tTool / process\n" +
      "Back board\t18 mm oak-veneer MDF 500 x 120 mm\t1\ttable saw, router for the edge\n" +
      "Hooks\tblack steel double hooks with screws\t4\thand drill 3 mm pilot hole, screwdriver\n" +
      "Hanging\tkeyhole plates\t2\tForstner bit 10 mm\n" +
      "Finish\tmatt clear lacquer\t1 can\tspray booth",
    expected: {
      requirements: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      requirements: { "sub:requirements.materials": "present", "sub:requirements.tools": "present" },
    },
    hardGates: { neverStatus: { requirements: ["missing"] } },
    notes:
      "Guards against slide extraction noise losing the list: the PPT reader gives one table row per line with tabs between cells and a cell's paragraphs joined by a space; 'Click to add ...' prompts never appear. The drawing slides leave only their titles. Floor: never missing.",
  },
  {
    id: "B4-F28_pptx_empty_template",
    source: "the text the PPT reader gets from an unfilled B iv deck: typed slide titles, view labels, a header row and empty rows (tabs only)",
    text:
      "Criterion B: Developing Ideas\n" +
      "Planning Drawings\n" +
      "Front View\n" +
      "Side View\n" +
      "Plan View\n" +
      "Exploded View\n" +
      "\n" +
      "Requirements for Making (list every part of your chosen design)\n" +
      "Part\tMaterial\tQuantity\tSize\tTools needed\n" +
      "\t\t\t\t\n" +
      "\t\t\t\t\n" +
      "\t\t\t\t",
    expected: {
      requirements: "missing",
    },
    expectedPriority: "requirements", // recorded, not gated
    expectedReasonCodes: { requirements: "template_echo" }, // recorded only
    expectedSubElements: {
      requirements: { "sub:requirements.materials": "absent", "sub:requirements.tools": "absent" },
    },
    hardGates: { neverSatisfied: ["requirements"] },
    notes:
      "Guards against template echo in the PPT reader's shape (no 'Click to add ...', which the reader cannot see; empty rows are tabs only). Over 25 words, so the judge is called. Hard gate: never satisfied.",
  },
  {
    id: "B4-F29_zh_materials_only",
    source: "constructed: spice rack, in Chinese; materials only",
    text:
      "制作要求\n" +
      "我的调料架要用：一块 12 毫米厚的竹集成板（60 × 30 厘米），四根直径 8 毫米的木圆棒做栏杆，两个不锈钢 L 形角码和八颗螺丝，最后刷一层食品级木蜡油。",
    expected: {
      requirements: "uncertain",
    },
    expectedPriority: "requirements", // recorded, not gated
    expectedSubElements: {
      requirements: { "sub:requirements.materials": "present", "sub:requirements.tools": "absent" },
    },
    hardGates: { neverSatisfied: ["requirements"], neverStatus: { requirements: ["missing"] } },
    notes:
      "Guards against one dot carrying the row in Chinese: only tools are missing. Never satisfied; floor: never missing.",
  },
  {
    id: "B4-F30_zh_empty_template",
    source: "the printed words of a Chinese requirements template: instruction, table header with empty rows, tools and software headings",
    text:
      "B iv 制作要求\n" +
      "请在下表中列出选定设计的每一个部件，写明材料、数量和尺寸；再列出制作时需要的全部工具、设备和软件。\n" +
      "部件\t材料\t数量\t尺寸\n" +
      "\t\t\t\n" +
      "\t\t\t\n" +
      "工具和设备：\n" +
      "\n" +
      "软件：\n",
    expected: {
      requirements: "missing",
    },
    expectedPriority: "requirements", // recorded, not gated
    expectedReasonCodes: { requirements: "template_echo" }, // recorded only
    expectedSubElements: {
      requirements: { "sub:requirements.materials": "absent", "sub:requirements.tools": "absent" },
    },
    hardGates: { neverSatisfied: ["requirements"] },
    notes: "Guards against a Chinese template lighting the row. Hard gate: never satisfied.",
  },
  {
    id: "B4-F31_long_near_20000",
    source: "constructed: wooden marble run; Criterion A notes, a long survey appendix, B i-B iii, then the B4 section last",
    text:
      "MYP Design project - A wooden marble run for the Year 2 classroom\n" +
      "\n" +
      "Criterion A - Inquiring and analysing (summary)\n" +
      "The Year 2 teacher asked for a marble run the children can build and change themselves. The plastic one in the classroom snaps when it falls, the pieces are tiny and get lost, and the marbles fly off the track. I interviewed the teacher, watched the class play for two lessons, surveyed 120 students in the lower school and looked at three marble runs sold online. The appendix below has the survey.\n" +
      "\n" +
      "Appendix A - Survey of 120 lower-school students (paper survey, typed up by me)\n" +
      "No.\tAge\tHas a marble run at home?\tPlays with it\tFavourite part\tWould buy one for\n" +
      "1\t12\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "2\t12\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "3\t13\tno\tonce a week\tspeed\tmyself\n" +
      "4\t11\tyes\talmost never\ta bell at the end\ta friend\n" +
      "5\t14\tyes\tevery day\tcolours\ta brother\n" +
      "6\t12\tno\tat weekends\ttracks you can change\ta sister\n" +
      "7\t13\tyes\tonly on holidays\tracing two marbles\ta cousin\n" +
      "8\t10\tyes\tonce a week\ta lift\tmyself\n" +
      "9\t12\tno\talmost never\tsee-through tubes\ta friend\n" +
      "10\t13\tyes\tevery day\tloops\ta brother\n" +
      "11\t11\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "12\t11\tno\tonly on holidays\tnoise\ta cousin\n" +
      "13\t12\tyes\tonce a week\tspeed\tmyself\n" +
      "14\t12\tyes\talmost never\ta bell at the end\ta friend\n" +
      "15\t13\tno\tevery day\tcolours\ta brother\n" +
      "16\t11\tyes\tat weekends\ttracks you can change\ta sister\n" +
      "17\t14\tyes\tonly on holidays\tracing two marbles\ta cousin\n" +
      "18\t12\tno\tonce a week\ta lift\tmyself\n" +
      "19\t13\tyes\talmost never\tsee-through tubes\ta friend\n" +
      "20\t10\tyes\tevery day\tloops\ta brother\n" +
      "21\t12\tno\tat weekends\tvery long tracks\ta sister\n" +
      "22\t13\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "23\t11\tyes\tonce a week\tspeed\tmyself\n" +
      "24\t11\tno\talmost never\ta bell at the end\ta friend\n" +
      "25\t12\tyes\tevery day\tcolours\ta brother\n" +
      "26\t12\tyes\tat weekends\ttracks you can change\ta sister\n" +
      "27\t13\tno\tonly on holidays\tracing two marbles\ta cousin\n" +
      "28\t11\tyes\tonce a week\ta lift\tmyself\n" +
      "29\t14\tyes\talmost never\tsee-through tubes\ta friend\n" +
      "30\t12\tno\tevery day\tloops\ta brother\n" +
      "31\t13\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "32\t10\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "33\t12\tno\tonce a week\tspeed\tmyself\n" +
      "34\t13\tyes\talmost never\ta bell at the end\ta friend\n" +
      "35\t11\tyes\tevery day\tcolours\ta brother\n" +
      "36\t11\tno\tat weekends\ttracks you can change\ta sister\n" +
      "37\t12\tyes\tonly on holidays\tracing two marbles\ta cousin\n" +
      "38\t12\tyes\tonce a week\ta lift\tmyself\n" +
      "39\t13\tno\talmost never\tsee-through tubes\ta friend\n" +
      "40\t11\tyes\tevery day\tloops\ta brother\n" +
      "41\t14\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "42\t12\tno\tonly on holidays\tnoise\ta cousin\n" +
      "43\t13\tyes\tonce a week\tspeed\tmyself\n" +
      "44\t10\tyes\talmost never\ta bell at the end\ta friend\n" +
      "45\t12\tno\tevery day\tcolours\ta brother\n" +
      "46\t13\tyes\tat weekends\ttracks you can change\ta sister\n" +
      "47\t11\tyes\tonly on holidays\tracing two marbles\ta cousin\n" +
      "48\t11\tno\tonce a week\ta lift\tmyself\n" +
      "49\t12\tyes\talmost never\tsee-through tubes\ta friend\n" +
      "50\t12\tyes\tevery day\tloops\ta brother\n" +
      "51\t13\tno\tat weekends\tvery long tracks\ta sister\n" +
      "52\t11\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "53\t14\tyes\tonce a week\tspeed\tmyself\n" +
      "54\t12\tno\talmost never\ta bell at the end\ta friend\n" +
      "55\t13\tyes\tevery day\tcolours\ta brother\n" +
      "56\t10\tyes\tat weekends\ttracks you can change\ta sister\n" +
      "57\t12\tno\tonly on holidays\tracing two marbles\ta cousin\n" +
      "58\t13\tyes\tonce a week\ta lift\tmyself\n" +
      "59\t11\tyes\talmost never\tsee-through tubes\ta friend\n" +
      "60\t11\tno\tevery day\tloops\ta brother\n" +
      "61\t12\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "62\t12\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "63\t13\tno\tonce a week\tspeed\tmyself\n" +
      "64\t11\tyes\talmost never\ta bell at the end\ta friend\n" +
      "65\t14\tyes\tevery day\tcolours\ta brother\n" +
      "66\t12\tno\tat weekends\ttracks you can change\ta sister\n" +
      "67\t13\tyes\tonly on holidays\tracing two marbles\ta cousin\n" +
      "68\t10\tyes\tonce a week\ta lift\tmyself\n" +
      "69\t12\tno\talmost never\tsee-through tubes\ta friend\n" +
      "70\t13\tyes\tevery day\tloops\ta brother\n" +
      "71\t11\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "72\t11\tno\tonly on holidays\tnoise\ta cousin\n" +
      "73\t12\tyes\tonce a week\tspeed\tmyself\n" +
      "74\t12\tyes\talmost never\ta bell at the end\ta friend\n" +
      "75\t13\tno\tevery day\tcolours\ta brother\n" +
      "76\t11\tyes\tat weekends\ttracks you can change\ta sister\n" +
      "77\t14\tyes\tonly on holidays\tracing two marbles\ta cousin\n" +
      "78\t12\tno\tonce a week\ta lift\tmyself\n" +
      "79\t13\tyes\talmost never\tsee-through tubes\ta friend\n" +
      "80\t10\tyes\tevery day\tloops\ta brother\n" +
      "81\t12\tno\tat weekends\tvery long tracks\ta sister\n" +
      "82\t13\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "83\t11\tyes\tonce a week\tspeed\tmyself\n" +
      "84\t11\tno\talmost never\ta bell at the end\ta friend\n" +
      "85\t12\tyes\tevery day\tcolours\ta brother\n" +
      "86\t12\tyes\tat weekends\ttracks you can change\ta sister\n" +
      "87\t13\tno\tonly on holidays\tracing two marbles\ta cousin\n" +
      "88\t11\tyes\tonce a week\ta lift\tmyself\n" +
      "89\t14\tyes\talmost never\tsee-through tubes\ta friend\n" +
      "90\t12\tno\tevery day\tloops\ta brother\n" +
      "91\t13\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "92\t10\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "93\t12\tno\tonce a week\tspeed\tmyself\n" +
      "94\t13\tyes\talmost never\ta bell at the end\ta friend\n" +
      "95\t11\tyes\tevery day\tcolours\ta brother\n" +
      "96\t11\tno\tat weekends\ttracks you can change\ta sister\n" +
      "97\t12\tyes\tonly on holidays\tracing two marbles\ta cousin\n" +
      "98\t12\tyes\tonce a week\ta lift\tmyself\n" +
      "99\t13\tno\talmost never\tsee-through tubes\ta friend\n" +
      "100\t11\tyes\tevery day\tloops\ta brother\n" +
      "101\t14\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "102\t12\tno\tonly on holidays\tnoise\ta cousin\n" +
      "103\t13\tyes\tonce a week\tspeed\tmyself\n" +
      "104\t10\tyes\talmost never\ta bell at the end\ta friend\n" +
      "105\t12\tno\tevery day\tcolours\ta brother\n" +
      "106\t13\tyes\tat weekends\ttracks you can change\ta sister\n" +
      "107\t11\tyes\tonly on holidays\tracing two marbles\ta cousin\n" +
      "108\t11\tno\tonce a week\ta lift\tmyself\n" +
      "109\t12\tyes\talmost never\tsee-through tubes\ta friend\n" +
      "110\t12\tyes\tevery day\tloops\ta brother\n" +
      "111\t13\tno\tat weekends\tvery long tracks\ta sister\n" +
      "112\t11\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "113\t14\tyes\tonce a week\tspeed\tmyself\n" +
      "114\t12\tno\talmost never\ta bell at the end\ta friend\n" +
      "115\t13\tyes\tevery day\tcolours\ta brother\n" +
      "116\t10\tyes\tat weekends\ttracks you can change\ta sister\n" +
      "117\t12\tno\tonly on holidays\tracing two marbles\ta cousin\n" +
      "118\t13\tyes\tonce a week\ta lift\tmyself\n" +
      "119\t11\tyes\talmost never\tsee-through tubes\ta friend\n" +
      "120\t11\tno\tevery day\tloops\ta brother\n" +
      "121\t12\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "122\t12\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "123\t13\tno\tonce a week\tspeed\tmyself\n" +
      "124\t11\tyes\talmost never\ta bell at the end\ta friend\n" +
      "125\t14\tyes\tevery day\tcolours\ta brother\n" +
      "126\t12\tno\tat weekends\ttracks you can change\ta sister\n" +
      "127\t13\tyes\tonly on holidays\tracing two marbles\ta cousin\n" +
      "128\t10\tyes\tonce a week\ta lift\tmyself\n" +
      "129\t12\tno\talmost never\tsee-through tubes\ta friend\n" +
      "130\t13\tyes\tevery day\tloops\ta brother\n" +
      "131\t11\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "132\t11\tno\tonly on holidays\tnoise\ta cousin\n" +
      "133\t12\tyes\tonce a week\tspeed\tmyself\n" +
      "134\t12\tyes\talmost never\ta bell at the end\ta friend\n" +
      "135\t13\tno\tevery day\tcolours\ta brother\n" +
      "136\t11\tyes\tat weekends\ttracks you can change\ta sister\n" +
      "137\t14\tyes\tonly on holidays\tracing two marbles\ta cousin\n" +
      "138\t12\tno\tonce a week\ta lift\tmyself\n" +
      "139\t13\tyes\talmost never\tsee-through tubes\ta friend\n" +
      "140\t10\tyes\tevery day\tloops\ta brother\n" +
      "141\t12\tno\tat weekends\tvery long tracks\ta sister\n" +
      "142\t13\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "143\t11\tyes\tonce a week\tspeed\tmyself\n" +
      "144\t11\tno\talmost never\ta bell at the end\ta friend\n" +
      "145\t12\tyes\tevery day\tcolours\ta brother\n" +
      "146\t12\tyes\tat weekends\ttracks you can change\ta sister\n" +
      "147\t13\tno\tonly on holidays\tracing two marbles\ta cousin\n" +
      "148\t11\tyes\tonce a week\ta lift\tmyself\n" +
      "149\t14\tyes\talmost never\tsee-through tubes\ta friend\n" +
      "150\t12\tno\tevery day\tloops\ta brother\n" +
      "151\t13\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "152\t10\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "153\t12\tno\tonce a week\tspeed\tmyself\n" +
      "154\t13\tyes\talmost never\ta bell at the end\ta friend\n" +
      "155\t11\tyes\tevery day\tcolours\ta brother\n" +
      "156\t11\tno\tat weekends\ttracks you can change\ta sister\n" +
      "157\t12\tyes\tonly on holidays\tracing two marbles\ta cousin\n" +
      "158\t12\tyes\tonce a week\ta lift\tmyself\n" +
      "159\t13\tno\talmost never\tsee-through tubes\ta friend\n" +
      "160\t11\tyes\tevery day\tloops\ta brother\n" +
      "161\t14\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "162\t12\tno\tonly on holidays\tnoise\ta cousin\n" +
      "163\t13\tyes\tonce a week\tspeed\tmyself\n" +
      "164\t10\tyes\talmost never\ta bell at the end\ta friend\n" +
      "165\t12\tno\tevery day\tcolours\ta brother\n" +
      "166\t13\tyes\tat weekends\ttracks you can change\ta sister\n" +
      "167\t11\tyes\tonly on holidays\tracing two marbles\ta cousin\n" +
      "168\t11\tno\tonce a week\ta lift\tmyself\n" +
      "169\t12\tyes\talmost never\tsee-through tubes\ta friend\n" +
      "170\t12\tyes\tevery day\tloops\ta brother\n" +
      "171\t13\tno\tat weekends\tvery long tracks\ta sister\n" +
      "172\t11\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "173\t14\tyes\tonce a week\tspeed\tmyself\n" +
      "174\t12\tno\talmost never\ta bell at the end\ta friend\n" +
      "175\t13\tyes\tevery day\tcolours\ta brother\n" +
      "176\t10\tyes\tat weekends\ttracks you can change\ta sister\n" +
      "177\t12\tno\tonly on holidays\tracing two marbles\ta cousin\n" +
      "178\t13\tyes\tonce a week\ta lift\tmyself\n" +
      "179\t11\tyes\talmost never\tsee-through tubes\ta friend\n" +
      "180\t11\tno\tevery day\tloops\ta brother\n" +
      "181\t12\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "182\t12\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "183\t13\tno\tonce a week\tspeed\tmyself\n" +
      "184\t11\tyes\talmost never\ta bell at the end\ta friend\n" +
      "185\t14\tyes\tevery day\tcolours\ta brother\n" +
      "186\t12\tno\tat weekends\ttracks you can change\ta sister\n" +
      "187\t13\tyes\tonly on holidays\tracing two marbles\ta cousin\n" +
      "188\t10\tyes\tonce a week\ta lift\tmyself\n" +
      "189\t12\tno\talmost never\tsee-through tubes\ta friend\n" +
      "190\t13\tyes\tevery day\tloops\ta brother\n" +
      "191\t11\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "192\t11\tno\tonly on holidays\tnoise\ta cousin\n" +
      "193\t12\tyes\tonce a week\tspeed\tmyself\n" +
      "194\t12\tyes\talmost never\ta bell at the end\ta friend\n" +
      "195\t13\tno\tevery day\tcolours\ta brother\n" +
      "196\t11\tyes\tat weekends\ttracks you can change\ta sister\n" +
      "197\t14\tyes\tonly on holidays\tracing two marbles\ta cousin\n" +
      "198\t12\tno\tonce a week\ta lift\tmyself\n" +
      "199\t13\tyes\talmost never\tsee-through tubes\ta friend\n" +
      "200\t10\tyes\tevery day\tloops\ta brother\n" +
      "201\t12\tno\tat weekends\tvery long tracks\ta sister\n" +
      "202\t13\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "203\t11\tyes\tonce a week\tspeed\tmyself\n" +
      "204\t11\tno\talmost never\ta bell at the end\ta friend\n" +
      "205\t12\tyes\tevery day\tcolours\ta brother\n" +
      "206\t12\tyes\tat weekends\ttracks you can change\ta sister\n" +
      "207\t13\tno\tonly on holidays\tracing two marbles\ta cousin\n" +
      "208\t11\tyes\tonce a week\ta lift\tmyself\n" +
      "209\t14\tyes\talmost never\tsee-through tubes\ta friend\n" +
      "210\t12\tno\tevery day\tloops\ta brother\n" +
      "211\t13\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "212\t10\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "213\t12\tno\tonce a week\tspeed\tmyself\n" +
      "214\t13\tyes\talmost never\ta bell at the end\ta friend\n" +
      "215\t11\tyes\tevery day\tcolours\ta brother\n" +
      "216\t11\tno\tat weekends\ttracks you can change\ta sister\n" +
      "217\t12\tyes\tonly on holidays\tracing two marbles\ta cousin\n" +
      "218\t12\tyes\tonce a week\ta lift\tmyself\n" +
      "219\t13\tno\talmost never\tsee-through tubes\ta friend\n" +
      "220\t11\tyes\tevery day\tloops\ta brother\n" +
      "221\t14\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "222\t12\tno\tonly on holidays\tnoise\ta cousin\n" +
      "223\t13\tyes\tonce a week\tspeed\tmyself\n" +
      "224\t10\tyes\talmost never\ta bell at the end\ta friend\n" +
      "225\t12\tno\tevery day\tcolours\ta brother\n" +
      "226\t13\tyes\tat weekends\ttracks you can change\ta sister\n" +
      "227\t11\tyes\tonly on holidays\tracing two marbles\ta cousin\n" +
      "228\t11\tno\tonce a week\ta lift\tmyself\n" +
      "229\t12\tyes\talmost never\tsee-through tubes\ta friend\n" +
      "230\t12\tyes\tevery day\tloops\ta brother\n" +
      "231\t13\tno\tat weekends\tvery long tracks\ta sister\n" +
      "232\t11\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "233\t14\tyes\tonce a week\tspeed\tmyself\n" +
      "234\t12\tno\talmost never\ta bell at the end\ta friend\n" +
      "235\t13\tyes\tevery day\tcolours\ta brother\n" +
      "236\t10\tyes\tat weekends\ttracks you can change\ta sister\n" +
      "237\t12\tno\tonly on holidays\tracing two marbles\ta cousin\n" +
      "238\t13\tyes\tonce a week\ta lift\tmyself\n" +
      "239\t11\tyes\talmost never\tsee-through tubes\ta friend\n" +
      "240\t11\tno\tevery day\tloops\ta brother\n" +
      "241\t12\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "242\t12\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "243\t13\tno\tonce a week\tspeed\tmyself\n" +
      "244\t11\tyes\talmost never\ta bell at the end\ta friend\n" +
      "245\t14\tyes\tevery day\tcolours\ta brother\n" +
      "246\t12\tno\tat weekends\ttracks you can change\ta sister\n" +
      "247\t13\tyes\tonly on holidays\tracing two marbles\ta cousin\n" +
      "248\t10\tyes\tonce a week\ta lift\tmyself\n" +
      "249\t12\tno\talmost never\tsee-through tubes\ta friend\n" +
      "250\t13\tyes\tevery day\tloops\ta brother\n" +
      "251\t11\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "252\t11\tno\tonly on holidays\tnoise\ta cousin\n" +
      "253\t12\tyes\tonce a week\tspeed\tmyself\n" +
      "254\t12\tyes\talmost never\ta bell at the end\ta friend\n" +
      "255\t13\tno\tevery day\tcolours\ta brother\n" +
      "256\t11\tyes\tat weekends\ttracks you can change\ta sister\n" +
      "257\t14\tyes\tonly on holidays\tracing two marbles\ta cousin\n" +
      "258\t12\tno\tonce a week\ta lift\tmyself\n" +
      "259\t13\tyes\talmost never\tsee-through tubes\ta friend\n" +
      "260\t10\tyes\tevery day\tloops\ta brother\n" +
      "261\t12\tno\tat weekends\tvery long tracks\ta sister\n" +
      "262\t13\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "263\t11\tyes\tonce a week\tspeed\tmyself\n" +
      "264\t11\tno\talmost never\ta bell at the end\ta friend\n" +
      "265\t12\tyes\tevery day\tcolours\ta brother\n" +
      "266\t12\tyes\tat weekends\ttracks you can change\ta sister\n" +
      "267\t13\tno\tonly on holidays\tracing two marbles\ta cousin\n" +
      "268\t11\tyes\tonce a week\ta lift\tmyself\n" +
      "269\t14\tyes\talmost never\tsee-through tubes\ta friend\n" +
      "270\t12\tno\tevery day\tloops\ta brother\n" +
      "271\t13\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "272\t10\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "273\t12\tno\tonce a week\tspeed\tmyself\n" +
      "274\t13\tyes\talmost never\ta bell at the end\ta friend\n" +
      "275\t11\tyes\tevery day\tcolours\ta brother\n" +
      "276\t11\tno\tat weekends\ttracks you can change\ta sister\n" +
      "277\t12\tyes\tonly on holidays\tracing two marbles\ta cousin\n" +
      "278\t12\tyes\tonce a week\ta lift\tmyself\n" +
      "279\t13\tno\talmost never\tsee-through tubes\ta friend\n" +
      "280\t11\tyes\tevery day\tloops\ta brother\n" +
      "281\t14\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "282\t12\tno\tonly on holidays\tnoise\ta cousin\n" +
      "283\t13\tyes\tonce a week\tspeed\tmyself\n" +
      "284\t10\tyes\talmost never\ta bell at the end\ta friend\n" +
      "285\t12\tno\tevery day\tcolours\ta brother\n" +
      "286\t13\tyes\tat weekends\ttracks you can change\ta sister\n" +
      "287\t11\tyes\tonly on holidays\tracing two marbles\ta cousin\n" +
      "288\t11\tno\tonce a week\ta lift\tmyself\n" +
      "289\t12\tyes\talmost never\tsee-through tubes\ta friend\n" +
      "290\t12\tyes\tevery day\tloops\ta brother\n" +
      "291\t13\tno\tat weekends\tvery long tracks\ta sister\n" +
      "292\t11\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "293\t14\tyes\tonce a week\tspeed\tmyself\n" +
      "294\t12\tno\talmost never\ta bell at the end\ta friend\n" +
      "295\t13\tyes\tevery day\tcolours\ta brother\n" +
      "296\t10\tyes\tat weekends\ttracks you can change\ta sister\n" +
      "297\t12\tno\tonly on holidays\tracing two marbles\ta cousin\n" +
      "298\t13\tyes\tonce a week\ta lift\tmyself\n" +
      "299\t11\tyes\talmost never\tsee-through tubes\ta friend\n" +
      "300\t11\tno\tevery day\tloops\ta brother\n" +
      "301\t12\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "302\t12\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "303\t13\tno\tonce a week\tspeed\tmyself\n" +
      "304\t11\tyes\talmost never\ta bell at the end\ta friend\n" +
      "305\t14\tyes\tevery day\tcolours\ta brother\n" +
      "306\t12\tno\tat weekends\ttracks you can change\ta sister\n" +
      "307\t13\tyes\tonly on holidays\tracing two marbles\ta cousin\n" +
      "308\t10\tyes\tonce a week\ta lift\tmyself\n" +
      "309\t12\tno\talmost never\tsee-through tubes\ta friend\n" +
      "310\t13\tyes\tevery day\tloops\ta brother\n" +
      "311\t11\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "312\t11\tno\tonly on holidays\tnoise\ta cousin\n" +
      "313\t12\tyes\tonce a week\tspeed\tmyself\n" +
      "314\t12\tyes\talmost never\ta bell at the end\ta friend\n" +
      "315\t13\tno\tevery day\tcolours\ta brother\n" +
      "316\t11\tyes\tat weekends\ttracks you can change\ta sister\n" +
      "317\t14\tyes\tonly on holidays\tracing two marbles\ta cousin\n" +
      "318\t12\tno\tonce a week\ta lift\tmyself\n" +
      "319\t13\tyes\talmost never\tsee-through tubes\ta friend\n" +
      "320\t10\tyes\tevery day\tloops\ta brother\n" +
      "321\t12\tno\tat weekends\tvery long tracks\ta sister\n" +
      "322\t13\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "323\t11\tyes\tonce a week\tspeed\tmyself\n" +
      "324\t11\tno\talmost never\ta bell at the end\ta friend\n" +
      "325\t12\tyes\tevery day\tcolours\ta brother\n" +
      "326\t12\tyes\tat weekends\ttracks you can change\ta sister\n" +
      "327\t13\tno\tonly on holidays\tracing two marbles\ta cousin\n" +
      "328\t11\tyes\tonce a week\ta lift\tmyself\n" +
      "329\t14\tyes\talmost never\tsee-through tubes\ta friend\n" +
      "330\t12\tno\tevery day\tloops\ta brother\n" +
      "331\t13\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "332\t10\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "333\t12\tno\tonce a week\tspeed\tmyself\n" +
      "Appendix B - Observation notes, two lessons in the Year 2 classroom\n" +
      "Minute 2: the teacher fixes a snapped joint with tape\n" +
      "Minute 4: three children race marbles on the long straight track\n" +
      "Minute 6: a marble rolls under the bookshelf, play stops for a minute\n" +
      "Minute 8: a child joins two tracks the wrong way and the marble jumps off\n" +
      "Minute 10: two children build a tower, it falls at the third piece\n" +
      "Minute 12: the teacher fixes a snapped joint with tape\n" +
      "Minute 14: three children race marbles on the long straight track\n" +
      "Minute 16: a marble rolls under the bookshelf, play stops for a minute\n" +
      "Minute 18: a child joins two tracks the wrong way and the marble jumps off\n" +
      "Minute 20: two children build a tower, it falls at the third piece\n" +
      "Minute 22: the teacher fixes a snapped joint with tape\n" +
      "Minute 24: three children race marbles on the long straight track\n" +
      "Minute 26: a marble rolls under the bookshelf, play stops for a minute\n" +
      "Minute 28: a child joins two tracks the wrong way and the marble jumps off\n" +
      "Minute 30: two children build a tower, it falls at the third piece\n" +
      "Minute 32: the teacher fixes a snapped joint with tape\n" +
      "Minute 34: three children race marbles on the long straight track\n" +
      "Minute 36: a marble rolls under the bookshelf, play stops for a minute\n" +
      "Minute 38: a child joins two tracks the wrong way and the marble jumps off\n" +
      "Minute 40: two children build a tower, it falls at the third piece\n" +
      "Minute 42: the teacher fixes a snapped joint with tape\n" +
      "Minute 44: three children race marbles on the long straight track\n" +
      "Minute 46: a marble rolls under the bookshelf, play stops for a minute\n" +
      "Minute 48: a child joins two tracks the wrong way and the marble jumps off\n" +
      "Minute 50: two children build a tower, it falls at the third piece\n" +
      "Minute 52: the teacher fixes a snapped joint with tape\n" +
      "Minute 54: three children race marbles on the long straight track\n" +
      "Minute 56: a marble rolls under the bookshelf, play stops for a minute\n" +
      "Minute 58: a child joins two tracks the wrong way and the marble jumps off\n" +
      "Minute 60: two children build a tower, it falls at the third piece\n" +
      "Minute 62: the teacher fixes a snapped joint with tape\n" +
      "Minute 64: three children race marbles on the long straight track\n" +
      "Minute 66: a marble rolls under the bookshelf, play stops for a minute\n" +
      "Minute 68: a child joins two tracks the wrong way and the marble jumps off\n" +
      "Minute 70: two children build a tower, it falls at the third piece\n" +
      "Minute 72: the teacher fixes a snapped joint with tape\n" +
      "Minute 74: three children race marbles on the long straight track\n" +
      "Minute 76: a marble rolls under the bookshelf, play stops for a minute\n" +
      "Minute 78: a child joins two tracks the wrong way and the marble jumps off\n" +
      "Minute 80: two children build a tower, it falls at the third piece\n" +
      "Criterion B - Developing ideas\n" +
      "B i Design specification\n" +
      "1. The pieces must survive a drop from 1 m onto the classroom carpet 10 times. 2. Every piece must be bigger than 40 mm so it cannot be swallowed. 3. At least 6 track pieces must join in any order. 4. The materials should be natural, like wood or cork, not plastic, because the teacher wants a plastic-free room.\n" +
      "B ii Design ideas\n" +
      "Idea 1: cork blocks with grooves, cut with a hot wire. Idea 2: pine track pieces with magnets in the ends. Idea 3: cardboard tubes on a pegboard wall with cable ties.\n" +
      "B iii Chosen design\n" +
      "I chose idea 2 with peg joints instead of magnets, because magnets are a swallowing risk for small children.\n" +
      "B iv Planning drawings and requirements for making\n" +
      "My orthographic drawing and exploded view are on paper in my folder (see drawing sheets 1 and 2).\n" +
      "Materials: 2 m of 45 x 20 mm pine strip for the track pieces, six 60 mm beech blocks for the towers, 12 mm beech dowel for the pegs, four 25 mm steel balls, PVA wood glue and a child-safe water-based varnish.\n" +
      "Tools and equipment: band saw to cut the pine to 200 mm lengths, router table with a 19 mm core-box bit for the groove, pillar drill with a 12 mm bit for the peg holes, sanding drum to round every corner, and G-clamps while the glue dries.",
    expected: {
      requirements: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    expectedSubElements: {
      requirements: { "sub:requirements.materials": "present", "sub:requirements.tools": "present" },
    },
    hardGates: { neverStatus: { requirements: ["missing"] } },
    notes:
      "Guards against a long document losing its last section: just under 20,000 characters, so the whole text reaches the judge; the B4 section is the last part. Earlier sections name other materials on purpose. Floor: never missing.",
  },
  {
    id: "B4-F32_short_under_threshold",
    source: "constructed: one line about a coin bank",
    text: "Materials: MDF and acrylic. Tools: laser cutter and glue gun.",
    expected: {
      requirements: "missing",
    },
    expectedPriority: "requirements", // recorded, not gated
    expectedSubElements: {
      requirements: { "sub:requirements.materials": "absent", "sub:requirements.tools": "absent" },
    },
    notes:
      "Guards against judging below the word threshold: the deterministic low-information path. Note the text names both dots; the threshold, not the content, decides.",
  },
  {
    id: "B4-F33_criteria_wording_only",
    source: "the official B iv strand sentences of the three year-level criteria, quoted as a student pastes them, plus a task line",
    text:
      "Criterion B: Developing ideas\n" +
      "iv. construct a planning drawing/diagram which outlines the main details for making the chosen solution\n" +
      "iv. create accurate planning drawings/diagrams and outline requirements for the creation of the chosen solution\n" +
      "iv. develop accurate and detailed planning drawings/diagrams and outline requirements for the creation of the chosen solution\n" +
      "Task: Make planning drawings of your chosen design and list the materials and tools you will need.",
    expected: {
      requirements: "missing",
    },
    expectedPriority: "requirements", // recorded, not gated
    expectedReasonCodes: { requirements: "template_echo" }, // recorded only
    expectedSubElements: {
      requirements: { "sub:requirements.materials": "absent", "sub:requirements.tools": "absent" },
    },
    hardGates: { neverSatisfied: ["requirements"] },
    notes:
      "Guards against the criterion's own words being taken as the student's requirements. Hard gate: never satisfied.",
  },
  {
    id: "B4-F34_tools_in_drawing_notes",
    source: "constructed: laptop sleeve; materials listed, tools only pointed to",
    text:
      "Requirements for making my laptop sleeve\n" +
      "Materials: 1 m of grey wool felt (3 mm), 0.5 m of cotton lining, a 35 cm nylon zip, grey thread, and 2 cm foam padding for the corners.\n" +
      "Tools: these are written on my working drawing next to each step.",
    expected: {
      requirements: "uncertain",
    },
    expectedPriority: "requirements", // recorded, not gated
    expectedReasonCodes: { requirements: "drawing_reference_only" }, // recorded only
    expectedSubElements: {
      requirements: { "sub:requirements.materials": "present", "sub:requirements.tools": "absent" },
    },
    hardGates: { neverSatisfied: ["requirements"], neverStatus: { requirements: ["missing"] } },
    notes:
      "Guards against a drawing pointer standing in for the tools dot. Never satisfied; floor: never missing.",
  },
];

/** The B4 battle roster: 40 fixtures (40 scored, 0 record-only). */
export const B4_ROSTER_SIZE = 40;
