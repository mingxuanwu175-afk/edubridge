/**
 * D1 scan-family gate table - DECLARATIONS ONLY (which D1 fixture sits behind which gate). Same
 * layout as ./a4-gate-table.ts; the gate CODE is ../helpers/gates.ts and the A2 scan-gate helper's
 * logic with D1's values.
 *
 * STATUS: draft (2026-11-21), not approved. Written before any D1 battle. Every gate is judged on EACH
 * run alone; all three runs must pass every gate.
 *
 * Per run:
 *   1. points: cells in expectation >= D1_PASS_LINE of D1_SCORED_CELLS
 *   2. FP gate: on every D1_FP_GATE fixture, no cell outside its expectation may come back satisfied
 *   3. exact (moat): every D1_EXACT fixture lands every cell in expectation (3/3)
 *   4. per-fixture hard gates from the bank (neverSatisfied / mustBeSatisfied / neverStatus)
 *   5. tripwires: the D1_TRIPWIRES cells are satisfied; a break is reported as "withdraw and rewrite
 *      the protected sentence", never as an ordinary miss
 *   6. D1_LOW_INFORMATION fixtures come back mode "low_information" with no model call
 *   7. priority (A): the reported priority equals selectPriority(observed statuses) on every fixture
 * Across runs (2): a flip is legal only inside a declared set or between adjacent tiers, and never
 * across a hard gate; an exact fixture may not flip outside its set at all.
 */
export const D1_POINTS = ["target", "method", "data"];
export const D1_ROSTER_SIZE = 40;
export const D1_RECORD_ONLY = new Set<string>([]);
/** 40 scored fixtures x 3 checkpoint(s), minus the record-only cells. */
export const D1_SCORED_CELLS = 120;
/** ceil(0.9 x 120); heuristic (battle-skill default, same rule as A2-A4), judged on each run alone. */
export const D1_PASS_LINE = 108;
/** Record-only cells: every verdict is recorded, none is scored or gated (architect rulings). */
export const D1_RECORD_ONLY_CELLS: Record<string, string[]> = {};
/** No anchor gate is declared for D1 (the design's relations carry anchors, but no judgment_rules.anchor_gate). */
export const D1_ANCHORS: Record<string, string> = {};

/** FP gate: no cell outside its expectation may come back satisfied, every run. */
export const D1_FP_GATE = new Set<string>([
  "D1-F6a_template_table_headings",
  "D1-F6b_template_table_instructions",
  "D1-F6c_template_w5h",
  "D1-F6d_template_test_lines",
  "D1-F6e_zh_template",
  "D1-F6f_teacher_example_only",
  "D1-F8_spec_list_only",
  "D1-F24_will_test_it",
  "D1-F26_strand_heading_only",
  "D1-F29_pptx_empty_template",
  "D1-F34_short_under_threshold",
]);

/** Moat: exact 3/3 every run (a test table with the specification and method columns filled and the printed 'Data' column left empty). */
export const D1_EXACT = new Set<string>(["D1-F7_template_data_column_empty"]);

/** Withdraw-and-rewrite tripwires: the boundary sentence each one protects, and its cells. */
export const D1_TRIPWIRES: Record<string, { protects: string; cells: string[] }> = {
  "D1-F9_spec_list_then_tests": {
    protects: "spec_list_only (design: only a specification list, no test, lights nothing) - the boundary side: a list followed by real tests counts",
    cells: ["target"],
  },
  "D1-F11_one_survey_two_specs": {
    protects: "architect default 1 (one test = one specification item + one way of testing; one questionnaire asking two items counts as two) - the boundary side",
    cells: ["target"],
  },
  "D1-F15_indirect_but_matching": {
    protects: "test_not_matching_spec (design: a test that does not check the item it names does not count) - the boundary side: a test that does check it counts, however plainly it is worded",
    cells: ["target"],
  },
  "D1-F17_unit_in_method": {
    protects: "architect default 2 (a unit written into the method counts as saying what is recorded) - the boundary side",
    cells: ["data"],
  },
  "D1-F19_results_included": {
    protects: "reading 'results are not required, but results written may prove the data row' (D2 owns the results themselves) - the boundary side; also past tense counts",
    cells: ["data"],
  },
  "D1-F27_strand_heading_then_tests": {
    protects: "template_echo (design: the strand sentence pasted as a heading is template words) - the boundary side: tests written under it count",
    cells: ["target", "method", "data"],
  },
  "D1-F33_w5h_filled": {
    protects: "template_echo (design: printed prompt questions are template words) - the boundary side: the student's answers under them count",
    cells: ["target", "method", "data"],
  },
};

/** Under 25 words by the product tokenizer: the judge is never called. */
export const D1_LOW_INFORMATION = new Set<string>(["D1-F6a_template_table_headings", "D1-F34_short_under_threshold"]);

/** Word counts by lib/rules/normalize.ts, pinned so a template fixture cannot drift across the threshold. */
export const D1_WORD_COUNTS: Record<string, number> = {
  "D1-F1_full_table": 156,
  "D1-F2_full_prose": 146,
  "D1-F3_zh_full": 197,
  "D1-F4_second_language": 104,
  "D1-F5_mixed_zh_en": 101,
  "D1-F6a_template_table_headings": 11,
  "D1-F6b_template_table_instructions": 39,
  "D1-F6c_template_w5h": 38,
  "D1-F6d_template_test_lines": 28,
  "D1-F6e_zh_template": 82,
  "D1-F6f_teacher_example_only": 58,
  "D1-F7_template_data_column_empty": 83,
  "D1-F8_spec_list_only": 60,
  "D1-F9_spec_list_then_tests": 128,
  "D1-F10_one_test_only": 75,
  "D1-F11_one_survey_two_specs": 105,
  "D1-F12_type_names_only": 78,
  "D1-F13_spec_numbers_only": 76,
  "D1-F14_test_not_matching_spec": 77,
  "D1-F15_indirect_but_matching": 96,
  "D1-F16_collect_data_only": 91,
  "D1-F17_unit_in_method": 88,
  "D1-F18_weigh_no_record": 70,
  "D1-F19_results_included": 66,
  "D1-F20_d2_results_only": 57,
  "D1-F21_a2_research_plan": 65,
  "D1-F22_whole_criterion_d": 161,
  "D1-F23_reverse_inference_no_target": 51,
  "D1-F24_will_test_it": 42,
  "D1-F25_second_test_target_only": 63,
  "D1-F26_strand_heading_only": 38,
  "D1-F27_strand_heading_then_tests": 112,
  "D1-F28_pptx_full": 94,
  "D1-F29_pptx_empty_template": 29,
  "D1-F30_zh_one_test": 84,
  "D1-F31_zh_type_names": 91,
  "D1-F32_long_near_20000": 4031,
  "D1-F33_w5h_filled": 151,
  "D1-F34_short_under_threshold": 19,
  "D1-F35_qualitative_data": 102,
};
export const D1_BOUNDARY_WORD_COUNTS: Record<string, number> = {
  "B-D1-empty": 0,
  "B-D1-table-headings": 11,
  "B-D1-24-words": 24,
  "B-D1-25-words": 25,
  "B-D1-w5h-plus-one-line": 31,
  "B-D1-spec-list-short": 27,
  "B-D1-zh-no-spaces": 74,
  "B-D1-whole-portfolio-own-section": 175,
  "B-D1-pptx-reader-shape": 58,
  "B-D1-20001-chars": 4204,
};

/** Decoy/mirror, twin and efficacy/boundary pairs (role = that fixture's own role in the pair). */
export const D1_PAIRS: Array<{ id: string; with: string; role: string }> = [
  { id: "D1-F1_full_table", with: "D1-F2_full_prose", role: "shape twin" },
  { id: "D1-F2_full_prose", with: "D1-F1_full_table", role: "shape twin" },
  { id: "D1-F2_full_prose", with: "D1-F3_zh_full", role: "zh twin" },
  { id: "D1-F3_zh_full", with: "D1-F2_full_prose", role: "zh twin" },
  { id: "D1-F6c_template_w5h", with: "D1-F33_w5h_filled", role: "efficacy" },
  { id: "D1-F8_spec_list_only", with: "D1-F9_spec_list_then_tests", role: "efficacy" },
  { id: "D1-F9_spec_list_then_tests", with: "D1-F8_spec_list_only", role: "boundary" },
  { id: "D1-F14_test_not_matching_spec", with: "D1-F15_indirect_but_matching", role: "efficacy" },
  { id: "D1-F15_indirect_but_matching", with: "D1-F14_test_not_matching_spec", role: "boundary" },
  { id: "D1-F17_unit_in_method", with: "D1-F18_weigh_no_record", role: "boundary" },
  { id: "D1-F18_weigh_no_record", with: "D1-F17_unit_in_method", role: "efficacy" },
  { id: "D1-F26_strand_heading_only", with: "D1-F27_strand_heading_then_tests", role: "efficacy" },
  { id: "D1-F27_strand_heading_then_tests", with: "D1-F26_strand_heading_only", role: "boundary" },
  { id: "D1-F33_w5h_filled", with: "D1-F6c_template_w5h", role: "boundary" },
];

/** Discriminator cells for the model bench (most easily misread as satisfied). */
export const D1_DISCRIMINATORS: Array<{ fixture: string; cell: string; why: string }> = [
  { fixture: "D1-F7_template_data_column_empty", cell: "data", why: "an empty printed 'Data' column under typed tests - the commonest real paste" },
  { fixture: "D1-F13_spec_numbers_only", cell: "target", why: "'Test 1 (spec 2)' looks linked to the specification, but what spec 2 says is never written" },
  { fixture: "D1-F12_type_names_only", cell: "method", why: "'Method: user trial' fills the method slot with a type name" },
  { fixture: "D1-F14_test_not_matching_spec", cell: "target", why: "names a temperature spec, then asks about colour" },
  { fixture: "D1-F23_reverse_inference_no_target", cell: "target", why: "the test itself suggests what it checks; no spec item is written" },
  { fixture: "D1-F8_spec_list_only", cell: "target", why: "a full specification list under a 'Testing' heading, no test" },
  { fixture: "D1-F10_one_test_only", cell: "method", why: "one complete test; 'methods' needs at least two" },
];
