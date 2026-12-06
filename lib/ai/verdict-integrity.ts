import type { Criterion } from "@/lib/types";
import type { AiVerdict } from "./schema";

/** A missing model row is a service failure, never evidence of a student's omission. */
export function checkScanVerdictSet(criterion: Criterion, verdict: AiVerdict): boolean {
  if (verdict.criterion_id !== criterion.criterion_id || !Array.isArray(verdict.verdicts)) return false;
  const pending = new Set(criterion.checkpoints.map((checkpoint) => checkpoint.id));
  if (verdict.verdicts.length !== pending.size) return false;
  for (const row of verdict.verdicts) {
    if (!pending.delete(row?.checkpoint_id)) return false;
  }
  return pending.size === 0;
}
