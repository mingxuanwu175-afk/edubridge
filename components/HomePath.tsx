"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Lang } from "@/hooks/useQuickCheck";
import { boardHref, explainHref } from "@/lib/boards";
import { rowAction, type BoardState, type CellState, type HomeBoardVM, type HomeChrome } from "@/lib/home";
import { fillTemplate } from "@/lib/viewmodel";

const LETTERS = ["A", "B", "C", "D"] as const;
type Letter = (typeof LETTERS)[number];
const GROUP_KEY = { A: "group_a", B: "group_b", C: "group_c", D: "group_d" } as const;

/** each part's own colours (never green or yellow, which mean a status); literal class names for Tailwind */
const PART: Record<Letter, { bg: string; text: string; stroke: string; edge: string }> = {
  A: { bg: "bg-part-a", text: "text-part-a", stroke: "stroke-part-a", edge: "var(--part-a-edge)" },
  B: { bg: "bg-part-b", text: "text-part-b", stroke: "stroke-part-b", edge: "var(--part-b-edge)" },
  C: { bg: "bg-part-c", text: "text-part-c", stroke: "stroke-part-c", edge: "var(--part-c-edge)" },
  D: { bg: "bg-part-d", text: "text-part-d", stroke: "stroke-part-d", edge: "var(--part-d-edge)" },
};

/** the sideways step of each stop within a part, in px, from 0 again in every part (addendum 2) */
const OFFSETS = [0, 44, 70, 44, 0, -44, -70, -44];

/** the squares in a coloured pop-up: white-edged, so they read on a part colour */
const popCell: Record<CellState, string> = {
  satisfied: "bg-ok",
  uncertain: "bg-unc",
  missing: "bg-transparent",
  none: "bg-white/35",
};

interface Props {
  boards: readonly HomeBoardVM[];
  states: Readonly<Record<string, BoardState>>;
  lang: Lang;
  copy: HomeChrome["en"]["copy"];
  progressTemplate: string;
  explainLabel: string;
  /** the pick-up stop (lib/home.ts pathStop): ring and bubble; null shows neither */
  hereId: string | null;
}

/**
 * The home page's path (restyle addendum 2): a banner per part that sticks to the top of the
 * column, then one round node per board, stepping left and right. No road. Under each node
 * its part's short name (persona fix round 2026-11-27, item 6: four of seven testers opened
 * nodes one by one to find a part); the name is the board's own, no new words. A node
 * opens its pop-up when pressed, one at a time; a click outside or Esc closes it. Every
 * pop-up is in the document and hidden until opened, so a closed one is neither seen nor
 * reached with Tab. Ring, bubble and tick are pictures of what the label already says.
 */
export function HomePath({ boards, states, lang, copy, progressTemplate, explainLabel, hereId }: Props) {
  const [open, setOpen] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const id = open;
      setOpen(null);
      // focus goes back to the node that opened it
      root.current?.querySelector<HTMLButtonElement>(`button[data-node="${CSS.escape(id)}"]`)?.focus();
    };
    const onDown = (e: PointerEvent) => {
      if (!(e.target as Element).closest?.("[data-stop]")) setOpen(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <div ref={root}>
      {LETTERS.map((letter) => (
        <section key={letter}>
          <div className="sticky top-(--home-nav-height) z-20 bg-page pt-4">
            <h2 className={`rounded-2xl px-5 py-4 text-on-primary ${PART[letter].bg}`} style={{ boxShadow: `0 4px 0 ${PART[letter].edge}` }}>
              <span className="block text-sm font-extrabold opacity-85">{letter}</span>
              <span className="block text-[22px] font-black leading-tight">{copy[GROUP_KEY[letter]]}</span>
            </h2>
          </div>
          <ol className="m-0 flex list-none flex-col items-center gap-[56px] p-0 pb-12 pt-[78px]">
            {boards
              .filter((b) => b.letter === letter)
              .map((b, i) => (
                <Stop
                  key={b.id}
                  board={b}
                  state={states[b.id]}
                  lang={lang}
                  copy={copy}
                  progressTemplate={progressTemplate}
                  explainLabel={explainLabel}
                  part={PART[letter]}
                  offset={OFFSETS[i % OFFSETS.length]}
                  here={b.id === hereId}
                  open={open === b.id}
                  onToggle={() => setOpen((o) => (o === b.id ? null : b.id))}
                />
              ))}
          </ol>
        </section>
      ))}
    </div>
  );
}

function Stop({
  board,
  state,
  lang,
  copy,
  progressTemplate,
  explainLabel,
  part,
  offset,
  here,
  open,
  onToggle,
}: {
  board: HomeBoardVM;
  state: BoardState;
  lang: Lang;
  copy: HomeChrome["en"]["copy"];
  progressTemplate: string;
  explainLabel: string;
  part: (typeof PART)[Letter];
  offset: number;
  here: boolean;
  open: boolean;
  onToggle: () => void;
}) {
  const name = board.name[lang];
  const scanned = board.checked && state.scanned && !state.short;
  const count = scanned ? fillTemplate(progressTemplate, { satisfied: String(state.satisfied), total: String(state.total) }) : "";
  const done = scanned && state.total > 0 && state.satisfied === state.total;
  const action = board.checked ? copy[`action_${rowAction(state)}` as const] : "";
  const coloured = board.checked && state.scanned;
  // narrow screens step 60% as far, so nothing scrolls sideways at 390
  const style = { "--o": `${offset}px`, zIndex: open ? 30 : undefined } as CSSProperties;
  const nodeStyle = { "--edge-color": coloured ? part.edge : "var(--node-off-edge)", boxShadow: `0 8px 0 ${coloured ? part.edge : "var(--node-off-edge)"}` } as CSSProperties;
  const ratio = state.total > 0 ? state.satisfied / state.total : 0;
  const R = 40;
  const C = 2 * Math.PI * R;

  return (
    <li data-stop className={`relative w-[70px] min-h-[70px] [--os:calc(var(--o)*0.6)] min-[480px]:[--os:var(--o)] translate-x-(--os) ${here ? "mt-14" : ""}`} style={style}>
      {here && (
        <svg aria-hidden="true" viewBox="0 0 94 94" className="absolute left-1/2 top-[35px] z-[1] size-[94px] -translate-x-1/2 -translate-y-[46%]">
          <circle cx="47" cy="47" r={R} fill="none" className="stroke-node-off" strokeWidth={8} />
          {ratio > 0 && (
            <circle
              cx="47"
              cy="47"
              r={R}
              fill="none"
              className={part.stroke}
              strokeWidth={8}
              strokeLinecap="round"
              strokeDasharray={`${C * ratio} ${C}`}
              transform="rotate(-90 47 47)"
            />
          )}
        </svg>
      )}
      {here && !open && action && (
        <span aria-hidden="true" className={`path-bubble absolute bottom-full left-1/2 z-[5] -translate-x-1/2 mb-[22px] whitespace-nowrap rounded-xl border-2 border-line bg-page px-3.5 py-2 text-sm font-black ${part.text}`}>
          {action}
          <span className="absolute left-1/2 top-full size-3 -translate-x-1/2 -translate-y-1.5 rotate-45 border-b-2 border-r-2 border-line bg-page" />
        </span>
      )}
      <button
        type="button"
        data-node={board.id}
        aria-expanded={open}
        aria-label={`${board.id} ${name}${count ? `, ${count}` : ""}`}
        onClick={onToggle}
        className={`path-node relative z-[2] flex h-[62px] w-[70px] items-center justify-center rounded-full text-[19px] font-black focus-visible:outline-offset-[6px] ${
          coloured ? `text-on-primary ${part.bg}` : `bg-node-off text-node-off-ink ${board.checked ? "" : "opacity-55"}`
        }`}
        style={nodeStyle}
      >
        {board.id}
      </button>
      {/* the part's short name; the button's own label already says it, so this one is for the eye */}
      {!open && (
        <span
          aria-hidden="true"
          data-node-name={board.id}
          className={`pointer-events-none absolute left-1/2 top-full z-[1] mt-3 line-clamp-2 w-[136px] -translate-x-1/2 text-center text-[13px] font-bold leading-tight ${board.checked ? "text-muted" : "text-muted opacity-70"}`}
        >
          {name}
        </span>
      )}
      {done && (
        <span aria-hidden="true" className="absolute -right-1 -top-1.5 z-[3] flex size-6 items-center justify-center rounded-full border-[3px] border-page bg-ok text-[11px] font-black text-on-primary">
          ✓
        </span>
      )}
      <div
        hidden={!open}
        className={`relative z-30 mt-[24px] w-[300px] max-w-[calc(100vw-32px)] -translate-x-1/2 rounded-2xl p-[18px] text-left left-[calc(50%-var(--os))] ${
          coloured ? `text-on-primary ${part.bg}` : "bg-node-off text-ink"
        }`}
      >
        {/* the point, over the node whatever the step */}
        <span aria-hidden="true" className="absolute -top-2 left-[calc(50%+var(--os))] size-4 -translate-x-1/2 rotate-45 rounded-[3px] bg-inherit" />
        <p className="relative text-[17px] font-black leading-snug">
          {board.id} · {name}
        </p>
        {!board.checked ? (
          <>
            <p className="relative mt-1.5 text-sm">{copy.off_note}</p>
            {/* the explain-pages order: every part, the unchecked three included, links its explain page */}
            <a href={explainHref(board.id, lang)} className="relative mt-2.5 block text-center text-sm font-bold underline-offset-2 hover:underline">
              {explainLabel}
            </a>
          </>
        ) : (
          <>
            {coloured && (
              <>
                <span aria-hidden="true" className="relative mb-1 mt-2 flex gap-1">
                  {state.cells.map((cell, i) => (
                    <span
                      key={board.checkpoints[i]}
                      title={board.checkpointNames[i]?.[lang] || undefined}
                      className={`inline-block size-3.5 rounded-[3px] shadow-[0_0_0_2px_rgba(255,255,255,0.85)] ${popCell[cell]}`}
                    />
                  ))}
                </span>
                {count && <p className="relative text-sm">{count}</p>}
              </>
            )}
            <a
              href={boardHref(board.id, lang)}
              className={`btn relative mt-3.5 w-full ${coloured ? `bg-on-primary ${part.text}` : `text-on-primary ${part.bg}`}`}
              style={{ boxShadow: `0 4px 0 ${coloured ? "rgba(0,0,0,0.18)" : part.edge}` }}
            >
              {action}
            </a>
            <a href={explainHref(board.id, lang)} className="relative mt-2.5 block text-center text-sm font-bold underline-offset-2 hover:underline">
              {explainLabel}
            </a>
          </>
        )}
      </div>
    </li>
  );
}
