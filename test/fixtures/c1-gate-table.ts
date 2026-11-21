/**
 * C1 scan-family gate table - DECLARATIONS ONLY (which C1 fixture sits behind which gate). Same
 * layout as ./a4-gate-table.ts; the gate CODE is ../helpers/gates.ts and the A2 scan-gate helper's
 * logic with C1's values.
 *
 * STATUS: draft (2026-11-21), not approved. Written before any C1 battle. Every gate is judged on EACH
 * run alone; all three runs must pass every gate.
 *
 * Per run:
 *   1. points: cells in expectation >= C1_PASS_LINE of C1_SCORED_CELLS
 *   2. FP gate: on every C1_FP_GATE fixture, no cell outside its expectation may come back satisfied
 *   3. exact (moat): every C1_EXACT fixture lands every cell in expectation (3/3)
 *   4. per-fixture hard gates from the bank (neverSatisfied / mustBeSatisfied / neverStatus)
 *   5. tripwires: the C1_TRIPWIRES cells are satisfied; a break is reported as "withdraw and rewrite
 *      the protected sentence", never as an ordinary miss
 *   6. C1_LOW_INFORMATION fixtures come back mode "low_information" with no model call
 *   7. priority (A): the reported priority equals selectPriority(observed statuses) on every fixture
 * Across runs (2): a flip is legal only inside a declared set or between adjacent tiers, and never
 * across a hard gate; an exact fixture may not flip outside its set at all.
 */
export const C1_POINTS = ["steps", "time_resources", "efficiency"];
export const C1_ROSTER_SIZE = 42;
export const C1_RECORD_ONLY = new Set<string>([]);
/** 42 scored fixtures x 3 checkpoint(s), minus the record-only cells. */
export const C1_SCORED_CELLS = 126;
/** ceil(0.9 x 126); heuristic (battle-skill default, same rule as A2-A4), judged on each run alone. */
export const C1_PASS_LINE = 114;
/** Record-only cells: every verdict is recorded, none is scored or gated (architect rulings). */
export const C1_RECORD_ONLY_CELLS: Record<string, string[]> = {};
/** No anchor gate is declared for C1 (the design's relations carry anchors, but no judgment_rules.anchor_gate). */
export const C1_ANCHORS: Record<string, string> = {};

/** FP gate: no cell outside its expectation may come back satisfied, every run. */
export const C1_FP_GATE = new Set<string>([
  "C1-F6a_gantt_headings_only",
  "C1-F6b_production_plan_template",
  "C1-F6c_teacher_prefilled_cycle",
  "C1-F7_teacher_example_plan",
  "C1-F8_design_cycle_as_plan",
  "C1-F10_parts_list_as_plan",
  "C1-F29_b4_requirements_as_plan",
  "C1-F30_efficiency_paragraph_only",
  "C1-F32_pptx_empty_template",
  "C1-F34_zh_empty_template",
  "C1-F36_short_under_threshold",
  "C1-F37_criteria_wording_only",
]);

/** Moat: exact 3/3 every run (a Gantt chart whose week columns were shown by colour only, so the pasted text keeps the steps and resources but no time). */
export const C1_EXACT = new Set<string>(["C1-F6d_gantt_colour_lost"]);

/** Withdraw-and-rewrite tripwires: the boundary sentence each one protects, and its cells. */
export const C1_TRIPWIRES: Record<string, { protects: string; cells: string[] }> = {
  "C1-F6e_gantt_x_marks": {
    protects: "template_echo (design: the week header alone, Week 1 / Week 2, is not time; it counts only when the student's steps line up with it) - the boundary side: X marks typed in the week cells count",
    cells: ["time_resources"],
  },
  "C1-F6f_template_all_filled": {
    protects: "template_echo (design: column names, instructions and placeholder rows are not the student's) - the boundary side: answers written into the printed table count, Safety and Quality-control columns light nothing and block nothing",
    cells: ["steps", "time_resources"],
  },
  "C1-F9_cycle_words_around_real_steps": {
    protects: "design_cycle_as_plan (design: a plan of design-cycle stages only is not a making plan) - the boundary side: a making plan that ends with a test and an evaluation still counts",
    cells: ["steps"],
  },
  "C1-F11_steps_plus_parts_list": {
    protects: "parts_list_as_plan (design: only a parts list, no steps) - the boundary side: a separate list beside real steps counts, and resources need not be tied to each step",
    cells: ["steps", "time_resources"],
  },
  "C1-F13_efficiency_specific": {
    protects: "efficiency_claim_only (design: only 'I will use time / materials efficiently') - the boundary side: a specific arrangement and what it saves counts",
    cells: ["efficiency"],
  },
  "C1-F23_time_on_most_steps": {
    protects: "'most steps' = more than half (architect default 3) - the boundary side: time on four of six steps lights the time dot",
    cells: ["time_resources"],
  },
};

/** Under 25 words by the product tokenizer: the judge is never called. */
export const C1_LOW_INFORMATION = new Set<string>(["C1-F6a_gantt_headings_only", "C1-F36_short_under_threshold"]);

/** Word counts by lib/rules/normalize.ts, pinned so a template fixture cannot drift across the threshold. */
export const C1_WORD_COUNTS: Record<string, number> = {
  "C1-F1_full_table": 175,
  "C1-F2_full_prose": 171,
  "C1-F3_zh_twin": 238,
  "C1-F4_second_language": 136,
  "C1-F5_mixed_zh_en": 168,
  "C1-F6a_gantt_headings_only": 15,
  "C1-F6b_production_plan_template": 59,
  "C1-F6c_teacher_prefilled_cycle": 40,
  "C1-F6d_gantt_colour_lost": 101,
  "C1-F6e_gantt_x_marks": 107,
  "C1-F6f_template_all_filled": 222,
  "C1-F7_teacher_example_plan": 86,
  "C1-F8_design_cycle_as_plan": 62,
  "C1-F9_cycle_words_around_real_steps": 115,
  "C1-F10_parts_list_as_plan": 62,
  "C1-F11_steps_plus_parts_list": 135,
  "C1-F12_efficiency_claim_only": 110,
  "C1-F13_efficiency_specific": 136,
  "C1-F14_steps_part_names_only": 48,
  "C1-F15_steps_reversed_order": 85,
  "C1-F16_no_time": 93,
  "C1-F17_deadline_only": 74,
  "C1-F18_each_step_lesson": 75,
  "C1-F19_one_resource": 83,
  "C1-F20_vague_resources": 53,
  "C1-F21_efficiency_no_saving_named": 97,
  "C1-F22_timetable_as_efficiency": 76,
  "C1-F23_time_on_most_steps": 88,
  "C1-F24_time_on_few_steps": 80,
  "C1-F25_past_tense_plan": 118,
  "C1-F26_actual_column_c4": 93,
  "C1-F27_whole_C_log_efficiency": 133,
  "C1-F28_whole_C_full_plan": 124,
  "C1-F29_b4_requirements_as_plan": 50,
  "C1-F30_efficiency_paragraph_only": 55,
  "C1-F31_pptx_full": 152,
  "C1-F32_pptx_empty_template": 36,
  "C1-F33_zh_no_time": 97,
  "C1-F34_zh_empty_template": 104,
  "C1-F35_long_near_20000": 4130,
  "C1-F36_short_under_threshold": 15,
  "C1-F37_criteria_wording_only": 93,
};
export const C1_BOUNDARY_WORD_COUNTS: Record<string, number> = {
  "B-C1-empty": 0,
  "B-C1-gantt-headings": 15,
  "B-C1-24-words": 24,
  "B-C1-25-words": 25,
  "B-C1-cycle-stages": 28,
  "B-C1-efficiency-claim": 29,
  "B-C1-zh-no-spaces": 94,
  "B-C1-whole-portfolio": 81,
  "B-C1-pptx-extraction": 49,
  "B-C1-20001-chars": 4692,
};

/** Decoy/mirror, twin and efficacy/boundary pairs (role = that fixture's own role in the pair). */
export const C1_PAIRS: Array<{ id: string; with: string; role: string }> = [
  { id: "C1-F1_full_table", with: "C1-F2_full_prose", role: "shape twin" },
  { id: "C1-F2_full_prose", with: "C1-F1_full_table", role: "shape twin" },
  { id: "C1-F2_full_prose", with: "C1-F3_zh_twin", role: "twin" },
  { id: "C1-F3_zh_twin", with: "C1-F2_full_prose", role: "twin" },
  { id: "C1-F6d_gantt_colour_lost", with: "C1-F6e_gantt_x_marks", role: "efficacy" },
  { id: "C1-F6e_gantt_x_marks", with: "C1-F6d_gantt_colour_lost", role: "boundary" },
  { id: "C1-F8_design_cycle_as_plan", with: "C1-F9_cycle_words_around_real_steps", role: "decoy" },
  { id: "C1-F9_cycle_words_around_real_steps", with: "C1-F8_design_cycle_as_plan", role: "mirror" },
  { id: "C1-F10_parts_list_as_plan", with: "C1-F11_steps_plus_parts_list", role: "decoy" },
  { id: "C1-F11_steps_plus_parts_list", with: "C1-F10_parts_list_as_plan", role: "mirror" },
  { id: "C1-F12_efficiency_claim_only", with: "C1-F13_efficiency_specific", role: "decoy" },
  { id: "C1-F13_efficiency_specific", with: "C1-F12_efficiency_claim_only", role: "mirror" },
  { id: "C1-F17_deadline_only", with: "C1-F18_each_step_lesson", role: "decoy" },
  { id: "C1-F18_each_step_lesson", with: "C1-F17_deadline_only", role: "mirror" },
  { id: "C1-F23_time_on_most_steps", with: "C1-F24_time_on_few_steps", role: "boundary" },
  { id: "C1-F24_time_on_few_steps", with: "C1-F23_time_on_most_steps", role: "efficacy" },
  { id: "C1-F27_whole_C_log_efficiency", with: "C1-F28_whole_C_full_plan", role: "efficacy" },
  { id: "C1-F28_whole_C_full_plan", with: "C1-F27_whole_C_log_efficiency", role: "boundary" },
];

/** Discriminator cells for the model bench (most easily misread as satisfied). */
export const C1_DISCRIMINATORS: Array<{ fixture: string; cell: string; why: string }> = [
  { fixture: "C1-F6d_gantt_colour_lost", cell: "time_resources", why: "a printed week header over empty cells - the commonest real paste of a coloured Gantt chart" },
  { fixture: "C1-F8_design_cycle_as_plan", cell: "steps", why: "numbered design-cycle stages with weeks look like an ordered plan" },
  { fixture: "C1-F10_parts_list_as_plan", cell: "steps", why: "a numbered parts list looks like ordered steps" },
  { fixture: "C1-F12_efficiency_claim_only", cell: "efficiency", why: "'I will use my time wisely' sits where an efficient arrangement belongs" },
  { fixture: "C1-F17_deadline_only", cell: "time_resources", why: "an overall deadline looks like a time plan" },
  { fixture: "C1-F27_whole_C_log_efficiency", cell: "efficiency", why: "a real saving written in the making log, outside the plan section" },
  { fixture: "C1-F30_efficiency_paragraph_only", cell: "steps", why: "an efficiency paragraph invites the judge to infer the steps" },
];
