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

export function truncateInput(text: string): {
  text: string;
  truncated: boolean;
} {
  if (text.length <= INPUT_CHAR_LIMIT) return { text, truncated: false };
  return { text: text.slice(0, INPUT_CHAR_LIMIT), truncated: true };
}
