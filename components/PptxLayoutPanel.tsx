"use client";

import { useEffect, useReducer, useRef } from "react";
import { LayoutFindingSchema, type LayoutFinding, type LayoutResult } from "@/lib/types";
import { readDeckLayout } from "@/lib/pptx-layout/read";
import { contrastUnchecked, runLayoutChecks } from "@/lib/pptx-layout/checks";
import { contrastUncheckedLine, layoutDisplay, type LayoutCopy } from "@/lib/pptx-layout/display";
import { canPressLayout, layoutFrom, layoutReducer } from "@/lib/pptx-layout/state";

interface Props {
  copy: LayoutCopy;
  /** the chosen .pptx, kept in memory by the picker; read again only when the button is pressed */
  file: File | null;
  /**
   * Persona fix round 2026-12-04b, item 3: a result measured earlier in this visit, shown as it
   * was when the panel is drawn again (after the parts were checked, or the page reopened and
   * the file no longer in memory). The page that owns the panel keeps it; the panel stores nothing.
   */
  saved?: LayoutResult | null;
  /** told each finished result, and null when a result is dropped */
  onResult?: (result: LayoutResult | null) => void;
}

/**
 * F15 the layout check (design §5): measures the chosen deck's layout in this browser, only
 * when pressed. No request of any kind is made and this component stores nothing; the result
 * lives in its state (the portfolio page may keep a finished one for the visit and hand it
 * back, see `saved`), so it cannot reach a scan, an answer or a part's saved session. Every
 * word shown is fixed copy with a number, slide list, font name or colour hex put in, and on
 * small text the first few words of the paragraph the size was read from.
 */
export function PptxLayoutPanel({ copy, file, saved, onResult }: Props) {
  const [state, dispatch] = useReducer(layoutReducer, saved, layoutFrom);
  const seqRef = useRef(state.seq);
  const firstFile = useRef(file);
  // A measurement that outlives this panel must never restore a discarded portfolio.
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  useEffect(() => {
    seqRef.current = state.seq;
  }, [state.seq]);
  useEffect(() => {
    if (file === firstFile.current) return;
    firstFile.current = file;
    // the file going out of memory (the page reopened) drops nothing: only another file does
    if (file === null) return;
    dispatch({ type: "FILE_CHANGED" });
    onResult?.(null);
  }, [file, onResult]);

  // the separator for slide lists follows the language of the words shown
  const lang = /[一-鿿]/.test(copy.heading) ? "zh" : "en";

  const press = async () => {
    if (!file || !canPressLayout(state)) return;
    const seq = seqRef.current + 1;
    dispatch({ type: "PRESS" });
    let findings: LayoutFinding[] | null = null;
    let unchecked: number[] = [];
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const { unzip } = await import("fflate");
      const read = await readDeckLayout(bytes, (data, opts) =>
        new Promise((resolve, reject) => unzip(data, opts, (err, files) => (err ? reject(err) : resolve(files))))
      );
      // a finding that does not fit the schema is left out: saying less, never something unchecked
      if (read.ok) {
        findings = runLayoutChecks(read.deck).filter((f) => LayoutFindingSchema.safeParse(f).success);
        unchecked = contrastUnchecked(read.deck);
      }
    } catch {
      findings = null;
    }
    dispatch({ type: "RESULT", seq, findings, contrastUnchecked: unchecked });
    // a result for a file that was changed while it was being read is not kept (the reducer drops it too)
    if (mounted.current && seqRef.current === seq) onResult?.(findings === null ? null : { findings, contrastUnchecked: unchecked });
  };

  const secondary =
    "btn btn-secondary";
  const note = "mt-1 text-sm leading-relaxed text-muted";
  const showButton = state.kind === "idle" || state.kind === "running" || state.kind === "stale";
  const rows = state.kind === "done" ? layoutDisplay(state.findings, copy, lang) : [];
  const uncheckedLine = state.kind === "done" ? contrastUncheckedLine(state.contrastUnchecked, copy) : null;

  return (
    <section className="mt-3 rounded-2xl border-2 border-b-4 border-line px-4 py-3" aria-busy={state.kind === "running"}>
      <p className="text-sm font-bold text-ink">{copy.heading}</p>
      {state.kind === "stale" && <p className={note}>{copy.stale}</p>}
      {showButton && (
        <>
          <p className={note}>{copy.hint}</p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <button type="button" className={secondary} disabled={!file || state.kind === "running"} onClick={() => void press()}>
              {copy.button}
            </button>
            {state.kind === "running" && (
              <span role="status" className="text-sm text-muted">
                {copy.running}
              </span>
            )}
          </div>
        </>
      )}
      {state.kind === "unreadable" && (
        <p role="status" className="mt-1 text-sm leading-relaxed text-muted">
          {copy.unreadable}
        </p>
      )}
      {state.kind === "done" && (
        <div role="status">
          <p className={note}>{copy.intro}</p>
          <p className={note}>{copy.scope_note}</p>
          {/* item 4: said before "nothing turned up", so no one reads that as "contrast was fine" */}
          {uncheckedLine && <p data-contrast-unchecked className="mt-2 text-sm leading-relaxed text-muted">{uncheckedLine}</p>}
          {rows.length === 0 ? (
            <p className="mt-2 text-sm leading-relaxed text-muted">{copy.none}</p>
          ) : (
            <ul className="mt-2 space-y-3">
              {rows.map((r) => (
                <li key={r.id}>
                  <p className="text-sm font-bold text-ink">{r.label}</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-muted">{r.why}</p>
                  <ul className="mt-1 space-y-0.5">
                    {r.items.map((it, i) => (
                      <li key={i} className="flex items-baseline gap-1.5 text-sm text-muted">
                        <span aria-hidden="true">·</span>
                        <span>{it.text}</span>
                        {it.swatches?.map((h, k) => (
                          <span key={k} aria-hidden="true" className="inline-block h-3 w-3 rounded-sm border border-line" style={{ backgroundColor: h }} />
                        ))}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
