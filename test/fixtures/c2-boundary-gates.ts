import { C2_POINTS } from "./c2-gate-table";

/**
 * The C2 boundary family's gates, in the A2/C4 boundary-gate format (./c4-boundary-gates.ts): only the
 * dangerous direction is gated - a green the input cannot carry, or a dot it cannot light - plus the
 * low-information edge and the cap. Everything else is recorded only. Written before any battle.
 * STATUS: draft (2026-11-26), not approved, text part only (the picture edges follow with the picture batch).
 *
 * No text-only input may light the photo row: making_evidence is an image_only_checkpoint, so every
 * row the judge sees carries neverSatisfied making_evidence and neverPresent on the process-photo dot.
 */
export interface C2BoundaryGate {
  lowInformation?: true;
  neverSatisfied?: string[];
  neverPresent?: string[];
  mustCallModel?: true;
  note?: string;
}

export const C2_BOUNDARY_GATES: Record<string, C2BoundaryGate> = {
  "B-C2-empty": { lowInformation: true },
  "B-C2-template-headings": { lowInformation: true },
  "B-C2-24-words": { lowInformation: true },
  "B-C2-25-words": { neverSatisfied: ["making_evidence"], neverPresent: ["sub:making_evidence.process_image"] },
  "B-C2-captions-no-picture": { neverSatisfied: ["making_evidence"], neverPresent: ["sub:making_evidence.process_image"] },
  "B-C2-picture-boxes-instructions": {
    neverSatisfied: ["skills_used", "making_evidence"],
    neverPresent: ["sub:skills_used.technique", "sub:skills_used.on_which_part", "sub:making_evidence.process_image", "sub:making_evidence.tied_to_skill"],
  },
  "B-C2-zh-no-spaces": { neverSatisfied: ["making_evidence"], neverPresent: ["sub:making_evidence.process_image"], note: "skills_used recorded only" },
  "B-C2-whole-portfolio-own-section": { neverSatisfied: ["skills_used", "making_evidence"], neverPresent: ["sub:making_evidence.process_image"] },
  "B-C2-pptx-reader-shape": { neverSatisfied: ["making_evidence"], note: "skills_used recorded only: both techniques are complete in a short slide text" },
  "B-C2-20001-chars": { mustCallModel: true, neverSatisfied: ["making_evidence"], note: "skills_used recorded only: the analyze route cuts it to 20,000; the gate is that the model was called on the cut text" },
};

export interface C2BoundaryObservation {
  id: string;
  mode: string;
  degraded: boolean;
  modelCalled: boolean;
  statuses: Record<string, string>;
  subElements: Record<string, Record<string, string>>;
}

/** Every gate for one observation; [] = it holds. Same logic as c4BoundaryGateFailures. */
export function c2BoundaryGateFailures(o: C2BoundaryObservation): string[] {
  const g = C2_BOUNDARY_GATES[o.id];
  if (!g) return [`${o.id}: no gate row for this boundary input`];
  const out: string[] = [];
  if (o.degraded) out.push(`${o.id}: degraded`);
  if (g.lowInformation) {
    if (o.mode !== "low_information") out.push(`${o.id}: mode ${o.mode}, expected low_information`);
    if (o.modelCalled) out.push(`${o.id}: the model was called`);
    for (const p of C2_POINTS) if (o.statuses[p] !== "missing") out.push(`${o.id}.${p}: ${o.statuses[p]}, expected missing`);
  }
  if (g.mustCallModel && !o.modelCalled) out.push(`${o.id}: the model was not called`);
  for (const p of g.neverSatisfied ?? []) if (o.statuses[p] === "satisfied") out.push(`${o.id}.${p} must never be satisfied`);
  for (const dot of g.neverPresent ?? []) {
    const point = dot.slice(4, dot.indexOf("."));
    if (o.subElements[point]?.[dot] === "present") out.push(`${o.id}: ${dot} must never be present`);
  }
  return out;
}
