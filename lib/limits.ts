/**
 * Input cap (TECH_SPEC §8 / failure mode 4): a 40-page paste would let the
 * model find something for every checkpoint and return a false full pass.
 * Scoping the input is the cheap fix; making judgment smarter is the
 * expensive one.
 */
export const INPUT_CHAR_LIMIT = 1500;

export function truncateInput(text: string): {
  text: string;
  truncated: boolean;
} {
  if (text.length <= INPUT_CHAR_LIMIT) return { text, truncated: false };
  return { text: text.slice(0, INPUT_CHAR_LIMIT), truncated: true };
}
