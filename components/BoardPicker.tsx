"use client";

import { useId, useState } from "react";
import { boardHref, explainHref, homeHref, portfolioHref } from "@/lib/boards";
import { fillTemplate } from "@/lib/viewmodel";
import type { UiCopy } from "@/lib/types";

interface Props {
  copy: UiCopy["board"];
  compact?: boolean;
  /** every registered board, in registry order, with its name in this language */
  boards: { id: string; label: string }[];
  /** the board this page is checking */
  current: string;
  lang: "en" | "zh";
  /** A2 fix round 1, U13: which parts this tool checks, under the note (lib/chrome.ts partsNote) */
  partsNote?: string | null;
  /** the link to the whole-portfolio page, in this page's language (ui.portfolio.entry_link) */
  portfolioLabel?: string;
  /** the link back to the home page, in this page's language (ui.home.back_link) */
  homeLabel?: string;
  /** the link to this part's explain page (ui.explain.picker_link) */
  explainLabel?: string;
}

/**
 * The board picker at the top of every screen (A2 code order, item 3). Says
 * which part is being checked and lets the student switch; picking a board is
 * a whole-page navigation to its URL (lib/boards.ts boardHref), so no state
 * from the last board comes along. With one board registered it renders
 * nothing, so A1's page is unchanged until a second board exists.
 */
export function BoardPicker({ compact = false, copy, boards, current, lang, partsNote = null, portfolioLabel, homeLabel, explainLabel }: Props) {
  const [open, setOpen] = useState(false);
  const listId = useId();
  if (boards.length <= 1) return null;
  const currentLabel = boards.find((b) => b.id === current)?.label ?? current;

  return (
    <div className="text-sm text-muted">
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="font-bold text-ink" aria-label={compact ? currentLabel : undefined}>
          {compact ? current : fillTemplate(copy.current_template, { board: currentLabel })}
        </span>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => setOpen((v) => !v)}
          className="inline-flex min-h-11 items-center text-link underline-offset-2 hover:underline"
        >
          {copy.change}
        </button>
        {!compact && explainLabel && (
          <a href={explainHref(current, lang)} className="inline-flex min-h-11 items-center text-link underline-offset-2 hover:underline">
            {explainLabel}
          </a>
        )}
        {homeLabel && (
          <a href={homeHref(lang)} className="inline-flex min-h-11 items-center text-link underline-offset-2 hover:underline">
            {homeLabel}
          </a>
        )}
        {!compact && portfolioLabel && (
          <a href={portfolioHref(lang)} className="inline-flex min-h-11 items-center text-link underline-offset-2 hover:underline">
            {portfolioLabel}
          </a>
        )}
      </p>
      {open && (
        <div
          id={listId}
          className="card mt-2 p-3"
        >
          <p className="font-bold text-ink">{copy.heading}</p>
          <ul className="mt-2 space-y-1">
            {boards.map((b) => (
              <li key={b.id}>
                <a
                  href={boardHref(b.id, lang)}
                  aria-current={b.id === current ? "page" : undefined}
                  className={
                    b.id === current
                      ? "block rounded-md border-l-4 border-primary bg-info-tint px-3 py-1.5 font-extrabold text-ink"
                      : "block rounded-md border-l-4 border-transparent px-3 py-1.5 text-muted hover:bg-field"
                  }
                >
                  {b.label}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-sm leading-relaxed text-muted">{copy.note}</p>
          {partsNote && <p className="mt-1 text-sm leading-relaxed text-muted">{partsNote}</p>}
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="mt-2 text-sm text-muted underline-offset-2 hover:underline"
          >
            {copy.keep}
          </button>
        </div>
      )}
    </div>
  );
}
