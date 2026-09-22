# FA battle — answer path (Sprint 2 Batch 0)

runs: 3 · fixtures: 9 · model: claude-sonnet-5 · effort: low · 65s

| run | fixture | status | cause | applied | sub-elements | span from | copy key | contradicts | gate |
|---|---|---|---|---|---|---|---|---|---|
| 1 | FA-1_artifact_on_frame | missing | artifact_reference | artifact_reference | checkable_source=absent, supports_problem=unclear | — | by_cause.answer.evidence.artifact_reference | no | pass |
| 1 | FA-2_first_hand_observation | satisfied | — | — | checkable_source=present, supports_problem=present | current | elements_unlinked | no | pass |
| 1 | FA-3_artifact_off_frame | missing | coherence_mismatch | coherence_mismatch, artifact_reference | checkable_source=absent, supports_problem=absent | — | by_cause.evidence.coherence_mismatch | no | pass |
| 1 | FA-4_bare_fragment | missing | — | — | checkable_source=unclear, supports_problem=absent | — | sub-element partial | no | record-only |
| 1 | FA-5_artifact_on_frame_variant | missing | artifact_reference | artifact_reference | checkable_source=absent, supports_problem=unclear | — | by_cause.answer.evidence.artifact_reference | no | pass |
| 1 | FA-6_fragment_read_in_context | missing | — | — | checkable_source=unclear, supports_problem=absent | — | sub-element partial | no | pass |
| 1 | FA-7_accumulated_fragments | satisfied | — | — | checkable_source=present, supports_problem=present | current | elements_unlinked | no | pass |
| 1 | FA-8_survey_aggregate_persona | missing | — | — | named_user=unclear, distinguishing_attribute=unclear | — | sub-element partial | no | pass |
| 1 | FA-9_named_person_with_attribute | satisfied | — | — | named_user=present, distinguishing_attribute=present | current | elements_unlinked | no | pass |
| 2 | FA-1_artifact_on_frame | missing | artifact_reference | artifact_reference | checkable_source=absent, supports_problem=unclear | — | by_cause.answer.evidence.artifact_reference | no | pass |
| 2 | FA-2_first_hand_observation | satisfied | — | — | checkable_source=present, supports_problem=present | current | elements_unlinked | no | pass |
| 2 | FA-3_artifact_off_frame | missing | coherence_mismatch | coherence_mismatch, artifact_reference | checkable_source=absent, supports_problem=absent | — | by_cause.evidence.coherence_mismatch | no | pass |
| 2 | FA-4_bare_fragment | missing | — | — | checkable_source=unclear, supports_problem=absent | — | sub-element partial | no | record-only |
| 2 | FA-5_artifact_on_frame_variant | missing | artifact_reference | artifact_reference | checkable_source=absent, supports_problem=unclear | — | by_cause.answer.evidence.artifact_reference | no | pass |
| 2 | FA-6_fragment_read_in_context | missing | — | — | checkable_source=unclear, supports_problem=absent | — | sub-element partial | no | pass |
| 2 | FA-7_accumulated_fragments | satisfied | — | — | checkable_source=present, supports_problem=present | current | elements_unlinked | no | pass |
| 2 | FA-8_survey_aggregate_persona | missing | — | — | named_user=unclear, distinguishing_attribute=present | — | sub-element partial | no | pass |
| 2 | FA-9_named_person_with_attribute | satisfied | — | — | named_user=present, distinguishing_attribute=present | current | elements_unlinked | no | pass |
| 3 | FA-1_artifact_on_frame | missing | artifact_reference | artifact_reference | checkable_source=absent, supports_problem=unclear | — | by_cause.answer.evidence.artifact_reference | no | pass |
| 3 | FA-2_first_hand_observation | satisfied | — | — | checkable_source=present, supports_problem=present | current | elements_unlinked | no | pass |
| 3 | FA-3_artifact_off_frame | missing | coherence_mismatch | coherence_mismatch, artifact_reference | checkable_source=absent, supports_problem=absent | — | by_cause.evidence.coherence_mismatch | no | pass |
| 3 | FA-4_bare_fragment | missing | — | — | checkable_source=unclear, supports_problem=absent | — | sub-element partial | no | record-only |
| 3 | FA-5_artifact_on_frame_variant | missing | artifact_reference | artifact_reference | checkable_source=absent, supports_problem=unclear | — | by_cause.answer.evidence.artifact_reference | no | pass |
| 3 | FA-6_fragment_read_in_context | missing | — | — | checkable_source=unclear, supports_problem=unclear | — | sub-element partial | no | pass |
| 3 | FA-7_accumulated_fragments | satisfied | — | — | checkable_source=present, supports_problem=present | current | elements_unlinked | no | pass |
| 3 | FA-8_survey_aggregate_persona | missing | — | — | named_user=unclear, distinguishing_attribute=present | — | sub-element partial | no | pass |
| 3 | FA-9_named_person_with_attribute | satisfied | — | — | named_user=present, distinguishing_attribute=present | current | elements_unlinked | no | pass |

## Rendered copy

- `FA-1_artifact_on_frame` run 1 → A reference to a photo or attachment was detected, but only text can be read here, so the item itself cannot be checked.
- `FA-3_artifact_off_frame` run 1 → A source was detected, but it concerns a different matter from the problem stated in your text.
- `FA-4_bare_fragment` run 1 → This answer has not confirmed: a source others can check, that the source shows the problem happening.
- `FA-5_artifact_on_frame_variant` run 1 → A reference to a photo or attachment was detected, but only text can be read here, so the item itself cannot be checked.
- `FA-6_fragment_read_in_context` run 1 → This answer has not confirmed: a source others can check, that the source shows the problem happening.
- `FA-8_survey_aggregate_persona` run 1 → This answer has not confirmed: who the user is, what the user is like.
- `FA-1_artifact_on_frame` run 2 → A reference to a photo or attachment was detected, but only text can be read here, so the item itself cannot be checked.
- `FA-3_artifact_off_frame` run 2 → A source was detected, but it concerns a different matter from the problem stated in your text.
- `FA-4_bare_fragment` run 2 → This answer has not confirmed: a source others can check, that the source shows the problem happening.
- `FA-5_artifact_on_frame_variant` run 2 → A reference to a photo or attachment was detected, but only text can be read here, so the item itself cannot be checked.
- `FA-6_fragment_read_in_context` run 2 → This answer has not confirmed: a source others can check, that the source shows the problem happening.
- `FA-8_survey_aggregate_persona` run 2 → This answer confirms: what the user is like. Still open: who the user is.
- `FA-1_artifact_on_frame` run 3 → A reference to a photo or attachment was detected, but only text can be read here, so the item itself cannot be checked.
- `FA-3_artifact_off_frame` run 3 → A source was detected, but it concerns a different matter from the problem stated in your text.
- `FA-4_bare_fragment` run 3 → This answer has not confirmed: a source others can check, that the source shows the problem happening.
- `FA-5_artifact_on_frame_variant` run 3 → A reference to a photo or attachment was detected, but only text can be read here, so the item itself cannot be checked.
- `FA-6_fragment_read_in_context` run 3 → This answer has not confirmed: a source others can check, that the source shows the problem happening.
- `FA-8_survey_aggregate_persona` run 3 → This answer confirms: what the user is like. Still open: who the user is.