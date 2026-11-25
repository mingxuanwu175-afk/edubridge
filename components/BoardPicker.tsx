"use client";

import { useId, useState } from "react";
import { boardHref, explainHref, homeHref, portfolioHref } from "@/lib/boards";
import { fillTemplate } from "@/lib/viewmodel";
import type { UiCopy } from "@/lib/types";

interface Props {
  copy: UiCopy["board"];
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
export function BoardPicker({ copy, boards, current, lang, partsNote = null, portfolioLabel, homeLabel, explainLabel }: Props) {
  const [open, setOpen] = useState(false);
  const listId = useId();
  if (boards.length <= 1) return null;
  const currentLabel = boards.find((b) => b.id === current)?.label ?? current;

  return (
    <div className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
      <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-medium text-neutral-800 dark:text-neutral-200">
          {fillTemplate(copy.current_template, { board: currentLabel })}
        </span>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => setOpen((v) => !v)}
          className="text-blue-700 underline-offset-2 hover:underline dark:text-blue-400"
        >
          {copy.change}
        </button>
        {explainLabel && (
          <a href={explainHref(current, lang)} className="text-blue-700 underline-offset-2 hover:underline dark:text-blue-400">
            {explainLabel}
          </a>
        )}
        {homeLabel && (
          <a href={homeHref(lang)} className="text-blue-700 underline-offset-2 hover:underline dark:text-blue-400">
            {homeLabel}
          </a>
        )}
        {portfolioLabel && (
          <a href={portfolioHref(lang)} className="text-blue-700 underline-offset-2 hover:underline dark:text-blue-400">
            {portfolioLabel}
          </a>
        )}
      </p>
      {open && (
        <div
          id={listId}
          className="mt-2 rounded-lg border border-neutral-200 bg-white p-3 dark:border-neutral-700 dark:bg-neutral-900"
        >
          <p className="font-medium text-neutral-900 dark:text-neutral-100">{copy.heading}</p>
          <ul className="mt-2 space-y-1">
            {boards.map((b) => (
              <li key={b.id}>
                <a
                  href={boardHref(b.id, lang)}
                  aria-current={b.id === current ? "page" : undefined}
                  className={
                    b.id === current
                      ? "block rounded-md border-l-4 border-blue-600 bg-blue-50 px-3 py-1.5 font-semibold text-neutral-900 dark:bg-blue-950/40 dark:text-neutral-50"
                      : "block rounded-md border-l-4 border-transparent px-3 py-1.5 text-neutral-700 hover:bg-neutral-50 dark:text-neutral-300 dark:hover:bg-neutral-800"
                  }
                >
                  {b.label}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs leading-relaxed text-neutral-500">{copy.note}</p>
          {partsNote && <p className="mt-1 text-xs leading-relaxed text-neutral-500">{partsNote}</p>}
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="mt-2 text-sm text-neutral-600 underline-offset-2 hover:underline dark:text-neutral-400"
          >
            {copy.keep}
          </button>
        </div>
      )}
    </div>
  );
}
