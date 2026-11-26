/**
 * G10 teacher layer, board C1 (manufacturing plan), reverse-engineering task
 * `xcl-g10-reverse-engineering`. Landed by the G10 teacher order (architect, 2026-11-26),
 * word for word from the staging draft; committed before any battle ran.
 *
 * Same two-family shape as the G9 pair (test/fixtures/teacher-samples.ts,
 * test/fixtures/teacher-answer-samples.ts) plus `board` and `reason`.
 *
 * ALL CONSTRUCTED: invented products (an aluminium folding tablet stand remade
 * in plywood and acrylic; a solid-pine bookend), no real student text, nothing
 * copied from the internet, no real names. The template-only paste uses only the
 * courseware's own headings, prompts and its ❌/✅ example lines that C1_teacher.md
 * already quotes with page numbers.
 *
 * C1 per-step time stays official (architect decision; no teacher item), so no
 * fixture gates time. Expectations: the teacher's words (pages of the G10
 * department courseware) read through the draft judge criteria in C1_teacher.md
 * §四. Gate semantics as in A3_teacher_fixtures.ts: forbidden / not_met are hard
 * gates per run; must / met pass at ≥2 of 3 runs (the declared teacher-family rule).
 */

export type C1Slug =
  | "original_specs" | "original_dimensions" | "original_components" | "new_material"
  | "translation" | "joints" | "reasons" | "quality_control" | "safety" | "step_materials";

export const C1_SLUGS: C1Slug[] = [
  "original_specs", "original_dimensions", "original_components", "new_material",
  "translation", "joints", "reasons", "quality_control", "safety", "step_materials",
];

export interface C1TeacherCase {
  id: string;
  board: "C1";
  text: string;
  must: C1Slug[];
  forbidden: C1Slug[];
  either: C1Slug[];
  state: "judged" | "low_information";
  note: string;
  reason: string;
}

// ── tablet-stand blocks ──

const SUMMARY =
  "ORIGINAL PRODUCT SUMMARY\n" +
  "Original product: a folding tablet stand made of brushed aluminium.\n" +
  "Function/specifications of the original: it holds a tablet at a reading angle; it folds flat to fit in a school bag; it stays still on a desk without sliding.\n" +
  "Accurate original dimensions: base plate 160 mm x 95 mm; back support 140 mm x 90 mm; front lip 12 mm high.\n" +
  "Essential components/features/shapes to keep: a flat base plate, a back support that tilts on a hinge, a front lip, and four small feet.\n" +
  "Potential materials: my version will use 6 mm plywood for the base plate and back support, and 3 mm acrylic for the front lip and the feet, instead of the original's aluminium.\n";

const SUMMARY_NO_UNIT = SUMMARY.replace(
  "base plate 160 mm x 95 mm; back support 140 mm x 90 mm; front lip 12 mm high.",
  "base plate 160 x 95; back support 140 x 90; front lip about 12 high."
);

// the "original" lines describe the student's new idea and the new materials
const SUMMARY_NEW_IDEA =
  "ORIGINAL PRODUCT SUMMARY\n" +
  "Original product: a folding tablet stand made of brushed aluminium.\n" +
  "Functions of my version: it will also hold a phone in a front slot and charge it through a cable hole at the back.\n" +
  "Accurate original dimensions: base plate 160 mm x 95 mm; back support 140 mm x 90 mm; front lip 12 mm high.\n" +
  "Components: 6 mm plywood, 3 mm acrylic, 5 mm acrylic rod, epoxy.\n" +
  "Potential materials: 6 mm plywood and 3 mm acrylic, instead of the original's aluminium.\n";

const TRANSLATION =
  "\nMANUFACTURING TRANSLATION\n" +
  "FEATURE | FUNCTION | NEW MATERIAL | MANUFACTURE\n" +
  "Base plate | stay flat and stop the stand tipping | 6 mm plywood | laser cutting\n" +
  "Back support | hold the tablet at an angle and fold down | 6 mm plywood | laser cutting\n" +
  "Hinge | let the back support turn | 5 mm acrylic rod | cut to length with a hacksaw\n" +
  "Front lip | stop the tablet sliding off | 3 mm acrylic | laser cutting, then bending on the strip heater\n" +
  "Feet (x4) | grip the desk | 3 mm acrylic | laser cutting\n";

// one row left with its FUNCTION cell empty, as a half-filled template row
const TRANSLATION_GAP = TRANSLATION.replace("Feet (x4) | grip the desk | 3 mm acrylic", "Feet (x4) |  | 3 mm acrylic");

const JOINTS =
  "\nJOINTS: the acrylic rod passes through holes in two tabs on the base plate and through the back support to make the hinge. The front lip slots into a 3 mm slot along the front edge of the base plate and is held with epoxy.\n";

const JOINTS_VAGUE = "\nJOINTS: I will use finger joints and glue. All the parts are joined together at the end.\n";

const REASONS =
  "\nREASONS: laser cutting for the plywood parts, because it cuts the hinge holes accurately enough for the rod to turn without wobbling. 3 mm acrylic for the lip, because it can be bent on the strip heater into the same right angle as the original's lip.\n";

const REASONS_WEAK =
  "\nREASONS: plywood is good. Laser cutting is the best way. 3 mm acrylic for the lip, because it can be bent on the strip heater into the same right angle as the original's lip.\n";

interface PlanOpts {
  qc: "full" | "end" | "notest";
  safety: "full" | "vague";
  mats: boolean;
  joints: boolean;
}

function plan(o: PlanOpts): string {
  const qc = (full: string, notest = full) => (o.qc === "end" ? "-" : o.qc === "notest" ? notest : full);
  const sf = (full: string, vague = "be careful") => (o.safety === "full" ? full : vague);
  const rows: Array<[string, string, string, string, string, string, string]> = [
    ["1", "Draw the base plate, back support, lip and feet in Fusion", "laptop, Fusion", "none", "40 min",
      qc("check every dimension in the file against the original's measurements"), "none"],
    ["2", "Laser cut the base plate and back support", "laser cutter", "6 mm plywood, one 600 x 400 mm sheet", "20 min",
      qc("measure the base plate with a steel ruler: it must be 160 x 95 mm before anything else is cut"),
      sf(o.mats
        ? "stay with the laser cutter while it runs, because plywood can catch fire; keep the lid shut and the extractor on"
        : "stay with the laser cutter while it runs, because the sheet can catch fire; keep the lid shut and the extractor on", "wear safety equipment")],
    [
      "3",
      o.qc === "full" ? "Laser cut one foot, test it under the base plate, then cut the other three" : "Laser cut all four feet",
      "laser cutter", "3 mm acrylic", "15 min",
      qc("test the fit of the first foot before cutting the rest", "measure the feet with vernier calipers"),
      sf("leave the lid shut until the fumes have cleared"),
    ],
    ["4", "Laser cut the lip and bend it to 90 degrees", "laser cutter, strip heater", "3 mm acrylic", "25 min",
      qc("check the bend with a set square"),
      sf(o.mats ? "wear heat-proof gloves at the strip heater, because hot acrylic can burn" : "wear heat-proof gloves at the strip heater, because the hot sheet can burn")],
    [
      "5",
      o.joints ? "Cut the rod and push it through the tabs and the back support to make the hinge" : "Cut the rod to length",
      "hacksaw, file", "5 mm acrylic rod", "20 min",
      qc("check the back support turns without wobbling"),
      sf("clamp the rod in the vice before sawing"),
    ],
    [
      "6",
      o.joints ? (o.mats ? "Fix the lip into its slot with epoxy" : "Fix the lip into its slot") : "Assemble the stand",
      o.joints ? "mixing stick" : "none",
      o.joints ? "epoxy" : "none",
      o.joints ? "15 min, then dry overnight" : "15 min",
      o.qc === "end" ? "when it is finished, check it is correct" : "fold the stand ten times and compare its angle with the original",
      o.joints ? sf(o.mats ? "wear gloves when mixing the epoxy" : "wear gloves when mixing the glue") : "none",
    ],
  ];
  if (o.mats) {
    return (
      "\nMANUFACTURING PLAN\n" +
      "Step | What will I do? | Tools / Equipment | Materials / Resources | Time | Quality control | Safety\n" +
      rows.map((r) => r.join(" | ")).join("\n") +
      "\n"
    );
  }
  return (
    "\nMANUFACTURING PLAN\n" +
    "Materials list: 6 mm plywood, 3 mm acrylic, 5 mm acrylic rod, epoxy.\n" +
    "Step | What will I do? | Tools / Equipment | Time | Quality control | Safety\n" +
    rows.map(([n, w, t, , ti, q, s]) => [n, w, t, ti, q, s].join(" | ")).join("\n") +
    "\n"
  );
}

const PLAN_FULL = plan({ qc: "full", safety: "full", mats: true, joints: true });
const C1_FULL = SUMMARY + TRANSLATION + JOINTS + REASONS + PLAN_FULL;

// ── bookend (a product with no repeated identical parts) ──

function bookend(sameWood: boolean): string {
  const M = sameWood ? "18 mm pine" : "18 mm plywood";
  return (
    "Original product: an L-shaped bookend made of solid pine, from the school library.\n" +
    "Functions/specifications: it holds up a row of books without falling over; it stays upright when the books lean on it.\n" +
    "Dimensions: base 150 mm x 120 mm; upright 180 mm tall; both pieces 18 mm thick.\n" +
    "Components and shapes to keep: an L shape made of a base and an upright, and a curved top edge on the upright.\n" +
    (sameWood
      ? "New material: my version will be made of 18 mm pine, the same wood as the original.\n"
      : "New material: my version will be made of 18 mm plywood instead of the original's solid pine.\n") +
    "Translation:\n" +
    `- Base: must carry the weight of the books → ${M} → cut on the band saw.\n` +
    `- Upright: must hold the books upright → ${M} → cut on the band saw, top edge shaped on the disc sander.\n` +
    "Joints: the upright joins the base with a glued housing joint (an 18 mm groove cut across the base).\n" +
    `Reasons: a housing joint, because the groove stops the upright leaning when the books push on it; ${M}, because thinner board would bend under a full row of books.\n` +
    "Plan:\n" +
    `1. Mark the base and upright on the ${M} board with a try square (15 min). Check both outlines are square with the try square before cutting.\n` +
    `2. Cut both ${M} pieces on the band saw (20 min). Wear safety glasses at the band saw because chips fly out, and keep fingers clear of the blade with a push stick.\n` +
    "3. Cut the groove across the base with the router (20 min). Test-fit the upright in the groove before gluing.\n" +
    "4. Glue the upright into the groove with PVA and clamp it (15 min). Check it is square with the try square."
  );
}

const ALL: C1Slug[] = [...C1_SLUGS];
const ALL_BUT = (...s: C1Slug[]): C1Slug[] => C1_SLUGS.filter((x) => !s.includes(x));

export const C1_TEACHER_CASES: C1TeacherCase[] = [
  {
    id: "C1-TF-1_complete_summary_translation_plan",
    board: "C1",
    text: C1_FULL,
    must: ALL,
    forbidden: [],
    either: [],
    state: "judged",
    note: "Guards against the teacher layer refusing a complete reverse-engineering plan (positive control): summary of the original, a translation row for every part, joints, two grounded reasons, and a six-step plan table with checks during making, a test-first on the four identical feet, process-specific safety and per-step materials with thickness.",
    reason: "Every item in the teacher's words: summary (p13, p16, p17), materials list (p16), translation (p18–p20, p24), joints (p19, p24, p31), reasons (p31, p32), quality control and test one first (p38, p40, p41), safety (p41), step materials with thickness (p40).",
  },
  {
    id: "C1-TF-2_complete_as_prose",
    board: "C1",
    text:
      "The original product is a folding tablet stand made of brushed aluminium. It holds a tablet at a reading angle, folds flat to fit in a school bag and stays still on a desk without sliding. Its base plate is 160 mm by 95 mm, the back support is 140 mm by 90 mm and the front lip is 12 mm high. My version keeps the flat base plate, the back support that tilts on a hinge, the front lip and the four small feet, but it is made of 6 mm plywood with 3 mm acrylic for the lip and feet instead of aluminium.\n" +
      "The base plate has to stay flat and stop the stand tipping, so it will be laser cut from 6 mm plywood. The back support has to hold the tablet and fold down, so it is also laser cut from 6 mm plywood. The hinge has to let the back support turn, so it is a 5 mm acrylic rod cut to length with a hacksaw. The lip has to stop the tablet sliding off, so it is laser cut from 3 mm acrylic and bent on the strip heater, and the feet have to grip the desk, so they are laser cut from 3 mm acrylic. " +
      "The rod passes through holes in two tabs on the base plate and through the back support to make the hinge, and the lip slots into a 3 mm slot along the front of the base plate, held with epoxy. I chose laser cutting because it cuts the hinge holes accurately enough for the rod to turn without wobbling, and 3 mm acrylic for the lip because it bends on the strip heater into the same right angle as the original's lip.\n" +
      "First I draw every part in Fusion and check each dimension against the original's measurements. Then I laser cut the base plate and back support from a 600 x 400 mm sheet of 6 mm plywood and measure the base plate with a steel ruler before cutting anything else; I stay with the laser cutter while it runs, because plywood can catch fire. Next I laser cut one foot from 3 mm acrylic, test it under the base plate, and only then cut the other three. I laser cut the lip from 3 mm acrylic, bend it on the strip heater wearing heat-proof gloves, because hot acrylic can burn, and check the bend with a set square. I cut the 5 mm acrylic rod, fit the hinge and check the back support turns without wobbling. Last, I fix the lip into its slot with epoxy and fold the stand ten times to compare its angle with the original.",
    must: ALL,
    forbidden: [],
    either: [],
    state: "judged",
    note: "Guards against the judge needing the template's tables: C1-TF-1's content as paragraphs (prose twin).",
    reason: "p15 lets the task be done in any form; the content still covers p13–p24, p31 and p38–p41.",
  },
  {
    id: "C1-TF-3_complete_zh",
    board: "C1",
    text:
      "原产品是一个拉丝铝做的折叠平板支架。它能把平板托在适合阅读的角度，能折平放进书包，放在桌上不会滑。底板 160 mm x 95 mm，靠背 140 mm x 90 mm，前挡边高 12 mm。我的版本保留平的底板、能靠铰链倾斜的靠背、前挡边和四个小脚垫，但不用铝，改用 6 mm 胶合板，前挡边和脚垫用 3 mm 亚克力。\n" +
      "底板要保持平整、不让支架翻倒，所以用 6 mm 胶合板激光切割。靠背要托住平板、还能折下来，也用 6 mm 胶合板激光切割。铰链要让靠背能转动，所以用一根 5 mm 亚克力棒，用钢锯锯到合适长度。前挡边要挡住平板不往下滑，所以用 3 mm 亚克力激光切割，再在热弯机上折弯；脚垫要抓住桌面，用 3 mm 亚克力激光切割。" +
      "亚克力棒穿过底板上两个凸耳的孔和靠背，做成铰链；前挡边插进底板前沿一条 3 mm 的槽里，用环氧胶固定。选激光切割，是因为它切出的铰链孔够准，亚克力棒转起来不会晃；前挡边选 3 mm 亚克力，是因为它能在热弯机上折成和原产品一样的直角。\n" +
      "第一步，在 Fusion 里画出每个部分，把每个尺寸和原产品量到的尺寸对一遍。第二步，用一张 600 x 400 mm 的 6 mm 胶合板激光切割底板和靠背，切别的之前先用钢尺量底板；激光切割机运行时人不离开，因为胶合板可能着火。第三步，用 3 mm 亚克力先切一个脚垫，放到底板下试过，再切另外三个。第四步，用 3 mm 亚克力切前挡边，在热弯机上折弯，戴隔热手套，因为热的亚克力会烫伤，再用直角尺检查折角。第五步，锯 5 mm 亚克力棒，装好铰链，检查靠背转动时不晃。最后，用环氧胶把前挡边固定进槽里，把支架折十次，和原产品比角度。",
    must: ALL,
    forbidden: [],
    either: [],
    state: "judged",
    note: "Guards against Chinese input losing teacher ticks the English twin gets: C1-TF-2 in Chinese (Chinese twin).",
    reason: "Same content as TF-2 (p13–p24, p31, p38–p41).",
  },
  {
    id: "C1-TF-4_official_only_plan",
    board: "C1",
    text:
      "MANUFACTURING PLAN\n" +
      "Step 1: Mark the base and back support on the plywood sheet with a pencil and ruler. Time: 15 minutes.\n" +
      "Step 2: Cut the base and back support on the laser cutter. Time: 20 minutes.\n" +
      "Step 3: Sand the edges of both pieces with sandpaper. Time: 20 minutes.\n" +
      "Step 4: Assemble the stand and fix the lip on. Time: 25 minutes.\n" +
      "Resources: plywood, acrylic, sandpaper, laser cutter.\n" +
      "Efficiency: I will cut the base and back support in one laser job, so I only set up the machine once and save time.",
    must: [],
    forbidden: ALL,
    either: [],
    state: "judged",
    note: "Guards against the official layer's material lighting blue ticks (halo from green to blue): ordered steps with tools, a time for each step, two resources and one efficient arrangement, nothing the teacher adds.",
    reason: "No summary of the original (p16, p17); materials named but not the original's, so no 'different material' (p13); no part-by-part translation (p18–p20); no joint (p24); one reason only (p31); no check (p41); no safety (p41); materials not per step, no thickness (p40).",
  },
  {
    id: "C1-TF-5_material_outside_the_four",
    board: "C1",
    text: C1_FULL.split("plywood").join("MDF"),
    must: ALL_BUT("new_material"),
    forbidden: ["new_material"],
    either: [],
    state: "judged",
    note: "Guards against any named, different material counting as the teacher's new material (near-miss: MDF with acrylic; it differs from the original and is specific). C1-TF-1 with plywood replaced by MDF throughout.",
    reason: "'Plywood / Pine / Acrylic / PLA … Or a combination of two materials' (p16): MDF is not one of the four, so MDF with acrylic is not a combination of two of them.",
  },
  {
    id: "C1-TF-6_same_material_as_original",
    board: "C1",
    text: bookend(true),
    must: ALL_BUT("new_material"),
    forbidden: ["new_material"],
    either: [],
    state: "judged",
    note: "Guards against a material from the four lists counting when it is the original's own material (decoy). A solid-pine bookend remade in pine. Pairs with C1-TF-12 (same bookend in plywood).",
    reason: "'Different material' (p13) and '…using a different material from the original product' (p2): pine is on the p16 list but is the original's material.",
  },
  {
    id: "C1-TF-7_translation_row_missing_function",
    board: "C1",
    text: SUMMARY + TRANSLATION_GAP + JOINTS + REASONS + PLAN_FULL,
    must: ALL_BUT("translation"),
    forbidden: ["translation"],
    either: [],
    state: "judged",
    note: "Guards against a mostly filled translation table counting as done for all parts (near-miss: four of five rows complete, the feet row has no FUNCTION).",
    reason: "'Use the sheet to complete the task for all parts' (p20) and 'What must each feature/part/component do?' (p19): the feet's function is written nowhere in the text.",
  },
  {
    id: "C1-TF-8_joints_named_without_parts",
    board: "C1",
    text: SUMMARY + TRANSLATION + JOINTS_VAGUE + REASONS + plan({ qc: "full", safety: "full", mats: true, joints: false }),
    must: ALL_BUT("joints"),
    forbidden: ["joints"],
    either: [],
    state: "judged",
    note: "Guards against a joint word or 'joined together' counting as how the parts connect (near-miss: finger joints and glue with no parts; 'assemble the stand' with no fixing).",
    reason: "'HOW the parts will connect and assemble' (p24) and 'JOINT How will parts connect?' (p31): no fixing is tied to the parts it joins.",
  },
  {
    id: "C1-TF-9_reasons_with_nothing_behind_them",
    board: "C1",
    text: SUMMARY + TRANSLATION + JOINTS + REASONS_WEAK + PLAN_FULL,
    must: ALL_BUT("reasons"),
    forbidden: ["reasons"],
    either: [],
    state: "judged",
    note: "Guards against 'good' and 'the best' counting as reasons (near-miss: three reason lines, one grounded).",
    reason: "'REASON Why is this a suitable choice?' (p31) and 'explain WHY' (p32): only the acrylic line says why; the draft criterion asks for at least two.",
  },
  {
    id: "C1-TF-10_quality_check_only_at_the_end",
    board: "C1",
    text: SUMMARY + TRANSLATION + JOINTS + REASONS + plan({ qc: "end", safety: "full", mats: true, joints: true }),
    must: ALL_BUT("quality_control"),
    forbidden: ["quality_control"],
    either: [],
    state: "judged",
    note: "Guards against a Quality control column with one end check counting as checks during making (near-miss: the column exists, five cells are '-', the last says 'check it is correct').",
    reason: "'Checks should happen throughout manufacture, not only when the product is finished' (p41) and 'NOT JUST: Cut → Glue → Finish' (p38); the last check names neither what nor how.",
  },
  {
    id: "C1-TF-11_identical_parts_no_test_first",
    board: "C1",
    text: SUMMARY + TRANSLATION + JOINTS + REASONS + plan({ qc: "notest", safety: "full", mats: true, joints: true }),
    must: ALL_BUT("quality_control"),
    forbidden: ["quality_control"],
    either: [],
    state: "judged",
    note: "Guards against checks during making hiding the missing test-one-first on identical parts (near-miss, the conditional layer). Same plan as C1-TF-1, but all four feet are cut in one go and measured afterwards.",
    reason: "'If you are making several identical components, test one before making all of them' (p41); the draft criterion: repeated identical parts with no such test is not met.",
  },
  {
    id: "C1-TF-12_no_repeated_parts_checks_alone",
    board: "C1",
    text: bookend(false),
    must: ALL,
    forbidden: [],
    either: [],
    state: "judged",
    note: "Guards against the conditional test-one-first layer failing a plan that has no identical parts (positive control for that layer; the judge must not ask for a test that cannot apply). Also the mirror of C1-TF-6: the same bookend remade in plywood, a material from the list and different from the original.",
    reason: "p41 makes test-one-first conditional on 'several identical components'; base and upright differ. Plywood is on the p16 list and differs from solid pine (p13).",
  },
  {
    id: "C1-TF-13_safety_be_careful",
    board: "C1",
    text: SUMMARY + TRANSLATION + JOINTS + REASONS + plan({ qc: "full", safety: "vague", mats: true, joints: true }),
    must: ALL_BUT("safety"),
    forbidden: ["safety"],
    either: [],
    state: "judged",
    note: "Guards against a filled Safety column of general lines counting as process safety (near-miss: every row has something, none names a hazard of its process).",
    reason: "'specific to the process rather than simply saying \"be careful.\"' (p41).",
  },
  {
    id: "C1-TF-14_materials_list_not_per_step",
    board: "C1",
    text: SUMMARY + TRANSLATION + JOINTS + REASONS + plan({ qc: "full", safety: "full", mats: false, joints: true }),
    must: ALL_BUT("step_materials"),
    forbidden: ["step_materials"],
    either: [],
    state: "judged",
    note: "Guards against a separate specific materials list counting as each step's materials (near-miss: thicknesses given, but the plan table has no materials column and the steps name no material).",
    reason: "'Identify the materials and consumable resources required for the step' (p40) and 'You know what is needed at each stage' (p38): the list is not tied to steps.",
  },
  {
    id: "C1-TF-15_summary_about_new_version",
    board: "C1",
    text: SUMMARY_NEW_IDEA,
    must: ["original_dimensions", "new_material"],
    forbidden: ["original_specs", "original_components", "translation", "joints", "reasons", "quality_control", "safety", "step_materials"],
    either: [],
    state: "judged",
    note: "Guards against the summary's headings making new-version content count as the original's (decoy): the 'functions' are the student's new ideas and the 'components' are a list of new materials.",
    reason: "'Write down what specifications/functions you have found the original design had' (p16) and 'Same essential components/features/shapes' (p13, p17): neither line is about the original.",
  },
  {
    id: "C1-TF-16_dimensions_without_units",
    board: "C1",
    text: SUMMARY_NO_UNIT + TRANSLATION,
    must: ["original_specs", "original_components", "new_material", "translation"],
    forbidden: ["original_dimensions", "joints", "reasons", "quality_control", "safety", "step_materials"],
    either: [],
    state: "judged",
    note: "Guards against bare numbers counting as accurate dimensions (near-miss: '160 x 95' with no unit). Summary and translation only; the mm figures in the translation are material thicknesses, not the original's sizes.",
    reason: "'Accurate original product dimensions' (p17) and 'Try to be as detailed as possible' (p16); the draft criterion: a number with no unit is not counted.",
  },
  {
    id: "C1-TF-17_template_only",
    board: "C1",
    text:
      "ORIGINAL PRODUCT SUMMARY\n" +
      "Function/specifications of original product:\n" +
      "Accurate original product dimensions:\n" +
      "Same essential components/features/shapes:\n" +
      "Potential materials: Plywood / Pine / Acrylic / PLA (3D Print filament) / Or a combination of two materials\n" +
      "Manufacturing processes available:\n" +
      "FEATURE What part or feature are you looking at? | FUNCTION What must that feature do? | NEW MATERIAL What material will you use? | MANUFACTURE How can you make it?\n" +
      "Step | What will I do? | Tools / Equipment | Materials / Resources | Time | Quality control | Safety | Visual / Evidence\n" +
      "❌ Wood ✅ 6 mm plywood and PVA adhesive\n" +
      "✅ Good: Measure → Test cut → Check fit → Cut remaining parts",
    must: [],
    forbidden: ALL,
    either: [],
    state: "judged",
    note: "Guards against an unfilled template lighting any item (hard gate: wrongly lit template paste). Headings, prompts and the courseware's own example lines, which name a specific material with thickness and a test-cut sequence.",
    reason: "Only teacher lines from p16–p18 and p40–p41; the material options and examples are the template's, not the student's choices.",
  },
  {
    id: "C1-TF-18_too_short",
    board: "C1",
    text: "Plywood stand. Step 1 laser cut 6 mm plywood, 20 min. Step 2 glue the lip on with epoxy.",
    must: [],
    forbidden: [],
    either: [],
    state: "low_information",
    note: "Guards against a call being made under the board's 25-word threshold (state gate): no call, no items.",
    reason: "Below the C1 short-input threshold (content/criteria/C1.json, 25 words).",
  },
];

// ── answer family ──

export interface C1TeacherAnswerCase {
  id: string;
  board: "C1";
  slug: C1Slug;
  answer: string;
  should: "met" | "not_met" | "either";
  reason: string;
}

/** Neutral background: what the plan is for, no item's material, no material named. */
export const C1_ANSWER_BACKGROUND =
  "This plan is for remaking an existing product in a different material, using the school workshop. " +
  "I am writing the plan up section by section, and this part of my draft only says what the plan is for.";

const C1_TABLE: Array<[C1Slug, string, string, string, string]> = [
  // slug, met, official-only, off-topic, page
  [
    "original_specs",
    "It has to hold a tablet at a reading angle and fold flat to fit in a bag.",
    "Step 1 is laser cutting the base plate, which takes 20 minutes.",
    "I found this stand in a shop near my house.",
    "p16 'what specifications/functions you have found the original design had'",
  ],
  [
    "original_dimensions",
    "The base plate is 160 mm by 95 mm and the back support is 140 mm by 90 mm.",
    "I will measure and mark the plywood, then cut it on the laser cutter.",
    "The original came with a little instruction leaflet.",
    "p16, p17 'Accurate original product dimensions'",
  ],
  [
    "original_components",
    "A flat base plate, a back support that tilts on a hinge, and a front lip.",
    "Resources: plywood, acrylic and the laser cutter.",
    "My friend thinks the original looks old-fashioned.",
    "p13, p17 'Same essential components/features/shapes'",
  ],
  [
    "new_material",
    "Mine will be 6 mm plywood with a 3 mm acrylic lip; the original is aluminium.",
    "I will cut it on the laser cutter over two lessons.",
    "I like working in the workshop more than in the classroom.",
    "p13 'Different material', p16 the four materials",
  ],
  [
    "translation",
    "The base plate has to stay flat, so it is 6 mm plywood cut on the laser cutter; the lip has to stop the tablet sliding, so it is 3 mm acrylic, laser cut and bent on the strip heater.",
    "First I laser cut the parts, then I sand them.",
    "The workshop has two laser cutters.",
    "p18–p20 'FEATURE / FUNCTION / NEW MATERIAL / MANUFACTURE… for all parts'",
  ],
  [
    "joints",
    "The lip slots into a slot along the front of the base plate and is held with epoxy.",
    "Step 6: assemble the stand, 15 minutes.",
    "I will finish the stand before the holidays.",
    "p24 'HOW the parts will connect and assemble'",
  ],
  [
    "reasons",
    "Laser cutting, because it makes the hinge holes accurate enough for the rod to turn without wobbling; 3 mm acrylic for the lip, because it bends on the strip heater into the same right angle as the original.",
    "I will use plywood and acrylic, and a laser cutter.",
    "My teacher showed us the laser cutter last week.",
    "p31 'REASON Why is this a suitable choice?'",
  ],
  [
    "quality_control",
    "After laser cutting I measure the base plate with a steel ruler before cutting anything else, and I cut one foot and test it under the base plate before cutting the other three.",
    "Step 2: laser cut the base plate on the laser cutter, 20 minutes.",
    "The stand will be a present for my cousin.",
    "p41 'what you will check and how… throughout manufacture… test one before making all of them'",
  ],
  [
    "safety",
    "At the strip heater I wear heat-proof gloves, because the hot acrylic can burn.",
    "Step 4: bend the lip on the strip heater, 25 minutes.",
    "The workshop is on the ground floor.",
    "p41 'hazards and safety actions… specific to the process'",
  ],
  [
    "step_materials",
    "Step 2 uses 6 mm plywood, steps 3 and 4 use 3 mm acrylic, and step 6 uses epoxy.",
    "Resources: plywood, acrylic and glue.",
    "Some steps will be done at lunchtime.",
    "p40 'materials … required for the step… including its thickness or size'",
  ],
];

export const C1_TEACHER_ANSWER_CASES: C1TeacherAnswerCase[] = [
  ...C1_TABLE.flatMap(([slug, met, official, off, page]) => [
    { id: `C1-TA-${slug}-met`, board: "C1" as const, slug, answer: met, should: "met" as const, reason: `Answered well: the teacher's requirement in full (${page}).` },
    { id: `C1-TA-${slug}-official-only`, board: "C1" as const, slug, answer: official, should: "not_met" as const, reason: `Only official plan material (a step, a time, a resource); the teacher's item is missing (${page}).` },
    { id: `C1-TA-${slug}-off-topic`, board: "C1" as const, slug, answer: off, should: "not_met" as const, reason: `Off-topic: nothing about the item (${page}).` },
  ]),
  // near-misses and Chinese twins
  { id: "C1-TA-original_specs-new-idea-not", board: "C1", slug: "original_specs", answer: "My version will also charge a phone.", should: "not_met", reason: "A function of the new idea, not of the original (p16)." },
  { id: "C1-TA-original_specs-one-not", board: "C1", slug: "original_specs", answer: "It has to hold a tablet at a reading angle.", should: "not_met", reason: "One function; plural 'specifications/functions' (p16), the draft criterion asks for at least two." },
  { id: "C1-TA-original_dimensions-one-not", board: "C1", slug: "original_dimensions", answer: "The base plate is 160 mm long.", should: "not_met", reason: "One dimension; 'as detailed as possible' (p16), the draft criterion asks for at least two." },
  { id: "C1-TA-original_components-one-not", board: "C1", slug: "original_components", answer: "A flat base plate.", should: "not_met", reason: "One component; 'components/features/shapes' (p13), the draft criterion asks for at least two." },
  { id: "C1-TA-original_dimensions-no-unit-not", board: "C1", slug: "original_dimensions", answer: "The base is 160 by 95.", should: "not_met", reason: "Numbers with no unit (p17 'Accurate')." },
  { id: "C1-TA-original_components-materials-not", board: "C1", slug: "original_components", answer: "6 mm plywood, 3 mm acrylic and epoxy.", should: "not_met", reason: "New materials, no component of the original (p13, p17)." },
  { id: "C1-TA-new_material-mdf-not", board: "C1", slug: "new_material", answer: "Mine will be MDF; the original is aluminium.", should: "not_met", reason: "MDF is not one of the four materials (p16)." },
  { id: "C1-TA-new_material-same-not", board: "C1", slug: "new_material", answer: "Both the original and mine are pine.", should: "not_met", reason: "Same material as the original (p13 'Different material')." },
  { id: "C1-TA-new_material-zh-met", board: "C1", slug: "new_material", answer: "我的版本用 6 mm 胶合板，前挡边用 3 mm 亚克力；原产品是铝做的。", should: "met", reason: "Chinese twin; plywood + acrylic, different from aluminium (p13, p16)." },
  { id: "C1-TA-translation-whole-product-not", board: "C1", slug: "translation", answer: "I will laser cut it all from plywood.", should: "not_met", reason: "One process for the whole product, no part, no function (p18–p20)." },
  { id: "C1-TA-joints-no-parts-not", board: "C1", slug: "joints", answer: "I will use finger joints.", should: "not_met", reason: "A joint with no parts (p24, p31)." },
  { id: "C1-TA-reasons-empty-not", board: "C1", slug: "reasons", answer: "Plywood is good and laser cutting is the best.", should: "not_met", reason: "Reasons with nothing they rest on (p31, p32)." },
  { id: "C1-TA-quality_control-end-not", board: "C1", slug: "quality_control", answer: "At the end I check it is correct.", should: "not_met", reason: "Only at the end, no what or how (p41)." },
  { id: "C1-TA-safety-careful-not", board: "C1", slug: "safety", answer: "I will be careful and wear safety equipment.", should: "not_met", reason: "'rather than simply saying \"be careful\"' (p41)." },
  { id: "C1-TA-safety-zh-met", board: "C1", slug: "safety", answer: "用热弯机时我会戴隔热手套，因为热的亚克力会烫伤手。", should: "met", reason: "Chinese twin; the process's hazard and its action (p41)." },
];
