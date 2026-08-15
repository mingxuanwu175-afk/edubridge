import { describe, expect, it } from "vitest";
import { getContentPack } from "@/content/registry";
import { buildSystemPrompt, buildUserPrompt } from "@/lib/ai/prompt";
import { buildVerdictJsonSchema, buildVerdictSchema } from "@/lib/ai/schema";
import { runRules } from "@/lib/rules/engine";
import { mergeVerdicts } from "@/lib/merge";
import { FIXTURES } from "../../test/fixtures/student-samples";
import { loadEnvLocal } from "../../test/helpers/env";
import { callGemini, toOpenApiSchema } from "./gemini";
import { callGlm } from "./glm";
import { extractJson } from "./client";
import { BenchStore } from "./store";

/**
 * ONE fixture, N independent calls — an error-RATE estimator, not a gate.
 *
 * Why this exists, stated before it runs so the result cannot be read as
 * rerun-until-green: three runs can condemn a model but cannot clear one.
 * gemini-3.6-flash was condemned on F9 by 5 wrong answers out of 8. Two
 * candidates now show 0 out of 3 on that same cell, and 0/3 is simply not the
 * same strength of evidence — at a true 20% error rate, 0/3 happens half the
 * time.
 *
 * So: N fixed at 12 BEFORE firing, both candidates sampled, and whatever comes
 * back is what gets written down. This is not the fixture battle and can never
 * substitute for it; the battle judges a change, this estimates a rate.
 */

loadEnvLocal();
const enabled = process.env.RUN_BENCH === "1";
const MODEL = process.env.BENCH_MODEL ?? "";
const VENDOR = process.env.BENCH_VENDOR ?? "gemini";
const FIXTURE = process.env.BENCH_FIXTURE ?? "F9_real_lowband_A";
const N = Number(process.env.BENCH_N ?? "12");
const TAG = process.env.BENCH_TAG ?? "cell";
const POINTS = ["persona", "problem", "context", "justification", "evidence"] as const;

const pack = getContentPack("A1")!;

describe.skipIf(!enabled)(`cell sample ${MODEL} ${FIXTURE}`, () => {
  it(`${N} independent calls`, { timeout: 60 * 60 * 1000 }, async () => {
    const f = FIXTURES.find((x) => x.id === FIXTURE)!;
    const store = new BenchStore(`bench-cell-${TAG}`);
    const system = buildSystemPrompt(pack.criterion);
    const rawSchema = buildVerdictJsonSchema(pack.criterion) as Record<string, unknown>;
    const zod = buildVerdictSchema(pack.criterion);
    const user = buildUserPrompt(f.text, []);

    for (let i = 1; i <= N; i++) {
      const key = `${MODEL}|${FIXTURE}|${i}`;
      if (store.has(key)) continue;

      const res = VENDOR === "glm"
        ? await callGlm(MODEL, system, user, { schema: rawSchema, strict: true, thinking: false })
        : await callGemini(MODEL, system, user, {
            schema: toOpenApiSchema(rawSchema) as Record<string, unknown>,
            thinkingBudget: Number(process.env.BENCH_THINK ?? "1"),
          });

      let statuses: Record<string, string> | null = null;
      if (res.ok) {
        const unwrapped = VENDOR === "glm" ? extractJson(res.text) : { value: JSON.parse(res.text), error: null };
        const z = zod.safeParse(unwrapped.value);
        if (z.success) {
          const merged = mergeVerdicts({
            pack, rules: runRules(pack.criterion, f.text),
            ai: z.data as never, studentText: f.text, knownStatuses: {},
          });
          statuses = Object.fromEntries(
            POINTS.map((p) => [p, merged.assessments.find((x) => x.pointId === p)?.status ?? "missing"])
          );
        }
      }
      store.append({ key, model: MODEL, fixture: FIXTURE, i, status: res.status, statuses }, statuses !== null);
      console.log(`${i}/${N} ${statuses ? `justification=${statuses.justification}` : `FAILED http=${res.status}`}`);
    }
    expect(store.all().length).toBeGreaterThan(0);
  });
});
