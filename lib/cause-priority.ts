import { DOWNGRADE_CAUSE_PRIORITY, type DowngradeCause } from "./types";

/**
 * The one "may this cause replace that one" rule for lib/merge.ts (fix round 2,
 * item 2), derived from DOWNGRADE_CAUSE_PRIORITY and nothing else.
 *
 * Every gate in merge that writes a cause asks this first. Before, each gate
 * carried its own check, and the checks drifted from the table: a hand-written
 * list in the dual-role uncertain branch never gained elements_unlinked when it
 * joined the table on 2026-08-08 (the coherence section had the same defect
 * until fix round 1 derived its set from the table); the dual-role missing
 * branch overwrote a higher cause with no check at all; two `cause === null`
 * guards protected a lower cause than their own. One function cannot drift.
 */

const RANK = new Map<DowngradeCause, number>(DOWNGRADE_CAUSE_PRIORITY.map((c, i) => [c, i]));

/** Position in the table; lower is stronger. A cause missing from the table has no rank. */
export function causeRank(cause: DowngradeCause): number {
  const r = RANK.get(cause);
  if (r === undefined) throw new Error(`cause "${cause}" is not in DOWNGRADE_CAUSE_PRIORITY`);
  return r;
}

/**
 * May `incoming` replace `existing`? Yes over nothing, and over any cause the
 * table ranks below it. Never over itself or anything ranked above it.
 */
export function mayOverwrite(existing: DowngradeCause | null, incoming: DowngradeCause): boolean {
  if (existing === null) return true;
  return causeRank(incoming) < causeRank(existing);
}
