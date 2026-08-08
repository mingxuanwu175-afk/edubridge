import type { Checkpoint, SubElement } from "./types";

/**
 * S2-J2 — what the sub-element states mean for question targeting and for the
 * elements_unlinked cause. Pure and total: no model judgment enters here, and
 * every branch is reachable from a unit test (增补 D requires question
 * selection to stay deterministic and exhaustively testable).
 */

export type SubElementState = "present" | "absent" | "unclear";
export type SubElementStates = Record<string, SubElementState | undefined>;

/**
 * "Not landed" = absent OR unclear (architect clarification 1).
 *
 * The spec said "still absent". Read literally, an `unclear` sub-element would
 * never be targeted by a question and therefore could never be resolved — the
 * student would be permanently unable to close a gap the system can see. So
 * unclear joins absent as a gap worth asking about; what separates them is the
 * tiebreak below, not eligibility.
 */
export function isNotLanded(state: SubElementState | undefined): boolean {
  return state !== "present";
}

/**
 * The sub-element the next question should aim at, or null when every one has
 * landed or every remaining target is already spent this generation.
 *
 * Order: weight descending, then ABSENT BEFORE UNCLEAR at equal weight — a
 * confirmed gap is worth asking about before an unconfirmed one. Declaration
 * order breaks any remaining tie so the function is total and stable.
 */
export function selectSubElementTarget(
  checkpoint: Pick<Checkpoint, "sub_elements">,
  states: SubElementStates,
  consumedTargets: ReadonlySet<string> = new Set()
): SubElement | null {
  const candidates = (checkpoint.sub_elements ?? [])
    .map((se, index) => ({ se, index, state: states[se.id] }))
    .filter((c) => isNotLanded(c.state) && !consumedTargets.has(c.se.id));

  if (candidates.length === 0) return null;

  candidates.sort((a, b) => {
    if (b.se.weight !== a.se.weight) return b.se.weight - a.se.weight;
    const rank = (s: SubElementState | undefined) => (s === "absent" ? 0 : 1);
    if (rank(a.state) !== rank(b.state)) return rank(a.state) - rank(b.state);
    return a.index - b.index;
  });

  return candidates[0].se;
}

/**
 * Strictly every sub-element present (architect clarification 2).
 *
 * The gate for `elements_unlinked`, whose copy says the elements were each
 * DETECTED but not confirmed as joined. `unclear` is not "detected", so one
 * unclear anywhere means that sentence would assert something its trigger
 * condition does not guarantee — the standard 增补 F set for itself. Such a
 * verdict falls through to model_uncertain, which is the honest description of
 * it.
 *
 * Returns false for a checkpoint with no sub-elements declared: nothing was
 * detected separately, so there is nothing to describe as unjoined.
 */
export function allSubElementsPresent(
  checkpoint: Pick<Checkpoint, "sub_elements">,
  states: SubElementStates
): boolean {
  const subs = checkpoint.sub_elements ?? [];
  if (subs.length === 0) return false;
  return subs.every((se) => states[se.id] === "present");
}
