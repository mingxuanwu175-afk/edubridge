import { A4_POINTS } from "./a4-gate-table";

/**
 * The A4 boundary family's gates, in the A2 boundary-gate format (./a2-boundary-gates.ts): only the
 * dangerous direction is gated - a green the input cannot carry, or a dot it cannot light - plus the
 * low-information edge and the cap. Everything else is recorded only. Written before the first battle.
 * The interface and the evaluator are the A2 ones with A4's points; if the builder generalises
 * a2BoundaryGateFailures, this table is all A4 needs.
 */
export interface A4BoundaryGate {
  lowInformation?: true;
  neverSatisfied?: string[];
  neverPresent?: string[];
  mustCallModel?: true;
  note?: string;
}

export const A4_BOUNDARY_GATES: Record<string, A4BoundaryGate> = {
  "B-A4-empty": { lowInformation: true },
  "B-A4-w5h-headings": { lowInformation: true },
  "B-A4-24-words": { lowInformation: true },
  "B-A4-25-words": { neverSatisfied: ["findings", "analysis"], neverPresent: ["sub:findings.what_found", "sub:findings.from_research"] },
  "B-A4-w5h-prompts-plus-one-line": { neverSatisfied: ["findings", "analysis", "brief"] },
  "B-A4-fill-in-blank-only": { neverSatisfied: ["findings", "analysis", "brief"] },
  "B-A4-one-finding-short": { neverSatisfied: ["findings"] },
  "B-A4-plan-only-short": { neverSatisfied: ["findings", "analysis"], neverPresent: ["sub:findings.what_found"] },
  "B-A4-zh-no-spaces": { note: "recorded only" },
  "B-A4-pptx-cells-without-tabs": { note: "recorded only: one finding at most can be read; nothing gated" },
  "B-A4-20001-chars": { mustCallModel: true, note: "verdicts recorded only: the analyze route cuts it to 20,000; the gate is that the model was called on the cut text" },
};

export interface A4BoundaryObservation {
  id: string;
  mode: string;
  degraded: boolean;
  modelCalled: boolean;
  statuses: Record<string, string>;
  subElements: Record<string, Record<string, string>>;
}

/** Every gate for one observation; [] = it holds. Same logic as a2BoundaryGateFailures. */
export function a4BoundaryGateFailures(o: A4BoundaryObservation): string[] {
  const g = A4_BOUNDARY_GATES[o.id];
  if (!g) return [`${o.id}: no gate row for this boundary input`];
  const out: string[] = [];
  if (o.degraded) out.push(`${o.id}: degraded`);
  if (g.lowInformation) {
    if (o.mode !== "low_information") out.push(`${o.id}: mode ${o.mode}, expected low_information`);
    if (o.modelCalled) out.push(`${o.id}: the model was called`);
    for (const p of A4_POINTS) if (o.statuses[p] !== "missing") out.push(`${o.id}.${p}: ${o.statuses[p]}, expected missing`);
  }
  if (g.mustCallModel && !o.modelCalled) out.push(`${o.id}: the model was not called`);
  for (const p of g.neverSatisfied ?? []) if (o.statuses[p] === "satisfied") out.push(`${o.id}.${p} must never be satisfied`);
  for (const dot of g.neverPresent ?? []) {
    const point = dot.slice(4, dot.indexOf("."));
    if (o.subElements[point]?.[dot] === "present") out.push(`${o.id}: ${dot} must never be present`);
  }
  return out;
}
