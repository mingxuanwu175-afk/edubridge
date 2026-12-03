# A1 and A2 scan battles · item 15 (R22): predictions (committed before the first paid call)

**Order:** "section 7 close-out", architect's order v1 (2026-12-04), item 15. A satisfied verdict with no quote at all was filed under `span_verification_failed`, whose sentence speaks of a quoted sentence that wasn't found. It now has its own cause, `quote_missing`, and its own sentence.

**The change.** `lib/merge.ts`, the span gate only: when the model says satisfied and its quote is null or blank, the cause written is `quote_missing`; when a quote is given and isn't in the text, it is `span_verification_failed` as before. The status is the same in both cases (uncertain). `quote_missing` sits one below `span_verification_failed` in the cause table. Two readers that treated a refused quote specially treat the new cause the same way (`lib/viewmodel.ts`, the answer route's follow-the-row rule). Every board's feedback pack gains the sentence and an empty denial row. **No prompt, schema, model or effort changes; the scan requests are byte-identical** (the recordings' request sections are unchanged).

**Pins (red first):** null, empty and blank quotes give `quote_missing`; a quote not in the text keeps `span_verification_failed`; a quote in the text confirms; the row shows the new sentence on A1 and A2.

**Offline, before firing.**
- A1 recording: two cells change cause and sentence, both on `F2_causal_trap` (problem and context, each in English and Chinese: satisfied with no quote in the recorded reply). Every status in the recording is unchanged. Declared in `test/recording/declared-changes-s7-item15.json`.
- A1 replay, A2 recording, A2 replay: byte-identical. No archived battle verdict replayed there is a satisfied with no quote.

**Runs:** A1 scan ×3 (`test/regression.test.ts`) and A2 scan ×3 (`test/a2-regression.test.ts`), one process at a time. Gates are the committed ones.

## Predictions

- **Statuses: no cell changes because of this change**, on either board. The change cannot move a status: both branches set uncertain.
- **Causes:** only a cell that is "satisfied with no quote" takes `quote_missing`. On A1 the candidates are `F2_causal_trap` problem and context (the recorded reply's shape); on a fresh sample the model may or may not repeat it. Most likely 0 to 2 cells per run on A1 and 0 on A2.
- **A1 scan ×3:** every gate holds; 82 to 84 of 85 per run; F2 and F8 exact 5/5 (F2's expectations are statuses, which this cannot move).
- **A2 scan ×3:** every gate holds; 343 to 351 of 355 per run, no degraded scan.
- **Named risks, none from this change** (the request is unchanged, so these are the model's sampling): `F10_survey_attribution.evidence` on A1 (about one run in eight breaks its hard gate); `F15_long_text` must be identical on all three runs (it flipped once in 51 runs on a stitched quote); `A2-F27.purpose`; `A2-F43.questions` (declared three-way). Any of them is reported, not fired again on my own.

**Withdrawal condition (set before firing, from the order):** any cell whose status differs because of this change. Since the request is unchanged, a status that differs from an earlier battle is first checked against the raw reply: if the raw verdict and quote explain it under the old merge too, it is sampling, not this change.
