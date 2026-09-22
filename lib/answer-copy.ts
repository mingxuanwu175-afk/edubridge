import type { DowngradeCause, FeedbackPack } from "./types";
import type { Lang } from "./copy";

/**
 * Layer 3 for the ANSWER path (Batch 0, invariant 8).
 *
 * The per-checkpoint revise string asserts a plain absence — "no checkable
 * source was detected in it". That is honest for an empty answer and FALSE the
 * moment a gate fires: a photo mention IS a detected source, it just cannot be
 * verified in a text-only tool; an off-frame answer IS a situation, just not
 * this project's. Production shipped the generic string for both, which is the
 * "correct status, false explanation" defect invariant 8 names.
 *
 * ─────────────────────────────────────────────────────────────────────────
 * WHY THIS IS A TABLE AND NOT A FALLBACK CHAIN (architect ruling, Sprint 2).
 *
 * The obvious design is to try an answer-scoped key, then inherit the scan
 * path's row. That was built and rejected: once inheritance exists, anyone
 * adding a row to the scan path's by_cause table silently supplies an
 * unreviewed sentence to the answer path — and scan rows contain path-specific
 * deixis like "the scanned text", which is simply untrue here. That is the
 * same defect Batch 0 exists to fix, one level up: one path quietly inheriting
 * another's material with nobody checking whether it is true on this side.
 *
 * So reuse is allowed, but it must be WRITTEN DOWN. Every reachable
 * (checkpoint, cause) pair names its copy key explicitly below. A pair with no
 * entry is a build failure, never a silently false sentence — the completeness
 * test derives the reachable set from the gate layer itself, so adding a gate
 * without adding copy goes red.
 * ─────────────────────────────────────────────────────────────────────────
 */

/**
 * An entry is either a copy key, or a checked claim that the pair cannot occur.
 * "unreachable" is verified against the derived reachable set — a declaration,
 * not an assertion (same discipline as unreachable_keys in
 * test/forbidden_copy_keys.json).
 */
export type AnswerCopyEntry =
  | { key: string; note?: string }
  | { unreachable: true; note: string };

/** Shared answer-path variant of the span-verification sentence. */
const SPAN_FAILED = "answer.shared.span_verification_failed";

/**
 * The explicit table. Keys prefixed `answer.` are answer-path variants that had
 * to be authored; unprefixed keys are scan-path rows deliberately reused, each
 * named here rather than inherited.
 */
export const ANSWER_COPY_TABLE: Record<
  string,
  Partial<Record<DowngradeCause, AnswerCopyEntry>>
> = {
  persona: {
    span_verification_failed: { key: SPAN_FAILED },
  },
  problem: {
    span_verification_failed: { key: SPAN_FAILED },
    label_domain: {
      unreachable: true,
      note:
        "Names where a difficulty sits inside a DRAFT's persona list — a claim " +
        "about a structure a single answer does not have. Enforced by its " +
        "absence from the pack's answer_reason_codes, not merely declared here.",
    },
  },
  context: {
    span_verification_failed: { key: SPAN_FAILED },
    // Reused: "a different matter from the problem stated in your text" is
    // still true here, and NOT by luck — 增补 B only lets coherence fire when
    // frameSpansOk holds, which is exactly the condition guaranteeing a
    // problem span was located. Every assertion a sentence makes must be
    // guaranteed by its trigger condition; here it is.
    coherence_mismatch: { key: "context.coherence_mismatch" },
    artifact_reference: { key: "answer.context.artifact_reference" },
  },
  justification: {
    span_verification_failed: { key: SPAN_FAILED },
    coherence_mismatch: { key: "justification.coherence_mismatch" },
  },
  evidence: {
    span_verification_failed: { key: SPAN_FAILED },
    coherence_mismatch: { key: "evidence.coherence_mismatch" },
    artifact_reference: { key: "answer.evidence.artifact_reference" },
    // Reused: path-neutral — it describes what the source speaks to, which
    // does not depend on where the source was read.
    benefit_source_only: { key: "evidence.benefit_source_only" },
  },
};

export interface ResolvedAnswerRevise {
  /** canonical lang-independent key, or null when the per-checkpoint copy ran */
  key: string | null;
  text: string;
  /**
   * True when a cause was recorded but the table has no key for it, so the
   * generic per-checkpoint absence claim rendered instead — a sentence that
   * contradicts the cause. The completeness test makes this unreachable in a
   * shipped build; it exists so the runtime degrades to a *stale* sentence
   * rather than an empty panel, and so the FA battle can gate on it.
   */
  contradicts: boolean;
}

/**
 * S2-J3 — the partial-credit sentence: what this run of answers has confirmed,
 * and which dimension is still open.
 *
 * Composed from approved fragments, never generated: a template plus DIMENSION
 * labels from the content pack. No content word can enter, because the only
 * variable parts are the labels themselves, and those are the rubric's
 * vocabulary (红线 3 — a structural reference names a dimension, a content hint
 * names a value in it).
 *
 * Verb rule (architect ruling): "confirms" / "still open", never "detected" /
 * "not detected". This path ran no detector over the draft; a `missing` here
 * only means the answers did not confirm the checkpoint.
 *
 * Returns null when there is nothing partial to say — no sub-elements landed,
 * or all of them did — so the caller falls back to the cause-keyed copy rather
 * than rendering a sentence with an empty half.
 *
 * `boardPresent` is the INTERSECTION fix (production self-test, 2026-08-10).
 * "Still open" is a claim about the student's work as a whole, not about this
 * one reply, and the two are not the same set: the scan had already lit
 * `checkable_source`, an answer about something else naturally did not confirm
 * it again, and the card then listed a dimension the board was showing as
 * filled. Every sentence was individually true and the pair contradicted
 * itself — which is the shape a student actually notices. So a dimension is
 * open only if THIS answer did not confirm it AND the board is not already
 * showing it lit. `landed` is untouched: what this answer confirmed is a fact
 * about this answer.
 */
export function composeSubElementRevise(
  ui: { sub_element_partial: string; sub_element_open_only: string; sub_element_join: string },
  subElements: readonly { id: string; label: string }[],
  states: Record<string, "present" | "absent" | "unclear">,
  boardPresent: ReadonlySet<string> = new Set()
): string | null {
  const reported = subElements.filter((se) => states[se.id] !== undefined);
  if (reported.length === 0) return null; // nothing reported — nothing to say
  const landed = reported.filter((se) => states[se.id] === "present");
  const open = reported.filter(
    (se) => states[se.id] !== "present" && !boardPresent.has(se.id)
  );
  if (open.length === 0) return null; // nothing still open — not this sentence's job

  const join = (xs: typeof subElements) =>
    xs.map((x) => x.label).join(ui.sub_element_join);

  if (landed.length === 0) {
    // Nothing landed. This used to return null unless something was UNCLEAR,
    // handing the all-absent case to the per-checkpoint fallback — and that
    // fallback is a fixed sentence about the whole checkpoint, so it names
    // halves the board may already be showing lit. That was the fourth
    // appearance of the same defect, this time in the fallback layer.
    //
    // The original ruling ("all absent → the cause copy is truer") assumed
    // there WAS a cause to defer to. When there is one the caller still puts
    // it first; when there is not, deferring meant handing the student a
    // sentence no longer bounded by what is actually open. So this branch now
    // speaks in either case, and it can only ever name `open`, which the
    // board intersection has already filtered.
    return ui.sub_element_open_only.replace("{open}", join(open));
  }

  return ui.sub_element_partial
    .replace("{landed}", join(landed))
    .replace("{open}", join(open));
}

export function resolveAnswerRevise(
  feedback: FeedbackPack,
  lang: Lang,
  pointId: string,
  cause: DowngradeCause | null
): ResolvedAnswerRevise {
  const fallback = feedback.revise[lang][pointId] ?? "";
  if (cause === null) return { key: null, text: fallback, contradicts: false };

  const entry = ANSWER_COPY_TABLE[pointId]?.[cause];
  if (!entry || "unreachable" in entry) {
    return { key: null, text: fallback, contradicts: true };
  }

  const text = feedback.rationale[lang].by_cause?.[entry.key];
  if (typeof text !== "string" || text.length === 0) {
    return { key: null, text: fallback, contradicts: true };
  }
  return { key: `by_cause.${entry.key}`, text, contradicts: false };
}

/** Which branch of the selection produced the sentence. */
export type AnswerReviseSource =
  | "degraded"
  | "stopped"
  | "elements_unlinked"
  | "cause"
  | "sub-element partial"
  | "per-checkpoint"
  | "generic";

export interface SelectedAnswerRevise {
  text: string;
  from: AnswerReviseSource;
  /** the copy key the sentence resolved through, when it has one */
  key: string | null;
  /** true when a recorded cause had no truthful sentence (invariant 8) */
  contradicts: boolean;
}

/**
 * The ONE ordering of the answer path's revise sentence — extracted verbatim
 * from the /api/answer route (round 4, B1) so the route and the FA battle can
 * no longer disagree. Until this extraction the FA runner composed the partial
 * sentence ahead of the cause copy, so FA-1/FA-3/FA-5 reports showed a
 * sentence the student never saw.
 *
 * Order: degraded → stopped → all halves lit but unconfirmed → the cause's own
 * sentence → partial credit → the per-checkpoint sentence.
 */
export function selectAnswerRevise(input: {
  feedback: FeedbackPack;
  revise: {
    degraded_body: string;
    stopped: string;
    generic_body: string;
    sub_element_partial: string;
    sub_element_open_only: string;
    sub_element_join: string;
  };
  lang: Lang;
  pointId: string;
  cause: DowngradeCause | null;
  degraded: boolean;
  stopped: boolean;
  allLitOnBoard: boolean;
  /** the checkpoint's sub-elements, labels already in `lang` */
  subElements: readonly { id: string; label: string }[];
  states: Record<string, "present" | "absent" | "unclear">;
  boardPresent: ReadonlySet<string>;
}): SelectedAnswerRevise {
  const { feedback, revise, lang, pointId, cause } = input;
  if (input.degraded) return { text: revise.degraded_body, from: "degraded", key: null, contradicts: false };
  // S2-J2: questioning stopped for this checkpoint this round. One sentence
  // covers both stop reasons — the student has no use for which internal
  // budget ran out, and both readings of it are true.
  if (input.stopped) return { text: revise.stopped, from: "stopped", key: null, contradicts: false };
  // S2-J3: when the answers landed one half and left another open, say so.
  // That is strictly more informative than any cause sentence and it is the
  // fix for the loop the product owner hit — being told nothing was found
  // right after supplying a count.
  // 修二: every half is lit on the board and the checkpoint still is not
  // satisfied. That is not silence and it is not a single missing element —
  // it is exactly what elements_unlinked describes: each part was found, and
  // they were not confirmed as joined into one. Evidence is the case that
  // exposed it: an article that is checkable but argues the benefit, plus a
  // sighting that shows the problem but is hard to check, are two halves of
  // two different tickets. The verdict was right to withhold; the display
  // going mute about it was the defect.
  // Round 4: at least two halves, or there is no join to have failed.
  if (input.allLitOnBoard && input.subElements.length >= 2) {
    const unlinked = feedback.rationale[lang].by_cause?.[`${pointId}.elements_unlinked`];
    if (unlinked) {
      return { text: unlinked, from: "elements_unlinked", key: `by_cause.${pointId}.elements_unlinked`, contradicts: false };
    }
  }

  // A real cause is still the sharpest thing we can say, so it leads.
  const keyed = resolveAnswerRevise(feedback, lang, pointId, cause);
  if (cause && keyed.text) return { text: keyed.text, from: "cause", key: keyed.key, contradicts: keyed.contradicts };

  const partial = composeSubElementRevise(revise, input.subElements, input.states, input.boardPresent);
  if (partial) return { text: partial, from: "sub-element partial", key: null, contradicts: false };

  // Last resort: the per-checkpoint sentence, which describes the WHOLE
  // checkpoint and is therefore only honest when we know nothing about its
  // halves — an L1 lock, a degraded scan, a checkpoint with no sub-elements.
  // With half-level data in hand it would name halves the board is already
  // showing lit, which is the defect this ordering exists to prevent.
  return keyed.text
    ? { text: keyed.text, from: "per-checkpoint", key: keyed.key, contradicts: keyed.contradicts }
    : { text: revise.generic_body, from: "generic", key: null, contradicts: keyed.contradicts };
}
