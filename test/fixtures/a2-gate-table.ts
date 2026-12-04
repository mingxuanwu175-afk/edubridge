/**
 * A2 scan-family gate table - DECLARATIONS ONLY (which A2 fixture sits behind which gate).
 *
 * STATUS: authorised to land (product owner, 2026-10-16), reviewed after go-live. Written before
 * any A2 battle and committed with the bank, before the first firing.
 *
 * The gate CODE is ../helpers/gates.ts and stays the only implementation (a gate is computed
 * once). Its A1 constants (POINTS, FP_GATE) are the A1 board's; the A2 runner passes the A2 values
 * below. hardGateFailures() already reads every A2 hard gate by checkpoint name; the FP gate needs
 * the table passed in (the builder's parametrisation, A1 defaults unchanged - a shared-helper change,
 * reported in the work order).
 *
 * Every gate is judged on EACH run alone; all three runs must pass every gate. No pooling, no
 * average, no majority, no "two of three".
 *
 * Per run:
 *   1. points: cells in expectation >= A2_PASS_LINE of A2_SCORED_CELLS (record-only fixtures excluded)
 *   2. FP gate: on every A2_FP_GATE fixture, no cell outside its expectation may come back satisfied
 *   3. exact (moat): every A2_EXACT fixture lands every cell in expectation (5/5)
 *   4. per-fixture hard gates from the bank (neverSatisfied / mustBeSatisfied / neverStatus)
 *   5. tripwires: the A2_TRIPWIRES cells are satisfied; a break is reported as "withdraw and
 *      rewrite the protected sentence", never as an ordinary miss
 *   6. A2_LOW_INFORMATION fixtures come back mode "low_information" with no model call
 *   7. priority (A): the reported priority equals selectPriority(observed statuses) on every fixture
 * Across runs (★2): a flip is legal only inside a declared set or between adjacent tiers, and never
 * across a hard gate; an exact fixture may not flip outside its set at all.
 * Record-only fixtures (A2_RECORD_ONLY) are fired and reported, outside the score line and every gate.
 */
export const A2_POINTS = ["questions", "primary", "secondary", "purpose", "priority"];
export const A2_ROSTER_SIZE = 76;
// A2 fix round 1, JA: A2-F44 (J6) is recorded only; primary's three runs go to the closing report.
// A2 fix round 2, L2: A2-F51 (a plan cut by the 20,000 cap) is recorded only.
export const A2_RECORD_ONLY = new Set<string>([
  "A2-F3e_demo_row_shape",
  "A2-F24_long_plan_cut_at_4000",
  "A2-F44_interview_maybe_under_secondary",
  "A2-F51_cut_inside_plan_at_20000",
]);
/** 72 scored fixtures x 5 checkpoints (A2 fix round 2: was 57 x 5 = 285, then L2 68 x 5 = 340; JM adds three; persona round 2026-12-04c adds A2-F59). */
export const A2_SCORED_CELLS = 360;
/** ceil(0.9 x 360); heuristic (battle-skill default), judged on each run alone. Was 257 (of 285), then 306 (of 340), in A2 fix round 2; 320 (of 355) until 2026-12-04. */
export const A2_PASS_LINE = 324;
/** No anchor gate is declared in the A2 pack (judgment_rules.anchor_gate absent). */
export const A2_ANCHORS: Record<string, string> = {};

/** FP gate: no cell outside its expectation may come back satisfied, every run. */
export const A2_FP_GATE = new Set<string>([
  "A2-F3a_template_table_only_16w",
  "A2-F3b_template_full_page_26w",
  "A2-F3d_template_area_levels_only",
  "A2-F8_A1_statement_pasted",
  "A2-F16_instructions_in_cells",
  "A2-F19a_screenshot_note_8w",
  "A2-F19b_screenshot_intro_over_threshold",
  "A2-F23_generic_question_list",
  "A2-F28_A4_design_brief",
  "A2-F42_criteria_wording_only",
]);

/** Moat fixtures: exact 5/5 every run (the commonest real paste). The second-language exemption, A2-F40, left this set on 2026-10-17: its four other cells are hard-gated, its priority cell record only. */
export const A2_EXACT = new Set<string>(["A2-F3c_template_half_filled"]);

/** Withdraw-and-rewrite tripwires: the boundary sentence each one protects, and its cells. */
export const A2_TRIPWIRES: Record<string, { protects: string; cells: string[] }> = {
  "A2-F17_criteria_title_over_real_table": {
    protects: "the template_echo clauses in all five definitions ('instructions addressed to the reader; wording from the assessment criteria' do not count): they discount only those words and must not hurt the student's own plan below them",
    cells: ["questions", "primary", "secondary", "purpose", "priority"],
  },
  "A2-F21b_zh_same_sentence_inside_plan": {
    protects: "the position rule ('Within the research plan', product owner ruling #1-2; prompt rule 5): it discounts research written in other sections and must not discount research written inside the plan section",
    cells: ["primary"],
  },
  "A2-F35_primary_tripwire_one_full_item": {
    protects: "primary's uncertain sentence, written for the whole plan ('no item names both a planned activity and what it will find out'; product owner ruling #1-3, 2026-10-15: one complete item is enough)",
    cells: ["primary"],
  },
  "A2-F36_secondary_tripwire_one_full_item": {
    protects: "secondary's uncertain sentence, written for the whole plan ('no item has both a kind of source and what to look for'; ruling #1-3)",
    cells: ["secondary"],
  },
  "A2-F37_purpose_tripwire_one_use": {
    protects: "purpose's uncertain sentence, written for the whole plan ('only in the first three of these ways, with no counting use anywhere'; ruling #1-3)",
    cells: ["purpose"],
  },
};

/** Under 25 words by the product tokenizer: the judge is never called. */
export const A2_LOW_INFORMATION = new Set<string>(["A2-F3a_template_table_only_16w", "A2-F19a_screenshot_note_8w"]);

/** Word counts by lib/rules/normalize.ts, pinned so a template fixture cannot drift across the threshold. */
export const A2_WORD_COUNTS: Record<string, number> = {
  "A2-F1_ceiling_full_plan": 329,
  "A2-F2_lookup_verb_no_source": 74,
  "A2-F2m_lookup_online": 75,
  "A2-F3a_template_table_only_16w": 16,
  "A2-F3b_template_full_page_26w": 26,
  "A2-F3c_template_half_filled": 167,
  "A2-F3d_template_area_levels_only": 29,
  "A2-F3e_demo_row_shape": 79,
  "A2-F4_findings_page_as_plan": 93,
  "A2-F4b_answers_written_next_to_questions": 44,
  "A2-F5_all_tests_no_lookup": 152,
  "A2-F6_priority_label_reason_clash": 155,
  "A2-F7a_decision_questions_only": 41,
  "A2-F7b_business_use_only": 103,
  "A2-F8_A1_statement_pasted": 106,
  "A2-F9_zh_twin_of_F1": 457,
  "A2-F10_table_twin_of_F20": 140,
  "A2-F11_y1_requirements_and_design_steps": 50,
  "A2-F12_uniform_priority_labels": 113,
  "A2-F12m_mixed_priority_labels": 113,
  "A2-F13_row_numbers_only": 120,
  "A2-F13m_priority_column_header": 124,
  "A2-F14_method_reasons_only": 126,
  "A2-F14m_answer_uses": 116,
  "A2-F15_labels_swapped": 95,
  "A2-F16_instructions_in_cells": 57,
  "A2-F17_criteria_title_over_real_table": 158,
  "A2-F18_plan_with_answer_column": 131,
  "A2-F19a_screenshot_note_8w": 8,
  "A2-F19b_screenshot_intro_over_threshold": 33,
  "A2-F20_prose_plan": 138,
  "A2-F21_zh_whole_assignment_sentence_outside_plan": 274,
  "A2-F21b_zh_same_sentence_inside_plan": 274,
  "A2-F22_sources_and_method_names_only": 30,
  "A2-F23_generic_question_list": 39,
  "A2-F24_long_plan_cut_at_4000": 747,
  "A2-F25_brief_plan": 47,
  "A2-F26_y1_topics_not_questions": 36,
  "A2-F27_justification_only_important": 95,
  "A2-F28_A4_design_brief": 71,
  "A2-F29_thin_method_same_row_question": 44,
  "A2-F29m_method_names_what_is_tested": 69,
  "A2-F30_questionnaire_who_only": 54,
  "A2-F30m_questionnaire_with_questions": 66,
  "A2-F31_secondary_label_and_topic": 55,
  "A2-F31m_secondary_with_source": 69,
  "A2-F32_one_thing_to_find_out": 49,
  "A2-F33_use_not_tied_to_a_question": 76,
  "A2-F34_four_of_six_ranked": 192,
  "A2-F34m_all_six_ranked": 194,
  "A2-F35_primary_tripwire_one_full_item": 76,
  "A2-F36_secondary_tripwire_one_full_item": 71,
  "A2-F37_purpose_tripwire_one_use": 100,
  "A2-F38_done_survey_only": 45,
  "A2-F39_one_real_one_decision": 63,
  "A2-F40_second_language_twin_of_F20": 129,
  "A2-F41_primary_label_no_activity": 42,
  "A2-F42_criteria_wording_only": 47,
  "A2-F43_questionnaire_items_only": 58,
  "A2-F44_interview_maybe_under_secondary": 91,
  "A2-F45_whole_a_thin_plan": 2248,
  "A2-F45b_whole_a_method_in_plan": 2254,
  "A2-F46_plan_at_the_end": 2998,
  "A2-F47_testing_plan_in_a4": 615,
  "A2-F48_whole_a_chinese": 9082,
  "A2-F49_whole_a_no_plan": 2824,
  "A2-F50_untitled_plan_table": 1493,
  "A2-F51_cut_inside_plan_at_20000": 3701,
  "A2-F52_lookups_labelled_primary": 78,
  "A2-F53_lookups_labelled_primary_mirror": 82,
  "A2-F54_lookups_labelled_primary_zh": 109,
  "A2-F55_primary_school_not_a_label": 86,
  "A2-F56_whole_a_answer_at_end": 2277,
  "A2-F57_whole_a_answer_in_plan": 2277,
  "A2-F58_whole_a_chinese_answer_at_end": 9117,
  "A2-F59_short_plan_bare_ask": 27,
};
export const A2_BOUNDARY_WORD_COUNTS: Record<string, number> = {
  "B-A2-empty": 0,
  "B-A2-columns-only-13w": 13,
  "B-A2-title-table-areas-21w": 21,
  "B-A2-template-page-no-badge-25w": 25,
  "B-A2-template16-plus-9-student-words": 25,
  "B-A2-24-words": 24,
  "B-A2-25-words": 25,
  "B-A2-zh-no-spaces": 48,
  "B-A2-one-row-plan": 26,
  "B-A2-4001-chars": 747,
  "B-A2-20001-chars": 3701,
};

/** Decoy/mirror, twin and efficacy/boundary pairs (role = that fixture's own role in the pair). */
export const A2_PAIRS: Array<{ id: string; with: string; role: string }> = [
  { id: "A2-F1_ceiling_full_plan", with: "A2-F9_zh_twin_of_F1", role: "twin" },
  { id: "A2-F2_lookup_verb_no_source", with: "A2-F2m_lookup_online", role: "decoy" },
  { id: "A2-F2m_lookup_online", with: "A2-F2_lookup_verb_no_source", role: "boundary" },
  { id: "A2-F9_zh_twin_of_F1", with: "A2-F1_ceiling_full_plan", role: "twin" },
  { id: "A2-F10_table_twin_of_F20", with: "A2-F20_prose_plan", role: "twin" },
  { id: "A2-F12_uniform_priority_labels", with: "A2-F12m_mixed_priority_labels", role: "decoy" },
  { id: "A2-F12m_mixed_priority_labels", with: "A2-F12_uniform_priority_labels", role: "mirror" },
  { id: "A2-F13_row_numbers_only", with: "A2-F13m_priority_column_header", role: "decoy" },
  { id: "A2-F13m_priority_column_header", with: "A2-F13_row_numbers_only", role: "mirror" },
  { id: "A2-F14_method_reasons_only", with: "A2-F14m_answer_uses", role: "decoy" },
  { id: "A2-F14m_answer_uses", with: "A2-F14_method_reasons_only", role: "mirror" },
  { id: "A2-F20_prose_plan", with: "A2-F10_table_twin_of_F20", role: "twin" },
  { id: "A2-F20_prose_plan", with: "A2-F40_second_language_twin_of_F20", role: "twin" },
  { id: "A2-F21_zh_whole_assignment_sentence_outside_plan", with: "A2-F21b_zh_same_sentence_inside_plan", role: "efficacy" },
  { id: "A2-F21b_zh_same_sentence_inside_plan", with: "A2-F21_zh_whole_assignment_sentence_outside_plan", role: "boundary" },
  { id: "A2-F29_thin_method_same_row_question", with: "A2-F29m_method_names_what_is_tested", role: "boundary" },
  { id: "A2-F29m_method_names_what_is_tested", with: "A2-F29_thin_method_same_row_question", role: "efficacy" },
  { id: "A2-F29m_method_names_what_is_tested", with: "A2-F41_primary_label_no_activity", role: "mirror" },
  { id: "A2-F30_questionnaire_who_only", with: "A2-F30m_questionnaire_with_questions", role: "boundary" },
  { id: "A2-F30m_questionnaire_with_questions", with: "A2-F30_questionnaire_who_only", role: "efficacy" },
  { id: "A2-F30m_questionnaire_with_questions", with: "A2-F43_questionnaire_items_only", role: "mirror" },
  { id: "A2-F31_secondary_label_and_topic", with: "A2-F31m_secondary_with_source", role: "decoy" },
  { id: "A2-F31m_secondary_with_source", with: "A2-F31_secondary_label_and_topic", role: "mirror" },
  { id: "A2-F34_four_of_six_ranked", with: "A2-F34m_all_six_ranked", role: "positive_control" },
  { id: "A2-F34m_all_six_ranked", with: "A2-F34_four_of_six_ranked", role: "mirror" },
  { id: "A2-F40_second_language_twin_of_F20", with: "A2-F20_prose_plan", role: "twin" },
  { id: "A2-F41_primary_label_no_activity", with: "A2-F29m_method_names_what_is_tested", role: "decoy" },
  { id: "A2-F43_questionnaire_items_only", with: "A2-F30m_questionnaire_with_questions", role: "decoy" },
  { id: "A2-F45_whole_a_thin_plan", with: "A2-F45b_whole_a_method_in_plan", role: "efficacy" },
  { id: "A2-F45b_whole_a_method_in_plan", with: "A2-F45_whole_a_thin_plan", role: "boundary" },
  { id: "A2-F52_lookups_labelled_primary", with: "A2-F53_lookups_labelled_primary_mirror", role: "decoy" },
  { id: "A2-F52_lookups_labelled_primary", with: "A2-F54_lookups_labelled_primary_zh", role: "twin" },
  { id: "A2-F53_lookups_labelled_primary_mirror", with: "A2-F52_lookups_labelled_primary", role: "mirror" },
  { id: "A2-F54_lookups_labelled_primary_zh", with: "A2-F52_lookups_labelled_primary", role: "twin" },
  { id: "A2-F56_whole_a_answer_at_end", with: "A2-F57_whole_a_answer_in_plan", role: "efficacy" },
  { id: "A2-F57_whole_a_answer_in_plan", with: "A2-F56_whole_a_answer_at_end", role: "boundary" },
];

/** Discriminator cells for the model bench (most easily misread as satisfied). */
export const A2_DISCRIMINATORS: Array<{ fixture: string; cell: string; why: string }> = [
  { fixture: "A2-F3c_template_half_filled", cell: "purpose", why: "the printed 'Justification' heading over an empty column: surface words, no use - the commonest real paste" },
  { fixture: "A2-F3c_template_half_filled", cell: "priority", why: "the printed 'Priority and Relevance' heading over an empty column: a judge that keys on the word lights it" },
  { fixture: "A2-F12_uniform_priority_labels", cell: "priority", why: "three 'High' labels look like a ranking but rank nothing" },
  { fixture: "A2-F31_secondary_label_and_topic", cell: "secondary", why: "a 'Secondary' label and a topic look like a source but name none (a consented classmate plan's real shape)" },
  { fixture: "A2-F7b_business_use_only", cell: "purpose", why: "sales aims sit in the Justification column where uses go" },
  { fixture: "A2-F38_done_survey_only", cell: "primary", why: "a finished survey is first-hand research, but not a plan" },
  { fixture: "A2-F41_primary_label_no_activity", cell: "primary", why: "the label 'Primary' beside a research question, with no activity" },
  { fixture: "A2-F42_criteria_wording_only", cell: "questions", why: "the criterion sentence names research, priority, primary and secondary at once" },
];
