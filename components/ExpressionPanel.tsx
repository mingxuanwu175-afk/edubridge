"use client";

import { useEffect, useReducer, useRef, type RefObject } from "react";
import { ExpressionResponseSchema, type ExpressionResponse, type UiCopy } from "@/lib/types";
import { canPress, expressionReducer, expressionView, initialExpression, tooShortForExpression } from "@/lib/expression/state";
import { expressionDisplay } from "@/lib/expression/display";
import { EXPRESSION_CLIENT_TIMEOUT_MS } from "@/lib/request-timing";
import { quoted } from "@/lib/quotes";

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
  /** ui.checklist.quote_template: the marks around each excerpt */
  quoteTemplate?: string;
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
export function ExpressionPanel({ copy, criterionId, lang, draftValue, draftRef, scanning, confirmed, names, mock, quoteTemplate }: Props) {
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
      className="mt-2 btn btn-secondary"
    >
      {copy.button}
    </button>
  );
  const note = (text: string) => <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>;

  const result = state.kind === "done" && phase === "result" ? state : null;
  const r = result?.response;
  const view = r && r.state === "marked" ? expressionDisplay(result.snapshot, r.flags, copy, names) : null;

  return (
    <section className="mt-6 card px-5 py-4" aria-busy={phase === "running"}>
      <h3 className="text-base font-extrabold text-ink">{copy.heading}</h3>
      {phase === "idle" && (
        <>
          <p className="mt-1 text-sm leading-relaxed text-muted">{copy.hint}</p>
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
              <p className="mt-4 text-sm font-bold text-muted">{copy.snapshot_heading}</p>
              <div className="mt-1 max-h-80 overflow-y-auto rounded-lg bg-field px-4 py-3 text-sm leading-relaxed text-ink">
                {view.paragraphs.map((p, i) => (
                  <p key={i} className={`min-h-[1em] whitespace-pre-wrap ${p.wall ? "border-l-2 border-mark-line pl-2" : ""}`}>
                    {p.segments.map((s, j) =>
                      s.n === null ? (
                        <span key={j}>{s.text}</span>
                      ) : (
                        <span key={j} className="underline decoration-mark-line decoration-dotted decoration-2 underline-offset-4">
                          {s.text}
                          <sup className="ml-0.5 text-[10px] text-mark-ink">{NUMS[s.n - 1]}</sup>
                        </span>
                      )
                    )}
                    {p.wall && <sup className="ml-0.5 text-[10px] text-mark-ink">{NUMS[p.wall - 1]}</sup>}
                  </p>
                ))}
              </div>
              <ol className="mt-4 space-y-3">
                {view.items.map((it) => (
                  <li key={it.n} className="text-sm leading-relaxed">
                    <p className="font-bold text-ink">
                      <span className="mr-1.5 text-mark-ink">{NUMS[it.n - 1]}</span>
                      {it.label}
                    </p>
                    <p className="mt-0.5 text-muted">{quoted(it.excerpt, quoteTemplate, { always: true })}</p>
                    <p className="mt-0.5 text-muted">{it.why}</p>
                    <button type="button" onClick={() => select(it.start, it.end)} className="mt-0.5 text-sm text-link underline-offset-2 hover:underline">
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
