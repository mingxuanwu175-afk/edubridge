import type { ChecklistRowVM, PointStatus, ScanViewModel, UiCopy } from "./types";
import { fillTemplate } from "./viewmodel";

/**
 * Can I Submit — a PURE CLIENT function (TECH_SPEC §3): no route, no AI, no
 * network. Every string it emits is preset copy indexed by (pointId, status),
 * shipped inside the view model. It is structurally incapable of predicting
 * scores: nothing numeric goes in, only preset sentences come out.
 */

export interface SubmitRow {
  pointId: string;
  name: string;
  status: PointStatus;
  statusLabel: string;
  /** verbatim quote for shown checkpoints */
  evidenceQuote: string | null;
  /** teacher-perspective line for open checkpoints */
  perception: string | null;
  /** extra note when the student chose to skip */
  skippedNote: string | null;
}

export interface SubmitReport {
  title: string;
  framing: string;
  shown: SubmitRow[];
  open: SubmitRow[];
  /** deterministic pointer at the highest-leverage open gap, or null */
  strongerLine: string | null;
  /** shown instead of open rows when everything is satisfied */
  allClear: string | null;
}

export function buildSubmitReport(
  view: ScanViewModel,
  ui: UiCopy,
  statuses: Record<string, PointStatus>,
  priorityPointId: string | null
): SubmitReport {
  const toRow = (row: ChecklistRowVM): SubmitRow => {
    const status = statuses[row.pointId] ?? row.status;
    return {
      pointId: row.pointId,
      name: row.name,
      status,
      statusLabel: view.statusLabels[status] ?? row.statusLabel,
      evidenceQuote: status === "satisfied" ? row.evidenceQuote : null,
      perception:
        status === "satisfied"
          ? null
          : view.submitPerception?.[row.pointId] ?? null,
      skippedNote: status === "skipped" ? ui.submit.skipped_note : null,
    };
  };

  const rows = view.rows.map(toRow);
  const shown = rows.filter((r) => r.status === "satisfied");
  const open = rows.filter((r) => r.status !== "satisfied");

  // Prefer the server-computed priority when it is still an open, unskipped
  // gap; otherwise fall back to the highest-weight open gap (skips happen
  // client-side and must not leave the report pointing at a stale target).
  const candidates = rows.filter(
    (r) => r.status !== "satisfied" && r.status !== "skipped"
  );
  const priorityRow =
    candidates.find((r) => r.pointId === priorityPointId) ??
    candidates
      .slice()
      .sort(
        (a, b) =>
          (view.weightOrder ?? []).indexOf(a.pointId) -
          (view.weightOrder ?? []).indexOf(b.pointId)
      )[0];

  return {
    title: ui.submit.title,
    framing: ui.submit.framing,
    shown,
    open,
    strongerLine: priorityRow
      ? fillTemplate(ui.submit.stronger_template, { name: priorityRow.name })
      : null,
    allClear: open.length === 0 ? ui.submit.all_clear : null,
  };
}
