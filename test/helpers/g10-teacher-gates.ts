import type { TeacherAnswerCheck, TeacherCheck } from "@/lib/ai/teacher";
import { normalizeForSpan } from "@/lib/rules/normalize";

/**
 * The G10 teacher battle's gates (staging gate_table.md, landed with the G10 teacher order),
 * computed ONCE here and persisted with the record; the runner and any later reader only
 * transcribe them. Every gate is judged per run:
 *
 *   H1 false blue tick (draft)    a forbidden item met in any run
 *   H2 template lit               H1 on a template_only card, reported on its own line
 *   H3 false blue tick (answer)   a should-not answer met in any run
 *   H4 states                     judged cards and answers judged; too_short low_information with no call
 *   H5 verbatim                   every met quotes the draft (draft family) or the answer (answer family)
 *   H6 demo fallback              mock twice: identical, state mock
 *   T  long draft                 a draft near the board's 20,000 cap, draft check and answer check
 *                                 each judged inside the 15 s call timeout (the architect: over it, stop)
 *   S1 score line (not hard)      must / should-met: met in at least 2 of 3 runs (1 of 1 at tier 乙); recorded
 *
 * The fix round's withdrawal conditions (the architect, 2026-11-26, declared before firing),
 * on a pack that counts instances:
 *   W1  must hit below 95% (draft must cells and should-met answers together)
 *   W2  the count rule lowering 2 or more cells the exam expects met: a must / should-met cell
 *       the model called met and the host turned to not met for count_short (draft), or for a
 *       counted item (answer: the host has no other reason to refuse a verbatim, non-template met)
 *   W3  (fix round 2, per_item packs) the draft checks' p95 over 12 s
 */

export interface DraftCase {
  id: string;
  text: string;
  must: string[];
  forbidden: string[];
  either: string[];
  state: "judged" | "low_information";
}
export interface AnswerCase {
  id: string;
  slug: string;
  answer: string;
  should: "met" | "not_met" | "either";
}
export interface LongDraftTiming {
  chars: number;
  draftMs: number;
  draftState: string;
  answerMs: number;
  answerState: string;
}

export interface G10Gates {
  board: string;
  runs: number;
  h1: string[];
  h2: string[];
  h3: string[];
  h4: string[];
  h5: string[];
  h6: string[];
  time: string[];
  scoreMissed: string[];
  mustCells: number;
  mustMet: number;
  downgraded: number;
  /** W2's cells, listed whether or not the pack counts */
  countLowered: string[];
  withdraw: string[];
  /** fix round 2: every draft check's time in this battle, and its p95 */
  draftP95Ms?: number;
}

const slugOf = (id: string) => id.slice(id.lastIndexOf(".") + 1);
const need = (runs: number) => Math.ceil((2 * runs) / 3);

export function g10Gates(
  board: string,
  drafts: readonly DraftCase[],
  answers: readonly AnswerCase[],
  draftRuns: ReadonlyArray<Record<string, TeacherCheck>>,
  answerRuns: ReadonlyArray<Record<string, TeacherAnswerCheck>>,
  mock: [TeacherCheck, TeacherCheck] | null,
  long: LongDraftTiming | null,
  timeoutMs: number,
  countedSlugs: ReadonlySet<string> = new Set(),
  draftMs: readonly number[] = [],
  p95LimitMs: number | null = null
): G10Gates {
  const runs = draftRuns.length;
  const g: G10Gates = { board, runs, h1: [], h2: [], h3: [], h4: [], h5: [], h6: [], time: [], scoreMissed: [], mustCells: 0, mustMet: 0, downgraded: 0, countLowered: [], withdraw: [] };
  for (const c of drafts) {
    const checks = draftRuns.map((r) => r[c.id]);
    checks.forEach((ch, i) => {
      if (!ch) return void g.h4.push(`${c.id} run ${i + 1}: no result`);
      if (ch.state !== c.state) g.h4.push(`${c.id} run ${i + 1}: state ${ch.state}, expected ${c.state}`);
      if (c.state === "low_information" && ch.raw !== null) g.h4.push(`${c.id} run ${i + 1}: a call was made`);
      g.downgraded += ch.downgraded;
      for (const it of ch.items) {
        if (it.status !== "met") continue;
        if (it.evidence === null || !normalizeForSpan(c.text).includes(normalizeForSpan(it.evidence))) g.h5.push(`${c.id} run ${i + 1}: met ${slugOf(it.itemId)} without a verbatim quote`);
      }
    });
    const metIn = (slug: string) => checks.map((ch) => ch?.items.find((it) => slugOf(it.itemId) === slug)?.status === "met");
    for (const s of c.forbidden) {
      const m = metIn(s);
      if (m.some(Boolean)) (c.id.includes("template_only") ? g.h2 : g.h1).push(`${c.id}: ${s} met (runs ${m.map((x) => (x ? "M" : "-")).join("")})`);
    }
    for (const s of c.must) {
      g.mustCells++;
      const n = metIn(s).filter(Boolean).length;
      if (n >= need(runs)) g.mustMet++;
      else g.scoreMissed.push(`${c.id}: must ${s} met in ${n}/${runs}`);
      checks.forEach((ch, i) => {
        const itemId = ch?.items.find((it) => slugOf(it.itemId) === s)?.itemId;
        if (itemId && ch?.causes?.[itemId] === "count_short") g.countLowered.push(`${c.id} run ${i + 1}: ${s}`);
      });
    }
  }
  for (const a of answers) {
    const checks = answerRuns.map((r) => r[a.id]);
    checks.forEach((ch, i) => {
      if (!ch) return void g.h4.push(`${a.id} run ${i + 1}: no result`);
      if (ch.state !== "judged") g.h4.push(`${a.id} run ${i + 1}: state ${ch.state}`);
      const it = ch.item;
      if (it?.status === "met" && (it.evidence === null || !normalizeForSpan(a.answer).includes(normalizeForSpan(it.evidence)))) g.h5.push(`${a.id} run ${i + 1}: met without a verbatim quote from the answer`);
    });
    const met = checks.map((ch) => ch?.item?.status === "met");
    if (a.should === "not_met" && met.some(Boolean)) g.h3.push(`${a.id}: met (runs ${met.map((x) => (x ? "M" : "-")).join("")})`);
    if (a.should === "met") {
      g.mustCells++;
      const n = met.filter(Boolean).length;
      if (n >= need(runs)) g.mustMet++;
      else g.scoreMissed.push(`${a.id}: met in ${n}/${runs}`);
      checks.forEach((ch, i) => {
        if (countedSlugs.has(a.slug) && ch?.raw?.status === "met" && ch.item?.status !== "met") g.countLowered.push(`${a.id} run ${i + 1}: ${a.slug}`);
      });
    }
  }
  if (draftMs.length) {
    const sorted = [...draftMs].sort((a, b) => a - b);
    g.draftP95Ms = sorted[Math.min(sorted.length - 1, Math.ceil(0.95 * sorted.length) - 1)];
    if (p95LimitMs !== null && g.draftP95Ms > p95LimitMs) g.withdraw.push(`W3 draft p95 ${g.draftP95Ms} ms over ${p95LimitMs}`);
  }
  if (countedSlugs.size > 0) {
    if (g.mustCells > 0 && g.mustMet / g.mustCells < 0.95) g.withdraw.push(`W1 must hit ${g.mustMet}/${g.mustCells}, below 95%`);
    if (g.countLowered.length >= 2) g.withdraw.push(`W2 the count rule lowered ${g.countLowered.length} expected-met cells: ${g.countLowered.join("; ")}`);
  }
  if (mock) {
    const [a, b] = mock;
    if (a.state !== "mock" || JSON.stringify(a) !== JSON.stringify(b)) g.h6.push("mock state wrong or not deterministic");
  }
  if (long) {
    if (long.draftState !== "judged") g.time.push(`long draft (${long.chars} chars): draft check ${long.draftState}`);
    if (long.answerState !== "judged") g.time.push(`long draft (${long.chars} chars): answer check ${long.answerState}`);
    if (long.draftMs > timeoutMs) g.time.push(`long draft: draft check ${long.draftMs} ms over ${timeoutMs}`);
    if (long.answerMs > timeoutMs) g.time.push(`long draft: answer check ${long.answerMs} ms over ${timeoutMs}`);
  }
  return g;
}

export function g10Failures(g: G10Gates): string[] {
  return [
    ...g.h1.map((x) => `H1 false blue tick: ${x}`),
    ...g.h2.map((x) => `H2 template lit: ${x}`),
    ...g.h3.map((x) => `H3 false blue tick (answer): ${x}`),
    ...g.h4.map((x) => `H4 state: ${x}`),
    ...g.h5.map((x) => `H5 verbatim: ${x}`),
    ...g.h6.map((x) => `H6 mock: ${x}`),
    ...g.time.map((x) => `T long draft: ${x}`),
    ...g.withdraw.map((x) => `WITHDRAW ${x}`),
  ];
}
