"use client";

import { useRef } from "react";
import { fillTemplate } from "@/lib/viewmodel";
import { originFill } from "@/lib/images";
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
 * F11 reading pictures: the pictures that can go with the text. The line saying they are
 * sent to an AI is always shown, pictures or none (the architect's order, item 5). Every
 * label is the host's (which slide, which picture); nothing here reads what a picture holds.
 */
export function ImageTray({ copy, max, tray, notice, onAdd, onToggle }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const unreadable = tray.filter((t) => t.origin.kind === "slide" && t.error).length;
  const label = (t: TrayImage) => fillTemplate(t.origin.kind === "slide" ? copy.slide_image_label : copy.added_image_label, originFill(t.origin));
  const secondary =
    "btn btn-secondary";
  const noticeText =
    notice === "limit"
      ? fillTemplate(copy.limit_reached, { max: String(max) })
      : notice === "total"
        ? copy.total_reached
        : notice === "format"
          ? copy.error_format
          : notice === "too_big"
            ? copy.error_too_big
            : null;

  return (
    <div className="mb-3 rounded-2xl border-2 border-b-4 border-line px-4 py-3">
      <p className="text-sm font-bold text-ink">{fillTemplate(copy.heading, { max: String(max) })}</p>
      <p className="mt-1 text-sm leading-relaxed text-muted">{copy.send_note}</p>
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
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <button type="button" className={secondary} onClick={() => input.current?.click()}>
          {copy.add_button}
        </button>
        <span className="text-sm text-muted">{copy.paste_note}</span>
      </div>
      {noticeText && (
        <p role="status" className="mt-2 rounded-xl bg-info-tint px-3 py-2 text-sm text-info-ink">
          {noticeText}
        </p>
      )}
      {unreadable > 0 && (
        <p className="mt-2 text-sm leading-relaxed text-muted">
          {unreadable === 1 ? copy.unreadable_one : fillTemplate(copy.unreadable_many, { n: String(unreadable) })}
        </p>
      )}
      {tray.some((t) => !t.error) && (
        <ul className="mt-3 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3">
          {tray
            .filter((t) => !t.error)
            .map((t) => (
              <li key={t.key}>
                <label className="flex cursor-pointer flex-col gap-1.5 text-sm text-muted">
                  <span className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-md border border-line bg-field">
                    {t.thumbUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element -- a blob: URL of this page's own memory, never fetched
                      <img src={t.thumbUrl} alt={label(t)} className="h-full w-full object-contain" />
                    ) : null}
                  </span>
                  <span className="flex items-start gap-1.5">
                    <input type="checkbox" className="mt-0.5" checked={t.ticked} disabled={!t.data} onChange={() => onToggle(t.key)} />
                    <span>{label(t)}</span>
                  </span>
                </label>
              </li>
            ))}
        </ul>
      )}
      <p className="mt-2 text-sm leading-relaxed text-muted">{copy.memory_note}</p>
    </div>
  );
}
