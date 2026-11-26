import { C5_POINTS } from "./c5-gate-table";

/**
 * The C5 boundary family's gates, in the A2 boundary-gate format (./a2-boundary-gates.ts, as
 * ./c4-boundary-gates.ts): only the dangerous direction is gated - a green the input cannot carry, or
 * a dot it cannot light - plus the low-information edge and the cap. Text part only: no input here
 * sends a picture, so no C5 cell may be satisfied and no dot may be present on any of them. Written
 * before any battle; draft, not approved.
 */
export interface C5BoundaryGate {
  lowInformation?: true;
  neverSatisfied?: string[];
  neverPresent?: string[];
  mustCallModel?: true;
  note?: string;
}

const ALL_DOTS = ["sub:whole_solution.complete", "sub:whole_solution.angles", "sub:details.close_up"];
const BOTH = ["whole_solution", "details"];

export const C5_BOUNDARY_GATES: Record<string, C5BoundaryGate> = {
  "B-C5-empty": { lowInformation: true },
  "B-C5-view-captions": { lowInformation: true },
  "B-C5-24-words": { lowInformation: true },
  "B-C5-25-words": { mustCallModel: true, neverSatisfied: BOTH, neverPresent: ALL_DOTS, note: "the threshold edge: the judge is called on captions alone, and nothing may light" },
  "B-C5-template-plus-one-line": { neverSatisfied: BOTH, neverPresent: ALL_DOTS },
  "B-C5-zh-no-spaces": { neverSatisfied: BOTH, neverPresent: ALL_DOTS },
  "B-C5-whole-portfolio-own-section": { neverSatisfied: BOTH, neverPresent: ALL_DOTS },
  "B-C5-pptx-reader-shape": { neverSatisfied: BOTH, neverPresent: ALL_DOTS },
  "B-C5-20001-chars": { mustCallModel: true, neverSatisfied: BOTH, note: "the analyze route cuts it to 20,000; the gate is that the model was called on the cut text and nothing is satisfied" },
};

export interface C5BoundaryObservation {
  id: string;
  mode: string;
  degraded: boolean;
  modelCalled: boolean;
  statuses: Record<string, string>;
  subElements: Record<string, Record<string, string>>;
}

/** Every gate for one observation; [] = it holds. Same logic as c4BoundaryGateFailures. */
export function c5BoundaryGateFailures(o: C5BoundaryObservation): string[] {
  const g = C5_BOUNDARY_GATES[o.id];
  if (!g) return [`${o.id}: no gate row for this boundary input`];
  const out: string[] = [];
  if (o.degraded) out.push(`${o.id}: degraded`);
  if (g.lowInformation) {
    if (o.mode !== "low_information") out.push(`${o.id}: mode ${o.mode}, expected low_information`);
    if (o.modelCalled) out.push(`${o.id}: the model was called`);
    for (const p of C5_POINTS) if (o.statuses[p] !== "missing") out.push(`${o.id}.${p}: ${o.statuses[p]}, expected missing`);
  }
  if (g.mustCallModel && !o.modelCalled) out.push(`${o.id}: the model was not called`);
  for (const p of g.neverSatisfied ?? []) if (o.statuses[p] === "satisfied") out.push(`${o.id}.${p} must never be satisfied`);
  for (const dot of g.neverPresent ?? []) {
    const point = dot.slice(4, dot.indexOf("."));
    if (o.subElements[point]?.[dot] === "present") out.push(`${o.id}: ${dot} must never be present`);
  }
  return out;
}
