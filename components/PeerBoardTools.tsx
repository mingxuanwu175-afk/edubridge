"use client";

import { useRef, useState } from "react";
import { decodeReply, makePeerRequest, fragmentKind, verifiedQuotes, type CheckedPick, type PeerBoards } from "@/lib/peer-link";
import type { UiCopy } from "@/lib/types";
import { fillTemplate } from "@/lib/viewmodel";
import { PeerCopyLink } from "./PeerCopyLink";
import { PeerReplyPanel } from "./PeerReplyPanel";

interface Props {
  copy: UiCopy["peer"];
  errorTitle: string;
  lang: "en" | "zh";
  boardId: string;
  boardName: string;
  /** every board's name, to say where a reply for another board belongs */
  boardNames: Readonly<Record<string, string>>;
  checkpoints: ReadonlyArray<{ id: string; name: string }>;
  links: PeerBoards;
  /** the draft box's text now */
  draft: string;
}

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/**
 * F18 the author's two tools on a board page (design §4.1): make a link for a classmate, and
 * read a classmate's reply. Neither touches the quick-check state: no mark, count, progress bar
 * or "can I submit" changes, nothing is stored, no request is made. The panel's state lives
 * here and goes when it is closed; the link stays in the chat to paste again.
 */
export function PeerBoardTools({ copy, errorTitle, lang, boardId, boardName, boardNames, checkpoints, links, draft }: Props) {
  const [open, setOpen] = useState<"share" | "reply" | null>(null);
  const [withDraft, setWithDraft] = useState(false);
  const [made, setMade] = useState<{ url: string; tooLong: boolean } | null>(null);
  const [pasted, setPasted] = useState("");
  const [reply, setReply] = useState<{ kind: "ok"; picks: CheckedPick[] } | { kind: "other"; board: string } | { kind: "broken" } | null>(null);

  const active = useRef(false);
  const [making, setMaking] = useState(false);
  const [failed, setFailed] = useState(false);
  const make = async () => {
    if (active.current) return;
    active.current = true;
    setMaking(true);
    setMade(null);
    setFailed(false);
    try {
      setMade(await makePeerRequest(window.location.origin, lang, links, boardId, today(), withDraft ? draft : null));
    } catch {
      setFailed(true);
    } finally {
      active.current = false;
      setMaking(false);
    }
  };
  const read = async (text: string) => {
    setPasted(text);
    const hash = text.includes("#") ? text.slice(text.indexOf("#")) : "";
    if (!text.trim()) return setReply(null);
    if (fragmentKind(hash) !== "reply") return setReply({ kind: "broken" });
    const r = await decodeReply(hash, links);
    if (!r) return setReply({ kind: "broken" });
    if (r.board !== boardId) return setReply({ kind: "other", board: r.board });
    setReply({ kind: "ok", picks: verifiedQuotes(r, draft) });
  };

  return (
    <div className="mt-3 flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-secondary" aria-expanded={open === "share"} onClick={() => setOpen(open === "share" ? null : "share")}>
          {copy.share_button}
        </button>
        <button type="button" className="btn btn-secondary" aria-expanded={open === "reply"} onClick={() => setOpen(open === "reply" ? null : "reply")}>
          {copy.paste_reply_button}
        </button>
      </div>

      {open === "share" && (
        <section className="card p-4">
          <h3 className="text-lg font-semibold text-ink">{copy.share_heading}</h3>
          <p className="mt-1 text-sm leading-relaxed text-muted">{copy.share_intro}</p>
          <label className="mt-3 flex items-start gap-2 text-base text-ink">
            <input
              type="checkbox"
              className="mt-1 size-4"
              disabled={making}
              checked={withDraft}
              onChange={(e) => {
                setWithDraft(e.target.checked);
                setMade(null);
                setFailed(false);
              }}
            />
            <span>{copy.include_draft}</span>
          </label>
          {withDraft ? (
            <>
              <p className="mt-1 text-sm leading-relaxed text-muted">{copy.draft_moment}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted">{copy.include_draft_note}</p>
              <p className="mt-1 text-sm leading-relaxed text-info-ink">{copy.integrity_author}</p>
            </>
          ) : (
            <p className="mt-1 text-sm leading-relaxed text-muted">{copy.no_draft_note}</p>
          )}
          <p className="mt-1 text-sm leading-relaxed text-muted">{copy.storage_note}</p>
          {failed && <p role="alert">{errorTitle}</p>}
          {!made ? (
            <button type="button" className="btn btn-primary mt-3" disabled={making} onClick={() => void make()}>
              {copy.copy_link}
            </button>
          ) : (
            <>
              {made.tooLong && <p className="mt-3 text-sm font-bold text-info-ink">{copy.too_long}</p>}
              <PeerCopyLink url={made.url} label={copy.copy_link} copied={copy.copied} failed={copy.copy_failed} />
            </>
          )}
        </section>
      )}

      {open === "reply" && (
        <section className="flex flex-col gap-3">
          <label className="block text-sm font-bold text-ink">
            {copy.paste_reply_label}
            <textarea rows={2} value={pasted} onChange={(e) => void read(e.target.value)} className="field mt-1.5 w-full px-3 py-2 text-base" />
          </label>
          {reply?.kind === "broken" && <p className="rounded-xl bg-danger-tint px-3 py-2 text-sm text-danger-ink">{copy.link_broken}</p>}
          {reply?.kind === "other" && (
            <p className="rounded-xl bg-info-tint px-3 py-2 text-sm text-info-ink">{fillTemplate(copy.reply_other_board_template, { board: boardNames[reply.board] ?? reply.board })}</p>
          )}
          {reply?.kind === "ok" && <PeerReplyPanel copy={copy} boardName={boardName} checkpoints={checkpoints} picks={reply.picks} withQuotes />}
        </section>
      )}
    </div>
  );
}
