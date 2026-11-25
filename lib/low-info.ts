import type { ScanViewModel } from "./types";

/**
 * F8 (PRD 4.3; the architect's order, 2026-11-26): a draft too short to check (the
 * board's own short_input_bypass threshold, result mode "low_information") gets ONE
 * question, the one the view model already chose; the answer is put at the end of the
 * draft, word for word, and the whole draft is scanned again. No second question.
 */

/**
 * The answer at the end of the draft, as its own paragraph. Only line breaks are added;
 * not one character of the draft or the answer changes (red line 1). The answer is added
 * even when the draft already holds the same words: the copy says it goes at the end.
 */
export function starterDraft(draft: string, answer: string): string {
  const head = draft.replace(/\s+$/, "");
  const tail = answer.trim();
  return head ? `${head}\n\n${tail}` : tail;
}

export type LowInfoCard =
  | { variant: "ask"; priority: NonNullable<ScanViewModel["priority"]>; question: NonNullable<ScanViewModel["question"]> }
  | { variant: "after" }
  | { variant: "none" };

/**
 * Which card a short result shows. null: not a short result, the ordinary card. "ask": the
 * one question, not asked yet. "after": already asked and the draft is still short, so no
 * second question. "none": nothing to ask (every checkpoint carried or set aside).
 */
export function lowInfoCard(view: Pick<ScanViewModel, "mode" | "priority" | "question">, lowInfoAsked: boolean): LowInfoCard | null {
  if (view.mode !== "low_information") return null;
  if (lowInfoAsked) return { variant: "after" };
  if (view.priority && view.question) return { variant: "ask", priority: view.priority, question: view.question };
  return { variant: "none" };
}
