import { describe, expect, it } from "vitest";
import { getContentPack } from "@/content/registry";
import { buildAnswerSystemPrompt, buildAnswerSubBlock } from "@/lib/ai/answer";
import { ANSWER_FIXTURES_ALL, FA_DRAFT, FA_FRAME } from "../../test/fixtures/answer-samples";
import { loadEnvLocal } from "../../test/helpers/env";
import { callDeepSeek, extractJson } from "./client";
import { BenchStore } from "./store";

/**
 * Answer-path bench (FA family). Same protocol as the scan bench: the REAL
 * builders, zero adaptation, one line per call on disk.
 *
 * The user prompt is assembled here from the same pieces callAnswerJudgment
 * uses, because that function is welded to the Anthropic client. The pieces
 * themselves come from the production builders — buildAnswerSystemPrompt and
 * buildAnswerSubBlock — so the model still reads what the model reads.
 * That difference is recorded in the report rather than glossed.
 */

loadEnvLocal();
const enabled = process.env.RUN_BENCH === "1";
const MODEL = "deepseek-v4-pro";
const RUNS = 3;

describe.skipIf(!enabled)("FA bench", () => {
  it("runs the FA family three times", { timeout: 90 * 60 * 1000 }, async () => {
    const pack = getContentPack("A1")!;
    const system = buildAnswerSystemPrompt(pack.criterion);
    const store = new BenchStore("bench-fa");
    if (store.resumedFrom > 0) console.log(`resuming — ${store.resumedFrom} on disk`);

    for (let run = 1; run <= RUNS; run++) {
      for (const f of ANSWER_FIXTURES_ALL) {
        const key = `${MODEL}|${run}|${f.id}`;
        if (store.has(key)) continue;
        const cp = pack.criterion.checkpoints.find((c) => c.id === f.pointId)!;
        const priors = (f.priorAnswers ?? []).map((p, i) => ({ id: `prior:${i}`, question: p.question, text: p.text }));
        const exchanges = [...priors, { id: "current", question: f.question, text: f.answer }];
        const exchangeBlock = exchanges
          .map((e, i) => `answer ${i + 1} of ${exchanges.length}${i === exchanges.length - 1 ? " (the newest)" : ""}
question asked:
"""
${e.question}
"""
student_answer (spans must come from ONE answer, whole):
"""
${e.text}
"""`)
          .join("\n\n");
        const user = `target_checkpoint: ${cp.id}

${exchangeBlock}

${buildAnswerSubBlock(cp)}
project_frame:
"""
${JSON.stringify(FA_FRAME)}
"""
draft_context (background only — spans must NOT come from here):
"""
${FA_DRAFT}
"""`;

        const res = await callDeepSeek(MODEL, system, user);
        const parsed = res.ok ? extractJson(res.text) : { value: null, error: res.failure };
        const v = parsed.value as { verdict?: string; evidence_span?: string | null; sub_elements?: Record<string, string> } | null;
        const span = v?.evidence_span ?? null;
        const answersText = exchanges.map((e) => e.text);
        store.append({
          key,
          model: MODEL,
          run,
          fixture: f.id,
          latencyMs: res.latencyMs,
          status: res.status,
          failure: res.failure,
          parseError: parsed.error,
          rawVerdict: v?.verdict ?? null,
          rawSpan: span,
          // 增补 A: verified per-answer, never against the concatenation
          spanVerbatim: span === null ? null : answersText.some((a) => a.includes(span)),
          subElements: v?.sub_elements ?? null,
          reasoningChars: res.reasoningChars,
        });
      }
    }
    expect(store.all().length).toBeGreaterThan(0);
  });
});
