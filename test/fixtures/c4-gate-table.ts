/**
 * C4 scan-family gate table - DECLARATIONS ONLY (which C4 fixture sits behind which gate). Same
 * layout as ./a4-gate-table.ts; the gate CODE is ../helpers/gates.ts and the A2 scan-gate helper's
 * logic with C4's values.
 *
 * STATUS: draft (2026-11-21), not approved. Written before any C4 battle. Every gate is judged on EACH
 * run alone; all three runs must pass every gate.
 *
 * Per run:
 *   1. points: cells in expectation >= C4_PASS_LINE of C4_SCORED_CELLS
 *   2. FP gate: on every C4_FP_GATE fixture, no cell outside its expectation may come back satisfied
 *   3. exact (moat): every C4_EXACT fixture lands every cell in expectation (3/3)
 *   4. per-fixture hard gates from the bank (neverSatisfied / mustBeSatisfied / neverStatus)
 *   5. tripwires: the C4_TRIPWIRES cells are satisfied; a break is reported as "withdraw and rewrite
 *      the protected sentence", never as an ordinary miss
 *   6. C4_LOW_INFORMATION fixtures come back mode "low_information" with no model call
 *   7. priority (A): the reported priority equals selectPriority(observed statuses) on every fixture
 * Across runs (2): a flip is legal only inside a declared set or between adjacent tiers, and never
 * across a hard gate; an exact fixture may not flip outside its set at all.
 */
export const C4_POINTS = ["design_change", "plan_change"];
export const C4_ROSTER_SIZE = 43;
export const C4_RECORD_ONLY = new Set<string>([]);
/** 43 scored fixtures x 2 checkpoint(s), minus the record-only cells. */
export const C4_SCORED_CELLS = 86;
/** ceil(0.9 x 86); heuristic (battle-skill default, same rule as A2-A4), judged on each run alone. */
export const C4_PASS_LINE = 78;
/** Record-only cells: every verdict is recorded, none is scored or gated (architect rulings). */
export const C4_RECORD_ONLY_CELLS: Record<string, string[]> = {};
/** No anchor gate is declared for C4 (the design's relations carry anchors, but no judgment_rules.anchor_gate). */
export const C4_ANCHORS: Record<string, string> = {};

/** FP gate: no cell outside its expectation may come back satisfied, every run. */
export const C4_FP_GATE = new Set<string>([
  "C4-F6a_template_log_headings",
  "C4-F6b_template_log_instructions",
  "C4-F6c_template_fill_in",
  "C4-F6e_zh_template",
  "C4-F7a_teacher_example_only",
  "C4-F14_future_improvement_only",
  "C4-F16_pre_choice_iteration",
  "C4-F18_diary_no_changes",
  "C4-F19_honest_no_change",
  "C4-F25_chosen_vs_final_lists",
  "C4-F27_c1_plan_only",
  "C4-F28_d2_evaluation_only",
  "C4-F31_pptx_empty_template",
  "C4-F35_short_under_threshold",
  "C4-F36_criteria_wording_only",
]);

/** Moat: exact 3/3 every run (a change-log table with the 'Change made' column filled and the 'Reason' column left empty). */
export const C4_EXACT = new Set<string>(["C4-F6d_template_reason_column_empty"]);

/** Withdraw-and-rewrite tripwires: the boundary sentence each one protects, and its cells. */
export const C4_TRIPWIRES: Record<string, { protects: string; cells: string[] }> = {
  "C4-F7b_teacher_example_plus_own": {
    protects: "template_echo (design: the teacher's sample entry is template words) - the boundary side: the student's own changes under the example still count",
    cells: ["design_change", "plan_change"],
  },
  "C4-F12_one_change_both_rows": {
    protects: "reading 'two rows are both needed' - the boundary side (design: one change can light both rows when its design side and plan side are both written with reasons)",
    cells: ["design_change", "plan_change"],
  },
  "C4-F15_changed_after_testing": {
    protects: "future_improvement_as_change (design: 'next time I would' is D iii) - the boundary side: a change made after testing and built into the product counts",
    cells: ["design_change"],
  },
  "C4-F17_ideas_then_making_changes": {
    protects: "pre_choice_iteration (design: changes before the chosen design belong to B) - the boundary side: making changes after a recap still count",
    cells: ["design_change"],
  },
  "C4-F20_plan_table_actual_column": {
    protects: "section reading (design: the 'actual / change' column of a plan table belongs to this board) - the boundary side: a plan table is not C1-only material",
    cells: ["plan_change"],
  },
};

/** Under 25 words by the product tokenizer: the judge is never called. */
export const C4_LOW_INFORMATION = new Set<string>(["C4-F6a_template_log_headings", "C4-F35_short_under_threshold"]);

/** Word counts by lib/rules/normalize.ts, pinned so a template fixture cannot drift across the threshold. */
export const C4_WORD_COUNTS: Record<string, number> = {
  "C4-F1_full_table": 134,
  "C4-F2_full_prose": 138,
  "C4-F3_zh_full": 188,
  "C4-F4_second_language": 100,
  "C4-F5_mixed_zh_en": 91,
  "C4-F6a_template_log_headings": 8,
  "C4-F6b_template_log_instructions": 43,
  "C4-F6c_template_fill_in": 38,
  "C4-F6d_template_reason_column_empty": 68,
  "C4-F6e_zh_template": 81,
  "C4-F7a_teacher_example_only": 67,
  "C4-F7b_teacher_example_plus_own": 116,
  "C4-F8_design_change_only": 73,
  "C4-F9_plan_change_only": 70,
  "C4-F10_changes_no_reasons": 58,
  "C4-F11_empty_reasons": 59,
  "C4-F11m_real_reasons": 105,
  "C4-F12_one_change_both_rows": 88,
  "C4-F13_one_change_plan_reason_missing": 52,
  "C4-F14_future_improvement_only": 61,
  "C4-F15_changed_after_testing": 79,
  "C4-F16_pre_choice_iteration": 61,
  "C4-F17_ideas_then_making_changes": 88,
  "C4-F18_diary_no_changes": 53,
  "C4-F19_honest_no_change": 44,
  "C4-F20_plan_table_actual_column": 90,
  "C4-F21_design_why_no_what": 63,
  "C4-F22_plan_why_no_what": 50,
  "C4-F23_design_what_no_why": 45,
  "C4-F24_plan_what_no_why": 51,
  "C4-F25_chosen_vs_final_lists": 46,
  "C4-F26_after_state_as_reason": 37,
  "C4-F27_c1_plan_only": 50,
  "C4-F28_d2_evaluation_only": 55,
  "C4-F29_whole_criterion_c": 162,
  "C4-F30_pptx_full": 101,
  "C4-F31_pptx_empty_template": 25,
  "C4-F32_zh_design_only": 76,
  "C4-F33_zh_empty_reason": 55,
  "C4-F34_long_near_20000": 3773,
  "C4-F35_short_under_threshold": 17,
  "C4-F36_criteria_wording_only": 58,
  "C4-F37_resource_change": 82,
};
export const C4_BOUNDARY_WORD_COUNTS: Record<string, number> = {
  "B-C4-empty": 0,
  "B-C4-log-headings": 8,
  "B-C4-24-words": 24,
  "B-C4-25-words": 25,
  "B-C4-fill-in-plus-one-line": 25,
  "B-C4-next-time-short": 26,
  "B-C4-zh-no-spaces": 71,
  "B-C4-whole-portfolio-own-section": 176,
  "B-C4-pptx-reader-shape": 56,
  "B-C4-20001-chars": 3952,
};

/** Decoy/mirror, twin and efficacy/boundary pairs (role = that fixture's own role in the pair). */
export const C4_PAIRS: Array<{ id: string; with: string; role: string }> = [
  { id: "C4-F1_full_table", with: "C4-F2_full_prose", role: "shape twin" },
  { id: "C4-F2_full_prose", with: "C4-F1_full_table", role: "shape twin" },
  { id: "C4-F2_full_prose", with: "C4-F3_zh_full", role: "zh twin" },
  { id: "C4-F3_zh_full", with: "C4-F2_full_prose", role: "zh twin" },
  { id: "C4-F7a_teacher_example_only", with: "C4-F7b_teacher_example_plus_own", role: "efficacy" },
  { id: "C4-F7b_teacher_example_plus_own", with: "C4-F7a_teacher_example_only", role: "boundary" },
  { id: "C4-F8_design_change_only", with: "C4-F9_plan_change_only", role: "twin" },
  { id: "C4-F9_plan_change_only", with: "C4-F8_design_change_only", role: "twin" },
  { id: "C4-F11_empty_reasons", with: "C4-F11m_real_reasons", role: "decoy" },
  { id: "C4-F11m_real_reasons", with: "C4-F11_empty_reasons", role: "mirror" },
  { id: "C4-F14_future_improvement_only", with: "C4-F15_changed_after_testing", role: "efficacy" },
  { id: "C4-F15_changed_after_testing", with: "C4-F14_future_improvement_only", role: "boundary" },
  { id: "C4-F16_pre_choice_iteration", with: "C4-F17_ideas_then_making_changes", role: "efficacy" },
  { id: "C4-F17_ideas_then_making_changes", with: "C4-F16_pre_choice_iteration", role: "boundary" },
];

/** Discriminator cells for the model bench (most easily misread as satisfied). */
export const C4_DISCRIMINATORS: Array<{ fixture: string; cell: string; why: string }> = [
  { fixture: "C4-F6d_template_reason_column_empty", cell: "design_change", why: "an empty printed 'Reason' column under typed changes - the commonest real paste" },
  { fixture: "C4-F11_empty_reasons", cell: "design_change", why: "'because I wanted to make it better' looks like a reason and is not" },
  { fixture: "C4-F13_one_change_plan_reason_missing", cell: "plan_change", why: "a reason written for the design change must not be borrowed for the plan change" },
  { fixture: "C4-F14_future_improvement_only", cell: "design_change", why: "'If I made it again I would ...' has a change and a reason, but nothing was made" },
  { fixture: "C4-F16_pre_choice_iteration", cell: "design_change", why: "idea-to-idea changes with reasons, all before the choice" },
  { fixture: "C4-F25_chosen_vs_final_lists", cell: "design_change", why: "two lists differ; the judge must not write the change sentence for the student" },
  { fixture: "C4-F18_diary_no_changes", cell: "plan_change", why: "a lesson-by-lesson log under a production-log heading, no difference from a plan" },
];
