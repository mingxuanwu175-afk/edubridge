"use client";

import { useEffect, useRef, useState } from "react";
import { encodeReply, quoteFromSelection, shareUrl } from "@/lib/peer-link";
import type { PeerBoardVM } from "@/lib/peer-view";
import type { PeerRequest, UiCopy } from "@/lib/types";
import { fillTemplate } from "@/lib/viewmodel";
import { PeerCopyLink } from "./PeerCopyLink";
import styles from "./ReadingStudio.module.css";

interface Props {
  copy: UiCopy["peer"];
  lang: "en" | "zh";
  board: PeerBoardVM;
  request: PeerRequest;
}

type Pick = { pick: "found" | "not_found"; quote: string | null } | undefined;
type Note = "quote_too_long" | "quote_prompt" | "quote_needed" | null;

/**
 * The original fragment-only reply flow. The same draft node owns text selection and
 * the same form owns all picks across a change of display language.
 */
export function PeerReviewForm({ copy, lang, board, request }: Props) {
  const draft = request.draft;
  const [picks, setPicks] = useState<Record<string, Pick>>({});
  const [notes, setNotes] = useState<Record<string, Note>>({});
  const [reply, setReply] = useState<string | null>(null);
  const draftEl = useRef<HTMLDivElement>(null);
  // Tapping a control on a phone can clear the live selection; keep the draft's last one.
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
    if (q === "too_long") return setNotes((n) => ({ ...n, [cp]: "quote_too_long" }));
    if (!q) return setNotes((n) => ({ ...n, [cp]: "quote_prompt" }));
    setNotes((n) => ({ ...n, [cp]: null }));
    set(cp, { pick: "found", quote: q });
  };
  const make = async () => {
    const missing = draft ? board.checkpoints.filter((c) => picks[c.id]?.pick === "found" && !picks[c.id]?.quote) : [];
    if (missing.length) {
      setNotes((n) => ({ ...n, ...Object.fromEntries(missing.map((c) => [c.id, "quote_needed" as const])) }));
      return;
    }
    const out = board.checkpoints.flatMap((c) => {
      const p = picks[c.id];
      return p ? [{ cp: c.id, pick: p.pick, quote: p.pick === "found" ? p.quote : null }] : [];
    });
    setReply(shareUrl(window.location.origin, lang, await encodeReply({ v: 1, board: board.id, picks: out })));
  };

  return (
    <div className={styles.peerReview}>
      <header className={styles.peerHeader}>
        <span className={styles.boardBadge}>{board.id}</span>
        <h1>{fillTemplate(copy.review_heading_template, { board: board.name })}</h1>
        <p className={styles.resourceMeta}>{fillTemplate(copy.review_day_template, { day: request.day })}</p>
        <p className={styles.pageIntro}>{draft ? copy.review_intro : copy.review_intro_no_draft}</p>
        <p className={styles.peerDisclaimer}>{copy.not_teacher}</p>
      </header>

      <div className={draft ? styles.peerGrid : styles.peerWithoutDraft}>
        {draft && (
          <section className={styles.peerDraft}>
            <div className={styles.draftHeading}>
              <h2>{copy.draft_heading}</h2>
              <p>{copy.draft_note}</p>
            </div>
            {/* Plain classmate text: never parsed, linked, rewritten or filtered. */}
            <div ref={draftEl} dir="auto" tabIndex={0} aria-label={copy.draft_heading} className={styles.peerDraftText}>
              {draft}
            </div>
          </section>
        )}

        <div className={styles.reviewColumn}>
          <ol className={styles.reviewList}>
            {board.checkpoints.map((c) => {
              const p = picks[c.id];
              const note = notes[c.id];
              return (
                <li key={c.id} className={styles.reviewCard}>
                  <fieldset>
                    <legend>{c.name}</legend>
                    <p className={styles.checkpointExplanation}>{c.explain}</p>
                    <div className={styles.pickOptions}>
                      {(["found", "not_found"] as const).map((k) => (
                        <label key={k} className={`${styles.pickOption} ${p?.pick === k ? styles.pickSelected : ""}`}>
                          <input
                            type="radio"
                            name={`pick-${c.id}`}
                            checked={p?.pick === k}
                            onChange={() => set(c.id, { pick: k, quote: k === "found" ? (p?.quote ?? null) : null })}
                          />
                          {k === "found" ? copy.pick_found : copy.pick_not_found}
                        </label>
                      ))}
                    </div>
                    {draft && p?.pick === "found" && (
                      <div className={styles.quoteSelection}>
                        {p.quote ? (
                          <blockquote dir="auto">{p.quote}</blockquote>
                        ) : (
                          <p>{copy.quote_prompt}</p>
                        )}
                        <button type="button" className="btn btn-secondary" onClick={() => takeQuote(c.id)}>
                          {copy.use_quote}
                        </button>
                      </div>
                    )}
                    {note && <p role="status" className={styles.reviewNotice}>{copy[note]}</p>}
                  </fieldset>
                </li>
              );
            })}
          </ol>

          <div className={styles.replyAction}>
            <button type="button" className="btn btn-primary" onClick={() => void make()}>
              {copy.make_reply}
            </button>
            {reply && (
              <div className={styles.madeReply}>
                <p>{copy.reply_note}</p>
                <PeerCopyLink url={reply} label={copy.copy_link} copied={copy.copied} failed={copy.copy_failed} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
