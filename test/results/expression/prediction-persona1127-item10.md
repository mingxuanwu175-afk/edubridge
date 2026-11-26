# Expression evaluation · item 10: predictions (committed before the first paid call)

**Order:** persona fix round 2026-11-27, item 10 (architect's order v1, ruling of the same day): a student's own view ("I thought … not much people use it") was shown as "a fact or number with no source given".

**The change:** in the host only (`lib/expression/gates.ts`). An `unsourced_claim` the model reports is dropped when its sentence is marked as the student's own view (I think, I thought, I believe, I feel, I guess, I suppose, in my opinion, in my view, 我觉得, 我认为, 我想, 我感觉, 在我看来, 个人认为) and holds no number. The host only ever drops a flag. **The prompt, the schema, the model and the effort are unchanged**, so what the model is asked and what it answers are as on 2026-11-25.

**Pins (red first):** five view sentences dropped; the same claim stated as a fact still flagged; a view with a number still flagged.

**Offline replay, before firing:** the 51 archived calls of the 2026-11-25 evaluation, their raw anchors through the new gate: 51 identical, 37 flags before and 37 after. Nothing flagged then is lost.

**Exams added (constructed):** N7 (the report's shape), N8 (two view sentences with generic words), Z5 (Chinese), each forbidding `unsourced_claim` on the view sentence; I2 (a view with a number), integrity only, recorded.

**Runs:** the whole set, 21 fixtures × 3, one process. Gates are the committed six.

## Predictions

- **False positives: none.** N7, N8 and Z5 cannot break by construction: whatever the model reports on those sentences, the host drops it (that is what the pins prove). The run confirms it through the real model's anchors.
- **Must-hit:** as on 2026-11-25, 20 of 21 cells or better (X2 was 2 of 3 then; the gate's floor is the committed one). X3's "Around 70% of teenagers" still hits: no view marker, and a number.
- **Quiet (N1, Z3), integrity, parse:** clean, as before.
- **Time:** p95 under the committed limit; 8.1 s last time. No timeouts expected; one would be reported, not rerun.
- **I2:** recorded only; the model may or may not flag the sentence, and the host keeps it if it does.
- **Attribution:** the request is byte-identical to 2026-11-25's for the 17 older fixtures, so any difference on those from that run is the model's sampling.

**Withdrawal condition (set before firing):** a must-hit cell lost that the replay did not predict and that traces to the new host rule (a flagged sentence dropped that is not a view), or any new false positive: the host rule is withdrawn and the item goes back to the register. A miss that the unchanged request explains (sampling) is reported as such.
