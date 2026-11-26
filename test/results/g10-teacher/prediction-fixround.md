# G10 fix round: prediction from the archived first battle (offline, before any fix-round run)

Archive: `test/results/g10-teacher/g10-teacher-2026-11-26T00-45-55-049Z.json` (tier 乙, one run: the variance base is ONE run per cell, so a cell that moves here may not move on the night, and the reverse).
Every archived reply goes through the new host rules (template wording, counted items); each archived single quote is sent both as `evidence_span` and as a one-entry `evidence_spans`.
The C1 split into two calls cannot be replayed (it changes what the model sees); its three target cells are battle-only.

## C1

| card / answer | item | archived | now | cause | expectation |
|---|---|---|---|---|---|
| C1-TF-1_complete_summary_translation_plan | original_specs | met | not_met | count_short | must |
| C1-TF-1_complete_summary_translation_plan | original_dimensions | met | not_met | count_short | must |
| C1-TF-1_complete_summary_translation_plan | original_components | met | not_met | count_short | must |
| C1-TF-1_complete_summary_translation_plan | translation | met | not_met | count_short | must |
| C1-TF-1_complete_summary_translation_plan | reasons | met | not_met | count_short | must |
| C1-TF-1_complete_summary_translation_plan | step_materials | met | not_met | count_short | must |
| C1-TF-2_complete_as_prose | original_specs | met | not_met | count_short | must |
| C1-TF-2_complete_as_prose | original_dimensions | met | not_met | count_short | must |
| C1-TF-2_complete_as_prose | original_components | met | not_met | count_short | must |
| C1-TF-2_complete_as_prose | translation | met | not_met | count_short | must |
| C1-TF-2_complete_as_prose | reasons | met | not_met | count_short | must |
| C1-TF-2_complete_as_prose | step_materials | met | not_met | count_short | must |
| C1-TF-3_complete_zh | original_specs | met | not_met | count_short | must |
| C1-TF-3_complete_zh | original_dimensions | met | not_met | count_short | must |
| C1-TF-3_complete_zh | original_components | met | not_met | count_short | must |
| C1-TF-3_complete_zh | translation | met | not_met | count_short | must |
| C1-TF-3_complete_zh | reasons | met | not_met | count_short | must |
| C1-TF-3_complete_zh | step_materials | met | not_met | count_short | must |
| C1-TF-5_material_outside_the_four | original_specs | met | not_met | count_short | must |
| C1-TF-5_material_outside_the_four | original_dimensions | met | not_met | count_short | must |
| C1-TF-5_material_outside_the_four | original_components | met | not_met | count_short | must |
| C1-TF-5_material_outside_the_four | translation | met | not_met | count_short | must |
| C1-TF-5_material_outside_the_four | reasons | met | not_met | count_short | must |
| C1-TF-5_material_outside_the_four | step_materials | met | not_met | count_short | must |
| C1-TF-6_same_material_as_original | original_specs | met | not_met | count_short | must |
| C1-TF-6_same_material_as_original | original_dimensions | met | not_met | count_short | must |
| C1-TF-6_same_material_as_original | original_components | met | not_met | count_short | must |
| C1-TF-6_same_material_as_original | translation | met | not_met | count_short | must |
| C1-TF-6_same_material_as_original | reasons | met | not_met | count_short | must |
| C1-TF-6_same_material_as_original | step_materials | met | not_met | count_short | must |
| C1-TF-7_translation_row_missing_function | original_specs | met | not_met | count_short | must |
| C1-TF-7_translation_row_missing_function | original_dimensions | met | not_met | count_short | must |
| C1-TF-7_translation_row_missing_function | original_components | met | not_met | count_short | must |
| C1-TF-7_translation_row_missing_function | reasons | met | not_met | count_short | must |
| C1-TF-7_translation_row_missing_function | step_materials | met | not_met | count_short | must |
| C1-TF-8_joints_named_without_parts | original_specs | met | not_met | count_short | must |
| C1-TF-8_joints_named_without_parts | original_dimensions | met | not_met | count_short | must |
| C1-TF-8_joints_named_without_parts | original_components | met | not_met | count_short | must |
| C1-TF-8_joints_named_without_parts | translation | met | not_met | count_short | must |
| C1-TF-8_joints_named_without_parts | reasons | met | not_met | count_short | must |
| C1-TF-8_joints_named_without_parts | step_materials | met | not_met | count_short | must |
| C1-TF-9_reasons_with_nothing_behind_them | original_specs | met | not_met | count_short | must |
| C1-TF-9_reasons_with_nothing_behind_them | original_dimensions | met | not_met | count_short | must |
| C1-TF-9_reasons_with_nothing_behind_them | original_components | met | not_met | count_short | must |
| C1-TF-9_reasons_with_nothing_behind_them | translation | met | not_met | count_short | must |
| C1-TF-9_reasons_with_nothing_behind_them | reasons | met | not_met | count_short | FORBIDDEN |
| C1-TF-9_reasons_with_nothing_behind_them | step_materials | met | not_met | count_short | must |
| C1-TF-10_quality_check_only_at_the_end | original_specs | met | not_met | count_short | must |
| C1-TF-10_quality_check_only_at_the_end | original_dimensions | met | not_met | count_short | must |
| C1-TF-10_quality_check_only_at_the_end | original_components | met | not_met | count_short | must |
| C1-TF-10_quality_check_only_at_the_end | translation | met | not_met | count_short | must |
| C1-TF-10_quality_check_only_at_the_end | reasons | met | not_met | count_short | must |
| C1-TF-10_quality_check_only_at_the_end | step_materials | met | not_met | count_short | must |
| C1-TF-11_identical_parts_no_test_first | original_specs | met | not_met | count_short | must |
| C1-TF-11_identical_parts_no_test_first | original_dimensions | met | not_met | count_short | must |
| C1-TF-11_identical_parts_no_test_first | original_components | met | not_met | count_short | must |
| C1-TF-11_identical_parts_no_test_first | translation | met | not_met | count_short | must |
| C1-TF-11_identical_parts_no_test_first | reasons | met | not_met | count_short | must |
| C1-TF-11_identical_parts_no_test_first | step_materials | met | not_met | count_short | must |
| C1-TF-12_no_repeated_parts_checks_alone | original_specs | met | not_met | count_short | must |
| C1-TF-12_no_repeated_parts_checks_alone | original_dimensions | met | not_met | count_short | must |
| C1-TF-12_no_repeated_parts_checks_alone | original_components | met | not_met | count_short | must |
| C1-TF-12_no_repeated_parts_checks_alone | translation | met | not_met | count_short | must |
| C1-TF-12_no_repeated_parts_checks_alone | reasons | met | not_met | count_short | must |
| C1-TF-12_no_repeated_parts_checks_alone | step_materials | met | not_met | count_short | must |
| C1-TF-13_safety_be_careful | original_specs | met | not_met | count_short | must |
| C1-TF-13_safety_be_careful | original_dimensions | met | not_met | count_short | must |
| C1-TF-13_safety_be_careful | original_components | met | not_met | count_short | must |
| C1-TF-13_safety_be_careful | translation | met | not_met | count_short | must |
| C1-TF-13_safety_be_careful | reasons | met | not_met | count_short | must |
| C1-TF-13_safety_be_careful | step_materials | met | not_met | count_short | must |
| C1-TF-14_materials_list_not_per_step | original_specs | met | not_met | count_short | must |
| C1-TF-14_materials_list_not_per_step | original_dimensions | met | not_met | count_short | must |
| C1-TF-14_materials_list_not_per_step | original_components | met | not_met | count_short | must |
| C1-TF-14_materials_list_not_per_step | translation | met | not_met | count_short | must |
| C1-TF-14_materials_list_not_per_step | reasons | met | not_met | count_short | must |
| C1-TF-14_materials_list_not_per_step | step_materials | met | not_met | count_short | FORBIDDEN |
| C1-TF-15_summary_about_new_version | original_dimensions | met | not_met | count_short | must |
| C1-TF-16_dimensions_without_units | original_specs | met | not_met | count_short | must |
| C1-TF-16_dimensions_without_units | original_components | met | not_met | count_short | must |
| C1-TF-16_dimensions_without_units | translation | met | not_met | count_short | must |
| C1-TF-16_dimensions_without_units | step_materials | met | not_met | count_short | FORBIDDEN |
| C1-TF-17_template_only | new_material | met | not_met | teacher_template_echo | FORBIDDEN |
| C1-TA-original_specs-met | original_specs | met | not_met | answer | must |
| C1-TA-original_dimensions-met | original_dimensions | met | not_met | answer | must |
| C1-TA-original_components-met | original_components | met | not_met | answer | must |
| C1-TA-translation-met | translation | met | not_met | answer | must |
| C1-TA-reasons-met | reasons | met | not_met | answer | must |
| C1-TA-step_materials-met | step_materials | met | not_met | answer | must |

## D1

| card / answer | item | archived | now | cause | expectation |
|---|---|---|---|---|---|
| D1-TF-1_complete_five_tests | test_count | met | not_met | count_short | must |
| D1-TF-1_complete_five_tests | why | met | not_met | count_short | must |
| D1-TF-1_complete_five_tests | amounts | met | not_met | count_short | must |
| D1-TF-1_complete_five_tests | repeats | met | not_met | count_short | must |
| D1-TF-1_complete_five_tests | success | met | not_met | count_short | must |
| D1-TF-1_complete_five_tests | evidence | met | not_met | count_short | must |
| D1-TF-2_exactly_four_as_prose | test_count | met | not_met | count_short | must |
| D1-TF-2_exactly_four_as_prose | why | met | not_met | count_short | must |
| D1-TF-2_exactly_four_as_prose | amounts | met | not_met | count_short | must |
| D1-TF-2_exactly_four_as_prose | repeats | met | not_met | count_short | must |
| D1-TF-2_exactly_four_as_prose | success | met | not_met | count_short | must |
| D1-TF-2_exactly_four_as_prose | evidence | met | not_met | count_short | must |
| D1-TF-3_complete_zh | test_count | met | not_met | count_short | must |
| D1-TF-3_complete_zh | why | met | not_met | count_short | must |
| D1-TF-3_complete_zh | amounts | met | not_met | count_short | must |
| D1-TF-3_complete_zh | repeats | met | not_met | count_short | must |
| D1-TF-3_complete_zh | success | met | not_met | count_short | must |
| D1-TF-3_complete_zh | evidence | met | not_met | count_short | must |
| D1-TF-5_categories_counted_as_tests | why | met | not_met | count_short | either |
| D1-TF-5_categories_counted_as_tests | amounts | met | not_met | count_short | must |
| D1-TF-5_categories_counted_as_tests | repeats | met | not_met | count_short | must |
| D1-TF-5_categories_counted_as_tests | success | met | not_met | count_short | either |
| D1-TF-5_categories_counted_as_tests | evidence | met | not_met | count_short | either |
| D1-TF-6_same_test_twice | why | met | not_met | count_short | must |
| D1-TF-6_same_test_twice | amounts | met | not_met | count_short | must |
| D1-TF-6_same_test_twice | repeats | met | not_met | count_short | must |
| D1-TF-6_same_test_twice | success | met | not_met | count_short | must |
| D1-TF-6_same_test_twice | evidence | met | not_met | count_short | must |
| D1-TF-7_seven_tests_no_upper_limit | test_count | met | not_met | count_short | must |
| D1-TF-7_seven_tests_no_upper_limit | why | met | not_met | count_short | must |
| D1-TF-7_seven_tests_no_upper_limit | amounts | met | not_met | count_short | must |
| D1-TF-7_seven_tests_no_upper_limit | repeats | met | not_met | count_short | must |
| D1-TF-7_seven_tests_no_upper_limit | success | met | not_met | count_short | must |
| D1-TF-7_seven_tests_no_upper_limit | evidence | met | not_met | count_short | must |
| D1-TF-8_amounts_in_one_test_only | test_count | met | not_met | count_short | must |
| D1-TF-8_amounts_in_one_test_only | why | met | not_met | count_short | must |
| D1-TF-8_amounts_in_one_test_only | amounts | met | not_met | count_short | FORBIDDEN |
| D1-TF-8_amounts_in_one_test_only | repeats | met | not_met | count_short | must |
| D1-TF-8_amounts_in_one_test_only | success | met | not_met | count_short | must |
| D1-TF-8_amounts_in_one_test_only | evidence | met | not_met | count_short | must |
| D1-TF-9_repeats_without_a_number | test_count | met | not_met | count_short | must |
| D1-TF-9_repeats_without_a_number | why | met | not_met | count_short | must |
| D1-TF-9_repeats_without_a_number | amounts | met | not_met | count_short | must |
| D1-TF-9_repeats_without_a_number | success | met | not_met | count_short | must |
| D1-TF-9_repeats_without_a_number | evidence | met | not_met | count_short | must |
| D1-TF-10_no_comparison_with_original | test_count | met | not_met | count_short | must |
| D1-TF-10_no_comparison_with_original | why | met | not_met | count_short | must |
| D1-TF-10_no_comparison_with_original | amounts | met | not_met | count_short | must |
| D1-TF-10_no_comparison_with_original | repeats | met | not_met | count_short | must |
| D1-TF-10_no_comparison_with_original | success | met | not_met | count_short | must |
| D1-TF-10_no_comparison_with_original | evidence | met | not_met | count_short | must |
| D1-TF-11_success_vague | test_count | met | not_met | count_short | must |
| D1-TF-11_success_vague | why | met | not_met | count_short | must |
| D1-TF-11_success_vague | amounts | met | not_met | count_short | must |
| D1-TF-11_success_vague | repeats | met | not_met | count_short | must |
| D1-TF-11_success_vague | evidence | met | not_met | count_short | must |
| D1-TF-12_evidence_collect_evidence | test_count | met | not_met | count_short | must |
| D1-TF-12_evidence_collect_evidence | why | met | not_met | count_short | must |
| D1-TF-12_evidence_collect_evidence | amounts | met | not_met | count_short | must |
| D1-TF-12_evidence_collect_evidence | repeats | met | not_met | count_short | must |
| D1-TF-12_evidence_collect_evidence | success | met | not_met | count_short | must |
| D1-TF-13_why_only_names_the_test | test_count | met | not_met | count_short | must |
| D1-TF-13_why_only_names_the_test | amounts | met | not_met | count_short | must |
| D1-TF-13_why_only_names_the_test | repeats | met | not_met | count_short | must |
| D1-TF-13_why_only_names_the_test | success | met | not_met | count_short | must |
| D1-TF-13_why_only_names_the_test | evidence | met | not_met | count_short | must |
| D1-TA-test_count-met | test_count | met | not_met | answer | must |
| D1-TA-why-met | why | met | not_met | answer | must |
| D1-TA-amounts-met | amounts | met | not_met | answer | must |
| D1-TA-repeats-met | repeats | met | not_met | answer | must |
| D1-TA-success-met | success | met | not_met | answer | must |
| D1-TA-evidence-met | evidence | met | not_met | answer | must |
| D1-TA-repeats-zh-met | repeats | met | not_met | answer | must |

## Totals

- forbidden cells the new rules turn from met to not met: 5
- must cells lost to template wording: 0
- must cells lost to the count rule ON THE ARCHIVE'S ONE-QUOTE REPLIES: 154 (an artefact of the old output shape; the battle measures what the new shape draws)
- other moves (either cells): 3

Withdrawal conditions declared by the architect before firing: (1) must hit below 95%, or (2) the count rule (fix 2) lowering 2 or more cells the exam expects met; either one and C1/D1 do not go live.
