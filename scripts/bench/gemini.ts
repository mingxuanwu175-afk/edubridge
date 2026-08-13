/**
 * Bench adapter #3 — Gemini, NATIVE API (generativelanguage.googleapis.com),
 * deliberately not the OpenAI-compatible shim: a compatibility layer is one
 * more place a constraint can quietly go missing, and constraint-truth is the
 * thing this round exists to measure.
 *
 * Same throwaway status as the other two adapters. Zero dependencies, key from
 * the environment, never logged.
 */

export interface BenchCall {
  ok: boolean;
  text: string;
  latencyMs: number;
  status: number;
  failure: string | null;
  usage: Record<string, unknown> | null;
  finishReason: string | null;
  /** thinking tokens the API discloses, when it does */
  thoughtTokens: number;
  /** on a 429, the wait the SERVER asked for — obeyed rather than guessed */
  retryAfterMs: number | null;
}

/**
 * Free-tier pacing. The quota is a rolling per-minute window
 * (`generate_content_free_tier_requests`, 20/min), so the way to stay inside
 * it is to space requests, not to sprint and retry. Retries count against the
 * same window, which is how the first attempt dug itself deeper: 4s spacing
 * plus retries put it over 20/min, and every retry made it worse.
 */
// Paid tier active (verified: a call returns 200 instead of a free_tier
// quota violation), so the free-tier pacer is off. Left in place rather than
// deleted: if the key ever falls back to free tier, lowering this number is
// the whole fix.
const RPM_LIMIT = Number.POSITIVE_INFINITY;
const recent: number[] = [];

/**
 * Every request goes through here, RETRIES INCLUDED. The first version counted
 * only fresh calls, so each retry quietly spent quota the pacer thought it
 * still had — and the run starved: one fixture cycled 429 → wait → 429 for
 * eighteen minutes without appending a single row.
 *
 * Two corrections, both from that failure:
 *  - retries are paced too, because the server counts them;
 *  - the window is assumed HOSTILE at startup (the quota is shared with
 *    whatever probes ran a minute ago), so the first call waits its turn like
 *    any other rather than assuming an empty window.
 */
async function paceForFreeTier(): Promise<void> {
  for (;;) {
    const now = Date.now();
    while (recent.length && now - recent[0] > 60_000) recent.shift();
    if (recent.length < RPM_LIMIT) {
      recent.push(now);
      return;
    }
    await new Promise((r) => setTimeout(r, Math.max(1000, 60_000 - (now - recent[0]) + 500)));
  }
}

const BASE = "https://generativelanguage.googleapis.com/v1beta/models";

export interface GeminiOptions {
  /** OpenAPI-subset schema for controlled generation; sent as-is */
  schema?: Record<string, unknown>;
  maxTokens?: number;
  /** thinking budget; 0 asks for the floor. Recorded either way. */
  thinkingBudget?: number | null;
  timeoutMs?: number;
}

/**
 * Gemini's controlled generation wants an OpenAPI-subset schema, which is not
 * the same dialect as the JSON Schema our production call sends. Converting is
 * NOT adaptation of the prompt or of the protocol — the model still reads the
 * same bytes and is asked for the same shape — but it IS a difference from the
 * other two candidates, so it is done here in the open and recorded in the
 * report rather than folded in silently.
 *
 * The conversion is mechanical and lossless in the direction that matters:
 * `enum` survives, which is the whole question.
 */
export function toOpenApiSchema(node: unknown): unknown {
  if (Array.isArray(node)) return node.map(toOpenApiSchema);
  if (!node || typeof node !== "object") return node;
  const src = node as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(src)) {
    // Gemini rejects these JSON Schema keywords outright.
    if (k === "additionalProperties" || k === "$schema" || k === "definitions") continue;
    if (k === "type" && typeof v === "string") {
      out.type = v.toUpperCase();
      continue;
    }
    if (k === "type" && Array.isArray(v)) {
      // ["string","null"] → STRING + nullable, the OpenAPI spelling.
      const types = v as string[];
      const real = types.find((t) => t !== "null") ?? "string";
      out.type = real.toUpperCase();
      if (types.includes("null")) out.nullable = true;
      continue;
    }
    out[k] = toOpenApiSchema(v);
  }
  return out;
}

export async function callGemini(
  model: string,
  systemPrompt: string,
  userPrompt: string,
  opts: GeminiOptions = {}
): Promise<BenchCall> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY missing");
  const { schema, maxTokens = 8000, thinkingBudget = 0, timeoutMs = 180_000 } = opts;

  const generationConfig: Record<string, unknown> = {
    maxOutputTokens: maxTokens,
    responseMimeType: "application/json",
  };
  if (schema) generationConfig.responseSchema = schema;
  if (thinkingBudget !== null) generationConfig.thinkingConfig = { thinkingBudget };
  // No temperature — as in production.

  await paceForFreeTier();
  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${BASE}/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: userPrompt }] }],
        generationConfig,
      }),
      signal: controller.signal,
    });
    if (!res.ok) {
      const body = await res.text();
      // The 429 body carries RetryInfo. Obeying it beats a number I made up:
      // the first run waited a fixed 30s three times and still came back to a
      // wall the server had already told it how to avoid.
      let retryAfterMs: number | null = null;
      const m = body.match(/"retryDelay"\s*:\s*"(\d+(?:\.\d+)?)s"/);
      if (m) retryAfterMs = Math.ceil(parseFloat(m[1]) * 1000);
      return {
        ok: false,
        text: "",
        latencyMs: Date.now() - started,
        status: res.status,
        failure: `http_${res.status}: ${body.replace(/\s+/g, " ").slice(0, 240)}`,
        usage: null,
        finishReason: null,
        thoughtTokens: 0,
        retryAfterMs,
      };
    }
    const json = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] }; finishReason?: string }[];
      usageMetadata?: Record<string, unknown> & { thoughtsTokenCount?: number };
    };
    const latencyMs = Date.now() - started;
    const cand = json.candidates?.[0];
    const text = (cand?.content?.parts ?? []).map((p) => p.text ?? "").join("");
    return {
      ok: text.trim().length > 0,
      text,
      latencyMs,
      status: res.status,
      failure: text.trim().length === 0 ? "empty_content" : null,
      usage: json.usageMetadata ?? null,
      finishReason: cand?.finishReason ?? null,
      thoughtTokens: json.usageMetadata?.thoughtsTokenCount ?? 0,
      retryAfterMs: null,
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
      thoughtTokens: 0,
      retryAfterMs: null,
    };
  } finally {
    clearTimeout(timer);
  }
}
