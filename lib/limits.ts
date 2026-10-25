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
 */
export const INPUT_CHAR_LIMIT = 4000;

/** `limit`: the board's own, where it has one (A2 fix round 2); the site-wide one otherwise. */
export function truncateInput(text: string, limit: number = INPUT_CHAR_LIMIT): {
  text: string;
  truncated: boolean;
} {
  if (text.length <= limit) return { text, truncated: false };
  return { text: text.slice(0, limit), truncated: true };
}
