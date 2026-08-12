/**
 * Bench adapter #2 — OpenAI. Same throwaway status as the DeepSeek one:
 * outside lib/, zero dependencies, key from the environment and never logged.
 *
 * The reason this candidate is worth measuring is that OpenAI documents
 * constrained decoding (`json_schema` with `strict: true`) — the thing DeepSeek
 * turned out not to have. Documented is not measured: Anthropic's own SDK
 * silently dropped our enums, and that lesson applies to the third vendor as
 * much as the first two. `probeStructuredOutput` below is what turns the claim
 * into a reading.
 */

export interface BenchCall {
  ok: boolean;
  text: string;
  latencyMs: number;
  status: number;
  failure: string | null;
  usage: Record<string, unknown> | null;
  finishReason: string | null;
  /** reported reasoning tokens, when the API discloses them */
  reasoningTokens: number;
}

const ENDPOINT = "https://api.openai.com/v1/chat/completions";

export interface OpenAIOptions {
  /** raw JSON Schema, sent as-is — the same object the production call sends */
  schema?: Record<string, unknown>;
  /** strict mode; recorded either way so a rejection is a finding, not a retry */
  strict?: boolean;
  maxTokens?: number;
  timeoutMs?: number;
}

export async function callOpenAI(
  model: string,
  systemPrompt: string,
  userPrompt: string,
  opts: OpenAIOptions = {}
): Promise<BenchCall> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error("OPENAI_API_KEY missing");
  const { schema, strict = true, maxTokens = 8000, timeoutMs = 180_000 } = opts;

  const body: Record<string, unknown> = {
    model,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    // Newer models reject `max_tokens`; this is the current spelling.
    max_completion_tokens: maxTokens,
  };
  if (schema) {
    body.response_format = {
      type: "json_schema",
      json_schema: { name: "verdict", strict, schema },
    };
  } else {
    body.response_format = { type: "json_object" };
  }
  // Temperature and friends are left unset, as in production.

  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!res.ok) {
      const text = await res.text();
      return {
        ok: false,
        text: "",
        latencyMs: Date.now() - started,
        status: res.status,
        failure: `http_${res.status}: ${text.replace(/\s+/g, " ").slice(0, 240)}`,
        usage: null,
        finishReason: null,
        reasoningTokens: 0,
      };
    }
    const json = (await res.json()) as {
      choices?: { message?: { content?: string }; finish_reason?: string }[];
      usage?: Record<string, unknown> & {
        completion_tokens_details?: { reasoning_tokens?: number };
      };
    };
    // Timed after the body, for the reason the DeepSeek adapter documents.
    const latencyMs = Date.now() - started;
    const choice = json.choices?.[0];
    const text = choice?.message?.content ?? "";
    return {
      ok: text.trim().length > 0,
      text,
      latencyMs,
      status: res.status,
      failure: text.trim().length === 0 ? "empty_content" : null,
      usage: json.usage ?? null,
      finishReason: choice?.finish_reason ?? null,
      reasoningTokens: json.usage?.completion_tokens_details?.reasoning_tokens ?? 0,
    };
  } catch (e) {
    return {
      ok: false,
      text: "",
      latencyMs: Date.now() - started,
      status: 0,
      failure: `transport: ${(e as Error).name}`,
      usage: null,
      finishReason: null,
      reasoningTokens: 0,
    };
  } finally {
    clearTimeout(timer);
  }
}
