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
    <div className="rounded-2xl border-2 border-b-4 border-line bg-field p-3">
      <p className="px-1 text-sm font-extrabold uppercase tracking-wide text-muted">
        {heading}
      </p>
      <p className="mt-1 px-1 text-sm text-muted">{hint}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {open.map((r) => (
          <button
            data-tour="point"
            data-tour-point={r.pointId}
            key={r.pointId}
            type="button"
            onClick={() => onPick(r.pointId)}
            className={`rounded-full border px-3 py-1.5 text-sm transition ${
              r.pointId === activePointId
                ? "border-primary bg-info-tint text-link"
                : "border-line bg-card text-muted hover:border-primary"
            }`}
          >
            {r.name}
            {r.status === "skipped" ? " ⏭" : ""}
          </button>
        ))}
      </div>
      <span data-tour-slot="pick" style={{ display: "contents" }} />
    </div>
  );
}
