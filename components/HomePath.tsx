"use client";

import { useState, type CSSProperties } from "react";
import { boardHref, explainHref } from "@/lib/boards";
import { rowAction, type BoardState, type HomeBoardVM, type HomeChrome } from "@/lib/home";
import { fillTemplate } from "@/lib/viewmodel";
import styles from "./HomeStudio.module.css";

const LETTERS = ["A", "B", "C", "D"] as const;
const GROUP_KEY = { A: "group_a", B: "group_b", C: "group_c", D: "group_d" } as const;
const tone = { satisfied: "bg-ok", uncertain: "bg-unc", missing: "bg-card border border-miss", none: "bg-unchecked" };
interface Props { boards: readonly HomeBoardVM[]; states: Readonly<Record<string, BoardState>>; lang: "en" | "zh"; copy: HomeChrome["en"]["copy"]; progressTemplate: string; explainLabel: string; hereId: string | null }

export function HomePath({ boards, states, lang, copy, progressTemplate, explainLabel, hereId }: Props) {
  const [open, setOpen] = useState<string | null>(null);
  return <div className={styles.matrix}>
    {LETTERS.map(letter => <section key={letter} className={styles.group} style={{ "--section-color": `var(--part-${letter.toLowerCase()})` } as CSSProperties}>
      <header className={styles.groupHeader}><span>{letter}</span><h2>{copy[GROUP_KEY[letter]]}</h2></header>
      <ol>
        {boards.filter(board => board.letter === letter).map(b => {
          const state = states[b.id], name = b.name[lang];
          const scanned = b.checked && state.scanned && !state.short;
          const count = scanned ? fillTemplate(progressTemplate, { satisfied: state.satisfied, total: state.total }) : copy.legend_none;
          const action = b.checked ? copy[`action_${rowAction(state)}` as const] : "";
          return <li key={b.id} className={styles.board} data-current={b.id === hereId}>
            <span className={styles.boardId}>{b.id}</span>
            <div className={styles.boardBody}>
              <h3 data-node-name={b.id}>{name}</h3>
              {b.checked && <><span className={styles.cells} aria-hidden="true">{state.cells.map((cell, i) => <span key={b.checkpoints[i]} title={b.checkpointNames[i]?.[lang]} className={tone[cell]} />)}</span><p className={styles.progress}>{count}</p></>}
              {!b.checked && <p id={`board-note-${b.id}`} className={styles.offNote} hidden={open !== b.id}>{copy.off_note}</p>}
            </div>
            <div className={styles.boardActions}>
              {b.checked ? <a data-node={b.id} className={styles.openBoard} href={boardHref(b.id, lang)} aria-label={`${action}: ${b.id} ${name}`}>{action}<svg aria-hidden="true" viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 10h11m-4-4 4 4-4 4" /></svg></a> : <button data-node={b.id} aria-label={`${b.id} ${name}`} type="button" className={styles.offButton} aria-expanded={open === b.id} aria-controls={`board-note-${b.id}`} onClick={() => setOpen(old => old === b.id ? null : b.id)}>{b.id}<svg aria-hidden="true" viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="5" y="9" width="10" height="8" rx="2" /><path d="M7 9V6a3 3 0 0 1 6 0v3" /></svg></button>}
              <a className={styles.explainLink} href={explainHref(b.id, lang)}>{explainLabel}</a>
            </div>
          </li>;
        })}
      </ol>
    </section>)}
  </div>;
}
