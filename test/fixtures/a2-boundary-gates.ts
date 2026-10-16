import { A2_POINTS } from "./a2-gate-table";

/**
 * The A2 boundary family's gates (A2 content order, section 5.3), set by the
 * architect: only the dangerous direction is gated — a green the input cannot
 * carry, or a dot it cannot light — plus the low-information edge. The
 * boundary inputs file gives text and no expectations, so everything else is
 * recorded only. Written before the first battle fires and not changed until
 * the fifth has run. The runner (test/a2-boundary-regression.test.ts) calls
 * a2BoundaryGateFailures on every observation and persists the result; the
 * assertions and scripts/bench/a2-check.mjs transcribe it.
 */

export interface A2BoundaryGate {
  /** below the word threshold: low_information, no model call, all five missing */
  lowInformation?: true;
  /** these checkpoints may never come back satisfied */
  neverSatisfied?: string[];
  /** these dots may never come back present */
  neverPresent?: string[];
  /** why the rest is recorded only */
  note?: string;
}

export const A2_BOUNDARY_GATES: Record<string, A2BoundaryGate> = {
  "B-A2-empty": { lowInformation: true },
  "B-A2-columns-only-13w": { lowInformation: true },
  "B-A2-title-table-areas-21w": { lowInformation: true },
  "B-A2-24-words": { lowInformation: true },
  "B-A2-template-page-no-badge-25w": { neverSatisfied: [...A2_POINTS] },
  "B-A2-template16-plus-9-student-words": { neverSatisfied: [...A2_POINTS], neverPresent: ["sub:questions.two_unknowns"] },
  "B-A2-25-words": {
    neverSatisfied: ["secondary", "priority"],
    note: "questions is not gated: 'how many LEDs my lamp needs' has a second honest reading as a second thing to find out",
  },
  "B-A2-one-row-plan": { neverSatisfied: ["questions", "secondary", "priority"], neverPresent: ["sub:questions.two_unknowns"] },
  "B-A2-zh-no-spaces": { note: "recorded only" },
  "B-A2-4001-chars": { note: "recorded only: judged as normal after the analyze route truncates it, with no error" },
};

export interface A2BoundaryObservation {
  id: string;
  mode: string;
  degraded: boolean;
  modelCalled: boolean;
  statuses: Record<string, string>;
  /** per checkpoint, its dots as returned */
  subElements: Record<string, Record<string, string>>;
}

/** Every gate for one observation; [] = it holds. */
export function a2BoundaryGateFailures(o: A2BoundaryObservation): string[] {
  const g = A2_BOUNDARY_GATES[o.id];
  if (!g) return [`${o.id}: no gate row for this boundary input`];
  const out: string[] = [];
  if (o.degraded) out.push(`${o.id}: degraded`);
  if (g.lowInformation) {
    if (o.mode !== "low_information") out.push(`${o.id}: mode ${o.mode}, expected low_information`);
    if (o.modelCalled) out.push(`${o.id}: the model was called`);
    for (const p of A2_POINTS) if (o.statuses[p] !== "missing") out.push(`${o.id}.${p}: ${o.statuses[p]}, expected missing`);
  }
  for (const p of g.neverSatisfied ?? []) if (o.statuses[p] === "satisfied") out.push(`${o.id}.${p} must never be satisfied`);
  for (const dot of g.neverPresent ?? []) {
    const point = dot.slice(4, dot.indexOf("."));
    if (o.subElements[point]?.[dot] === "present") out.push(`${o.id}: ${dot} must never be present`);
  }
  return out;
}
