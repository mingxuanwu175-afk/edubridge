import { describe, expect, it } from "vitest";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { getContentPack } from "@/content/registry";
import { buildSystemPrompt, buildUserPrompt } from "@/lib/ai/prompt";
import { buildVerdictSchema } from "@/lib/ai/schema";
import { runRules } from "@/lib/rules/engine";
import { mergeVerdicts } from "@/lib/merge";
import { FIXTURES } from "../../test/fixtures/student-samples";
import { loadEnvLocal } from "../../test/helpers/env";
import { callDeepSeek, extractJson } from "./client";
import { BenchStore } from "./store";

/**
 * OFFLINE MODEL BENCH — measurement only.
 *
 * Not a switch, not a battle, not part of any acceptance run. Nothing here is
 * imported by the product; the production pipeline and the J7 battle runner
 * are untouched. Run explicitly:
 *
 *   RUN_BENCH=1 npx vitest run scripts/bench/run.test.ts
 *
 * Fixtures only — no real student submission ever enters this file.
 */

loadEnvLocal();
const enabled = process.env.RUN_BENCH === "1";
// Product owner ruling: pro only. flash is not measured this round.
const MODELS = ["deepseek-v4-pro"];
const RUNS = 3;
const POINTS = ["persona", "problem", "context", "justification", "evidence"] as const;

const pack = getContentPack("A1")!;

type SpanFailure = "rewrite" | "spelling" | "spliced" | "absent";

interface CellRow {
  model: string;
  run: number;
  fixture: string;
  point: string;
  status: string;
  cause: string | null;
  /** what the MODEL claimed, before any host gate touched it */
  rawVerdict: string | null;
  rawSpan: string | null;
  spanVerbatim: boolean | null;
  spanFailure: SpanFailure | null;
}

interface CallRow {
  model: string;
  run: number;
  fixture: string;
  latencyMs: number;
  status: number;
  failure: string | null;
  parseError: string | null;
  zodError: string | null;
  enumViolations: string[];
  reasoningChars: number;
  usage: Record<string, unknown> | null;
}

/** Classify HOW a claimed span failed the verbatim check. */
function classifySpanFailure(span: string, text: string): SpanFailure {
  const norm = (s: string) => s.toLowerCase().replace(/[‘’“”]/g, "'").replace(/\s+/g, " ").trim();
  if (norm(text).includes(norm(span))) return "spelling"; // only punctuation/case/space differ
  const words = span.trim().split(/\s+/);
  if (words.length >= 4) {
    const head = words.slice(0, Math.ceil(words.length / 2)).join(" ");
    const tail = words.slice(Math.ceil(words.length / 2)).join(" ");
    // both halves present but the whole is not → the model joined two places
    if (norm(text).includes(norm(head)) && norm(text).includes(norm(tail))) return "spliced";
  }
  // some content words survive → a rewrite; none do → invented outright
  const kept = words.filter((w) => w.length > 3 && norm(text).includes(norm(w))).length;
  return kept >= Math.max(2, Math.floor(words.length / 3)) ? "rewrite" : "absent";
}

describe.skipIf(!enabled)("model bench", () => {
  it(
    "runs every fixture three times per candidate",
    { timeout: 90 * 60 * 1000 },
    async () => {
      // Checkpointed: one line per call, resumable. See store.ts for why.
      const store = new BenchStore("bench-scan");
      if (store.resumedFrom > 0) {
        console.log(`resuming — ${store.resumedFrom} calls already on disk`);
      }
      const system = buildSystemPrompt(pack.criterion); // the REAL builder
      const zod = buildVerdictSchema(pack.criterion);

      for (const model of MODELS) {
        for (let run = 1; run <= RUNS; run++) {
          for (const f of FIXTURES) {
            const key = `${model}|${run}|${f.id}`;
            if (store.has(key)) continue;
            const user = buildUserPrompt(f.text, []); // the REAL builder
            const res = await callDeepSeek(model, system, user);
            const call: CallRow = {
              model,
              run,
              fixture: f.id,
              latencyMs: res.latencyMs,
              status: res.status,
              failure: res.failure,
              parseError: null,
              zodError: null,
              enumViolations: [],
              reasoningChars: res.reasoningChars,
              usage: res.usage,
            };

            let ai: unknown = null;
            if (res.ok) {
              const parsed = extractJson(res.text);
              call.parseError = parsed.error;
              if (!parsed.error) {
                // Enum integrity BEFORE zod coerces or catches anything: this
                // is the whole point of metric 4, and zod's .catch() would hide
                // exactly what we are trying to count.
                const raw = parsed.value as { verdicts?: { checkpoint_id?: unknown; verdict?: unknown }[] };
                for (const v of raw?.verdicts ?? []) {
                  if (!POINTS.includes(v?.checkpoint_id as (typeof POINTS)[number])) {
                    call.enumViolations.push(`checkpoint_id=${JSON.stringify(v?.checkpoint_id)}`);
                  }
                  if (!["satisfied", "uncertain", "missing"].includes(String(v?.verdict))) {
                    call.enumViolations.push(`verdict=${JSON.stringify(v?.verdict)}`);
                  }
                }
                const check = zod.safeParse(parsed.value);
                if (!check.success) call.zodError = check.error.issues.slice(0, 2).map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
                else ai = check.data;
              }
            }
            const rowsForCall: CellRow[] = [];

            if (!ai) {
              store.append({ key, call, cells: rowsForCall }, rowsForCall.length > 0);
              continue;
            }

            const merged = mergeVerdicts({
              pack,
              rules: runRules(pack.criterion, f.text),
              ai: ai as never,
              studentText: f.text,
              knownStatuses: {},
            });
            const rawVerdicts = (ai as { verdicts: { checkpoint_id: string; verdict: string; evidence_span: string | null }[] }).verdicts;
            for (const p of POINTS) {
              const a = merged.assessments.find((x) => x.pointId === p);
              const rv = rawVerdicts.find((x) => x.checkpoint_id === p);
              const span = rv?.evidence_span ?? null;
              // The server-side verbatim check, applied to what the model
              // claimed — the generation-1 metric.
              const verbatim = span === null ? null : f.text.includes(span);
              rowsForCall.push({
                model,
                run,
                fixture: f.id,
                point: p,
                status: a?.status ?? "missing",
                cause: a?.cause ?? null,
                rawVerdict: rv?.verdict ?? null,
                rawSpan: span,
                spanVerbatim: verbatim,
                spanFailure: verbatim === false ? classifySpanFailure(span!, f.text) : null,
              });
            }
            store.append({ key, call, cells: rowsForCall }, rowsForCall.length > 0);
          }
        }
      }

      // The aggregate file the analyser reads is now DERIVED from the log,
      // so it is correct whether this process ran everything or resumed.
      const recs = store.all();
      const calls = recs.map((r) => r.call as CallRow);
      const cells = recs.flatMap((r) => r.cells as CellRow[]);

      const dir = join(process.cwd(), "test", "results");
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, "bench-raw.json"), JSON.stringify({ cells, calls }, null, 1), "utf8");
      expect(calls.length).toBe(MODELS.length * RUNS * FIXTURES.length);
    }
  );
});
