import type { Criterion, PointStatus } from "./types";

/**
 * Deterministic Fix-Next selection (A1_judgment_design §6). Computed in code;
 * whatever the model returns for priority is advisory and gets discarded.
 *
 * Order of reasoning:
 *   1. Cold start — with no subject, every other checkpoint is an unanswerable
 *      predicate, so the root checkpoint (anchor: null) wins outright.
 *   2. Dependency gate — a checkpoint is blocked while its anchor is
 *      unsatisfied (asking "why does it matter?" before a problem exists
 *      produces vacuous answers).
 *   3. Anti-nag — three consecutive turns targeting one checkpoint with no
 *      state change means the question is not landing; step aside.
 *   4. Highest weight, then missing before uncertain, then canonical order.
 *
 * Skipped checkpoints are the user's explicit deferral: they stay visible in
 * the checklist but are never auto-targeted again.
 */
export function selectPriority(
  criterion: Criterion,
  statuses: Record<string, PointStatus>,
  stuckPointId: string | null = null
): string | null {
  const canonical = [...criterion.checkpoints].sort((a, b) => a.order - b.order);

  const allMissing = canonical.every((c) => statuses[c.id] === "missing");
  if (allMissing) {
    const root = canonical.find((c) => c.anchor === null);
    return root ? root.id : null;
  }

  const blocked = (id: string): boolean => {
    const cp = canonical.find((c) => c.id === id);
    if (!cp || cp.anchor === null) return false;
    return statuses[cp.anchor] !== "satisfied";
  };

  let openGaps = canonical.filter(
    (c) =>
      statuses[c.id] !== "satisfied" &&
      statuses[c.id] !== "skipped" &&
      !blocked(c.id)
  );
  if (openGaps.length === 0) return null;

  if (stuckPointId && openGaps.length > 1) {
    openGaps = openGaps.filter((c) => c.id !== stuckPointId);
  }

  openGaps.sort((a, b) => {
    if (a.weight !== b.weight) return b.weight - a.weight;
    const aMissing = statuses[a.id] === "missing" ? 1 : 0;
    const bMissing = statuses[b.id] === "missing" ? 1 : 0;
    if (aMissing !== bMissing) return bMissing - aMissing;
    return a.order - b.order;
  });
  return openGaps[0].id;
}

/** Open, unblocked gaps for the "Choose a different gap" picker. */
export function listOpenGaps(
  criterion: Criterion,
  statuses: Record<string, PointStatus>
): string[] {
  const canonical = [...criterion.checkpoints].sort((a, b) => a.order - b.order);
  return canonical
    .filter((c) => statuses[c.id] !== "satisfied")
    .map((c) => c.id);
}
