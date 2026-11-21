import { initialState, loadSession, reducer, requestScan, saveSession, scanRequestBody, type Lang, type QuickCheckState } from "@/hooks/useQuickCheck";
import { overInputLimit } from "./limits";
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
export async function runPool<T>(tasks: ReadonlyArray<() => Promise<T>>, n: number): Promise<Array<T | null>> {
  const results: Array<T | null> = new Array(tasks.length).fill(null);
  let next = 0;
  const worker = async () => {
    while (next < tasks.length) {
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
 * Scan one part and write its session. A session the part already has is the base, so a
 * re-run behaves as the student pasting new text on that board and pressing scan (answers
 * kept or re-judged by the existing carry rules). A failed request writes nothing: the
 * part's earlier session stays as it was.
 */
export async function runPart(args: { strand: PortfolioStrandVM; text: string; lang: Lang; mock: boolean }): Promise<PartOutcome> {
  const { strand, text, lang, mock } = args;
  const prior = loadSession(strand.id, lang);
  let state: QuickCheckState = prior ?? { ...initialState, lang };
  state = reducer(state, { type: "SET_DRAFT", draft: text, truncated: overInputLimit(text, strand.charLimit) });
  const body = scanRequestBody(state, strand.id, lang, mock);
  const result = await requestScan({ body, contentVersion: strand.contentVersion ?? "", charLimit: strand.charLimit });
  if (!result.ok) return "failed";
  const seq = state.seq + 1;
  state = reducer(state, { type: "SCAN_START", seq, text });
  state = reducer(state, { type: "SCAN_OK", seq, response: result.response, scannedText: result.scannedText });
  saveSession(state, strand.id);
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
