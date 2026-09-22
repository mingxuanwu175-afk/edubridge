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
