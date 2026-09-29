import Anthropic from "@anthropic-ai/sdk";
import { cleanEnv } from "@/lib/env";

export { analysisModel } from "@/lib/env";

/**
 * Singleton client. TS SDK timeout is in MILLISECONDS (CLAUDE.md trap #2).
 * The 25s applies to EACH attempt, and the SDK retries a timeout too, while
 * analyze.ts and answer.ts add a repair attempt of their own — so one slow call
 * can outlast the route's maxDuration=30, and then the platform ends the
 * request before the pipeline can degrade (corrected 2026-09-29; the browser's
 * wait is set against that cap in lib/request-timing.ts). The key goes through
 * cleanEnv so a BOM or stray whitespace from a dashboard paste cannot 401 us.
 */
let client: Anthropic | null = null;

export function getAnthropicClient(): Anthropic {
  if (!client) {
    client = new Anthropic({
      apiKey: cleanEnv("ANTHROPIC_API_KEY") || undefined,
      timeout: 25_000,
      maxRetries: 1,
    });
  }
  return client;
}
