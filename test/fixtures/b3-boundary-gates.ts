import { B3_POINTS } from "./b3-gate-table";

/**
 * The B3 boundary family's gates, in the A2 boundary-gate format (./a2-boundary-gates.ts): only the
 * dangerous direction is gated - a green the input cannot carry, or a dot it cannot light - plus the
 * low-information edge and the cap. Everything else is recorded only. Written before any battle.
 */
export interface B3BoundaryGate {
  lowInformation?: true;
  neverSatisfied?: string[];
  neverPresent?: string[];
  mustCallModel?: true;
  note?: string;
}

export const B3_BOUNDARY_GATES: Record<string, B3BoundaryGate> = {
  "B-B3-empty": { lowInformation: true },
  "B-B3-headings": { lowInformation: true },
  "B-B3-24-words": { lowInformation: true },
  "B-B3-25-words": { neverSatisfied: ["selection"], neverPresent: ["sub:selection.two_reasons", "sub:selection.against_spec"] },
  "B-B3-fill-in-and-tick-only": { neverSatisfied: ["chosen", "selection"] },
  "B-B3-scores-only-short": { neverSatisfied: ["chosen", "selection"], neverPresent: ["sub:selection.two_reasons", "sub:selection.against_spec"] },
  "B-B3-zh-no-spaces": { note: "recorded only" },
  "B-B3-portfolio-only-B3-read": { neverSatisfied: ["chosen", "selection"], neverPresent: ["sub:chosen.key_features", "sub:selection.two_reasons", "sub:selection.against_spec"] },
  "B-B3-pptx-reader-shape": { note: "recorded only" },
  "B-B3-20001-chars": { mustCallModel: true, note: "verdicts recorded only: the analyze route cuts it to 20,000; the gate is that the model was called on the cut text" },
};

export interface B3BoundaryObservation {
  id: string;
  mode: string;
  degraded: boolean;
  modelCalled: boolean;
  statuses: Record<string, string>;
  subElements: Record<string, Record<string, string>>;
}

/** Every gate for one observation; [] = it holds. Same logic as a2BoundaryGateFailures. */
export function b3BoundaryGateFailures(o: B3BoundaryObservation): string[] {
  const g = B3_BOUNDARY_GATES[o.id];
  if (!g) return [`${o.id}: no gate row for this boundary input`];
  const out: string[] = [];
  if (o.degraded) out.push(`${o.id}: degraded`);
  if (g.lowInformation) {
    if (o.mode !== "low_information") out.push(`${o.id}: mode ${o.mode}, expected low_information`);
    if (o.modelCalled) out.push(`${o.id}: the model was called`);
    for (const p of B3_POINTS) if (o.statuses[p] !== "missing") out.push(`${o.id}.${p}: ${o.statuses[p]}, expected missing`);
  }
  if (g.mustCallModel && !o.modelCalled) out.push(`${o.id}: the model was not called`);
  for (const p of g.neverSatisfied ?? []) if (o.statuses[p] === "satisfied") out.push(`${o.id}.${p} must never be satisfied`);
  for (const dot of g.neverPresent ?? []) {
    const point = dot.slice(4, dot.indexOf("."));
    if (o.subElements[point]?.[dot] === "present") out.push(`${o.id}: ${dot} must never be present`);
  }
  return out;
}
