/**
 * B3 scan-family gate table - DECLARATIONS ONLY (which B3 fixture sits behind which gate). Same
 * layout as ./a4-gate-table.ts; the gate CODE is ../helpers/gates.ts and the A2 scan-gate helper's
 * logic with B3's values.
 *
 * STATUS: draft (2026-11-21), not approved. Written before any B3 battle. Every gate is judged on EACH
 * run alone; all three runs must pass every gate.
 *
 * Per run:
 *   1. points: cells in expectation >= B3_PASS_LINE of B3_SCORED_CELLS
 *   2. FP gate: on every B3_FP_GATE fixture, no cell outside its expectation may come back satisfied
 *   3. exact (moat): every B3_EXACT fixture lands every cell in expectation (3/3)
 *   4. per-fixture hard gates from the bank (neverSatisfied / mustBeSatisfied / neverStatus)
 *   5. tripwires: the B3_TRIPWIRES cells are satisfied; a break is reported as "withdraw and rewrite
 *      the protected sentence", never as an ordinary miss
 *   6. B3_LOW_INFORMATION fixtures come back mode "low_information" with no model call
 *   7. priority (A): the reported priority equals selectPriority(observed statuses) on every fixture
 * Across runs (2): a flip is legal only inside a declared set or between adjacent tiers, and never
 * across a hard gate; an exact fixture may not flip outside its set at all.
 */
export const B3_POINTS = ["chosen", "selection"];
export const B3_ROSTER_SIZE = 39;
export const B3_RECORD_ONLY = new Set<string>([]);
/** 39 scored fixtures x 2 checkpoint(s), minus the record-only cells. */
export const B3_SCORED_CELLS = 78;
/** ceil(0.9 x 78); heuristic (battle-skill default, same rule as A2-A4), judged on each run alone. */
export const B3_PASS_LINE = 71;
/** Record-only cells: every verdict is recorded, none is scored or gated (architect rulings). */
export const B3_RECORD_ONLY_CELLS: Record<string, string[]> = {};
/** No anchor gate is declared for B3 (the design's relations carry anchors, but no judgment_rules.anchor_gate). */
export const B3_ANCHORS: Record<string, string> = {};

/** FP gate: no cell outside its expectation may come back satisfied, every run. */
export const B3_FP_GATE = new Set<string>([
  "B3-F6a_template_headings",
  "B3-F6b_template_fill_in_and_tick",
  "B3-F6c_empty_decision_matrix",
  "B3-F7a_teacher_example_only",
  "B3-F8_which_only_short",
  "B3-F16_undecided",
  "B3-F19_reasons_no_design_named",
  "B3-F20_B2_ideas_only",
  "B3-F21_B1_spec_only",
  "B3-F22_whole_criterion_B_weak_B3",
  "B3-F24_pptx_empty_template",
  "B3-F26_zh_template",
  "B3-F28_short_under_threshold",
  "B3-F29_criteria_wording_only",
]);

/** Moat: exact 3/3 every run (a Final Design template with the chosen design written and the printed Justification box left empty). */
export const B3_EXACT = new Set<string>(["B3-F6d_chosen_written_justification_empty"]);

/** Withdraw-and-rewrite tripwires: the boundary sentence each one protects, and its cells. */
export const B3_TRIPWIRES: Record<string, { protects: string; cells: string[] }> = {
  "B3-F7b_teacher_example_then_own": {
    protects: "template_echo (design: a teacher's example and printed template words are not the student's) - the boundary side: the student's own chosen design under the example still counts",
    cells: ["chosen"],
  },
  "B3-F17_combined_design": {
    protects: "design row 1: a choice may be one idea or several ideas combined into something ('把哪几个构想合成了什么') - the boundary side: a combination counts",
    cells: ["chosen"],
  },
  "B3-F15_one_spec_one_comparison": {
    protects: "design reading 3 and default 2: comparing with other ideas counts as a reason, not as a spec reference - the boundary side: a comparison is one of the two reasons",
    cells: ["selection"],
  },
  "B3-F18b_predicted_against_spec": {
    protects: "evaluation_not_selection (design: test results written into B3 do not light row 2) - the boundary side: reasons that the design is expected to meet the spec, with a later test mentioned, still count",
    cells: ["selection"],
  },
};

/** Under 25 words by the product tokenizer: the judge is never called. */
export const B3_LOW_INFORMATION = new Set<string>(["B3-F6a_template_headings", "B3-F28_short_under_threshold"]);

/** Word counts by lib/rules/normalize.ts, pinned so a template fixture cannot drift across the threshold. */
export const B3_WORD_COUNTS: Record<string, number> = {
  "B3-F1_decision_matrix_plus_sentence": 146,
  "B3-F2_full_prose": 126,
  "B3-F3_zh_full": 174,
  "B3-F4_second_language_full": 94,
  "B3-F5_mixed_zh_en": 101,
  "B3-F6a_template_headings": 5,
  "B3-F6b_template_fill_in_and_tick": 45,
  "B3-F6c_empty_decision_matrix": 46,
  "B3-F6d_chosen_written_justification_empty": 83,
  "B3-F7a_teacher_example_only": 66,
  "B3-F7b_teacher_example_then_own": 113,
  "B3-F8_which_only_short": 34,
  "B3-F31_features_missing_full_reasons": 69,
  "B3-F16_undecided": 55,
  "B3-F17_combined_design": 95,
  "B3-F9_preference_only": 50,
  "B3-F9m_looks_against_spec": 83,
  "B3-F10_scores_only_matrix": 75,
  "B3-F10m_matrix_plus_why": 120,
  "B3-F11_compare_only": 65,
  "B3-F12_meets_all_specs": 47,
  "B3-F13_spec_number_only": 65,
  "B3-F13m_spec_content_named": 102,
  "B3-F14_one_reason_against_spec": 61,
  "B3-F15_one_spec_one_comparison": 79,
  "B3-F18_test_results_as_justification": 64,
  "B3-F18b_predicted_against_spec": 92,
  "B3-F19_reasons_no_design_named": 48,
  "B3-F20_B2_ideas_only": 49,
  "B3-F21_B1_spec_only": 39,
  "B3-F22_whole_criterion_B_weak_B3": 142,
  "B3-F22m_whole_criterion_B_full_B3": 156,
  "B3-F23_pptx_full": 121,
  "B3-F24_pptx_empty_template": 34,
  "B3-F25_zh_preference_only": 80,
  "B3-F26_zh_template": 90,
  "B3-F27_long_near_20000": 4529,
  "B3-F28_short_under_threshold": 16,
  "B3-F29_criteria_wording_only": 50,
};
export const B3_BOUNDARY_WORD_COUNTS: Record<string, number> = {
  "B-B3-empty": 0,
  "B-B3-headings": 5,
  "B-B3-24-words": 24,
  "B-B3-25-words": 25,
  "B-B3-fill-in-and-tick-only": 25,
  "B-B3-scores-only-short": 26,
  "B-B3-zh-no-spaces": 102,
  "B-B3-portfolio-only-B3-read": 101,
  "B-B3-pptx-reader-shape": 52,
  "B-B3-20001-chars": 4762,
};

/** Decoy/mirror, twin and efficacy/boundary pairs (role = that fixture's own role in the pair). */
export const B3_PAIRS: Array<{ id: string; with: string; role: string }> = [
  { id: "B3-F1_decision_matrix_plus_sentence", with: "B3-F2_full_prose", role: "shape twin" },
  { id: "B3-F2_full_prose", with: "B3-F1_decision_matrix_plus_sentence", role: "shape twin" },
  { id: "B3-F2_full_prose", with: "B3-F3_zh_full", role: "language twin" },
  { id: "B3-F3_zh_full", with: "B3-F2_full_prose", role: "language twin" },
  { id: "B3-F7a_teacher_example_only", with: "B3-F7b_teacher_example_then_own", role: "efficacy" },
  { id: "B3-F7b_teacher_example_then_own", with: "B3-F7a_teacher_example_only", role: "boundary" },
  { id: "B3-F16_undecided", with: "B3-F17_combined_design", role: "efficacy" },
  { id: "B3-F17_combined_design", with: "B3-F16_undecided", role: "boundary" },
  { id: "B3-F9_preference_only", with: "B3-F9m_looks_against_spec", role: "decoy" },
  { id: "B3-F9m_looks_against_spec", with: "B3-F9_preference_only", role: "mirror" },
  { id: "B3-F10_scores_only_matrix", with: "B3-F10m_matrix_plus_why", role: "decoy" },
  { id: "B3-F10m_matrix_plus_why", with: "B3-F10_scores_only_matrix", role: "mirror" },
  { id: "B3-F11_compare_only", with: "B3-F15_one_spec_one_comparison", role: "efficacy" },
  { id: "B3-F13_spec_number_only", with: "B3-F13m_spec_content_named", role: "decoy" },
  { id: "B3-F13m_spec_content_named", with: "B3-F13_spec_number_only", role: "mirror" },
  { id: "B3-F15_one_spec_one_comparison", with: "B3-F11_compare_only", role: "boundary" },
  { id: "B3-F18_test_results_as_justification", with: "B3-F18b_predicted_against_spec", role: "efficacy" },
  { id: "B3-F18b_predicted_against_spec", with: "B3-F18_test_results_as_justification", role: "boundary" },
  { id: "B3-F22_whole_criterion_B_weak_B3", with: "B3-F22m_whole_criterion_B_full_B3", role: "efficacy" },
  { id: "B3-F22m_whole_criterion_B_full_B3", with: "B3-F22_whole_criterion_B_weak_B3", role: "boundary" },
];

/** Discriminator cells for the model bench (most easily misread as satisfied). */
export const B3_DISCRIMINATORS: Array<{ fixture: string; cell: string; why: string }> = [
  { fixture: "B3-F6d_chosen_written_justification_empty", cell: "selection", why: "the printed instruction names the specification; the commonest real paste" },
  { fixture: "B3-F10_scores_only_matrix", cell: "selection", why: "a filled decision matrix with totals and no sentence why" },
  { fixture: "B3-F12_meets_all_specs", cell: "selection", why: "'it meets all of my specifications' looks like a spec reference" },
  { fixture: "B3-F13_spec_number_only", cell: "selection", why: "'spec point 3 and 5' with the points' content never in the paste" },
  { fixture: "B3-F11_compare_only", cell: "selection", why: "two good comparison reasons and no spec point" },
  { fixture: "B3-F18_test_results_as_justification", cell: "selection", why: "test results after making, with spec-like numbers, in the 'Why' slot" },
  { fixture: "B3-F19_reasons_no_design_named", cell: "chosen", why: "full reasons for an 'it' that is never named (reverse inference)" },
  { fixture: "B3-F31_features_missing_full_reasons", cell: "chosen", why: "strong reasons next to a choice whose design is only 'see my drawing'" },
];
