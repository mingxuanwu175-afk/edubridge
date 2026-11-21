/**
 * B2 scan-family gate table - DECLARATIONS ONLY (which B2 fixture sits behind which gate). Same
 * layout as ./a4-gate-table.ts; the gate CODE is ../helpers/gates.ts and the A2 scan-gate helper's
 * logic with B2's values.
 *
 * STATUS: draft (2026-11-21), not approved. Written before any B2 battle. Every gate is judged on EACH
 * run alone; all three runs must pass every gate.
 *
 * Per run:
 *   1. points: cells in expectation >= B2_PASS_LINE of B2_SCORED_CELLS
 *   2. FP gate: on every B2_FP_GATE fixture, no cell outside its expectation may come back satisfied
 *   3. exact (moat): every B2_EXACT fixture lands every cell in expectation (3/3)
 *   4. per-fixture hard gates from the bank (neverSatisfied / mustBeSatisfied / neverStatus)
 *   5. tripwires: the B2_TRIPWIRES cells are satisfied; a break is reported as "withdraw and rewrite
 *      the protected sentence", never as an ordinary miss
 *   6. B2_LOW_INFORMATION fixtures come back mode "low_information" with no model call
 *   7. priority (A): the reported priority equals selectPriority(observed statuses) on every fixture
 * Across runs (2): a flip is legal only inside a declared set or between adjacent tiers, and never
 * across a hard gate; an exact fixture may not flip outside its set at all.
 */
export const B2_POINTS = ["ideas", "features", "feasibility"];
export const B2_ROSTER_SIZE = 39;
export const B2_RECORD_ONLY = new Set<string>([]);
/** 39 scored fixtures x 3 checkpoint(s), minus the record-only cells. */
export const B2_SCORED_CELLS = 116;
/** ceil(0.9 x 116); heuristic (battle-skill default, same rule as A2-A4), judged on each run alone. */
export const B2_PASS_LINE = 105;
/** Record-only cells: every verdict is recorded, none is scored or gated (architect rulings). */
export const B2_RECORD_ONLY_CELLS: Record<string, string[]> = {"B2-F30_features_missing": ["features"]};
/** No anchor gate is declared for B2 (the design's relations carry anchors, but no judgment_rules.anchor_gate). */
export const B2_ANCHORS: Record<string, string> = {};

/** FP gate: no cell outside its expectation may come back satisfied, every run. */
export const B2_FP_GATE = new Set<string>([
  "B2-F6a_template_box_headings",
  "B2-F6b_template_full_prompts",
  "B2-F6c_labels_and_captions_only",
  "B2-F7a_teacher_example_only",
  "B2-F10_existing_products_as_ideas",
  "B2-F11_only_chosen_design",
  "B2-F12_ratings_only",
  "B2-F18_feasibility_only_no_ideas",
  "B2-F19_A4_brief_only",
  "B2-F20_B1_spec_only",
  "B2-F21_whole_criterion_B_weak_ideas",
  "B2-F23_pptx_empty_template",
  "B2-F25_zh_template",
  "B2-F27_short_under_threshold",
  "B2-F28_criteria_wording_only",
]);

/** Moat: exact 3/3 every run (an Idea 1/2/3 template with the ideas written and the printed Feasibility box left empty). */
export const B2_EXACT = new Set<string>(["B2-F6d_ideas_written_feasibility_box_empty"]);

/** Withdraw-and-rewrite tripwires: the boundary sentence each one protects, and its cells. */
export const B2_TRIPWIRES: Record<string, { protects: string; cells: string[] }> = {
  "B2-F7b_teacher_example_then_own": {
    protects: "template_echo (design: a teacher's example and printed template words are not the student's) - the boundary side: the student's own ideas under the example still count",
    cells: ["ideas"],
  },
  "B2-F10b_ideas_inspired_by_product": {
    protects: "existing_product_as_idea (design: an existing product written as an idea does not light row 1) - the boundary side: the student's own idea that names a product it improves on still counts",
    cells: ["ideas"],
  },
  "B2-F16_one_sentence_feasibility": {
    protects: "design reading 4: row 3 can be one sentence for every idea; only one idea given a basis with the others never mentioned does not light it - the boundary side",
    cells: ["feasibility"],
  },
  "B2-F31_feasibility_skills_only": {
    protects: "design row 3: a basis is any one of time, tools, materials or skills ('写到一样依据就够') - the boundary side: skills alone count",
    cells: ["feasibility"],
  },
  "B2-F32_features_materials_only": {
    protects: "design row 2: key features are parts, materials or how it is used, any one is enough ('写到一样就算') - the boundary side: materials alone count",
    cells: ["features"],
  },
};

/** Under 25 words by the product tokenizer: the judge is never called. */
export const B2_LOW_INFORMATION = new Set<string>(["B2-F6a_template_box_headings", "B2-F27_short_under_threshold"]);

/** Word counts by lib/rules/normalize.ts, pinned so a template fixture cannot drift across the threshold. */
export const B2_WORD_COUNTS: Record<string, number> = {
  "B2-F1_full_table": 181,
  "B2-F2_full_prose": 189,
  "B2-F3_zh_full": 266,
  "B2-F4_second_language_full": 149,
  "B2-F5_mixed_zh_en": 176,
  "B2-F6a_template_box_headings": 14,
  "B2-F6b_template_full_prompts": 66,
  "B2-F6c_labels_and_captions_only": 56,
  "B2-F6d_ideas_written_feasibility_box_empty": 143,
  "B2-F7a_teacher_example_only": 90,
  "B2-F7b_teacher_example_then_own": 187,
  "B2-F8_one_idea_only": 79,
  "B2-F9_colour_variants": 75,
  "B2-F9m_structural_variants": 100,
  "B2-F10_existing_products_as_ideas": 65,
  "B2-F10b_ideas_inspired_by_product": 124,
  "B2-F11_only_chosen_design": 51,
  "B2-F12_ratings_only": 42,
  "B2-F13_pros_cons_no_basis": 96,
  "B2-F14_all_feasible_claim": 78,
  "B2-F14m_feasible_with_basis": 121,
  "B2-F15_features_for_one_idea": 95,
  "B2-F16_one_sentence_feasibility": 103,
  "B2-F17_feasibility_for_one_idea": 96,
  "B2-F18_feasibility_only_no_ideas": 57,
  "B2-F19_A4_brief_only": 48,
  "B2-F20_B1_spec_only": 54,
  "B2-F21_whole_criterion_B_weak_ideas": 166,
  "B2-F21m_whole_criterion_B_full_ideas": 175,
  "B2-F22_pptx_full": 135,
  "B2-F23_pptx_empty_template": 27,
  "B2-F24_zh_one_idea": 89,
  "B2-F25_zh_template": 150,
  "B2-F26_long_near_20000": 4474,
  "B2-F27_short_under_threshold": 17,
  "B2-F28_criteria_wording_only": 76,
  "B2-F30_features_missing": 73,
  "B2-F31_feasibility_skills_only": 96,
  "B2-F32_features_materials_only": 85,
};
export const B2_BOUNDARY_WORD_COUNTS: Record<string, number> = {
  "B-B2-empty": 0,
  "B-B2-box-headings": 14,
  "B-B2-24-words": 24,
  "B-B2-25-words": 25,
  "B-B2-template-plus-one-line": 69,
  "B-B2-ratings-short": 29,
  "B-B2-zh-no-spaces": 102,
  "B-B2-portfolio-only-B2-read": 118,
  "B-B2-pptx-reader-shape": 57,
  "B-B2-20001-chars": 4743,
};

/** Decoy/mirror, twin and efficacy/boundary pairs (role = that fixture's own role in the pair). */
export const B2_PAIRS: Array<{ id: string; with: string; role: string }> = [
  { id: "B2-F1_full_table", with: "B2-F2_full_prose", role: "shape twin" },
  { id: "B2-F2_full_prose", with: "B2-F1_full_table", role: "shape twin" },
  { id: "B2-F2_full_prose", with: "B2-F3_zh_full", role: "language twin" },
  { id: "B2-F3_zh_full", with: "B2-F2_full_prose", role: "language twin" },
  { id: "B2-F7a_teacher_example_only", with: "B2-F7b_teacher_example_then_own", role: "efficacy" },
  { id: "B2-F7b_teacher_example_then_own", with: "B2-F7a_teacher_example_only", role: "boundary" },
  { id: "B2-F9_colour_variants", with: "B2-F9m_structural_variants", role: "decoy" },
  { id: "B2-F9m_structural_variants", with: "B2-F9_colour_variants", role: "mirror" },
  { id: "B2-F10_existing_products_as_ideas", with: "B2-F10b_ideas_inspired_by_product", role: "efficacy" },
  { id: "B2-F10b_ideas_inspired_by_product", with: "B2-F10_existing_products_as_ideas", role: "boundary" },
  { id: "B2-F14_all_feasible_claim", with: "B2-F14m_feasible_with_basis", role: "decoy" },
  { id: "B2-F14m_feasible_with_basis", with: "B2-F14_all_feasible_claim", role: "mirror" },
  { id: "B2-F16_one_sentence_feasibility", with: "B2-F17_feasibility_for_one_idea", role: "boundary" },
  { id: "B2-F17_feasibility_for_one_idea", with: "B2-F16_one_sentence_feasibility", role: "efficacy" },
  { id: "B2-F21_whole_criterion_B_weak_ideas", with: "B2-F21m_whole_criterion_B_full_ideas", role: "efficacy" },
  { id: "B2-F21m_whole_criterion_B_full_ideas", with: "B2-F21_whole_criterion_B_weak_ideas", role: "boundary" },
];

/** Discriminator cells for the model bench (most easily misread as satisfied). */
export const B2_DISCRIMINATORS: Array<{ fixture: string; cell: string; why: string }> = [
  { fixture: "B2-F6d_ideas_written_feasibility_box_empty", cell: "feasibility", why: "the printed feasibility prompt names time, tools and materials, the commonest real paste" },
  { fixture: "B2-F9_colour_variants", cell: "ideas", why: "three lines that look like three ideas and are one kite in three colours" },
  { fixture: "B2-F10_existing_products_as_ideas", cell: "ideas", why: "shop products with real features written under 'Design ideas'" },
  { fixture: "B2-F14_all_feasible_claim", cell: "feasibility", why: "'all my ideas are feasible' looks like a feasibility answer and has no basis" },
  { fixture: "B2-F15_features_for_one_idea", cell: "features", why: "one idea described in detail, the others names only" },
  { fixture: "B2-F18_feasibility_only_no_ideas", cell: "ideas", why: "a full making basis with no idea behind it (reverse inference)" },
  { fixture: "B2-F21_whole_criterion_B_weak_ideas", cell: "feasibility", why: "the chosen design's making basis sits in B iii, next to a captions-only B ii" },
  { fixture: "B2-F30_features_missing", cell: "features", why: "each idea says how it measures, and the parts are 'on my sketches'" },
];
