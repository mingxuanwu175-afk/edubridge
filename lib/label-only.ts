/**
 * A2 fix round 2, V1 (R13): a research plan's table where a cell holds a
 * research type's label and nothing else. Omar's plan wrote "Primary Source"
 * in the fourth column of every row and no activity anywhere; the scan never
 * told him that a label alone is not research he will do.
 *
 * Shape only, never meaning: a line counts only if it holds a tab (a pasted
 * table row). A cell (between two tabs, or from the line's start or end to a
 * tab) matches when, ignoring case and the spaces around it, it is
 *   - the label, then at most one of Source / Sources / Research / 研究 / 资料,
 *     then at most one punctuation mark ("Primary", "Primary Source",
 *     "一手研究", "Primary."), or
 *   - the label and a colon with nothing after it in the cell ("Primary:"), or
 *   - the label in brackets ("(Primary)", "（一手）").
 * A heading on a line of its own ("Primary Research" above the activities), a
 * cell that goes on after the colon ("Primary: I will interview…"), a title
 * with the label in brackets inside it, "Primary school…", "Primary and
 * secondary research…" and 「一手拿伞」 do not match.
 */
const AFTER = "(?:sources?|research|研究|资料)";
const PUNCT = "[.。,，;；!！]";

function escape(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function labelOnlyCell(text: string, shapes: readonly string[]): boolean {
  if (shapes.length === 0) return false;
  const label = `(?:${shapes.map(escape).join("|")})`;
  const cell = new RegExp(
    `^(?:${label}(?:\\s*${AFTER})?\\s*${PUNCT}?|${label}\\s*[:：]|[(（]\\s*${label}\\s*[)）])$`,
    "iu"
  );
  for (const raw0 of text.split(/\r?\n/)) {
    // R53: tabs at a line's ends are blank space, as spaces are, so a heading on its own
    // line followed by tabs ("Primary Research\t\t") is still a heading, not a table row
    const line = raw0.trim();
    if (!line.includes("\t")) continue;
    for (const raw of line.split("\t")) {
      const c = raw.trim();
      if (c.length > 0 && cell.test(c)) return true;
    }
  }
  return false;
}
