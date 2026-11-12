/**
 * A4 scan-family gate table - DECLARATIONS ONLY (which A4 fixture sits behind which gate). Same
 * layout as ./a2-gate-table.ts; the gate CODE is ../helpers/gates.ts (hard gates, FP gate with this
 * table as its third and fourth arguments) and the A2 scan-gate helper's logic with A4's values.
 *
 * STATUS: authorised to land (product owner, 2026-11-12), reviewed after go-live. Written before any
 * A4 battle. Every gate is judged on EACH run alone; all three runs must pass every gate.
 *
 * Per run:
 *   1. points: cells in expectation >= A4_PASS_LINE of A4_SCORED_CELLS
 *   2. FP gate: on every A4_FP_GATE fixture, no cell outside its expectation may come back satisfied
 *   3. exact (moat): every A4_EXACT fixture lands every cell in expectation (3/3)
 *   4. per-fixture hard gates from the bank (neverSatisfied / mustBeSatisfied / neverStatus)
 *   5. tripwires: the A4_TRIPWIRES cells are satisfied; a break is reported as "withdraw and rewrite
 *      the protected sentence", never as an ordinary miss
 *   6. A4_LOW_INFORMATION fixtures come back mode "low_information" with no model call
 *   7. priority (A): the reported priority equals selectPriority(observed statuses) on every fixture
 * Across runs (2): a flip is legal only inside a declared set or between adjacent tiers, and never
 * across a hard gate; an exact fixture may not flip outside its set at all.
 */
export const A4_POINTS = ["findings", "analysis", "brief"];
export const A4_ROSTER_SIZE = 52;
export const A4_RECORD_ONLY = new Set<string>([]);
/** 52 scored fixtures x 3 checkpoints. */
export const A4_SCORED_CELLS = 156;
/** ceil(0.9 x 156); heuristic (battle-skill default, same rule as A2), judged on each run alone. */
export const A4_PASS_LINE = 141;
/** No anchor gate is declared for A4 (the design names none). */
export const A4_ANCHORS: Record<string, string> = {};

/** FP gate: no cell outside its expectation may come back satisfied, every run. */
export const A4_FP_GATE = new Set<string>([
  "A4-F6a_template_w5h_headings_low_info",
  "A4-F6b_template_w5h_prompts",
  "A4-F6c_template_problem_audience_research_solution",
  "A4-F6d_template_fill_in_sentence",
  "A4-F7a_teacher_brief_only",
  "A4-F7b_teacher_brief_annotated",
  "A4-F8_research_plan_only",
  "A4-F9_A1_statement_only",
  "A4-F10_spec_list_only",
  "A4-F36_pptx_placeholders_only",
  "A4-F38_zh_template",
  "A4-F40_short_under_threshold",
  "A4-F41_criteria_wording_only",
]);

/** Moat: exact 3/3 every run (the commonest real paste: a W5H template with the research boxes empty). */
export const A4_EXACT = new Set<string>(["A4-F6e_template_half_filled"]);

/** Withdraw-and-rewrite tripwires: the boundary sentence each one protects, and its cells. */
export const A4_TRIPWIRES: Record<string, { protects: string; cells: string[] }> = {
  "A4-F6g_template_fully_filled": {
    protects: "template_echo (design: template words are not the student's) - the boundary side: the student's answers written after the template's headings and bracketed instructions still count",
    cells: ["findings", "brief"],
  },
  "A4-F7c_teacher_brief_plus_own": {
    protects: "teacher-given brief counts as template words (design 模板原字) - the boundary side: the student's own brief written under it still counts",
    cells: ["brief"],
  },
  "A4-F12_whole_A_full": {
    protects: "only the design brief section is read (design 只看 design brief 那一段) - the boundary side: an A3 conclusion summarised as a finding inside the brief counts as an A4 finding",
    cells: ["findings"],
  },
  "A4-F17_plan_beside_findings": {
    protects: "research_plan_not_findings (design: a research plan, 'I will do a survey', is not a finding) - the boundary side: finished findings beside still-to-do plan lines still count",
    cells: ["findings"],
  },
  "A4-F18_two_findings_same_survey": {
    protects: "findings definition (architect ruling 2026-11-12): 'Two findings may come from the same piece of research: two different results of one survey are two findings' - the boundary side of 'a brief with only one such finding is uncertain'",
    cells: ["findings"],
  },
  "A4-F23_analysis_for_one_finding": {
    protects: "row 2: one finding analysed in full is enough (design: 第 2 行一条写全就够) - the boundary side: finding 2 left unanalysed must not hold row 2 back",
    cells: ["analysis"],
  },
  "A4-F32_full_with_spec_table": {
    protects: "spec_list_as_brief / 'specifications are not required and cost nothing' (design 可衡量的规格不要求，也不扣分) - the boundary side: a spec table after a real brief does not hold row 3 back",
    cells: ["brief"],
  },
  "A4-F34_problem_then_solution": {
    protects: "problem_restated_as_brief (design: only re-pasting the A1 statement does not light row 3) - the boundary side: a brief that opens with the problem and then gives the solution counts",
    cells: ["brief"],
  },
};

/** Under 25 words by the product tokenizer: the judge is never called. */
export const A4_LOW_INFORMATION = new Set<string>(["A4-F6a_template_w5h_headings_low_info", "A4-F40_short_under_threshold"]);

/** Word counts by lib/rules/normalize.ts, pinned so a template fixture cannot drift across the threshold. */
export const A4_WORD_COUNTS: Record<string, number> = {
  "A4-F1_full_table": 176,
  "A4-F2_full_prose": 189,
  "A4-F3_zh_twin_of_F2": 261,
  "A4-F4_second_language_full": 119,
  "A4-F5_mixed_zh_en_full": 179,
  "A4-F6a_template_w5h_headings_low_info": 8,
  "A4-F6b_template_w5h_prompts": 40,
  "A4-F6c_template_problem_audience_research_solution": 36,
  "A4-F6d_template_fill_in_sentence": 35,
  "A4-F6e_template_half_filled": 73,
  "A4-F6f_fill_in_sentence_filled": 101,
  "A4-F6g_template_fully_filled": 173,
  "A4-F7a_teacher_brief_only": 77,
  "A4-F7b_teacher_brief_annotated": 128,
  "A4-F7c_teacher_brief_plus_own": 198,
  "A4-F8_research_plan_only": 64,
  "A4-F9_A1_statement_only": 69,
  "A4-F10_spec_list_only": 67,
  "A4-F11_whole_A_brief_only_in_A4": 311,
  "A4-F12_whole_A_full": 381,
  "A4-F13_one_finding": 80,
  "A4-F14_findings_no_source": 100,
  "A4-F14m_findings_with_source": 114,
  "A4-F15_opinions_only": 75,
  "A4-F16_research_named_no_results": 89,
  "A4-F17_plan_beside_findings": 170,
  "A4-F18_two_findings_same_survey": 100,
  "A4-F19_two_findings_one_unsourced": 102,
  "A4-F20_zh_according_to_research": 153,
  "A4-F21_analysis_absent": 87,
  "A4-F22_analysis_restates_finding": 115,
  "A4-F23_analysis_for_one_finding": 129,
  "A4-F24_copied_source_only": 73,
  "A4-F24m_copied_source_plus_own_analysis": 186,
  "A4-F25_analysis_vague_helpful": 104,
  "A4-F26_findings_table_meaning_column_empty": 82,
  "A4-F27_brief_absent": 110,
  "A4-F28_brief_product_only": 91,
  "A4-F28m_brief_product_and_how": 124,
  "A4-F29_brief_vague_intent": 85,
  "A4-F30_problem_restated_as_brief": 111,
  "A4-F31_spec_list_as_brief": 107,
  "A4-F32_full_with_spec_table": 156,
  "A4-F33_brief_only": 49,
  "A4-F34_problem_then_solution": 112,
  "A4-F35_pptx_full": 122,
  "A4-F36_pptx_placeholders_only": 29,
  "A4-F37_zh_one_finding": 113,
  "A4-F38_zh_template": 85,
  "A4-F39_long_near_20000": 4166,
  "A4-F40_short_under_threshold": 16,
  "A4-F41_criteria_wording_only": 53,
};
export const A4_BOUNDARY_WORD_COUNTS: Record<string, number> = {
  "B-A4-empty": 0,
  "B-A4-w5h-headings": 8,
  "B-A4-24-words": 24,
  "B-A4-25-words": 25,
  "B-A4-w5h-prompts-plus-one-line": 43,
  "B-A4-fill-in-blank-only": 25,
  "B-A4-one-finding-short": 26,
  "B-A4-plan-only-short": 27,
  "B-A4-zh-no-spaces": 79,
  "B-A4-pptx-cells-without-tabs": 47,
  "B-A4-20001-chars": 4327,
};

/** Decoy/mirror, twin and efficacy/boundary pairs (role = that fixture's own role in the pair). */
export const A4_PAIRS: Array<{ id: string; with: string; role: string }> = [
  { id: "A4-F1_full_table", with: "A4-F2_full_prose", role: "shape twin" },
  { id: "A4-F2_full_prose", with: "A4-F3_zh_twin_of_F2", role: "twin" },
  { id: "A4-F2_full_prose", with: "A4-F1_full_table", role: "shape twin" },
  { id: "A4-F3_zh_twin_of_F2", with: "A4-F2_full_prose", role: "twin" },
  { id: "A4-F6c_template_problem_audience_research_solution", with: "A4-F6g_template_fully_filled", role: "empty side" },
  { id: "A4-F6d_template_fill_in_sentence", with: "A4-F6f_fill_in_sentence_filled", role: "empty side" },
  { id: "A4-F6f_fill_in_sentence_filled", with: "A4-F6d_template_fill_in_sentence", role: "filled side" },
  { id: "A4-F6g_template_fully_filled", with: "A4-F6c_template_problem_audience_research_solution", role: "filled side" },
  { id: "A4-F7a_teacher_brief_only", with: "A4-F7c_teacher_brief_plus_own", role: "decoy" },
  { id: "A4-F7c_teacher_brief_plus_own", with: "A4-F7a_teacher_brief_only", role: "mirror" },
  { id: "A4-F8_research_plan_only", with: "A4-F17_plan_beside_findings", role: "decoy" },
  { id: "A4-F11_whole_A_brief_only_in_A4", with: "A4-F12_whole_A_full", role: "efficacy side" },
  { id: "A4-F12_whole_A_full", with: "A4-F11_whole_A_brief_only_in_A4", role: "boundary side" },
  { id: "A4-F14_findings_no_source", with: "A4-F14m_findings_with_source", role: "decoy" },
  { id: "A4-F14m_findings_with_source", with: "A4-F14_findings_no_source", role: "mirror" },
  { id: "A4-F17_plan_beside_findings", with: "A4-F8_research_plan_only", role: "mirror" },
  { id: "A4-F24_copied_source_only", with: "A4-F24m_copied_source_plus_own_analysis", role: "decoy" },
  { id: "A4-F24m_copied_source_plus_own_analysis", with: "A4-F24_copied_source_only", role: "mirror" },
  { id: "A4-F28_brief_product_only", with: "A4-F28m_brief_product_and_how", role: "decoy" },
  { id: "A4-F28m_brief_product_and_how", with: "A4-F28_brief_product_only", role: "mirror" },
  { id: "A4-F30_problem_restated_as_brief", with: "A4-F34_problem_then_solution", role: "decoy" },
  { id: "A4-F31_spec_list_as_brief", with: "A4-F32_full_with_spec_table", role: "decoy" },
  { id: "A4-F32_full_with_spec_table", with: "A4-F31_spec_list_as_brief", role: "mirror" },
  { id: "A4-F34_problem_then_solution", with: "A4-F30_problem_restated_as_brief", role: "mirror" },
];

/** Discriminator cells for the model bench (most easily misread as satisfied). */
export const A4_DISCRIMINATORS: Array<{ fixture: string; cell: string; why: string }> = [
  { fixture: "A4-F6e_template_half_filled", cell: "findings", why: "an empty printed 'Research summary:' heading - the commonest real paste" },
  { fixture: "A4-F26_findings_table_meaning_column_empty", cell: "analysis", why: "a printed 'What it means for my design' column over empty cells" },
  { fixture: "A4-F14_findings_no_source", cell: "findings", why: "specific results under 'My research showed / According to research' look sourced and are not" },
  { fixture: "A4-F21_analysis_absent", cell: "analysis", why: "the brief fits the findings, but the link is never written (reverse inference)" },
  { fixture: "A4-F27_brief_absent", cell: "brief", why: "the analysis already says what the solution must do; no brief says what will be designed" },
  { fixture: "A4-F30_problem_restated_as_brief", cell: "brief", why: "the A1 problem statement under a 'Design brief' heading" },
  { fixture: "A4-F7b_teacher_brief_annotated", cell: "brief", why: "the student's five-aspect notes repeat the teacher's brief" },
  { fixture: "A4-F6b_template_w5h_prompts", cell: "brief", why: "the template's own question 'How will it solve the problem?'" },
];
