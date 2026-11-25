import { fillTemplate } from "../viewmodel";
import type { ExpressionFlag, UiCopy } from "../types";
import { mainlyChinese } from "./segment";

/**
 * F14 (design §5.1): what the expression block shows, assembled from three sources only:
 * the fixed words (`copy`), this board's checkpoint names (`names`) and slices of the
 * snapshot the student pressed the button on. Nothing the model wrote can reach here: the
 * flags are categories and offsets, checked again below. Pure, so test/expression-*.test.ts
 * can prove every string it returns is one of the three.
 */

export interface DisplaySegment {
  text: string;
  /** 1-based number of the list item this piece belongs to, or null */
  n: number | null;
}
export interface DisplayParagraph {
  segments: DisplaySegment[];
  /** the list number of a long-paragraph flag on this paragraph, or null */
  wall: number | null;
}
export interface DisplayItem {
  n: number;
  label: string;
  excerpt: string;
  why: string;
  start: number;
  end: number;
}
export interface ExpressionView {
  paragraphs: DisplayParagraph[];
  items: DisplayItem[];
}

export const EXCERPT_MAX = 120;

/** Flags that are well formed for this snapshot: in bounds, in order, not overlapping (a long-paragraph flag may sit over sentences). */
export function validFlags(snapshot: string, flags: readonly ExpressionFlag[], names: Readonly<Record<string, string>>): ExpressionFlag[] {
  const out: ExpressionFlag[] = [];
  for (const f of flags) {
    if (!(f.start >= 0 && f.start < f.end && f.end <= snapshot.length)) continue;
    if (f.category === "point_at_end" && (f.pointId === null || !(f.pointId in names))) continue;
    if (f.category !== "point_at_end" && f.pointId !== null) continue;
    if (f.category !== "wall_of_text" && out.some((o) => o.category !== "wall_of_text" && o.start < f.end && f.start < o.end)) continue;
    out.push(f);
  }
  return out.sort((a, b) => a.start - b.start || a.end - b.end);
}

export function expressionDisplay(
  snapshot: string,
  flags: readonly ExpressionFlag[],
  copy: UiCopy["expression"],
  names: Readonly<Record<string, string>>
): ExpressionView {
  const ok = validFlags(snapshot, flags, names);
  const items: DisplayItem[] = ok.map((f, i) => {
    const cat = copy.categories[f.category];
    const name = f.pointId !== null ? names[f.pointId] : "";
    const raw = snapshot.slice(f.start, f.end);
    const why = f.category === "wall_of_text" && mainlyChinese(snapshot, f) ? copy.categories.wall_of_text.why_cjk : cat.why;
    return {
      n: i + 1,
      label: fillTemplate(cat.label, { name }),
      excerpt: raw.length > EXCERPT_MAX ? `${raw.slice(0, EXCERPT_MAX)}…` : raw,
      why: fillTemplate(why, { name }),
      start: f.start,
      end: f.end,
    };
  });

  // the read-only copy: one paragraph per line, sentence marks as pieces, long-paragraph marks as a bar
  const paragraphs: DisplayParagraph[] = [];
  let lineStart = 0;
  for (let i = 0; i <= snapshot.length; i++) {
    if (i !== snapshot.length && snapshot[i] !== "\n") continue;
    const ls = lineStart;
    const le = i;
    lineStart = i + 1;
    const wall = items.find((it) => ok[it.n - 1].category === "wall_of_text" && it.start >= ls && it.end <= le);
    const marks = items.filter((it) => ok[it.n - 1].category !== "wall_of_text" && it.start >= ls && it.end <= le);
    const segments: DisplaySegment[] = [];
    let at = ls;
    for (const m of marks) {
      if (m.start > at) segments.push({ text: snapshot.slice(at, m.start), n: null });
      segments.push({ text: snapshot.slice(m.start, m.end), n: m.n });
      at = m.end;
    }
    if (at < le) segments.push({ text: snapshot.slice(at, le), n: null });
    paragraphs.push({ segments, wall: wall?.n ?? null });
  }
  return { paragraphs, items };
}
