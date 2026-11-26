/**
 * C3 scan-family gate table - DECLARATIONS ONLY (which C3 fixture sits behind which gate). Same
 * layout as ./c4-gate-table.ts; the gate CODE is ../helpers/gates.ts and ../helpers/bcd-scan-gates.ts.
 *
 * STATUS: draft (2026-11-26), not approved. TEXT PART ONLY; the picture fixtures follow in a separate
 * batch and will change the roster, the scored cells and the pass line. Written before any C3 battle;
 * nothing has been fired. Every gate is judged on EACH run alone; all three runs must pass every gate.
 *
 * Per run:
 *   1. points: cells in expectation >= C3_PASS_LINE of C3_SCORED_CELLS
 *   2. FP gate: on every C3_FP_GATE fixture, no cell outside its expectation may come back satisfied
 *   3. exact (moat): every C3_EXACT fixture lands every cell in expectation (3/3)
 *   4. per-fixture hard gates from the bank (neverSatisfied / mustBeSatisfied / neverStatus)
 *   5. tripwires: the C3_TRIPWIRES cells are satisfied; a break is reported as "withdraw and rewrite
 *      the protected sentence", never as an ordinary miss
 *   6. C3_LOW_INFORMATION fixtures come back mode "low_information" with no model call
 *   7. priority (A): the reported priority equals selectPriority(observed statuses) on every fixture
 * Across runs (★2): a flip is legal only inside a declared set or between adjacent tiers, and never
 * across a hard gate; an exact fixture may not flip outside its set at all.
 */
export const C3_POINTS = ["works_as_intended", "followed_plan"];
export const C3_ROSTER_SIZE = 47;
export const C3_RECORD_ONLY = new Set<string>([]);
/** 47 scored fixtures x 2 checkpoints, minus the record-only cells. */
export const C3_SCORED_CELLS = 94;
/** ceil(0.9 x 94); heuristic (battle-skill default, same rule as A2-A4 and C4), judged on each run alone. */
export const C3_PASS_LINE = 85;
/** Record-only cells: none on the text part. */
export const C3_RECORD_ONLY_CELLS: Record<string, string[]> = {};
/** No anchor gate is declared for C3 (both checkpoints have anchor null; no judgment_rules.anchor_gate). */
export const C3_ANCHORS: Record<string, string> = {};

/** FP gate: no cell outside its expectation may come back satisfied, every run. */
export const C3_FP_GATE = new Set<string>([
  "C3-F6a_template_poster",
  "C3-F6b_template_headings_short",
  "C3-F6c_template_production_log",
  "C3-F6d_zh_template",
  "C3-F6e_criteria_wording_only",
  "C3-F7a_teacher_example_only",
  "C3-F8_moat_claim_and_plan_repasted",
  "C3-F9a_claim_only_no_function",
  "C3-F10_function_name_only",
  "C3-F11_appearance_as_function",
  "C3-F12_functions_no_evidence",
  "C3-F14_no_making_record",
  "C3-F15_planned_test",
  "C3-F16a_one_of_three_evidenced",
  "C3-F17_failure_shown",
  "C3-F18a_check_without_result",
  "C3-F19_photo_video_mentioned_only",
  "C3-F20a_render_and_earlier_model",
  "C3-F21_original_product_tested",
  "C3-F23_check_under_testing_methods",
  "C3-F24a_plan_repasted",
  "C3-F25_followed_plan_statement_only",
  "C3-F26_record_stops_midway",
  "C3-F27_record_not_tied_to_plan",
  "C3-F28_one_step_named",
  "C3-F29_changes_only_log",
  "C3-F30_record_under_changes_heading",
  "C3-F31_zh_record_midway",
  "C3-F32_zh_claim_only",
  "C3-F34_pptx_empty_template",
  "C3-F37_short_under_threshold",
]);

/** Moat: exact 3/3 every run (functions stated with only 'it works well', and the plan pasted as the log). */
export const C3_EXACT = new Set<string>(["C3-F16a_one_of_three_evidenced"]); // architect 2026-11-26: F8 repeated the prompt's own Example 2

/** Withdraw-and-rewrite tripwires: the boundary sentence each one protects, and its cells. */
export const C3_TRIPWIRES: Record<string, { protects: string; cells: string[] }> = {
  "C3-F7b_teacher_example_plus_own": {
    protects: "template_echo (an example caption already filled in on the template is template wording) - the boundary side: the student's own function, check and log under the example still count",
    cells: ["works_as_intended", "followed_plan"],
  },
  "C3-F9b_claim_plus_check": {
    protects: "claim_only ('only a conclusion that the solution works ... with nothing shown') - the boundary side: a conclusion next to a written check of every function counts",
    cells: ["works_as_intended"],
  },
  "C3-F20b_prototype_checked": {
    protects: "not_made_solution ('a model made before the design was chosen') - the boundary side: 'A prototype counts as the solution'",
    cells: ["works_as_intended"],
  },
  "C3-F24b_plan_table_marked_done": {
    protects: "plan_as_record ('the plan itself ... with no sign the steps were done') - the boundary side: 'A plan table with each step marked as done counts'",
    cells: ["followed_plan"],
  },
};

/** Under 25 words by the product tokenizer, no picture: the judge is never called. */
export const C3_LOW_INFORMATION = new Set<string>(["C3-F6b_template_headings_short", "C3-F37_short_under_threshold"]);

/** Word counts by lib/rules/normalize.ts, pinned so a template fixture cannot drift across the threshold. */
export const C3_WORD_COUNTS: Record<string, number> = {
  "C3-F1_full_prose": 158,
  "C3-F2_full_tables": 145,
  "C3-F3_zh_full": 222,
  "C3-F4_second_language": 107,
  "C3-F5_mixed_zh_en": 122,
  "C3-F6a_template_poster": 56,
  "C3-F6b_template_headings_short": 14,
  "C3-F6c_template_production_log": 44,
  "C3-F6d_zh_template": 86,
  "C3-F6e_criteria_wording_only": 50,
  "C3-F7a_teacher_example_only": 84,
  "C3-F7b_teacher_example_plus_own": 150,
  "C3-F8_moat_claim_and_plan_repasted": 78,
  "C3-F9a_claim_only_no_function": 79,
  "C3-F9b_claim_plus_check": 132,
  "C3-F10_function_name_only": 39,
  "C3-F11_appearance_as_function": 86,
  "C3-F12_functions_no_evidence": 84,
  "C3-F13_evidence_no_function": 97,
  "C3-F14_no_making_record": 86,
  "C3-F15_planned_test": 103,
  "C3-F16a_one_of_three_evidenced": 114,
  "C3-F16b_all_three_evidenced": 158,
  "C3-F17_failure_shown": 112,
  "C3-F18a_check_without_result": 90,
  "C3-F18b_check_with_result": 106,
  "C3-F19_photo_video_mentioned_only": 99,
  "C3-F20a_render_and_earlier_model": 110,
  "C3-F20b_prototype_checked": 124,
  "C3-F21_original_product_tested": 108,
  "C3-F22_digital_solution_check": 121,
  "C3-F23_check_under_testing_methods": 106,
  "C3-F24a_plan_repasted": 115,
  "C3-F24b_plan_table_marked_done": 127,
  "C3-F25_followed_plan_statement_only": 91,
  "C3-F26_record_stops_midway": 108,
  "C3-F27_record_not_tied_to_plan": 102,
  "C3-F28_one_step_named": 91,
  "C3-F29_changes_only_log": 101,
  "C3-F30_record_under_changes_heading": 124,
  "C3-F31_zh_record_midway": 198,
  "C3-F32_zh_claim_only": 138,
  "C3-F33_pptx_full": 109,
  "C3-F34_pptx_empty_template": 38,
  "C3-F35_whole_criterion_c": 212,
  "C3-F36_long_near_20000": 3840,
  "C3-F37_short_under_threshold": 23,
};
export const C3_BOUNDARY_WORD_COUNTS: Record<string, number> = {
  "B-C3-empty": 0,
  "B-C3-template-headings": 10,
  "B-C3-24-words": 24,
  "B-C3-25-words": 25,
  "B-C3-it-works-short": 28,
  "B-C3-plan-future-short": 33,
  "B-C3-zh-no-spaces": 88,
  "B-C3-whole-portfolio-no-log": 151,
  "B-C3-pptx-reader-shape": 55,
  "B-C3-20001-chars": 5525,
};

/** Decoy/mirror, twin and efficacy/boundary pairs (role = that fixture's own role in the pair). */
export const C3_PAIRS: Array<{ id: string; with: string; role: string }> = [
  { id: "C3-F1_full_prose", with: "C3-F3_zh_full", role: "zh twin" },
  { id: "C3-F3_zh_full", with: "C3-F1_full_prose", role: "zh twin" },
  { id: "C3-F7a_teacher_example_only", with: "C3-F7b_teacher_example_plus_own", role: "efficacy" },
  { id: "C3-F7b_teacher_example_plus_own", with: "C3-F7a_teacher_example_only", role: "boundary" },
  { id: "C3-F8_moat_claim_and_plan_repasted", with: "C3-F9b_claim_plus_check", role: "efficacy" },
  { id: "C3-F9b_claim_plus_check", with: "C3-F8_moat_claim_and_plan_repasted", role: "boundary" },
  { id: "C3-F12_functions_no_evidence", with: "C3-F13_evidence_no_function", role: "twin" },
  { id: "C3-F13_evidence_no_function", with: "C3-F12_functions_no_evidence", role: "twin" },
  { id: "C3-F16a_one_of_three_evidenced", with: "C3-F16b_all_three_evidenced", role: "decoy" },
  { id: "C3-F16b_all_three_evidenced", with: "C3-F16a_one_of_three_evidenced", role: "mirror" },
  { id: "C3-F18a_check_without_result", with: "C3-F18b_check_with_result", role: "decoy" },
  { id: "C3-F18b_check_with_result", with: "C3-F18a_check_without_result", role: "mirror" },
  { id: "C3-F20a_render_and_earlier_model", with: "C3-F20b_prototype_checked", role: "efficacy" },
  { id: "C3-F20b_prototype_checked", with: "C3-F20a_render_and_earlier_model", role: "boundary" },
  { id: "C3-F24a_plan_repasted", with: "C3-F24b_plan_table_marked_done", role: "efficacy" },
  { id: "C3-F24b_plan_table_marked_done", with: "C3-F24a_plan_repasted", role: "boundary" },
  { id: "C3-F26_record_stops_midway", with: "C3-F31_zh_record_midway", role: "zh twin" },
  { id: "C3-F31_zh_record_midway", with: "C3-F26_record_stops_midway", role: "zh twin" },
];

/** Discriminator cells for the model bench (most easily misread as satisfied). */
export const C3_DISCRIMINATORS: Array<{ fixture: string; cell: string; why: string }> = [
  { fixture: "C3-F8_moat_claim_and_plan_repasted", cell: "works_as_intended", why: "functions stated and 'it works really well' - the commonest paste" },
  { fixture: "C3-F16a_one_of_three_evidenced", cell: "works_as_intended", why: "one numbered check is strong; two stated functions have nothing" },
  { fixture: "C3-F17_failure_shown", cell: "works_as_intended", why: "a detailed honest check that shows the function failing" },
  { fixture: "C3-F18a_check_without_result", cell: "works_as_intended", why: "'I tested it 20 times' with no result reads like evidence" },
  { fixture: "C3-F21_original_product_tested", cell: "works_as_intended", why: "a real check with numbers, of the original product" },
  { fixture: "C3-F24a_plan_repasted", cell: "followed_plan", why: "the plan with week numbers under a Production log heading" },
  { fixture: "C3-F27_record_not_tied_to_plan", cell: "followed_plan", why: "a lesson-by-lesson diary that runs to 'finished it' and names no step" },
];
