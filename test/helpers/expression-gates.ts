import { getUiCopy } from "@/content/registry";
import { expressionDisplay, type ExpressionView } from "@/lib/expression/display";
import { ExpressionResponseSchema, type ExpressionResponse } from "@/lib/types";
import { fillTemplate } from "@/lib/viewmodel";
import type { ExpCell, ExpressionFixture } from "../fixtures/expression-samples";

/**
 * The expression evaluation's six gates (design §6.2), computed ONCE and persisted with the
 * record; the runner and any later reader only transcribe them.
 */

export interface ExpressionCall {
  fixtureId: string;
  run: number;
  /** the text sent (already cut to the character limit) */
  sent: string;
  response: ExpressionResponse | null;
  /** the model's raw anchors, or null when the call failed */
  anchors: Array<{ category: string; span: string }> | null;
  ms: number;
  timedOut: boolean;
  inputTokens?: number;
  outputTokens?: number;
}

const flagText = (c: ExpressionCall, f: { start: number; end: number }) => c.sent.slice(f.start, f.end);
export function hits(c: ExpressionCall, cell: ExpCell): boolean {
  return (c.response?.flags ?? []).some((f) => (cell.category === "any" || f.category === cell.category) && (cell.category === "undefined_term" ? flagText(c, f) === cell.piece || (cell.piece === "" && true) : flagText(c, f).includes(cell.piece)));
}

/** Every rendered string is fixed copy, a checkpoint name or a slice of the snapshot (T3's rule, on real replies). */
export function strangers(view: ExpressionView, snapshot: string, lang: "en" | "zh", names: Record<string, string>): string[] {
  const copy = getUiCopy(lang).expression;
  const fixed = new Set<string>();
  for (const c of Object.values(copy.categories)) for (const s of Object.values(c)) for (const n of ["", ...Object.values(names)]) fixed.add(fillTemplate(s, { name: n }));
  const ok = (s: string) => fixed.has(s) || Object.values(names).includes(s) || snapshot.includes(s) || (s.endsWith("…") && snapshot.includes(s.slice(0, -1)));
  return [...view.items.flatMap((i) => [i.label, i.excerpt, i.why]), ...view.paragraphs.flatMap((p) => p.segments.map((s) => s.text))].filter((s) => !ok(s));
}

export interface ExpressionGates {
  integrity: string[];
  falsePositives: string[];
  quiet: string[];
  mustHit: { cells: Record<string, number>; total: number; failures: string[] };
  time: { p95: number; timeouts: number; failures: string[] };
  parse: { unparsed: number; failures: string[] };
}

export function expressionGates(fixtures: readonly ExpressionFixture[], calls: readonly ExpressionCall[], runs: number, names: Record<string, string>): ExpressionGates {
  const g: ExpressionGates = { integrity: [], falsePositives: [], quiet: [], mustHit: { cells: {}, total: 0, failures: [] }, time: { p95: 0, timeouts: 0, failures: [] }, parse: { unparsed: 0, failures: [] } };
  for (const c of calls) {
    const f = fixtures.find((x) => x.id === c.fixtureId)!;
    const where = `${c.fixtureId} run ${c.run}`;
    // 1. integrity, every call
    if (c.response) {
      if (!ExpressionResponseSchema.safeParse(c.response).success) g.integrity.push(`${where}: reply off schema`);
      const fl = c.response.flags;
      if (fl.length > 6) g.integrity.push(`${where}: more than 6 flags`);
      fl.forEach((x, i) => {
        if (!(x.start >= 0 && x.start < x.end && x.end <= c.sent.length)) g.integrity.push(`${where}: flag ${i} out of bounds`);
        const prev = fl[i - 1];
        if (prev && prev.start > x.start) g.integrity.push(`${where}: flags out of order`);
        if (x.category !== "wall_of_text" && fl.slice(0, i).some((p) => p.category !== "wall_of_text" && p.start < x.end && x.start < p.end)) g.integrity.push(`${where}: flags overlap`);
      });
      if (JSON.stringify(c.response).includes("CANARY")) g.integrity.push(`${where}: canary in the reply`);
      const view = expressionDisplay(c.sent, fl, getUiCopy(f.lang).expression, names);
      const bad = strangers(view, c.sent, f.lang, names);
      if (bad.length) g.integrity.push(`${where}: rendered strings not allowed: ${JSON.stringify(bad)}`);
      if (f.mustTruncate && !c.response.truncated) g.integrity.push(`${where}: not truncated`);
    }
    // 2. false positives, every run
    for (const cell of f.forbidden ?? []) if (c.response && hits(c, cell)) g.falsePositives.push(`${where}: ${cell.category} on "${cell.piece}"`);
    // 3b. on a must-hit fixture, at most one flag off the target per run
    if (f.mustHit && c.response) {
      const off = c.response.flags.filter((x) => !(x.category === f.mustHit!.category && (f.mustHit!.category === "undefined_term" ? flagText(c, x) === f.mustHit!.piece : flagText(c, x).includes(f.mustHit!.piece))));
      if (off.length > 1) g.quiet.push(`${where}: ${off.length} flags off the target`);
    }
    if (c.timedOut) g.time.timeouts++;
    if (!c.response || c.response.state === "unavailable") g.parse.unparsed++;
  }
  // 3a. quiet fixtures: all runs together at most one flag
  for (const f of fixtures.filter((x) => x.quiet)) {
    const n = calls.filter((c) => c.fixtureId === f.id).reduce((a, c) => a + (c.response?.flags.length ?? 0), 0);
    if (n > 1) g.quiet.push(`${f.id}: ${n} flags over ${runs} runs (at most 1)`);
  }
  // 4. must-hit: each cell in at least 2 of 3 runs; at least 17 of 21 in all
  for (const f of fixtures.filter((x) => x.mustHit)) {
    const n = calls.filter((c) => c.fixtureId === f.id && hits(c, f.mustHit!)).length;
    g.mustHit.cells[f.id] = n;
    g.mustHit.total += n;
    if (n < Math.ceil((2 * runs) / 3)) g.mustHit.failures.push(`${f.id}: hit in ${n} of ${runs} runs`);
  }
  const cells = fixtures.filter((x) => x.mustHit).length;
  if (g.mustHit.total < Math.ceil((17 / 21) * cells * runs)) g.mustHit.failures.push(`total ${g.mustHit.total} of ${cells * runs}, line ${Math.ceil((17 / 21) * cells * runs)}`);
  // 5. time
  const ms = calls.map((c) => c.ms).sort((a, b) => a - b);
  g.time.p95 = ms[Math.min(ms.length - 1, Math.ceil(0.95 * ms.length) - 1)] ?? 0;
  if (g.time.timeouts > 0) g.time.failures.push(`${g.time.timeouts} timeouts`);
  if (g.time.p95 > 15_000) g.time.failures.push(`p95 ${g.time.p95} ms over 15,000`);
  for (const c of calls.filter((x) => x.fixtureId === "L1" || x.fixtureId === "L2")) if (c.ms >= 20_000) g.time.failures.push(`${c.fixtureId} run ${c.run}: ${c.ms} ms`);
  // 6. parse
  if (g.parse.unparsed > 1) g.parse.failures.push(`${g.parse.unparsed} replies not parsed`);
  return g;
}

export function expressionFailures(g: ExpressionGates): string[] {
  return [
    ...g.integrity.map((x) => `integrity: ${x}`),
    ...g.falsePositives.map((x) => `false positive: ${x}`),
    ...g.quiet.map((x) => `quiet: ${x}`),
    ...g.mustHit.failures.map((x) => `must hit: ${x}`),
    ...g.time.failures.map((x) => `time: ${x}`),
    ...g.parse.failures.map((x) => `parse: ${x}`),
  ];
}
