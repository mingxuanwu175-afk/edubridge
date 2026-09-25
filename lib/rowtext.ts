import type { ChecklistRowVM } from "./types";

/**
 * The sentence a checklist row shows under its name. Moved verbatim out of
 * components/ChecklistRow.tsx (fix round 2) so the choice the student's screen
 * makes can be tested as it is made, instead of reconstructed in a test.
 *
 * 修二 (production self-test, 2026-08-10). Once the board shows EVERY half lit
 * and the row is still not satisfied, the scan-time sentence has been outgrown:
 * it names one missing element while the display shows none missing. In that
 * state the row switches to the elements_unlinked sentence — each part was
 * found, and they were not confirmed as joined into one.
 *
 * Display only: this picks between two sentences the server already wrote. It
 * moves no status, and a satisfied row never reaches it. The server ships
 * `rationaleAllLit` only where the switch is allowed — for a checkpoint with
 * two or more halves, and (fix round 2, item 1) never for a row whose cause is
 * coherence_mismatch — so its presence is the guard here.
 */
export function checklistRowRationale(
  row: Pick<ChecklistRowVM, "status" | "subElements" | "rationale" | "rationaleAllLit">
): string {
  const allLit =
    row.rationaleAllLit !== null && row.subElements.length > 0 && row.subElements.every((s) => s.present);
  return row.status !== "satisfied" && allLit && row.rationaleAllLit ? row.rationaleAllLit : row.rationale;
}
