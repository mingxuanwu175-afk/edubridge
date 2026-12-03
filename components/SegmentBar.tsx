import type { ChecklistRowVM } from "@/lib/types";

const segment: Record<ChecklistRowVM["status"], string> = {
  satisfied: "bg-ok",
  skipped: "bg-unc",
  // uncertain and missing look the same, as their row marks do (DESIGN_LAWS §七)
  uncertain: "bg-card shadow-[inset_0_0_0_2px_var(--miss)]",
  missing: "bg-card shadow-[inset_0_0_0_2px_var(--miss)]",
};

/**
 * The restyle order v1, section 3: one segment per checkpoint, coloured as its row's mark.
 * Another drawing of the checklist's state, nothing more: no number, and hidden from screen
 * readers, which read the checklist itself.
 *
 * Persona fix round 2026-12-04, item 3: nothing is drawn before a scan. Then it has no state to
 * draw, and its grey segments read as two blank bars with no words at the top of a phone page.
 */
export function SegmentBar({ rows }: { rows: readonly ChecklistRowVM[] | null }) {
  if (!rows) return null;
  const states = rows.map((r) => r.status);
  // Found on the live check: after a scan that confirmed nothing, every segment is an empty
  // outline, which is the same row of blank pills. With nothing filled it draws nothing.
  if (!states.some((x) => x === "satisfied" || x === "skipped")) return null;
  return (
    <div aria-hidden="true" data-segment-bar className="flex gap-1.5">
      {states.map((s, i) => (
        <span key={i} className={`h-3.5 flex-1 rounded-full ${segment[s]}`} />
      ))}
    </div>
  );
}
