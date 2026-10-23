"use client";

import type { MapNode } from "@/lib/submit";
import { ownQuoteMarks } from "@/lib/quotes";

interface Props {
  heading: string;
  root: string;
  nodes: MapNode[];
  legend: string;
  /** jump back into the loop on an open node */
  onPick: (pointId: string) => void;
  /** A2 fix round 1, U16: solid dots in the checklist's green, as on the board's checklist */
  greenDots?: boolean;
}

/**
 * S2-P3 — the structure map, as a connector tree.
 *
 * Root = the criterion (增补 H). Branches = the five checkpoints, coloured by
 * status. Leaves = the sub-element marks, read from the SAME row data the
 * checklist renders, so the two can never disagree.
 *
 * WHAT MAY APPEAR AS TEXT HERE, exhaustively:
 *   1. system words — checkpoint names, sub-element dimension labels, and the
 *      closed type vocabulary (lib/maptypes.ts);
 *   2. verbatim substrings of the student's own writing, clipped for display.
 * Nothing is composed, summarised or paraphrased. A node that rewrote the
 * student's words would be the tool authoring content (red line 1), and the
 * map is exactly where that would be easiest to do by accident.
 *
 * NEVER a count (增补 I): no "2 of 2", no totals, no percentages, no second
 * progress indicator. Marks are marks.
 *
 * Layout: horizontal tree on desktop (root left, branches right), vertical on
 * mobile. Wide content scrolls inside its own container so the page never
 * scrolls sideways.
 */
export function StructureMap({ heading, root, nodes, legend, onPick, greenDots = false }: Props) {
  return (
    <section>
      <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
        {heading}
      </p>

      <div className="mt-2 overflow-x-auto rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
        <div className="flex min-w-[18rem] flex-col gap-3 sm:flex-row sm:items-center sm:gap-0">
          {/* root */}
          <div className="shrink-0 sm:w-44">
            <div className="rounded-lg border-2 border-blue-200 bg-blue-50/60 px-3 py-2.5 text-center text-sm font-medium text-blue-950 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-100 sm:text-left">
              {root}
            </div>
          </div>

          {/* the fan of edges, drawn once for all five branches */}
          <svg
            className="hidden w-10 shrink-0 sm:block"
            // Round 4: the fan follows the node count — it was drawn for five
            // (19rem, viewBox 304, root at 152). One row is 3.8rem (60.8px).
            style={{ height: `${nodes.length * 3.8}rem` }}
            viewBox={`0 0 40 ${nodes.length * 60.8}`}
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {nodes.map((n, i) => {
              // one row is 3.8rem tall (60.8px); centre of row i
              const y = i * 60.8 + 30.4;
              const mid = (nodes.length * 60.8) / 2;
              return (
                <path
                  key={n.pointId}
                  d={`M0 ${mid} C 20 ${mid}, 20 ${y}, 40 ${y}`}
                  fill="none"
                  className="stroke-neutral-300 dark:stroke-neutral-700"
                  strokeWidth={1.5}
                />
              );
            })}
          </svg>

          {/* branches; min-w-0 lets this flex child shrink, so sm:truncate
              can clip a long quote instead of the map scrolling sideways (U5) */}
          <ul className="min-w-0 flex-1 space-y-2 sm:space-y-0">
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
              // F9: a completed checkpoint is not a target. It used to be a
              // button that jumped the student back to a question they had
              // already answered, which one persona tester read as "it undid
              // my work".
              const body = (
                  <>
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className={`h-2 w-2 shrink-0 rounded-full ${dot}`} />
                      <span className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                        {n.name}
                      </span>

                      {/* sub-element leaves — marks only, never a tally */}
                      {n.subElements.length > 0 && (
                        <span className="flex items-center gap-1">
                          {n.subElements.map((se) => (
                            <span
                              key={se.id}
                              title={se.label}
                              aria-label={se.label}
                              className={`h-1.5 w-1.5 rounded-full ${
                                se.present
                                  ? greenDots
                                    ? "bg-green-600 dark:bg-green-500"
                                    : "bg-neutral-700 dark:bg-neutral-200"
                                  : "border border-neutral-400 dark:border-neutral-500"
                              }`}
                            />
                          ))}
                        </span>
                      )}

                      {/* closed-vocabulary type labels */}
                      {n.typeLabels.map((label) => (
                        <span
                          key={label}
                          className="rounded border border-neutral-300 px-1.5 py-px text-[0.65rem] uppercase tracking-wide text-neutral-500 dark:border-neutral-600"
                        >
                          {label}
                        </span>
                      ))}
                    </span>

                    {n.quote && (
                      <span
                        title={n.quote}
                        className="mt-1 block text-xs leading-relaxed text-neutral-500 sm:truncate"
                      >
                        {ownQuoteMarks(n.quote) ? n.quote : `“${n.quote}”`}
                      </span>
                    )}
                  </>
              );
              return (
                <li key={n.pointId} className="sm:flex sm:h-[3.8rem] sm:items-center">
                  {satisfied ? (
                    <div className={`w-full rounded-lg border px-3 py-2 text-left ${tone}`}>{body}</div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onPick(n.pointId)}
                      className={`w-full rounded-lg border px-3 py-2 text-left transition hover:brightness-[0.98] ${tone}`}
                    >
                      {body}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <p className="mt-1.5 text-xs leading-relaxed text-neutral-500">{legend}</p>
    </section>
  );
}
