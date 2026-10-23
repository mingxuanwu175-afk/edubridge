/**
 * A2 fix round 1, U9: where the answer box's focus may move the page.
 *
 * Testers opened the home page and landed in the middle, the title above the
 * fold: the draft box and the answer card took focus on mount, and a focus
 * scrolls its element into view. The focus on page load and on a restored
 * session must not scroll; the focus after an answer, when a new question has
 * come in, still brings that question into view, as before.
 *
 * `previous` is the card's question key the last time its effect ran (null on
 * the run right after it mounts), `current` the key now, and `studentMoved`
 * whether the student has moved the card since the page loaded (acknowledged
 * an answer's result, picked a checkpoint, set one aside). After an answer the
 * card is not on screen: the result panel takes its place, so the next
 * question arrives in a card that has just mounted, with no previous key. That
 * first run scrolls once the student has moved the card; only the first focus
 * on page load or on a restored session stays put. The same key twice (React's
 * development double-run of a mount effect) never scrolls.
 */
export function answerFocusScrolls(previous: string | null, current: string, studentMoved: boolean): boolean {
  if (previous === current) return false;
  return previous === null ? studentMoved : true;
}
