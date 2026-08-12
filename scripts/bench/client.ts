/**
 * Model bench — throwaway adapter, NOT part of the pipeline.
 *
 * Lives outside lib/ai on purpose: nothing here may be imported by the product.
 * Zero dependencies (fetch only). The key is read from the environment and
 * never logged, never written to a report, never committed.
 *
 * FAIRNESS (protocol §2). The prompts come from the REAL production builders,
 * called directly — not retyped here. The only thing this file decides is how
 * to put the same bytes on a different wire.
 */

export interface BenchCall {
  ok: boolean;
  /** the assistant's final text, or "" when the model returned none */
  text: string;
  latencyMs: number;
  status: number;
  /** transport/shape failures, recorded rather than retried */
  failure: string | null;
  usage: Record<string, unknown> | null;
  finishReason: string | null;
  /** DeepSeek returns its chain separately; recorded, never parsed as output */
  reasoningChars: number;
}

const ENDPOINT = "https://api.deepseek.com/chat/completions";

/**
 * ZERO ADAPTATION (protocol §2.2). One request shape for both candidates, with
 * no prompt coaxing, no format nagging, no repair retries. What the model does
 * with our existing protocol is the measurement.
 *
 * Two deliberate, documented departures from the Anthropic call, both forced:
 *
 *  - `response_format: json_object` instead of a JSON Schema. DeepSeek rejects
 *    `json_schema` outright (HTTP 400, "This response_format type is
 *    unavailable now"), so schema-constrained decoding does not exist on this
 *    side and the enums are not enforced by anything. That is a finding, not a
 *    workaround — see the report's §B.
 *  - `max_tokens: 8000` matches production. It has to: these are reasoning
 *    models and the chain is billed against the same budget. Measured at
 *    max_tokens 64 the entire budget went to reasoning and `content` came back
 *    empty.
 *
 * Temperature and the other sampling knobs are left unset, exactly as the
 * production Anthropic call leaves them (sending them is a 400 there).
 */
export async function callDeepSeek(
  model: string,
  systemPrompt: string,
  userPrompt: string,
  timeoutMs = 120_000
): Promise<BenchCall> {
  const key = process.env.DEEPSEEK_API_KEY;
  if (!key) throw new Error("DEEPSEEK_API_KEY missing");

  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        response_format: { type: "json_object" },
        max_tokens: 8000,
      }),
      signal: controller.signal,
    });
    if (!res.ok) {
      const body = await res.text();
      return {
        ok: false,
        text: "",
        latencyMs: Date.now() - started,
        status: res.status,
        failure: `http_${res.status}: ${body.slice(0, 200)}`,
        usage: null,
        finishReason: null,
        reasoningChars: 0,
      };
    }
    const json = (await res.json()) as {
      choices?: { message?: { content?: string; reasoning_content?: string }; finish_reason?: string }[];
      usage?: Record<string, unknown>;
    };
    // Timed after the BODY is read, not after the headers: the generation is
    // still streaming when fetch resolves, and stopping the clock there
    // reported 278ms for a call that took most of a minute.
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
      reasoningChars: (choice?.message?.reasoning_content ?? "").length,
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
      reasoningChars: 0,
    };
  } finally {
    clearTimeout(timer);
  }
}

/** The model may fence its JSON; we unwrap, we do not repair. */
export function extractJson(text: string): { value: unknown; error: string | null } {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const body = (fenced ? fenced[1] : text).trim();
  try {
    return { value: JSON.parse(body), error: null };
  } catch (e) {
    return { value: null, error: `json_parse: ${(e as Error).message.slice(0, 120)}` };
  }
}
