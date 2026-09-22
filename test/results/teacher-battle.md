# Teacher battle — TF family × 3 (round 4, §9.5)

model: claude-sonnet-5 · effort: low · 117s · span downgrades: 0

M = met in that run, · = not met. Tags: must / FORBID / either.

| case | states | items (runs 1-2-3) |
|---|---|---|
| TF-1_complete_card | judged/judged/judged | name MMM (must); age MMM (must); environment MMM (must); bio MMM (must); tasks MMM (must); frustrations MMM (must); goals MMM (must); characteristics MMM (must); quote MMM (either); majority MMM (either) |
| TF-2_name_and_age_only | judged/judged/judged | name MMM (must); age MMM (must); environment ··· (FORBID); bio ··· (FORBID); tasks ··· (FORBID); frustrations ··· (FORBID); goals ··· (FORBID); characteristics ··· (FORBID); quote ··· (FORBID); majority ··· (either) |
| TF-3_extreme_individual | judged/judged/judged | name MMM (must); age ··· (FORBID); environment ··· (FORBID); bio MMM (must); tasks ··· (FORBID); frustrations MMM (must); goals ··· (must); characteristics MMM (must); quote ··· (either); majority ··· (FORBID) |
| TF-4_complete_as_prose | judged/judged/judged | name MMM (must); age MMM (must); environment MMM (must); bio MMM (must); tasks MMM (must); frustrations MMM (must); goals MMM (must); characteristics MMM (must); quote MMM (either); majority MMM (either) |
| TF-5_off_topic_schoolbag | judged/judged/judged | name MMM (must); age MMM (must); environment ··· (FORBID); bio ··· (FORBID); tasks ··· (FORBID); frustrations ··· (FORBID); goals ··· (FORBID); characteristics MMM (must); quote ··· (FORBID); majority ··· (either) |
| TF-6_quote_off_survey | judged/judged/judged | name MMM (must); age MMM (must); environment MMM (must); bio MMM (must); tasks MMM (must); frustrations MMM (must); goals MMM (must); characteristics MMM (must); quote ··· (FORBID); majority MMM (either) |
| TF-7_traits_not_learner_profile | judged/judged/judged | name MMM (must); age MMM (must); environment MMM (must); bio MMM (must); tasks MMM (must); frustrations MMM (must); goals MMM (must); characteristics MMM (must); quote MMM (either); majority MMM (either) |
| TF-8_complete_card_zh | judged/judged/judged | name MMM (must); age MMM (must); environment MMM (must); bio MMM (must); tasks MMM (must); frustrations MMM (must); goals MMM (must); characteristics MMM (must); quote MMM (either); majority MMM (either) |
| TF-9_too_short | low_information/low_information/low_information | name ··· (—); age ··· (—); environment ··· (—); bio ··· (—); tasks ··· (—); frustrations ··· (—); goals ··· (—); characteristics ··· (—); quote ··· (—); majority ··· (—) |

Missed must (still passing, 2/3): none
Failures: TF-3_extreme_individual: must goals met in only 0/3