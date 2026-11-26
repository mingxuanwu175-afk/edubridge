import { normalizeText } from "../rules/normalize";
import { EXPRESSION_MAX_FLAGS } from "../request-timing";
import type { ExpressionCategory, ExpressionFlag } from "../types";
import { KNOWN_TERMS } from "./known-terms";
import { locate, normMap, type NormMap } from "./locate";
import { segment, sentenceAround, words, type Paragraph } from "./segment";

/**
 * F14 the expression layer (design §3, §4.4): the host's checks. The model only names a
 * category and copies an anchor; every flag that survives is a position in the draft the
 * host found and checked here, and the two categories a rule can decide (a long block of
 * text, the confirming sentence at a paragraph's end) are the host's alone.
 */

export interface ModelAnchor {
  category: string;
  span: string;
}
export interface Confirmed {
  pointId: string;
  quote: string;
}

const MODEL_CATS = new Set(["several_ideas", "undefined_term", "unsourced_claim", "unclear_reference"]);
/** which category keeps a place when two overlap (design §3, "重叠时") */
const PRIORITY: ExpressionCategory[] = ["point_at_end", "several_ideas", "unsourced_claim", "unclear_reference", "undefined_term"];
const PER_CATEGORY = 2;

const EXPLAINS_AFTER = /^\s*(?:\(|（|, an? |,an? | - | – | — |means\b|refers to\b|is an? \b|是指|指的是|即|也就是)/i;
const NUMBER = /\d|[一二三四五六七八九十百千万两几]\s*(?:个|位|名|次|天|年|月|周|小时|分钟|岁|本|张|件|成|倍|元|块|公斤|千克|米|厘米|%|％)|[%％]/;
const GENERIC = /\b(?:most|many|all|every|studies|research shows|experts|scientists|people)\b|大多数|大部分|很多|所有|研究|专家|数据|统计/i;
const SOURCE = /according to|\bsurvey(?:ed)?\b|\binterview(?:ed)?\b|questionnaire|\bi asked\b|\bwe asked\b|\bsource\b|http|www\.|\([^)]*\b(?:19|20)\d\d\b[^)]*\)|\[\d+\]|根据|调查|问卷|采访|访谈|来源|引自|据.{0,12}(?:报道|统计)/i;
/**
 * Persona fix round 2026-11-27, item 10: the student's own view ("I thought … not much people
 * use it") was shown as "a fact or number with no source given", because "people" is a generic
 * word. A sentence the student marks as their own view, with no number in it, is not a claim
 * about the world that needs a source. The host only ever drops a flag here.
 */
const OPINION = /\bi\s+(?:think|thought|believe|believed|feel|felt|guess|suppose)\b|\bin my (?:opinion|view)\b|我觉得|我认为|我想|我感觉|在我看来|个人认为/i;
const BACK_EN = /\b(?:it|this|that|they|them|these|those|its|their)\b/i;
const BACK_ZH = /它们?|这|那|他们|她们|其|此/;

function sentenceWords(text: string, s: { start: number; end: number }) {
  return words(text.slice(s.start, s.end));
}

function isKnownTerm(term: string): boolean {
  const t = normalizeText(term).norm;
  return KNOWN_TERMS.some((k) => normalizeText(k).norm === t);
}

/** A term explained right after it, or by the next sentence starting "<term> is / means / 是 / 指". */
function explained(text: string, paras: readonly Paragraph[], at: { start: number; end: number }): boolean {
  if (EXPLAINS_AFTER.test(text.slice(at.end, at.end + 16))) return true;
  const where = sentenceAround(paras, at.start, at.end);
  if (!where) return false;
  const next = where.para.sentences[where.index + 1];
  if (!next) return false;
  const term = normalizeText(text.slice(at.start, at.end)).norm;
  const n = normalizeText(text.slice(next.start, next.end)).norm;
  if (!n.startsWith(term)) return false;
  return /^\s*(?:is|are|means|是|指)/.test(n.slice(term.length));
}

/** A model anchor checked and widened to its sentence (or its word); null = dropped. */
export function checkAnchor(
  text: string,
  map: NormMap,
  paras: readonly Paragraph[],
  anchor: ModelAnchor,
  confirmedSpans: ReadonlyArray<{ start: number; end: number }>
): ExpressionFlag | null {
  if (!MODEL_CATS.has(anchor.category)) return null;
  const category = anchor.category as ExpressionCategory;
  const found = locate(map, anchor.span);
  if (!found.first) return null;
  if (category === "undefined_term") {
    const raw = text.slice(found.first.start, found.first.end);
    const w = words(raw);
    if (raw.trim().length < 2) return null;
    if (!(w.cjk > 0 ? w.cjk <= 12 : w.latin <= 6)) return null;
    if (isKnownTerm(raw)) return null;
    const where = sentenceAround(paras, found.first.start, found.first.end);
    if (!where || where.sentence.table || where.sentence.heading) return null;
    if (explained(text, paras, found.first)) return null;
    return { category, start: found.first.start, end: found.first.end, pointId: null };
  }
  if (found.count !== 1) return null;
  const where = sentenceAround(paras, found.first.start, found.first.end);
  if (!where || where.sentence.table || where.sentence.heading) return null;
  const s = where.sentence;
  const sentence = text.slice(s.start, s.end);
  if (category === "several_ideas") {
    const w = sentenceWords(text, s);
    if (!(w.latin >= 30 || w.cjk >= 60)) return null;
  } else if (category === "unsourced_claim") {
    if (!NUMBER.test(sentence) && !GENERIC.test(sentence)) return null;
    if (SOURCE.test(sentence)) return null;
    if (OPINION.test(sentence) && !NUMBER.test(sentence)) return null;
    if (confirmedSpans.some((c) => c.start < s.end && s.start < c.end)) return null;
  } else if (category === "unclear_reference") {
    if (!BACK_EN.test(sentence) && !BACK_ZH.test(sentence)) return null;
  }
  return { category, start: s.start, end: s.end, pointId: null };
}

/**
 * Long paragraphs with no break (design §3). The sentence shown says the paragraph "runs
 * past 150 words" (or 300 characters), so the gate is MORE than 150 / 300: at exactly 150
 * the sentence would be false. Table lines do not count.
 */
export function wallOfText(text: string, paras: readonly Paragraph[]): ExpressionFlag[] {
  const out: ExpressionFlag[] = [];
  for (const p of paras) {
    let latin = 0;
    let cjk = 0;
    for (const s of p.sentences) {
      if (s.table) continue;
      const w = words(text.slice(s.start, s.end));
      latin += w.latin;
      cjk += w.cjk;
    }
    if (cjk > latin ? cjk > 300 : latin > 150) out.push({ category: "wall_of_text", start: p.start, end: p.end, pointId: null });
  }
  return out;
}

/**
 * The confirming sentence last in its paragraph (design §3): only quotes the last scan
 * confirmed from the draft, found once in this text, in a paragraph of at least four
 * sentences, inside its last sentence and not its first.
 */
export function pointAtEnd(text: string, map: NormMap, paras: readonly Paragraph[], confirmed: readonly Confirmed[]): ExpressionFlag[] {
  const out: ExpressionFlag[] = [];
  for (const c of confirmed) {
    const found = locate(map, c.quote);
    if (found.count !== 1 || !found.first) continue;
    const where = sentenceAround(paras, found.first.start, found.first.end);
    if (!where) continue;
    const body = where.para.sentences.filter((s) => !s.table && !s.heading);
    if (body.length < 4) continue;
    const i = body.indexOf(where.sentence);
    // last in the whole paragraph too, so "the last one in its paragraph" is true as said
    if (i !== body.length - 1 || i === 0 || where.sentence !== where.para.sentences[where.para.sentences.length - 1]) continue;
    out.push({ category: "point_at_end", start: where.sentence.start, end: where.sentence.end, pointId: c.pointId });
  }
  return out;
}

/** Every flag for one draft: anchors checked, the host's two added, overlaps settled, capped, in text order. */
export function expressionFlags(text: string, anchors: readonly ModelAnchor[], confirmed: readonly Confirmed[]): { flags: ExpressionFlag[]; more: boolean } {
  const map = normMap(text);
  const paras = segment(text);
  const confirmedSpans = confirmed.map((c) => locate(map, c.quote)).filter((l) => l.count === 1 && l.first).map((l) => l.first!);
  const candidates: ExpressionFlag[] = [
    ...pointAtEnd(text, map, paras, confirmed),
    ...anchors.slice(0, 8).map((a) => checkAnchor(text, map, paras, a, confirmedSpans)).filter((f): f is ExpressionFlag => f !== null),
  ];
  const kept: ExpressionFlag[] = [];
  const perCat = new Map<string, number>();
  let more = false;
  const take = (f: ExpressionFlag) => {
    if (kept.some((k) => k.start === f.start && k.end === f.end && k.category === f.category)) return;
    if ((perCat.get(f.category) ?? 0) >= PER_CATEGORY || kept.length >= EXPRESSION_MAX_FLAGS) {
      more = true;
      return;
    }
    kept.push(f);
    perCat.set(f.category, (perCat.get(f.category) ?? 0) + 1);
  };
  for (const cat of PRIORITY) {
    for (const f of candidates.filter((c) => c.category === cat).sort((a, b) => a.start - b.start)) {
      if (kept.some((k) => k.category !== "wall_of_text" && k.start < f.end && f.start < k.end)) continue;
      take(f);
    }
  }
  for (const f of wallOfText(text, paras)) take(f);
  return { flags: kept.sort((a, b) => a.start - b.start || a.end - b.end), more };
}
