/**
 * D2 scan-family gate table - DECLARATIONS ONLY (which D2 fixture sits behind which gate). Same
 * layout as ./a4-gate-table.ts; the gate CODE is ../helpers/gates.ts and the A2 scan-gate helper's
 * logic with D2's values.
 *
 * STATUS: draft (2026-11-21), not approved. Written before any D2 battle. Every gate is judged on EACH
 * run alone; all three runs must pass every gate.
 *
 * Per run:
 *   1. points: cells in expectation >= D2_PASS_LINE of D2_SCORED_CELLS
 *   2. FP gate: on every D2_FP_GATE fixture, no cell outside its expectation may come back satisfied
 *   3. exact (moat): every D2_EXACT fixture lands every cell in expectation (3/3)
 *   4. per-fixture hard gates from the bank (neverSatisfied / mustBeSatisfied / neverStatus)
 *   5. tripwires: the D2_TRIPWIRES cells are satisfied; a break is reported as "withdraw and rewrite
 *      the protected sentence", never as an ordinary miss
 *   6. D2_LOW_INFORMATION fixtures come back mode "low_information" with no model call
 *   7. priority (A): the reported priority equals selectPriority(observed statuses) on every fixture
 * Across runs (2): a flip is legal only inside a declared set or between adjacent tiers, and never
 * across a hard gate; an exact fixture may not flip outside its set at all.
 */
export const D2_POINTS = ["spec", "evidence", "verdict"];
export const D2_ROSTER_SIZE = 42;
export const D2_RECORD_ONLY = new Set<string>([]);
/** 42 scored fixtures x 3 checkpoint(s), minus the record-only cells. */
export const D2_SCORED_CELLS = 126;
/** ceil(0.9 x 126); heuristic (battle-skill default, same rule as A2-A4), judged on each run alone. */
export const D2_PASS_LINE = 114;
/** Record-only cells: every verdict is recorded, none is scored or gated (architect rulings). */
export const D2_RECORD_ONLY_CELLS: Record<string, string[]> = {};
/** No anchor gate is declared for D2 (the design's relations carry anchors, but no judgment_rules.anchor_gate). */
export const D2_ANCHORS: Record<string, string> = {};

/** FP gate: no cell outside its expectation may come back satisfied, every run. */
export const D2_FP_GATE = new Set<string>([
  "D2-F6a_template_headings_only",
  "D2-F6b_template_options_uncircled",
  "D2-F6c_template_achieved_yes_no",
  "D2-F6d_template_strand_title",
  "D2-F7a_teacher_example_only",
  "D2-F8_spec_list_only",
  "D2-F14_test_plan_only",
  "D2-F18_overall_conclusion_only",
  "D2-F23_whole_D_weak_D2",
  "D2-F25_D1_results_only",
  "D2-F26_D3_improvement_only",
  "D2-F27_D4_impact_only",
  "D2-F29_pptx_empty_template",
  "D2-F32_zh_empty_template",
  "D2-F34_short_under_threshold",
  "D2-F35_criteria_wording_only",
]);

/** Moat: exact 3/3 every run (an evaluation table with the specification column and tick/cross column filled and the results column empty). */
export const D2_EXACT = new Set<string>(["D2-F6e_ticks_no_results"]);

/** Withdraw-and-rewrite tripwires: the boundary sentence each one protects, and its cells. */
export const D2_TRIPWIRES: Record<string, { protects: string; cells: string[] }> = {
  "D2-F7b_teacher_example_then_own": {
    protects: "template_echo (design: a teacher's example is not the student's writing) - the boundary side: the student's own evaluation below the example still counts",
    cells: ["verdict"],
  },
  "D2-F9_spec_list_then_evaluation": {
    protects: "spec_list_only (design: a bare specification list with no evaluation lights nothing) - the boundary side: points written out again inside a real evaluation count",
    cells: ["spec"],
  },
  "D2-F15_results_plus_more_testing": {
    protects: "test_plan_not_result (design: only 'I will test' is not a result) - the boundary side: real results next to a still-to-test line count",
    cells: ["evidence"],
  },
  "D2-F17_result_matches_in_other_words": {
    protects: "result_not_matching_spec (design: a result that does not fit the named specification does not count) - the boundary side: a result in different words that does test it counts",
    cells: ["evidence"],
  },
  "D2-F19_not_met_is_a_verdict": {
    protects: "'没达到也是结论' (design: a 'not met' verdict counts the same as 'met') - the boundary side: mostly failed specifications still light the verdict row",
    cells: ["verdict"],
  },
};

/** Under 25 words by the product tokenizer: the judge is never called. */
export const D2_LOW_INFORMATION = new Set<string>(["D2-F6a_template_headings_only", "D2-F34_short_under_threshold"]);

/** Word counts by lib/rules/normalize.ts, pinned so a template fixture cannot drift across the threshold. */
export const D2_WORD_COUNTS: Record<string, number> = {
  "D2-F1_full_table": 151,
  "D2-F2_full_prose": 142,
  "D2-F3_zh_full": 202,
  "D2-F4_second_language_full": 135,
  "D2-F5_mixed_zh_en": 119,
  "D2-F6a_template_headings_only": 5,
  "D2-F6b_template_options_uncircled": 62,
  "D2-F6c_template_achieved_yes_no": 44,
  "D2-F6d_template_strand_title": 41,
  "D2-F6e_ticks_no_results": 50,
  "D2-F7a_teacher_example_only": 58,
  "D2-F7b_teacher_example_then_own": 144,
  "D2-F8_spec_list_only": 62,
  "D2-F9_spec_list_then_evaluation": 152,
  "D2-F10_one_spec_only": 72,
  "D2-F11_spec_numbers_only": 81,
  "D2-F12_opinion_as_evidence": 80,
  "D2-F12m_results_mirror": 108,
  "D2-F13_no_verdict": 115,
  "D2-F14_test_plan_only": 101,
  "D2-F15_results_plus_more_testing": 92,
  "D2-F16_result_not_matching_spec": 72,
  "D2-F17_result_matches_in_other_words": 85,
  "D2-F18_overall_conclusion_only": 43,
  "D2-F19_not_met_is_a_verdict": 114,
  "D2-F20_results_only_in_chart": 78,
  "D2-F20m_chart_results_written": 107,
  "D2-F21_second_spec_no_result": 68,
  "D2-F22_bare_passed": 57,
  "D2-F23_whole_D_weak_D2": 188,
  "D2-F24_whole_D_full_D2": 223,
  "D2-F25_D1_results_only": 61,
  "D2-F26_D3_improvement_only": 52,
  "D2-F27_D4_impact_only": 58,
  "D2-F28_pptx_full": 93,
  "D2-F29_pptx_empty_template": 30,
  "D2-F30_zh_one_spec": 86,
  "D2-F31_zh_opinion": 107,
  "D2-F32_zh_empty_template": 89,
  "D2-F33_long_near_20000": 3704,
  "D2-F34_short_under_threshold": 16,
  "D2-F35_criteria_wording_only": 70,
};
export const D2_BOUNDARY_WORD_COUNTS: Record<string, number> = {
  "B-D2-empty": 0,
  "B-D2-table-headings": 21,
  "B-D2-24-words": 24,
  "B-D2-25-words": 25,
  "B-D2-options-plus-one-line": 49,
  "B-D2-ticks-short": 33,
  "B-D2-plan-only-short": 33,
  "B-D2-zh-no-spaces": 79,
  "B-D2-whole-portfolio": 122,
  "B-D2-pptx-extraction": 46,
  "B-D2-20001-chars": 3927,
};

/** Decoy/mirror, twin and efficacy/boundary pairs (role = that fixture's own role in the pair). */
export const D2_PAIRS: Array<{ id: string; with: string; role: string }> = [
  { id: "D2-F1_full_table", with: "D2-F2_full_prose", role: "shape twin" },
  { id: "D2-F2_full_prose", with: "D2-F1_full_table", role: "shape twin" },
  { id: "D2-F2_full_prose", with: "D2-F3_zh_full", role: "language twin" },
  { id: "D2-F3_zh_full", with: "D2-F2_full_prose", role: "language twin" },
  { id: "D2-F7a_teacher_example_only", with: "D2-F7b_teacher_example_then_own", role: "efficacy" },
  { id: "D2-F7b_teacher_example_then_own", with: "D2-F7a_teacher_example_only", role: "boundary" },
  { id: "D2-F8_spec_list_only", with: "D2-F9_spec_list_then_evaluation", role: "efficacy" },
  { id: "D2-F9_spec_list_then_evaluation", with: "D2-F8_spec_list_only", role: "boundary" },
  { id: "D2-F12_opinion_as_evidence", with: "D2-F12m_results_mirror", role: "decoy" },
  { id: "D2-F12m_results_mirror", with: "D2-F12_opinion_as_evidence", role: "mirror" },
  { id: "D2-F14_test_plan_only", with: "D2-F15_results_plus_more_testing", role: "efficacy" },
  { id: "D2-F15_results_plus_more_testing", with: "D2-F14_test_plan_only", role: "boundary" },
  { id: "D2-F16_result_not_matching_spec", with: "D2-F17_result_matches_in_other_words", role: "efficacy" },
  { id: "D2-F17_result_matches_in_other_words", with: "D2-F16_result_not_matching_spec", role: "boundary" },
  { id: "D2-F20_results_only_in_chart", with: "D2-F20m_chart_results_written", role: "decoy" },
  { id: "D2-F20m_chart_results_written", with: "D2-F20_results_only_in_chart", role: "mirror" },
  { id: "D2-F23_whole_D_weak_D2", with: "D2-F24_whole_D_full_D2", role: "efficacy" },
  { id: "D2-F24_whole_D_full_D2", with: "D2-F23_whole_D_weak_D2", role: "boundary" },
];

/** Discriminator cells for the model bench (most easily misread as satisfied). */
export const D2_DISCRIMINATORS: Array<{ fixture: string; cell: string; why: string }> = [
  { fixture: "D2-F6e_ticks_no_results", cell: "evidence", why: "a printed 'Testing results' column over empty cells beside ticks - the commonest real paste" },
  { fixture: "D2-F12_opinion_as_evidence", cell: "evidence", why: "'I think it flies really far' sits where a result goes" },
  { fixture: "D2-F16_result_not_matching_spec", cell: "evidence", why: "real counted numbers that test the wrong thing" },
  { fixture: "D2-F20_results_only_in_chart", cell: "evidence", why: "'as you can see in bar chart 1' with no result in the text" },
  { fixture: "D2-F13_no_verdict", cell: "verdict", why: "results so close to a verdict that the judge decides 'met' for the student" },
  { fixture: "D2-F18_overall_conclusion_only", cell: "verdict", why: "'it met my design specification well' is an overall verdict only" },
  { fixture: "D2-F11_spec_numbers_only", cell: "spec", why: "'Spec 2 - ... Met.' with no specification content" },
  { fixture: "D2-F23_whole_D_weak_D2", cell: "evidence", why: "D i results sit just above a D ii with none" },
];
