import { z } from "zod";

/**
 * Structured-output schema for the ANSWER path (Sprint 2 Batch 0).
 *
 * Sprint 1 shipped this path with two fields — verdict and a span — while the
 * scan path grew three defences it never got. Production found the gap: "here
 * is a photo of her messy desk" was granted satisfied in the answer box, while
 * the identical sentence correctly landed uncertain + artifact_reference on the
 * scan path. The three signals below are those defences, in the same typed,
 * host-adjudicated shape the scan path uses.
 *
 * Same enum tolerance policy as lib/ai/schema.ts, and for the same measured
 * reason — read the SDK trap note there before touching any enum here:
 *   STRICT    verdict (the value IS the judgment; corruption retries, then
 *             degrades honestly — a defaulted verdict is an invented one)
 *   NEUTRAL   frame_link, evidence_role (they steer; "unclear" steers nothing)
 *   HOST-VALIDATED  reason_code (free string; the gate layer checks it against
 *             the per-checkpoint allowed list and discards anything else)
 *
 * This path also carried a latent instance of that same trap: it used
 * zodOutputFormat, which silently drops `enum` on the wire, so even `verdict`
 * was unconstrained. It now ships a hand-written JSON Schema like the scan
 * path, so the sampler is renormalised over the legal members.
 */

// Cache/version marker for the answer path's structured shape.
// "1" = Sprint 1 binary verdict + span, enums lost on the wire (zodOutputFormat)
// "2" = Batch 0: reason_code / frame_link / evidence_role + raw JSON Schema
export const ANSWER_SCHEMA_VERSION = "2";

export const AnswerVerdictSchema = z.object({
  // STRICT — never .catch() this one.
  verdict: z.enum(["satisfied", "missing"]),
  // HOST-VALIDATED against the per-checkpoint allowed list.
  reason_code: z.string().nullable(),
  // NEUTRAL ×2 — "unclear" is the no-effect member in both.
  frame_link: z.enum(["same", "different", "unclear"]).catch("unclear"),
  evidence_role: z
    .enum(["problem_exists", "supports_justification", "unclear"])
    .catch("unclear"),
  // FIELD ORDER IS LOAD-BEARING, same lesson as the scan schema: keep the
  // free-text nullable string LAST so end-of-generation degeneration spills
  // into the one field that is verified verbatim anyway, instead of corrupting
  // an enum and killing the whole response.
  evidence_span: z.string().nullable(),
});

export type AnswerVerdict = z.infer<typeof AnswerVerdictSchema>;

/**
 * The schema actually put on the wire. evidence_span stays free text on
 * purpose — it must be the student's own words, and the server's verbatim
 * substring check is the real backstop. A constrained span would be a span the
 * model was forced to produce rather than one it found.
 */
export function buildAnswerJsonSchema(): Record<string, unknown> {
  const nullableString = { type: ["string", "null"] };
  return {
    type: "object",
    additionalProperties: false,
    required: [
      "verdict",
      "reason_code",
      "frame_link",
      "evidence_role",
      "evidence_span",
    ],
    properties: {
      verdict: { type: "string", enum: ["satisfied", "missing"] },
      reason_code: nullableString,
      frame_link: { type: "string", enum: ["same", "different", "unclear"] },
      evidence_role: {
        type: "string",
        enum: ["problem_exists", "supports_justification", "unclear"],
      },
      evidence_span: nullableString,
    },
  };
}
