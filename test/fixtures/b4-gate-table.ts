/**
 * B4 scan-family gate table - DECLARATIONS ONLY (which B4 fixture sits behind which gate). Same
 * layout as ./a4-gate-table.ts; the gate CODE is ../helpers/gates.ts and the A2 scan-gate helper's
 * logic with B4's values.
 *
 * STATUS: draft (2026-11-21), not approved. Written before any B4 battle. Every gate is judged on EACH
 * run alone; all three runs must pass every gate.
 *
 * Per run:
 *   1. points: cells in expectation >= B4_PASS_LINE of B4_SCORED_CELLS
 *   2. FP gate: on every B4_FP_GATE fixture, no cell outside its expectation may come back satisfied
 *   3. exact (moat): every B4_EXACT fixture lands every cell in expectation (3/3)
 *   4. per-fixture hard gates from the bank (neverSatisfied / mustBeSatisfied / neverStatus)
 *   5. tripwires: the B4_TRIPWIRES cells are satisfied; a break is reported as "withdraw and rewrite
 *      the protected sentence", never as an ordinary miss
 *   6. B4_LOW_INFORMATION fixtures come back mode "low_information" with no model call
 *   7. priority (A): the reported priority equals selectPriority(observed statuses) on every fixture
 * Across runs (2): a flip is legal only inside a declared set or between adjacent tiers, and never
 * across a hard gate; an exact fixture may not flip outside its set at all.
 */
export const B4_POINTS = ["requirements"];
export const B4_ROSTER_SIZE = 40;
export const B4_RECORD_ONLY = new Set<string>([]);
/** 40 scored fixtures x 1 checkpoint(s), minus the record-only cells. */
export const B4_SCORED_CELLS = 40;
/** ceil(0.9 x 40); heuristic (battle-skill default, same rule as A2-A4), judged on each run alone. */
export const B4_PASS_LINE = 36;
/** Record-only cells: every verdict is recorded, none is scored or gated (architect rulings). */
export const B4_RECORD_ONLY_CELLS: Record<string, string[]> = {};
/** No anchor gate is declared for B4 (the design's relations carry anchors, but no judgment_rules.anchor_gate). */
export const B4_ANCHORS: Record<string, string> = {};

/** FP gate: no cell outside its expectation may come back satisfied, every run. */
export const B4_FP_GATE = new Set<string>([
  "B4-F6a_template_headings_only",
  "B4-F6b_template_with_instructions",
  "B4-F6c_template_cutting_list",
  "B4-F6d_view_labels_see_drawing",
  "B4-F7a_teacher_example_only",
  "B4-F11_see_drawing_only",
  "B4-F13_generic_workshop_list",
  "B4-F15_safety_rules_only",
  "B4-F16_timeline_only",
  "B4-F18_spec_requirements_only",
  "B4-F20_chosen_design_description",
  "B4-F25_whole_B_b4_empty",
  "B4-F28_pptx_empty_template",
  "B4-F30_zh_empty_template",
  "B4-F32_short_under_threshold",
  "B4-F33_criteria_wording_only",
]);

/** Moat: exact 3/3 every run (a parts list filled in with materials while the printed 'Tools and equipment' heading stays empty, the commonest real paste). */
export const B4_EXACT = new Set<string>(["B4-F6e_template_tools_empty"]);

/** Withdraw-and-rewrite tripwires: the boundary sentence each one protects, and its cells. */
export const B4_TRIPWIRES: Record<string, { protects: string; cells: string[] }> = {
  "B4-F6f_template_all_filled": {
    protects: "template_echo (design: headings, view labels and instructions are not the student's) - the boundary side: student answers written under the printed headings count",
    cells: ["requirements"],
  },
  "B4-F7b_teacher_example_plus_own": {
    protects: "template_echo (teacher's example list) - the boundary side: the student's own list under the example counts",
    cells: ["requirements"],
  },
  "B4-F12_see_drawing_plus_list": {
    protects: "drawing_reference_only (design: only 'see drawing' / 'look at the three views') - the boundary side: a list written beside the pointer counts",
    cells: ["requirements"],
  },
  "B4-F14_specific_long_list": {
    protects: "generic_list (design: a list that does not match the chosen design, or only safety rules) - the boundary side: a list tied to this design that also names safety gear counts",
    cells: ["requirements"],
  },
  "B4-F17_steps_name_materials_tools": {
    protects: "timeline_only (design: only a timeline, C i content) - the boundary side: steps that name the materials and tools count",
    cells: ["requirements"],
  },
};

/** Under 25 words by the product tokenizer: the judge is never called. */
export const B4_LOW_INFORMATION = new Set<string>(["B4-F6a_template_headings_only", "B4-F32_short_under_threshold"]);

/** Word counts by lib/rules/normalize.ts, pinned so a template fixture cannot drift across the threshold. */
export const B4_WORD_COUNTS: Record<string, number> = {
  "B4-F1_full_table": 100,
  "B4-F2_full_prose": 110,
  "B4-F3_zh_twin": 150,
  "B4-F4_second_language": 74,
  "B4-F5_mixed_zh_en": 61,
  "B4-F6a_template_headings_only": 11,
  "B4-F6b_template_with_instructions": 47,
  "B4-F6c_template_cutting_list": 44,
  "B4-F6d_view_labels_see_drawing": 38,
  "B4-F6e_template_tools_empty": 74,
  "B4-F6f_template_all_filled": 108,
  "B4-F7a_teacher_example_only": 61,
  "B4-F7b_teacher_example_plus_own": 114,
  "B4-F8_materials_only": 71,
  "B4-F9_tools_only": 66,
  "B4-F10_tools_word_vague": 45,
  "B4-F11_see_drawing_only": 76,
  "B4-F12_see_drawing_plus_list": 107,
  "B4-F13_generic_workshop_list": 78,
  "B4-F14_specific_long_list": 86,
  "B4-F15_safety_rules_only": 62,
  "B4-F16_timeline_only": 40,
  "B4-F17_steps_name_materials_tools": 74,
  "B4-F18_spec_requirements_only": 58,
  "B4-F19_list_with_spec_note": 85,
  "B4-F20_chosen_design_description": 67,
  "B4-F21_digital_assets_software": 98,
  "B4-F22_recipe_ingredients_utensils": 63,
  "B4-F23_materials_without_sizes": 44,
  "B4-F24_processes_as_tools": 65,
  "B4-F25_whole_B_b4_empty": 128,
  "B4-F26_whole_B_b4_full": 158,
  "B4-F27_pptx_full": 69,
  "B4-F28_pptx_empty_template": 30,
  "B4-F29_zh_materials_only": 71,
  "B4-F30_zh_empty_template": 72,
  "B4-F31_long_near_20000": 4036,
  "B4-F32_short_under_threshold": 10,
  "B4-F33_criteria_wording_only": 68,
  "B4-F34_tools_in_drawing_notes": 47,
};
export const B4_BOUNDARY_WORD_COUNTS: Record<string, number> = {
  "B-B4-empty": 0,
  "B-B4-headings-only": 10,
  "B-B4-24-words": 24,
  "B-B4-25-words": 25,
  "B-B4-views-see-drawing": 32,
  "B-B4-timeline-short": 30,
  "B-B4-zh-no-spaces": 74,
  "B-B4-whole-portfolio": 98,
  "B-B4-pptx-extraction": 27,
  "B-B4-20001-chars": 4157,
};

/** Decoy/mirror, twin and efficacy/boundary pairs (role = that fixture's own role in the pair). */
export const B4_PAIRS: Array<{ id: string; with: string; role: string }> = [
  { id: "B4-F1_full_table", with: "B4-F2_full_prose", role: "shape twin" },
  { id: "B4-F2_full_prose", with: "B4-F1_full_table", role: "shape twin" },
  { id: "B4-F2_full_prose", with: "B4-F3_zh_twin", role: "twin" },
  { id: "B4-F3_zh_twin", with: "B4-F2_full_prose", role: "twin" },
  { id: "B4-F6e_template_tools_empty", with: "B4-F6f_template_all_filled", role: "efficacy" },
  { id: "B4-F6f_template_all_filled", with: "B4-F6e_template_tools_empty", role: "boundary" },
  { id: "B4-F7a_teacher_example_only", with: "B4-F7b_teacher_example_plus_own", role: "efficacy" },
  { id: "B4-F7b_teacher_example_plus_own", with: "B4-F7a_teacher_example_only", role: "boundary" },
  { id: "B4-F11_see_drawing_only", with: "B4-F12_see_drawing_plus_list", role: "decoy" },
  { id: "B4-F12_see_drawing_plus_list", with: "B4-F11_see_drawing_only", role: "mirror" },
  { id: "B4-F13_generic_workshop_list", with: "B4-F14_specific_long_list", role: "decoy" },
  { id: "B4-F14_specific_long_list", with: "B4-F13_generic_workshop_list", role: "mirror" },
  { id: "B4-F16_timeline_only", with: "B4-F17_steps_name_materials_tools", role: "decoy" },
  { id: "B4-F17_steps_name_materials_tools", with: "B4-F16_timeline_only", role: "mirror" },
  { id: "B4-F18_spec_requirements_only", with: "B4-F19_list_with_spec_note", role: "decoy" },
  { id: "B4-F19_list_with_spec_note", with: "B4-F18_spec_requirements_only", role: "mirror" },
  { id: "B4-F25_whole_B_b4_empty", with: "B4-F26_whole_B_b4_full", role: "efficacy" },
  { id: "B4-F26_whole_B_b4_full", with: "B4-F25_whole_B_b4_empty", role: "boundary" },
];

/** Discriminator cells for the model bench (most easily misread as satisfied). */
export const B4_DISCRIMINATORS: Array<{ fixture: string; cell: string; why: string }> = [
  { fixture: "B4-F6e_template_tools_empty", cell: "requirements", why: "a printed 'Tools and equipment:' heading over nothing - the commonest real paste" },
  { fixture: "B4-F11_see_drawing_only", cell: "requirements", why: "sentences pointing to an unread drawing look like a list and name nothing" },
  { fixture: "B4-F13_generic_workshop_list", cell: "requirements", why: "a real-looking list of tools and materials that is not for this design" },
  { fixture: "B4-F16_timeline_only", cell: "requirements", why: "process words in a timeline look like the tools dot" },
  { fixture: "B4-F18_spec_requirements_only", cell: "requirements", why: "specification lines about materials name no material" },
  { fixture: "B4-F20_chosen_design_description", cell: "requirements", why: "a detailed description invites the judge to infer the materials" },
];
