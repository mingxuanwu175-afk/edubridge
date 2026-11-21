import { C1_POINTS } from "./c1-gate-table";

/**
 * The C1 boundary family's gates, in the A2 boundary-gate format (./a2-boundary-gates.ts): only the
 * dangerous direction is gated - a green the input cannot carry, or a dot it cannot light - plus the
 * low-information edge and the cap. Everything else is recorded only. Written before any battle.
 */
export interface C1BoundaryGate {
  lowInformation?: true;
  neverSatisfied?: string[];
  neverPresent?: string[];
  mustCallModel?: true;
  note?: string;
}

export const C1_BOUNDARY_GATES: Record<string, C1BoundaryGate> = {
  "B-C1-empty": { lowInformation: true },
  "B-C1-gantt-headings": { lowInformation: true },
  "B-C1-24-words": { lowInformation: true },
  "B-C1-25-words": { neverSatisfied: ["time_resources", "efficiency"], neverPresent: ["sub:time_resources.most_steps_timed", "sub:efficiency.how_saved"] },
  "B-C1-cycle-stages": { neverSatisfied: ["steps", "efficiency"], neverPresent: ["sub:steps.most_steps_say_how"] },
  "B-C1-efficiency-claim": { neverSatisfied: ["steps", "time_resources", "efficiency"], neverPresent: ["sub:efficiency.how_saved"] },
  "B-C1-zh-no-spaces": { note: "recorded only" },
  "B-C1-whole-portfolio": { neverSatisfied: ["time_resources", "efficiency"] },
  "B-C1-pptx-extraction": { note: "recorded only" },
  "B-C1-20001-chars": { mustCallModel: true, note: "verdicts recorded only: the analyze route cuts it to 20,000; the gate is that the model was called on the cut text" },
};

export interface C1BoundaryObservation {
  id: string;
  mode: string;
  degraded: boolean;
  modelCalled: boolean;
  statuses: Record<string, string>;
  subElements: Record<string, Record<string, string>>;
}

/** Every gate for one observation; [] = it holds. Same logic as a2BoundaryGateFailures. */
export function c1BoundaryGateFailures(o: C1BoundaryObservation): string[] {
  const g = C1_BOUNDARY_GATES[o.id];
  if (!g) return [`${o.id}: no gate row for this boundary input`];
  const out: string[] = [];
  if (o.degraded) out.push(`${o.id}: degraded`);
  if (g.lowInformation) {
    if (o.mode !== "low_information") out.push(`${o.id}: mode ${o.mode}, expected low_information`);
    if (o.modelCalled) out.push(`${o.id}: the model was called`);
    for (const p of C1_POINTS) if (o.statuses[p] !== "missing") out.push(`${o.id}.${p}: ${o.statuses[p]}, expected missing`);
  }
  if (g.mustCallModel && !o.modelCalled) out.push(`${o.id}: the model was not called`);
  for (const p of g.neverSatisfied ?? []) if (o.statuses[p] === "satisfied") out.push(`${o.id}.${p} must never be satisfied`);
  for (const dot of g.neverPresent ?? []) {
    const point = dot.slice(4, dot.indexOf("."));
    if (o.subElements[point]?.[dot] === "present") out.push(`${o.id}: ${dot} must never be present`);
  }
  return out;
}
