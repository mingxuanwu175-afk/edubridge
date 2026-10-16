"use client";

import { useEffect, useId, useRef } from "react";

interface Props {
  title: string;
  /** the all-clear line's first sentence (lib/celebrate.ts celebrationBody) */
  body: string;
  /** the close button's screen-reader label */
  closeLabel: string;
  onClose: () => void;
  /**
   * Where focus goes on close, given the element that had it when the dialog
   * opened (hooks/useQuickCheck.ts celebrationFocusTarget decides); null
   * leaves it. Without it, focus goes back to that element if still there.
   */
  returnFocus?: (opener: HTMLElement | null) => HTMLElement | null;
}

/**
 * The all-green celebration (lib/celebrate.ts decides when). A trophy and
 * under three seconds of confetti; the confetti is skipped and the trophy
 * holds still under prefers-reduced-motion (app/globals.css). Closes on ×, Esc
 * or a click outside; focus moves in on open and, on close, to where
 * returnFocus says. The close button is its only control, so Tab stays on it.
 */
export function CelebrationDialog({ title, body, closeLabel, onClose, returnFocus }: Props) {
  const titleId = useId();
  const bodyId = useId();
  const gold = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  // the key listener below is set up once, for focus's sake; it reads the
  // latest onClose through this ref
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);
  // read at close time, so it sees the page as it is then
  const returnFocusRef = useRef(returnFocus);
  useEffect(() => {
    returnFocusRef.current = returnFocus;
  }, [returnFocus]);

  useEffect(() => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseRef.current();
      } else if (e.key === "Tab") {
        e.preventDefault();
        closeRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      const pick = returnFocusRef.current;
      const target = pick ? pick(opener) : opener?.isConnected ? opener : null;
      target?.focus();
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="celebrate-confetti pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        {CONFETTI.map((c, i) => (
          <span key={i} className="celebrate-piece" style={c} />
        ))}
      </div>

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={bodyId}
        className="confirm-pop relative w-full max-w-sm rounded-2xl border border-neutral-200 bg-white px-6 pb-7 pt-9 text-center shadow-xl dark:border-neutral-700 dark:bg-neutral-900"
      >
        <button
          ref={closeRef}
          type="button"
          aria-label={closeLabel}
          onClick={onClose}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full text-xl leading-none text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
        >
          <span aria-hidden="true">×</span>
        </button>

        <div className="relative mx-auto flex h-24 w-24 items-center justify-center">
          <span className="absolute inset-0 rounded-full bg-amber-100 dark:bg-amber-400/15" aria-hidden="true" />
          <svg className="celebrate-trophy relative h-16 w-16" viewBox="0 0 64 64" aria-hidden="true">
            <defs>
              <linearGradient id={gold} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#fcd34d" />
                <stop offset="1" stopColor="#f59e0b" />
              </linearGradient>
            </defs>
            <path d="M17 15H9.5c0 8.5 4.5 14 11 15" fill="none" stroke="#d97706" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M47 15h7.5c0 8.5-4.5 14-11 15" fill="none" stroke="#d97706" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M16 9h32v13c0 9.4-7.2 17-16 17S16 31.4 16 22V9z" fill={`url(#${gold})`} />
            <path d="M22 13v8c0 4 1.4 7.6 3.8 10" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M32 15.5l2.1 4.3 4.7.7-3.4 3.3.8 4.7-4.2-2.2-4.2 2.2.8-4.7-3.4-3.3 4.7-.7z" fill="#fff" fillOpacity="0.9" />
            <rect x="29" y="38.5" width="6" height="7.5" fill="#d97706" />
            <rect x="20" y="45.5" width="24" height="5.5" rx="1.5" fill="#b45309" />
            <rect x="16" y="51" width="32" height="5.5" rx="1.5" fill="#92400e" />
          </svg>
        </div>

        <h2 id={titleId} className="mt-4 text-xl font-semibold text-neutral-900 dark:text-neutral-50">
          {title}
        </h2>
        <p id={bodyId} className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
          {body}
        </p>
      </div>
    </div>
  );
}

/**
 * Thirty pieces, placed by index rather than at random so every render (and
 * the server's) draws the same picture. Each falls from above the top edge to
 * below the bottom one, drifting and spinning, at an even speed; staggered
 * starts keep the whole screen filled, and the last piece is gone just under
 * three seconds in. `both` keeps a piece hidden until its delay is up and gone
 * after.
 */
const COLORS = ["#3b82f6", "#22c55e", "#f59e0b", "#f43f5e", "#a855f7", "#06b6d4"];
const CONFETTI: React.CSSProperties[] = Array.from({ length: 30 }, (_, i) => ({
  left: `${(i * 37 + 11) % 100}%`,
  width: `${6 + (i % 3) * 2}px`,
  height: `${10 + (i % 4) * 2}px`,
  background: COLORS[i % COLORS.length],
  borderRadius: i % 5 === 0 ? "9999px" : "1px",
  animationDelay: `${(i % 8) * 0.08}s`,
  animationDuration: `${1.8 + (i % 5) * 0.15}s`,
  ["--drift" as string]: `${((i * 53) % 30) - 15}vw`,
  ["--spin" as string]: `${(i % 2 ? 1 : -1) * (360 + (i % 4) * 150)}deg`,
}));
