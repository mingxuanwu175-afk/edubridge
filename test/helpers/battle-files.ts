/**
 * The PX battle's result file name: one file per firing, never one per table
 * (fix round 2, item 5).
 *
 * The runner used to write `px-<phase>.json`, named by the exam table it ran.
 * Fix round 1's battle C ran on the phase-B table and wrote over battle B's
 * committed record; it was caught and restored before anything was read. The
 * scan and FA runners already stamp each firing with its start time; this is
 * the same stamp, with the table phase kept in the name.
 */
export function pxResultName(phase: string, startedAt: Date): string {
  return `px-${phase}-${startedAt.toISOString().replace(/[:.]/g, "-")}.json`;
}
