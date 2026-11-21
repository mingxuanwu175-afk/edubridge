import { D2_POINTS } from "./d2-gate-table";

/**
 * The D2 boundary family's gates, in the A2 boundary-gate format (./a2-boundary-gates.ts): only the
 * dangerous direction is gated - a green the input cannot carry, or a dot it cannot light - plus the
 * low-information edge and the cap. Everything else is recorded only. Written before any battle.
 */
export interface D2BoundaryGate {
  lowInformation?: true;
  neverSatisfied?: string[];
  neverPresent?: string[];
  mustCallModel?: true;
  note?: string;
}

export const D2_BOUNDARY_GATES: Record<string, D2BoundaryGate> = {
  "B-D2-empty": { lowInformation: true },
  "B-D2-table-headings": { lowInformation: true },
  "B-D2-24-words": { lowInformation: true },
  "B-D2-25-words": { neverSatisfied: ["spec", "evidence", "verdict"] },
  "B-D2-options-plus-one-line": { neverSatisfied: ["spec", "evidence", "verdict"] },
  "B-D2-ticks-short": { neverSatisfied: ["evidence"], neverPresent: ["sub:evidence.two_test_results"] },
  "B-D2-plan-only-short": { neverSatisfied: ["evidence", "verdict"], neverPresent: ["sub:evidence.two_test_results"] },
  "B-D2-zh-no-spaces": { note: "recorded only" },
  "B-D2-whole-portfolio": { neverSatisfied: ["spec", "evidence", "verdict"] },
  "B-D2-pptx-extraction": { note: "recorded only" },
  "B-D2-20001-chars": { mustCallModel: true, note: "verdicts recorded only: the analyze route cuts it to 20,000; the gate is that the model was called on the cut text" },
};

export interface D2BoundaryObservation {
  id: string;
  mode: string;
  degraded: boolean;
  modelCalled: boolean;
  statuses: Record<string, string>;
  subElements: Record<string, Record<string, string>>;
}

/** Every gate for one observation; [] = it holds. Same logic as a2BoundaryGateFailures. */
export function d2BoundaryGateFailures(o: D2BoundaryObservation): string[] {
  const g = D2_BOUNDARY_GATES[o.id];
  if (!g) return [`${o.id}: no gate row for this boundary input`];
  const out: string[] = [];
  if (o.degraded) out.push(`${o.id}: degraded`);
  if (g.lowInformation) {
    if (o.mode !== "low_information") out.push(`${o.id}: mode ${o.mode}, expected low_information`);
    if (o.modelCalled) out.push(`${o.id}: the model was called`);
    for (const p of D2_POINTS) if (o.statuses[p] !== "missing") out.push(`${o.id}.${p}: ${o.statuses[p]}, expected missing`);
  }
  if (g.mustCallModel && !o.modelCalled) out.push(`${o.id}: the model was not called`);
  for (const p of g.neverSatisfied ?? []) if (o.statuses[p] === "satisfied") out.push(`${o.id}.${p} must never be satisfied`);
  for (const dot of g.neverPresent ?? []) {
    const point = dot.slice(4, dot.indexOf("."));
    if (o.subElements[point]?.[dot] === "present") out.push(`${o.id}: ${dot} must never be present`);
  }
  return out;
}
