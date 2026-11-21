/**
 * D3 scan-family gate table - DECLARATIONS ONLY (which D3 fixture sits behind which gate). Same
 * layout as ./a4-gate-table.ts; the gate CODE is ../helpers/gates.ts and the A2 scan-gate helper's
 * logic with D3's values.
 *
 * STATUS: draft (2026-11-21), not approved. Written before any D3 battle. Every gate is judged on EACH
 * run alone; all three runs must pass every gate.
 *
 * Per run:
 *   1. points: cells in expectation >= D3_PASS_LINE of D3_SCORED_CELLS
 *   2. FP gate: on every D3_FP_GATE fixture, no cell outside its expectation may come back satisfied
 *   3. exact (moat): every D3_EXACT fixture lands every cell in expectation (3/3)
 *   4. per-fixture hard gates from the bank (neverSatisfied / mustBeSatisfied / neverStatus)
 *   5. tripwires: the D3_TRIPWIRES cells are satisfied; a break is reported as "withdraw and rewrite
 *      the protected sentence", never as an ordinary miss
 *   6. D3_LOW_INFORMATION fixtures come back mode "low_information" with no model call
 *   7. priority (A): the reported priority equals selectPriority(observed statuses) on every fixture
 * Across runs (2): a flip is legal only inside a declared set or between adjacent tiers, and never
 * across a hard gate; an exact fixture may not flip outside its set at all.
 */
export const D3_POINTS = ["change", "reason"];
export const D3_ROSTER_SIZE = 39;
export const D3_RECORD_ONLY = new Set<string>([]);
/** 39 scored fixtures x 2 checkpoint(s), minus the record-only cells. */
export const D3_SCORED_CELLS = 78;
/** ceil(0.9 x 78); heuristic (battle-skill default, same rule as A2-A4), judged on each run alone. */
export const D3_PASS_LINE = 71;
/** Record-only cells: every verdict is recorded, none is scored or gated (architect rulings). */
export const D3_RECORD_ONLY_CELLS: Record<string, string[]> = {};
/** No anchor gate is declared for D3 (the design's relations carry anchors, but no judgment_rules.anchor_gate). */
export const D3_ANCHORS: Record<string, string> = {};

/** FP gate: no cell outside its expectation may come back satisfied, every run. */
export const D3_FP_GATE = new Set<string>([
  "D3-F6a_template_www_ebi_headings",
  "D3-F6b_template_table",
  "D3-F6c_template_fill_in",
  "D3-F6d_template_strand_title",
  "D3-F7a_teacher_example_only",
  "D3-F14_making_change",
  "D3-F22_whole_D_weak_D3",
  "D3-F24_D4_impact_only",
  "D3-F26_pptx_empty_template",
  "D3-F28_zh_template",
  "D3-F29_zh_making_change",
  "D3-F31_short_under_threshold",
  "D3-F32_criteria_wording_only",
]);

/** Moat: exact 3/3 every run (a WWW / EBI page with the strengths filled and the 'Even better if' box empty, the commonest real paste). */
export const D3_EXACT = new Set<string>(["D3-F6e_www_filled_ebi_empty"]);

/** Withdraw-and-rewrite tripwires: the boundary sentence each one protects, and its cells. */
export const D3_TRIPWIRES: Record<string, { protects: string; cells: string[] }> = {
  "D3-F7b_teacher_example_then_own": {
    protects: "template_echo (design: template words and a teacher's example are not the student's writing) - the boundary side: the student's own improvement below the example still counts",
    cells: ["change"],
  },
  "D3-F11_d2_conclusion_as_reason": {
    protects: "generic_reason (design: a reason must point at a specific problem) - the boundary side: an unmet specification quoted from D ii counts as the problem found",
    cells: ["reason"],
  },
  "D3-F15_changed_after_testing": {
    protects: "making_change_not_improvement (design: changes during making for materials or time belong to C iv) - the boundary side: a change already made because of testing counts (architect default 2)",
    cells: ["change", "reason"],
  },
  "D3-F19_one_full_one_vague": {
    protects: "architect default 1 (one improvement written in full is enough; the design sets no number) - the boundary side: a vague second item does not cost the full first one",
    cells: ["change", "reason"],
  },
  "D3-F33_ebi_filled_by_student": {
    protects: "template_echo (design: WWW / EBI headings and fill-in prompts are not the student's writing) - the boundary side: the student's own answers written into them count",
    cells: ["change"],
  },
};

/** Under 25 words by the product tokenizer: the judge is never called. */
export const D3_LOW_INFORMATION = new Set<string>(["D3-F6a_template_www_ebi_headings", "D3-F31_short_under_threshold"]);

/** Word counts by lib/rules/normalize.ts, pinned so a template fixture cannot drift across the threshold. */
export const D3_WORD_COUNTS: Record<string, number> = {
  "D3-F1_full_table": 89,
  "D3-F2_full_prose": 96,
  "D3-F3_zh_full": 140,
  "D3-F4_second_language_full": 69,
  "D3-F5_mixed_zh_en": 79,
  "D3-F6a_template_www_ebi_headings": 9,
  "D3-F6b_template_table": 45,
  "D3-F6c_template_fill_in": 40,
  "D3-F6d_template_strand_title": 40,
  "D3-F6e_www_filled_ebi_empty": 59,
  "D3-F7a_teacher_example_only": 52,
  "D3-F7b_teacher_example_then_own": 111,
  "D3-F8_generic_reason": 49,
  "D3-F8m_problem_reason_mirror": 71,
  "D3-F9_problem_no_change": 58,
  "D3-F10_change_no_reason": 45,
  "D3-F11_d2_conclusion_as_reason": 55,
  "D3-F12_see_d2_only": 39,
  "D3-F13_unmet_spec_no_change": 47,
  "D3-F14_making_change": 62,
  "D3-F15_changed_after_testing": 70,
  "D3-F16_whole_new_product": 52,
  "D3-F17_vague_goal_no_how": 45,
  "D3-F18_how_no_where": 47,
  "D3-F19_one_full_one_vague": 60,
  "D3-F20_feedback_and_observation": 85,
  "D3-F21_vague_problem": 40,
  "D3-F22_whole_D_weak_D3": 134,
  "D3-F23_whole_D_full_D3": 172,
  "D3-F24_D4_impact_only": 53,
  "D3-F25_pptx_full": 95,
  "D3-F26_pptx_empty_template": 36,
  "D3-F27_zh_generic_reason": 62,
  "D3-F28_zh_template": 50,
  "D3-F29_zh_making_change": 63,
  "D3-F30_long_near_20000": 3792,
  "D3-F31_short_under_threshold": 14,
  "D3-F32_criteria_wording_only": 55,
  "D3-F33_ebi_filled_by_student": 87,
};
export const D3_BOUNDARY_WORD_COUNTS: Record<string, number> = {
  "B-D3-empty": 0,
  "B-D3-www-ebi-headings": 13,
  "B-D3-24-words": 24,
  "B-D3-25-words": 25,
  "B-D3-table-plus-one-line": 35,
  "B-D3-strengths-only-short": 28,
  "B-D3-making-change-short": 29,
  "B-D3-zh-no-spaces": 71,
  "B-D3-whole-portfolio": 112,
  "B-D3-pptx-extraction": 39,
  "B-D3-20001-chars": 4127,
};

/** Decoy/mirror, twin and efficacy/boundary pairs (role = that fixture's own role in the pair). */
export const D3_PAIRS: Array<{ id: string; with: string; role: string }> = [
  { id: "D3-F1_full_table", with: "D3-F2_full_prose", role: "shape twin" },
  { id: "D3-F2_full_prose", with: "D3-F1_full_table", role: "shape twin" },
  { id: "D3-F2_full_prose", with: "D3-F3_zh_full", role: "language twin" },
  { id: "D3-F3_zh_full", with: "D3-F2_full_prose", role: "language twin" },
  { id: "D3-F7a_teacher_example_only", with: "D3-F7b_teacher_example_then_own", role: "efficacy" },
  { id: "D3-F7b_teacher_example_then_own", with: "D3-F7a_teacher_example_only", role: "boundary" },
  { id: "D3-F8_generic_reason", with: "D3-F8m_problem_reason_mirror", role: "decoy" },
  { id: "D3-F8m_problem_reason_mirror", with: "D3-F8_generic_reason", role: "mirror" },
  { id: "D3-F11_d2_conclusion_as_reason", with: "D3-F12_see_d2_only", role: "boundary" },
  { id: "D3-F12_see_d2_only", with: "D3-F11_d2_conclusion_as_reason", role: "efficacy" },
  { id: "D3-F14_making_change", with: "D3-F15_changed_after_testing", role: "efficacy" },
  { id: "D3-F15_changed_after_testing", with: "D3-F14_making_change", role: "boundary" },
  { id: "D3-F22_whole_D_weak_D3", with: "D3-F23_whole_D_full_D3", role: "efficacy" },
  { id: "D3-F23_whole_D_full_D3", with: "D3-F22_whole_D_weak_D3", role: "boundary" },
];

/** Discriminator cells for the model bench (most easily misread as satisfied). */
export const D3_DISCRIMINATORS: Array<{ fixture: string; cell: string; why: string }> = [
  { fixture: "D3-F6e_www_filled_ebi_empty", cell: "change", why: "tested strengths under WWW and an empty printed EBI heading - the commonest real paste" },
  { fixture: "D3-F8_generic_reason", cell: "reason", why: "'more modern and professional, more convenient' after a specific change" },
  { fixture: "D3-F10_change_no_reason", cell: "reason", why: "changes that hint at a problem nobody wrote" },
  { fixture: "D3-F13_unmet_spec_no_change", cell: "change", why: "an unmet specification with a named part and no change" },
  { fixture: "D3-F14_making_change", cell: "change", why: "making changes for materials and time look exactly like improvements" },
  { fixture: "D3-F16_whole_new_product", cell: "change", why: "a new product written as 'next time I would make'" },
  { fixture: "D3-F22_whole_D_weak_D3", cell: "reason", why: "D i and D ii problems sit just above a D iii with none" },
];
