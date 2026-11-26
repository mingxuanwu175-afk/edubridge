"use client";

import { useEffect, useRef, useState } from "react";
import { encodeReply, quoteFromSelection, shareUrl } from "@/lib/peer-link";
import type { PeerBoardVM } from "@/lib/peer-view";
import type { PeerRequest, UiCopy } from "@/lib/types";
import { fillTemplate } from "@/lib/viewmodel";
import { PeerCopyLink } from "./PeerCopyLink";

interface Props {
  copy: UiCopy["peer"];
  lang: "en" | "zh";
  board: PeerBoardVM;
  request: PeerRequest;
}

type Pick = { pick: "found" | "not_found"; quote: string | null } | undefined;

/**
 * F18 the classmate's side (design §4.1). For each checkpoint only "I found it" or "I couldn't
 * find it"; "I found it" on a link with a draft takes words selected in that draft, cut from
 * the draft itself. There is no box to type in. The checkpoints come without this tool's
 * checks (design §2.3). Nothing is sent anywhere: the reply is a link the classmate copies.
 */
export function PeerReviewForm({ copy, lang, board, request }: Props) {
  const draft = request.draft;
  const [picks, setPicks] = useState<Record<string, Pick>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [reply, setReply] = useState<string | null>(null);
  const draftEl = useRef<HTMLDivElement>(null);
  // the last selection made inside the draft: tapping a button on a phone can clear the live one
  const lastSelection = useRef("");
  useEffect(() => {
    const onSel = () => {
      const sel = document.getSelection();
      if (sel && sel.rangeCount && draftEl.current?.contains(sel.anchorNode) && draftEl.current.contains(sel.focusNode)) lastSelection.current = sel.toString();
    };
    document.addEventListener("selectionchange", onSel);
    return () => document.removeEventListener("selectionchange", onSel);
  }, []);

  const set = (cp: string, p: Pick) => {
    setPicks((s) => ({ ...s, [cp]: p }));
    setReply(null);
  };
  const takeQuote = (cp: string) => {
    const q = draft ? quoteFromSelection(draft, lastSelection.current) : null;
    if (q === "too_long") return setNotes((n) => ({ ...n, [cp]: copy.quote_too_long }));
    if (!q) return setNotes((n) => ({ ...n, [cp]: copy.quote_prompt }));
    setNotes((n) => ({ ...n, [cp]: "" }));
    set(cp, { pick: "found", quote: q });
  };
  const make = async () => {
    const missing = draft ? board.checkpoints.filter((c) => picks[c.id]?.pick === "found" && !picks[c.id]?.quote) : [];
    if (missing.length) {
      setNotes((n) => ({ ...n, ...Object.fromEntries(missing.map((c) => [c.id, copy.quote_needed])) }));
      return;
    }
    const out = board.checkpoints.flatMap((c) => {
      const p = picks[c.id];
      return p ? [{ cp: c.id, pick: p.pick, quote: p.pick === "found" ? p.quote : null }] : [];
    });
    setReply(shareUrl(window.location.origin, lang, await encodeReply({ v: 1, board: board.id, picks: out })));
  };

  return (
    <div className="flex flex-col gap-5">
      <header>
        <h1 className="text-[26px] font-black leading-tight text-ink">{fillTemplate(copy.review_heading_template, { board: board.name })}</h1>
        <p className="mt-1 text-sm text-muted">{fillTemplate(copy.review_day_template, { day: request.day })}</p>
        <p className="mt-2 text-base leading-relaxed text-ink">{draft ? copy.review_intro : copy.review_intro_no_draft}</p>
        <p className="mt-1 text-sm leading-relaxed text-muted">{copy.not_teacher}</p>
      </header>

      {draft && (
        <section className="card p-4">
          <h2 className="text-lg font-black text-ink">{copy.draft_heading}</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted">{copy.draft_note}</p>
          {/* the classmate's own words, as plain text: never parsed, linked or filtered (red line 5) */}
          <div ref={draftEl} className="field mt-3 max-h-96 overflow-y-auto whitespace-pre-wrap px-4 py-3 text-base leading-relaxed">
            {draft}
          </div>
        </section>
      )}

      <ol className="flex flex-col gap-3">
        {board.checkpoints.map((c) => {
          const p = picks[c.id];
          return (
            <li key={c.id} className="card p-4">
              <fieldset>
                <legend className="font-black text-ink">{c.name}</legend>
                <p className="mt-1 text-sm leading-relaxed text-muted">{c.explain}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {(["found", "not_found"] as const).map((k) => (
                    <label key={k} className={`btn btn-secondary cursor-pointer ${p?.pick === k ? "border-ink text-ink" : ""}`}>
                      <input
                        type="radio"
                        name={`pick-${c.id}`}
                        className="size-4"
                        checked={p?.pick === k}
                        onChange={() => set(c.id, { pick: k, quote: k === "found" ? (p?.quote ?? null) : null })}
                      />
                      {k === "found" ? copy.pick_found : copy.pick_not_found}
                    </label>
                  ))}
                </div>
                {draft && p?.pick === "found" && (
                  <div className="mt-3">
                    {p.quote ? (
                      <blockquote className="whitespace-pre-wrap border-l-4 border-ink pl-3 text-sm text-ink">{p.quote}</blockquote>
                    ) : (
                      <p className="text-sm text-muted">{copy.quote_prompt}</p>
                    )}
                    <button type="button" className="btn btn-secondary mt-2" onClick={() => takeQuote(c.id)}>
                      {copy.use_quote}
                    </button>
                  </div>
                )}
                {notes[c.id] && (
                  <p role="status" className="mt-2 text-sm font-bold text-info-ink">
                    {notes[c.id]}
                  </p>
                )}
              </fieldset>
            </li>
          );
        })}
      </ol>

      <div>
        <button type="button" className="btn btn-primary" onClick={() => void make()}>
          {copy.make_reply}
        </button>
        {reply && (
          <>
            <p className="mt-3 text-sm leading-relaxed text-ink">{copy.reply_note}</p>
            <PeerCopyLink url={reply} label={copy.copy_link} copied={copy.copied} failed={copy.copy_failed} />
          </>
        )}
      </div>
    </div>
  );
}
