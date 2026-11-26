"use client";

import { useEffect, useReducer, useRef } from "react";
import { LayoutFindingSchema, type LayoutFinding } from "@/lib/types";
import { readDeckLayout } from "@/lib/pptx-layout/read";
import { runLayoutChecks } from "@/lib/pptx-layout/checks";
import { layoutDisplay, type LayoutCopy } from "@/lib/pptx-layout/display";
import { canPressLayout, initialLayout, layoutReducer } from "@/lib/pptx-layout/state";

interface Props {
  copy: LayoutCopy;
  /** the chosen .pptx, kept in memory by the picker; read again only when the button is pressed */
  file: File | null;
}

/**
 * F15 the layout check (design §5): measures the chosen deck's layout in this browser, only
 * when pressed. No request of any kind is made, nothing is stored, and the result lives only
 * in this component's state, so it cannot reach a scan, an answer or a saved session. Every
 * word shown is fixed copy with a number, slide list, font name or colour hex put in.
 */
export function PptxLayoutPanel({ copy, file }: Props) {
  const [state, dispatch] = useReducer(layoutReducer, initialLayout);
  const seqRef = useRef(state.seq);
  const firstFile = useRef(file);
  useEffect(() => {
    seqRef.current = state.seq;
  }, [state.seq]);
  useEffect(() => {
    if (file === firstFile.current) return;
    firstFile.current = file;
    dispatch({ type: "FILE_CHANGED" });
  }, [file]);

  // the separator for slide lists follows the language of the words shown
  const lang = /[一-鿿]/.test(copy.heading) ? "zh" : "en";

  const press = async () => {
    if (!file || !canPressLayout(state)) return;
    const seq = seqRef.current + 1;
    dispatch({ type: "PRESS" });
    let findings: LayoutFinding[] | null = null;
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const { unzip } = await import("fflate");
      const read = await readDeckLayout(bytes, (data, opts) =>
        new Promise((resolve, reject) => unzip(data, opts, (err, files) => (err ? reject(err) : resolve(files))))
      );
      // a finding that does not fit the schema is left out: saying less, never something unchecked
      if (read.ok) findings = runLayoutChecks(read.deck).filter((f) => LayoutFindingSchema.safeParse(f).success);
    } catch {
      findings = null;
    }
    dispatch({ type: "RESULT", seq, findings });
  };

  const secondary =
    "rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-sm text-neutral-700 hover:bg-neutral-50 disabled:opacity-40 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200";
  const note = "mt-1 text-xs leading-relaxed text-neutral-500";
  const showButton = state.kind === "idle" || state.kind === "running" || state.kind === "stale";
  const rows = state.kind === "done" ? layoutDisplay(state.findings, copy, lang) : [];

  return (
    <section className="mt-3 rounded-lg border border-neutral-200 px-4 py-3 dark:border-neutral-800" aria-busy={state.kind === "running"}>
      <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">{copy.heading}</p>
      {state.kind === "stale" && <p className={note}>{copy.stale}</p>}
      {showButton && (
        <>
          <p className={note}>{copy.hint}</p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <button type="button" className={secondary} disabled={!file || state.kind === "running"} onClick={() => void press()}>
              {copy.button}
            </button>
            {state.kind === "running" && (
              <span role="status" className="text-sm text-neutral-500">
                {copy.running}
              </span>
            )}
          </div>
        </>
      )}
      {state.kind === "unreadable" && (
        <p role="status" className="mt-1 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
          {copy.unreadable}
        </p>
      )}
      {state.kind === "done" && (
        <div role="status">
          <p className={note}>{copy.intro}</p>
          <p className={note}>{copy.scope_note}</p>
          {rows.length === 0 ? (
            <p className="mt-2 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">{copy.none}</p>
          ) : (
            <ul className="mt-2 space-y-3">
              {rows.map((r) => (
                <li key={r.id}>
                  <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200">{r.label}</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">{r.why}</p>
                  <ul className="mt-1 space-y-0.5">
                    {r.items.map((it, i) => (
                      <li key={i} className="flex items-center gap-1.5 text-sm text-neutral-700 dark:text-neutral-300">
                        <span aria-hidden="true">·</span>
                        <span>{it.text}</span>
                        {it.swatches?.map((h, k) => (
                          <span key={k} aria-hidden="true" className="inline-block h-3 w-3 rounded-sm border border-neutral-300 dark:border-neutral-600" style={{ backgroundColor: h }} />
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
