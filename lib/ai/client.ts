import Anthropic from "@anthropic-ai/sdk";

/**
 * Singleton client. TS SDK timeout is in MILLISECONDS (CLAUDE.md trap #2):
 * 25s keeps us inside the route's maxDuration=30 with headroom for one SDK
 * retry of a transient failure.
 */
let client: Anthropic | null = null;

export function getAnthropicClient(): Anthropic {
  if (!client) {
    client = new Anthropic({
      timeout: 25_000,
      maxRetries: 1,
    });
  }
  return client;
}

export function analysisModel(): string {
  return process.env.ANALYSIS_MODEL ?? "claude-sonnet-5";
}
