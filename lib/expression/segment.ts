import { normalizeText } from "../rules/normalize";

/**
 * F14 the expression layer (design §3, §4.4): paragraphs and sentences of the draft, with
 * offsets into the ORIGINAL text, so whatever is shown is `snapshot.slice(start, end)`.
 *
 * Its own sentence split, not lib/carry.ts's: that one is judgment code and needs a space
 * after the full stop, which Chinese never has. Here a sentence ends after . ! ? 。！？
 * (a full stop between two digits, "1.5", does not end one) or at a line break.
 */

export interface Span {
  start: number;
  end: number;
}
export interface Sentence extends Span {
  /** a line with a tab: a pasted table row; never flagged, never counted */
  table: boolean;
  /** a line of its own, at most 6 words, no closing punctuation: a heading; never flagged */
  heading: boolean;
}
export interface Paragraph extends Span {
  sentences: Sentence[];
}

const END = /[.!?。！？]/;
const CLOSERS = /["'”’）)」』\]]/;

export function words(text: string): { latin: number; cjk: number } {
  const cjk = (text.match(/[一-鿿]/g) ?? []).length;
  const latin = text.replace(/[一-鿿]/g, " ").split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  return { latin, cjk };
}

function trimSpan(text: string, start: number, end: number): Span | null {
  while (start < end && /\s/.test(text[start])) start++;
  while (end > start && /\s/.test(text[end - 1])) end--;
  return end > start ? { start, end } : null;
}

/** The sentences of one line, line offsets added. */
function lineSentences(text: string, lineStart: number, lineEnd: number): Sentence[] {
  const line = text.slice(lineStart, lineEnd);
  const table = line.includes("\t");
  const out: Sentence[] = [];
  let from = lineStart;
  for (let i = lineStart; i < lineEnd; i++) {
    const c = text[i];
    if (!END.test(c)) continue;
    if (c === "." && /\d/.test(text[i - 1] ?? "") && /\d/.test(text[i + 1] ?? "")) continue;
    let j = i + 1;
    while (j < lineEnd && (END.test(text[j]) || CLOSERS.test(text[j]))) j++;
    const s = trimSpan(text, from, j);
    if (s) out.push({ ...s, table, heading: false });
    from = j;
    i = j - 1;
  }
  const rest = trimSpan(text, from, lineEnd);
  if (rest) out.push({ ...rest, table, heading: false });
  // a line of its own: at most 6 words and no closing punctuation reads as a heading
  if (!table && out.length === 1) {
    const only = text.slice(out[0].start, out[0].end);
    if (!END.test(only.trim().slice(-1)) && normalizeText(only).wordCount <= 6) out[0].heading = true;
  }
  return out;
}

/**
 * Paragraphs and their sentences. A paragraph is the text between two line breaks (design
 * §3), that is, one line: so "no line break inside" and "last in its paragraph" are true
 * of every paragraph by construction.
 */
export function segment(text: string): Paragraph[] {
  const paras: Paragraph[] = [];
  let from = 0;
  const bounds: Span[] = [];
  for (let i = 0; i <= text.length; i++) {
    if (i === text.length || text[i] === "\n") {
      bounds.push({ start: from, end: i });
      from = i + 1;
    }
  }
  for (const b of bounds) {
    const span = trimSpan(text, b.start, b.end);
    if (!span) continue;
    const sentences: Sentence[] = [];
    let ls = span.start;
    for (let i = span.start; i <= span.end; i++) {
      if (i === span.end || text[i] === "\n") {
        sentences.push(...lineSentences(text, ls, i));
        ls = i + 1;
      }
    }
    paras.push({ ...span, sentences });
  }
  return paras;
}

/** The sentence holding [start, end), or null when it crosses a sentence boundary. */
export function sentenceAround(paras: readonly Paragraph[], start: number, end: number): { para: Paragraph; sentence: Sentence; index: number } | null {
  for (const para of paras) {
    for (let i = 0; i < para.sentences.length; i++) {
      const s = para.sentences[i];
      if (start >= s.start && end <= s.end) return { para, sentence: s, index: i };
    }
  }
  return null;
}

/** True when the paragraph a flag sits in is mainly Chinese (picks the 300-character sentence). */
export function mainlyChinese(text: string, flag: { start: number; end: number }): boolean {
  const w = words(text.slice(flag.start, flag.end));
  return w.cjk > w.latin;
}
