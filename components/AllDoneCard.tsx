import type { allDoneCopy } from "@/lib/alldone";

interface Props {
  /** what the card says, from lib/alldone.ts allDoneCopy */
  done: ReturnType<typeof allDoneCopy>;
  /** the teacher's own questions are still open: the card defers to them */
  teacherOpen: boolean;
  summaryLabel: string;
  onOpenSummary: () => void;
}

/**
 * The "nothing left to answer" card (C25, F3; A2 fix round 1, U4). Moved out of
 * QuickCheckScreen unchanged in A2 fix round 2 (V11), and kept free of hooks,
 * so a test can render it and press its button without a browser.
 *
 * It says only what is guaranteed and defers to the teacher's open questions;
 * when its line points at the Summary it carries the button that opens it.
 */
export function AllDoneCard({ done, teacherOpen, summaryLabel, onOpenSummary }: Props) {
  return (
    <section
      className={
        teacherOpen
          ? "rounded-xl border-2 border-neutral-200 bg-neutral-50 p-5 dark:border-neutral-800 dark:bg-neutral-900"
          : "rounded-xl border-2 border-green-200 bg-green-50/60 p-5 dark:border-green-900 dark:bg-green-950/40"
      }
    >
      <p
        className={
          teacherOpen
            ? "font-semibold text-neutral-900 dark:text-neutral-100"
            : "font-semibold text-green-900 dark:text-green-200"
        }
      >
        {done.title}
      </p>
      {done.lines.map((line) => (
        <p
          key={line}
          className={
            teacherOpen
              ? "mt-1 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400"
              : "mt-1 text-sm leading-relaxed text-green-950/80 dark:text-green-100/80"
          }
        >
          {line}
        </p>
      ))}
      {done.summaryButton && (
        <div className="mt-3">
          <button
            type="button"
            onClick={onOpenSummary}
            className="inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            {summaryLabel}
          </button>
        </div>
      )}
    </section>
  );
}
