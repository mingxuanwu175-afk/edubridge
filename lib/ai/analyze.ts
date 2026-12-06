import type { Criterion } from "@/lib/types";
import { getAnthropicClient, analysisModel } from "./client";
import { analysisEffort } from "./effort";
import { buildSystemPrompt, buildUserPrompt, type PriorInput } from "./prompt";
import {
  buildImageVerdictJsonSchema,
  buildImageVerdictSchema,
  buildVerdictSchema,
  buildVerdictJsonSchema,
  type AiVerdict,
  buildMultiImageVerdictSchema,
  buildMultiImageVerdictJsonSchema,
} from "./schema";
import { buildImageSystemPrompt, buildImageUserContent } from "./image-prompt";
import type { AnalyzeImage } from "@/lib/types";
import { sendBeforeDeadline } from "./attempts";
import { MIN_SCAN_ATTEMPT_MS, SERVER_DEADLINE_MS } from "@/lib/request-timing";
import { checkScanVerdictSet } from "./verdict-integrity";

/**
 * Layer 2 — LLM adjudication via structured output.
 *
 * SDK traps honored (CLAUDE.md, verified against the current API docs):
 *  - no temperature/top_p/top_k (current models reject them with 400)
 *  - a hand-written raw JSON Schema drives structured output, so the enums
 *    are actually enforced on the wire; nothing is `!`-asserted
 *  - retry ladder: one transport retry for transient HTTP (the SDK's rules,
 *    made in lib/ai/attempts.ts), one app-level repair retry for schema
 *    failures, then throw — the pipeline catches and degrades to rules-only.
 *    Every attempt fits inside the request's deadline (fix round 3): a slow
 *    model degrades the scan before the platform can end the request.
 *
 * Why create() + our own block parsing instead of messages.parse()
 * (measured on the J7 battle, 2026-08-07 — 20 identical calls on F8):
 *  - messages.parse() is literally create() + parseMessage(), and
 *    parseMessage maps over EVERY text block, throwing if ANY of them fails.
 *    Responses sometimes carry a trailing EMPTY text block; parse() then
 *    threw "Unexpected end of JSON input" even though the real block had
 *    parsed perfectly. Taking the first block that validates is strictly
 *    more robust and costs nothing.
 *  - the throw also made the documented repair retry dead code: the old
 *    `if (!response.parsed_output)` check could never fire, because parse()
 *    threw before returning.
 *
 * max_tokens: 8000. Adaptive thinking shares this budget and its length
 * varies run to run (0–1,200 tokens observed on one fixture); the verdict
 * JSON is ~1.5 KB. Unused headroom costs nothing — you pay for tokens
 * produced, not for the cap.
 */
/** JSON.parse that yields undefined instead of throwing, for the block loop. */
function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

export async function callAnalysis(
  criterion: Criterion,
  studentText: string,
  priors: PriorInput[],
  /** epoch ms; the route passes its own (request start + SERVER_DEADLINE_MS) */
  deadline: number = Date.now() + SERVER_DEADLINE_MS,
  /**
   * F11: the pictures sent with this scan, checked by the route. None (or empty) and
   * every value below is the one it was before pictures existed, built by the same calls
   * (test/vision-switch-off.test.ts pins the request byte for byte).
   */
  images?: readonly AnalyzeImage[]
): Promise<AiVerdict> {
  const client = getAnthropicClient();
  const withImages = images !== undefined && images.length > 0;
  const multi = withImages && criterion.input_images?.image_evidence === "multi";
  const schema = multi ? buildMultiImageVerdictSchema(criterion) : withImages ? buildImageVerdictSchema(criterion) : buildVerdictSchema(criterion);
  // Raw JSON Schema on the wire (real enums, actually enforced); the zod
  // schema validates what comes back. See schema.ts for why both exist.
  const format = {
    type: "json_schema" as const,
    schema: multi
      ? buildMultiImageVerdictJsonSchema(criterion)
      : withImages
        ? buildImageVerdictJsonSchema(criterion)
        : buildVerdictJsonSchema(criterion),
  };
  const systemText = withImages ? buildImageSystemPrompt(criterion) : buildSystemPrompt(criterion);
  const content = withImages ? buildImageUserContent(images, studentText, priors) : buildUserPrompt(studentText, priors);

  // The request itself is unchanged, byte for byte; only when to give up is new.
  const request = () =>
    sendBeforeDeadline((options) => client.messages.create({
      model: analysisModel(),
      max_tokens: 8000,
      system: [
        {
          type: "text" as const,
          text: systemText, // byte-stable → cacheable
          cache_control: { type: "ephemeral" as const },
        },
      ],
      output_config: { effort: analysisEffort(), format },
      messages: [
        {
          role: "user" as const,
          content,
        },
      ],
    }, options), deadline, MIN_SCAN_ATTEMPT_MS);

  const attempt = async (): Promise<AiVerdict | null> => {
    try {
      const response = await request();
      // Take the FIRST text block that validates; ignore empty or malformed
      // siblings rather than letting one poison the whole response.
      for (const block of response.content) {
        if (block.type !== "text" || block.text.trim().length === 0) continue;
        const parsed = schema.safeParse(safeJson(block.text));
        if (parsed.success && checkScanVerdictSet(criterion, parsed.data)) return parsed.data as AiVerdict;
      }
      // Instrumentation: without these fields a truncation, a refusal and a
      // genuine schema miss are indistinguishable in the logs, and each one
      // degrades the scan the same way.
      console.warn(
        "[layer2] no text block validated:",
        `stop_reason=${response.stop_reason}`,
        `out=${response.usage?.output_tokens}`,
        `thinking=${response.usage?.output_tokens_details?.thinking_tokens}`,
        `blocks=${response.content.map((b) => b.type).join("+")}`
      );
      return null;
    } catch (err) {
      console.warn(
        "[layer2] analysis call failed, retrying once:",
        err instanceof Error ? `${err.name}: ${err.message}` : String(err)
      );
      return null;
    }
  };

  const parsed = (await attempt()) ?? (await attempt());
  if (!parsed) {
    throw new Error("layer2: structured output failed twice");
  }
  return parsed;
}
