"use client";

import { useId, useRef, useState } from "react";
import { boardHref, explainHref, homeHref, portfolioHref } from "@/lib/boards";
import type { UiCopy } from "@/lib/types";
import { useAnchoredPanel } from "./useAnchoredPanel";
import styles from "./Popover.module.css";
import { stripBoardPrefix } from "@/lib/home";
import { useUIPresence } from "./UIInteraction";
interface Props { copy: UiCopy["board"]; compact?: boolean; boards: { id: string; label: string }[]; current: string; lang: "en" | "zh"; partsNote?: string | null; portfolioLabel?: string; homeLabel?: string; explainLabel?: string; groupLabel?: string }
export function BoardPicker({ copy, boards, current, lang, partsNote = null, portfolioLabel, homeLabel, explainLabel, groupLabel = "{letter}" }: Props) {
  const [open, setOpen] = useState(false), id = useId();
  const present = useUIPresence(open);
  const root = useRef<HTMLDivElement>(null), toggle = useRef<HTMLButtonElement>(null);
  const position = useAnchoredPanel(open, root, toggle, restore => { setOpen(false); if (restore) toggle.current?.focus({ preventScroll: true }); }, 480);
  if (boards.length <= 1) return null;
  const currentLabel = boards.find(board => board.id === current)?.label ?? current;
  return <div ref={root} className={styles.control}>
    <button ref={toggle} type="button" aria-expanded={open} aria-controls={id} aria-label={`${copy.change}: ${currentLabel}`} onClick={() => setOpen(value => !value)} className={styles.trigger}><span className={styles.boardCode}>{current}</span><svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="m5 8 5 5 5-5" /></svg></button>
    <div id={id} data-popover-panel data-ui-open={open} hidden={!present} inert={!open} aria-hidden={!open} className={styles.panel} style={position}>
      <div className={styles.panelHeader}><h2>{copy.heading}</h2></div>
      <div className={styles.boardList}>{Array.from(new Set(boards.map(board => board.id[0]))).map(letter => <section key={letter}><h3>{groupLabel.replace("{letter}",letter)}</h3><ul>{boards.filter(board => board.id.startsWith(letter)).map(board => <li key={board.id}><a href={boardHref(board.id, lang)} aria-current={board.id === current ? "page" : undefined}><span className={styles.itemCode}>{board.id}</span><span className={styles.itemName} title={stripBoardPrefix(board.label)}>{stripBoardPrefix(board.label)}</span></a></li>)}</ul></section>)}</div>
      <div className={styles.panelFooter}>
        <p className={styles.note}>{copy.note}</p>{partsNote && <p className={styles.note}>{partsNote}</p>}
        <div className={styles.footerLinks}>{explainLabel && <a className="btn btn-ghost" href={explainHref(current,lang)}>{explainLabel}</a>}{homeLabel && <a className="btn btn-ghost" href={homeHref(lang)}>{homeLabel}</a>}{portfolioLabel && <a className="btn btn-ghost" href={portfolioHref(lang)}>{portfolioLabel}</a>}<button type="button" className="btn btn-ghost" onClick={() => { setOpen(false); toggle.current?.focus(); }}>{copy.keep}</button></div>
      </div>
    </div>
  </div>;
}
