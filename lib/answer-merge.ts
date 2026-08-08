import type { AnswerVerdict } from "./ai/answer-schema";
import { frameIsUsable } from "./frame";
import { normalizeForSpan } from "./rules/normalize";
import type { DowngradeCause, ProjectFrame } from "./types";

/**
 * Layer 2b for the ANSWER path (Sprint 2 Batch 0).
 *
 * Pure and deterministic, like the scan path's merge: the model reports what it
 * saw, the host decides what that means. Nothing here trusts the model to
 * discipline itself — every veto below is applied by this function, never
 * requested in the prompt.
 *
 * ─────────────────────────────────────────────────────────────────────────
 * WHY THE CAUSE PRIORITY DIFFERS FROM THE SCAN PATH (architect ruling,
 * Sprint 2 增补 B — this comment is the substance of that ruling).
 *
 *   answer path:  span_verification_failed > coherence_mismatch >
 *                 artifact_reference > label_domain > benefit_source_only >
 *                 model_uncertain
 *   scan path:    coherence sits BELOW the factual gates (lib/types.ts
 *                 DOWNGRADE_CAUSE_PRIORITY) — unchanged.
 *
 * The two paths mean different things by "what should I fix". On the scan path
 * the student is reading a diagnosis of a whole draft, and "this cannot be
 * verified" is actionable: write the source into the text. On the answer path
 * the QUESTION HAS ALREADY ESTABLISHED THE CONTEXT, so an off-frame answer
 * means it does not belong to this project at all. Telling that student "the
 * photo cannot be verified" is true, and points them at a repair that will not
 * help. Invariant 8 requires the explanation to match the real fault, not
 * merely to avoid stating a falsehood.
 *
 * Measured consequence of NOT doing this: with the scan path's order ported
 * verbatim, artifact_reference is a factual-gate cause and coherence only
 * overwrites null / benefit_source_only / model_uncertain (merge.ts:326-330),
 * so an off-frame photo answer resolves to artifact_reference every time. The
 * "different subject" reading is unreachable by construction, not by sampling.
 * ─────────────────────────────────────────────────────────────────────────
 */

/** Answer-path order. Deliberately NOT lib/types.ts DOWNGRADE_CAUSE_PRIORITY. */
export const ANSWER_CAUSE_PRIORITY: DowngradeCause[] = [
  "span_verification_failed",
  "coherence_mismatch",
  "artifact_reference",
  "label_domain",
  "benefit_source_only",
  "model_uncertain",
];

/**
 * Which reason codes each checkpoint may carry, mirroring the scan prompt's
 * per-checkpoint lists. A code outside its list is discarded rather than
 * trusted — structured output cannot express per-item conditional enums, so
 * this validation has to live here.
 */
export const ANSWER_REASON_CODES: Record<string, ReadonlySet<string>> = {
  persona: new Set(["universal_audience", "no_distinguishing_attribute"]),
  // label_domain is deliberately ABSENT, unlike the scan path. It means "the
  // difficulty sits inside a list of persona details" — a claim about the
  // structure of a draft, which an answer to one question does not have. The
  // copy table declares it unreachable, and this omission is what makes that
  // declaration true rather than merely asserted.
  problem: new Set(["solution_as_problem", "attribute_wish"]),
  context: new Set(["no_situation", "artifact_reference"]),
  justification: new Set(["restates_problem", "restates_cause"]),
  evidence: new Set(["self_rating", "unsourced_claim", "artifact_reference"]),
};

/** Coherence caps these three only — see the circularity note below. */
export const COHERENCE_SCOPE: ReadonlySet<string> = new Set([
  "context",
  "evidence",
  "justification",
]);

/**
 * Every (checkpoint, cause) pair this module can actually produce, DERIVED from
 * the constants the gates use rather than listed by hand.
 *
 * The copy layer's completeness test reads this. Deriving it is the point: add
 * a gate without adding copy and the build goes red, instead of a student
 * quietly receiving a sentence that contradicts the verdict.
 */
export function reachableAnswerCauses(
  checkpointIds: readonly string[]
): Array<{ pointId: string; cause: DowngradeCause }> {
  const out: Array<{ pointId: string; cause: DowngradeCause }> = [];
  for (const pointId of checkpointIds) {
    // Gate 1 applies everywhere: any checkpoint can be claimed satisfied with
    // a span that is not in the answer.
    out.push({ pointId, cause: "span_verification_failed" });
    if (COHERENCE_SCOPE.has(pointId)) {
      out.push({ pointId, cause: "coherence_mismatch" });
    }
    if (ANSWER_REASON_CODES[pointId]?.has("artifact_reference")) {
      out.push({ pointId, cause: "artifact_reference" });
    }
    if (pointId === "evidence") {
      out.push({ pointId, cause: "benefit_source_only" });
    }
  }
  return out;
}

/** One answer a span may legitimately have come from. */
export interface AnswerSource {
  id: string;
  text: string;
}

export interface AnswerGateInput {
  checkpointId: string;
  ai: AnswerVerdict;
  /**
   * S2-J3 增补 A: every answer accumulated for this checkpoint this
   * generation, oldest first. The span is checked against each ONE AT A TIME
   * and never against their concatenation — a span that only exists across the
   * join is a fabricated adjacency, which is the exact thing span verification
   * exists to prevent.
   */
  answers: AnswerSource[];
  /** the draft the frame must still match */
  draftText: string;
  /** frame from the scan this answer continues; null when degraded or absent */
  frame: ProjectFrame | null;
}

export interface AnswerAssessment {
  status: "satisfied" | "missing";
  /** verified verbatim span from the answer, when satisfied */
  span: string | null;
  /**
   * Which answer the verified span came from. Everything downstream that needs
   * the surrounding text — the carry anchor's sentence, the Summary's
   * per-answer highlight — is scoped to THIS answer, never to the joined run.
   */
  sourceAnswerId: string | null;
  /** sub-element states the answers now supply; never gates anything */
  subElements: Record<string, "present" | "absent" | "unclear">;
  /** the true reason it did not carry, or null for a plain miss */
  cause: DowngradeCause | null;
  /** every cause that applied, before priority resolution — for battle reports */
  applied: DowngradeCause[];
}

/**
 * Apply the answer-path gates and resolve one honest cause.
 *
 * Causes are COLLECTED first and resolved by priority afterwards, rather than
 * assigned by evaluation order. The scan path can rely on ordering because its
 * gates only fire on still-satisfied verdicts; here a gate must be able to
 * explain a verdict the model already called "missing" (an off-frame answer is
 * usually reported missing anyway — it still deserves the coherence reading
 * rather than a generic absence claim), so ordering alone would not encode the
 * ruling. Collect-then-rank makes the priority explicit and testable.
 */
export function applyAnswerGates(input: AnswerGateInput): AnswerAssessment {
  const { checkpointId, ai, answers, draftText, frame } = input;

  const applied: DowngradeCause[] = [];
  // A gate that "vetoes" forbids satisfied outright. A gate that only explains
  // attaches its cause without touching a verdict the model already reached.
  let veto = false;

  // ── Gate 1 · span verification (Layer 2b proper) ────────────────────────
  // A satisfied without a verbatim span from ONE answer is never granted.
  // Newest first so an equally-valid span is attributed to the reply the
  // student just wrote, which is the one the confirmation panel is about.
  const needle = ai.evidence_span?.trim() ? normalizeForSpan(ai.evidence_span) : null;
  const source =
    needle === null
      ? null
      : [...answers]
          .reverse()
          .find((a) => normalizeForSpan(a.text).includes(needle)) ?? null;
  const spanOk = source !== null;
  if (ai.verdict === "satisfied" && !spanOk) {
    applied.push("span_verification_failed");
    veto = true;
  }

  // Reason code, validated against this checkpoint's list.
  const reasonCode =
    ai.reason_code !== null &&
    ANSWER_REASON_CODES[checkpointId]?.has(ai.reason_code)
      ? ai.reason_code
      : null;

  // ── Gate 2 · coherence (增补 B, limits 1-3) ──────────────────────────────
  // Limit 1: context/evidence/justification only. A persona or problem answer
  // may legitimately REDEFINE the frame — capping the frame's own anchors
  // against themselves is circular.
  // Limits 2 and 3: assert only against a frame that is present, verbatim in
  // this draft, carries a problem_span, and is not stale (lib/frame.ts). With
  // no located problem there is nothing to be "different from"; with a stale
  // frame the answer would be measured against a project description that no
  // longer exists.
  if (
    COHERENCE_SCOPE.has(checkpointId) &&
    ai.frame_link === "different" &&
    frameIsUsable(frame, draftText)
  ) {
    applied.push("coherence_mismatch");
    veto = true;
  }

  // ── Gate 3 · artifact reference ─────────────────────────────────────────
  // A photo/attachment mention cannot be verified in a text-only tool. This
  // VETOES here, unlike the scan path where the same code only explains an
  // already-lowered verdict. The reason is structural: the answer path is a
  // single-shot grant with no "uncertain" tier to land in, so without a veto
  // the only two outcomes are a wrong green tick or a silent miss. Production
  // produced exactly the wrong green tick.
  if (reasonCode === "artifact_reference") {
    applied.push("artifact_reference");
    veto = true;
  }

  // NOTE: no label_domain gate. The scan path has one; here the code is not
  // even in ANSWER_REASON_CODES, because it describes where a difficulty sits
  // inside a DRAFT. See the comment on that constant.

  // ── Gate 5 · evidence dual role (role1_required, as on the scan path) ────
  // A source that only speaks to why solving matters cannot carry evidence.
  if (checkpointId === "evidence" && ai.evidence_role === "supports_justification") {
    applied.push("benefit_source_only");
    veto = true;
  }

  // NOTE: model_uncertain is in ANSWER_CAUSE_PRIORITY because the ruling lists
  // it, but no gate here produces it, deliberately. On this path "missing"
  // means "not confirmed by this answer" — for a genuinely empty answer that
  // is a plain miss, and the per-checkpoint copy states it honestly. Attaching
  // "the model could not be sure" to every ordinary miss would be a false
  // explanation. S2-J2's elements_unlinked is the cause that will fill this
  // slot, once sub-elements can distinguish the two.

  const status: "satisfied" | "missing" =
    ai.verdict === "satisfied" && !veto && spanOk ? "satisfied" : "missing";

  const cause =
    status === "satisfied"
      ? null
      : (ANSWER_CAUSE_PRIORITY.find((c) => applied.includes(c)) ?? null);

  return {
    status,
    span: status === "satisfied" ? ai.evidence_span : null,
    sourceAnswerId: status === "satisfied" ? source?.id ?? null : null,
    // Reported whatever the verdict: a refused answer that supplied one half
    // is exactly the case the rejection copy and the next question need.
    subElements: ai.sub_elements ?? {},
    cause,
    applied,
  };
}
