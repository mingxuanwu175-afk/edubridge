import type { ChecklistRowVM } from "@/lib/types";

interface Props {
  heading: string;
  hint: string;
  rows: ChecklistRowVM[];
  activePointId: string | null;
  onPick: (pointId: string) => void;
}

/** Secondary path: the user, not the system, decides which gap to work on. */
export function GapPicker({ heading, hint, rows, activePointId, onPick }: Props) {
  const open = rows.filter((r) => r.status !== "satisfied");
  if (open.length === 0) return null;
  return (
    <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-3 dark:border-neutral-800 dark:bg-neutral-900">
      <p className="px-1 text-xs font-semibold uppercase tracking-wide text-neutral-400">
        {heading}
      </p>
      <p className="mt-1 px-1 text-sm text-neutral-500">{hint}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {open.map((r) => (
          <button
            key={r.pointId}
            type="button"
            onClick={() => onPick(r.pointId)}
            className={`rounded-full border px-3 py-1.5 text-sm transition ${
              r.pointId === activePointId
                ? "border-blue-500 bg-blue-50 text-blue-800 dark:bg-blue-950 dark:text-blue-200"
                : "border-neutral-300 bg-white text-neutral-700 hover:border-blue-400 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-300"
            }`}
          >
            {r.name}
            {r.status === "skipped" ? " ⏭" : ""}
          </button>
        ))}
      </div>
    </div>
  );
}
