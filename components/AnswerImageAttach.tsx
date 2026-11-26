"use client";

import { useRef } from "react";
import { fillTemplate } from "@/lib/viewmodel";
import type { TrayImage } from "@/lib/image-tray";
import type { TrayNotice } from "@/hooks/useImageTray";
import type { UiCopy } from "@/lib/types";

interface Props {
  copy: UiCopy["input"]["images"];
  max: number;
  tray: readonly TrayImage[];
  notice: TrayNotice;
  onAdd: (files: File[]) => void;
  onToggle: (key: string) => void;
}

/**
 * C photo addendum 1: the "attach a picture" entry under the answer box, only on a board
 * with answer_images (lib/chrome.ts). The pictures stay in page memory, like the scan's; the
 * note says the ticked scan pictures go with the answer too. Every label is the host's.
 */
export function AnswerImageAttach({ copy, max, tray, notice, onAdd, onToggle }: Props) {
  const input = useRef<HTMLInputElement>(null);
  // the attached pictures in the order they are sent, so the number here is the number the
  // evidence line uses (app/api/answer/route.ts); a picture still encoding shows unnumbered
  const sent = tray.filter((t) => t.ticked && t.data);
  const encoding = tray.filter((t) => !t.data && !t.error);
  const noticeText =
    notice === "limit"
      ? fillTemplate(copy.answer_limit_reached, { max: String(max) })
      : notice === "total"
        ? copy.total_reached
        : notice === "format"
          ? copy.error_format
          : notice === "too_big"
            ? copy.error_too_big
            : null;
  return (
    <div className="mt-3">
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          onAdd(Array.from(e.target.files ?? []));
          e.target.value = "";
        }}
      />
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="btn btn-secondary" onClick={() => input.current?.click()}>
          {copy.answer_attach_button}
        </button>
        <span className="text-sm text-muted">{fillTemplate(copy.answer_attach_note, { max: String(max) })}</span>
      </div>
      {noticeText && (
        <p role="status" className="mt-2 rounded-xl bg-info-tint px-3 py-2 text-sm text-info-ink">
          {noticeText}
        </p>
      )}
      {sent.length + encoding.length > 0 && (
        <ul className="mt-2 flex list-none flex-wrap gap-3 p-0">
          {sent.map((t, i) => {
            const label = fillTemplate(copy.answer_attached_label, { n: String(i + 1) });
            return (
              <li key={t.key} className="flex items-center gap-2 text-sm text-muted">
                {t.thumbUrl && (
                  // eslint-disable-next-line @next/next/no-img-element -- a blob: URL of this page's own memory, never fetched
                  <img src={t.thumbUrl} alt={label} className="h-10 w-14 rounded border border-line object-cover" />
                )}
                <span>{label}</span>
                <button type="button" className="text-sm text-link underline-offset-2 hover:underline" onClick={() => onToggle(t.key)}>
                  {copy.answer_remove}
                </button>
              </li>
            );
          })}
          {encoding.map((t) => (
            <li key={t.key} className="h-10 w-14 rounded border border-line bg-field" aria-hidden="true" />
          ))}
        </ul>
      )}
    </div>
  );
}
