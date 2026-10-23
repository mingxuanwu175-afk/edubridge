/**
 * A2 fix round 1, U9: where the answer box's focus may move the page.
 *
 * Testers opened the home page and landed in the middle, the title above the
 * fold: the draft box and the answer card took focus on mount, and a focus
 * scrolls its element into view. The focus on page load and on a restored
 * session must not scroll; the focus after an answer, when a new question has
 * come in, still brings that question into view, as before.
 *
 * `previous` is the card's question key the last time the effect ran (null on
 * its first run), `current` the key now. Only a change of question scrolls —
 * which also keeps React's development double-run of a mount effect (same key
 * twice) from scrolling.
 */
export function answerFocusScrolls(previous: string | null, current: string): boolean {
  return previous !== null && previous !== current;
}
