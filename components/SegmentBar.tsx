import type { ChecklistRowVM } from "@/lib/types";

const segment: Record<ChecklistRowVM["status"] | "unchecked", string> = {
  satisfied: "bg-ok",
  skipped: "bg-unc",
  // uncertain and missing look the same, as their row marks do (DESIGN_LAWS §七)
  uncertain: "bg-card shadow-[inset_0_0_0_2px_var(--miss)]",
  missing: "bg-card shadow-[inset_0_0_0_2px_var(--miss)]",
  unchecked: "bg-unchecked",
};

/**
 * The restyle order v1, section 3: one segment per checkpoint, coloured as its row's mark.
 * Another drawing of the checklist's state, nothing more: no number, and hidden from screen
 * readers, which read the checklist itself.
 */
export function SegmentBar({ rows, count }: { rows: readonly ChecklistRowVM[] | null; count: number }) {
  const states = rows ? rows.map((r) => r.status) : Array.from({ length: count }, () => "unchecked" as const);
  return (
    <div aria-hidden="true" data-segment-bar className="flex gap-1.5">
      {states.map((s, i) => (
        <span key={i} className={`h-3.5 flex-1 rounded-full ${segment[s]}`} />
      ))}
    </div>
  );
}
