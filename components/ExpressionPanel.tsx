"use client";

import { useEffect, useReducer, useRef, type RefObject } from "react";
import { ExpressionResponseSchema, type ExpressionResponse, type UiCopy } from "@/lib/types";
import { canPress, expressionReducer, expressionView, initialExpression, tooShortForExpression } from "@/lib/expression/state";
import { expressionDisplay } from "@/lib/expression/display";
import { EXPRESSION_CLIENT_TIMEOUT_MS } from "@/lib/request-timing";

interface Props {
  copy: UiCopy["expression"];
  criterionId: string;
  lang: "en" | "zh";
  /** the box's text now */
  draftValue: string;
  draftRef: RefObject<HTMLTextAreaElement | null>;
  scanning: boolean;
  /** quotes the last scan confirmed from the draft; only for the host's own two checks */
  confirmed: Array<{ pointId: string; quote: string }>;
  /** this board's checkpoint names, by id; an id itself is never shown */
  names: Readonly<Record<string, string>>;
  mock: boolean;
}

const UNAVAILABLE: ExpressionResponse = { state: "unavailable", truncated: false, more: false, flags: [] };
const NUMS = ["①", "②", "③", "④", "⑤", "⑥"];

/**
 * F14 the expression layer (design §5): where the draft may be hard to read, and why, on
 * the summary page only, and only when pressed. Its state lives here, never in the
 * quick-check reducer or the saved session. It never changes a character in the box: "select
 * it in the box" only selects. Every word shown is fixed copy, a checkpoint name, or a slice
 * of the draft as it was when the button was pressed (lib/expression/display.ts).
 */
export function ExpressionPanel({ copy, criterionId, lang, draftValue, draftRef, scanning, confirmed, names, mock }: Props) {
  const [state, dispatch] = useReducer(expressionReducer, initialExpression);
  const seqRef = useRef(state.seq);
  useEffect(() => {
    seqRef.current = state.seq;
  }, [state.seq]);
  useEffect(() => {
    if (scanning) dispatch({ type: "SCAN_STARTED" });
  }, [scanning]);

  if (scanning) return null;

  const press = async () => {
    const snapshot = draftValue;
    const seq = seqRef.current + 1;
    dispatch({ type: "PRESS", snapshot });
    let response = UNAVAILABLE;
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), EXPRESSION_CLIENT_TIMEOUT_MS);
      const res = await fetch("/api/expression", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ criterionId, text: snapshot, lang, confirmed, ...(mock ? { mock: true } : {}) }),
        signal: controller.signal,
      });
      clearTimeout(timer);
      const parsed = res.ok ? ExpressionResponseSchema.safeParse(await res.json()) : null;
      if (parsed?.success) response = parsed.data;
    } catch {
      response = UNAVAILABLE;
    }
    dispatch({ type: "REPLY", seq, response });
  };

  const select = (start: number, end: number) => {
    const el = draftRef.current;
    if (!el) return;
    el.focus({ preventScroll: true });
    el.setSelectionRange(start, end);
    el.scrollIntoView({ block: "center", behavior: "smooth" });
  };

  const phase = expressionView(state, draftValue);
  const short = draftValue.trim().length > 0 && tooShortForExpression(draftValue);
  const button = (
    <button
      type="button"
      onClick={() => void press()}
      disabled={!canPress(state, draftValue, scanning)}
      className="mt-2 inline-flex items-center rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-800 transition hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
    >
      {copy.button}
    </button>
  );
  const note = (text: string) => <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">{text}</p>;

  const result = state.kind === "done" && phase === "result" ? state : null;
  const r = result?.response;
  const view = r && r.state === "marked" ? expressionDisplay(result.snapshot, r.flags, copy, names) : null;

  return (
    <section className="mt-6 rounded-xl border border-neutral-200 px-5 py-4 dark:border-neutral-800" aria-busy={phase === "running"}>
      <h3 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">{copy.heading}</h3>
      {phase === "idle" && (
        <>
          <p className="mt-1 text-sm leading-relaxed text-neutral-500">{copy.hint}</p>
          {button}
          {short && note(copy.too_short)}
        </>
      )}
      {phase === "running" && note(copy.running)}
      {phase === "stale" && (
        <>
          {note(copy.stale)}
          {button}
        </>
      )}
      {r && (
        <div aria-live="polite">
          {r.state === "too_short" && note(copy.too_short)}
          {r.state === "unavailable" && note(copy.unavailable)}
          {r.state === "rate_limited" && note(copy.rate_limited)}
          {r.state === "none" && note(copy.none)}
          {view && (
            <>
              {note(copy.intro)}
              {r.truncated && note(copy.truncated)}
              {r.more && note(copy.more)}
              <p className="mt-4 text-xs font-medium text-neutral-500">{copy.snapshot_heading}</p>
              <div className="mt-1 max-h-80 overflow-y-auto rounded-lg bg-neutral-50 px-4 py-3 text-sm leading-relaxed text-neutral-800 dark:bg-neutral-900 dark:text-neutral-200">
                {view.paragraphs.map((p, i) => (
                  <p key={i} className={`min-h-[1em] whitespace-pre-wrap ${p.wall ? "border-l-2 border-violet-500 pl-2 dark:border-violet-400" : ""}`}>
                    {p.segments.map((s, j) =>
                      s.n === null ? (
                        <span key={j}>{s.text}</span>
                      ) : (
                        <span key={j} className="underline decoration-violet-500 decoration-dotted decoration-2 underline-offset-4 dark:decoration-violet-400">
                          {s.text}
                          <sup className="ml-0.5 text-[10px] text-violet-700 dark:text-violet-300">{NUMS[s.n - 1]}</sup>
                        </span>
                      )
                    )}
                    {p.wall && <sup className="ml-0.5 text-[10px] text-violet-700 dark:text-violet-300">{NUMS[p.wall - 1]}</sup>}
                  </p>
                ))}
              </div>
              <ol className="mt-4 space-y-3">
                {view.items.map((it) => (
                  <li key={it.n} className="text-sm leading-relaxed">
                    <p className="font-medium text-neutral-900 dark:text-neutral-100">
                      <span className="mr-1.5 text-violet-700 dark:text-violet-300">{NUMS[it.n - 1]}</span>
                      {it.label}
                    </p>
                    <p className="mt-0.5 text-neutral-600 dark:text-neutral-400">“{it.excerpt}”</p>
                    <p className="mt-0.5 text-neutral-600 dark:text-neutral-400">{it.why}</p>
                    <button type="button" onClick={() => select(it.start, it.end)} className="mt-0.5 text-sm text-blue-700 underline-offset-2 hover:underline dark:text-blue-400">
                      {copy.select_in_box}
                    </button>
                  </li>
                ))}
              </ol>
            </>
          )}
          {r.state !== "marked" && button}
        </div>
      )}
    </section>
  );
}
