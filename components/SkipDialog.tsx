"use client";

import { useEffect, useId, useRef } from "react";

interface Props {
  title: string;
  why: string;
  consequenceIntro: string;
  consequences: string[];
  keepLabel: string;
  confirmLabel: string;
  onKeep: () => void;
  onConfirm: () => void;
}

/**
 * The skip confirmation (PRD V1.5 skip spec, de-scored): the user may set any
 * question aside, after being told plainly what that means. Keep-answering is
 * the primary action; skipping is real but secondary.
 */
export function SkipDialog({
  title,
  why,
  consequenceIntro,
  consequences,
  keepLabel,
  confirmLabel,
  onKeep,
  onConfirm,
}: Props) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const keep = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const modal = dialog.current;
    modal?.showModal();
    keep.current?.focus();
    return () => {
      modal?.close();
      // A confirmed skip can unmount its trigger. Resolve the fallback after React commits.
      requestAnimationFrame(() => {
        const target = trigger?.isConnected && !trigger.closest('[inert]') ? trigger :
          document.querySelector<HTMLElement>('#workspace-question textarea:not(:disabled), #workspace-question button:not(:disabled)');
        target?.focus({ preventScroll: true });
      });
    };
  }, []);
  return (
    <dialog
      ref={dialog}
      className="fixed inset-0 m-auto w-[calc(100%-32px)] max-w-md rounded-2xl border border-line bg-card p-5 text-ink backdrop:bg-black/40"
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-why ${id}-consequences`}
      onCancel={(event) => { event.preventDefault(); onKeep(); }}
      onKeyDown={(event) => {
        if (event.key !== "Tab" || event.ctrlKey || event.altKey || event.metaKey) return;
        const controls = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)"));
        const first = controls[0], last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }}
    >
      <div>
        <h2 id={`${id}-title`} className="text-lg font-semibold text-ink">
          {title}
        </h2>
        <p id={`${id}-why`} className="mt-2 text-sm leading-relaxed text-muted">
          {why}
        </p>
        <p className="mt-3 text-sm font-bold text-ink">
          {consequenceIntro}
        </p>
        <ul id={`${id}-consequences`} className="mt-1 list-disc space-y-1 pl-5 text-sm text-muted">
          {consequences.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
        <div className="mt-5 flex items-center gap-4">
          <button
            ref={keep}
            type="button"
            onClick={onKeep}
            className="btn btn-primary"
          >
            {keepLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="min-h-11 px-3 text-sm text-muted underline-offset-2 hover:underline"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
