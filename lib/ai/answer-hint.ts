import { draftForAnswerModel } from "../section-gate";
import { createHash } from "crypto";
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import type { Criterion, Question } from "@/lib/types";
import { getAnthropicClient, analysisModel } from "./client";
import { analysisEffort } from "./effort";
import { hintPartIds, missingPartIndexes } from "@/lib/teacher-hint-parts";
import { ANSWER_HINT_TIMEOUT_MS } from "@/lib/request-timing";

/**
 * THE OFFICIAL HINT CALL (A2 code order, item 11; 「19细」甲) — after a missed
 * official answer, a SECOND call that only names which parts of the
 * question's "what to include" the answers do not yet contain, by id. The
 * host shows those parts verbatim in a fixed frame (lib/answer-hint-parts.ts).
 *
 * Held apart from the verdict: the judgment call is untouched byte for byte
 * (its prompt, schema and request; pinned in test/prompt-dump.test.ts), the
 * route makes this call only after the verdict is merged, and nothing it
 * returns is read by any judgment. Its output holds no free text.
 *
 * Not the teacher hint's prompt: that one's first sentence names "their
 * teacher's requirements" (lib/ai/teacher.ts). This one also reads the draft,
 * as background only. Every word of the system prompt is the judge's reading
 * surface — a change to one is a rerun of the A2 answer family.
 */

/** In the cache key: bump when the call's shape changes. */
export const ANSWER_HINT_SCHEMA_VERSION = "1";

// The architect's ruling at release (2026-10-16): the call reads the whole
// draft and every earlier answer, and thinking shares this ceiling, so 300
// (the teacher hint's, which reads one answer) could cut a reply short —
// recorded as unparsable, with no hint, invisibly. 2000, the teacher judge's,
// and the stop_reason goes in the log line so a cut is countable.
const ANSWER_HINT_MAX_TOKENS = 2000;

export function buildAnswerHintSystemPrompt(): string {
  return `A student answered a question about their own draft.

You are given the question, what the answer should include, "what to include" split into numbered parts (p1, p2, …), the student's answers so far (oldest first), and the student's draft.

For each part, decide whether the student's answers contain that part's meaning. Read the draft as background: what the draft already says counts as said. Saying it in other words counts as containing it.

List the ids of the parts that are not contained. If you are not sure whether a part is there, do not list it. If you cannot name any part as missing, return an empty list.

Output one JSON object and nothing else: {"missing": ["p1"]} — only ids from the list you were given, or {"missing": []}.`;
}

/** One answer of this checkpoint's run, oldest first, with the EN stem of the question it answered. */
export interface HintExchange {
  question: string;
  text: string;
}

export function buildAnswerHintUserPrompt(
  stem: string,
  inAnswer: string,
  parts: readonly string[],
  exchanges: readonly HintExchange[],
  draftText: string
): string {
  const ids = hintPartIds(parts);
  const answers = exchanges
    .map(
      (e, i) => `answer ${i + 1} of ${exchanges.length}
question asked:
"""
${e.question}
"""
student_answer:
"""
${e.text}
"""`
    )
    .join("\n\n");
  // Fix round R55-R61, R57 (the product owner's consent, 2026-11-26): after a change of
  // question the model kept listing a part an earlier answer, under the other question,
  // already gave (A3 FA91 5 of 9, B1 FA42, B2 FA47). This one line is added only then,
  // so a call with no change of question is byte for byte what it was (test/prompt-dump).
  const switched = exchanges.some((e) => e.question !== stem);
  const switchNote = switched
    ? "\n\nSome of these answers were given under a different question about the same thing; what they say counts toward the parts above just as the latest answer does."
    : "";
  return `the question:
"""
${stem}
"""

what the answer should include:
"""
${inAnswer}
"""

the parts:
${parts.map((p, i) => `${ids[i]}: ${p}`).join("\n")}

the student's answers, oldest first:
${answers}${switchNote}

the student's draft (background):
"""
${draftText}
"""`;
}

/**
 * The call's whole output obligation, as raw JSON Schema (zodOutputFormat
 * drops `enum`). The enum is declared but the SDK does not enforce it on the
 * wire, so the host still drops any id it does not know.
 */
export function buildAnswerHintJsonSchema(partCount: number): Record<string, unknown> {
  return {
    type: "object",
    additionalProperties: false,
    required: ["missing"],
    properties: {
      missing: { type: "array", items: { type: "string", enum: Array.from({ length: partCount }, (_, i) => `p${i + 1}`) } },
    },
  };
}

const HintReplySchema = z.object({ missing: z.array(z.unknown()) });

export type AnswerHintFailure = "error" | "timeout" | "unparsable";

/**
 * Two outcomes, and the call never throws. `ok: true` — the model answered:
 * `missing` holds the ids it named that are known, once each, in the parts'
 * order, and MAY be empty (the honest "I can't name one"); `dropped` counts the
 * unknown ids and repeats. `ok: false` — the call failed. The route treats both
 * as "no hint unless parts were named"; the A2 answer runner records which.
 */
export type AnswerHintResult =
  | { ok: true; missing: string[]; dropped: number }
  | { ok: false; failure: AnswerHintFailure };

// Its own map: never shared with the scan's verdict cache (lib/ai/cache.ts)
// or the teacher layer's three. Only `ok: true` is entered — an empty list
// included — never a failure.
const hintCache = new Map<string, { missing: string[]; dropped: number }>();
const MAX_ENTRIES = 200;

export function clearOfficialHintCache(): void {
  hintCache.clear();
}

const sha256 = (s: string) => createHash("sha256").update(s, "utf8").digest("hex");

/**
 * Key: the mode, the board, the pack's content version, the schema version,
 * the system prompt's hash, the WHOLE user prompt's hash — it already holds
 * the stem, the clause, the parts, every answer with the EN stem of the
 * question it answered, and the draft, so two runs whose answers read the same
 * but answered different questions never share an entry — the model and the
 * effort.
 */
export function answerHintCacheKey(criterion: Criterion, userPrompt: string): string {
  return sha256(
    [
      "official-hint",
      criterion.criterion_id,
      criterion.content_version,
      ANSWER_HINT_SCHEMA_VERSION,
      sha256(buildAnswerHintSystemPrompt()),
      sha256(userPrompt),
      analysisModel(),
      analysisEffort(),
    ].join("\0")
  );
}

/** JSON.parse that yields undefined instead of throwing, for the block loop. */
function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

/** The question's id after its last dot: the log never carries more than that. */
const tailOf = (id: string) => id.slice(id.lastIndexOf(".") + 1);

function log(questionId: string, ms: number, result: string, picked: number, dropped: number, stopReason: string): void {
  console.info(
    "[answer] hint",
    `q=${tailOf(questionId)}`,
    `ms=${ms}`,
    `result=${result}`,
    `picked=${picked}`,
    `dropped=${dropped}`,
    `stop_reason=${stopReason}`
  );
}

/**
 * Ask which parts of `question`'s "what to include" the answers so far do not
 * contain. One call, no retry, `timeoutMs` at most (the route passes what is
 * left before its deadline, capped at ANSWER_HINT_TIMEOUT_MS).
 */
/** The hint call's user message, built the one way callAnswerHint builds it (the draft as the model is given it). */
export function answerHintUserPrompt(criterion: Criterion, question: Question, exchanges: readonly HintExchange[], draftText: string): string {
  return buildAnswerHintUserPrompt(question.en, question.in_answer_en, question.in_answer_parts_en ?? [], exchanges, draftForAnswerModel(criterion, draftText));
}

export async function callAnswerHint(input: {
  criterion: Criterion;
  question: Question;
  exchanges: readonly HintExchange[];
  draftText: string;
  timeoutMs: number;
  signal?: AbortSignal;
}): Promise<AnswerHintResult> {
  const { criterion, question } = input;
  const started = Date.now();
  const parts = question.in_answer_parts_en ?? [];
  try {
    if (parts.length === 0) {
      log(question.id, 0, "error", 0, 0, "-");
      return { ok: false, failure: "error" };
    }
    const userPrompt = answerHintUserPrompt(criterion, question, input.exchanges, input.draftText);
    const key = answerHintCacheKey(criterion, userPrompt);
    const cached = hintCache.get(key);
    if (cached) {
      log(question.id, Date.now() - started, "ok", cached.missing.length, cached.dropped, "cached");
      return { ok: true, missing: [...cached.missing], dropped: cached.dropped };
    }

    const response = await getAnthropicClient().messages.create(
      {
        model: analysisModel(),
        max_tokens: ANSWER_HINT_MAX_TOKENS,
        system: [{ type: "text" as const, text: buildAnswerHintSystemPrompt() }],
        output_config: {
          effort: analysisEffort(),
          format: { type: "json_schema" as const, schema: buildAnswerHintJsonSchema(parts.length) },
        },
        messages: [{ role: "user" as const, content: userPrompt }],
      },
      { signal: input.signal, timeout: Math.min(input.timeoutMs, ANSWER_HINT_TIMEOUT_MS), maxRetries: 0 }
    );
    const stopReason = String(response.stop_reason ?? "-");
    for (const block of response.content) {
      if (block.type !== "text" || block.text.trim().length === 0) continue;
      const parsed = HintReplySchema.safeParse(safeJson(block.text));
      if (!parsed.success) continue;
      const ids = hintPartIds(parts);
      const missing = missingPartIndexes(parsed.data.missing, parts).map((i) => ids[i]);
      const dropped = parsed.data.missing.length - missing.length;
      if (missing.length === 0 && parsed.data.missing.length > 0) {
        // Something came back and none of it names a part: a broken reply,
        // not the model saying it cannot name one. Not cached.
        log(question.id, Date.now() - started, "unparsable", 0, dropped, stopReason);
        return { ok: false, failure: "unparsable" };
      }
      log(question.id, Date.now() - started, "ok", missing.length, dropped, stopReason);
      if (hintCache.size >= MAX_ENTRIES) {
        const oldest = hintCache.keys().next().value;
        if (oldest !== undefined) hintCache.delete(oldest);
      }
      hintCache.set(key, { missing, dropped });
      return { ok: true, missing, dropped };
    }
    log(question.id, Date.now() - started, "unparsable", 0, 0, stopReason);
    return { ok: false, failure: "unparsable" };
  } catch (err) {
    const timedOut = err instanceof Anthropic.APIConnectionTimeoutError;
    log(question.id, Date.now() - started, timedOut ? "timeout" : "error", 0, 0, "-");
    return { ok: false, failure: timedOut ? "timeout" : "error" };
  }
}
