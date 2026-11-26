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
// "3" = S2-J3: sub_elements on the answer path too
export const ANSWER_SCHEMA_VERSION = "3";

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
  // S2-J3 — which halves of the target checkpoint the answers now supply.
  // Non-gating here exactly as on the scan path; it drives the rejection copy
  // (which half landed, which is still open) and the next question's aim.
  // 增补 D leans on this being FRESHER than the last scan's reason code.
  sub_elements: z
    .record(z.string(), z.enum(["present", "absent", "unclear"]))
    .catch({}),
  // C3 (architect, 2026-11-26): asked for only where judgment_rules.answer_function_list names the
  // checkpoint; the host checks every quote (lib/answer-merge.ts functionListHolds). Never defaulted.
  functions: z.array(z.object({ function_quote: z.string(), evidence_quote: z.string() })).optional(),
  // FIELD ORDER IS LOAD-BEARING, same lesson as the scan schema: keep the
  // free-text nullable string LAST so end-of-generation degeneration spills
  // into the one field that is verified verbatim anyway, instead of corrupting
  // an enum and killing the whole response.
  evidence_span: z.string().nullable(),
});

export type AnswerVerdict = z.infer<typeof AnswerVerdictSchema>;

/** C photo addendum 1: the validator when pictures go with the answer; the ids are EVIDENCE, never defaulted. */
export const AnswerImageVerdictSchema = AnswerVerdictSchema.extend({
  evidence_image_ids: z.array(z.object({ id: z.string(), seen: z.string() })).nullable(),
});

/** C photo addendum 1: the pictures an answer verdict cites; null when it cites none or has no such field. */
export function answerImageRefsOf(v: AnswerVerdict): Array<{ id: string; seen: string }> | null {
  const refs = (v as { evidence_image_ids?: unknown }).evidence_image_ids;
  if (!Array.isArray(refs)) return null;
  return refs.filter((r): r is { id: string; seen: string } => typeof r?.id === "string").map((r) => ({ id: r.id, seen: typeof r.seen === "string" ? r.seen : "" }));
}

/**
 * C photo addendum 1: the wire schema when pictures go with the answer: evidence_image_ids
 * (required, ids of THIS request) just before evidence_span, which stays last on purpose.
 */
export function buildAnswerImageJsonSchema(
  subElementIds: readonly string[],
  opts: { evidenceRole?: boolean; functions?: boolean },
  ids: readonly string[]
): Record<string, unknown> {
  const base = buildAnswerJsonSchema(subElementIds, opts) as { required: string[]; properties: Record<string, unknown> };
  const ref = {
    type: "object",
    properties: { id: { type: "string", enum: [...ids] }, seen: { type: "string" } },
    required: ["id", "seen"],
    additionalProperties: false,
  };
  const properties: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(base.properties)) {
    if (k === "evidence_span") properties.evidence_image_ids = { anyOf: [{ type: "array", items: ref }, { type: "null" }] };
    properties[k] = v;
  }
  const required = base.required.flatMap((k) => (k === "evidence_span" ? ["evidence_image_ids", k] : [k]));
  return { ...base, required, properties };
}

/**
 * The schema actually put on the wire. evidence_span stays free text on
 * purpose — it must be the student's own words, and the server's verbatim
 * substring check is the real backstop. A constrained span would be a span the
 * model was forced to produce rather than one it found.
 */
export function buildAnswerJsonSchema(
  subElementIds: readonly string[] = [],
  // Round 4: only a pack with a dual-role policy is asked for evidence_role.
  // Default true, so every existing call — and A1 — is byte-identical.
  // C3 (architect, 2026-11-26): `functions` only where the pack's answer_function_list names the checkpoint.
  opts: { evidenceRole?: boolean; functions?: boolean } = {}
): Record<string, unknown> {
  const evidenceRole = opts.evidenceRole ?? true;
  const functions = opts.functions === true;
  const nullableString = { type: ["string", "null"] };
  return {
    type: "object",
    additionalProperties: false,
    required: [
      "verdict",
      "reason_code",
      "frame_link",
      ...(evidenceRole ? ["evidence_role"] : []),
      "sub_elements",
      ...(functions ? ["functions"] : []),
      "evidence_span",
    ],
    properties: {
      verdict: { type: "string", enum: ["satisfied", "missing"] },
      reason_code: nullableString,
      frame_link: { type: "string", enum: ["same", "different", "unclear"] },
      ...(evidenceRole
        ? {
            evidence_role: {
              type: "string",
              enum: ["problem_exists", "supports_justification", "unclear"],
            },
          }
        : {}),
      // Only the target checkpoint's ids — this path judges one checkpoint, so
      // unlike the scan schema there is nothing to filter afterwards.
      sub_elements: {
        type: "object",
        additionalProperties: false,
        properties: Object.fromEntries(
          subElementIds.map((id) => [
            id,
            { type: "string", enum: ["present", "absent", "unclear"] },
          ])
        ),
      },
      ...(functions
        ? {
            functions: {
              type: "array",
              items: {
                type: "object",
                additionalProperties: false,
                required: ["function_quote", "evidence_quote"],
                properties: { function_quote: { type: "string" }, evidence_quote: { type: "string" } },
              },
            },
          }
        : {}),
      evidence_span: nullableString,
    },
  };
}
