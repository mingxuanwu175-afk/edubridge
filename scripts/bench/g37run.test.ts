import { describe, expect, it } from "vitest";
import { getContentPack } from "@/content/registry";
import { buildSystemPrompt, buildUserPrompt } from "@/lib/ai/prompt";
import { buildVerdictJsonSchema, buildVerdictSchema } from "@/lib/ai/schema";
import { runRules } from "@/lib/rules/engine";
import { mergeVerdicts } from "@/lib/merge";
import { FIXTURES } from "../../test/fixtures/student-samples";
import { loadEnvLocal } from "../../test/helpers/env";
import { callGemini, toOpenApiSchema } from "./gemini";
import { BenchStore } from "./store";

/**
 * Gemini scan bench. Same protocol as the DeepSeek round: real builders, zero
 * adaptation, checkpointed per call.
 *
 * Two documented differences, both forced by the vendor rather than chosen:
 *  - the schema is converted to Gemini's OpenAPI subset (enum survives, which
 *    is the part under test);
 *  - `thinkingBudget: 1`, because 0 is rejected with INVALID_ARGUMENT and 1 is
 *    the accepted floor. Measured: at 1 the API reports 0 thought tokens.
 *
 * Free tier: a fixed pause between calls, and a rate-limit response is waited
 * out rather than counted as a failure (architect's instruction).
 */

loadEnvLocal();
const enabled = process.env.RUN_BENCH === "1";
const MODEL = "gemini-3.7-flash";
const RUNS = 3;
const POINTS = ["persona", "problem", "context", "justification", "evidence"] as const;
const PAUSE_MS = 0; // pacing lives in the adapter now (20/min window)

const pack = getContentPack("A1")!;

function classifySpanFailure(span: string, text: string): "rewrite" | "spelling" | "spliced" | "absent" {
  const norm = (s: string) => s.toLowerCase().replace(/[‘’“”]/g, "'").replace(/\s+/g, " ").trim();
  if (norm(text).includes(norm(span))) return "spelling";
  const words = span.trim().split(/\s+/);
  if (words.length >= 4) {
    const head = words.slice(0, Math.ceil(words.length / 2)).join(" ");
    const tail = words.slice(Math.ceil(words.length / 2)).join(" ");
    if (norm(text).includes(norm(head)) && norm(text).includes(norm(tail))) return "spliced";
  }
  const kept = words.filter((w) => w.length > 3 && norm(text).includes(norm(w))).length;
  return kept >= Math.max(2, Math.floor(words.length / 3)) ? "rewrite" : "absent";
}

describe.skipIf(!enabled)("gemini 3.7 scan bench", () => {
  it("17 fixtures x 3 runs", { timeout: 120 * 60 * 1000 }, async () => {
    const store = new BenchStore("bench-scan-gemini37");
    if (store.resumedFrom > 0) console.log(`resuming — ${store.resumedFrom} on disk`);
    const system = buildSystemPrompt(pack.criterion);
    const schema = toOpenApiSchema(buildVerdictJsonSchema(pack.criterion)) as Record<string, unknown>;
    const zod = buildVerdictSchema(pack.criterion);

    for (let run = 1; run <= RUNS; run++) {
      for (const f of FIXTURES) {
        const key = `${MODEL}|${run}|${f.id}`;
        if (store.has(key)) continue;
        const user = buildUserPrompt(f.text, []);

        // Rate limiting is not a model failure: wait it out, up to three times.
        let res = await callGemini(MODEL, system, user, { schema, thinkingBudget: 0 });
        // A rate limit is not a failure (architect's instruction): wait the
        // amount the SERVER named and try again. Generous cap, because the
        // only cost of waiting is time, while giving up costs a data point.
        let rateLimitWaits = 0;
        while (res.status === 429 && rateLimitWaits < 4) {
          rateLimitWaits++;
          // Cap the honoured delay: a 59s ask on a rolling window means 'later',
          // not 'a full minute of this process doing nothing but sleeping'.
          await new Promise((r) => setTimeout(r, Math.min(res.retryAfterMs ?? 15_000, 20_000) + 500));
          res = await callGemini(MODEL, system, user, { schema, thinkingBudget: 0 });
        }

        const call = {
          model: MODEL, run, fixture: f.id,
          latencyMs: res.latencyMs, status: res.status, failure: res.failure,
          parseError: null as string | null, zodError: null as string | null,
          enumViolations: [] as string[],
          reasoningChars: res.thoughtTokens, usage: res.usage, rateLimitWaits,
        };

        let ai: unknown = null;
        if (res.ok) {
          try {
            const value = JSON.parse(res.text);
            for (const v of (value?.verdicts ?? []) as { checkpoint_id?: unknown; verdict?: unknown }[]) {
              if (!POINTS.includes(v?.checkpoint_id as (typeof POINTS)[number])) call.enumViolations.push(`checkpoint_id=${JSON.stringify(v?.checkpoint_id)}`);
              if (!["satisfied", "uncertain", "missing"].includes(String(v?.verdict))) call.enumViolations.push(`verdict=${JSON.stringify(v?.verdict)}`);
            }
            const z = zod.safeParse(value);
            if (!z.success) call.zodError = z.error.issues.slice(0, 2).map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
            else ai = z.data;
          } catch (e) {
            call.parseError = `json_parse: ${(e as Error).message.slice(0, 100)}`;
          }
        }

        const cells: unknown[] = [];
        if (ai) {
          const merged = mergeVerdicts({ pack, rules: runRules(pack.criterion, f.text), ai: ai as never, studentText: f.text, knownStatuses: {} });
          const rawVerdicts = (ai as { verdicts: { checkpoint_id: string; verdict: string; evidence_span: string | null }[] }).verdicts;
          for (const p of POINTS) {
            const a = merged.assessments.find((x) => x.pointId === p);
            const rv = rawVerdicts.find((x) => x.checkpoint_id === p);
            const span = rv?.evidence_span ?? null;
            const verbatim = span === null ? null : f.text.includes(span);
            cells.push({
              model: MODEL, run, fixture: f.id, point: p,
              status: a?.status ?? "missing", cause: a?.cause ?? null,
              rawVerdict: rv?.verdict ?? null, rawSpan: span,
              spanVerbatim: verbatim,
              spanFailure: verbatim === false ? classifySpanFailure(span!, f.text) : null,
            });
          }
        }
        store.append({ key, call, cells }, cells.length > 0);
        await new Promise((r) => setTimeout(r, PAUSE_MS));
      }
    }
    expect(store.all().length).toBeGreaterThan(0);
  });
});
