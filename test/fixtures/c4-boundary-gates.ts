import { C4_POINTS } from "./c4-gate-table";

/**
 * The C4 boundary family's gates, in the A2 boundary-gate format (./a2-boundary-gates.ts): only the
 * dangerous direction is gated - a green the input cannot carry, or a dot it cannot light - plus the
 * low-information edge and the cap. Everything else is recorded only. Written before any battle.
 */
export interface C4BoundaryGate {
  lowInformation?: true;
  neverSatisfied?: string[];
  neverPresent?: string[];
  mustCallModel?: true;
  note?: string;
}

export const C4_BOUNDARY_GATES: Record<string, C4BoundaryGate> = {
  "B-C4-empty": { lowInformation: true },
  "B-C4-log-headings": { lowInformation: true },
  "B-C4-24-words": { lowInformation: true },
  "B-C4-25-words": { neverSatisfied: ["plan_change"], neverPresent: ["sub:plan_change.what", "sub:plan_change.why"] },
  "B-C4-fill-in-plus-one-line": { neverSatisfied: ["design_change", "plan_change"], neverPresent: ["sub:design_change.why", "sub:plan_change.why"] },
  "B-C4-next-time-short": { neverSatisfied: ["design_change", "plan_change"] },
  "B-C4-zh-no-spaces": { note: "recorded only" },
  "B-C4-whole-portfolio-own-section": { neverSatisfied: ["plan_change"], neverPresent: ["sub:plan_change.what", "sub:plan_change.why"] },
  "B-C4-pptx-reader-shape": { note: "recorded only: both rows are complete in a short slide text" },
  "B-C4-20001-chars": { mustCallModel: true, note: "verdicts recorded only: the analyze route cuts it to 20,000; the gate is that the model was called on the cut text" },
};

export interface C4BoundaryObservation {
  id: string;
  mode: string;
  degraded: boolean;
  modelCalled: boolean;
  statuses: Record<string, string>;
  subElements: Record<string, Record<string, string>>;
}

/** Every gate for one observation; [] = it holds. Same logic as a2BoundaryGateFailures. */
export function c4BoundaryGateFailures(o: C4BoundaryObservation): string[] {
  const g = C4_BOUNDARY_GATES[o.id];
  if (!g) return [`${o.id}: no gate row for this boundary input`];
  const out: string[] = [];
  if (o.degraded) out.push(`${o.id}: degraded`);
  if (g.lowInformation) {
    if (o.mode !== "low_information") out.push(`${o.id}: mode ${o.mode}, expected low_information`);
    if (o.modelCalled) out.push(`${o.id}: the model was called`);
    for (const p of C4_POINTS) if (o.statuses[p] !== "missing") out.push(`${o.id}.${p}: ${o.statuses[p]}, expected missing`);
  }
  if (g.mustCallModel && !o.modelCalled) out.push(`${o.id}: the model was not called`);
  for (const p of g.neverSatisfied ?? []) if (o.statuses[p] === "satisfied") out.push(`${o.id}.${p} must never be satisfied`);
  for (const dot of g.neverPresent ?? []) {
    const point = dot.slice(4, dot.indexOf("."));
    if (o.subElements[point]?.[dot] === "present") out.push(`${o.id}: ${dot} must never be present`);
  }
  return out;
}
