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

/** present beats unclear beats absent; anything beats never-reported. */
const RANK: Record<SubState, number> = { present: 3, unclear: 2, absent: 1 };

export function higherState(a: SubState | undefined, b: SubState | undefined): SubState | undefined {
  if (a === undefined) return b;
  if (b === undefined) return a;
  return RANK[a] >= RANK[b] ? a : b;
}

/**
 * Merge the marks an answer reported into the ones already on the row.
 *
 * Order is preserved from `existing` first, so a row does not reshuffle under
 * the student mid-session; halves the scan never reported are appended in the
 * order the answer supplied them. "No data → no marks" survives: an id absent
 * from BOTH sides never appears.
 */
export function mergeSubElementRows(
  existing: readonly SubElementRow[],
  incoming: readonly SubElementRow[]
): SubElementRow[] {
  const out: SubElementRow[] = existing.map((r) => ({ ...r }));
  const index = new Map(out.map((r, i) => [r.id, i]));
  for (const row of incoming) {
    const at = index.get(row.id);
    if (at === undefined) {
      index.set(row.id, out.length);
      out.push({ ...row });
    } else {
      // MONOTONIC: only ever upgrades. A later answer that fails to mention a
      // half already confirmed must not put its mark out.
      out[at] = { ...out[at], present: out[at].present || row.present };
    }
  }
  return out;
}
