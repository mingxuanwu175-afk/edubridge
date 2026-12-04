import { normalizeForSpan } from "./rules/normalize";
import type { JudgmentRules } from "./types";

/**
 * Which part of a whole criterion does a quoted line sit under, going only by
 * the draft's own headings (A2 fix round 2, JM; R34)?
 *
 * A board whose checkpoints are judged within one part declares that part and
 * the others in judgment_rules.section_gate; a board that declares nothing never
 * meets this. The model reads "within this part" well on a whole criterion as
 * pasted and badly once an answer sits at the end, and a general prompt rule is
 * the repair this project has lost four times, so the host checks the fact it
 * can check. Unsure always means false: no heading for the board's own part, a
 * heading it cannot read, a quote it cannot find on one line. Lowering a row on
 * a guess would be a false explanation.
 */

export type SectionGate = NonNullable<JudgmentRules["section_gate"]>;
export type DraftPart = "own" | "other";

const ROMAN: Record<string, string> = { i: "1", ii: "2", iii: "3", iv: "4" };

const LABEL_CORE = String.raw`(?:criterion\s+)?([a-d])\s*[.\-]?\s*([1-4]|i{1,3}|iv)(?![a-z0-9])`;
/**
 * "A2", "A ii.", "Aii -", "Criterion A iii:" naming a part by itself: followed by
 * a separator, the end of the line or Chinese, so "A4 paper" stays a material.
 */
const PART_LABEL = new RegExp(String.raw`^${LABEL_CORE}\s*(?:$|[:：.\-–—)、]+|(?=[一-鿿]))`);
/** The same label before a name ("A3 Analysis of existing products"). */
const LABEL_BEFORE_NAME = new RegExp(String.raw`^${LABEL_CORE}\s*[:：.\-–—)、]*\s*`);
/** "Task 2", "2.", "(ii)": may stand before a part's name, but name no part themselves. */
const OTHER_LABEL = /^(?:(?:task|part|section|strand)\s*\d\s*[:：.\-–—]?\s*|\(?(?:[1-4]|i{1,3}|iv)[.)、]\s*)/;

function namesPart(afterLabel: string, names: readonly string[]): boolean {
  return names.some((name) => {
    if (!afterLabel.startsWith(name)) return false;
    // "design briefly" is not "design brief"; Chinese names need no boundary
    const next = afterLabel.charAt(name.length);
    return next === "" || !/[a-z0-9]/.test(next);
  });
}

/** The part a line's heading names: a short line of its own, never a table row or a sentence. */
export function headingPart(rawLine: string, gate: SectionGate): DraftPart | null {
  if (rawLine.includes("\t")) return null;
  const line = rawLine.trim().replace(/^[#*\s]+/, "").replace(/[*\s]+$/, "").toLowerCase();
  if (line.length < 2 || line.length > 70) return null;
  if (/[,，]/.test(line) || /[.?!。？！；;]$/.test(line)) return null;
  const label = PART_LABEL.exec(line);
  if (label) {
    const part = `${label[1]}${ROMAN[label[2]] ?? label[2]}`;
    if (gate.own_parts.includes(part)) return "own";
    if (gate.other_parts.includes(part)) return "other";
  }
  const afterLabel = line.replace(LABEL_BEFORE_NAME, "").replace(OTHER_LABEL, "");
  if (namesPart(afterLabel, gate.own_names)) return "own";
  if (namesPart(afterLabel, gate.other_names)) return "other";
  return null;
}

/**
 * True only when the draft has a heading for the board's own part AND every
 * occurrence of the quote sits under a heading naming another part.
 */
export function quoteOutsideOwnSection(text: string, span: string, gate: SectionGate): boolean {
  const norm = normalizeForSpan(span);
  if (!norm) return false;
  const lines = text.split(/\r?\n/);
  const parts = lines.map((l) => headingPart(l, gate));
  if (!parts.includes("own")) return false;
  let current: DraftPart | null = null;
  let found = false;
  for (let i = 0; i < lines.length; i++) {
    current = parts[i] ?? current;
    if (normalizeForSpan(lines[i]).includes(norm)) {
      if (current !== "other") return false;
      found = true;
    }
  }
  return found;
}

/**
 * F11 reading pictures (design §1.3): a picture sent with a scan is outside the board's
 * own part only when the slide it came from has a title that names another part. A pasted
 * picture, or a slide whose title names no part, is never outside: unsure means false,
 * as for a quote. The browser sends the title as it read it and never judges this itself
 * (invariant 1).
 */
export function imageOutsideOwnSection(origin: { kind: "slide"; heading: string | null } | { kind: "pasted" }, gate: SectionGate): boolean {
  return origin.kind === "slide" && origin.heading !== null && headingPart(origin.heading, gate) === "other";
}

/**
 * The draft as an answer-path model call is given it (the judgment call and the hint call).
 *
 * A3 FA14 (the architect's ruling, 2026-12-04). The whole draft went to the judge as
 * background, and A3's answer rule asked it to "read only the part of the draft that analyses
 * existing products". On the day it counted a product named only in the A1 part 5 times in
 * 16: one more prompt sentence that bought nothing. A board that declares
 * judgment_rules.answer_draft_own_section is now not shown the other parts at all: the lines
 * under a heading that names another part are cut, heading included. Unsure means untouched,
 * as in quoteOutsideOwnSection: with no heading for the board's own part the draft goes
 * whole, and text under no heading, or under a heading this cannot read, stays. The host's
 * own gates still read the whole draft. Every board without the switch gets the same string
 * back (test/answer-draft-own-section.test.ts holds every request of theirs to the byte).
 */
export function draftForAnswerModel(criterion: { judgment_rules: JudgmentRules }, draftText: string): string {
  const gate = criterion.judgment_rules.section_gate;
  if (criterion.judgment_rules.answer_draft_own_section !== true || !gate) return draftText;
  const lines = draftText.split(/\r?\n/);
  const parts = lines.map((l) => headingPart(l, gate));
  if (!parts.includes("own")) return draftText;
  let current: DraftPart | null = null;
  const kept: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    current = parts[i] ?? current;
    if (current !== "other") kept.push(lines[i]);
  }
  return kept.join("\n");
}
