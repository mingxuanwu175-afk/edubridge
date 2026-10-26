import { INPUT_CHAR_LIMIT } from "./limits";
import { fillTemplate } from "./viewmodel";

/**
 * A2 fix round 1, U14: where a scan of this draft stops, quoted from the draft
 * itself. Kai pasted a whole Criterion A of more than 10,000 characters; the
 * notice spoke only of "the first 4,000", and he could not tell that the scan
 * would stop in the middle of his research plan table.
 *
 * The cut is the route's: the first `limit` UTF-16 code units, the board's own
 * cap (lib/limits.ts inputCharLimit; 4,000 unless the board declares one),
 * less a lone high surrogate left by cutting a pair in two. Runs of whitespace
 * (tabs, line breaks) become one space; the quote is the last six
 * space-separated words or, where the last 30 characters hold no space (mostly
 * Chinese), the last 12 characters, with an ellipsis in front.
 */
export function scanTail(text: string, limit = INPUT_CHAR_LIMIT): string {
  let cut = text.slice(0, limit);
  const last = cut.charCodeAt(cut.length - 1);
  if (last >= 0xd800 && last <= 0xdbff) cut = cut.slice(0, -1);
  const flat = cut.replace(/\s+/g, " ").trimEnd();
  const chars = Array.from(flat);
  if (!chars.slice(-30).includes(" ")) return `…${chars.slice(-12).join("")}`;
  return `…${flat.split(" ").slice(-6).join(" ")}`;
}

/** The paste screen's line on a board that declares one: none until the draft is over the limit (the board's, A2 fix round 2). */
export function truncationLine(template: string, draft: string, limit: number = INPUT_CHAR_LIMIT): string | null {
  return draft.length > limit ? fillTemplate(template, { tail: scanTail(draft, limit) }) : null;
}
