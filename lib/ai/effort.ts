import { cleanEnv } from "@/lib/env";

/**
 * Reasoning effort for the judgment calls, in one place because it is a
 * cache-key ingredient (J3①): the same text judged at a different effort is a
 * different judgment distribution, so replaying across efforts would be
 * unsound.
 *
 * Default "medium" (J7 battle, 2026-08-07): measured over 10 battles at
 * "low", 17 of 85 verdict points flipped across runs on borderline texts —
 * two of them under hard gates. Effort is the one structural lever for that
 * variance that does not touch a gate, a verdict, or an explanation.
 * Override with ANALYSIS_EFFORT for experiments.
 */
export type Effort = "low" | "medium" | "high";

export function analysisEffort(): Effort {
  const raw = cleanEnv("ANALYSIS_EFFORT");
  return raw === "low" || raw === "medium" || raw === "high" ? raw : "medium";
}
