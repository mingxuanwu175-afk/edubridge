import { cleanEnv } from "@/lib/env";

/**
 * Reasoning effort for the judgment calls, in one place because it is a
 * cache-key ingredient (J3①): the same text judged at a different effort is a
 * different judgment distribution, so replaying across efforts would be
 * unsound.
 *
 * Default "low", and this is a LATENCY decision, not a quality preference.
 *
 * Measured 2026-08-07 (J7 battle round 11), same three fixtures, wall clock:
 *   low     8.7s / 9.0s / 6.7s   (avg 8.1s)
 *   medium  5.8s / 36.7s / 8.6s  (avg 17.0s)
 * F13 at medium spent 3,049 thinking tokens against 322 at low and took
 * 36.7s — past the 25s client timeout AND past the route's maxDuration=30.
 * The most ambiguous fixture is exactly the one that blows the budget, so
 * raising effort trades a rare verdict flip for a scan that dies. Round 11
 * aborted on timeouts, not on judgment.
 *
 * Recorded because it closes a door: effort was the one variance lever that
 * touches no gate, no verdict and no explanation, and the serverless budget
 * rules it out. Override with ANALYSIS_EFFORT for experiments only.
 */
export type Effort = "low" | "medium" | "high";

export function analysisEffort(): Effort {
  const raw = cleanEnv("ANALYSIS_EFFORT");
  return raw === "low" || raw === "medium" || raw === "high" ? raw : "low";
}
