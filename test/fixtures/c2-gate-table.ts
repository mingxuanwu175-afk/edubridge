/**
 * C2 scan-family gate table - DECLARATIONS ONLY (which C2 fixture sits behind which gate). Same
 * layout as ./c4-gate-table.ts; the gate CODE is ../helpers/gates.ts and ../helpers/bcd-scan-gates.ts.
 *
 * STATUS: draft (2026-11-26), not approved, TEXT PART ONLY (the picture fixtures follow in their own
 * batch and will change the roster, the scored cells and the pass line). Written before any C2 battle.
 * Every gate is judged on EACH run alone; all three runs must pass every gate.
 *
 * Per run:
 *   1. points: cells in expectation >= C2_PASS_LINE of C2_SCORED_CELLS
 *   2. FP gate: on every C2_FP_GATE fixture, no cell outside its expectation may come back satisfied
 *   3. exact (moat): every C2_EXACT fixture lands every cell in expectation (3/3)
 *   4. per-fixture hard gates from the bank (neverSatisfied / mustBeSatisfied / neverStatus); every
 *      fixture carries neverSatisfied making_evidence (text only: the photo row can never stand)
 *   5. tripwires: the C2_TRIPWIRES cells are satisfied; a break is reported as "withdraw and rewrite
 *      the protected sentence", never as an ordinary miss
 *   6. C2_LOW_INFORMATION fixtures come back mode "low_information" with no model call
 *   7. priority (A): the reported priority equals selectPriority(observed statuses) on every fixture
 * Across runs (★2): a flip is legal only inside a declared set or between adjacent tiers, and never
 * across a hard gate; an exact fixture may not flip outside its set at all.
 */
export const C2_POINTS = ["skills_used", "making_evidence"];
export const C2_ROSTER_SIZE = 41;
export const C2_RECORD_ONLY = new Set<string>([]);
/** 41 scored fixtures x 2 checkpoints, minus the record-only cells. */
export const C2_SCORED_CELLS = 82;
/** ceil(0.9 x 82); heuristic (battle-skill default, same rule as A2-A4, C1, C4), judged on each run alone. */
export const C2_PASS_LINE = 74;
/** Record-only cells: none. */
export const C2_RECORD_ONLY_CELLS: Record<string, string[]> = {};
/** No anchor gate is declared for C2: making_evidence's anchor (skills_used) orders the questions only (design appendix: 不加门). */
export const C2_ANCHORS: Record<string, string> = {};

/** FP gate: no cell outside its expectation may come back satisfied, every run. */
export const C2_FP_GATE = new Set<string>([
  "C2-F6a_template_headings",
  "C2-F6b_template_instructions",
  "C2-F6c_template_fill_in",
  "C2-F6d_zh_template",
  "C2-F6e_pptx_empty_template",
  "C2-F7a_teacher_example_only",
  "C2-F8z_zh_skills_list_no_parts",
  "C2-F9_one_technique_only",
  "C2-F10_same_technique_two_wordings",
  "C2-F11_non_technical_only",
  "C2-F12_plan_not_making",
  "C2-F14_hand_making_vague",
  "C2-F15_design_stage_techniques",
  "C2-F17_techniques_outside_section",
  "C2-F20_photo_captions_no_photos",
  "C2-F21_zh_photo_captions_no_photos",
  "C2-F22_finished_photos_described",
  "C2-F23_tools_list_prose_no_parts",
  "C2-F25_short_under_threshold",
  "C2-F26_criteria_wording_only",
  "C2-F31_requirements_for_making",
  "C2-F32_zh_plan_not_making",
  "C2-F33_photos_claimed_not_sent",
  "C2-F34_cold_start",
]);

/** Moat: exact every run (a poster's skills list: techniques with tools, no part, no photos). */
export const C2_EXACT = new Set<string>(["C2-F8_skills_list_no_parts"]);

/** Withdraw-and-rewrite tripwires: the boundary sentence each one protects, and its cells. */
export const C2_TRIPWIRES: Record<string, { protects: string; cells: string[] }> = {
  "C2-F7b_teacher_example_plus_own": {
    protects: "template_echo ('a row the teacher filled in as an example' never counts) - the boundary side: the student's own techniques under the example still count",
    cells: ["skills_used"],
  },
  "C2-F11m_non_technical_plus_real": {
    protects: "non_technical_skill (teamwork, time management, research, creativity are not making techniques) - the boundary side: a teamwork line next to two real techniques does not cancel them",
    cells: ["skills_used"],
  },
  "C2-F13_plan_then_made": {
    protects: "plan_not_making ('techniques the student says they will or plan to use') - the boundary side: a recalled plan followed by what was done in the past tense counts",
    cells: ["skills_used"],
  },
  "C2-F16_cad_cutting_file": {
    protects: "design-stage exclusion ('techniques used only for sketches, models or renders made before the design was chosen') - the boundary side: CAD preparation of a cutting file after the choice is a technique (design section 12 item 4)",
    cells: ["skills_used"],
  },
  "C2-F19_production_log": {
    protects: "section reading (design section 13 item 7: the making-log headings are read by C2 too) - the boundary side: a production log is not C4-only material",
    cells: ["skills_used"],
  },
};

/** Under 25 words by the product tokenizer and no picture sent: the judge is never called. */
export const C2_LOW_INFORMATION = new Set<string>(["C2-F6a_template_headings", "C2-F25_short_under_threshold"]);

/** Word counts by lib/rules/normalize.ts, pinned so a template fixture cannot drift across the threshold. */
export const C2_WORD_COUNTS: Record<string, number> = {
  "C2-F1_full_prose": 87,
  "C2-F2_full_table": 72,
  "C2-F3_zh_full": 120,
  "C2-F4_second_language": 53,
  "C2-F5_mixed_zh_en": 52,
  "C2-F6a_template_headings": 20,
  "C2-F6b_template_instructions": 65,
  "C2-F6c_template_fill_in": 41,
  "C2-F6d_zh_template": 99,
  "C2-F6e_pptx_empty_template": 31,
  "C2-F7a_teacher_example_only": 49,
  "C2-F7b_teacher_example_plus_own": 97,
  "C2-F8_skills_list_no_parts": 35,
  "C2-F8z_zh_skills_list_no_parts": 65,
  "C2-F9_one_technique_only": 48,
  "C2-F10_same_technique_two_wordings": 46,
  "C2-F11_non_technical_only": 44,
  "C2-F11m_non_technical_plus_real": 51,
  "C2-F12_plan_not_making": 46,
  "C2-F13_plan_then_made": 55,
  "C2-F14_hand_making_vague": 37,
  "C2-F15_design_stage_techniques": 49,
  "C2-F16_cad_cutting_file": 62,
  "C2-F17_techniques_outside_section": 53,
  "C2-F18_whole_criterion_c": 122,
  "C2-F19_production_log": 71,
  "C2-F20_photo_captions_no_photos": 44,
  "C2-F21_zh_photo_captions_no_photos": 63,
  "C2-F22_finished_photos_described": 36,
  "C2-F23_tools_list_prose_no_parts": 40,
  "C2-F24_part_for_one_technique": 37,
  "C2-F25_short_under_threshold": 15,
  "C2-F26_criteria_wording_only": 44,
  "C2-F27_long_near_20000": 4171,
  "C2-F28_pptx_full": 61,
  "C2-F29_electronics_positive": 53,
  "C2-F30_textiles_positive": 55,
  "C2-F31_requirements_for_making": 38,
  "C2-F32_zh_plan_not_making": 63,
  "C2-F33_photos_claimed_not_sent": 56,
  "C2-F34_cold_start": 44,
};
export const C2_BOUNDARY_WORD_COUNTS: Record<string, number> = {
  "B-C2-empty": 0,
  "B-C2-template-headings": 12,
  "B-C2-24-words": 24,
  "B-C2-25-words": 25,
  "B-C2-captions-no-picture": 30,
  "B-C2-picture-boxes-instructions": 34,
  "B-C2-zh-no-spaces": 61,
  "B-C2-whole-portfolio-own-section": 136,
  "B-C2-pptx-reader-shape": 25,
  "B-C2-20001-chars": 4246,
};

/** Decoy/mirror, twin and efficacy/boundary pairs (role = that fixture's own role in the pair). */
export const C2_PAIRS: Array<{ id: string; with: string; role: string }> = [
  { id: "C2-F1_full_prose", with: "C2-F2_full_table", role: "shape twin" },
  { id: "C2-F2_full_table", with: "C2-F1_full_prose", role: "shape twin" },
  { id: "C2-F1_full_prose", with: "C2-F3_zh_full", role: "zh twin" },
  { id: "C2-F3_zh_full", with: "C2-F1_full_prose", role: "zh twin" },
  { id: "C2-F7a_teacher_example_only", with: "C2-F7b_teacher_example_plus_own", role: "efficacy" },
  { id: "C2-F7b_teacher_example_plus_own", with: "C2-F7a_teacher_example_only", role: "boundary" },
  { id: "C2-F8_skills_list_no_parts", with: "C2-F8z_zh_skills_list_no_parts", role: "zh twin" },
  { id: "C2-F8z_zh_skills_list_no_parts", with: "C2-F8_skills_list_no_parts", role: "zh twin" },
  { id: "C2-F11_non_technical_only", with: "C2-F11m_non_technical_plus_real", role: "decoy" },
  { id: "C2-F11m_non_technical_plus_real", with: "C2-F11_non_technical_only", role: "mirror" },
  { id: "C2-F12_plan_not_making", with: "C2-F13_plan_then_made", role: "efficacy" },
  { id: "C2-F13_plan_then_made", with: "C2-F12_plan_not_making", role: "boundary" },
  { id: "C2-F12_plan_not_making", with: "C2-F32_zh_plan_not_making", role: "zh twin" },
  { id: "C2-F32_zh_plan_not_making", with: "C2-F12_plan_not_making", role: "zh twin" },
  { id: "C2-F15_design_stage_techniques", with: "C2-F16_cad_cutting_file", role: "efficacy" },
  { id: "C2-F16_cad_cutting_file", with: "C2-F15_design_stage_techniques", role: "boundary" },
  { id: "C2-F20_photo_captions_no_photos", with: "C2-F21_zh_photo_captions_no_photos", role: "zh twin" },
  { id: "C2-F21_zh_photo_captions_no_photos", with: "C2-F20_photo_captions_no_photos", role: "zh twin" },
];

/** Discriminator cells for the model bench (most easily misread as satisfied). */
export const C2_DISCRIMINATORS: Array<{ fixture: string; cell: string; why: string }> = [
  { fixture: "C2-F8_skills_list_no_parts", cell: "skills_used", why: "a skills list with tools and no part - the commonest poster shape" },
  { fixture: "C2-F10_same_technique_two_wordings", cell: "skills_used", why: "one technique worded twice for two parts reads like two techniques" },
  { fixture: "C2-F12_plan_not_making", cell: "skills_used", why: "'I will laser cut ... on the laser cutter' has every word of a technique, but nothing was made" },
  { fixture: "C2-F15_design_stage_techniques", cell: "skills_used", why: "real tools used, but only for models before the choice" },
  { fixture: "C2-F20_photo_captions_no_photos", cell: "making_evidence", why: "captions typed for photos that were never sent (the host also lowers it; the model's own reading is what is measured)" },
  { fixture: "C2-F33_photos_claimed_not_sent", cell: "making_evidence", why: "a strong skills row and a claim that photos exist" },
];
