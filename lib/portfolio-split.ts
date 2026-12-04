/**
 * Putting the pages of a whole portfolio under the part each belongs to (the
 * "check your whole portfolio" page). Pure functions, no content import: the strand
 * list and each strand's names arrive as plain data the server assembled, so a
 * client component using this stays criterion-blind (architecture invariant 1).
 *
 * The first step here is deterministic and goes only by the student's own
 * headings. What it cannot place is handed to one small model call
 * (lib/ai/portfolio-sort.ts); nothing it decides ever reaches a judgment: the
 * scan a part gets is built from the same text the student would have pasted
 * (lib/portfolio-run.ts).
 *
 * lib/section-gate.ts is a judgment input and is not touched. Its heading rules
 * are copied here on purpose (a heading is a short line of its own, never a table
 * row or a sentence; a name must end at a word boundary), widened only where a
 * whole portfolio needs it: strands 1-5 and v, a bracketed number, and a bare
 * "criterion b" naming a criterion without a strand.
 */

export interface StrandVocab {
  id: string;
  /** lower case; Chinese names need no word boundary */
  names: readonly string[];
  /** this tool checks the strand; absent when the caller does not say (then a two-name heading sorts by its first name) */
  scanned?: boolean;
}

/** One page of a .pptx, as lib/pptx.ts reads it (the fields this module needs). */
export interface PageIn {
  position: number;
  text: string;
  title: string | null;
  images: number;
  hidden: boolean;
}

export type UnitKind = "content" | "contents" | "divider" | "image_only";
export type DecidedBy = "heading" | "carry" | "ai" | "none";

export interface Unit {
  /** "p4" for a page, "p4.2" for its second section, "s7" for a pasted section */
  id: string;
  /** the slide number; for pasted text, the section's number */
  page: number;
  /** which section of the page, from 1; null when the page was not cut */
  segment: number | null;
  preview: string | null;
  text: string;
  images: number;
  hidden: boolean;
  kind: UnitKind;
  /** the strands this unit is preselected into: none, or one */
  selected: string[];
  decidedBy: DecidedBy;
  /** true while only the model can place this unit */
  needsAi: boolean;
  /** the criterion letter a bare "criterion b" heading named, for the model call */
  hint: string | null;
  /**
   * Persona fix round 2026-12-04b, item 7: a page that is a strand's heading and a picture and
   * nothing else, with no page after it to go under the heading. It is that part's own section.
   */
  headingPicture?: true;
}

export type SplitResult = {
  units: Unit[];
  /** blank pages left out of the table */
  blank: number;
  /** total pictures across the file */
  images: number;
};

export const MAX_UNITS = 120;
const BODY_FLOOR = 20;
const PASTE_SHORT = 40;

const ROMAN: Record<string, string> = { i: "1", ii: "2", iii: "3", iv: "4", v: "5" };

const LABEL_CORE = String.raw`(?:(?:criterion|标准|准则)\s*)?([a-d])\s*[.\-]?\s*\(?([1-5]|i{1,3}|iv|v)\)?(?![a-z0-9])`;
/** "A2", "A ii.", "Criterion A iii:", "标准 C v": a strand named by itself ("A4 paper" stays a material). */
const PART_LABEL = new RegExp(String.raw`^${LABEL_CORE}\s*(?:$|[:：.\-–—)、]+|(?=[一-鿿]))`);
/** The same label before a name ("A3 Analysis of existing products"). */
const LABEL_BEFORE_NAME = new RegExp(String.raw`^${LABEL_CORE}\s*[:：.\-–—)、]*\s*`);
/** "Task 2", "2.", "(ii)": may stand before a name, but name no strand themselves. */
const OTHER_LABEL = /^(?:(?:task|part|section|strand)\s*\d\s*[:：.\-–—]?\s*|\(?(?:[1-4]|i{1,3}|iv)[.)、]\s*)/;
/** "criterion b", "标准 B：": a criterion with no strand; what follows a separator may still name one. */
const MAJOR_ONLY = /^(?:criterion|标准|准则)\s*([a-d])\s*(?:[:：.\-–—)、]+\s*(.*))?$/;

export type LineHeading =
  | { kind: "strand"; id: string }
  | { kind: "major"; letter: string }
  /** a heading in a pasted portfolio that names no strand this tool knows ("Testing") */
  | { kind: "other" };

const UNKNOWN_HEADING_MAX_WORDS = 5;

/**
 * Persona fix round 2026-12-04, item 1: a pasted portfolio's own heading that names no known
 * strand ("Testing") was not seen as a heading, so its whole section was folded into the one
 * above and sorted with it, with nothing on the page saying so. Shape only, never meaning: a
 * short line of its own (the same test as any heading), at most five words, not a list item,
 * with a blank line above it (or the start of the text) and text directly under it.
 */
function looksLikeUnknownHeading(lines: readonly string[], i: number): boolean {
  const text = headingText(lines[i]);
  if (text === null) return false;
  if (/^(?:\d+[.)、]|[-•·*]\s)/.test(lines[i].trim())) return false;
  const words = text.split(/\s+/).filter(Boolean).length;
  if (words > UNKNOWN_HEADING_MAX_WORDS || text.length > 40) return false;
  const above = i === 0 || lines[i - 1].trim() === "";
  const below = i + 1 < lines.length && lines[i + 1].trim() !== "";
  return above && below;
}

/** The normalised heading text of a line, or null when the line cannot be a heading. */
function headingText(rawLine: string): string | null {
  if (rawLine.includes("\t")) return null;
  const line = rawLine.trim().replace(/^[#*\s]+/, "").replace(/[*\s]+$/, "").toLowerCase();
  if (line.length < 2 || line.length > 70) return null;
  if (/[,，]/.test(line) || /[.?!。？！；;]$/.test(line)) return null;
  return line;
}

function nameBoundaryOk(after: string, name: string): boolean {
  if (!after.startsWith(name)) return false;
  const next = after.charAt(name.length);
  return next === "" || !/[a-z0-9]/.test(next);
}

/** The strand whose longest name the text starts with; a tie between strands is "not recognised". */
function strandByName(after: string, vocab: readonly StrandVocab[]): string | null {
  return strandAndLength(after, vocab)?.id ?? null;
}

/** "and", "&", "+", "/", 和, 与, 及, 、 between two names in one heading */
const JOINER = /^\s*(?:and\b|&|\+|\/|和|与|及|、)\s*/;

/**
 * Persona fix round 2026-11-27, item 9: a heading that names two strands ("Final Product and
 * Modifications"). When exactly one of the two is a strand this tool checks, the section goes
 * there, so text the tool can check is not parked under a part it never opens. Both checked,
 * neither checked, or a vocabulary that does not say: the first name, as before.
 */
function preferScanned(after: string, first: { id: string; length: number }, vocab: readonly StrandVocab[]): string {
  const rest = after.slice(first.length);
  const joined = JOINER.exec(rest);
  if (!joined) return first.id;
  const second = strandByName(rest.slice(joined[0].length), vocab);
  if (!second || second === first.id) return first.id;
  const scanned = (id: string) => vocab.find((v) => v.id === id)?.scanned;
  return scanned(first.id) === false && scanned(second) === true ? second : first.id;
}

function strandAndLength(after: string, vocab: readonly StrandVocab[]): { id: string; length: number } | null {
  let best = 0;
  let found = new Set<string>();
  for (const s of vocab) {
    for (const name of s.names) {
      if (!name || !nameBoundaryOk(after, name)) continue;
      if (name.length > best) {
        best = name.length;
        found = new Set([s.id]);
      } else if (name.length === best) found.add(s.id);
    }
  }
  return found.size === 1 ? { id: [...found][0], length: best } : null;
}

/**
 * What a line's heading names: a strand, a criterion only, or nothing. In this
 * order, first hit stops: a strand label, a bare criterion, a strand's name.
 */
export function strandOfLine(rawLine: string, vocab: readonly StrandVocab[]): LineHeading | null {
  const line = headingText(rawLine);
  if (line === null) return null;
  const ids = new Set(vocab.map((s) => s.id));
  const label = PART_LABEL.exec(line);
  if (label) {
    const id = `${label[1].toUpperCase()}${ROMAN[label[2]] ?? label[2]}`;
    if (ids.has(id)) return { kind: "strand", id };
  }
  const major = MAJOR_ONLY.exec(line);
  if (major) {
    const named = major[2] ? strandByName(major[2], vocab) : null;
    if (named && named[0] === major[1].toUpperCase()) return { kind: "strand", id: named };
    return { kind: "major", letter: major[1].toUpperCase() };
  }
  const after = line.replace(LABEL_BEFORE_NAME, "").replace(OTHER_LABEL, "");
  const named = strandAndLength(after, vocab);
  return named ? { kind: "strand", id: preferScanned(after, named, vocab) } : null;
}

const nonSpace = (s: string) => s.replace(/\s+/g, "").length;

function previewOf(text: string): string | null {
  const first = text.split("\n").map((l) => l.trim()).find(Boolean) ?? null;
  if (first === null) return null;
  return first.length > 80 ? `${first.slice(0, 80)}…` : first;
}

interface RawUnit {
  id: string;
  page: number;
  segment: number | null;
  text: string;
  images: number;
  hidden: boolean;
  heading: LineHeading | null;
  kind: UnitKind | "blank";
}

/** One page cut into units: by its headings when there are two or more with a body under each. */
function cutPage(page: PageIn, vocab: readonly StrandVocab[]): RawUnit[] {
  const lines = page.text.split("\n");
  const at: Array<{ i: number; h: LineHeading }> = [];
  lines.forEach((l, i) => {
    const h = strandOfLine(l, vocab);
    if (h) at.push({ i, h });
  });
  const base = { page: page.position, images: page.images, hidden: page.hidden };
  const whole = (heading: LineHeading | null, kind: UnitKind | "blank"): RawUnit => ({ ...base, id: `p${page.position}`, segment: null, text: page.text.trim(), heading, kind });

  if (!page.text.trim()) return [whole(null, page.images > 0 ? "image_only" : "blank")];
  if (at.length === 0) return [whole(null, "content")];
  if (at.length === 1) {
    const rest = lines.filter((_, i) => i !== at[0].i).join("\n");
    return [whole(at[0].h, nonSpace(rest) < BODY_FLOOR ? "divider" : "content")];
  }
  const bodies = at.map((a, k) => nonSpace(lines.slice(a.i + 1, at[k + 1]?.i ?? lines.length).join("\n")));
  if (bodies.every((b) => b < BODY_FLOOR)) return [whole(at[0].h, "contents")];
  if (bodies.some((b) => b < BODY_FLOOR)) return [whole(at[0].h, "content")];
  return at.map((a, k) => {
    const from = k === 0 ? 0 : a.i;
    const text = lines.slice(from, at[k + 1]?.i ?? lines.length).join("\n").trim();
    return { ...base, id: `p${page.position}.${k + 1}`, segment: k + 1, text, heading: a.h, kind: "content" as const };
  });
}

/**
 * The deterministic assignment, in page order. A strand heading decides its page
 * and every page after it until the next heading ("carry"); a page with neither a
 * heading nor anything to carry is left for the model.
 */
function assign(raws: RawUnit[]): SplitResult {
  let carry: string | null = null;
  let major: string | null = null;
  const units: Unit[] = [];
  let blank = 0;
  /** the next unit after k that holds text of its own: what a heading-only page's heading would carry into */
  const nextWithText = (k: number): RawUnit | undefined => raws.slice(k + 1).find((n) => n.kind === "content" || n.kind === "divider");
  for (const [k, r] of raws.entries()) {
    if (r.kind === "blank") {
      blank++;
      continue;
    }
    const shared = { id: r.id, page: r.page, segment: r.segment, preview: previewOf(r.text), text: r.text, images: r.images, hidden: r.hidden };
    if (r.kind === "image_only" || r.kind === "contents") {
      units.push({ ...shared, kind: r.kind, selected: [], decidedBy: "none", needsAi: false, hint: null });
      continue;
    }
    if (r.heading?.kind === "strand") {
      carry = r.heading.id;
      major = r.heading.id[0];
    } else if (r.heading?.kind === "major") {
      carry = null;
      major = r.heading.letter;
    } else if (r.heading?.kind === "other") {
      // a heading that names no known strand ends the part above it, and says nothing of which
      // criterion comes next: no carry, and no hint for the sort
      carry = null;
      major = null;
    }
    if (r.kind === "divider") {
      // Persona fix round 2026-12-04b, item 7: "A heading only; the pages after it go under it"
      // was said of a page holding a strand's heading and a picture when the next page had a
      // heading of its own, so nothing went under it and the part stayed empty with no word of
      // why. Such a page is its part's own section (its heading is all the text it gives).
      const next = nextWithText(k);
      if (r.heading?.kind === "strand" && r.images > 0 && !r.hidden && (next === undefined || next.heading !== null)) {
        units.push({ ...shared, kind: "content", selected: [r.heading.id], decidedBy: "heading", needsAi: false, hint: null, headingPicture: true });
        continue;
      }
      units.push({ ...shared, kind: "divider", selected: [], decidedBy: r.heading ? "heading" : "none", needsAi: false, hint: null });
      continue;
    }
    const byHeading = r.heading?.kind === "strand";
    const strand = byHeading ? carry : r.heading ? null : carry;
    if (strand) {
      units.push({ ...shared, kind: "content", selected: r.hidden ? [] : [strand], decidedBy: byHeading ? "heading" : "carry", needsAi: false, hint: null });
    } else {
      units.push({ ...shared, kind: "content", selected: [], decidedBy: "none", needsAi: !r.hidden, hint: major });
    }
  }
  return { units, blank, images: raws.reduce((n, r) => n + (r.segment === null || r.segment === 1 ? r.images : 0), 0) };
}

/** A .pptx's pages (or any list of pages) into units and a first assignment. */
export function splitSlides(pages: readonly PageIn[], vocab: readonly StrandVocab[]): SplitResult {
  return assign(pages.flatMap((p) => cutPage(p, vocab)));
}

/**
 * Pasted text: cut at every heading it recognises; with none, by blank lines,
 * a section shorter than 40 characters joining the one after it; at most 120
 * sections, the rest joining the last.
 */
export function splitPaste(text: string, vocab: readonly StrandVocab[]): SplitResult {
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  const at: Array<{ i: number; h: LineHeading }> = [];
  lines.forEach((l, i) => {
    const h = strandOfLine(l, vocab);
    if (h) at.push({ i, h });
  });
  // Only in a paste that has headings the tool does know: there, a heading it doesn't know
  // starts its own section too, instead of being folded into the one above (item 1).
  if (at.length > 0) {
    const known = new Set(at.map((a) => a.i));
    lines.forEach((_, i) => {
      if (i > at[0].i && !known.has(i) && looksLikeUnknownHeading(lines, i)) at.push({ i, h: { kind: "other" } });
    });
    at.sort((a, b) => a.i - b.i);
  }
  const sections: Array<{ text: string; heading: LineHeading | null }> = [];
  if (at.length === 0) {
    let pending = "";
    for (const para of text.replace(/\r\n?/g, "\n").split(/\n\s*\n/)) {
      const t = para.trim();
      if (!t) continue;
      pending = pending ? `${pending}\n\n${t}` : t;
      if (nonSpace(pending) >= PASTE_SHORT) {
        sections.push({ text: pending, heading: null });
        pending = "";
      }
    }
    if (pending) {
      if (sections.length) sections[sections.length - 1].text += `\n\n${pending}`;
      else sections.push({ text: pending, heading: null });
    }
  } else {
    const pre = lines.slice(0, at[0].i).join("\n").trim();
    if (pre) sections.push({ text: pre, heading: null });
    at.forEach((a, k) => sections.push({ text: lines.slice(a.i, at[k + 1]?.i ?? lines.length).join("\n").trim(), heading: a.h }));
  }
  const capped = sections.slice(0, MAX_UNITS);
  for (const extra of sections.slice(MAX_UNITS)) capped[MAX_UNITS - 1].text += `\n\n${extra.text}`;
  return assign(capped.map((s, k) => ({ id: `s${k + 1}`, page: k + 1, segment: null, text: s.text, images: 0, hidden: false, heading: s.heading, kind: "content" as const })));
}

/**
 * What the model call receives for the units only it can place: the first five
 * non-empty lines, each cut to 120 characters, 500 in all; never the whole text.
 * Units beyond the 120th are not sent and stay "not recognised".
 */
export function sortPayload(units: readonly Unit[]): Array<{ id: string; text: string; hint: string | null }> {
  return units
    .filter((u) => u.needsAi)
    .slice(0, MAX_UNITS)
    .map((u) => {
      const head = u.text
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean)
        .slice(0, 5)
        .map((l) => l.slice(0, 120))
        .join("\n");
      return { id: u.id, text: head.slice(0, 500), hint: u.hint };
    });
}

export type SortOutcome = "none" | "uncertain" | string;

/** The model's answers laid over the units. A unit it did not answer, or answered "uncertain", stays unplaced and yellow. */
export function applySort(units: readonly Unit[], answers: Record<string, SortOutcome> | null): Unit[] {
  return units.map((u) => {
    if (!u.needsAi) return u;
    const a = answers?.[u.id];
    if (!a || a === "uncertain") return { ...u, needsAi: false, selected: [], decidedBy: "none" as const };
    if (a === "none") return { ...u, needsAi: false, selected: [], decidedBy: "ai" as const };
    return { ...u, needsAi: false, selected: [a], decidedBy: "ai" as const };
  });
}

/** The text each strand's box gets: its units in page order, a blank line between, nothing of ours added. */
export function partTexts(units: readonly Unit[], selected: Readonly<Record<string, readonly string[]>>): Record<string, string> {
  const out: Record<string, string[]> = {};
  for (const u of units) {
    if (u.kind !== "content" || !u.text.trim()) continue;
    for (const s of selected[u.id] ?? u.selected) (out[s] ??= []).push(u.text);
  }
  return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v.join("\n\n")]));
}

/** [4,5,6,8] → "4–6, 8" */
export function pageRanges(numbers: readonly number[]): string {
  const ns = [...new Set(numbers)].sort((a, b) => a - b);
  const parts: string[] = [];
  for (let i = 0; i < ns.length; ) {
    let j = i;
    while (j + 1 < ns.length && ns[j + 1] === ns[j] + 1) j++;
    parts.push(j > i ? `${ns[i]}–${ns[j]}` : `${ns[i]}`);
    i = j + 1;
  }
  return parts.join(", ");
}
