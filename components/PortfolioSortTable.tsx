"use client";

import { fillTemplate } from "@/lib/viewmodel";
import { pageRanges, type Unit } from "@/lib/portfolio-split";
import { slideList } from "@/lib/slide-list";
import type { PortfolioLangChrome, PortfolioStrandVM } from "@/lib/portfolio-view";
import type { Lang } from "@/hooks/useQuickCheck";
import styles from "./PortfolioStudio.module.css";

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
    <section className={styles.mapping}>
      <div className={styles.sectionHeading}>
        <h2>{c.preview_heading}</h2>
        <p>{c.preview_note}</p>
      </div>

      {sortFailed && (
        <p role="status" className={styles.warning}>
          {c.sort_failed}
        </p>
      )}

      <ul className={styles.partSummary}>
        {summary.map(({ s, units: us }) => {
          const over = (texts[s.id] ?? "").length > s.charLimit;
          const note = !s.live ? c.not_live_note : !s.scanned ? c.not_checked_note : over ? fillTemplate(c.over_limit_template, { limit: s.charLimit.toLocaleString("en-US") }) : null;
          return (
            <li key={s.id} className={styles.partSummaryItem} data-warning={Boolean(note)}>
              <span className={styles.summaryLabel}>
                {fillTemplate(source === "pptx" ? c.summary_pages_template : c.summary_segments_template, { part: s.label[lang], pages: pageRanges(us.map((u) => u.page)) })}
              </span>
              {note && <span className={styles.note}>{note}</span>}
            </li>
          );
        })}
      </ul>
      <div className={styles.mappingNotes}>
        {unplaced > 0 && <p role="status" className={styles.warning}>{unplaced === 1 ? c.unassigned_one : fillTemplate(c.unassigned_template, { count: String(unplaced) })}</p>}
        {blank > 0 && <p className={styles.note}>{fillTemplate(c.blank_skipped_template, { count: String(blank) })}</p>}
        {images > 0 && (
          <p className={styles.note}>{chrome.refresh["portfolio.textOnly"]}</p>
        )}
        {/* Persona fix round 2026-12-04b, item 6: which slides those pictures are on */}
        {source === "pptx" && pictureSlides.length > 0 && (
          <p className={styles.note} data-images-where>
            {fillTemplate(chrome.pptx.images_where, { slides: slideList(pictureSlides, chrome.pptx.layout.list_join, chrome.pptx.layout.list_last_join) })}
          </p>
        )}
        {source === "pptx" && <p className={styles.note}>{chrome.pptx.notes_not_read}</p>}
      </div>

      <ul className={styles.mappingTable} aria-label={c.preview_heading}>
        {units.map((u) => {
          const picks = selectionOf(u);
          const fixed = u.kind !== "content";
          const yellow = u.kind === "content" && picks.filter(Boolean).length === 0 && !u.hidden;
          const how = u.hidden ? c.hidden_tag : fixed ? null : yellow ? c.by_none : u.decidedBy === "heading" ? c.by_heading : u.decidedBy === "carry" ? c.by_carry : u.decidedBy === "ai" ? c.by_ai : c.by_none;
          const rowNote =
            u.kind === "image_only" ? c.no_text_row : u.kind === "contents" ? c.contents_row : u.kind === "divider" ? c.divider_row : u.headingPicture && aloneInItsPart(u) ? c.heading_picture_row : u.images > 0 ? fillTemplate(c.images_row_template, { images: String(u.images) }) : null;
          return (
            <li key={u.id} className={styles.mappingRow} data-unassigned={yellow} data-fixed={fixed}>
              <span className={styles.pageBadge}>{fillTemplate(u.segment === null ? c.slide_label : c.segment_label, { n: pageNo(u) })}</span>
              <div className={styles.pagePreview}>
                <p dir="auto">{u.preview ?? chrome.pptx.slide_empty}</p>
                {how && <span className={styles.sourceTag} data-kind={yellow ? "unassigned" : u.decidedBy}>{how}</span>}
                {rowNote && <p className={styles.note}>{rowNote}</p>}
              </div>
              {!fixed && (
                <div className={styles.assignment}>
                  {(picks.length ? picks : [""]).map((p, i) => (
                    <select key={i} aria-label={fillTemplate(u.segment === null ? c.slide_label : c.segment_label, { n: pageNo(u) })} className={`field ${styles.partSelect}`} value={p} onChange={(e) => onSelect(u.id, i, e.target.value)}>
                      <option value="">{c.option_none}</option>
                      {strands.map((s) => (
                        <option key={s.id} value={s.id}>
                          {`${s.label[lang]}${suffix(s)}`}
                        </option>
                      ))}
                    </select>
                  ))}
                  <button type="button" className={styles.textButton} onClick={() => onAddPart(u.id)}>
                    {c.add_part_button}
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
