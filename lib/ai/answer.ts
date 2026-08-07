import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import type { Checkpoint, Criterion } from "@/lib/types";
import { getAnthropicClient, analysisModel } from "./client";
import { analysisEffort } from "./effort";
import { CHECKPOINT_DEFINITIONS } from "./prompt";
import { normalizeForSpan } from "@/lib/rules/normalize";

/**
 * Single-point answer adjudication (TECH_SPEC §3 /api/answer, ★1 ruling G②).
 *
 * Binary by design: "satisfied" or "missing" — never a second-round probe
 * (Quick Check semantics). A "satisfied" needs an evidence span quoted
 * verbatim FROM THE ANSWER TEXT, verified server-side with the same
 * substring check as the scan path; verification failure lands on "missing"
 * (an unverified ✅ is never granted).
 *
 * No anchor gate here, deliberately: the user may have picked this gap
 * explicitly via the gap picker, and their answer is judged on its own
 * merits. The next full re-scan arbitrates cross-checkpoint consistency.
 */

const AnswerVerdictSchema = z.object({
  verdict: z.enum(["satisfied", "missing"]),
  evidence_span: z.string().nullable(),
});

export interface AnswerJudgment {
  status: "satisfied" | "missing";
  /** verified verbatim span from the answer text, when satisfied */
  span: string | null;
}

export function buildAnswerSystemPrompt(criterion: Criterion): string {
  const strand = criterion.display.subtitle_en;
  return `You are the adjudication layer of a formative writing tool for IB MYP Design,
Criterion A, strand i: "${strand}"

The student has answered ONE guiding question aimed at ONE checkpoint. Your
only job is to decide whether the answer, read together with the draft it
extends, now satisfies that single checkpoint. You never write, rewrite,
extend, or improve the student's work, and you never produce content that
could be pasted into their coursework. You output one JSON object and nothing
else.

## THE CHECKPOINT DEFINITIONS

${CHECKPOINT_DEFINITIONS}

## VERDICT RULES

1. Two verdicts only: "satisfied" or "missing". "missing" here means "not
   confirmed by this answer" — when genuinely torn, choose "missing"; a wrong
   "satisfied" destroys trust, a wrong "missing" costs one revision pass.

2. A "satisfied" MUST carry evidence_span: an EXACT, VERBATIM, CONTIGUOUS
   substring of THE ANSWER TEXT (not the draft), at most 200 characters,
   containing the words that satisfy the checkpoint. Do not paraphrase, do
   not correct spelling, do not join fragments. A span not found verbatim in
   the answer will be rejected automatically and the verdict downgraded.

3. Judge MEANING, NOT FLUENCY. The student may be writing in a second
   language. Grammatical errors and unusual wording that still carry the
   required meaning satisfy the checkpoint.

4. Judge only what is written in the answer (with the draft as context).
   Do not credit the checkpoint because a competent student would obviously
   have meant it.

## INTEGRITY CONSTRAINTS — violations invalidate the whole response

- Output NO natural-language content beyond the enumerated fields. No advice,
  no commentary, no rewriting, no worked examples, no sample sentences.
- Never propose what the student should write, in any field, in any form.
- evidence_span must be the student's words, never yours.
- Never mention marks, scores, grades, levels, bands, or predicted outcomes.
- Output valid JSON only. No prose before or after. No markdown fences.

## OUTPUT SCHEMA

{
  "verdict": "satisfied" | "missing",
  "evidence_span": string | null
}`;
}

export async function callAnswerJudgment(
  criterion: Criterion,
  checkpoint: Checkpoint,
  question: string,
  answer: string,
  draftText: string
): Promise<AnswerJudgment> {
  const client = getAnthropicClient();

  const userPrompt = `target_checkpoint: ${checkpoint.id}

guiding_question:
"""
${question}
"""

student_answer (judge THIS text; spans must come from it):
"""
${answer}
"""

draft_context (background only — spans must NOT come from here):
"""
${draftText}
"""`;

  // Same lessons as the scan path (see lib/ai/analyze.ts): create() + our own
  // per-block parsing so an empty sibling text block cannot poison a good
  // response, and headroom for adaptive thinking, which shares max_tokens and
  // varies run to run (P1 also grew the draft context to 4,000 chars).
  // evidence_span is deliberately the last field: it is verified verbatim
  // against the answer below, so end-of-generation garbage lands where the
  // span check already rejects it.
  const format = zodOutputFormat(AnswerVerdictSchema);
  const request = () =>
    client.messages.create({
      model: analysisModel(),
      max_tokens: 4000,
      system: [
        {
          type: "text" as const,
          text: buildAnswerSystemPrompt(criterion), // byte-stable → cacheable
          cache_control: { type: "ephemeral" as const },
        },
      ],
      output_config: { effort: analysisEffort(), format },
      messages: [{ role: "user" as const, content: userPrompt }],
    });

  const attempt = async (): Promise<z.infer<typeof AnswerVerdictSchema> | null> => {
    try {
      const response = await request();
      for (const block of response.content) {
        if (block.type !== "text" || block.text.trim().length === 0) continue;
        try {
          return format.parse(block.text) as z.infer<typeof AnswerVerdictSchema>;
        } catch {
          // try the next block
        }
      }
      console.warn("[answer] no text block validated, retrying once");
      return null;
    } catch (err) {
      console.warn(
        "[answer] adjudication call failed, retrying once:",
        err instanceof Error ? `${err.name}: ${err.message}` : String(err)
      );
      return null;
    }
  };

  const parsed = (await attempt()) ?? (await attempt());
  if (!parsed) {
    throw new Error("answer: structured output failed twice");
  }

  // Layer 2b for the answer path: span must live in the ANSWER, verbatim.
  if (parsed.verdict === "satisfied") {
    const span = parsed.evidence_span;
    const ok =
      span !== null &&
      span.trim().length > 0 &&
      normalizeForSpan(answer).includes(normalizeForSpan(span));
    if (!ok) return { status: "missing", span: null };
    return { status: "satisfied", span };
  }
  return { status: "missing", span: null };
}
