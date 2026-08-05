import Anthropic from "@anthropic-ai/sdk";
import { cleanEnv } from "@/lib/env";

export { analysisModel } from "@/lib/env";

/**
 * Singleton client. TS SDK timeout is in MILLISECONDS (CLAUDE.md trap #2):
 * 25s keeps us inside the route's maxDuration=30 with headroom for one SDK
 * retry of a transient failure. The key goes through cleanEnv so a BOM or
 * stray whitespace from a dashboard paste cannot 401 us.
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
