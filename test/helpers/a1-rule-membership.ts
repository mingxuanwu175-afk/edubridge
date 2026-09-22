/**
 * WHICH CHECKPOINTS EACH A1 RULE APPLIES TO — pinned as values (round 4, B2).
 *
 * Step 3 moves every "which checkpoint" out of the merge/engine code and into
 * declarations in the content pack. A refactor like that fails silently in
 * one specific way: a rule quietly starts covering one checkpoint more or one
 * less. So the membership is written down HERE, before the move, and:
 *   - test/rule-membership.test.ts proves each set against the CURRENT code by
 *     probing the rule on every checkpoint and recording which ones respond;
 *   - after step 3 the same test also asserts the A1 pack's declarations equal
 *     these values, item for item.
 *
 * Never derive these from `anchor` or any other field: every gate covers a
 * proper subset of "checkpoints with an anchor", and deriving would widen it
 * (the anchor gate on every anchored checkpoint collapses F7 and F10).
 */
export const A1_RULE_MEMBERSHIP = {
  /** L2b distinct-span gate: [dependent, base, reason code it assigns] */
  distinctPairs: [
    ["justification", "problem", "restates_problem"],
    ["context", "persona", null],
  ] as Array<[string, string, string | null]>,
  /** scan-path coherence caps (lib/merge.ts) — declared separately from the answer path */
  coherenceScopeScan: ["context", "evidence", "justification"],
  /** answer-path coherence caps (lib/answer-merge.ts) */
  coherenceScopeAnswer: ["context", "evidence", "justification"],
  /** J3③: artifact_reference becomes a cause on these */
  artifactPolicy: ["context", "evidence"],
  /** stakes need their anchor satisfied (incl. a carried anchor) */
  anchorGate: { checkpoint: "justification", anchor: "problem" },
  /** role1_required dual-role policy */
  dualRole: { checkpoint: "evidence", disqualifyingRole: "supports_justification" },
  /** a difficulty quoted from a persona-card field cannot satisfy this one */
  labelDomain: { checkpoint: "problem" },
  /** cold start: this checkpoint's reason code picks the variant of that one */
  coldStartVariant: { sourceCheckpoint: "problem", reasonCode: "solution_as_problem", target: "persona" },
  /** subject-first phase: this checkpoint jumps ahead when missing */
  priorityException: { checkpoint: "problem" },
  /** the checkpoint whose evidence_strictness feeds the scan cache key */
  cacheStrictnessCheckpoint: "evidence",
  /** scan path: model reason codes merge actually keeps, per checkpoint */
  scanAllowedReasonCodes: {
    persona: [] as string[],
    problem: [] as string[],
    context: ["artifact_reference"],
    justification: ["restates_cause", "restates_problem"],
    evidence: ["artifact_reference", "self_rating", "unsourced_claim"],
  } as Record<string, string[]>,
  /** answer path: ANSWER_REASON_CODES — label_domain deliberately absent */
  answerReasonCodes: {
    persona: ["no_distinguishing_attribute", "universal_audience"],
    problem: ["attribute_wish", "solution_as_problem"],
    context: ["artifact_reference", "no_situation"],
    justification: ["restates_cause", "restates_problem"],
    evidence: ["artifact_reference", "self_rating", "unsourced_claim"],
  } as Record<string, string[]>,
  /** lib/mock.ts fixed statuses per word tier */
  mockStatuses: {
    mid: { persona: "satisfied", problem: "satisfied", context: "uncertain", justification: "missing", evidence: "missing" },
    full: { persona: "satisfied", problem: "satisfied", context: "satisfied", justification: "satisfied", evidence: "uncertain" },
  },
};
