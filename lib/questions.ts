import type { Question, QuestionBank } from "./types";

/**
 * Deterministic question selection: within a checkpoint, serve the next
 * question in POOL ORDER that has not been asked this session, preferring one
 * tagged for the current target label. No dynamic generation — V1 questions
 * come from the bank only.
 *
 * S2-P1 ruling 3 — PARALLEL ANGLES, NOT AN ESCALATION LADDER. Until v1.3.0 a
 * rung index floored every search: a targeted question was only eligible at
 * depth >= the current rung, and reuse took the DEEPEST question on the theory
 * that a repeat should be "the sharpest one". Both encoded the same premise —
 * that an unanswered question means the student was not pushed hard enough.
 * The premise was wrong. A student stalls because the question was not small
 * enough, so same-point questions are now different ways IN (direct →
 * situational → more specific), and the pool is walked in order rather than
 * climbed.
 *
 * The rung itself did not disappear — orchestration still counts asks per
 * sub-element to run coverage, the failure budget and the fuse. It simply no
 * longer restricts WHICH questions may be served, so `asked` (session-wide) is
 * the only thing advancing the pointer, which is all that was ever needed.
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

/** How many of the questions already asked have each dot as their primary target, for one question set (lib/orchestration.ts linkTarget). */
export function askedPerTarget(bank: QuestionBank, questionSet: string, askedIds: ReadonlySet<string> | readonly string[]): Record<string, number> {
  const asked = askedIds instanceof Set ? askedIds : new Set(askedIds as readonly string[]);
  const out: Record<string, number> = {};
  for (const q of bank.sets[questionSet] ?? []) if (asked.has(q.id)) out[q.primary_target] = (out[q.primary_target] ?? 0) + 1;
  return out;
}

export function selectQuestion(
  bank: QuestionBank,
  questionSet: string,
  askedIds: ReadonlySet<string> | string[],
  target?: string | null | TargetSignal[]
): QuestionChoice | null {
  const set = bank.sets[questionSet];
  if (!set || set.length === 0) return null;

  const asked = askedIds instanceof Set ? askedIds : new Set(askedIds);

  const signals: TargetSignal[] = Array.isArray(target)
    ? [...target].sort(byFreshness)
    : target
      ? [{ label: target, from: "scan", kind: "reason_code" }]
      : [];

  // Each label in turn: the freshest one with an unasked question anywhere in
  // the pool wins. A label with no question left is simply passed over — it
  // must not consume the turn and leave the student unasked.
  //
  // `asked` is SESSION-wide, not per generation, so a re-scan never serves the
  // same question again while the bank still has an unasked one for that
  // target — the "why is it asking me this again" complaint.
  for (const signal of signals) {
    for (let i = 0; i < set.length; i++) {
      if (!asked.has(set[i].id) && set[i].targets?.includes(signal.label)) {
        return { question: set[i], matched: signal.label };
      }
    }
  }

  // No label reached a fresh question: take the next unasked angle in order.
  for (let i = 0; i < set.length; i++) {
    if (!asked.has(set[i].id)) return { question: set[i], matched: null };
  }
  // Nothing unasked is left anywhere in the set. ONLY NOW is reuse allowed,
  // and it takes the FIRST question in pool order for the target. Before
  // ruling 3 this took the LAST one, on the theory that a repeat should be the
  // sharpest question available; with the ladder gone there is no sharpest,
  // only a first, so pool order decides here as it does everywhere else.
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
    for (let i = 0; i < set.length; i++) {
      if (set[i].targets?.includes(signal.label)) {
        return { question: set[i], matched: signal.label };
      }
    }
  }
  return { question: set[0], matched: null };
}
