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

/*
 * The explicit table lives in the board's feedback pack since round 4
 * (feedback.answer_copy_table; moved verbatim, keys unchanged). An entry is
 * either a copy key — keys prefixed `answer.` are answer-path variants that had
 * to be authored, unprefixed keys are scan-path rows deliberately reused, each
 * named rather than inherited — or a checked claim that the pair cannot occur,
 * verified against the derived reachable set (same discipline as
 * unreachable_keys in test/forbidden_copy_keys.json).
 */
export type { AnswerCopyEntry } from "./types";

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
 * showing it lit. `landed` is untouched by the board: it is what the judge
 * reported present when this answer was sent. The judge reads all of this
 * checkpoint's answers in the generation together, so a dot in it may have
 * come from an earlier answer; the sentence says so by time (A2 fix round 2, V5).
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

  const entry = feedback.answer_copy_table?.[pointId]?.[cause];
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
  | "elements_unlinked"
  | "cause"
  | "hint"
  | "sub-element partial"
  | "per-checkpoint"
  | "whole unconfirmed"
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
 * Order: degraded → a coherence mismatch's own sentence (fix round 2) → all
 * halves lit but unconfirmed → the cause's own sentence → the "still missing"
 * hint, when the route has one (A2 code order, item 11) → partial credit → the
 * per-checkpoint sentence. Without `hint` the choice is exactly as before.
 *
 * There is no "stopped" branch any more (fix round 2, item 9; product owner,
 * 2026-09-25). It returned the stop sentence in place of the reason, so the
 * attempt that stopped the questioning never said what it had found. The
 * sentence here is always this attempt's reason; when the server stops, the
 * client's parked card shows it and then says the questioning has stopped.
 */
export function selectAnswerRevise(input: {
  feedback: FeedbackPack;
  revise: {
    degraded_body: string;
    generic_body: string;
    sub_element_partial: string;
    sub_element_open_only: string;
    sub_element_join: string;
    whole_unconfirmed: string;
  };
  lang: Lang;
  pointId: string;
  cause: DowngradeCause | null;
  degraded: boolean;
  allLitOnBoard: boolean;
  /**
   * Fix round 5, item 2: the SCAN recorded coherence_mismatch for this
   * checkpoint (or, from an older client, could have). The row above then says
   * its material is a different matter from the detected problem, so the card
   * may not say both parts were confirmed — the same exemption the scan row
   * makes for its all-lit line (lib/viewmodel.ts). Since fix round R55-R61 also
   * set when the scan refused this checkpoint's quote (span_verification_failed).
   */
  boardCoherence: boolean;
  /** the checkpoint's sub-elements, labels already in `lang` */
  subElements: readonly { id: string; label: string }[];
  states: Record<string, "present" | "absent" | "unclear">;
  boardPresent: ReadonlySet<string>;
  /**
   * A2 code order, item 11: the rendered "still missing" hint in `lang`
   * (lib/answer-hint-parts.ts), or absent. The route only has one after a
   * plain miss (no cause), so it never displaces a cause's sentence.
   */
  hint?: string | null;
}): SelectedAnswerRevise {
  const { feedback, revise, lang, pointId, cause } = input;
  if (input.degraded) return { text: revise.degraded_body, from: "degraded", key: null, contradicts: false };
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
  // Fix round 2, item 1 (product owner, 2026-09-24): except over a
  // coherence_mismatch — an answer that belongs to a different matter is told
  // so. The sharper truth wins, and it asserts no absence, so the lit dots
  // still agree with it.
  if (cause === "coherence_mismatch") {
    const coherent = resolveAnswerRevise(feedback, lang, pointId, cause);
    if (coherent.text && coherent.key) {
      return { text: coherent.text, from: "cause", key: coherent.key, contradicts: coherent.contradicts };
    }
  }
  if (input.allLitOnBoard && input.subElements.length >= 2 && !input.boardCoherence) {
    const unlinked = feedback.rationale[lang].by_cause?.[`${pointId}.elements_unlinked`];
    if (unlinked) {
      return { text: unlinked, from: "elements_unlinked", key: `by_cause.${pointId}.elements_unlinked`, contradicts: false };
    }
  }

  // Fix round 4, item 5: a sentence may not deny a half the board shows lit.
  // `rationale_denies` names, per sentence, the halves it says were not found
  // or confirmed; one of those lit on the board sends the choice on to the
  // partial sentence, which names only what is still open.
  const deniesLit = (key: string) =>
    (feedback.rationale_denies?.[key] ?? []).some((id) => input.boardPresent.has(id));

  // A real cause is still the sharpest thing we can say, so it leads.
  const keyed = resolveAnswerRevise(feedback, lang, pointId, cause);
  const keyedDenies = deniesLit(keyed.key ?? `revise.${pointId}`);
  if (cause && keyed.text && !keyedDenies) {
    return { text: keyed.text, from: "cause", key: keyed.key, contradicts: keyed.contradicts };
  }

  if (input.hint) return { text: input.hint, from: "hint", key: null, contradicts: false };

  const partial = composeSubElementRevise(revise, input.subElements, input.states, input.boardPresent);
  if (partial) return { text: partial, from: "sub-element partial", key: null, contradicts: false };

  // The cause or per-checkpoint sentence denies a lit half, and this answer
  // reported nothing still open (it named only what it lit, or nothing): the
  // open halves are the ones the board has not lit. None of them is lit, so
  // "this answer has not yet confirmed" is true of each.
  if (keyed.text && keyedDenies) {
    const boardOpen = input.subElements.filter((se) => !input.boardPresent.has(se.id));
    if (boardOpen.length > 0) {
      const text = revise.sub_element_open_only.replace(
        "{open}",
        boardOpen.map((x) => x.label).join(revise.sub_element_join)
      );
      return { text, from: "sub-element partial", key: null, contradicts: false };
    }
    // Every half is lit and the all-lit line was withheld (a coherence board),
    // and also a checkpoint with only one dot, that dot lit (A2 code order,
    // item 9): the sentence may neither deny a lit half nor say both were confirmed. The
    // generic body would tell a student whose answer just lit a dot that it
    // showed nothing the checkpoint needs (fix round 5, item 2).
    return { text: revise.whole_unconfirmed, from: "whole unconfirmed", key: null, contradicts: false };
  }

  // Last resort: the per-checkpoint sentence, which describes the WHOLE
  // checkpoint and is therefore only honest when we know nothing about its
  // halves — an L1 lock, a degraded scan, a checkpoint with no sub-elements.
  // With half-level data in hand it would name halves the board is already
  // showing lit, which is the defect this ordering exists to prevent.
  return keyed.text
    ? { text: keyed.text, from: cause ? "cause" : "per-checkpoint", key: keyed.key, contradicts: keyed.contradicts }
    : { text: revise.generic_body, from: "generic", key: null, contradicts: keyed.contradicts };
}
