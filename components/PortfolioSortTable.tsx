"use client";

import { fillTemplate } from "@/lib/viewmodel";
import { pageRanges, type Unit } from "@/lib/portfolio-split";
import { slideList } from "@/lib/slide-list";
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

// 16px: a form control under 16px makes iOS zoom the page on focus, which cut the right edge
// off at 375 wide (persona fix round 2026-11-27, item 3). At 16px the longest option is wider
// than a phone, so the dropdown takes its row's width there and never its own.
const select =
  "field w-full min-w-0 max-w-full truncate px-2 py-1 text-base sm:w-auto";
const link = "text-sm text-link underline-offset-2 hover:underline";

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
  const pictureSlides = units.filter((u) => u.images > 0).map((u) => u.page);
  // item 7: "this part has no words yet" is said only while this page is all its part holds
  const aloneInItsPart = (u: Unit) => {
    const picks = selectionOf(u).filter(Boolean);
    return picks.length > 0 && picks.every((id) => !units.some((o) => o !== u && o.kind === "content" && o.text.trim() && selectionOf(o).includes(id)));
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-base font-extrabold text-ink">{c.preview_heading}</h2>
        <p className="mt-1 text-sm text-muted">{c.preview_note}</p>
      </div>

      {sortFailed && (
        <p role="status" className="rounded-xl bg-info-tint px-3 py-2 text-sm text-info-ink">
          {c.sort_failed}
        </p>
      )}

      <ul className="space-y-1 rounded-2xl border-2 border-b-4 border-line px-4 py-3 text-sm">
        {summary.map(({ s, units: us }) => {
          const over = (texts[s.id] ?? "").length > s.charLimit;
          const note = !s.live ? c.not_live_note : !s.scanned ? c.not_checked_note : over ? fillTemplate(c.over_limit_template, { limit: s.charLimit.toLocaleString("en-US") }) : null;
          return (
            <li key={s.id}>
              <span className="font-bold text-ink">
                {fillTemplate(source === "pptx" ? c.summary_pages_template : c.summary_segments_template, { part: s.label[lang], pages: pageRanges(us.map((u) => u.page)) })}
              </span>
              {note && <span className="ml-2 text-muted">{note}</span>}
            </li>
          );
        })}
        {unplaced > 0 && (
          <li className="text-muted">{unplaced === 1 ? c.unassigned_one : fillTemplate(c.unassigned_template, { count: String(unplaced) })}</li>
        )}
        {blank > 0 && <li className="text-muted">{fillTemplate(c.blank_skipped_template, { count: String(blank) })}</li>}
        {images > 0 && (
          <li className="text-muted">{images === 1 ? chrome.pptx.images_note_one : fillTemplate(chrome.pptx.images_note_many, { images: String(images) })}</li>
        )}
        {/* Persona fix round 2026-12-04b, item 6: which slides those pictures are on */}
        {source === "pptx" && pictureSlides.length > 0 && (
          <li className="text-muted" data-images-where>
            {fillTemplate(chrome.pptx.images_where, { slides: slideList(pictureSlides, chrome.pptx.layout.list_join, chrome.pptx.layout.list_last_join) })}
          </li>
        )}
        {source === "pptx" && <li className="text-muted">{chrome.pptx.notes_not_read}</li>}
      </ul>

      <ul className="divide-y divide-line rounded-2xl border-2 border-b-4 border-line">
        {units.map((u) => {
          const picks = selectionOf(u);
          const fixed = u.kind !== "content";
          const yellow = u.kind === "content" && u.decidedBy === "none" && picks.filter(Boolean).length === 0 && !u.hidden;
          const how = u.hidden ? c.hidden_tag : fixed ? null : u.decidedBy === "heading" ? c.by_heading : u.decidedBy === "carry" ? c.by_carry : u.decidedBy === "ai" ? c.by_ai : c.by_none;
          const rowNote =
            u.kind === "image_only" ? c.no_text_row : u.kind === "contents" ? c.contents_row : u.kind === "divider" ? c.divider_row : u.headingPicture && aloneInItsPart(u) ? c.heading_picture_row : u.images > 0 ? fillTemplate(c.images_row_template, { images: String(u.images) }) : null;
          return (
            <li key={u.id} className={`flex flex-wrap items-start gap-x-4 gap-y-2 px-3 py-2 ${yellow ? "bg-info-tint" : ""} ${fixed ? "text-muted" : ""}`}>
              <div className="min-w-0 flex-1 min-w-[15rem]">
                <p className="text-sm">
                  <span className="font-bold text-ink">{fillTemplate(u.segment === null ? c.slide_label : c.segment_label, { n: pageNo(u) })}</span>{" "}
                  <span className="break-words text-muted">{u.preview ?? chrome.pptx.slide_empty}</span>
                </p>
                <p className="mt-0.5 text-sm text-muted">{[how, rowNote].filter(Boolean).join(" · ")}</p>
              </div>
              {!fixed && (
                <div className="flex min-w-0 max-w-full flex-col items-start gap-1">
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
