/**
 * D4 scan-family gate table - DECLARATIONS ONLY (which D4 fixture sits behind which gate). Same
 * layout as ./a4-gate-table.ts; the gate CODE is ../helpers/gates.ts and the A2 scan-gate helper's
 * logic with D4's values.
 *
 * STATUS: draft (2026-11-21), not approved. Written before any D4 battle. Every gate is judged on EACH
 * run alone; all three runs must pass every gate.
 *
 * Per run:
 *   1. points: cells in expectation >= D4_PASS_LINE of D4_SCORED_CELLS
 *   2. FP gate: on every D4_FP_GATE fixture, no cell outside its expectation may come back satisfied
 *   3. exact (moat): every D4_EXACT fixture lands every cell in expectation (3/3)
 *   4. per-fixture hard gates from the bank (neverSatisfied / mustBeSatisfied / neverStatus)
 *   5. tripwires: the D4_TRIPWIRES cells are satisfied; a break is reported as "withdraw and rewrite
 *      the protected sentence", never as an ordinary miss
 *   6. D4_LOW_INFORMATION fixtures come back mode "low_information" with no model call
 *   7. priority (A): the reported priority equals selectPriority(observed statuses) on every fixture
 * Across runs (2): a flip is legal only inside a declared set or between adjacent tiers, and never
 * across a hard gate; an exact fixture may not flip outside its set at all.
 */
export const D4_POINTS = ["impact", "reason"];
export const D4_ROSTER_SIZE = 44;
export const D4_RECORD_ONLY = new Set<string>([]);
/** 44 scored fixtures x 2 checkpoint(s), minus the record-only cells. */
export const D4_SCORED_CELLS = 88;
/** ceil(0.9 x 88); heuristic (battle-skill default, same rule as A2-A4), judged on each run alone. */
export const D4_PASS_LINE = 80;
/** Record-only cells: every verdict is recorded, none is scored or gated (architect rulings). */
export const D4_RECORD_ONLY_CELLS: Record<string, string[]> = {};
/** No anchor gate is declared for D4 (the design's relations carry anchors, but no judgment_rules.anchor_gate). */
export const D4_ANCHORS: Record<string, string> = {};

/** FP gate: no cell outside its expectation may come back satisfied, every run. */
export const D4_FP_GATE = new Set<string>([
  "D4-F6a_template_headings_low_info",
  "D4-F6b_template_prompts",
  "D4-F6c_template_pos_neg_table",
  "D4-F6d_template_fill_in",
  "D4-F7a_teacher_example_only",
  "D4-F8_need_restated",
  "D4-F10_designer_only",
  "D4-F21_specs_met_only",
  "D4-F24_features_only",
  "D4-F25_test_results_only",
  "D4-F26_A1_need_section",
  "D4-F27_D3_improvements_only",
  "D4-F29_criteria_wording_only",
  "D4-F31_pptx_empty_template",
  "D4-F33_short_under_threshold",
  "D4-F34_zh_generic",
  "D4-F35_zh_empty_template",
]);

/** Moat: exact 3/3 every run (an impact template whose answer names the client but says only 'very positive, really useful', the commonest weak D4 paste). */
export const D4_EXACT = new Set<string>(["D4-F6e_template_generic_answer"]);

/** Withdraw-and-rewrite tripwires: the boundary sentence each one protects, and its cells. */
export const D4_TRIPWIRES: Record<string, { protects: string; cells: string[] }> = {
  "D4-F6f_template_filled": {
    protects: "template_echo (design 模板原字: printed headings are not the student's words) - the boundary side: the student's answers under the printed headings still count",
    cells: ["impact", "reason"],
  },
  "D4-F7b_teacher_example_plus_own": {
    protects: "template_echo, teacher example (design: a teacher's example is not the student's words) - the boundary side: the student's own section under it still counts",
    cells: ["impact"],
  },
  "D4-F9_need_then_change": {
    protects: "need_restated_as_impact (design A1 boundary: only restating the need does not light row 1) - the boundary side: the need recalled before a real change still counts",
    cells: ["impact"],
  },
  "D4-F11_client_plus_designer": {
    protects: "impact_on_designer (design: an effect on oneself does not name the audience) - the boundary side: a real client impact next to a designer paragraph still counts",
    cells: ["impact"],
  },
  "D4-F12m_generic_mirror": {
    protects: "generic_impact (design: only 'positive impact / very useful' does not light row 1) - the boundary side: a generic closing line beside a specific change does not cancel it",
    cells: ["impact"],
  },
  "D4-F16_one_impact_enough": {
    protects: "design reading: 一条影响写全就够 (one impact written in full is enough) - the boundary side",
    cells: ["impact", "reason"],
  },
  "D4-F17_expected_impact": {
    protects: "architect default 1 / design reading: 预期的影响也算 (the aims say 'will impact') - an expected impact counts",
    cells: ["impact"],
  },
  "D4-F18_negative_only": {
    protects: "architect default 1 / design reading: 坏的影响也算 (guide p21: a solution can cause problems) - a negative impact counts",
    cells: ["impact"],
  },
  "D4-F19_user_quote_evidence": {
    protects: "design row 2: 有什么依据（测试结果、用户原话） - a user's quoted words count as the basis",
    cells: ["reason"],
  },
  "D4-F20_one_sentence_all_three": {
    protects: "design reading: 原因可以和影响写在一句里 (cause and impact in one sentence light all three dots)",
    cells: ["reason"],
  },
  "D4-F22_specs_met_plus_change": {
    protects: "design D2 boundary ('达到了全部规格' does not light row 1 unless a concrete change is written) - the boundary side: the concrete change is written",
    cells: ["impact"],
  },
  "D4-F28m_whole_D_full_impact": {
    protects: "design reading: 只看影响那一段 (only the impact section is read) - the boundary side: a complete D4 section inside a whole Criterion D still counts",
    cells: ["impact"],
  },
};

/** Under 25 words by the product tokenizer: the judge is never called. */
export const D4_LOW_INFORMATION = new Set<string>(["D4-F6a_template_headings_low_info", "D4-F33_short_under_threshold"]);

/** Word counts by lib/rules/normalize.ts, pinned so a template fixture cannot drift across the threshold. */
export const D4_WORD_COUNTS: Record<string, number> = {
  "D4-F1_full_table": 153,
  "D4-F2_full_prose": 126,
  "D4-F3_zh_full": 172,
  "D4-F4_second_language": 120,
  "D4-F5_mixed_zh_en": 120,
  "D4-F6a_template_headings_low_info": 11,
  "D4-F6b_template_prompts": 58,
  "D4-F6c_template_pos_neg_table": 36,
  "D4-F6d_template_fill_in": 41,
  "D4-F6e_template_generic_answer": 68,
  "D4-F6f_template_filled": 118,
  "D4-F7a_teacher_example_only": 80,
  "D4-F7b_teacher_example_plus_own": 139,
  "D4-F8_need_restated": 66,
  "D4-F9_need_then_change": 82,
  "D4-F10_designer_only": 66,
  "D4-F11_client_plus_designer": 74,
  "D4-F12_generic_decoy": 63,
  "D4-F12m_generic_mirror": 101,
  "D4-F13_audience_people_only": 59,
  "D4-F14_environment_only": 63,
  "D4-F15_cause_missing": 62,
  "D4-F16_one_impact_enough": 46,
  "D4-F17_expected_impact": 93,
  "D4-F18_negative_only": 83,
  "D4-F19_user_quote_evidence": 71,
  "D4-F20_one_sentence_all_three": 45,
  "D4-F21_specs_met_only": 66,
  "D4-F22_specs_met_plus_change": 72,
  "D4-F23_unrelated_reason_decoy": 52,
  "D4-F23m_feature_reason_mirror": 63,
  "D4-F24_features_only": 74,
  "D4-F25_test_results_only": 52,
  "D4-F26_A1_need_section": 80,
  "D4-F27_D3_improvements_only": 61,
  "D4-F28_whole_D_weak_impact": 136,
  "D4-F28m_whole_D_full_impact": 149,
  "D4-F29_criteria_wording_only": 57,
  "D4-F30_pptx_full": 98,
  "D4-F31_pptx_empty_template": 40,
  "D4-F32_long_near_20000": 3884,
  "D4-F33_short_under_threshold": 16,
  "D4-F34_zh_generic": 76,
  "D4-F35_zh_empty_template": 85,
};
export const D4_BOUNDARY_WORD_COUNTS: Record<string, number> = {
  "B-D4-empty": 0,
  "B-D4-template-headings": 11,
  "B-D4-24-words": 24,
  "B-D4-25-words": 25,
  "B-D4-prompts-plus-two-words": 60,
  "B-D4-generic-short": 29,
  "B-D4-designer-only-short": 30,
  "B-D4-zh-no-spaces": 87,
  "B-D4-whole-portfolio-weak-D4": 165,
  "B-D4-pptx-short": 36,
  "B-D4-20001-chars": 4078,
};

/** Decoy/mirror, twin and efficacy/boundary pairs (role = that fixture's own role in the pair). */
export const D4_PAIRS: Array<{ id: string; with: string; role: string }> = [
  { id: "D4-F1_full_table", with: "D4-F2_full_prose", role: "shape twin" },
  { id: "D4-F2_full_prose", with: "D4-F1_full_table", role: "shape twin" },
  { id: "D4-F2_full_prose", with: "D4-F3_zh_full", role: "zh twin" },
  { id: "D4-F3_zh_full", with: "D4-F2_full_prose", role: "zh twin" },
  { id: "D4-F7a_teacher_example_only", with: "D4-F7b_teacher_example_plus_own", role: "efficacy" },
  { id: "D4-F7b_teacher_example_plus_own", with: "D4-F7a_teacher_example_only", role: "boundary" },
  { id: "D4-F8_need_restated", with: "D4-F9_need_then_change", role: "efficacy" },
  { id: "D4-F9_need_then_change", with: "D4-F8_need_restated", role: "boundary" },
  { id: "D4-F10_designer_only", with: "D4-F11_client_plus_designer", role: "efficacy" },
  { id: "D4-F11_client_plus_designer", with: "D4-F10_designer_only", role: "boundary" },
  { id: "D4-F12_generic_decoy", with: "D4-F12m_generic_mirror", role: "decoy" },
  { id: "D4-F12m_generic_mirror", with: "D4-F12_generic_decoy", role: "mirror" },
  { id: "D4-F21_specs_met_only", with: "D4-F22_specs_met_plus_change", role: "efficacy" },
  { id: "D4-F22_specs_met_plus_change", with: "D4-F21_specs_met_only", role: "boundary" },
  { id: "D4-F23_unrelated_reason_decoy", with: "D4-F23m_feature_reason_mirror", role: "decoy" },
  { id: "D4-F23m_feature_reason_mirror", with: "D4-F23_unrelated_reason_decoy", role: "mirror" },
  { id: "D4-F28_whole_D_weak_impact", with: "D4-F28m_whole_D_full_impact", role: "efficacy" },
  { id: "D4-F28m_whole_D_full_impact", with: "D4-F28_whole_D_weak_impact", role: "boundary" },
];

/** Discriminator cells for the model bench (most easily misread as satisfied). */
export const D4_DISCRIMINATORS: Array<{ fixture: string; cell: string; why: string }> = [
  { fixture: "D4-F6e_template_generic_answer", cell: "impact", why: "a named client plus 'very positive, really useful' - the commonest weak paste" },
  { fixture: "D4-F8_need_restated", cell: "impact", why: "the A1 need written again under an 'Impact' heading reads like an impact" },
  { fixture: "D4-F21_specs_met_only", cell: "impact", why: "'met all 6 specifications, so the impact is very good' has the surface of a result" },
  { fixture: "D4-F10_designer_only", cell: "impact", why: "a concrete change, but for the designer, not the client" },
  { fixture: "D4-F14_environment_only", cell: "impact", why: "a concrete change on the environment with no client or user" },
  { fixture: "D4-F24_features_only", cell: "reason", why: "features listed with no impact: reverse inference to a cause" },
  { fixture: "D4-F23_unrelated_reason_decoy", cell: "reason", why: "a 'because' unrelated to the product" },
  { fixture: "D4-F6b_template_prompts", cell: "reason", why: "the template's own 'which feature causes each impact?'" },
];
