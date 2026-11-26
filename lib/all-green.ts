/**
 * All green, said quietly (the product owner, 2026-11-27; docs/DESIGN_LAWS.md). Five of seven
 * AI testers read the trophy and "All confirmed!" as "this is well written". There is no
 * dialog now: the page shows the board's own all-clear lead and, after it, one shared line on
 * what the tool cannot judge.
 *
 * WHEN: exactly when the Summary's all-clear line would show (buildSubmitReport(...).allClear
 * non-null: every official checkpoint confirmed and none of them only from an answer, since
 * the lead says the words are in the draft). The teacher block has no say: the lead speaks of
 * the official checkpoints only.
 */
export function allGreenLine(reportAllClear: string | null, allClear: { lead: string; sep: string } | null, note: string): string | null {
  if (reportAllClear === null || allClear === null) return null;
  return allClear.lead + allClear.sep + note;
}
