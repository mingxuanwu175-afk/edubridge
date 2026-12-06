import { appendFileSync, mkdirSync } from "node:fs";
import { dirname, relative } from "node:path";
import { AsyncLocalStorage } from "node:async_hooks";
import { execFileSync } from "node:child_process";
import { expect } from "vitest";
import { loadEnvLocal } from "../../test/helpers/env";
import { getAnthropicClient } from "@/lib/ai/client";
import { analysisModel } from "@/lib/env";
import { verificationSession, assertNoCredential, VerificationHalt } from "../verification/session";
import { createHash } from "node:crypto";

/**
 * The 2026-09 model bench's meter (docs/model_bench_2026-09.md). A vitest setup
 * file, used only by scripts/bench/anthropic.vitest.config.ts: the production
 * battle runners and the entrance checks run unchanged, and every model call
 * they make through the production client is recorded here, one JSONL line
 * each, appended before the next call fires.
 *
 * What the runners do not keep and the order needs:
 *  - latency to the parsed BODY (the clock stops after `await create()`; the
 *    SDK's own timings stop at the headers — a past bench defect);
 *  - every HTTP attempt inside one create() — SDK retries, 429s, 5xx — through
 *    a fetch wrapper, so a retried timeout cannot pass for one slow success;
 *  - the model that actually answered (response.model), not only the one asked;
 *  - usage (tokens, thinking included) and stop_reason;
 *  - whether effort was sent.
 *
 * Haiku 4.5 rejects `output_config.effort` with a 400, and production sends it
 * on every call. The 2026-09 order said the bench path does not send it for that
 * model, so this wrapper removes that one key for claude-haiku-4-5* and records
 * effortSent=false; every other model's request is passed through untouched.
 * Only Haiku 4.5: the 2026-10 entrance check of Haiku 5.5 sends effort exactly as
 * production does and inherits nothing from 4.5 (a 400 there is a stop, not an
 * adaptation).
 * Production code is not changed by the bench.
 *
 * Off unless BENCH_COLUMN is set; BENCH_METER_OUT names the JSONL file.
 */

const COLUMN = process.env.BENCH_COLUMN;
const OUT = process.env.BENCH_METER_OUT;

/**
 * One HTTP attempt; what went on the wire is read from the body itself, not from our own flag.
 * 2026-10: the effort VALUE and whether a `thinking` key was sent are read too — the
 * operating point is the value, and a model's default effort may differ from ours.
 */
type Wire = { modelOnWire: string | null; effortOnWire: boolean | null; effortValueOnWire: string | null; thinkingOnWire: boolean | null };
type Attempt = Wire & { status: number | null; ms: number; error?: string };

function onWire(init: RequestInit | undefined): Wire {
  const none = { modelOnWire: null, effortOnWire: null, effortValueOnWire: null, thinkingOnWire: null };
  if (typeof init?.body !== "string") return none;
  try {
    const b = JSON.parse(init.body) as { model?: string; output_config?: Record<string, unknown>; thinking?: unknown };
    const hasEffort = Boolean(b.output_config && "effort" in b.output_config);
    return {
      modelOnWire: b.model ?? null,
      effortOnWire: hasEffort,
      effortValueOnWire: hasEffort ? String(b.output_config!.effort) : null,
      thinkingOnWire: "thinking" in b,
    };
  } catch {
    return none;
  }
}
type Ctx = { attempts: Attempt[] };

/**
 * Which call site built the request, read from its max_tokens (lib/ai/*).
 * 2000 is shared since the A2 code order: the teacher judge, and the official
 * hint (lib/ai/answer-hint.ts, raised from 300 by the architect's ruling at
 * release). The hint is the one whose output schema requires exactly
 * ["missing"]; every other call site keeps the kind it always had.
 */
function kindOf(maxTokens: unknown, params?: Record<string, unknown>): string {
  switch (maxTokens) {
    case 8000: return "scan";
    case 4000: return "answer";
    case 2000: {
      const req = ((params?.output_config as { format?: { schema?: { required?: unknown } } })?.format?.schema?.required);
      return Array.isArray(req) && req.length === 1 && req[0] === "missing" ? "hint" : "teacher";
    }
    case 300: return "hint";
    default: return `other:${String(maxTokens)}`;
  }
}

function git(args: string[]): string {
  try {
    return execFileSync("git", args, { encoding: "utf8" }).trim();
  } catch {
    return "unknown";
  }
}

if (COLUMN) {
  if (!OUT) throw new Error("BENCH_COLUMN is set without BENCH_METER_OUT");
  // before loadEnvLocal: was the key already in the shell? (never its value)
  const keyInShell = process.env.ANTHROPIC_API_KEY !== undefined;
  loadEnvLocal();
  mkdirSync(dirname(OUT), { recursive: true });
  // The meter must never change what the runner sees: a failed append (a
  // locked file, a full disk) is reported on stderr, never thrown into the
  // promise the call site awaits — that would turn a good reply into a failure
  // and fire a paid repair call.
  const write = (rec: object) => {
    try {
      const line = JSON.stringify(rec) + "\n";
      if (verificationSession()) assertNoCredential(line);
      appendFileSync(OUT, line, "utf8");
    } catch (err) {
      if (verificationSession()) verificationSession()!.stop(err instanceof VerificationHalt ? err.category : "meter_write_failed");
      console.error(`[bench-meter] RECORD LOST (${err instanceof Error ? err.message : String(err)}):`, JSON.stringify(rec).slice(0, 300));
    }
  };

  // The SDK captures fetch when the client is built, so wrap it first.
  const als = new AsyncLocalStorage<Ctx>();
  const realFetch = globalThis.fetch;
  globalThis.fetch = (async (input: Parameters<typeof fetch>[0], init?: Parameters<typeof fetch>[1]) => {
    const ctx = als.getStore();
    const wire = onWire(init);
    const verification = ctx ? verificationSession() : null;
    const verificationAttempt = verification?.httpAttempt({ ...wire, body: typeof init?.body === "string" ? init.body : null });
    const t0 = performance.now();
    let headersRecorded = false;
    try {
      const pending = realFetch(input, init);
      verification?.announceHTTPStarted();
      const res = await pending;
      ctx?.attempts.push({ status: res.status, ms: Math.round(performance.now() - t0), ...wire });
      headersRecorded = true;
      if (verification && verificationAttempt !== undefined) {
        const chunks: Buffer[] = [];
        let readComplete = false;
        let readError: string | null = null;
        try {
          const reader = res.clone().body?.getReader();
          if (reader) for (;;) {
            const part = await reader.read();
            if (part.done) break;
            chunks.push(Buffer.from(part.value));
          }
          readComplete = true;
        } catch (error) { readError = error instanceof Error ? error.name : "Error"; }
        const bytes = Buffer.concat(chunks);
        const text = bytes.toString("utf8");
        verification.httpResponse(verificationAttempt, {
          status: res.status, readComplete, readError, bytes: bytes.length,
          sha256: createHash("sha256").update(bytes).digest("hex"),
          ...(Buffer.from(text,"utf8").equals(bytes) ? { encoding: "utf8", body: text } : { encoding: "base64", body: bytes.toString("base64") }),
        });
      }
      return res;
    } catch (err) {
      if (!headersRecorded) ctx?.attempts.push({ status: null, ms: Math.round(performance.now() - t0), ...wire, error: err instanceof Error ? err.name : "error" });
      throw err;
    }
  }) as typeof fetch;

  const client = getAnthropicClient();
  const dirty = git(["status", "--porcelain", "--", "lib", "content", "test/fixtures", "test/helpers", "app"]);
  write({
    meta: true,
    t: new Date().toISOString(),
    column: COLUMN,
    // repo-relative: an absolute path carries the machine's user name, which never enters the repo
    file: (() => {
      const p = expect.getState().testPath;
      return p ? relative(process.cwd(), p).split("\\").join("/") : null;
    })(),
    head: git(["rev-parse", "HEAD"]),
    judgmentTreeClean: dirty === "",
    analysisModel: analysisModel(),
    analysisEffortEnv: process.env.ANALYSIS_EFFORT ?? null,
    baseHost: new URL(client.baseURL).host,
    keySource: keyInShell ? "shell" : ".env.local",
  });

  const messages = client.messages;
  const original = messages.create.bind(messages) as (p: unknown, o?: unknown) => Promise<unknown>;
  (messages as unknown as { create: unknown }).create = (params: Record<string, unknown>, options?: unknown) => {
    const verification = verificationSession();
    const verificationCall = verification?.sdkRequest(params);
    const requestedModel = String(params.model);
    const oc = params.output_config as Record<string, unknown> | undefined;
    let sent = params;
    let effortSent = Boolean(oc && "effort" in oc);
    if (/^claude-haiku-4-5/.test(requestedModel) && oc && "effort" in oc) {
      const { effort: _dropped, ...rest } = oc;
      void _dropped;
      sent = { ...params, output_config: rest };
      effortSent = false;
    }
    const ctx: Ctx = { attempts: [] };
    const o = options as { timeout?: number; maxRetries?: number } | undefined;
    const base = {
      t: new Date().toISOString(),
      column: COLUMN,
      test: expect.getState().currentTestName ?? null,
      kind: kindOf(params.max_tokens, params),
      requestedModel,
      effortSent,
      // fix round 3: what the caller allowed this attempt (undefined = the client's defaults)
      timeoutSent: o?.timeout ?? null,
      maxRetriesSent: o?.maxRetries ?? null,
    };
    const t0 = performance.now();
    return als.run(ctx, () => original(sent, options)).then(
      (res) => {
        if (verification && verificationCall !== undefined) verification.sdkResponse(verificationCall, res);
        const r = res as {
          model?: string;
          stop_reason?: string;
          usage?: Record<string, unknown> & { output_tokens_details?: { thinking_tokens?: number } };
          content?: Array<{ type: string; text?: string }>;
        };
        write({
          ...base,
          ok: true,
          ms: Math.round(performance.now() - t0),
          responseModel: r.model ?? null,
          stop_reason: r.stop_reason ?? null,
          usage: {
            input: r.usage?.input_tokens ?? null,
            output: r.usage?.output_tokens ?? null,
            cacheWrite: r.usage?.cache_creation_input_tokens ?? null,
            cacheRead: r.usage?.cache_read_input_tokens ?? null,
            thinking: r.usage?.output_tokens_details?.thinking_tokens ?? null,
          },
          blocks: (r.content ?? []).map((b) => b.type),
          attempts: ctx.attempts,
        });
        return res;
      },
      (err: unknown) => {
        const e = err as { status?: number; name?: string; message?: string };
        if (verification && verificationCall !== undefined) verification.sdkError(verificationCall, { name: e?.name ?? "Error", status: e?.status ?? null });
        write({
          ...base,
          ok: false,
          ms: Math.round(performance.now() - t0),
          status: e?.status ?? null,
          error: `${e?.name ?? "Error"}: ${String(e?.message ?? err).slice(0, 200)}`,
          attempts: ctx.attempts,
        });
        throw err;
      }
    );
  };
}
