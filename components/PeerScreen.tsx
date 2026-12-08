"use client";

import { useEffect, useState } from "react";
import { MetadataSync } from "./MetadataSync";
import { homeHref } from "@/lib/boards";
import { decodeReply, decodeRequest, fragmentKind, verifiedQuotes, type CheckedPick } from "@/lib/peer-link";
import type { PeerChrome } from "@/lib/peer-view";
import type { PeerReply, PeerRequest } from "@/lib/types";
import { IntegrityNotice } from "./IntegrityNotice";
import { PeerReplyPanel } from "./PeerReplyPanel";
import { PeerReviewForm } from "./PeerReviewForm";
import { usePageLanguage } from "./usePageLanguage";
import styles from "./ReadingStudio.module.css";

type Lang = "en" | "zh";
type Mode = { kind: "loading" } | { kind: "broken" } | { kind: "request"; request: PeerRequest } | { kind: "reply"; reply: PeerReply; picks: CheckedPick[] };

interface Props {
  chrome: Record<Lang, PeerChrome>;
  initialLang: Lang;
  homeLabel: Record<Lang, string>;
  descriptions: Record<Lang, string>;
}

/**
 * The private fragment is decoded in this browser only. Language switches use the real
 * local owner while the same review form, selection and generated reply remain mounted.
 */
export function PeerScreen({ chrome, initialLang, homeLabel, descriptions }: Props) {
  const [lang, setLang] = useState<Lang>(initialLang);
  const [mode, setMode] = useState<Mode>({ kind: "loading" });
  usePageLanguage(setLang);
  const current = chrome[lang];
  const c = current.peer;
  // Both language VMs have the same allowed ids and limits. Keep decoding independent
  // of display language so a language change cannot reset an unfinished review.
  const links = chrome.en.catalog.links;
  useEffect(() => {
    const read = async () => {
      const hash = window.location.hash;
      const kind = fragmentKind(hash);
      if (kind === "request") {
        const request = await decodeRequest(hash, links);
        setMode(request ? { kind: "request", request } : { kind: "broken" });
      } else if (kind === "reply") {
        const reply = await decodeReply(hash, links);
        setMode(reply ? { kind: "reply", reply, picks: verifiedQuotes(reply, null) } : { kind: "broken" });
      } else setMode({ kind: "broken" });
    };
    void read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [links]);

  const board = mode.kind === "request" ? current.catalog.boards.find((b) => b.id === mode.request.board) : mode.kind === "reply" ? current.catalog.boards.find((b) => b.id === mode.reply.board) : undefined;
  return (
    <div lang={lang} className={`${styles.page} ${styles.peerPage}`}>
      <MetadataSync lang={lang} title={`EduBridge — ${c.share_heading}`} description={descriptions[lang]} />
      <div className={styles.peerIntegrity}>
        <IntegrityNotice title={current.integrity.title} body={current.integrity.body} positioning={current.integrity.positioning} />
      </div>
      <main className={styles.peerMain} aria-busy={mode.kind === "loading"}>
        {mode.kind === "broken" && (
          <section className={styles.brokenPanel}>
            <p role="alert">{c.link_broken}</p>
            <a href={homeHref(lang)} className="btn btn-secondary">{homeLabel[lang]}</a>
          </section>
        )}
        {mode.kind === "request" && board && <PeerReviewForm copy={c} lang={lang} board={board} request={mode.request} />}
        {mode.kind === "reply" && board && <PeerReplyPanel copy={c} boardName={board.name} checkpoints={board.checkpoints} picks={mode.picks} withQuotes={false} />}
      </main>
      {mode.kind !== "broken" && (
        <footer className={styles.pageFooter}>
          <a href={homeHref(lang)} className={styles.textLink}>{homeLabel[lang]}</a>
        </footer>
      )}
    </div>
  );
}
