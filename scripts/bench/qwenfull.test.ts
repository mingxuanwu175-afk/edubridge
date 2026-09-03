import { describe, expect, it } from "vitest";
import { getContentPack } from "@/content/registry";
import { buildSystemPrompt, buildUserPrompt } from "@/lib/ai/prompt";
import { buildVerdictJsonSchema, buildVerdictSchema } from "@/lib/ai/schema";
import { runRules } from "@/lib/rules/engine";
import { mergeVerdicts } from "@/lib/merge";
import { FIXTURES } from "../../test/fixtures/student-samples";
import { loadEnvLocal } from "../../test/helpers/env";
import { fpSatisfiedFailures, globalCopyKeyFailures, hardGateFailures, toRun } from "../../test/helpers/gates";
import { callQwen } from "./qwen";
import { extractJson } from "./client";
import { BenchStore } from "./store";

/**
 * Qwen 全量 bench (architect + product owner double-confirmed, 2026-09-04).
 * qwen3.8-max-0902 + enable_thinking:false, 17 fixtures x 3 runs — the
 * seventh column, same fixtures, same runs, same reducer as the six before it.
 *
 * Records carry the gxrun cell shape so scanstats.mjs reads score / flips /
 * span / latency at the six-column 口径 — AND, per record, the verdict of the
 * production gate code (test/helpers/gates.ts) on that run: hardGateFails,
 * fpSatisfied, globalCopyKeyFails. The seventh column's gate numbers come from
 * those persisted fields, never from a reducer's own arithmetic.
 */

loadEnvLocal();
const enabled = process.env.RUN_BENCH === "1";
const MODEL = "qwen3.8-max-0902";
const RUNS = 3;
const POINTS = ["persona", "problem", "context", "justification", "evidence"] as const;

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

describe.skipIf(!enabled)("qwen full bench — max-0902, thinking off", () => {
  it("17 fixtures x 3 runs", { timeout: 180 * 60 * 1000 }, async () => {
    const store = new BenchStore("bench-scan-qwen38max0902-nothink");
    if (store.resumedFrom > 0) console.log(`resuming — ${store.resumedFrom} on disk`);
    const system = buildSystemPrompt(pack.criterion);
    const schema = buildVerdictJsonSchema(pack.criterion) as Record<string, unknown>;
    const zod = buildVerdictSchema(pack.criterion);

    for (let run = 1; run <= RUNS; run++) {
      for (const f of FIXTURES) {
        const key = `${MODEL}-nothink|${run}|${f.id}`;
        if (store.has(key)) continue;
        const user = buildUserPrompt(f.text, []);
        const res = await callQwen(MODEL, system, user, { schema, strict: true, enableThinking: false });

        const call = {
          model: MODEL, run, fixture: f.id,
          latencyMs: res.latencyMs, status: res.status, failure: res.failure,
          parseError: null as string | null, zodError: null as string | null,
          enumViolations: [] as string[],
          reasoningChars: res.reasoningTokens, usage: res.usage,
        };

        let ai: unknown = null;
        if (res.ok) {
          const unwrapped = extractJson(res.text);
          if (unwrapped.error) call.parseError = unwrapped.error;
          else {
            const value = unwrapped.value as { verdicts?: { checkpoint_id?: unknown; verdict?: unknown }[] };
            for (const v of value?.verdicts ?? []) {
              if (!POINTS.includes(v?.checkpoint_id as (typeof POINTS)[number])) call.enumViolations.push(`checkpoint_id=${JSON.stringify(v?.checkpoint_id)}`);
              if (!["satisfied", "uncertain", "missing"].includes(String(v?.verdict))) call.enumViolations.push(`verdict=${JSON.stringify(v?.verdict)}`);
            }
            const z = zod.safeParse(value);
            if (!z.success) call.zodError = z.error.issues.slice(0, 2).map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
            else ai = z.data;
          }
        }

        const cells: unknown[] = [];
        let gates: Record<string, string[]> | null = null;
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
              rawVerdict: rv?.verdict ?? null, rawSpan: span, spanVerbatim: verbatim,
              spanFailure: verbatim === false ? classifySpanFailure(span!, f.text) : null,
            });
          }
          // Production gate code, called on this run — never re-derived later.
          const r = toRun(f.id, merged);
          gates = {
            hardGateFails: hardGateFailures(f, r),
            fpSatisfied: fpSatisfiedFailures(f, r),
            globalCopyKeyFails: globalCopyKeyFailures(r),
          };
        }
        store.append({ key, call, cells, gates }, cells.length > 0);
        const hit = gates ? [...gates.hardGateFails, ...gates.fpSatisfied, ...gates.globalCopyKeyFails] : ["NO DATA"];
        console.log(`r${run} ${f.id.padEnd(28)} ${res.latencyMs}ms ${hit.length ? "!! " + hit.join("; ") : "ok"}`);
      }
    }
    expect(store.all().length).toBeGreaterThan(0);
  });
});
