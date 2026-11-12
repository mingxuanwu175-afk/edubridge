import Anthropic from "@anthropic-ai/sdk";
import { cleanEnv } from "@/lib/env";
import { MODEL_ATTEMPT_TIMEOUT_MS } from "@/lib/request-timing";

export { analysisModel } from "@/lib/env";

/**
 * Singleton client. TS SDK timeout is in MILLISECONDS (CLAUDE.md trap #2).
 * These are the defaults; the scan and the official answer override both per
 * request (lib/ai/attempts.ts): each attempt gets min(MODEL_ATTEMPT_TIMEOUT_MS, time left before
 * the request's deadline) and the one transport retry is made there, so a slow
 * model degrades the request before the route's maxDuration=30 (fix round 3).
 * The teacher calls set their own timeout and no retry. The key goes through
 * cleanEnv so a BOM or stray whitespace from a dashboard paste cannot 401 us.
 */
let client: Anthropic | null = null;

export function getAnthropicClient(): Anthropic {
  if (!client) {
    client = new Anthropic({
      apiKey: cleanEnv("ANTHROPIC_API_KEY") || undefined,
      timeout: MODEL_ATTEMPT_TIMEOUT_MS,
      maxRetries: 1,
    });
  }
  return client;
}
