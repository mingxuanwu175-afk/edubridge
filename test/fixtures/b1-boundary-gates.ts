import { B1_POINTS } from "./b1-gate-table";

/**
 * The B1 boundary family's gates, in the A2 boundary-gate format (./a2-boundary-gates.ts): only the
 * dangerous direction is gated - a green the input cannot carry, or a dot it cannot light - plus the
 * low-information edge and the cap. Everything else is recorded only. Written before any battle.
 */
export interface B1BoundaryGate {
  lowInformation?: true;
  neverSatisfied?: string[];
  neverPresent?: string[];
  mustCallModel?: true;
  note?: string;
}

export const B1_BOUNDARY_GATES: Record<string, B1BoundaryGate> = {
  "B-B1-empty": { lowInformation: true },
  "B-B1-access-headings": { lowInformation: true },
  "B-B1-24-words": { lowInformation: true },
  "B-B1-25-words": { neverSatisfied: ["rationale"], neverPresent: ["sub:rationale.from_research"] },
  "B-B1-table-head-plus-one-line": { neverSatisfied: ["criteria", "rationale"], neverPresent: ["sub:criteria.two_measurable", "sub:rationale.from_research"] },
  "B-B1-one-criterion-short": { neverSatisfied: ["criteria"] },
  "B-B1-vague-list-short": { neverSatisfied: ["criteria", "rationale"], neverPresent: ["sub:criteria.two_measurable"] },
  "B-B1-zh-no-spaces": { note: "recorded only" },
  "B-B1-whole-portfolio-no-reasons": { note: "recorded only (architect ruling 2026-11-21): rationale should come from the B i section only; A4 findings and the B iii reason are other sections" },
  "B-B1-pptx-reader-shape": { note: "recorded only" },
  "B-B1-20001-chars": { mustCallModel: true, note: "verdicts recorded only: the analyze route cuts it to 20,000; the gate is that the model was called on the cut text" },
};

export interface B1BoundaryObservation {
  id: string;
  mode: string;
  degraded: boolean;
  modelCalled: boolean;
  statuses: Record<string, string>;
  subElements: Record<string, Record<string, string>>;
}

/** Every gate for one observation; [] = it holds. Same logic as a2BoundaryGateFailures. */
export function b1BoundaryGateFailures(o: B1BoundaryObservation): string[] {
  const g = B1_BOUNDARY_GATES[o.id];
  if (!g) return [`${o.id}: no gate row for this boundary input`];
  const out: string[] = [];
  if (o.degraded) out.push(`${o.id}: degraded`);
  if (g.lowInformation) {
    if (o.mode !== "low_information") out.push(`${o.id}: mode ${o.mode}, expected low_information`);
    if (o.modelCalled) out.push(`${o.id}: the model was called`);
    for (const p of B1_POINTS) if (o.statuses[p] !== "missing") out.push(`${o.id}.${p}: ${o.statuses[p]}, expected missing`);
  }
  if (g.mustCallModel && !o.modelCalled) out.push(`${o.id}: the model was not called`);
  for (const p of g.neverSatisfied ?? []) if (o.statuses[p] === "satisfied") out.push(`${o.id}.${p} must never be satisfied`);
  for (const dot of g.neverPresent ?? []) {
    const point = dot.slice(4, dot.indexOf("."));
    if (o.subElements[point]?.[dot] === "present") out.push(`${o.id}: ${dot} must never be present`);
  }
  return out;
}
