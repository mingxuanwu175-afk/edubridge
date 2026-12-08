"use client";

import { useState, type CSSProperties } from "react";
import { boardHref, explainHref } from "@/lib/boards";
import { rowAction, type BoardState, type HomeBoardVM, type HomeChrome } from "@/lib/home";
import { fillTemplate } from "@/lib/viewmodel";
import styles from "./HomeStudio.module.css";

const LETTERS = ["A", "B", "C", "D"] as const;
const GROUP_KEY = { A: "group_a", B: "group_b", C: "group_c", D: "group_d" } as const;
const tone = { satisfied: "bg-ok", uncertain: "bg-unc", missing: "bg-card border border-miss", none: "bg-unchecked" };

/** Presentation only: keep the canonical title intact for accessible names and routing. */
function formatBoardTitle(raw: string, lang: "en" | "zh"): { primary: string; sub: string | null } {
  if (lang !== "zh") return { primary: raw, sub: null };
  const match = raw.match(/^([A-Za-z][A-Za-z\s/-]+?)\s*[（(]([^）)]+)[）)]$/);
  return match ? { primary: match[2].trim(), sub: match[1].trim() } : { primary: raw, sub: null };
}

interface Props { boards: readonly HomeBoardVM[]; states: Readonly<Record<string, BoardState>>; lang: "en" | "zh"; copy: HomeChrome["en"]["copy"]; progressTemplate: string; explainLabel: string; infoLabel: string; hereId: string | null }

export function HomePath({ boards, states, lang, copy, progressTemplate, explainLabel, infoLabel, hereId }: Props) {
  const [open, setOpen] = useState<string | null>(null);
  return <div className={styles.matrix}>
    {LETTERS.map(letter => <section key={letter} className={styles.group} style={{ "--section-color": `var(--part-${letter.toLowerCase()})` } as CSSProperties}>
      <header className={styles.groupHeader}><span className={styles.groupBadge}>{letter}</span><h2>{copy[GROUP_KEY[letter]]}</h2></header>
      <ol className={styles.boardList}>
        {boards.filter(board => board.letter === letter).map(b => {
          const state = states[b.id], name = b.name[lang];
          const { primary, sub } = formatBoardTitle(name, lang);
          const scanned = b.checked && state.scanned && !state.short;
          const count = scanned ? fillTemplate(progressTemplate, { satisfied: state.satisfied, total: state.total }) : null;
          const action = b.checked ? copy[`action_${rowAction(state)}` as const] : "";
          const isOpen = open === b.id;
          const stateId = `board-state-${b.id}`;
          return <li key={b.id} className={styles.board} data-current={b.id === hereId}>
            <div className={styles.boardMain}>
              <span className={styles.boardId}>{b.id}</span>
              <div className={styles.boardBody}>
                <h3 data-node-name={b.id} className={styles.boardTitle} aria-label={name}>
                  {primary}{sub && <span lang="en" className={styles.boardSub}>{sub}</span>}
                </h3>
              </div>
              {b.checked && <div className={styles.boardProgress}>
                <span className={styles.cells} aria-hidden="true">{state.cells.map((cell, i) => <span key={b.checkpoints[i]} title={b.checkpointNames[i]?.[lang]} className={tone[cell]} />)}</span>
                {scanned && <span className={styles.progress} aria-hidden="true">{state.satisfied} / {state.total}</span>}
                <p id={stateId} className="sr-only">{count ?? copy.legend_none}</p>
              </div>}
              <div className={styles.boardActions}>
                <a className={styles.explainLink} href={explainHref(b.id, lang)}>{explainLabel}</a>
                {b.checked ? <a data-node={b.id} className={styles.openBoard} href={boardHref(b.id, lang)} aria-label={`${action}: ${b.id} ${name}`} aria-describedby={stateId}>{action}</a> : <button data-node={b.id} aria-label={`${infoLabel}: ${b.id} ${name}`} type="button" className={styles.offButton} aria-expanded={isOpen} aria-controls={`board-note-${b.id}`} onClick={() => setOpen(old => old === b.id ? null : b.id)}><svg aria-hidden="true" viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="5" y="9" width="10" height="8" rx="2" /><path d="M7 9V6a3 3 0 0 1 6 0v3" /></svg>{infoLabel}</button>}
              </div>
            </div>
            {!b.checked && <p id={`board-note-${b.id}`} className={styles.offNote} hidden={!isOpen}>{copy.off_note}</p>}
          </li>;
        })}
      </ol>
    </section>)}
  </div>;
}
