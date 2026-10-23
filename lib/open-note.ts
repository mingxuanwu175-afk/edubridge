/**
 * A2 fix round 1, U17: Omar twice answered the first-hand research question
 * with looking things up online; the card said only that "what you will do
 * yourself" was still open, and nothing told him that looking things up is
 * secondary research. A half that carries a definition line for the student
 * (student_open_note in the pack) shows it under the feedback once the
 * student has answered this checkpoint, while that half is still unlit on the
 * board. Whatever sentence the card shows above it, a "still missing" hint
 * included, the line does not depend on it. No checkpoint is named here.
 */
export function openNoteFor(
  defined: readonly { id: string; openNote?: string }[],
  board: Readonly<Record<string, string>>,
  answered: number
): string | null {
  if (answered < 1) return null;
  for (const half of defined) if (half.openNote && board[half.id] !== "present") return half.openNote;
  return null;
}

/**
 * The checkpoint the answer just sent was for: the newest entry of the
 * session's answer log. Not the active checkpoint: after a miss the server
 * picks the next "start here" by weight, so a student who chose another
 * checkpoint and missed is already pointed back at the recommended one while
 * the miss card still speaks of the answer just sent.
 */
export function lastAnsweredPoint(answers: Readonly<Record<string, readonly { at: string }[]>>): string | null {
  let newest: { id: string; at: string } | null = null;
  for (const [id, list] of Object.entries(answers)) {
    const last = list[list.length - 1];
    if (last && (newest === null || last.at > newest.at)) newest = { id, at: last.at };
  }
  return newest?.id ?? null;
}

/** The line for the miss card, for the checkpoint just answered. */
export function reviseOpenNote(
  answers: Readonly<Record<string, readonly { at: string }[]>>,
  board: Readonly<Record<string, Readonly<Record<string, string>>>>,
  rows: readonly { pointId: string; subElementsDefined: readonly { id: string; openNote?: string }[] }[]
): string | null {
  const id = lastAnsweredPoint(answers);
  const row = id === null ? undefined : rows.find((r) => r.pointId === id);
  return id === null || !row ? null : openNoteFor(row.subElementsDefined, board[id] ?? {}, (answers[id] ?? []).length);
}
