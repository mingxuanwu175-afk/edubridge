import type { allDoneCopy } from "@/lib/alldone";

interface Props {
  /** what the card says, from lib/alldone.ts allDoneCopy */
  done: ReturnType<typeof allDoneCopy>;
  /** the teacher's own questions are still open: the card defers to them */
  teacherOpen: boolean;
  summaryLabel: string;
  onOpenSummary: () => void;
  primary?: boolean;
}

/**
 * The "nothing left to answer" card (C25, F3; A2 fix round 1, U4). Moved out of
 * QuickCheckScreen unchanged in A2 fix round 2 (V11), and kept free of hooks,
 * so a test can render it and press its button without a browser.
 *
 * It says only what is guaranteed and defers to the teacher's open questions;
 * when its line points at the Summary it carries the button that opens it.
 */
export function AllDoneCard({ done, teacherOpen, summaryLabel, onOpenSummary, primary = true }: Props) {
  return (
    <section
      className={
        "card p-5"
      }
    >
      <p
        className={
          "text-lg font-semibold text-ink"
        }
      >
        {done.title}
      </p>
      {done.lines.map((line) => (
        <p
          key={line}
          className={
            teacherOpen ? "mt-1 text-sm leading-relaxed text-muted" : "mt-1 text-base leading-relaxed text-ink"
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
            className={`btn ${primary ? "btn-primary" : "btn-secondary"}`}
          >
            {summaryLabel}
          </button>
        </div>
      )}
    </section>
  );
}
