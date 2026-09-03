/**
 * Bench adapter #5 — Alibaba Qwen via DashScope's OpenAI-compatible surface.
 * Same throwaway status as the others: outside lib/, zero dependencies, key
 * from the environment and never logged.
 *
 * Copied from openai.ts rather than parameterising it: the two differ in the
 * token-limit spelling (DashScope takes `max_tokens`) and in where reasoning
 * is reported, and a shared adapter with vendor branches is one more place a
 * difference can hide. Timeout is 900s, not the 180s the others use: the first
 * ②③ run lost 10 of 20 calls to a 180s abort while settled calls were taking
 * 96–152s — the instrument, not the model, and the same DeepSeek lesson.
 * Whether `json_schema` + strict accepts OUR production
 * schema is a question the probe answers — OpenAI's did not.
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

const ENDPOINT = "https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions";

export interface QwenOptions {
  /** raw JSON Schema, sent as-is — the same object the production call sends */
  schema?: Record<string, unknown>;
  strict?: boolean;
  /** DashScope's thinking switch; undefined = not sent (production sends nothing) */
  enableThinking?: boolean;
  maxTokens?: number;
  timeoutMs?: number;
}

export async function callQwen(
  model: string,
  systemPrompt: string,
  userPrompt: string,
  opts: QwenOptions = {}
): Promise<BenchCall> {
  const key = process.env.QWEN_API_KEY;
  if (!key) throw new Error("QWEN_API_KEY missing");
  const { schema, strict = true, enableThinking, maxTokens = 8000, timeoutMs = 900_000 } = opts;

  const body: Record<string, unknown> = {
    model,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    max_tokens: maxTokens,
  };
  if (enableThinking !== undefined) body.enable_thinking = enableThinking;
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
      usage?: Record<string, unknown> & { completion_tokens_details?: { reasoning_tokens?: number } };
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
      reasoningTokens:
        json.usage?.completion_tokens_details?.reasoning_tokens
        ?? (choice?.message?.reasoning_content ?? "").length,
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
