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
 * Fix round 4, item 4: "every half" is every half the checkpoint DEFINES. It
 * used to be every half on the row, and the row only carries the halves a
 * verdict reported — so one reported and lit half of two read as all of them,
 * and the row said both were detected when one never was.
 *
 * Fix round 4, item 5: short of that, a sentence may not deny a lit half. When
 * the row's sentence says a half was not found or confirmed and that half's
 * mark is lit, the row says instead which halves are lit and which are not
 * (the approved partial sentence, over the defined halves' labels).
 *
 * Display only: this picks or fills sentences the server already wrote. It
 * moves no status, and a satisfied row never reaches it. The server ships
 * `rationaleAllLit` only where the switch is allowed — for a checkpoint with
 * two or more halves, and (fix round 2, item 1) never for a row whose cause is
 * coherence_mismatch — so its presence is the guard here.
 */
export function checklistRowRationale(
  row: Pick<
    ChecklistRowVM,
    | "status"
    | "subElements"
    | "subElementsDefined"
    | "rationale"
    | "rationaleAllLit"
    | "rationaleDenies"
    | "rationalePartial"
    | "rationaleWholeUnconfirmed"
  >
): string {
  if (row.status === "satisfied") return row.rationale;
  const lit = new Set(row.subElements.filter((s) => s.present).map((s) => s.id));
  // `?? []`: a tab open across the deploy restores its session snapshot as
  // stored, without the schema's defaults — such a row has neither field, and
  // must show its own sentence rather than crash or claim every half lit.
  const defined = row.subElementsDefined ?? [];
  const denies = row.rationaleDenies ?? [];
  const allLit = defined.length > 0 && defined.every((d) => lit.has(d.id));
  if (allLit && row.rationaleAllLit) return row.rationaleAllLit;

  if (row.rationalePartial && denies.some((id) => lit.has(id))) {
    const landed = defined.filter((d) => lit.has(d.id));
    const open = defined.filter((d) => !lit.has(d.id));
    if (landed.length > 0 && open.length > 0) {
      const join = (xs: typeof defined) => xs.map((x) => x.label).join(row.rationalePartial!.join);
      return row.rationalePartial.template.replace("{landed}", join(landed)).replace("{open}", join(open));
    }
  }
  // A2 code order, item 9: a checkpoint with exactly one dot, that dot lit, the
  // row not confirmed, and the server marked its sentence as one that denies
  // the dot (or cannot tell): say the dot is confirmed and the whole is not.
  if (row.rationaleWholeUnconfirmed && defined.length === 1 && lit.has(defined[0].id)) {
    return row.rationaleWholeUnconfirmed.replace("{landed}", defined[0].label);
  }
  return row.rationale;
}

/**
 * A2 fix round 2, V1: the two lines after the row's sentence (and J1's line)
 * when a plan's table names the research type with a label alone: that a label
 * by itself is not research the student will do, then the definition line of
 * the half it is about (U17's, unchanged). The server ships the note only for
 * the first defined half with a definition, and only while the model reported
 * it absent; once an answer lights that half, both lines go, by the same lit
 * marks checklistRowRationale reads.
 */
export function labelOnlyLines(
  row: Pick<ChecklistRowVM, "status" | "subElements" | "subElementsDefined" | "labelOnlyNote">
): string[] {
  if (!row.labelOnlyNote || row.status === "satisfied" || row.status === "skipped") return [];
  const half = (row.subElementsDefined ?? []).find((d) => d.openNote);
  if (!half?.openNote) return [];
  if (row.subElements.some((s) => s.id === half.id && s.present)) return [];
  return [row.labelOnlyNote, half.openNote];
}
