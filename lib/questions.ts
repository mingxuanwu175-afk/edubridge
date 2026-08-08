import type { Question, QuestionBank } from "./types";

/**
 * Deterministic question selection: the n-th time a checkpoint becomes the
 * priority target, serve its n-th question; never repeat a question within a
 * session. No dynamic generation — V1 questions come from the bank only.
 *
 * J5 targeting: when the last failure carried a label X (reason_code / cause)
 * and an unasked question tagged for X exists at depth ≥ the current rung,
 * take the shallowest such question; otherwise fall back to the pure ladder.
 * Depth never goes DOWN for a target — the broad→narrow escalation survives.
 *
 * S2-J2 adds a SECOND kind of label (a sub-element id) alongside the J5 one,
 * and 增补 D settles which wins by FRESHNESS, not by type: whichever signal
 * came from the more recent judgment event. After an answer the sub-element
 * states were just re-derived while the reason code still describes the last
 * scan, so the sub-element wins there — but it wins because it is newer, not
 * because it is a sub-element. Both arrive from the same event after a scan,
 * and `kind` breaks that tie only within one event.
 *
 * The ordering is applied here rather than at the call site so it is provable
 * in a unit test; the caller's only job is to say where each signal came from.
 */
export interface TargetSignal {
  label: string;
  /** which judgment event produced this label */
  from: "scan" | "answer";
  /** tiebreak WITHIN one event; never overrides recency */
  kind: "sub_element" | "reason_code";
}

function byFreshness(a: TargetSignal, b: TargetSignal): number {
  const recency = (s: TargetSignal) => (s.from === "answer" ? 0 : 1);
  if (recency(a) !== recency(b)) return recency(a) - recency(b);
  const kindRank = (s: TargetSignal) => (s.kind === "sub_element" ? 0 : 1);
  return kindRank(a) - kindRank(b);
}

/**
 * The chosen question AND the label it was chosen FOR.
 *
 * `matched` matters because of the consumption rule (architect clarification):
 * a question carrying two target tags consumes only the one it was SELECTED
 * for. Counting an incidental co-tag as covered would treat a possibility as a
 * fact — the student answers q02 aimed at "what did they say", and the system
 * then refuses to ever ask about the source itself because that tag rode along.
 */
export interface QuestionChoice {
  question: Question;
  /** the target label this question was selected for, or null for the ladder */
  matched: string | null;
}

export function selectQuestion(
  bank: QuestionBank,
  questionSet: string,
  timesTargeted: number,
  askedIds: ReadonlySet<string> | string[],
  target?: string | null | TargetSignal[]
): QuestionChoice | null {
  const set = bank.sets[questionSet];
  if (!set || set.length === 0) return null;

  const asked = askedIds instanceof Set ? askedIds : new Set(askedIds);

  const startIndex = Math.min(Math.max(timesTargeted, 0), set.length - 1);

  const signals: TargetSignal[] = Array.isArray(target)
    ? [...target].sort(byFreshness)
    : target
      ? [{ label: target, from: "scan", kind: "reason_code" }]
      : [];

  // Each label in turn: the freshest that has an unasked question at or below
  // the current rung wins. A label with no question available is simply passed
  // over — it must not consume the turn and leave the student unasked.
  //
  // `asked` is SESSION-wide, not per generation, so a re-scan never serves the
  // same question again while the bank still has an unasked one for that
  // target — the "why is it asking me this again" complaint.
  for (const signal of signals) {
    for (let i = startIndex; i < set.length; i++) {
      if (!asked.has(set[i].id) && set[i].targets?.includes(signal.label)) {
        return { question: set[i], matched: signal.label };
      }
    }
  }

  // Walk forward from the scheduled question past anything already asked.
  for (let i = startIndex; i < set.length; i++) {
    if (!asked.has(set[i].id)) return { question: set[i], matched: null };
  }
  // Everything from the scheduled point on is used up; take the earliest
  // unasked one instead of repeating.
  for (let i = 0; i < startIndex; i++) {
    if (!asked.has(set[i].id)) return { question: set[i], matched: null };
  }
  // Nothing unasked is left anywhere in the set. ONLY NOW is reuse allowed,
  // and it takes the DEEPEST question for the target: if a student must see a
  // question twice, it should be the sharpest one, not the broad opener they
  // already answered.
  //
  // ANY unasked question — even an untargeted one — beats ANY repeat, which is
  // why this sits below the ladder rather than beside the targeted pass.
  // Three reasons (architect ratification, 2026-08-08):
  //   (a) repetition is the experience defect the product owner named in their
  //       own test — "after re-scanning it still asks the same question";
  //       freshness serves trust directly;
  //   (b) judgment reads the WHOLE accumulated run, so a neighbouring fresh
  //       question's answer can fill the target sub-element just as well —
  //       targeting is the means, freshness is the floor;
  //   (c) the reuse fallback still exists below, so there is no dead end where
  //       the student is left with no question at all.
  for (const signal of signals) {
    for (let i = set.length - 1; i >= 0; i--) {
      if (set[i].targets?.includes(signal.label)) {
        return { question: set[i], matched: signal.label };
      }
    }
  }
  return set.length ? { question: set[set.length - 1], matched: null } : null;
}
