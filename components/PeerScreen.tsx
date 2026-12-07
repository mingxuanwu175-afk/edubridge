"use client";

import { useEffect, useState } from "react";
import { decodeReply, decodeRequest, fragmentKind, verifiedQuotes, type CheckedPick } from "@/lib/peer-link";
import type { PeerChrome } from "@/lib/peer-view";
import type { PeerReply, PeerRequest } from "@/lib/types";
import { IntegrityNotice } from "./IntegrityNotice";
import { PeerReplyPanel } from "./PeerReplyPanel";
import { PeerReviewForm } from "./PeerReviewForm";
import styles from "./Workspace.module.css";
import { LanguageLink } from "./LanguageLink";

type Mode = { kind: "loading" } | { kind: "broken" } | { kind: "request"; request: PeerRequest } | { kind: "reply"; reply: PeerReply; picks: CheckedPick[] };

/**
 * F18 /peer (design §4.1): reads the link's `#` part in this browser (it never reaches the
 * server) and shows either the classmate's review or, for a reply opened directly, the picks
 * without quotes (a new tab cannot read the draft, so it cannot check them). The integrity
 * notice is always shown in full (red line 4). No request of any kind is made.
 */
export function PeerScreen({ chrome }: { chrome: PeerChrome }) {
  const [mode, setMode] = useState<Mode>({ kind: "loading" });
  const c = chrome.peer;
  useEffect(() => {
    const read = async () => {
      const hash = window.location.hash;
      const kind = fragmentKind(hash);
      if (kind === "request") {
        const request = await decodeRequest(hash, chrome.catalog.links);
        setMode(request ? { kind: "request", request } : { kind: "broken" });
      } else if (kind === "reply") {
        const reply = await decodeReply(hash, chrome.catalog.links);
        setMode(reply ? { kind: "reply", reply, picks: verifiedQuotes(reply, null) } : { kind: "broken" });
      } else setMode({ kind: "broken" });
    };
    void read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [chrome.catalog.links]);

  const board = mode.kind === "request" ? chrome.catalog.boards.find((b) => b.id === mode.request.board) : mode.kind === "reply" ? chrome.catalog.boards.find((b) => b.id === mode.reply.board) : undefined;
  return (
    <div lang={chrome.lang} className={styles.workspace}>
      <div className="flex items-center justify-between">
        <span className="text-2xl font-bold text-part-a">EduBridge</span>
        <LanguageLink className="btn btn-secondary" href={chrome.lang === "zh" ? "/peer" : "/peer?lang=zh"}>{chrome.lang === "zh" ? "English" : "中文"}</LanguageLink>
      </div>
      <div className="mt-5">
        <IntegrityNotice title={chrome.integrity.title} body={chrome.integrity.body} positioning={chrome.integrity.positioning} />
      </div>
      <main className="mt-6">
        {mode.kind === "broken" && (
          <p role="alert" className="rounded-xl bg-danger-tint px-4 py-3 text-base text-danger-ink">
            {c.link_broken}
          </p>
        )}
        {mode.kind === "request" && board && <PeerReviewForm copy={c} lang={chrome.lang} board={board} request={mode.request} />}
        {mode.kind === "reply" && board && <PeerReplyPanel copy={c} boardName={board.name} checkpoints={board.checkpoints} picks={mode.picks} withQuotes={false} />}
      </main>
    </div>
  );
}
