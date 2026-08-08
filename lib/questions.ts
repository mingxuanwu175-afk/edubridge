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

export function selectQuestion(
  bank: QuestionBank,
  questionSet: string,
  timesTargeted: number,
  askedIds: ReadonlySet<string> | string[],
  target?: string | null | TargetSignal[]
): Question | null {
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
  for (const signal of signals) {
    for (let i = startIndex; i < set.length; i++) {
      if (!asked.has(set[i].id) && set[i].targets?.includes(signal.label)) {
        return set[i];
      }
    }
  }

  // Walk forward from the scheduled question past anything already asked.
  for (let i = startIndex; i < set.length; i++) {
    if (!asked.has(set[i].id)) return set[i];
  }
  // Everything from the scheduled point on is used up; take the earliest
  // unasked one instead of repeating.
  for (let i = 0; i < startIndex; i++) {
    if (!asked.has(set[i].id)) return set[i];
  }
  return null; // bank exhausted for this checkpoint in this session
}
