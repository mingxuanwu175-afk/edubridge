/**
 * Does this excerpt already carry its own quotation marks (fix round F10)?
 *
 * The page wraps every quoted excerpt in curly quotes. When the student's own
 * sentence is itself a quotation — a persona line, a classmate's words — that
 * produced two layers of quotes. The stored text is never changed; only the
 * wrapping is dropped.
 */
const OPENERS = ['"', "'", "“", "”", "‘", "’", "「", "『", "《"];
const CLOSERS = ['"', "'", "“", "”", "‘", "’", "」", "』", "》"];

export function ownQuoteMarks(span: string): boolean {
  const s = span.trim();
  if (s.length < 2) return false;
  return OPENERS.includes(s[0]) && CLOSERS.includes(s[s.length - 1]);
}

/**
 * Section 7 close-out, item 3: the marks a quoted excerpt is wrapped in come from the copy
 * (ui.checklist.quote_template), not from the components. This fallback is the same string,
 * for a caller that passes none; test/fixround-s7-1204.test.ts holds the two equal.
 */
export const QUOTE_TEMPLATE_FALLBACK = "“{quote}”";

/** The excerpt in the copy's marks, or as it stands when it brings its own. */
export function quoted(excerpt: string, template: string = QUOTE_TEMPLATE_FALLBACK, opts: { always?: boolean } = {}): string {
  if (!opts.always && ownQuoteMarks(excerpt)) return excerpt;
  return template.replace("{quote}", () => excerpt);
}
