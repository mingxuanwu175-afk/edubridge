import { z } from "zod";
import type { Criterion } from "@/lib/types";
import { IMAGE_IDS, imageIdsFor } from "@/lib/image-limits";

/**
 * Structured-output schema for Layer 2 (A1_judgment_design §7 OUTPUT SCHEMA).
 * Built per criterion so checkpoint ids are a strict enum. The red line is
 * enforced structurally: the only free-text field is evidence_span, and the
 * server verifies it is a verbatim substring of the student's text.
 *
 * reason_code is typed as a nullable string here; the merge layer validates
 * it against the per-checkpoint allowed list and discards anything else
 * (structured-output schemas do not support per-array-item conditional enums).
 *
 * ─────────────────────────────────────────────────────────────────────────
 * VERIFIED SDK TRAP (2026-08-07, @anthropic-ai/sdk 0.115.0) — read before
 * adding any enum here.
 *
 * `zodOutputFormat` runs the schema through the SDK's transformJSONSchema,
 * whose keyword allowlist does NOT include `enum`. Every z.enum is demoted
 * into a `description` string — the literal key "enum" appears NOWHERE in
 * what goes on the wire. Decoding is constrained to `type: "string"` and
 * `required` only; the enum is enforced client-side, after the fact, by
 * safeParse. Measured consequence: on a repetitive second-language fixture,
 * the model emitted `"confidence":"medium old old peoples in my grandmother
 * building"` in 10 of 20 identical calls — well-formed JSON, out-of-enum
 * value, whole scan degraded to rules-only.
 *
 * Tolerance policy that follows from it:
 *   STRICT   — the value IS the judgment (`checkpoint_id`, `verdict`).
 *              Corruption must trigger the retry, then honest degradation.
 *              Never coerce: a defaulted verdict would be an invented one.
 *   NEUTRAL  — the value STEERS judgment but has a no-effect member
 *              (`frame_link`, `evidence_role` → "unclear"). Falling back to
 *              the neutral member costs one axis; rejecting the response
 *              costs the student all five checkpoints.
 *   DISCARDED— the host ignores the value anyway (invariant 7: priority and
 *              question ids are advisory and recomputed). These must never
 *              be able to reject a sound verdict set.
 * ─────────────────────────────────────────────────────────────────────────
 */

// Bumped whenever the structured-output shape changes — a cache-key
// ingredient (J3①): verdicts parsed under an older shape must never replay
// into a merge that expects the newer one.
// "2" = J2 evidence_role; "3" = J4 project_frame + per-verdict frame_link;
// "4" = confidence removed (see the FIELD ORDER note below);
// "5" = enum tolerance policy above;
// "6" = raw JSON Schema on the wire, so the enums are actually enforced;
// "7" = S2-J1 sub_elements (presentation + question targeting only).
export const SCHEMA_VERSION = "7";

/**
 * F11 reading pictures: the shape of the picture variant (one more field per verdict). A
 * separate version, so a verdict judged with pictures can never replay into a request
 * without them, nor the reverse; SCHEMA_VERSION above stays what it was.
 */
export const IMAGE_SCHEMA_VERSION = "1";

export function buildVerdictSchema(criterion: Criterion) {
  const ids = criterion.checkpoints
    .slice()
    .sort((a, b) => a.order - b.order)
    .map((c) => c.id) as [string, ...string[]];

  return z.object({
    criterion_id: z.string(),
    verdicts: z.array(
      z.object({
        // STRICT ×2 — these two fields ARE the judgment.
        checkpoint_id: z.enum(ids),
        verdict: z.enum(["satisfied", "uncertain", "missing"]),
        evidence_span: z.string().nullable(),
        reason_code: z.string().nullable(),
        // DISCARDED: merge never reads it; recorded for prompt debugging.
        layer1_agreement: z.boolean().catch(false),
        // NEUTRAL: does this checkpoint's material belong to the same project
        // frame as the stated problem? Caps apply server-side, and only to
        // context/evidence/justification; "unclear" caps nothing.
        frame_link: z.enum(["same", "different", "unclear"]).catch("unclear"),
        // S2-J1 — DISCARDABLE BY CONSTRUCTION. Which halves of this compound
        // checkpoint are present. STRICTLY NON-GATING: merge never reads these
        // when deciding a verdict, only when describing one and when aiming
        // the next question.
        //
        // That is a risk decision, not a convenience. These are ten new
        // model-emitted enums per scan, and z.enum is not enforced on the wire
        // by the SDK helper (see the trap above) — if any of them could move a
        // verdict, we would have opened ten new corruption channels into the
        // one layer whose stability is the product. Non-gating also keeps the
        // battle interpretable: the old 85-point gates stay a valid control,
        // so drift is attributable to the prompt growing rather than to this
        // feature. `.catch({})` because a wrong dot is a cosmetic miss and a
        // rejected response costs the student all five checkpoints.
        sub_elements: z
          .record(z.string(), z.enum(["present", "absent", "unclear"]))
          .catch({}),
      })
    ),
    // J4: the project frame — who the project is for and the FIRST problem
    // statement attached to them, both verbatim (server-verified substrings).
    project_frame: z.object({
      user_span: z.string().nullable(),
      problem_span: z.string().nullable(),
    }),
    // DISCARDED ×3: merge reads verdicts[], never these roll-ups.
    satisfied: z.array(z.string()).catch([]),
    uncertain: z.array(z.string()).catch([]),
    missing: z.array(z.string()).catch([]),
    // NEUTRAL: typed role of the strongest external source found (dual-role
    // policy `role2-credits-justification`). Never free text; the merge layer
    // turns supports_justification into cause=benefit_source_only, and
    // "unclear" turns into nothing at all.
    evidence_role: z
      .enum(["problem_exists", "supports_justification", "unclear"])
      .catch("unclear"),
    // DISCARDED: advisory only — lib/priority.ts recomputes (invariant 7), so
    // this is typed loosely on purpose. A corrupt id must not reject a sound
    // verdict set.
    priority_checkpoint_id: z.string().nullable().catch(null),
    // FIELD ORDER IS LOAD-BEARING — keep a discardable nullable string LAST.
    // Measured 2026-08-07 on the J7 battle (F8, 10/20 calls): generation can
    // degenerate at the very end, spilling echoed fragments of the student's
    // own text into whatever field sits last — constrained decoding did NOT
    // hold the enum there ("confidence":"medium old old peoples in my
    // grandmother building"). A trailing ENUM therefore breaks the whole
    // response; a trailing free string absorbs the garbage while the JSON
    // stays valid, and invariant 7 already discards this value server-side.
    // `confidence` used to sit here and was removed outright: it is internal
    // (invariant 6), never rendered, and never affected a verdict — an
    // unrendered field must not be able to degrade a student's scan.
    next_question_id: z.string().nullable().catch(null),
  });
}

export type AiVerdict = z.infer<ReturnType<typeof buildVerdictSchema>>;

/** F11: the picture number a verdict from the picture variant gave; null on any other verdict. */
export function evidenceImageIdOf(v: AiVerdict["verdicts"][number] | undefined): string | null {
  const id = (v as { evidence_image_id?: unknown } | undefined)?.evidence_image_id;
  return typeof id === "string" ? id : null;
}

/** C photo addendum 1: the pictures a multi-picture verdict cites, each with its line on what is seen; null otherwise. */
export function evidenceImageRefsOf(v: AiVerdict["verdicts"][number] | undefined): Array<{ id: string; seen: string }> | null {
  const refs = (v as { evidence_image_ids?: unknown } | undefined)?.evidence_image_ids;
  if (!Array.isArray(refs)) return null;
  return refs.filter((r): r is { id: string; seen: string } => typeof r?.id === "string").map((r) => ({ id: r.id, seen: typeof r.seen === "string" ? r.seen : "" }));
}

/**
 * C photo addendum 1: the validator for a multi-picture scan. evidence_image_ids is EVIDENCE,
 * never defaulted; whether each id was sent, cited once, carries a line on what is seen and
 * reaches min_images is the host's check (lib/merge.ts).
 */
export function buildMultiImageVerdictSchema(criterion: Criterion) {
  const base = buildVerdictSchema(criterion);
  const item = base.shape.verdicts.element;
  return base.extend({
    verdicts: z.array(item.extend({ evidence_image_ids: z.array(z.object({ id: z.string(), seen: z.string() })).nullable() })),
  });
}

/**
 * F11: the validator for a scan with pictures. `evidence_image_id` is EVIDENCE, so it is
 * never defaulted (no `.catch`): a corrupt value fails the response, and the retry and
 * honest degradation follow, as for the verdict itself. Whether the number names a
 * picture actually sent is the host's check (lib/merge.ts), not the schema's.
 */
export function buildImageVerdictSchema(criterion: Criterion) {
  const base = buildVerdictSchema(criterion);
  const item = base.shape.verdicts.element;
  return base.extend({
    verdicts: z.array(item.extend({ evidence_image_id: z.string().nullable() })),
  });
}

/**
 * The schema we actually put on the wire — hand-written so the `enum` arrays
 * survive.
 *
 * The API enforces `output_config.format` by constrained decoding and DOES
 * support `enum`; the SDK's zodOutputFormat helper is what loses it (see the
 * trap note above). Passing a raw JSON Schema renormalises the sampler over
 * exactly the legal members, which kills the whole "well-formed JSON, illegal
 * value" class at its source instead of catching it afterwards. The zod
 * schema above stays as the client-side validator — belt and braces, since a
 * grammar we did not write is not something to trust blindly.
 *
 * evidence_span and the frame spans deliberately stay FREE TEXT: they are the
 * student's own words, and the server's verbatim substring check is the real
 * backstop. Never put a grammar on them — a constrained span would be a span
 * the model was forced to produce rather than one it found.
 */
export function buildVerdictJsonSchema(criterion: Criterion): Record<string, unknown> {
  const ordered = criterion.checkpoints.slice().sort((a, b) => a.order - b.order);
  const ids = ordered.map((c) => c.id);

  const nullableString = { type: ["string", "null"] };

  // Every sub-element id across the criterion, as one flat property map. Kept
  // flat rather than per-checkpoint because structured output cannot express
  // "these keys when checkpoint_id is X"; the host reads only the ids that
  // belong to the checkpoint it is looking at and ignores the rest.
  const subElementProps = Object.fromEntries(
    ordered
      .flatMap((c) => c.sub_elements ?? [])
      .map((s) => [s.id, { type: "string", enum: ["present", "absent", "unclear"] }])
  );

  // Round 4: evidence_role exists only where the pack declares a dual-role
  // policy to feed. A1 does, so its schema is byte-identical; a board without
  // one is not asked for a classification nothing would read.
  const dualRole = Boolean(criterion.judgment_rules.dual_role);
  return {
    type: "object",
    additionalProperties: false,
    required: [
      "criterion_id",
      "verdicts",
      "project_frame",
      "satisfied",
      "uncertain",
      "missing",
      ...(dualRole ? ["evidence_role"] : []),
      "priority_checkpoint_id",
      "next_question_id",
    ],
    properties: {
      criterion_id: { type: "string" },
      verdicts: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          required: [
            "checkpoint_id",
            "verdict",
            "evidence_span",
            "reason_code",
            "layer1_agreement",
            "frame_link",
            "sub_elements",
          ],
          properties: {
            checkpoint_id: { type: "string", enum: ids },
            verdict: { type: "string", enum: ["satisfied", "uncertain", "missing"] },
            evidence_span: nullableString,
            reason_code: nullableString,
            layer1_agreement: { type: "boolean" },
            frame_link: { type: "string", enum: ["same", "different", "unclear"] },
            // S2-J1. Only the ids belonging to this checkpoint are read; the
            // rest are ignored rather than rejected.
            sub_elements: {
              type: "object",
              additionalProperties: false,
              properties: subElementProps,
            },
          },
        },
      },
      project_frame: {
        type: "object",
        additionalProperties: false,
        required: ["user_span", "problem_span"],
        properties: { user_span: nullableString, problem_span: nullableString },
      },
      satisfied: { type: "array", items: { type: "string" } },
      uncertain: { type: "array", items: { type: "string" } },
      missing: { type: "array", items: { type: "string" } },
      ...(dualRole
        ? {
            evidence_role: {
              type: "string",
              enum: ["problem_exists", "supports_justification", "unclear"],
            },
          }
        : {}),
      priority_checkpoint_id: nullableString,
      next_question_id: nullableString,
    },
  };
}

/**
 * C photo addendum 1: the wire schema of a multi-picture board: the text schema with
 * `evidence_image_ids` right after `evidence_span`, required, its id enum this board's own
 * (img1 to img<max_images>). The one-picture schema below is not touched.
 */
export function buildMultiImageVerdictJsonSchema(criterion: Criterion): Record<string, unknown> {
  const max = criterion.input_images?.max_images;
  if (criterion.input_images?.image_evidence !== "multi" || max === undefined) {
    throw new Error(`multi image schema: ${criterion.criterion_id} is not a multi-picture board`);
  }
  const base = buildVerdictJsonSchema(criterion) as {
    properties: { verdicts: { items: { required: string[]; properties: Record<string, unknown> } } };
  };
  const items = base.properties.verdicts.items;
  const ref = {
    type: "object",
    properties: { id: { type: "string", enum: imageIdsFor(max) }, seen: { type: "string" } },
    required: ["id", "seen"],
    additionalProperties: false,
  };
  const properties: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(items.properties)) {
    properties[k] = v;
    if (k === "evidence_span") properties.evidence_image_ids = { anyOf: [{ type: "array", items: ref }, { type: "null" }] };
  }
  const required = items.required.flatMap((k) => (k === "evidence_span" ? [k, "evidence_image_ids"] : [k]));
  return {
    ...base,
    properties: { ...base.properties, verdicts: { ...base.properties.verdicts, items: { ...items, required, properties } } },
  };
}

/**
 * F11: the wire schema for a scan with pictures: the text schema with one property,
 * `evidence_image_id`, placed right after `evidence_span` and required. Its enum is the
 * six possible ids whatever this scan sent, so each board has one picture schema; an id
 * beyond the pictures actually sent is refused by the host. Built FROM the text schema,
 * never beside it, so the two cannot drift apart.
 */
export function buildImageVerdictJsonSchema(criterion: Criterion): Record<string, unknown> {
  const base = buildVerdictJsonSchema(criterion) as {
    properties: { verdicts: { items: { required: string[]; properties: Record<string, unknown> } } };
  };
  const items = base.properties.verdicts.items;
  const properties: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(items.properties)) {
    properties[k] = v;
    if (k === "evidence_span") properties.evidence_image_id = { anyOf: [{ type: "string", enum: [...IMAGE_IDS] }, { type: "null" }] };
  }
  const required = items.required.flatMap((k) => (k === "evidence_span" ? [k, "evidence_image_id"] : [k]));
  return {
    ...base,
    properties: { ...base.properties, verdicts: { ...base.properties.verdicts, items: { ...items, required, properties } } },
  };
}
