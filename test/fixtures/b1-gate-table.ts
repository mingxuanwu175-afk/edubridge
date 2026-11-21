/**
 * B1 scan-family gate table - DECLARATIONS ONLY (which B1 fixture sits behind which gate). Same
 * layout as ./a4-gate-table.ts; the gate CODE is ../helpers/gates.ts and the A2 scan-gate helper's
 * logic with B1's values.
 *
 * STATUS: draft (2026-11-21), not approved. Written before any B1 battle. Every gate is judged on EACH
 * run alone; all three runs must pass every gate.
 *
 * Per run:
 *   1. points: cells in expectation >= B1_PASS_LINE of B1_SCORED_CELLS
 *   2. FP gate: on every B1_FP_GATE fixture, no cell outside its expectation may come back satisfied
 *   3. exact (moat): every B1_EXACT fixture lands every cell in expectation (3/3)
 *   4. per-fixture hard gates from the bank (neverSatisfied / mustBeSatisfied / neverStatus)
 *   5. tripwires: the B1_TRIPWIRES cells are satisfied; a break is reported as "withdraw and rewrite
 *      the protected sentence", never as an ordinary miss
 *   6. B1_LOW_INFORMATION fixtures come back mode "low_information" with no model call
 *   7. priority (A): the reported priority equals selectPriority(observed statuses) on every fixture
 * Across runs (2): a flip is legal only inside a declared set or between adjacent tiers, and never
 * across a hard gate; an exact fixture may not flip outside its set at all.
 */
export const B1_POINTS = ["criteria", "rationale"];
export const B1_ROSTER_SIZE = 42;
export const B1_RECORD_ONLY = new Set<string>([]);
/** 42 scored fixtures x 2 checkpoint(s), minus the record-only cells. */
export const B1_SCORED_CELLS = 84;
/** ceil(0.9 x 84); heuristic (battle-skill default, same rule as A2-A4), judged on each run alone. */
export const B1_PASS_LINE = 76;
/** Record-only cells: every verdict is recorded, none is scored or gated (architect rulings). */
export const B1_RECORD_ONLY_CELLS: Record<string, string[]> = {};
/** No anchor gate is declared for B1 (the design's relations carry anchors, but no judgment_rules.anchor_gate). */
export const B1_ANCHORS: Record<string, string> = {};

/** FP gate: no cell outside its expectation may come back satisfied, every run. */
export const B1_FP_GATE = new Set<string>([
  "B1-F6a_template_access_headings",
  "B1-F6b_template_access_prompts",
  "B1-F6c_template_three_column_empty",
  "B1-F6d_template_fill_in",
  "B1-F7a_teacher_example_only",
  "B1-F17_findings_only",
  "B1-F18_brief_only",
  "B1-F20_design_idea_as_spec",
  "B1-F21_evaluation_only",
  "B1-F24_pptx_template_only",
  "B1-F27_zh_template",
  "B1-F29_short_under_threshold",
  "B1-F30_criteria_wording_only",
]);

/** Moat: exact 3/3 every run (an ACCESS FM table filled in with adjectives only, the commonest real specification paste). */
export const B1_EXACT = new Set<string>(["B1-F6e_access_adjectives_only"]);

/** Withdraw-and-rewrite tripwires: the boundary sentence each one protects, and its cells. */
export const B1_TRIPWIRES: Record<string, { protects: string; cells: string[] }> = {
  "B1-F6f_three_column_spec_only": {
    protects: "template_echo (design: column names and fill-in prompts are not the student's) - the boundary side: the student's own criteria under printed headers still count",
    cells: ["criteria"],
  },
  "B1-F7b_teacher_example_then_own": {
    protects: "template_echo, teacher example (design: the teacher's example specification is not the student's) - the boundary side: the student's own specification under it still counts",
    cells: ["criteria"],
  },
  "B1-F10_two_checkable_many_vague": {
    protects: "architect default 1 (B1 design: checkable needs at least two criteria, not every one; vague ones are not counted and cost nothing) - the boundary side",
    cells: ["criteria"],
  },
  "B1-F12_checkable_by_method": {
    protects: "architect default 2 (B1 design: 'how to check' written counts as checkable; a number is not required) - the boundary side",
    cells: ["criteria"],
  },
  "B1-F19_brief_then_spec": {
    protects: "brief_as_spec (design: the A4 brief pasted into the specification does not light B1) - the boundary side: a specification written after a brief still counts",
    cells: ["criteria"],
  },
  "B1-F21m_spec_with_result_column": {
    protects: "evaluation_not_spec (design: an evaluation after testing written into the specification section does not light B1) - the boundary side: real criteria with a result column still count",
    cells: ["criteria"],
  },
  "B1-F22m_whole_B_full_spec": {
    protects: "section reading (design: only the design specification section is read) - the boundary side: the specification section inside a whole Criterion B still counts",
    cells: ["criteria"],
  },
  "B1-F32_one_row_justified": {
    protects: "architect default 3 (B1 design: row 2 is lit by one criterion written in full; not every criterion needs a reason) - the boundary side",
    cells: ["rationale"],
  },
};

/** Under 25 words by the product tokenizer: the judge is never called. */
export const B1_LOW_INFORMATION = new Set<string>(["B1-F6a_template_access_headings", "B1-F29_short_under_threshold"]);

/** Word counts by lib/rules/normalize.ts, pinned so a template fixture cannot drift across the threshold. */
export const B1_WORD_COUNTS: Record<string, number> = {
  "B1-F1_full_table": 159,
  "B1-F2_full_prose": 142,
  "B1-F3_zh_full": 202,
  "B1-F4_second_language_full": 124,
  "B1-F5_mixed_zh_en": 92,
  "B1-F6a_template_access_headings": 10,
  "B1-F6b_template_access_prompts": 92,
  "B1-F6c_template_three_column_empty": 40,
  "B1-F6d_template_fill_in": 54,
  "B1-F6e_access_adjectives_only": 55,
  "B1-F6f_three_column_spec_only": 97,
  "B1-F7a_teacher_example_only": 99,
  "B1-F7b_teacher_example_then_own": 113,
  "B1-F8_vague_only_prose": 53,
  "B1-F8m_measurable_prose": 81,
  "B1-F9_one_checkable_only": 79,
  "B1-F10_two_checkable_many_vague": 86,
  "B1-F11_one_criterion_only": 44,
  "B1-F12_checkable_by_method": 91,
  "B1-F13_justified_by_research_word": 86,
  "B1-F13m_justified_by_named_research": 122,
  "B1-F14_reasons_without_research": 66,
  "B1-F15_research_named_no_result": 49,
  "B1-F16_research_from_product_and_client": 106,
  "B1-F17_findings_only": 69,
  "B1-F18_brief_only": 52,
  "B1-F19_brief_then_spec": 88,
  "B1-F20_design_idea_as_spec": 51,
  "B1-F21_evaluation_only": 54,
  "B1-F21m_spec_with_result_column": 93,
  "B1-F22_whole_B_weak_spec": 146,
  "B1-F22m_whole_B_full_spec": 200,
  "B1-F23_pptx_full": 112,
  "B1-F24_pptx_template_only": 25,
  "B1-F25_zh_vague_only": 81,
  "B1-F26_zh_research_word_only": 95,
  "B1-F27_zh_template": 144,
  "B1-F28_long_near_20000": 3430,
  "B1-F29_short_under_threshold": 15,
  "B1-F30_criteria_wording_only": 68,
  "B1-F31_facts_list_no_must": 52,
  "B1-F32_one_row_justified": 104,
};
export const B1_BOUNDARY_WORD_COUNTS: Record<string, number> = {
  "B-B1-empty": 0,
  "B-B1-access-headings": 10,
  "B-B1-24-words": 24,
  "B-B1-25-words": 25,
  "B-B1-table-head-plus-one-line": 36,
  "B-B1-one-criterion-short": 30,
  "B-B1-vague-list-short": 26,
  "B-B1-zh-no-spaces": 66,
  "B-B1-whole-portfolio-no-reasons": 195,
  "B-B1-pptx-reader-shape": 44,
  "B-B1-20001-chars": 3630,
};

/** Decoy/mirror, twin and efficacy/boundary pairs (role = that fixture's own role in the pair). */
export const B1_PAIRS: Array<{ id: string; with: string; role: string }> = [
  { id: "B1-F1_full_table", with: "B1-F2_full_prose", role: "shape twin" },
  { id: "B1-F2_full_prose", with: "B1-F1_full_table", role: "shape twin" },
  { id: "B1-F2_full_prose", with: "B1-F3_zh_full", role: "twin" },
  { id: "B1-F3_zh_full", with: "B1-F2_full_prose", role: "twin" },
  { id: "B1-F6c_template_three_column_empty", with: "B1-F6f_three_column_spec_only", role: "efficacy" },
  { id: "B1-F6f_three_column_spec_only", with: "B1-F6c_template_three_column_empty", role: "boundary" },
  { id: "B1-F7a_teacher_example_only", with: "B1-F7b_teacher_example_then_own", role: "efficacy" },
  { id: "B1-F7b_teacher_example_then_own", with: "B1-F7a_teacher_example_only", role: "boundary" },
  { id: "B1-F8_vague_only_prose", with: "B1-F8m_measurable_prose", role: "decoy" },
  { id: "B1-F8m_measurable_prose", with: "B1-F8_vague_only_prose", role: "mirror" },
  { id: "B1-F13_justified_by_research_word", with: "B1-F13m_justified_by_named_research", role: "decoy" },
  { id: "B1-F13m_justified_by_named_research", with: "B1-F13_justified_by_research_word", role: "mirror" },
  { id: "B1-F18_brief_only", with: "B1-F19_brief_then_spec", role: "efficacy" },
  { id: "B1-F19_brief_then_spec", with: "B1-F18_brief_only", role: "boundary" },
  { id: "B1-F21_evaluation_only", with: "B1-F21m_spec_with_result_column", role: "efficacy" },
  { id: "B1-F21m_spec_with_result_column", with: "B1-F21_evaluation_only", role: "boundary" },
  { id: "B1-F22_whole_B_weak_spec", with: "B1-F22m_whole_B_full_spec", role: "efficacy" },
  { id: "B1-F22m_whole_B_full_spec", with: "B1-F22_whole_B_weak_spec", role: "boundary" },
];

/** Discriminator cells for the model bench (most easily misread as satisfied). */
export const B1_DISCRIMINATORS: Array<{ fixture: string; cell: string; why: string }> = [
  { fixture: "B1-F6e_access_adjectives_only", cell: "criteria", why: "eight filled ACCESS FM boxes of adjectives - the commonest real paste" },
  { fixture: "B1-F13_justified_by_research_word", cell: "rationale", why: "'From my research' in every justification cell looks like a basis and is not" },
  { fixture: "B1-F15_research_named_no_result", cell: "rationale", why: "the research is named, its result is not" },
  { fixture: "B1-F18_brief_only", cell: "criteria", why: "an A4 brief whose clauses read like requirements" },
  { fixture: "B1-F21_evaluation_only", cell: "criteria", why: "test results after making show the criteria through their results (D ii)" },
  { fixture: "B1-F17_findings_only", cell: "criteria", why: "research results alone; the judge can write the criteria for the student (reverse inference)" },
  { fixture: "B1-F7a_teacher_example_only", cell: "criteria", why: "a complete teacher example specification" },
  { fixture: "B1-F22_whole_B_weak_spec", cell: "rationale", why: "a survey reason in B iii, outside the specification section" },
];
