/**
 * Is a quote only a question, with no use written in it (A2 fix round 3, R49)?
 *
 * On a checkpoint about what an answer is for, the model now and then completes
 * the row on the research question itself: "How heavy does the base need to be
 * so the lamp does not tip over?" came back satisfied on 2 of 816 such verdicts,
 * wrong both times. A general prompt rule is the repair this project has lost
 * four times, so the host checks what it can check. It only ever lowers a row,
 * and a question that writes its use ("…so I can choose the LED?") is left alone,
 * by the phrases the board declares.
 */
export function isBareQuestion(span: string, useMarkers: readonly string[]): boolean {
  const quote = span.trim().toLowerCase();
  if (!/[?？]$/.test(quote)) return false;
  return !useMarkers.some((marker) => quote.includes(marker));
}
