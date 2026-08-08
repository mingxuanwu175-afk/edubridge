import type { Checkpoint, Criterion, ProjectFrame } from "@/lib/types";
import { getAnthropicClient, analysisModel } from "./client";
import { analysisEffort } from "./effort";
import { CHECKPOINT_DEFINITIONS } from "./prompt";
import {
  AnswerVerdictSchema,
  buildAnswerJsonSchema,
  type AnswerVerdict,
} from "./answer-schema";

/**
 * Single-point answer adjudication (TECH_SPEC §3 /api/answer, ★1 ruling G②).
 *
 * Binary by design: "satisfied" or "missing" — never a second-round probe
 * (Quick Check semantics). A "satisfied" needs an evidence span quoted
 * verbatim FROM THE ANSWER TEXT; the verification, and every other veto, live
 * in lib/answer-merge.ts. This module's job ends at "what did the model
 * report" — it never decides what that means.
 *
 * No anchor gate here, deliberately: the user may have picked this gap
 * explicitly via the gap picker, and their answer is judged on its own
 * merits. The next full re-scan arbitrates cross-checkpoint consistency.
 */

/** JSON.parse that yields undefined instead of throwing, for the block loop. */
function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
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

## SIGNALS YOU REPORT BUT DO NOT ACT ON

The three fields below are classifications, not verdicts. The host applies
each policy deterministically. Report what you see and leave your verdict to
rules 1-4.

5. reason_code — the named way this answer falls short, or null. Use only a
   code from THIS checkpoint's list; anything else is discarded:
     persona:       universal_audience | no_distinguishing_attribute
     problem:       solution_as_problem | attribute_wish | label_domain
     context:       no_situation | artifact_reference
     justification: restates_problem | restates_cause
     evidence:      self_rating | unsourced_claim | artifact_reference

   artifact_reference: this is a TEXT-ONLY tool. A mention of a photo, image,
   or attachment ("here is a photo of her desk", "see the picture") cannot be
   verified here. Text DESCRIBING a photographed fact ("I photographed his
   desk at 9pm; the shadow covers the page") is judged as text, normally.
   NARROW: this code is for material whose CONTENT sits outside the answer. A
   citation or quotation whose substance IS stated is not an artifact
   reference — the claim is present and readable, and its role is what
   evidence_role records. Reserve it for photos, images, and attachments.

6. frame_link — does this answer's material belong to the same matter as the
   project frame given below?
     "same"      — the same matter, including related aspects of one project
     "different" — ONLY on an obvious change of subject: the project's problem
                   is desk organisation, but the answer is about a bed.
                   Nothing subtler than that.
     "unclear"   — cannot tell, or no frame was given. Affects nothing.
   Judge the SUBJECT the answer is about, not the words it borrows. An answer
   naming a different person, object, or place from the one the project is
   about is "different" even when it answers the question's form correctly.

7. evidence_role — the role of the strongest external source in the answer:
     "problem_exists"         — the source shows the problem is real/occurring
     "supports_justification" — it speaks only to why solving matters
     "unclear"                — no external source, or its role cannot be told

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
  "reason_code": string | null,
  "frame_link": "same" | "different" | "unclear",
  "evidence_role": "problem_exists" | "supports_justification" | "unclear",
  "evidence_span": string | null
}`;
}

export async function callAnswerJudgment(
  criterion: Criterion,
  checkpoint: Checkpoint,
  question: string,
  answer: string,
  draftText: string,
  frame: ProjectFrame | null
): Promise<AnswerVerdict> {
  const client = getAnthropicClient();

  // The frame block is omitted entirely when there is none to give, rather
  // than sent as nulls: a prompt that shows empty frame slots invites the
  // model to guess one, and a guessed frame is exactly what the host refuses
  // to assert coherence from.
  const frameBlock = frame
    ? `project_frame (what this project is about — for frame_link only):
  user: ${frame.userSpan ?? "(not stated)"}
  problem: ${frame.problemSpan ?? "(not stated)"}
`
    : `project_frame: none available. Set frame_link to "unclear".
`;

  const userPrompt = `target_checkpoint: ${checkpoint.id}

guiding_question:
"""
${question}
"""

student_answer (judge THIS text; spans must come from it):
"""
${answer}
"""

${frameBlock}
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
  // Raw JSON Schema on the wire, like the scan path: zodOutputFormat drops
  // `enum`, so until now even `verdict` was decoded as an unconstrained string
  // on this path (see answer-schema.ts).
  const format = {
    type: "json_schema" as const,
    schema: buildAnswerJsonSchema(),
  };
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

  const attempt = async (): Promise<AnswerVerdict | null> => {
    try {
      const response = await request();
      // Take the FIRST text block that validates; a trailing empty sibling
      // must not poison a good response (same measured lesson as analyze.ts).
      for (const block of response.content) {
        if (block.type !== "text" || block.text.trim().length === 0) continue;
        const parsed = AnswerVerdictSchema.safeParse(safeJson(block.text));
        if (parsed.success) return parsed.data;
      }
      console.warn(
        "[answer] no text block validated:",
        `stop_reason=${response.stop_reason}`,
        `out=${response.usage?.output_tokens}`,
        `blocks=${response.content.map((b) => b.type).join("+")}`
      );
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
  return parsed;
}
