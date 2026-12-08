import type { CheckedPick } from "@/lib/peer-link";
import type { UiCopy } from "@/lib/types";
import { fillTemplate } from "@/lib/viewmodel";
import styles from "./ReadingStudio.module.css";

interface Props {
  copy: UiCopy["peer"];
  boardName: string;
  checkpoints: ReadonlyArray<{ id: string; name: string }>;
  picks: readonly CheckedPick[];
  /** On /peer there is no draft to verify quotes against. */
  withQuotes: boolean;
}

/** A classmate's observations stay distinct from the tool's checklist and verdicts. */
export function PeerReplyPanel({ copy, boardName, checkpoints, picks, withQuotes }: Props) {
  const byCp = new Map(picks.map((p) => [p.cp, p]));
  return (
    <section className={styles.replyPanel}>
      <header className={styles.replyHeader}>
        <h2>{fillTemplate(copy.reply_heading_template, { board: boardName })}</h2>
        <p>{copy.reply_not_tool}</p>
      </header>
      <ul className={styles.replyList}>
        {checkpoints.map((cp) => {
          const p = byCp.get(cp.id);
          return (
            <li key={cp.id}>
              <h3>{cp.name}</h3>
              <p className={styles.replyPick}>{!p ? copy.reply_unpicked : p.pick === "found" ? copy.reply_found : copy.reply_not_found}</p>
              {withQuotes && p?.quote && (
                <blockquote className={styles.replyQuote}>
                  <span>{copy.reply_quote_label}</span>
                  <p dir="auto">{p.quote}</p>
                </blockquote>
              )}
              {withQuotes && p?.quoteMissing && <p className={styles.peerDisclaimer}>{copy.reply_quote_missing}</p>}
            </li>
          );
        })}
      </ul>
      {!withQuotes && <p className={styles.replyInstruction}>{copy.reply_open_in_board}</p>}
    </section>
  );
}
