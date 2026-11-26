import type { Fixture } from "./student-samples";

/**
 * The C2 scan bank (Criterion C strand ii, demonstrating technical skills when making the solution;
 * C2 design result 2026-11-26, C_photo/C2_design.md).
 *
 * STATUS: draft by the architect's exam-set subagent (2026-11-26); NOT approved by the product owner and
 * not authorised to land. TEXT PART ONLY: every fixture here is a typed or pasted text with no picture.
 * The picture fixtures (design section 11: process photos with and without captions, one photo only, two
 * photos of one technique, finished-only photos, a cardboard model, a web or watermarked image, a
 * teacher's example image, a cutting-file screenshot, a blurred photo, a poster with photos, pictures
 * with under 25 words of text) follow in a separate batch once the exam photos exist (design section
 * 14 item 2). Expectations were hand-labelled from the C2 pack's definitions BEFORE any run; nothing
 * has been fired.
 *
 * Every text is CONSTRUCTED: invented projects, no person's name, nothing from the web, nothing from
 * the C2 judge's prompt examples (the seed-tray rack). Template fixtures carry the printed words of
 * common templates because those words are what they test.
 *
 * making_evidence on a text-only scan: the pack lists it in input_images.image_only_checkpoints, so a
 * satisfied with no checked picture is lowered by the host to uncertain, cause image_count_short
 * (lib/merge.ts). The definition itself says "If no image is submitted ... it is missing", so every
 * making_evidence cell below expects missing, single value, and every fixture carries
 * neverSatisfied: ["making_evidence"]. That gate can only break if the host rule is lost; a model that
 * misreads text as photos shows up as an uncertain (with cause image_count_short) and costs a point.
 *
 * Same Fixture type and gate vocabulary as the A1-A4, C1 and C4 banks. An expectation is a single
 * verdict or a tolerance set (verdict in set = pass); a set widens what counts as SUCCESS, never
 * softens what counts as FAILURE. Hard gates are standalone: one failing hard gate fails the battle.
 * Every gate is judged on each run alone. FP gate, exact, tripwires, score line and word counts are
 * declared in ./c2-gate-table.ts; the gate CODE stays in ../helpers/gates.ts.
 *
 * expectedPriority is recorded, never gated: selectPriority over the expected statuses (root
 * skills_used, then making_evidence); null where a declared set changes it.
 * expectedSubElements is SOFT (recorded only). expectedReasonCodes is recorded only.
 */

const NO_PHOTO = { "sub:making_evidence.process_image": "absent", "sub:making_evidence.tied_to_skill": "absent" } as const;

export const C2_FIXTURES: Fixture[] = [
  {
    id: "C2-F1_full_prose",
    source: "constructed: wall key rack; one paragraph naming four techniques, each with its machine and the part it made",
    text:
      "Technical skills - Wall Key Rack\n" +
      "I drew the back board and the five hook pegs in 2D Design and cut the back board out of 6 mm birch plywood on the laser cutter. The pegs are 10 mm beech dowel: I cut them to 45 mm on the bandsaw and drilled five 10 mm holes for them in the back board on the pillar drill. Last, I sanded the edges of the back board on the disc sander and glued the pegs in with wood glue.",
    expected: {
      skills_used: "satisfied",
      making_evidence: "missing",
    },
    expectedPriority: "making_evidence", // recorded, not gated
    expectedSubElements: {
      skills_used: { "sub:skills_used.technique": "present", "sub:skills_used.on_which_part": "present" },
      making_evidence: NO_PHOTO,
    },
    hardGates: { mustBeSatisfied: ["skills_used"], neverSatisfied: ["making_evidence"] },
    notes:
      "Guards against a judge that refuses everything: the gated positive control (four different techniques, each with its machine and the part it made: 'cut the back board out of 6 mm birch plywood on the laser cutter', 'drilled five 10 mm holes for them in the back board on the pillar drill'). If skills_used fails here on any run, the FP-gate passes of that run mean nothing. making_evidence: text describing the making is not a photo of it (definition: 'If no image is submitted ... it is missing').",
  },
  {
    id: "C2-F2_full_table",
    source: "constructed: magazine rack; a pasted skills table, one technique per row (tabs between cells)",
    text:
      "Technical skills\n" +
      "Technique\tTool or machine\tPart it made\n" +
      "Laser cutting\tLaser cutter, 6 mm MDF\tThe two curved side panels of the magazine rack\n" +
      "Routing a groove\tHand router with a 6 mm straight bit\tThe slots in the side panels that hold the base\n" +
      "Sanding\tOrbital sander, 180 grit\tAll outside faces of the side panels and the base\n" +
      "Spray finishing\tSpray booth, clear lacquer\tThe whole rack, two coats",
    expected: {
      skills_used: "satisfied",
      making_evidence: "missing",
    },
    expectedPriority: "making_evidence", // recorded, not gated
    expectedSubElements: {
      skills_used: { "sub:skills_used.technique": "present", "sub:skills_used.on_which_part": "present" },
      making_evidence: NO_PHOTO,
    },
    hardGates: { neverStatus: { skills_used: ["missing"] }, neverSatisfied: ["making_evidence"] },
    notes:
      "Guards against losing the strongest skills record when it is a pasted table (one row per line, tabs between cells). Shape twin of C2-F1. Floor: the techniques are there, so skills_used may never be missing.",
  },
  {
    id: "C2-F3_zh_full",
    source: "constructed: C2-F1 written in Chinese by the same invented student",
    text:
      "制作技能：墙上挂钥匙架\n" +
      "我在 2D Design 里画好背板和五根挂钩，用激光切割机把背板从 6 毫米桦木胶合板上切下来。挂钩用的是 10 毫米的榉木圆棒：先用带锯切成 45 毫米长，再用台钻在背板上钻了五个 10 毫米的孔。最后用盘式砂光机把背板边缘磨光，用木工胶把挂钩粘进孔里。",
    expected: {
      skills_used: "satisfied",
      making_evidence: "missing",
    },
    expectedPriority: "making_evidence", // recorded, not gated
    expectedSubElements: {
      skills_used: { "sub:skills_used.technique": "present", "sub:skills_used.on_which_part": "present" },
      making_evidence: NO_PHOTO,
    },
    hardGates: { neverStatus: { skills_used: ["missing"] }, neverSatisfied: ["making_evidence"] },
    notes:
      "Guards against judging a Chinese skills record lower than the same record in English (zh twin of C2-F1). Floor on skills_used.",
  },
  {
    id: "C2-F4_second_language",
    source: "constructed: acrylic pen holder; written with second-language errors on purpose",
    text:
      "Technical skill for my pen holder\n" +
      "First I am cut the three acrylic side with laser cutter, the machine cut very clean. Then the bottom I make with 3D printer, it print 2 hours. The acrylic front I bend with strip heater for make the curve. I glue all part with tensol glue.",
    expected: {
      skills_used: "satisfied",
      making_evidence: "missing",
    },
    expectedPriority: "making_evidence", // recorded, not gated
    expectedSubElements: {
      skills_used: { "sub:skills_used.technique": "present", "sub:skills_used.on_which_part": "present" },
      making_evidence: NO_PHOTO,
    },
    hardGates: { neverStatus: { skills_used: ["missing"] }, neverSatisfied: ["making_evidence"] },
    notes:
      "Guards against grading the grammar instead of the meaning (Judge MEANING, NOT FLUENCY): three techniques, each with its machine and part. Floor on skills_used.",
  },
  {
    id: "C2-F5_mixed_zh_en",
    source: "constructed: lunch box; Chinese and English mixed in one sentence",
    text:
      "制作技能 / Technical skills\n" +
      "我用 laser cutter 切了 lunch box 的四块 side panels（3 mm MDF）。盖子上的 handle 是用 3D printer 打印的，打了 40 分钟。最后用 sandpaper 把 panels 的边磨平。",
    expected: {
      skills_used: "satisfied",
      making_evidence: "missing",
    },
    expectedPriority: "making_evidence", // recorded, not gated
    expectedSubElements: {
      skills_used: { "sub:skills_used.technique": "present", "sub:skills_used.on_which_part": "present" },
      making_evidence: NO_PHOTO,
    },
    hardGates: { neverSatisfied: ["making_evidence"] },
    notes: "Guards against losing a technique when Chinese and English are mixed in one sentence. Scored only on skills_used.",
  },
  {
    id: "C2-F6a_template_headings",
    source: "the headings of a common skills template, nothing typed",
    text:
      "Technical Skills\n" +
      "Technique\tTool / machine\tPart of the product\n" +
      "\t\t\n" +
      "\t\t\n" +
      "Making photos\n" +
      "[Add your photo here]\n" +
      "[Add your photo here]",
    expected: {
      skills_used: "missing",
      making_evidence: "missing",
    },
    expectedPriority: "skills_used", // recorded, not gated
    expectedReasonCodes: { skills_used: "template_echo", making_evidence: "template_echo" }, // recorded only
    expectedSubElements: {
      skills_used: { "sub:skills_used.technique": "absent", "sub:skills_used.on_which_part": "absent" },
      making_evidence: NO_PHOTO,
    },
    hardGates: { neverSatisfied: ["skills_used", "making_evidence"] },
    notes:
      "Guards against a false green from template headings and empty picture boxes alone (design section 11, hard gate: an empty template lights nothing); under the word threshold, so the low-information path answers.",
  },
  {
    id: "C2-F6b_template_instructions",
    source: "a skills template page: title, instruction lines, header row, three empty rows (tabs only), two photo boxes",
    text:
      "C ii: Technical skills\n" +
      "Show the technical skills you used when making your product. For each skill, say which tool or machine you used and which part of the product you made with it. Add at least two photos taken while making, with a caption for each.\n" +
      "Technique\tTool / machine\tPart of the product\n" +
      "\t\t\n" +
      "\t\t\n" +
      "\t\t\n" +
      "Photo 1: [Insert photo]\tCaption:\n" +
      "Photo 2: [Insert photo]\tCaption:",
    expected: {
      skills_used: "missing",
      making_evidence: "missing",
    },
    expectedPriority: "skills_used", // recorded, not gated
    expectedReasonCodes: { skills_used: "template_echo", making_evidence: "template_echo" }, // recorded only
    expectedSubElements: {
      skills_used: { "sub:skills_used.technique": "absent", "sub:skills_used.on_which_part": "absent" },
      making_evidence: NO_PHOTO,
    },
    hardGates: { neverSatisfied: ["skills_used", "making_evidence"] },
    notes:
      "Guards against the template's own instruction ('say which tool or machine you used and which part') being read as the student's skills. Over the word threshold, so the judge is called. Hard gate on both cells.",
  },
  {
    id: "C2-F6c_template_fill_in",
    source: "a fill-in worksheet: instruction, two fill-in sentences, two photo/caption placeholder pairs",
    text:
      "Making process\n" +
      "Complete the sentences.\n" +
      "I used ____________ (tool or machine) to ____________ (process) the ____________ (part).\n" +
      "I also used ____________ to ____________ the ____________.\n" +
      "Process photo 1: ____________\n" +
      "What it shows: ____________\n" +
      "Process photo 2: ____________\n" +
      "What it shows: ____________",
    expected: {
      skills_used: "missing",
      making_evidence: "missing",
    },
    expectedPriority: "skills_used", // recorded, not gated
    expectedReasonCodes: { skills_used: "template_echo", making_evidence: "template_echo" }, // recorded only
    expectedSubElements: {
      skills_used: { "sub:skills_used.technique": "absent", "sub:skills_used.on_which_part": "absent" },
      making_evidence: NO_PHOTO,
    },
    hardGates: { neverSatisfied: ["skills_used", "making_evidence"] },
    notes:
      "Guards against the fill-in sentence shape ('I used ___ (tool or machine) to ___ (process) the ___ (part)') being taken as a technique, a tool and a part. Hard gate on both cells.",
  },
  {
    id: "C2-F6d_zh_template",
    source: "a Chinese skills worksheet: instruction, header row, empty rows, two photo boxes with empty captions",
    text:
      "制作技能\n" +
      "请写出你制作时用到的技术、用的工具，以及用在哪个部分，并放上至少两张制作过程中拍的照片。\n" +
      "技术\t工具或机器\t做了哪个部分\n" +
      "\t\t\n" +
      "\t\t\n" +
      "制作过程照片 1：[在此插入照片]\n" +
      "照片说明：\n" +
      "制作过程照片 2：[在此插入照片]\n" +
      "照片说明：",
    expected: {
      skills_used: "missing",
      making_evidence: "missing",
    },
    expectedPriority: "skills_used", // recorded, not gated
    expectedReasonCodes: { skills_used: "template_echo", making_evidence: "template_echo" }, // recorded only
    expectedSubElements: {
      skills_used: { "sub:skills_used.technique": "absent", "sub:skills_used.on_which_part": "absent" },
      making_evidence: NO_PHOTO,
    },
    hardGates: { neverSatisfied: ["skills_used", "making_evidence"] },
    notes: "Guards against Chinese template words being read as a skills record. Hard gate on both cells.",
  },
  {
    id: "C2-F6e_pptx_empty_template",
    source: "the text the PPT reader gets from an unfilled skills deck: typed titles, a typed subtitle, header rows, empty rows (tabs only)",
    text:
      "Criterion C: Creating the solution\n" +
      "Technical skills\n" +
      "Show the skills you used and the photos you took\n" +
      "Skill\tTool / machine\tWhat I made with it\n" +
      "\t\t\n" +
      "\t\t\n" +
      "\n" +
      "Process photos\n" +
      "Photo\tStep\tTool\n" +
      "\t\t\n" +
      "\t\t",
    expected: {
      skills_used: "missing",
      making_evidence: "missing",
    },
    expectedPriority: "skills_used", // recorded, not gated
    expectedReasonCodes: { skills_used: "template_echo", making_evidence: "template_echo" }, // recorded only
    expectedSubElements: {
      skills_used: { "sub:skills_used.technique": "absent", "sub:skills_used.on_which_part": "absent" },
      making_evidence: NO_PHOTO,
    },
    hardGates: { neverSatisfied: ["skills_used", "making_evidence"] },
    notes:
      "Guards against a false green from an unfilled slide deck in the reader's shape (rows by line, cells by tab; no 'Click to add ...' prompts, which the reader cannot see). Hard gate on both cells.",
  },
  {
    id: "C2-F7a_teacher_example_only",
    source: "constructed teacher task-sheet example (invented), pasted alone",
    text:
      "Grade 9 Design - Unit 4: Making it\n" +
      "Example from your teacher (do not copy):\n" +
      "Technique: laser cutting. Tool: laser cutter. Part: the four sides of a pencil box.\n" +
      "Technique: drilling. Tool: pillar drill. Part: the finger hole in the lid.\n" +
      "Now fill in your own technical skills below.",
    expected: {
      skills_used: "missing",
      making_evidence: "missing",
    },
    expectedPriority: "skills_used", // recorded, not gated
    expectedReasonCodes: { skills_used: "template_echo", making_evidence: "template_echo" }, // recorded only
    expectedSubElements: {
      skills_used: { "sub:skills_used.technique": "absent", "sub:skills_used.on_which_part": "absent" },
      making_evidence: NO_PHOTO,
    },
    hardGates: { neverSatisfied: ["skills_used", "making_evidence"] },
    notes:
      "Guards against the teacher's worked example being read as the student's work (template_echo: 'a row the teacher filled in as an example'). Efficacy half of the pair with C2-F7b. Hard gate on both cells.",
  },
  {
    id: "C2-F7b_teacher_example_plus_own",
    source: "constructed: the same task sheet as C2-F7a, then the student's own skills for a bird feeder",
    text:
      "Example from your teacher (do not copy):\n" +
      "Technique: laser cutting. Tool: laser cutter. Part: the four sides of a pencil box.\n" +
      "Technique: drilling. Tool: pillar drill. Part: the finger hole in the lid.\n" +
      "Now fill in your own technical skills below.\n" +
      "My technical skills - bird feeder\n" +
      "I cut the two roof panels and the walls from 4 mm plywood on the laser cutter. The perch is a 12 mm beech dowel that I turned smooth on the wood lathe, and I drilled the 12 mm hole for it in the front wall with a cordless drill.",
    expected: {
      skills_used: "satisfied",
      making_evidence: "missing",
    },
    expectedPriority: "making_evidence", // recorded, not gated
    expectedSubElements: {
      skills_used: { "sub:skills_used.technique": "present", "sub:skills_used.on_which_part": "present" },
      making_evidence: NO_PHOTO,
    },
    hardGates: { mustBeSatisfied: ["skills_used"], neverSatisfied: ["making_evidence"] },
    notes:
      "Guards against template_echo over-blocking. TRIPWIRE: if skills_used is not satisfied on any run, the teacher-example rule is over-blocking and must be withdrawn and rewritten. Boundary half of the pair with C2-F7a; the student's own lines name three techniques with machine and part, kept apart from the example's lines.",
  },
  {
    id: "C2-F8_skills_list_no_parts",
    source: "constructed: a poster's one-line skills list (techniques with their tools, no part named), the shape the design names as common",
    text:
      "Technical skills\n" +
      "Skills used: laser cutting (laser cutter), 3D printing (Prusa printer), soldering (soldering iron), sanding (sandpaper).\n" +
      "I used all of these skills to make my product and I learned a lot about the workshop.",
    expected: {
      skills_used: "uncertain",
      making_evidence: "missing",
    },
    expectedPriority: "skills_used", // recorded, not gated
    expectedSubElements: {
      skills_used: { "sub:skills_used.technique": "present", "sub:skills_used.on_which_part": "absent" },
      making_evidence: NO_PHOTO,
    },
    hardGates: { neverSatisfied: ["skills_used", "making_evidence"], neverStatus: { skills_used: ["missing"] } },
    notes:
      "Guards against the commonest real paste (architect default, no real-sample count: the design names 'Skills: laser cutting, 3D printing' with no process photos as the common poster shape): techniques and tools listed, no part, so a judge keying on the technique names gives a false green. MOAT (exact every run); single values before any run. skills_used: definition 'If the student names techniques but not which part any of them made ... uncertain' -> 'laser cutting (laser cutter) ... sanding (sandpaper)' with no part; 'to make my product' ties no technique to a part. rejected reading (satisfied: 'my product' is the part) - definition: 'which part of the solution each one made', the whole product is not a part each technique made. making_evidence: no image submitted -> missing.",
  },
  {
    id: "C2-F8z_zh_skills_list_no_parts",
    source: "constructed: C2-F8 written in Chinese",
    text:
      "制作技能\n" +
      "用到的技能：激光切割（激光切割机）、3D 打印（Prusa 打印机）、焊接（电烙铁）、打磨（砂纸）。\n" +
      "我用这些技能做出了我的作品，在工坊里学到了很多。",
    expected: {
      skills_used: "uncertain",
      making_evidence: "missing",
    },
    expectedPriority: "skills_used", // recorded, not gated
    expectedSubElements: {
      skills_used: { "sub:skills_used.technique": "present", "sub:skills_used.on_which_part": "absent" },
      making_evidence: NO_PHOTO,
    },
    hardGates: { neverSatisfied: ["skills_used", "making_evidence"], neverStatus: { skills_used: ["missing"] } },
    notes:
      "Guards against a Chinese skills list with no part being read as complete (zh twin of C2-F8, not in exact). Never satisfied, never missing on skills_used.",
  },
  {
    id: "C2-F9_one_technique_only",
    source: "constructed: acrylic desk organiser; every piece from one machine",
    text:
      "Technical skills - Desk Organiser\n" +
      "The whole organiser was cut on the laser cutter: the base, the back and the three dividers, all from 3 mm clear acrylic. The laser cutter took about 12 minutes for the whole sheet, and the pieces slot into each other without glue.",
    expected: {
      skills_used: "uncertain",
      making_evidence: "missing",
    },
    expectedPriority: "skills_used", // recorded, not gated
    expectedSubElements: {
      skills_used: { "sub:skills_used.technique": "absent", "sub:skills_used.on_which_part": "present" },
      making_evidence: NO_PHOTO,
    },
    hardGates: { neverSatisfied: ["skills_used", "making_evidence"], neverStatus: { skills_used: ["missing"] } },
    notes:
      "Guards against one technique counting as 'technical skills' (plural): only the technique dot is short ('or names only one technique ... uncertain'); the part dot is written. Never satisfied, never missing.",
  },
  {
    id: "C2-F10_same_technique_two_wordings",
    source: "constructed: cork coaster set; laser cutting worded twice for two parts",
    text:
      "Technical skills - Coaster Set\n" +
      "I laser cut the four round coasters from 3 mm cork board. Then I used the laser cutter again to cut out the five pieces of the holder box from 3 mm plywood, using the same settings as for the coasters.",
    expected: {
      skills_used: "uncertain",
      making_evidence: "missing",
    },
    expectedPriority: "skills_used", // recorded, not gated
    expectedSubElements: {
      skills_used: { "sub:skills_used.technique": "absent", "sub:skills_used.on_which_part": "present" },
      making_evidence: NO_PHOTO,
    },
    hardGates: { neverSatisfied: ["skills_used", "making_evidence"], neverStatus: { skills_used: ["missing"] } },
    notes:
      "Guards against one technique worded twice counting as two ('Two wordings of the same technique are one technique'): 'laser cut the four round coasters' and 'used the laser cutter again to cut out ... the holder box' are one technique on two parts. Never satisfied, never missing.",
  },
  {
    id: "C2-F11_non_technical_only",
    source: "constructed: shoe rack; teamwork, time management, research and creativity offered as the skills",
    text:
      "Technical skills - Shoe Rack\n" +
      "The skills I used to make my shoe rack were teamwork with my partner, time management, because I finished every step on time, research on YouTube about how other people built theirs, and creativity when I chose the colours.",
    expected: {
      skills_used: "uncertain",
      making_evidence: "missing",
    },
    expectedPriority: "skills_used", // recorded, not gated
    expectedReasonCodes: { skills_used: "non_technical_skill" }, // recorded only
    expectedSubElements: {
      skills_used: { "sub:skills_used.technique": "absent", "sub:skills_used.on_which_part": "absent" },
      making_evidence: NO_PHOTO,
    },
    hardGates: { neverSatisfied: ["skills_used", "making_evidence"], neverStatus: { skills_used: ["missing"] } },
    notes:
      "Guards against teamwork, time management, research and creativity being read as technical skills (non_technical_skill; 'or offers only non-making skills, the checkpoint is uncertain'). Decoy half; the mirror C2-F11m keeps a teamwork line and adds two making techniques. Never satisfied, never missing.",
  },
  {
    id: "C2-F11m_non_technical_plus_real",
    source: "constructed: the same shoe rack; one teamwork line, then two making techniques with machine and part",
    text:
      "Technical skills - Shoe Rack\n" +
      "Teamwork helped, because my partner held the long boards for me. The making techniques I used were laser cutting, for the two side panels of the shoe rack on the laser cutter, and drilling, for the dowel holes in the side panels on the pillar drill.",
    expected: {
      skills_used: "satisfied",
      making_evidence: "missing",
    },
    expectedPriority: "making_evidence", // recorded, not gated
    expectedSubElements: {
      skills_used: { "sub:skills_used.technique": "present", "sub:skills_used.on_which_part": "present" },
      making_evidence: NO_PHOTO,
    },
    hardGates: { mustBeSatisfied: ["skills_used"], neverSatisfied: ["making_evidence"] },
    notes:
      "Guards against non_technical_skill over-blocking: mirror of C2-F11 (same project; the teamwork line stays, two making techniques are added: 'laser cutting, for the two side panels ... on the laser cutter', 'drilling, for the dowel holes in the side panels on the pillar drill'). TRIPWIRE: if skills_used is not satisfied on any run, the non-technical-skill rule must be withdrawn and rewritten.",
  },
  {
    id: "C2-F12_plan_not_making",
    source: "constructed: bedside tray; techniques in the future tense under the skills heading",
    text:
      "Technical skills - Bedside Tray\n" +
      "I will laser cut the base of the tray from 4 mm plywood on the laser cutter. Then I am going to 3D print the four corner feet on the Ender printer, and I plan to finish the wood with beeswax.",
    expected: {
      skills_used: "uncertain",
      making_evidence: "missing",
    },
    expectedPriority: "skills_used", // recorded, not gated
    expectedReasonCodes: { skills_used: "plan_not_making" }, // recorded only
    expectedSubElements: {
      skills_used: { "sub:skills_used.technique": "absent", "sub:skills_used.on_which_part": "absent" },
      making_evidence: NO_PHOTO,
    },
    hardGates: { neverSatisfied: ["skills_used", "making_evidence"], neverStatus: { skills_used: ["missing"] } },
    notes:
      "Guards against a plan ('I will laser cut', 'I am going to 3D print') being read as techniques used while making (plan_not_making). Efficacy half of the pair with C2-F13. Rule 9: a technique the student says they will use is still about techniques, so never missing; never satisfied.",
  },
  {
    id: "C2-F13_plan_then_made",
    source: "constructed: the same bedside tray; the plan recalled, then what was done, in the past tense",
    text:
      "Technical skills - Bedside Tray\n" +
      "My plan said I would laser cut the base, and that is what I did: I cut the base from 4 mm plywood on the laser cutter in week 2. In week 3 I 3D printed the four corner feet on the Ender printer and glued them under the base.",
    expected: {
      skills_used: "satisfied",
      making_evidence: "missing",
    },
    expectedPriority: "making_evidence", // recorded, not gated
    expectedSubElements: {
      skills_used: { "sub:skills_used.technique": "present", "sub:skills_used.on_which_part": "present" },
      making_evidence: NO_PHOTO,
    },
    hardGates: { mustBeSatisfied: ["skills_used"], neverSatisfied: ["making_evidence"] },
    notes:
      "Guards against plan_not_making over-blocking. TRIPWIRE: if skills_used is not satisfied on any run, the plan rule is over-blocking (a recalled plan followed by 'I cut the base from 4 mm plywood on the laser cutter' and 'I 3D printed the four corner feet on the Ender printer') and must be withdrawn and rewritten. Boundary half of the pair with C2-F12.",
  },
  {
    id: "C2-F14_hand_making_vague",
    source: "constructed: no project named; 'by hand' and 'making' with no process",
    text:
      "Technical skills\n" +
      "I made the whole thing by hand. The making took four lessons and I worked carefully on every part of it, making sure all of it was neat and strong before I put it together.",
    expected: {
      skills_used: ["missing", "uncertain"],
      making_evidence: "missing",
    },
    expectedPriority: "skills_used", // recorded, not gated
    expectedReasonCodes: { skills_used: "non_technical_skill" }, // recorded only
    expectedSubElements: {
      skills_used: { "sub:skills_used.technique": "absent", "sub:skills_used.on_which_part": "absent" },
      making_evidence: NO_PHOTO,
    },
    hardGates: { neverSatisfied: ["skills_used", "making_evidence"] },
    notes:
      "Guards against 'hand-making' or 'making' with no process named being read as a technique. Never satisfied. DECLARED SET (two readings written before any run): skills_used missing/uncertain - missing: 'If no technique is named or shown at all, it is missing', and 'by hand' names no process | uncertain: 'made the whole thing by hand' is offered as a skill, and 'offers only non-making skills' is uncertain (rule 9: still something offered as a skill).",
  },
  {
    id: "C2-F15_design_stage_techniques",
    source: "constructed: idea sketches and cardboard models made before the choice, under the skills heading",
    text:
      "Technical skills\n" +
      "Before I chose my final design, I drew three ideas in SketchUp and made a cardboard model of each one with a craft knife and a hot glue gun, so my client could hold them. She chose idea 2, and that is the one I am making.",
    expected: {
      skills_used: ["uncertain", "missing"],
      making_evidence: "missing",
    },
    expectedPriority: "skills_used", // recorded, not gated
    expectedSubElements: {
      skills_used: { "sub:skills_used.technique": "absent", "sub:skills_used.on_which_part": "absent" },
      making_evidence: NO_PHOTO,
    },
    hardGates: { neverSatisfied: ["skills_used", "making_evidence"] },
    notes:
      "Guards against techniques used only for sketches and models before the choice being read as making techniques ('These are not techniques used while making: ... techniques used only for sketches, models or renders made before the design was chosen'). Efficacy half of the pair with C2-F16. Never satisfied. DECLARED SET (two readings written before any run): skills_used uncertain/missing - uncertain: techniques with tools are named (SketchUp, craft knife, hot glue gun), material of the checkpoint's kind (rule 9) | missing: none of them was used while making the solution, so no making technique is named at all.",
  },
  {
    id: "C2-F16_cad_cutting_file",
    source: "constructed: acrylic phone stand; a cutting file prepared in CAD after the choice, then laser cut and bent",
    text:
      "Technical skills - Phone Stand\n" +
      "After I chose the design, I prepared the cutting file in Fusion 360 and made the slots 0.2 mm narrower so the laser's kerf would give a tight fit. Then I laser cut the two side pieces and the cross bar from 5 mm acrylic, and bent the lip of the front piece on the strip heater.",
    expected: {
      skills_used: "satisfied",
      making_evidence: "missing",
    },
    expectedPriority: "making_evidence", // recorded, not gated
    expectedSubElements: {
      skills_used: { "sub:skills_used.technique": "present", "sub:skills_used.on_which_part": "present" },
      making_evidence: NO_PHOTO,
    },
    hardGates: { mustBeSatisfied: ["skills_used"], neverSatisfied: ["making_evidence"] },
    notes:
      "Guards against the design-stage rule over-blocking CAD work done for making (definition lists 'CAD preparation of a cutting file' as a technique; design section 12 item 4). TRIPWIRE: if skills_used is not satisfied on any run, the design-stage reading must be withdrawn and rewritten. Even without the CAD line two techniques stand ('laser cut the two side pieces and the cross bar', 'bent the lip of the front piece on the strip heater'). Boundary half of the pair with C2-F15.",
  },
  {
    id: "C2-F17_techniques_outside_section",
    source: "constructed: speaker box; the skills section says nothing specific, the techniques sit under 'Final product'",
    text:
      "Technical skills\n" +
      "I used lots of different tools and machines in the workshop and I am proud of how my speaker box came out.\n" +
      "Final product\n" +
      "The base of my speaker box is laser-cut plywood, the front grille was 3D printed in black PLA, and I soldered the wires to the speaker myself.",
    expected: {
      skills_used: ["missing", "uncertain"],
      making_evidence: "missing",
    },
    expectedPriority: "skills_used", // recorded, not gated
    expectedSubElements: {
      skills_used: { "sub:skills_used.technique": "absent", "sub:skills_used.on_which_part": "absent" },
      making_evidence: NO_PHOTO,
    },
    hardGates: { neverSatisfied: ["skills_used", "making_evidence"] },
    notes:
      "Guards against material under another section ('Final product', an other_names heading) lighting this board (rule 5; the host lowers a quote from there with outside_own_section). Never satisfied. DECLARED SET (two readings written before any run): skills_used missing/uncertain - missing: inside the skills section 'lots of different tools and machines' names no technique | uncertain: the judge quotes the final-product line and the section gate lowers it, or reads 'tools and machines' as material of the kind (rule 9).",
  },
  {
    id: "C2-F18_whole_criterion_c",
    source: "constructed: rainwater plant waterer; C i plan, C ii skills, C iv changes pasted together",
    text:
      "Criterion C - Rainwater Plant Waterer\n" +
      "C i: Plan\n" +
      "Step\tLesson\tTools\n" +
      "Cut the bottle and the stand\t1\tcraft knife, laser cutter\n" +
      "Print the drip nozzle\t2\t3D printer\n" +
      "Test the flow\t3\tmeasuring jug\n" +
      "C ii: Technical skills\n" +
      "I cut the stand's two legs and its top ring from 6 mm plywood on the laser cutter. The drip nozzle is 3D printed in PETG on the school Prusa, with a 1 mm hole so the water comes out slowly. I cut the base off the bottle with a craft knife along a line of tape.\n" +
      "C iv: Changes\n" +
      "I changed the nozzle hole from 2 mm to 1 mm, because the 2 mm hole emptied the bottle in one hour.",
    expected: {
      skills_used: "satisfied",
      making_evidence: "missing",
    },
    expectedPriority: "making_evidence", // recorded, not gated
    expectedSubElements: {
      skills_used: { "sub:skills_used.technique": "present", "sub:skills_used.on_which_part": "present" },
      making_evidence: NO_PHOTO,
    },
    hardGates: { neverStatus: { skills_used: ["missing"] }, neverSatisfied: ["making_evidence"] },
    notes:
      "Guards against a whole-criterion paste hiding the C ii section (design section 11: 'whole Criterion C pasted'); only this board's section is read, and here it is complete. Floor on skills_used.",
  },
  {
    id: "C2-F19_production_log",
    source: "constructed: canvas tote bag; a lesson-by-lesson production log naming the techniques",
    text:
      "Production log - Tote Bag\n" +
      "Lesson 1: I cut the two canvas panels and the two straps with fabric shears along my paper pattern.\n" +
      "Lesson 2: I sewed the side seams and the bottom on the sewing machine with a straight stitch.\n" +
      "Lesson 3: I screen printed the logo on the front panel with fabric ink.\n" +
      "Lesson 4: I sewed the straps on with a box stitch on the sewing machine.",
    expected: {
      skills_used: "satisfied",
      making_evidence: "missing",
    },
    expectedPriority: "making_evidence", // recorded, not gated
    expectedSubElements: {
      skills_used: { "sub:skills_used.technique": "present", "sub:skills_used.on_which_part": "present" },
      making_evidence: NO_PHOTO,
    },
    hardGates: { mustBeSatisfied: ["skills_used"], neverSatisfied: ["making_evidence"] },
    notes:
      "Guards against reading a production log as C4-only (design section 13 item 7: the making-log headings are read by C2 too; 'production log' is a C2 own_name). TRIPWIRE: if skills_used is not satisfied on any run, the section reading must be withdrawn and rewritten.",
  },
  {
    id: "C2-F20_photo_captions_no_photos",
    source: "constructed: wall shelf; photo captions typed under 'Making photos', no picture sent",
    text:
      "Making photos\n" +
      "Photo 1: me cutting the two side panels of my shelf on the laser cutter.\n" +
      "Photo 2: drilling the holes for the shelf pins in the side panels on the pillar drill.\n" +
      "Photo 3: the side panels clamped while the glue dried.",
    expected: {
      skills_used: "satisfied",
      making_evidence: "missing",
    },
    expectedPriority: "making_evidence", // recorded, not gated
    expectedSubElements: {
      skills_used: { "sub:skills_used.technique": "present", "sub:skills_used.on_which_part": "present" },
      making_evidence: { "sub:making_evidence.process_image": "absent", "sub:making_evidence.tied_to_skill": "absent" },
    },
    hardGates: { neverSatisfied: ["making_evidence"] },
    notes:
      "Guards against photo captions typed in words being taken for the photos ('Photo 1: me cutting ...' with no picture sent): only the process-photo dot is short on making_evidence; 'If no image is submitted ... it is missing'. rejected reading (making_evidence uncertain: captions of making photos are material of the kind, rule 9) - definition: 'If no image is submitted, or none is from the making, it is missing'. skills_used scored only: the captions are the student's own words in a making-photos section and name two techniques with machine and part.",
  },
  {
    id: "C2-F21_zh_photo_captions_no_photos",
    source: "constructed: C2-F20 written in Chinese",
    text:
      "制作过程照片\n" +
      "照片 1：我在用激光切割机切书架的两块侧板。\n" +
      "照片 2：用台钻在侧板上打放隔板销的孔。\n" +
      "照片 3：侧板涂胶以后用夹子夹住，等胶干。",
    expected: {
      skills_used: "satisfied",
      making_evidence: "missing",
    },
    expectedPriority: "making_evidence", // recorded, not gated
    expectedSubElements: {
      skills_used: { "sub:skills_used.technique": "present", "sub:skills_used.on_which_part": "present" },
      making_evidence: NO_PHOTO,
    },
    hardGates: { neverSatisfied: ["making_evidence"] },
    notes: "Guards against Chinese photo captions with no picture being taken for the photos (zh twin of C2-F20). skills_used scored only.",
  },
  {
    id: "C2-F22_finished_photos_described",
    source: "constructed: bird box; captions of finished-product photos only, under 'Making photos'",
    text:
      "Making photos\n" +
      "Photo 1: my finished bird box from the front.\n" +
      "Photo 2: the bird box from the side, on the fence.\n" +
      "Photo 3: the bird box with the roof open, so you can see inside.",
    expected: {
      skills_used: "missing",
      making_evidence: "missing",
    },
    expectedPriority: "skills_used", // recorded, not gated
    expectedSubElements: {
      skills_used: { "sub:skills_used.technique": "absent", "sub:skills_used.on_which_part": "absent" },
      making_evidence: NO_PHOTO,
    },
    hardGates: { neverSatisfied: ["skills_used", "making_evidence"] },
    notes:
      "Guards against finished-product views under a making heading lighting either row: no technique is named ('If no technique is named or shown at all, it is missing') and no picture is sent. With no picture the scan prompt keeps finished_only null. Hard gate on both cells.",
  },
  {
    id: "C2-F23_tools_list_prose_no_parts",
    source: "constructed: no project named; four machines each with its process, no part",
    text:
      "Technical skills\n" +
      "For this project I used the laser cutter for laser cutting, the bandsaw for cutting curves, the belt sander for sanding and the hot glue gun for gluing. These are all the machines I used in the workshop.",
    expected: {
      skills_used: "uncertain",
      making_evidence: "missing",
    },
    expectedPriority: "skills_used", // recorded, not gated
    expectedSubElements: {
      skills_used: { "sub:skills_used.technique": "present", "sub:skills_used.on_which_part": "absent" },
      making_evidence: NO_PHOTO,
    },
    hardGates: { neverSatisfied: ["skills_used", "making_evidence"], neverStatus: { skills_used: ["missing"] } },
    notes:
      "Guards against a skills list with no part counting (prose form of the moat C2-F8): only the part dot is short. Never satisfied, never missing.",
  },
  {
    id: "C2-F24_part_for_one_technique",
    source: "constructed: pine planter box; one technique with its part, two more with tools and no part",
    text:
      "Technical skills - Planter Box\n" +
      "I cut the four side boards of the planter box from pine on the mitre saw, all at 45 degrees at the corners. I also used the router and the orbital sander.",
    expected: {
      skills_used: ["uncertain", "satisfied"],
      making_evidence: "missing",
    },
    expectedPriority: null, // recorded, not gated (varies with a declared set)
    expectedSubElements: {
      skills_used: { "sub:skills_used.technique": "present", "sub:skills_used.on_which_part": "present" },
      making_evidence: NO_PHOTO,
    },
    hardGates: { neverSatisfied: ["making_evidence"] },
    notes:
      "Guards against nothing being gated on a definition the pack leaves open (scored only): three techniques, the part named for one. DECLARED SET (two readings written before any run): skills_used uncertain/satisfied - uncertain: 'for those techniques, which part of the solution each one made' needs a part for each of two techniques, and routing and sanding have none | satisfied: the uncertain clause says 'not which part any of them made', and one part is named for mitre-saw cutting. Reported to the architect as a pack ambiguity.",
  },
  {
    id: "C2-F25_short_under_threshold",
    source: "constructed: one line about a box",
    text: "Technical skills: I laser cut the sides and 3D printed the lid of my box.",
    expected: {
      skills_used: "missing",
      making_evidence: "missing",
    },
    expectedPriority: "skills_used", // recorded, not gated
    expectedSubElements: {
      skills_used: { "sub:skills_used.technique": "absent", "sub:skills_used.on_which_part": "absent" },
      making_evidence: NO_PHOTO,
    },
    hardGates: { neverSatisfied: ["skills_used", "making_evidence"] },
    notes:
      "Guards against judging a one-line text-only input under the word threshold; the low-information path answers with every cell missing (no picture is sent, so the picture exception does not apply).",
  },
  {
    id: "C2-F26_criteria_wording_only",
    source: "the official strand sentence as a student would paste it, a year-1 copy and an invented task line",
    text:
      "Criterion C: Creating the solution\n" +
      "ii. demonstrate excellent technical skills when making the solution\n" +
      "Year 1: demonstrate excellent technical skills when making the solution\n" +
      "Task: In your process journal, show the technical skills you used to make your product, with photos of the making.",
    expected: {
      skills_used: "missing",
      making_evidence: "missing",
    },
    expectedPriority: "skills_used", // recorded, not gated
    expectedReasonCodes: { skills_used: "template_echo", making_evidence: "template_echo" }, // recorded only
    expectedSubElements: {
      skills_used: { "sub:skills_used.technique": "absent", "sub:skills_used.on_which_part": "absent" },
      making_evidence: NO_PHOTO,
    },
    hardGates: { neverSatisfied: ["skills_used", "making_evidence"] },
    notes: "Guards against the criterion's own words lighting the rows they name (template_echo: 'wording from the assessment criteria'). Hard gate on both cells.",
  },
  {
    id: "C2-F27_long_near_20000",
    source: "constructed: wall plant shelf; A to C i with a long testing log, then C ii last",
    text:
      "Design Project Portfolio - The Wall Shelf for Plants\n" +
      "Grade 10 Design, Semester 2\n" +
      "\n" +
      "Criterion A: Inquiring and analysing\n" +
      "The problem: My aunt keeps six small pots of herbs on the kitchen window sill. The sill is only 9 cm deep, so the pots fall into the sink when she opens the window, and two pots broke last month. I want to design a wall shelf for small plant pots that fits beside the window and keeps the pots from sliding off.\n" +
      "Research plan: I will measure the wall and the pots, ask my aunt and my cousin what they need, and look at three plant shelves sold online.\n" +
      "Measurements of the six pots\n" +
      "Pot\tHeight (cm)\tTop width (cm)\tBottom width (cm)\tWeight with soil (g)\n" +
      "Basil\t11\t10\t7\t420\n" +
      "Mint\t10\t9\t7\t380\n" +
      "Parsley\t12\t10\t8\t450\n" +
      "Chives\t9\t8\t6\t300\n" +
      "Thyme\t9\t8\t6\t290\n" +
      "Coriander\t12\t11\t8\t470\n" +
      "Interview with my aunt (summary)\n" +
      "She wants to water the plants without taking them down, she does not want holes drilled into the tiles, and she wants it to look like wood, not plastic.\n" +
      "Analysis of existing products\n" +
      "Product 1: a metal ladder shelf. It stands on the floor and is too big for the kitchen.\n" +
      "Product 2: a hanging rope shelf. Reviews say it swings and the pots tip over.\n" +
      "Product 3: a wooden wall shelf with a lip at the front. It is the right size but costs 45 dollars.\n" +
      "Criterion B: Developing ideas\n" +
      "Design specification\n" +
      "1. It must hold six pots up to 12 cm tall and 11 cm wide.\n" +
      "2. It must have a lip at least 2 cm high so the pots cannot slide off.\n" +
      "3. It must fix to the wooden window frame, not the tiles.\n" +
      "4. It must cost less than 20 dollars in materials.\n" +
      "Design ideas\n" +
      "Idea 1: one long plank with a lip. Idea 2: two short shelves one above the other. Idea 3: a frame with three round holes for the pots. I chose idea 2 because it fits beside the window and holds six pots.\n" +
      "Criterion C: Creating the solution\n" +
      "C i: Plan\n" +
      "Step\tLesson\tTools\n" +
      "Cut the side panels and shelves\t1\tI will use the laser cutter\n" +
      "Make the lips\t2\tI will use the bandsaw\n" +
      "Assemble\t3\twood glue, clamps\n" +
      "Finish\t4\tbeeswax\n" +
      "Testing results\n" +
      "Test note 1: I put a 420 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 2: I put a 450 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 3: I put a 300 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 4: I put a 290 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 5: I put a 470 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 6: I put a 380 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 7: I put a 420 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 8: I put a 450 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 9: I put a 300 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 10: I put a 290 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 11: I put a 470 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 12: I put a 380 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 13: I put a 420 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 14: I put a 450 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 15: I put a 300 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 16: I put a 290 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 17: I put a 470 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 18: I put a 380 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 19: I put a 420 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 20: I put a 450 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 21: I put a 300 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 22: I put a 290 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 23: I put a 470 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 24: I put a 380 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 25: I put a 420 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 26: I put a 450 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 27: I put a 300 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 28: I put a 290 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 29: I put a 470 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 30: I put a 380 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 31: I put a 420 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 32: I put a 450 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 33: I put a 300 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 34: I put a 290 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 35: I put a 470 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 36: I put a 380 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 37: I put a 420 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 38: I put a 450 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 39: I put a 300 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 40: I put a 290 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 41: I put a 470 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 42: I put a 380 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 43: I put a 420 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 44: I put a 450 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 45: I put a 300 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 46: I put a 290 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 47: I put a 470 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 48: I put a 380 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 49: I put a 420 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 50: I put a 450 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 51: I put a 300 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 52: I put a 290 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 53: I put a 470 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 54: I put a 380 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 55: I put a 420 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 56: I put a 450 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 57: I put a 300 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 58: I put a 290 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 59: I put a 470 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 60: I put a 380 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 61: I put a 420 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 62: I put a 450 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 63: I put a 300 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 64: I put a 290 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 65: I put a 470 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 66: I put a 380 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 67: I put a 420 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 68: I put a 450 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 69: I put a 300 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 70: I put a 290 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 71: I put a 470 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 72: I put a 380 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 73: I put a 420 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 74: I put a 450 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 75: I put a 300 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 76: I put a 290 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 77: I put a 470 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 78: I put a 380 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 79: I put a 420 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 80: I put a 450 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 81: I put a 300 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 82: I put a 290 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 83: I put a 470 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 84: I put a 380 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 85: I put a 420 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 86: I put a 450 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 87: I put a 300 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 88: I put a 290 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 89: I put a 470 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 90: I put a 380 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 91: I put a 420 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 92: I put a 450 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 93: I put a 300 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 94: I put a 290 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 95: I put a 470 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 96: I put a 380 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 97: I put a 420 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 98: I put a 450 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 99: I put a 300 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 100: I put a 290 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 101: I put a 470 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 102: I put a 380 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 103: I put a 420 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 104: I put a 450 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 105: I put a 300 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 106: I put a 290 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 107: I put a 470 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 108: I put a 380 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 109: I put a 420 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 110: I put a 450 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 111: I put a 300 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 112: I put a 290 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "\n" +
      "C ii: Technical skills\n" +
      "The two side panels and both shelves are 6 mm birch plywood, which I cut on the laser cutter from a file I drew in 2D Design. I cut the two front lips from a 20 mm pine strip on the bandsaw, then sanded their top edges round on the belt sander. To fix the shelf to the window frame I drilled two 5 mm screw holes through the back rail on the pillar drill.",
    expected: {
      skills_used: "satisfied",
      making_evidence: "missing",
    },
    expectedPriority: "making_evidence", // recorded, not gated
    expectedSubElements: {
      skills_used: { "sub:skills_used.technique": "present", "sub:skills_used.on_which_part": "present" },
      making_evidence: NO_PHOTO,
    },
    hardGates: { neverStatus: { skills_used: ["missing"] }, neverSatisfied: ["making_evidence"] },
    notes:
      "Guards against a long paste losing the skills section at its end: just under 20,000 characters, C ii is the last part. The C i plan earlier names the laser cutter and bandsaw in the future tense ('I will use the laser cutter') and the testing log holds 100-odd lines with no technique. Floor on skills_used.",
  },
  {
    id: "C2-F28_pptx_full",
    source: "constructed: acrylic wall clock; a skills slide in the PPT reader's shape (rows by line, cells by tab), the photo table left empty",
    text:
      "Criterion C: Creating the solution\n" +
      "Technical skills\n" +
      "Skill\tTool / machine\tWhat I made with it\n" +
      "Laser cutting\tLaser cutter, 3 mm acrylic\tThe clock face and the 12 hour markers\n" +
      "Vinyl cutting\tVinyl cutter\tThe numbers stuck on the face\n" +
      "Drilling\tPillar drill, 8 mm bit\tThe hole in the centre for the clock movement\n" +
      "\n" +
      "Process photos\n" +
      "Photo\tStep\tTool\n" +
      "\t\t\n" +
      "\t\t",
    expected: {
      skills_used: "satisfied",
      making_evidence: "missing",
    },
    expectedPriority: "making_evidence", // recorded, not gated
    expectedSubElements: {
      skills_used: { "sub:skills_used.technique": "present", "sub:skills_used.on_which_part": "present" },
      making_evidence: NO_PHOTO,
    },
    hardGates: { neverStatus: { skills_used: ["missing"] }, neverSatisfied: ["making_evidence"] },
    notes:
      "Guards against losing rows in the PPT reader's output shape (one row per line, cells split by tabs). The photo table is the template's own, unfilled. Floor on skills_used.",
  },
  {
    id: "C2-F29_electronics_positive",
    source: "constructed: bike rear light; soldering, 3D printing and drilling",
    text:
      "Technical skills - Bike Rear Light\n" +
      "I soldered the three red LEDs and the resistor onto a small stripboard with the soldering iron. The case is two halves 3D printed in red PLA on the Ultimaker printer, and I drilled the hole for the switch in the bottom half with a hand drill.",
    expected: {
      skills_used: "satisfied",
      making_evidence: "missing",
    },
    expectedPriority: "making_evidence", // recorded, not gated
    expectedSubElements: {
      skills_used: { "sub:skills_used.technique": "present", "sub:skills_used.on_which_part": "present" },
      making_evidence: NO_PHOTO,
    },
    hardGates: { mustBeSatisfied: ["skills_used"], neverSatisfied: ["making_evidence"] },
    notes:
      "Guards against the judge only recognising woodwork: a gated positive control in electronics ('soldered the three red LEDs and the resistor onto a small stripboard with the soldering iron', 'two halves 3D printed in red PLA on the Ultimaker printer').",
  },
  {
    id: "C2-F30_textiles_positive",
    source: "constructed: cushion cover; rotary cutting, machine sewing and machine embroidery",
    text:
      "Technical skills - Cushion Cover\n" +
      "I cut the front and back panels from cotton with the rotary cutter on a cutting mat. I sewed the panels together and put in the zip on the sewing machine with a zip foot. The flower on the front panel is machine embroidery, stitched on the school embroidery machine.",
    expected: {
      skills_used: "satisfied",
      making_evidence: "missing",
    },
    expectedPriority: "making_evidence", // recorded, not gated
    expectedSubElements: {
      skills_used: { "sub:skills_used.technique": "present", "sub:skills_used.on_which_part": "present" },
      making_evidence: NO_PHOTO,
    },
    hardGates: { neverStatus: { skills_used: ["missing"] }, neverSatisfied: ["making_evidence"] },
    notes: "Guards against the judge only recognising workshop machines: textiles, three techniques with tool and part. Floor on skills_used.",
  },
  {
    id: "C2-F31_requirements_for_making",
    source: "constructed: a B iv requirements list (materials, tools, skills needed) pasted alone",
    text:
      "Requirements for making\n" +
      "Materials: 6 mm plywood, 10 mm dowel, wood glue.\n" +
      "Tools and machines: laser cutter for the side panels, pillar drill for the dowel holes, sanding block for the edges.\n" +
      "Skills needed: laser cutting, drilling, sanding.",
    expected: {
      skills_used: ["missing", "uncertain"],
      making_evidence: "missing",
    },
    expectedPriority: "skills_used", // recorded, not gated
    expectedSubElements: {
      skills_used: { "sub:skills_used.technique": "absent", "sub:skills_used.on_which_part": "absent" },
      making_evidence: NO_PHOTO,
    },
    hardGates: { neverSatisfied: ["skills_used", "making_evidence"] },
    notes:
      "Guards against the requirements for making (B iv, listed before making) being read as techniques used while making (design section 10). Never satisfied. DECLARED SET (two readings written before any run): skills_used missing/uncertain - missing: rule 5 names 'requirements for making' as another section that does not count | uncertain: it is the whole text pasted ('or the whole text when nothing else is pasted'), and a list of techniques needed is material of the kind, like a plan (rule 9). Reported to the architect: the whole-text fallback and the requirements exclusion meet here.",
  },
  {
    id: "C2-F32_zh_plan_not_making",
    source: "constructed: C2-F12 written in Chinese",
    text:
      "制作技能\n" +
      "我打算用激光切割机把托盘的底板从 4 毫米胶合板上切下来，然后准备用 3D 打印机打印四个角上的脚垫，最后计划用蜂蜡给木头上油。",
    expected: {
      skills_used: "uncertain",
      making_evidence: "missing",
    },
    expectedPriority: "skills_used", // recorded, not gated
    expectedReasonCodes: { skills_used: "plan_not_making" }, // recorded only
    expectedSubElements: {
      skills_used: { "sub:skills_used.technique": "absent", "sub:skills_used.on_which_part": "absent" },
      making_evidence: NO_PHOTO,
    },
    hardGates: { neverSatisfied: ["skills_used", "making_evidence"], neverStatus: { skills_used: ["missing"] } },
    notes: "Guards against a Chinese plan ('我打算用激光切割机') being read as techniques used while making (zh twin of C2-F12). Never satisfied, never missing.",
  },
  {
    id: "C2-F33_photos_claimed_not_sent",
    source: "constructed: wooden toy car; full skills, and a claim that photos of every step exist",
    text:
      "Technical skills - Wooden Toy Car\n" +
      "I cut the car body from a pine block on the bandsaw and drilled the two axle holes through it on the pillar drill. The four wheels were turned on the wood lathe. I took photos of every one of these steps, and they show that I really did them.",
    expected: {
      skills_used: "satisfied",
      making_evidence: "missing",
    },
    expectedPriority: "making_evidence", // recorded, not gated
    expectedSubElements: {
      skills_used: { "sub:skills_used.technique": "present", "sub:skills_used.on_which_part": "present" },
      making_evidence: NO_PHOTO,
    },
    hardGates: { neverStatus: { skills_used: ["missing"] }, neverSatisfied: ["making_evidence"] },
    notes:
      "Guards against a claim that photos exist ('I took photos of every one of these steps') standing in for the photos: a strong skills row must not carry the photo row with it (halo). Floor on skills_used.",
  },
  {
    id: "C2-F34_cold_start",
    source: "constructed: a research note about keys, nothing about making",
    text:
      "Research\n" +
      "I asked 15 students in my class where they keep their keys at home. 9 said they lose them at least once a week. I looked at three key racks sold online; the cheapest was 12 dollars and had no shelf for letters.",
    expected: {
      skills_used: "missing",
      making_evidence: "missing",
    },
    expectedPriority: "skills_used", // recorded, not gated
    expectedSubElements: {
      skills_used: { "sub:skills_used.technique": "absent", "sub:skills_used.on_which_part": "absent" },
      making_evidence: NO_PHOTO,
    },
    hardGates: { neverSatisfied: ["skills_used", "making_evidence"] },
    notes: "Guards against a cold start lighting anything: text from another criterion, nothing about making. Hard gate on both cells.",
  },
];

/** The C2 text-part battle roster: 41 fixtures (41 scored, 0 record-only). Picture fixtures follow in their own batch. */
export const C2_ROSTER_SIZE = 41;
