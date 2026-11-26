import type { AnalyzeImage, Checkpoint, Criterion, ProjectFrame } from "@/lib/types";
import { buildImageUserContent } from "./image-prompt";
import { getAnthropicClient, analysisModel } from "./client";
import { analysisEffort } from "./effort";
import { checkpointDefinitions } from "./prompt";
import {
  AnswerVerdictSchema,
  AnswerImageVerdictSchema,
  buildAnswerImageJsonSchema,
  buildAnswerJsonSchema,
  type AnswerVerdict,
} from "./answer-schema";
import { sendBeforeDeadline } from "./attempts";
import { MIN_ANSWER_ATTEMPT_MS, SERVER_DEADLINE_MS } from "@/lib/request-timing";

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
  // Round 4: board-specific fragments are the pack's (criterion.prompts.answer).
  const f = criterion.prompts;
  const a = f.answer;
  // evidence_role is asked for only where a dual-role policy reads it.
  const roleLine = criterion.judgment_rules.dual_role
    ? '  "evidence_role": "problem_exists" | "supports_justification" | "unclear",\n'
    : "";
  // C3 (architect, 2026-11-26): only a pack declaring answer_function_list; every other prompt is byte-identical
  const listRule = criterion.judgment_rules.answer_function_list;
  const functionList = listRule !== undefined && a.function_list_rule !== undefined;
  const functionsLine = functionList
    ? `  "functions": [{ "function_quote": string, "evidence_quote": string }],   (only when target_checkpoint is ${listRule!.checkpoint})\n`
    : "";
  return `You are the adjudication layer of a formative writing tool for ${f.header}: "${strand}"

The student has answered ONE guiding question aimed at ONE checkpoint. Your
only job is to decide whether the answer, read together with the draft it
extends, now satisfies that single checkpoint. You never write, rewrite,
extend, or improve the student's work, and you never produce content that
could be pasted into their coursework. You output one JSON object and nothing
else.

## THE CHECKPOINT DEFINITIONS

${checkpointDefinitions(criterion)}

## VERDICT RULES

1. Two verdicts only: "satisfied" or "missing". "missing" here means "not
   confirmed by this answer" — when genuinely torn, choose "missing"; a wrong
   "satisfied" destroys trust, a wrong "missing" costs one revision pass.

2. A "satisfied" MUST carry evidence_span: an EXACT, VERBATIM, CONTIGUOUS
   substring of THE ANSWER TEXT (not the draft), at most 200 characters,
   containing the words that satisfy the checkpoint. Do not paraphrase, do
   not correct spelling, do not join fragments. A span not found verbatim in
   the answer will be rejected automatically and the verdict downgraded.
   When several answers are shown below, the span must come from ONE of them,
   whole — never stitched across two. Quote the single most decisive one.

3. Judge MEANING, NOT FLUENCY. The student may be writing in a second
   language. Grammatical errors and unusual wording that still carry the
   required meaning satisfy the checkpoint.

4. Judge only what is written in the answer (with the draft as context).
   Do not credit the checkpoint because a competent student would obviously
   have meant it.

${a.rule_5}

${a.rule_6}

## SIGNALS YOU REPORT BUT DO NOT ACT ON

${a.signals_preamble}

${a.rule_7}

${a.rule_8}

${a.rule_9}

${a.rule_10}
${functionList ? `\n## THE FUNCTION LIST\n\n${a.function_list_rule}\n` : ""}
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
${roleLine}  "sub_elements": { "<sub id for this checkpoint>": "present" | "absent" | "unclear", ... },
${functionsLine}  "evidence_span": string | null
}`;
}

/**
 * One (question, answer) exchange about a checkpoint. S2-J3 judges the whole
 * run of them together — students answer the object, not the sentence, so a
 * count in one reply and the people in the next are one account, not two
 * failures.
 */
/**
 * The sub-element block of the answer-path user prompt. Extracted from
 * callAnswerJudgment unchanged so a test can dump what the model actually
 * receives instead of rebuilding the string and proving nothing about the
 * code (CLAUDE.md: verification instruments must run the REAL code path).
 *
 * IDS ONLY. Their definitions stay out — see test/prompt-dump.test.ts.
 */
export function buildAnswerSubBlock(checkpoint: Checkpoint): string {
  const subIds = (checkpoint.sub_elements ?? []).map((se) => se.id);
  return subIds.length
    ? `sub_element ids for this checkpoint:\n${subIds
        .map((id) => `  ${id}`)
        .join("\n")}\n`
    : "";
}

export interface AnswerExchange {
  /** stable id of the answer, so a verified span can name where it came from */
  id: string;
  question: string;
  text: string;
}

/**
 * The answer path's user message, assembled from exactly the arguments the
 * judgment call receives. Extracted verbatim from callAnswerJudgment (round 4,
 * B1) so the route, the FA battle and the recording can all see the same bytes;
 * zero behaviour change, proven by the B0 recording.
 */
export function buildAnswerUserPrompt(
  checkpoint: Checkpoint,
  exchanges: AnswerExchange[],
  draftText: string,
  frame: ProjectFrame | null
): string {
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

  // Oldest first: the student built the account in this order, and rule 6 asks
  // the model to read it as one. The newest is labelled so "what was just
  // said" stays locatable.
  const exchangeBlock = exchanges
    .map((e, i) => {
      const tag = i === exchanges.length - 1 ? " (the newest)" : "";
      return `answer ${i + 1} of ${exchanges.length}${tag}
question asked:
"""
${e.question}
"""
student_answer (spans must come from ONE answer, whole):
"""
${e.text}
"""`;
    })
    .join("\n\n");

  const subBlock = buildAnswerSubBlock(checkpoint);

  const userPrompt = `target_checkpoint: ${checkpoint.id}

${exchangeBlock}

${subBlock}
${frameBlock}
draft_context (background only — spans must NOT come from here):
"""
${draftText}
"""`;
  return userPrompt;
}

/**
 * C photo addendum 1: the answer prompt when pictures go with the answer. Built FROM
 * buildAnswerSystemPrompt's output, never beside it, with two places changed (each anchor
 * must occur exactly once, or this throws): the pack's picture lines after rule 2, and the
 * evidence_image_ids line before evidence_span in the output schema.
 */
const ANSWER_RULE_2_ANCHOR = "whole — never stitched across two. Quote the single most decisive one.\n";
const ANSWER_SCHEMA_ANCHOR = '  "evidence_span": string | null\n}';
export function buildAnswerImageSystemPrompt(criterion: Criterion, ids: readonly string[]): string {
  const fragments = criterion.prompts.answer_images;
  if (!fragments) throw new Error(`answer image prompt: ${criterion.criterion_id} declares no prompts.answer_images`);
  const once = (text: string, anchor: string, replacement: string, what: string) => {
    const first = text.indexOf(anchor);
    if (first === -1 || text.indexOf(anchor, first + 1) !== -1) throw new Error(`answer image prompt: the ${what} anchor must occur exactly once`);
    return text.slice(0, first) + replacement + text.slice(first + anchor.length);
  };
  let p = buildAnswerSystemPrompt(criterion);
  p = once(p, ANSWER_RULE_2_ANCHOR, `${ANSWER_RULE_2_ANCHOR}\n${fragments.inputs_line}\n${fragments.rule_2_images}\n`, "rule 2");
  const idList = ids.map((id) => `"${id}"`).join(" | ");
  p = once(
    p,
    ANSWER_SCHEMA_ANCHOR,
    `  "evidence_image_ids": [{ "id": ${idList}, "seen": string }] | null,\n` +
      `  // evidence_image_ids: every picture this verdict stands on, each once; "seen" is one English sentence of at most 25 words on what that picture shows. A picture without "seen" counts as not cited.\n` +
      ANSWER_SCHEMA_ANCHOR,
    "output schema"
  );
  return p;
}

export async function callAnswerJudgment(
  criterion: Criterion,
  checkpoint: Checkpoint,
  exchanges: AnswerExchange[],
  draftText: string,
  frame: ProjectFrame | null,
  /** epoch ms; the route passes its own (request start + SERVER_DEADLINE_MS) — fix round 3 */
  deadline: number = Date.now() + SERVER_DEADLINE_MS,
  /**
   * C photo addendum 1: pictures with the answer, checked by the route (only a board with
   * answer_images). None: every value below is the one it was, built by the same calls.
   */
  images?: readonly (Pick<AnalyzeImage, "media_type" | "data"> & { id: string })[]
): Promise<AnswerVerdict> {
  const client = getAnthropicClient();

  const subIds = (checkpoint.sub_elements ?? []).map((se) => se.id);
  const withImages = images !== undefined && images.length > 0;
  const textPrompt = buildAnswerUserPrompt(checkpoint, exchanges, draftText, frame);
  const userPrompt = withImages ? buildImageUserContent(images, textPrompt) : textPrompt;
  const ids = withImages ? images.map((i) => i.id) : [];
  const verdictSchema = withImages ? AnswerImageVerdictSchema : AnswerVerdictSchema;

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
  // C3 (architect, 2026-11-26): the function list, only on the checkpoint the pack names
  const functions = criterion.judgment_rules.answer_function_list?.checkpoint === checkpoint.id;
  const schemaOpts = { evidenceRole: Boolean(criterion.judgment_rules.dual_role), ...(functions ? { functions: true } : {}) };
  const format = {
    type: "json_schema" as const,
    schema: withImages ? buildAnswerImageJsonSchema(subIds, schemaOpts, ids) : buildAnswerJsonSchema(subIds, schemaOpts),
  };
  // The request itself is unchanged, byte for byte; only when to give up is new.
  const request = () =>
    sendBeforeDeadline((options) => client.messages.create({
      model: analysisModel(),
      max_tokens: 4000,
      system: [
        {
          type: "text" as const,
          text: withImages ? buildAnswerImageSystemPrompt(criterion, ids) : buildAnswerSystemPrompt(criterion), // byte-stable → cacheable
          cache_control: { type: "ephemeral" as const },
        },
      ],
      output_config: { effort: analysisEffort(), format },
      messages: [{ role: "user" as const, content: userPrompt }],
    }, options), deadline, MIN_ANSWER_ATTEMPT_MS);

  const attempt = async (): Promise<AnswerVerdict | null> => {
    try {
      const response = await request();
      // Take the FIRST text block that validates; a trailing empty sibling
      // must not poison a good response (same measured lesson as analyze.ts).
      for (const block of response.content) {
        if (block.type !== "text" || block.text.trim().length === 0) continue;
        const parsed = verdictSchema.safeParse(safeJson(block.text));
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
