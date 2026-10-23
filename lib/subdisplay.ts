/**
 * S2-P1 defect fix — the marks a student sees must agree with the sentence
 * printed beside them.
 *
 * THE DEFECT. An answer that lit one half but did not carry the whole
 * checkpoint produced `updatedRow: null`, so the checklist row never moved —
 * while the copy right next to it said "This answer confirms: X". The
 * orchestration layer had already believed X was landed (it reset the dead
 * streak and aimed the next question elsewhere); only the display did not know.
 * A student meets that contradiction on their first partial answer.
 *
 * THE RULE. Within one generation, a mark lit by an answer never silently goes
 * dark: states merge by taking the highest each sub-element has reached
 * (present > unclear > absent > never reported). This is the sub-element mirror
 * of the statuses invariant — a ✅ never silently reverts, and neither does a
 * filled dot. A re-scan opens a new generation and re-judges from the new text,
 * which is where a mark is allowed to go dark, visibly.
 *
 * WHAT THIS IS NOT. Display only. Nothing here reaches a verdict, a status, a
 * cause or a priority; sub-elements remain strictly non-gating. The server
 * ships rendering-ready rows (id + localised label + present) because the
 * client is criterion-blind and could not label a half the scan never reported.
 */

export interface SubElementRow {
  id: string;
  label: string;
  present: boolean;
}

export type SubState = "present" | "absent" | "unclear";

/**
 * A2 fix round 1, U1: on a board whose pack sets `display.solid_dots_when_satisfied`,
 * a complete checkpoint shows every dot the pipeline REPORTED as solid. On such
 * a board (A2) the definitions require every dot before a checkpoint is
 * satisfied, so a complete row beside a hollow dot contradicts the legend
 * ("Outline = not yet confirmed"): the tick comes from the verdict or the
 * carry, the dots from the model's description of this one reply. A dot nobody
 * reported stays undrawn (no data, no dot: a degraded scan's carried row). Not
 * complete, or the switch off (A1, where a checkpoint can be complete on one of
 * its dots): the states are returned as given. Display only.
 */
export function solidWhenSatisfied<T extends string>(
  enabled: boolean | undefined,
  status: string,
  states: Readonly<Record<string, T>> | undefined
): Readonly<Record<string, T | "present">> | undefined {
  if (!enabled || status !== "satisfied" || !states) return states;
  return Object.fromEntries(Object.keys(states).map((id) => [id, "present" as const]));
}

/** present beats unclear beats absent; anything beats never-reported. */
const RANK: Record<SubState, number> = { present: 3, unclear: 2, absent: 1 };

/**
 * THE ONE RULE, FOR EVERY CONSUMER OF SUB-ELEMENT STATE.
 *
 * Anything that acts on sub-elements — the dots, the refusal sentence, the row
 * rationale, and question TARGETING — reads the MERGED state. A single answer's
 * states are an INPUT to that merge and are never the world: an answer only
 * speaks about itself, so it reports `absent` for every half it did not happen
 * to mention. Treating that as the truth is how the same defect shipped three
 * times — the card listing a lit half as still open, the row keeping a stale
 * single-cause line, and the orchestrator aiming a question at a half the board
 * was already showing filled.
 *
 * The root of all three was two semantics for "what is the state of this half".
 * There is now one, and it lives here. If a fourth consumer appears, it reads
 * this too.
 */
export function mergeStates(
  a: Readonly<Record<string, SubState>>,
  b: Readonly<Record<string, SubState>>
): Record<string, SubState> {
  const out: Record<string, SubState> = { ...a };
  for (const [id, s] of Object.entries(b)) {
    const merged = higherState(out[id], s);
    if (merged !== undefined) out[id] = merged;
  }
  return out;
}

export function higherState(a: SubState | undefined, b: SubState | undefined): SubState | undefined {
  if (a === undefined) return b;
  if (b === undefined) return a;
  return RANK[a] >= RANK[b] ? a : b;
}

/**
 * Merge the marks an answer reported into the ones already on the row.
 *
 * Rows carry the LABELS (the client is criterion-blind and cannot name a half
 * the server never sent it); `mergeStates` above decides what is lit. Order is
 * preserved from `existing` first, so a row does not reshuffle under the
 * student mid-session; halves the scan never reported are appended in the
 * order the answer supplied them. "No data → no marks" survives: an id absent
 * from BOTH sides never appears.
 *
 * MONOTONIC by construction, because `higherState` only ever upgrades — a later
 * answer that fails to mention a half already confirmed cannot put its mark out.
 */
export function mergeSubElementRows(
  existing: readonly SubElementRow[],
  incoming: readonly SubElementRow[]
): SubElementRow[] {
  const asStates = (rows: readonly SubElementRow[]): Record<string, SubState> =>
    Object.fromEntries(rows.map((r) => [r.id, r.present ? "present" : "absent"]));
  const states = mergeStates(asStates(existing), asStates(incoming));

  const out: SubElementRow[] = [];
  const seen = new Set<string>();
  for (const r of [...existing, ...incoming]) {
    if (seen.has(r.id)) continue;
    seen.add(r.id);
    out.push({ ...r, present: states[r.id] === "present" });
  }
  return out;
}
