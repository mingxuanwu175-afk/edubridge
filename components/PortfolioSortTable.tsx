"use client";

import { fillTemplate } from "@/lib/viewmodel";
import { pageRanges, type Unit } from "@/lib/portfolio-split";
import type { PortfolioLangChrome, PortfolioStrandVM } from "@/lib/portfolio-view";
import type { Lang } from "@/hooks/useQuickCheck";

interface Props {
  chrome: PortfolioLangChrome;
  lang: Lang;
  strands: PortfolioStrandVM[];
  units: Unit[];
  source: "pptx" | "paste";
  blank: number;
  images: number;
  sortFailed: boolean;
  /** the parts' text as the sort would put it in each box, for the over-the-limit line */
  texts: Record<string, string>;
  selectionOf: (u: Unit) => string[];
  onSelect: (unitId: string, index: number, strand: string) => void;
  onAddPart: (unitId: string) => void;
}

const select =
  "rounded-md border border-neutral-300 bg-white px-2 py-1 text-sm text-neutral-800 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200";
const link = "text-sm text-blue-700 underline-offset-2 hover:underline dark:text-blue-400";

/**
 * The preview of where each page went, in the manner of a spreadsheet import: one line
 * of summary per part on top, then a row per page with a box to change the part it was
 * put under. A row says how it was decided, and goes yellow only where nothing could
 * place it. Nothing here is a judgment: it only decides which text goes in which part's box.
 */
export function PortfolioSortTable({ chrome, lang, strands, units, source, blank, images, sortFailed, texts, selectionOf, onSelect, onAddPart }: Props) {
  const c = chrome.copy;
  const suffix = (s: PortfolioStrandVM) => (!s.live ? c.option_not_live_suffix : !s.scanned ? c.option_not_checked_suffix : "");
  const summary = strands
    .map((s) => ({ s, units: units.filter((u) => u.kind === "content" && selectionOf(u).includes(s.id)) }))
    .filter((x) => x.units.length > 0);
  const unplaced = units.filter((u) => u.kind === "content" && selectionOf(u).filter(Boolean).length === 0).length;
  const pageNo = (u: Unit) => (u.segment === null ? String(u.page) : `${u.page}.${u.segment}`);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">{c.preview_heading}</h2>
        <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">{c.preview_note}</p>
      </div>

      {sortFailed && (
        <p role="status" className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-200">
          {c.sort_failed}
        </p>
      )}

      <ul className="space-y-1 rounded-lg border border-neutral-200 px-4 py-3 text-sm dark:border-neutral-800">
        {summary.map(({ s, units: us }) => {
          const over = (texts[s.id] ?? "").length > s.charLimit;
          const note = !s.live ? c.not_live_note : !s.scanned ? c.not_checked_note : over ? fillTemplate(c.over_limit_template, { limit: s.charLimit.toLocaleString("en-US") }) : null;
          return (
            <li key={s.id}>
              <span className="font-medium text-neutral-900 dark:text-neutral-100">
                {fillTemplate(source === "pptx" ? c.summary_pages_template : c.summary_segments_template, { part: s.label[lang], pages: pageRanges(us.map((u) => u.page)) })}
              </span>
              {note && <span className="ml-2 text-neutral-500">{note}</span>}
            </li>
          );
        })}
        {unplaced > 0 && (
          <li className="text-neutral-600 dark:text-neutral-400">{unplaced === 1 ? c.unassigned_one : fillTemplate(c.unassigned_template, { count: String(unplaced) })}</li>
        )}
        {blank > 0 && <li className="text-neutral-500">{fillTemplate(c.blank_skipped_template, { count: String(blank) })}</li>}
        {images > 0 && (
          <li className="text-neutral-500">{images === 1 ? chrome.pptx.images_note_one : fillTemplate(chrome.pptx.images_note_many, { images: String(images) })}</li>
        )}
        {source === "pptx" && <li className="text-neutral-500">{chrome.pptx.notes_not_read}</li>}
      </ul>

      <ul className="divide-y divide-neutral-200 rounded-lg border border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800">
        {units.map((u) => {
          const picks = selectionOf(u);
          const fixed = u.kind !== "content";
          const yellow = u.kind === "content" && u.decidedBy === "none" && picks.filter(Boolean).length === 0 && !u.hidden;
          const how = u.hidden ? c.hidden_tag : fixed ? null : u.decidedBy === "heading" ? c.by_heading : u.decidedBy === "carry" ? c.by_carry : u.decidedBy === "ai" ? c.by_ai : c.by_none;
          const rowNote =
            u.kind === "image_only" ? c.no_text_row : u.kind === "contents" ? c.contents_row : u.kind === "divider" ? c.divider_row : u.images > 0 ? fillTemplate(c.images_row_template, { images: String(u.images) }) : null;
          return (
            <li key={u.id} className={`flex flex-wrap items-start gap-x-4 gap-y-2 px-3 py-2 ${yellow ? "bg-amber-50 dark:bg-amber-950/40" : ""} ${fixed ? "text-neutral-500" : ""}`}>
              <div className="min-w-0 flex-1 min-w-[15rem]">
                <p className="text-sm">
                  <span className="font-medium text-neutral-800 dark:text-neutral-200">{fillTemplate(u.segment === null ? c.slide_label : c.segment_label, { n: pageNo(u) })}</span>{" "}
                  <span className="break-words text-neutral-600 dark:text-neutral-400">{u.preview ?? chrome.pptx.slide_empty}</span>
                </p>
                <p className="mt-0.5 text-xs text-neutral-500">{[how, rowNote].filter(Boolean).join(" · ")}</p>
              </div>
              {!fixed && (
                <div className="flex flex-col items-start gap-1">
                  {(picks.length ? picks : [""]).map((p, i) => (
                    <select key={i} aria-label={fillTemplate(u.segment === null ? c.slide_label : c.segment_label, { n: pageNo(u) })} className={select} value={p} onChange={(e) => onSelect(u.id, i, e.target.value)}>
                      <option value="">{c.option_none}</option>
                      {strands.map((s) => (
                        <option key={s.id} value={s.id}>
                          {`${s.label[lang]}${suffix(s)}`}
                        </option>
                      ))}
                    </select>
                  ))}
                  <button type="button" className={link} onClick={() => onAddPart(u.id)}>
                    {c.add_part_button}
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
