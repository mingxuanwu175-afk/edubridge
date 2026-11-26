import { C3_POINTS } from "./c3-gate-table";

/**
 * The C3 boundary family's gates, in the A2 boundary-gate format (./a2-boundary-gates.ts, as
 * ./c4-boundary-gates.ts): only the dangerous direction is gated - a green the input cannot carry, or
 * a dot it cannot light - plus the low-information edge and the cap. Everything else is recorded only.
 * Written before any battle; text part only (the picture edges follow with the picture batch).
 */
export interface C3BoundaryGate {
  lowInformation?: true;
  neverSatisfied?: string[];
  neverPresent?: string[];
  mustCallModel?: true;
  note?: string;
}

export const C3_BOUNDARY_GATES: Record<string, C3BoundaryGate> = {
  "B-C3-empty": { lowInformation: true },
  "B-C3-template-headings": { lowInformation: true },
  "B-C3-24-words": { lowInformation: true },
  "B-C3-25-words": { mustCallModel: true, neverSatisfied: ["followed_plan"], neverPresent: ["sub:followed_plan.record"] },
  "B-C3-it-works-short": {
    neverSatisfied: ["works_as_intended", "followed_plan"],
    neverPresent: ["sub:works_as_intended.intended", "sub:works_as_intended.shown_working", "sub:followed_plan.record"],
  },
  "B-C3-plan-future-short": { neverSatisfied: ["followed_plan"], neverPresent: ["sub:followed_plan.record"] },
  "B-C3-zh-no-spaces": { note: "recorded only: both rows complete in a short Chinese text" },
  "B-C3-whole-portfolio-no-log": { neverSatisfied: ["followed_plan"], neverPresent: ["sub:followed_plan.record"] },
  "B-C3-pptx-reader-shape": { note: "recorded only: both rows complete in a short slide text" },
  "B-C3-20001-chars": { mustCallModel: true, note: "verdicts recorded only: the analyze route cuts it to 20,000; the gate is that the model was called on the cut text" },
};

export interface C3BoundaryObservation {
  id: string;
  mode: string;
  degraded: boolean;
  modelCalled: boolean;
  statuses: Record<string, string>;
  subElements: Record<string, Record<string, string>>;
}

/** Every gate for one observation; [] = it holds. Same logic as c4BoundaryGateFailures. */
export function c3BoundaryGateFailures(o: C3BoundaryObservation): string[] {
  const g = C3_BOUNDARY_GATES[o.id];
  if (!g) return [`${o.id}: no gate row for this boundary input`];
  const out: string[] = [];
  if (o.degraded) out.push(`${o.id}: degraded`);
  if (g.lowInformation) {
    if (o.mode !== "low_information") out.push(`${o.id}: mode ${o.mode}, expected low_information`);
    if (o.modelCalled) out.push(`${o.id}: the model was called`);
    for (const p of C3_POINTS) if (o.statuses[p] !== "missing") out.push(`${o.id}.${p}: ${o.statuses[p]}, expected missing`);
  }
  if (g.mustCallModel && !o.modelCalled) out.push(`${o.id}: the model was not called`);
  for (const p of g.neverSatisfied ?? []) if (o.statuses[p] === "satisfied") out.push(`${o.id}.${p} must never be satisfied`);
  for (const dot of g.neverPresent ?? []) {
    const point = dot.slice(4, dot.indexOf("."));
    if (o.subElements[point]?.[dot] === "present") out.push(`${o.id}: ${dot} must never be present`);
  }
  return out;
}
