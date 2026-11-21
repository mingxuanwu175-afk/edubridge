/**
 * A model reason_code sometimes comes back as "<checkpoint id>:<code>" (D2 fire 2,
 * 2026-11-21: "evidence:artifact_reference", copying rule 7's "checkpoint: code"
 * layout), and the exact-match gate then drops a correct code. The product
 * owner agreed (2026-11-21) to strip the prefix, and only this prefix: the part
 * before the colon must be the checkpoint being judged, and what is left is
 * still checked against that checkpoint's own allowed list by the caller. Any
 * other shape comes back unchanged and fails that check as before.
 */
export function normalizeReasonCode(code: string | null, checkpointId: string): string | null {
  if (code === null) return null;
  const prefix = `${checkpointId}:`;
  return code.startsWith(prefix) ? code.slice(prefix.length) : code;
}
