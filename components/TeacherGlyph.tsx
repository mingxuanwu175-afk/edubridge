import type { TeacherMark } from "@/lib/teacher-view";

/**
 * The teacher layer's marks (round 4, 10.3). Round, where the official marks
 * are square, so the two never read alike on shape alone — colour is not the
 * only difference. Blue, never red or orange (those read as errors).
 * `label` is the legend's own sentence, so a screen reader hears what the mark
 * means without the tooltip.
 */
export function TeacherGlyph({ mark, label }: { mark: TeacherMark; label: string }) {
  if (mark === "tick" || mark === "tick_answer") {
    return (
      <span
        role="img"
        aria-label={label}
        title={label}
        className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-teacher text-[10px] font-bold leading-none text-on-primary"
      >
        ✓
      </span>
    );
  }
  if (mark === "ring") {
    return (
      <span
        role="img"
        aria-label={label}
        title={label}
        className="mt-0.5 h-4 w-4 shrink-0 rounded-full border-2 border-teacher"
      />
    );
  }
  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      className="mt-0.5 h-4 w-4 shrink-0 rounded-sm border-2 border-dashed border-miss"
    />
  );
}
