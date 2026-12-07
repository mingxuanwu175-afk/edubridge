"use client";

import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/hooks/useQuickCheck";
import { boardHref, explainHref } from "@/lib/boards";
import { rowAction, type BoardState, type HomeBoardVM, type HomeChrome } from "@/lib/home";
import { fillTemplate } from "@/lib/viewmodel";

interface Props {
  boards: readonly HomeBoardVM[];
  states: Readonly<Record<string, BoardState>>;
  lang: Lang;
  copy: HomeChrome["en"]["copy"];
  progressTemplate: string;
  explainLabel: string;
  hereId: string | null;
}

const GROUP = { A: "group_a", B: "group_b", C: "group_c", D: "group_d" } as const;

/** The same saved per-board state, presented as compact rows instead of a long path. */
export function HomePath({ boards, states, lang, copy, progressTemplate, explainLabel, hereId }: Props) {
  const [open, setOpen] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      root.current?.querySelector<HTMLButtonElement>(`button[data-node="${CSS.escape(open)}"]`)?.focus();
      setOpen(null);
    };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [open]);

  return (
    <div ref={root} className="ui16-home-parts">
      {(["A", "B", "C", "D"] as const).map(letter => (
        <section key={letter} className="ui16-part">
          <h2><span className="text-link">{letter}</span>　{copy[GROUP[letter]]}</h2>
          <ol className="m-0 list-none p-0">
            {boards.filter(board => board.letter === letter).map(board => {
              const state = states[board.id];
              const scanned = board.checked && state.scanned && !state.short;
              const count = scanned ? fillTemplate(progressTemplate, { satisfied: String(state.satisfied), total: String(state.total) }) : "";
              const action = board.checked ? copy[`action_${rowAction(state)}`] : explainLabel;
              return (
                <li key={board.id} data-stop className="ui16-home-stop">
                  <button type="button" data-node={board.id} aria-expanded={open === board.id}
                    aria-controls={`home-part-${board.id}`}
                    aria-label={`${board.id} ${board.name[lang]}${count ? `, ${count}` : ""}`}
                    onClick={() => setOpen(value => value === board.id ? null : board.id)}>
                    <span className="rounded-md bg-info-tint px-2 py-1 text-sm text-link">{board.id}</span>
                    <span><span data-node-name={board.id}>{board.name[lang]}</span><small>{count || (board.checked ? copy.legend_none : copy.off_note)}</small></span>
                    {board.id === hereId && <span className="ml-auto text-sm text-link">{action}</span>}
                  </button>
                  <div id={`home-part-${board.id}`} className="ui16-stop-detail" hidden={open !== board.id}>
                    {board.checked && (
                      <>
                        <div className="mb-2 flex flex-wrap gap-1" aria-hidden>
                          {state.cells.map((cell, index) => (
                            <span key={board.checkpoints[index]} title={board.checkpointNames[index]?.[lang]}
                              className={`inline-block size-3.5 rounded-sm border ${cell === "satisfied" ? "border-ok bg-ok" : cell === "uncertain" ? "border-unc bg-unc" : cell === "none" ? "border-line bg-unchecked" : "border-miss bg-card"}`} />
                          ))}
                        </div>
                        <a href={boardHref(board.id, lang)} className="font-bold text-link">{action}</a>
                      </>
                    )}
                    <a href={explainHref(board.id, lang)}>{explainLabel}</a>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}
