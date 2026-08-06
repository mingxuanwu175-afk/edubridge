"use client";

import type { MapNode } from "@/lib/submit";

interface Props {
  heading: string;
  center: string;
  nodes: MapNode[];
  /** jump back into the loop on an open node */
  onPick: (pointId: string) => void;
}

/**
 * P4 — the structure map. Zero AI, zero fetch: everything here is the
 * student's own quoted words plus checkpoint names, coloured by status
 * (green satisfied / amber skipped / gray open). Vertical tree on narrow
 * screens, two-column branch grid on desktop.
 */
export function StructureMap({ heading, center, nodes, onPick }: Props) {
  return (
    <section>
      <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
        {heading}
      </p>
      <div className="mt-2 rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
        <div className="rounded-lg border-2 border-blue-200 bg-blue-50/60 px-4 py-2.5 text-center text-sm font-medium text-blue-950 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-100">
          {center}
        </div>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {nodes.map((n) => {
            const satisfied = n.status === "satisfied";
            const skipped = n.status === "skipped";
            const tone = satisfied
              ? "border-green-200 bg-green-50/50 dark:border-green-900 dark:bg-green-950/30"
              : skipped
                ? "border-amber-300 bg-amber-50/50 dark:border-amber-800 dark:bg-amber-950/30"
                : "border-neutral-200 bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-800/40";
            const dot = satisfied
              ? "bg-green-600"
              : skipped
                ? "bg-amber-500"
                : "bg-neutral-400";
            return (
              <li key={n.pointId}>
                <button
                  type="button"
                  onClick={() => onPick(n.pointId)}
                  className={`w-full rounded-lg border px-3 py-2 text-left transition hover:brightness-[0.98] ${tone}`}
                >
                  <span className="flex items-center gap-2">
                    <span className={`h-2 w-2 shrink-0 rounded-full ${dot}`} />
                    <span className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                      {n.name}
                    </span>
                  </span>
                  {n.quote && (
                    <span className="mt-1 block text-xs leading-relaxed text-neutral-500">
                      “{n.quote}”
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
