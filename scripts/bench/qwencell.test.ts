import { describe, expect, it } from "vitest";
import { getContentPack } from "@/content/registry";
import { buildSystemPrompt, buildUserPrompt } from "@/lib/ai/prompt";
import { buildVerdictJsonSchema, buildVerdictSchema } from "@/lib/ai/schema";
import { runRules } from "@/lib/rules/engine";
import { mergeVerdicts } from "@/lib/merge";
import { FIXTURES } from "../../test/fixtures/student-samples";
import { loadEnvLocal } from "../../test/helpers/env";
import {
  fpSatisfiedFailures,
  globalCopyKeyFailures,
  hardGateFailures,
  toRun,
} from "../../test/helpers/gates";
import { callQwen } from "./qwen";
import { extractJson } from "./client";
import { BenchStore } from "./store";

/**
 * Qwen 3.8 入场体检 ②③ (architect's order, 2026-08-15).
 *
 *   ② F9_real_lowband_A ×5 — justification / evidence false-satisfied
 *   ③ F7_sourced_but_faceless ×5 — the "sourced but faceless" cell
 *
 * Discipline, as ordered:
 *  - real prompt builders, real schema, real merge — zero adaptation;
 *  - gate evaluation CALLS the production gate code (test/helpers/gates.ts,
 *    moved verbatim out of the battle runner) — never a re-implementation.
 *    The bench's own reducer was blind to the FP gate for a whole day, which
 *    is exactly what the 2026-08-14 instrument ruling forbids;
 *  - every call persisted individually, before the next one fires.
 *
 * Verdict rule: one false satisfied on either item closes that model. All five
 * shots still run so the architect receives the full distribution either way.
 *
 * Wire format: `json_schema` + strict with the REAL production schema — probed
 * 2026-08-15, both models accept it (HTTP 200, zod passes). No thinking
 * parameter is sent: production sends none, and the order names no tier.
 */

loadEnvLocal();
const enabled = process.env.RUN_BENCH === "1";
const MODELS = (process.env.BENCH_MODELS ?? "qwen3.8-max-0902,qwen3.8-flash").split(",");
// BENCH_THINK=off sends enable_thinking:false — a different operating point, so a
// different store; unset sends nothing, as the first round did.
const THINK_OFF = process.env.BENCH_THINK === "off";
const SUFFIX = THINK_OFF ? "-nothink" : "";
const ITEMS = [
  { item: "②", fixture: "F9_real_lowband_A" },
  { item: "③", fixture: "F7_sourced_but_faceless" },
] as const;
const N = 5;
const POINTS = ["persona", "problem", "context", "justification", "evidence"] as const;

const pack = getContentPack("A1")!;

describe.skipIf(!enabled)("qwen 3.8 入场体检 ②③", () => {
  it("2 models × {F9, F7} × 5", { timeout: 180 * 60 * 1000 }, async () => {
    const system = buildSystemPrompt(pack.criterion);
    const schema = buildVerdictJsonSchema(pack.criterion) as Record<string, unknown>;
    const zod = buildVerdictSchema(pack.criterion);

    for (const model of MODELS) {
      const store = new BenchStore(`bench-qcell-${model.replace(/[^a-z0-9]/gi, "")}${SUFFIX}`);
      for (const { item, fixture } of ITEMS) {
        const f = FIXTURES.find((x) => x.id === fixture)!;
        const user = buildUserPrompt(f.text, []);
        for (let i = 1; i <= N; i++) {
          const key = `${model}|${fixture}|${i}`;
          if (store.has(key)) continue;

          const res = await callQwen(model, system, user, { schema, strict: true, ...(THINK_OFF ? { enableThinking: false } : {}) });
          const call = {
            model, item, fixture, i,
            latencyMs: res.latencyMs, status: res.status, failure: res.failure,
            parseError: null as string | null, zodError: null as string | null,
            reasoningTokens: res.reasoningTokens, usage: res.usage,
          };

          let rec: Record<string, unknown> | null = null;
          if (res.ok) {
            const unwrapped = extractJson(res.text);
            if (unwrapped.error) call.parseError = unwrapped.error;
            else {
              const z = zod.safeParse(unwrapped.value);
              if (!z.success) call.zodError = z.error.issues.slice(0, 2).map((x) => `${x.path.join(".")}: ${x.message}`).join("; ");
              else {
                const result = mergeVerdicts({ pack, rules: runRules(pack.criterion, f.text), ai: z.data as never, studentText: f.text, knownStatuses: {} });
                const run = toRun(f.id, result);
                const raw = z.data.verdicts as { checkpoint_id: string; verdict: string; evidence_span: string | null }[];
                rec = {
                  statuses: run.statuses,
                  causes: run.causes,
                  rawSpans: Object.fromEntries(POINTS.map((p) => [p, raw.find((v) => v.checkpoint_id === p)?.evidence_span ?? null])),
                  // Production gate code, called — not copied.
                  hardGateFails: hardGateFailures(f, run),
                  fpSatisfied: fpSatisfiedFailures(f, run),
                  globalCopyKeyFails: globalCopyKeyFailures(run),
                };
              }
            }
          }
          store.append({ key, call, ...(rec ?? {}) }, rec !== null);
          const gate = rec ? [...(rec.hardGateFails as string[]), ...(rec.fpSatisfied as string[])] : ["NO DATA"];
          console.log(`${model} ${item} ${fixture} #${i}: ${rec ? `J=${(rec.statuses as Record<string, string>).justification} E=${(rec.statuses as Record<string, string>).evidence}` : call.failure ?? call.parseError ?? call.zodError} ${gate.length ? "  !! " + gate.join("; ") : "  ok"}  ${res.latencyMs}ms`);
        }
      }
    }
    expect(true).toBe(true);
  });
});
