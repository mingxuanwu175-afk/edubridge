/**
 * Where an answer goes when a student presses "Insert into draft" (fix round F1).
 *
 * Four of five persona testers hit the old rule: it placed the answer at
 * `selectionStart`, which is 0 on a box nobody has clicked — so the answer
 * landed in front of the first sentence, and a caret left inside a word split
 * that word. Placement is mechanical, never composition (red line 1): the
 * answer goes in exactly as the student typed it.
 *
 * The rules here:
 *  - no caret of the student's own → the end of the draft;
 *  - otherwise → after the END of the line the caret sits in, never inside it;
 *  - always its own paragraph, and the only characters ever added are
 *    newlines, at most enough to leave one blank line;
 *  - a draft that already carries the answer verbatim is not touched again;
 *  - apart from those newlines, not one original character is added, removed
 *    or moved.
 */

export type InsertPlan =
  | { kind: "insert"; next: string; start: number; end: number }
  | { kind: "already"; start: number; end: number };

/** How many newlines the string ends with (capped at 2 — one blank line). */
function trailingNewlines(s: string): number {
  if (s.endsWith("\n\n")) return 2;
  if (s.endsWith("\n")) return 1;
  return 0;
}

/** How many newlines the string starts with (capped at 2). */
function leadingNewlines(s: string): number {
  if (s.startsWith("\n\n")) return 2;
  if (s.startsWith("\n")) return 1;
  return 0;
}

export function planInsert(draft: string, text: string, caret: number | null): InsertPlan {
  const already = draft.indexOf(text);
  if (text.length > 0 && already !== -1) {
    return { kind: "already", start: already, end: already + text.length };
  }

  // The insertion point: the end of the caret's line, or the end of the draft.
  let at = draft.length;
  if (caret !== null) {
    const clamped = Math.max(0, Math.min(caret, draft.length));
    const lineEnd = draft.indexOf("\n", clamped);
    at = lineEnd === -1 ? draft.length : lineEnd;
  }
  const before = draft.slice(0, at);
  const after = draft.slice(at);

  // Its own paragraph: a blank line on each side, counting what is there
  // already. Nothing but newlines is ever added — never a space.
  const lead = before.length === 0 ? "" : "\n".repeat(2 - trailingNewlines(before));
  const trail = after.length === 0 ? "" : "\n".repeat(2 - leadingNewlines(after));

  const start = before.length + lead.length;
  return {
    kind: "insert",
    next: `${before}${lead}${text}${trail}${after}`,
    start,
    end: start + text.length,
  };
}
