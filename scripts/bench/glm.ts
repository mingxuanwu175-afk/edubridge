/**
 * Bench adapter #4 — Zhipu GLM (open.bigmodel.cn, OpenAI-compatible surface).
 *
 * Same throwaway status as the others: outside lib/, zero dependencies, key
 * from the environment and never logged.
 *
 * Whether structured output is real here is a question, not an assumption —
 * three vendors in, the score is Anthropic (enum silently dropped by the SDK
 * helper), DeepSeek (json_schema rejected outright), OpenAI (works, but our
 * schema does not qualify), Gemini (works, measured). GLM gets the same
 * three-question enum test rather than the benefit of the doubt.
 */

export interface BenchCall {
  ok: boolean;
  text: string;
  latencyMs: number;
  status: number;
  failure: string | null;
  usage: Record<string, unknown> | null;
  finishReason: string | null;
  reasoningTokens: number;
}

const ENDPOINT = "https://open.bigmodel.cn/api/paas/v4/chat/completions";

export interface GlmOptions {
  /** raw JSON Schema, sent as-is when the vendor accepts one */
  schema?: Record<string, unknown>;
  strict?: boolean;
  /** false asks for the lowest reasoning tier; recorded either way */
  thinking?: boolean;
  maxTokens?: number;
  timeoutMs?: number;
}

export async function callGlm(
  model: string,
  systemPrompt: string,
  userPrompt: string,
  opts: GlmOptions = {}
): Promise<BenchCall> {
  const key = process.env.GLM_API_KEY;
  if (!key) throw new Error("GLM_API_KEY missing");
  const { schema, strict = true, thinking = false, maxTokens = 8000, timeoutMs = 180_000 } = opts;

  const body: Record<string, unknown> = {
    model,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    max_tokens: maxTokens,
    // Lowest reasoning tier, per the order. Recorded in the report either way.
    thinking: { type: thinking ? "enabled" : "disabled" },
  };
  if (schema) {
    body.response_format = { type: "json_schema", json_schema: { name: "verdict", strict, schema } };
  } else {
    body.response_format = { type: "json_object" };
  }
  // No temperature — as in production.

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
        ok: false, text: "", latencyMs: Date.now() - started, status: res.status,
        failure: `http_${res.status}: ${text.replace(/\s+/g, " ").slice(0, 240)}`,
        usage: null, finishReason: null, reasoningTokens: 0,
      };
    }
    const json = (await res.json()) as {
      choices?: { message?: { content?: string; reasoning_content?: string }; finish_reason?: string }[];
      usage?: Record<string, unknown>;
    };
    // Timed after the body, for the reason the first adapter documents.
    const latencyMs = Date.now() - started;
    const choice = json.choices?.[0];
    const text = choice?.message?.content ?? "";
    return {
      ok: text.trim().length > 0,
      text, latencyMs, status: res.status,
      failure: text.trim().length === 0 ? "empty_content" : null,
      usage: json.usage ?? null,
      finishReason: choice?.finish_reason ?? null,
      reasoningTokens: (choice?.message?.reasoning_content ?? "").length,
    };
  } catch (e) {
    return {
      ok: false, text: "", latencyMs: Date.now() - started, status: 0,
      failure: `transport: ${(e as Error).name}`,
      usage: null, finishReason: null, reasoningTokens: 0,
    };
  } finally {
    clearTimeout(timer);
  }
}
