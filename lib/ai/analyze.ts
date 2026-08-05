import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import type { Criterion } from "@/lib/types";
import { getAnthropicClient, analysisModel } from "./client";
import { buildSystemPrompt, buildUserPrompt, type PriorInput } from "./prompt";
import { buildVerdictSchema, type AiVerdict } from "./schema";

/**
 * Layer 2 — LLM adjudication via structured output.
 *
 * SDK traps honored (CLAUDE.md, verified against the current API docs):
 *  - no temperature/top_p/top_k (current models reject them with 400)
 *  - messages.parse + zodOutputFormat; parsed_output is checked, never
 *    !-asserted
 *  - retry ladder: SDK maxRetries=1 for transient HTTP, one app-level repair
 *    retry for schema failures, then throw — the pipeline catches and
 *    degrades to rules-only.
 *
 * max_tokens note: TECH_SPEC sketched 2000, but on claude-sonnet-5 adaptive
 * thinking is on by default and counts against max_tokens; 2000 risks
 * truncating the JSON mid-parse. 3000 gives headroom at effort "low".
 */
export async function callAnalysis(
  criterion: Criterion,
  studentText: string,
  priors: PriorInput[],
  confirmedPoints: string[]
): Promise<AiVerdict> {
  const client = getAnthropicClient();
  const schema = buildVerdictSchema(criterion);

  const request = () =>
    client.messages.parse({
      model: analysisModel(),
      max_tokens: 3000,
      system: [
        {
          type: "text" as const,
          text: buildSystemPrompt(criterion), // byte-stable → cacheable
          cache_control: { type: "ephemeral" as const },
        },
      ],
      output_config: {
        effort: "low" as const,
        format: zodOutputFormat(schema),
      },
      messages: [
        {
          role: "user" as const,
          content: buildUserPrompt(studentText, priors, confirmedPoints),
        },
      ],
    });

  let response = await request();
  if (!response.parsed_output) {
    // One repair retry: schema-invalid output is usually transient.
    response = await request();
  }
  const parsed = response.parsed_output;
  if (!parsed) {
    throw new Error("layer2: structured output failed twice");
  }
  return parsed as AiVerdict;
}
