/**
 * Input cap (TECH_SPEC §8 / failure mode 4): a 40-page paste would let the
 * model find something for every checkpoint and return a false full pass.
 * Scoping the input is the cheap fix; making judgment smarter is the
 * expensive one.
 *
 * P1 (V1 Sprint 1): raised 1500 → 4000 so a full four-section statement fits
 * in one scan. The judgment-side insurance for the larger domain is the F15
 * long-text fixture (zero coherence downgrades + ×3 identical) in the J7
 * battle. The truncation copy in content/ui.json MUST state this same number.
 *
 * A2 fix round 2, L1 (the product owner, 2026-10-26: 「字符扩展吧 2万字」): a
 * board may declare its own cap (`input_char_limit` in its pack; A2: 20,000),
 * and its own lines then state that number (display.char_limit_note_*,
 * truncation_notice_*, draft_too_long_*). A board that declares none (A1)
 * keeps this cap and the shared lines.
 */
export const INPUT_CHAR_LIMIT = 4000;

/** The cap a scan of this board reads up to: the pack's own, or the site-wide one. */
export function inputCharLimit(criterion: { input_char_limit?: number }): number {
  return criterion.input_char_limit ?? INPUT_CHAR_LIMIT;
}

/** The draft runs past the cap: the paste screen and the Summary say so. */
export function overInputLimit(text: string, limit: number = INPUT_CHAR_LIMIT): boolean {
  return text.length > limit;
}

/** `limit`: the board's own, where it has one (A2 fix round 2); the site-wide one otherwise. */
export function truncateInput(text: string, limit: number = INPUT_CHAR_LIMIT): {
  text: string;
  truncated: boolean;
} {
  if (text.length <= limit) return { text, truncated: false };
  return { text: text.slice(0, limit), truncated: true };
}
