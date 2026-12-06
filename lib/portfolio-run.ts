import { initialState, loadSession, reducer, requestScan, saveSession, scanRequestBody, sessionRevision, type Lang, type QuickCheckState } from "@/hooks/useQuickCheck";
import { ScanViewModelSchema } from "./types";
import { INPUT_CHAR_LIMIT, overInputLimit } from "./limits";
import type { PortfolioStrandVM } from "./portfolio-view";

/**
 * Running the scan of each part of a whole portfolio. A part's scan IS the single-board
 * scan: the text the sort put in its box is set as that part's draft, the request body is
 * built by the same function the board's own page uses (scanRequestBody), the same cached-
 * or-fetched call is made (requestScan), and the result is written into that part's own
 * session the way the page would have written it. Nothing about how the text arrived,
 * which page it came from or how it was sorted is added anywhere (test/portfolio-run.test.ts
 * pins the body byte for byte), so /api/analyze cannot tell the two apart.
 */

/** The strands that get a scan: registered, not one this tool never checks, with some text. */
export function partsToRun(strands: readonly PortfolioStrandVM[], texts: Readonly<Record<string, string>>): PortfolioStrandVM[] {
  return strands.filter((s) => s.scanned && (texts[s.id] ?? "").trim().length > 0);
}

/**
 * At most `n` tasks at a time, started in order; a task that throws is a null and does not
 * stop the others; resolves when every task has finished.
 */
export async function runPool<T>(tasks: ReadonlyArray<() => Promise<T>>, n: number, signal?: AbortSignal): Promise<Array<T | null>> {
  const results: Array<T | null> = new Array(tasks.length).fill(null);
  let next = 0;
  const worker = async () => {
    while (!signal?.aborted && next < tasks.length) {
      const i = next++;
      try {
        results[i] = await tasks[i]();
      } catch {
        results[i] = null;
      }
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(n, tasks.length)) }, worker));
  return results;
}

export type PartOutcome = "done" | "failed";

/**
 * The parts whose saved draft this run would replace: a draft is there and it is not the
 * text about to go in. A part holding the same text already is left as it is (runPart).
 */
export function partsReplacing(
  parts: readonly PortfolioStrandVM[],
  texts: Readonly<Record<string, string>>,
  savedDraft: (id: string) => string | null
): string[] {
  return parts
    .filter((p) => {
      const saved = savedDraft(p.id) ?? "";
      return saved.trim().length > 0 && saved !== (texts[p.id] ?? "");
    })
    .map((p) => p.id);
}

/** Answering a question changes progress, but keeps the identity of the original scan. */
function reusable(prior: QuickCheckState | null, strand: PortfolioStrandVM, text: string): boolean {
  const scanned = prior?.scanInput;
  if (!prior?.views || !scanned || scanned.hasImages !== false || scanned.degraded !== false) return false;
  if (prior.draft !== text || scanned.text !== text || scanned.board !== strand.id ||
      scanned.version !== strand.contentVersion || scanned.limit !== (strand.charLimit ?? INPUT_CHAR_LIMIT)) return false;
  const { en, zh } = prior.views;
  if (![en, zh].every((view) =>
    ScanViewModelSchema.safeParse(view).success && view.criterionId === strand.id && !view.degraded)) return false;
  return en.mode === zh.mode && en.totalCount === zh.totalCount && en.satisfiedCount === zh.satisfiedCount &&
    en.rows.length === zh.rows.length && en.rows.every((row, i) =>
      row.pointId === zh.rows[i].pointId && row.status === zh.rows[i].status);
}

export async function runPart(args: { strand: PortfolioStrandVM; text: string; lang: Lang; mock: boolean; signal?: AbortSignal }): Promise<PartOutcome> {
  const { strand, text, lang, mock } = args;
  const revision = sessionRevision(strand.id);
  if (!revision || args.signal?.aborted) return "failed";
  const prior = loadSession(strand.id, lang, true);
  // A successful current scan can keep the ticks earned in later answers.
  if (reusable(prior, strand, text)) return "done";
  let state: QuickCheckState = prior ?? { ...initialState, lang };
  state = reducer(state, { type: "SET_DRAFT", draft: text, truncated: overInputLimit(text, strand.charLimit) });
  const body = scanRequestBody(state, strand.id, lang, mock);
  const result = await requestScan({ body, contentVersion: strand.contentVersion ?? "", charLimit: strand.charLimit, signal: args.signal, accept: revision, deferCache: true });
  if (!result.ok || args.signal?.aborted || !revision()) return "failed";
  const seq = state.seq + 1;
  state = reducer(state, { type: "SCAN_START", seq, text });
  state = reducer(state, { type: "SCAN_OK", seq, response: result.response, scannedText: result.scannedText, scanInput: result.scanInput });
  if (result.response.result.degraded && prior) state = { ...state, answerDraft: prior.answerDraft };
  if (!saveSession(state, strand.id)) return "failed";
  result.persistCache?.();
  return "done";
}

export type RowStatus = "not_run" | "done" | "degraded";

/**
 * A part's row, read from its own session at the moment of asking: no session, or one with
 * no scan result yet, is "not run"; a scan that fell back to rules alone is "degraded";
 * otherwise "done". The same part's page may have moved on since the portfolio run, and
 * this is what it shows now.
 */
export function rowStatus(session: QuickCheckState | null): RowStatus {
  const view = session?.views;
  if (!session || !view) return "not_run";
  return view[session.lang]?.degraded ? "degraded" : "done";
}
