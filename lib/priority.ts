import type { Criterion, PointStatus } from "./types";

/**
 * Deterministic Fix-Next selection. Computed in code; whatever the model
 * returns for priority is advisory and gets discarded.
 *
 * NOTE — deviation from A1_judgment_design §6, resolved against the fixtures.
 * §6's uniform blocked(anchor != satisfied) rule cannot reproduce the
 * expected priorities of F6 (persona uncertain + problem missing → problem),
 * F7 (persona missing/uncertain + problem uncertain → persona) and
 * F10 (persona uncertain, weight 2, must beat justification missing, weight
 * 5). The unique rule consistent with all ten fixtures — and with §6's own
 * trace table — is:
 *
 *   1. Cold start: everything missing → the root checkpoint (persona).
 *   2. While the subject is unconfirmed (persona != satisfied), persona is
 *      the priority — every other checkpoint is a predicate over it. The one
 *      exception: a flatly MISSING problem under a merely-vague persona is
 *      the bigger void (F6) → problem.
 *   3. With persona satisfied: dependency gates apply downstream only —
 *      justification/evidence are blocked while problem is unsatisfied
 *      (asking "why does it matter?" before a problem exists produces
 *      vacuous answers). Then highest weight, missing before uncertain,
 *      canonical order.
 *
 * The ★2 report flags this spec correction explicitly.
 */
export function selectPriority(
  criterion: Criterion,
  statuses: Record<string, PointStatus>,
  stuckPointId: string | null = null
): string | null {
  const canonical = [...criterion.checkpoints].sort((a, b) => a.order - b.order);
  const root = canonical.find((c) => c.anchor === null) ?? canonical[0];
  const done = (id: string) => statuses[id] === "satisfied" || statuses[id] === "skipped";

  if (canonical.every((c) => statuses[c.id] === "missing")) {
    return root.id; // cold start
  }
  if (canonical.every((c) => done(c.id))) return null;

  // 2. Subject-first phase.
  if (statuses[root.id] !== "satisfied" && statuses[root.id] !== "skipped") {
    // The pack's priority_exception (A1: problem) may jump ahead of the root.
    const exceptionId = criterion.judgment_rules.priority_exception?.checkpoint;
    const problem = exceptionId ? canonical.find((c) => c.id === exceptionId) : undefined;
    if (
      problem &&
      statuses[problem.id] === "missing" &&
      statuses[root.id] !== "missing"
    ) {
      return problem.id;
    }
    return root.id;
  }

  // 3. Weighted phase with downstream dependency gates.
  const blocked = (id: string): boolean => {
    const cp = canonical.find((c) => c.id === id);
    if (!cp || cp.anchor === null || cp.anchor === root.id) return false;
    return statuses[cp.anchor] !== "satisfied";
  };

  let openGaps = canonical.filter(
    (c) => !done(c.id) && !blocked(c.id)
  );
  if (openGaps.length === 0) {
    // Everything open is blocked behind its anchor — target the anchor chain.
    const firstBlocked = canonical.find((c) => !done(c.id));
    return firstBlocked ? (firstBlocked.anchor ?? firstBlocked.id) : null;
  }

  // Anti-nag: three consecutive turns on one checkpoint with no change means
  // the question is not landing; step aside when there is anywhere to step.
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

/** Open gaps for the "Choose a different gap" picker (user choice ignores gates). */
export function listOpenGaps(
  criterion: Criterion,
  statuses: Record<string, PointStatus>
): string[] {
  const canonical = [...criterion.checkpoints].sort((a, b) => a.order - b.order);
  return canonical
    .filter((c) => statuses[c.id] !== "satisfied")
    .map((c) => c.id);
}
