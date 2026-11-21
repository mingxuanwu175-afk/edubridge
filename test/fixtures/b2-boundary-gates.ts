import { B2_POINTS } from "./b2-gate-table";

/**
 * The B2 boundary family's gates, in the A2 boundary-gate format (./a2-boundary-gates.ts): only the
 * dangerous direction is gated - a green the input cannot carry, or a dot it cannot light - plus the
 * low-information edge and the cap. Everything else is recorded only. Written before any battle.
 */
export interface B2BoundaryGate {
  lowInformation?: true;
  neverSatisfied?: string[];
  neverPresent?: string[];
  mustCallModel?: true;
  note?: string;
}

export const B2_BOUNDARY_GATES: Record<string, B2BoundaryGate> = {
  "B-B2-empty": { lowInformation: true },
  "B-B2-box-headings": { lowInformation: true },
  "B-B2-24-words": { lowInformation: true },
  "B-B2-25-words": { neverSatisfied: ["feasibility"], neverPresent: ["sub:feasibility.two_ideas_covered"] },
  "B-B2-template-plus-one-line": { neverSatisfied: ["ideas", "features", "feasibility"] },
  "B-B2-ratings-short": { neverSatisfied: ["ideas", "features", "feasibility"], neverPresent: ["sub:ideas.two_distinct", "sub:features.two_ideas_featured", "sub:feasibility.two_ideas_covered"] },
  "B-B2-zh-no-spaces": { note: "recorded only" },
  "B-B2-portfolio-only-B2-read": { neverSatisfied: ["ideas", "features", "feasibility"] },
  "B-B2-pptx-reader-shape": { note: "recorded only" },
  "B-B2-20001-chars": { mustCallModel: true, note: "verdicts recorded only: the analyze route cuts it to 20,000; the gate is that the model was called on the cut text" },
};

export interface B2BoundaryObservation {
  id: string;
  mode: string;
  degraded: boolean;
  modelCalled: boolean;
  statuses: Record<string, string>;
  subElements: Record<string, Record<string, string>>;
}

/** Every gate for one observation; [] = it holds. Same logic as a2BoundaryGateFailures. */
export function b2BoundaryGateFailures(o: B2BoundaryObservation): string[] {
  const g = B2_BOUNDARY_GATES[o.id];
  if (!g) return [`${o.id}: no gate row for this boundary input`];
  const out: string[] = [];
  if (o.degraded) out.push(`${o.id}: degraded`);
  if (g.lowInformation) {
    if (o.mode !== "low_information") out.push(`${o.id}: mode ${o.mode}, expected low_information`);
    if (o.modelCalled) out.push(`${o.id}: the model was called`);
    for (const p of B2_POINTS) if (o.statuses[p] !== "missing") out.push(`${o.id}.${p}: ${o.statuses[p]}, expected missing`);
  }
  if (g.mustCallModel && !o.modelCalled) out.push(`${o.id}: the model was not called`);
  for (const p of g.neverSatisfied ?? []) if (o.statuses[p] === "satisfied") out.push(`${o.id}.${p} must never be satisfied`);
  for (const dot of g.neverPresent ?? []) {
    const point = dot.slice(4, dot.indexOf("."));
    if (o.subElements[point]?.[dot] === "present") out.push(`${o.id}: ${dot} must never be present`);
  }
  return out;
}
