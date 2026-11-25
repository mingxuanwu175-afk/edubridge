import type { ChecklistRowVM, PointStatus, ScanViewModel } from "./types";
import type { BoardState, CellState, HomeBoardVM } from "./home";
import { fillTemplate } from "./viewmodel";

/**
 * F10 (PRD 4.4; the architect's order, 2026-11-26): the checklist saved as a picture, drawn in
 * the browser. Pure, so what the picture can hold is decided here and tested: checkpoint
 * names, the checklist marks, each board's own count sentence and the "not your teacher's"
 * line. The inputs are narrowed types that carry no quote, rationale, dot, draft or answer,
 * and every field is copied by name (never spread), so a student's words cannot reach a
 * picture. The home picture never adds boards together.
 */

export type Mark = "done" | "skipped" | "open" | CellState;

export interface ImageRow {
  /** a board id on the home picture; absent on a board picture */
  lead?: string;
  name: string;
  marks: Mark[];
  label: string;
}

export interface ProgressImageModel {
  heading: string;
  title: string;
  count: { text: string; satisfied: number; total: number } | null;
  rows: ImageRow[];
  legend: { mark: Mark; text: string }[];
  footer: string;
}

type BoardViewIn = Pick<ScanViewModel, "title" | "satisfiedCount" | "totalCount" | "mode" | "degraded"> & {
  rows: Pick<ChecklistRowVM, "name" | "status" | "statusLabel">[];
};

const markOf = (s: PointStatus): Mark => (s === "satisfied" ? "done" : s === "skipped" ? "skipped" : "open");

/** One board's picture. null on a short or a degraded result: its marks would mislead without the banner. */
export function boardImageModel(view: BoardViewIn, copy: { progressTemplate: string; footer: string }): ProgressImageModel | null {
  if (view.mode !== "full" || view.degraded) return null;
  return {
    heading: "EduBridge",
    title: view.title,
    count: {
      text: fillTemplate(copy.progressTemplate, { satisfied: String(view.satisfiedCount), total: String(view.totalCount) }),
      satisfied: view.satisfiedCount,
      total: view.totalCount,
    },
    rows: view.rows.map((r) => ({ name: r.name, marks: [markOf(r.status)], label: r.statusLabel })),
    legend: [],
    footer: copy.footer,
  };
}

/** The home picture: only boards scanned in this browser, each with its own count sentence. null when none is. */
export function homeImageModel(
  boards: readonly HomeBoardVM[],
  states: Readonly<Record<string, BoardState>>,
  lang: "en" | "zh",
  copy: { title: string; progressTemplate: string; footer: string; legend: Record<"satisfied" | "uncertain" | "missing", string> }
): ProgressImageModel | null {
  const rows: ImageRow[] = boards
    // a short draft's scan checked nothing: its empty boxes would read as "not found" (as on a board picture, left out)
    .filter((b) => b.checked && states[b.id]?.scanned && !states[b.id]?.short)
    .map((b) => {
      const s = states[b.id];
      return { lead: b.id, name: b.name[lang], marks: [...s.cells], label: fillTemplate(copy.progressTemplate, { satisfied: String(s.satisfied), total: String(s.total) }) };
    });
  if (!rows.length) return null;
  return {
    heading: "EduBridge",
    title: copy.title,
    count: null,
    rows,
    legend: (["satisfied", "uncertain", "missing"] as const).map((k) => ({ mark: k, text: copy.legend[k] })),
    footer: copy.footer,
  };
}

export type DrawOp =
  | { kind: "text"; text: string; x: number; y: number; font: string; color: string }
  | { kind: "mark"; mark: Mark; x: number; y: number; size: number }
  | { kind: "bar"; x: number; y: number; w: number; h: number; fraction: number };

export const IMAGE_WIDTH = 1080;
const PAD = 64;
const INK = "#171717";
const MUTED = "#737373";

/** Lays the picture out as draw instructions. `measure` gives a text's width in a font (canvas in the browser, a stub in tests). */
export function layoutProgressImage(
  model: ProgressImageModel,
  measure: (text: string, font: string) => number,
  family = 'system-ui, "PingFang SC", "Microsoft YaHei", sans-serif'
): { ops: DrawOp[]; height: number } {
  const f = (size: number, weight = 400) => `${weight} ${size}px ${family}`;
  const ops: DrawOp[] = [];
  const width = IMAGE_WIDTH - 2 * PAD;
  const wrap = (text: string, font: string, max: number): string[] => {
    const out: string[] = [];
    let line = "";
    // break between words, or between any two characters for text without spaces (Chinese)
    const pieces = /\s/.test(text) ? text.split(/(\s+)/) : [...text];
    for (const p of pieces) {
      if (line && measure(line + p, font) > max) {
        out.push(line.trimEnd());
        line = p.trimStart();
      } else line += p;
    }
    if (line.trim()) out.push(line.trimEnd());
    return out.length ? out : [""];
  };
  const text = (t: string, x: number, size: number, weight: number, color: string, max: number) => {
    const font = f(size, weight);
    for (const l of wrap(t, font, max)) {
      y += size * 1.35;
      ops.push({ kind: "text", text: l, x, y, font, color });
    }
  };

  let y = PAD - 8;
  text(model.heading, PAD, 26, 600, INK, width);
  y += 10;
  text(model.title, PAD, 40, 600, INK, width);
  if (model.count) {
    y += 22;
    text(model.count.text, PAD, 26, 400, INK, width);
    y += 14;
    ops.push({ kind: "bar", x: PAD, y, w: width, h: 14, fraction: model.count.total ? model.count.satisfied / model.count.total : 0 });
    y += 14;
  }
  if (model.legend.length) {
    y += 26;
    let x = PAD;
    for (const l of model.legend) {
      ops.push({ kind: "mark", mark: l.mark, x, y: y + 6, size: 22 });
      const font = f(22);
      ops.push({ kind: "text", text: l.text, x: x + 32, y: y + 24, font, color: MUTED });
      x += 32 + measure(l.text, font) + 36;
    }
    y += 30;
  }
  y += 18;
  for (const r of model.rows) {
    y += 22;
    const top = y;
    const markSize = 30;
    const markGap = 8;
    let x = PAD;
    if (r.lead) {
      ops.push({ kind: "text", text: r.lead, x, y: top + 30, font: f(28, 600), color: MUTED });
      x += 70;
    }
    const nameX = r.lead ? x : PAD + markSize + 20;
    if (!r.lead) ops.push({ kind: "mark", mark: r.marks[0], x: PAD, y: top + 6, size: markSize });
    y = top;
    text(r.name, nameX, 30, 500, INK, IMAGE_WIDTH - PAD - nameX);
    if (r.lead) {
      y += 10;
      r.marks.forEach((m, i) => ops.push({ kind: "mark", mark: m, x: nameX + i * (24 + markGap), y, size: 24 }));
      y += 24;
    }
    text(r.label, nameX, 24, 400, MUTED, IMAGE_WIDTH - PAD - nameX);
  }
  y += 40;
  text(model.footer, PAD, 22, 400, MUTED, width);
  return { ops, height: Math.ceil(y + PAD) };
}
