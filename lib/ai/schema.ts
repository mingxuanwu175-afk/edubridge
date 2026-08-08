import { z } from "zod";
import type { Criterion } from "@/lib/types";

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
// "7" = S2-J1 sub_elements (presentation + question targeting only);
// "8" = sub_elements hoisted to the top level and REQUIRED, so a "missing"
//       verdict can no longer silently omit the halves (measured: 42 of 55
//       missing verdicts returned none).
export const SCHEMA_VERSION = "8";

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
    // S2-J1 — DISCARDABLE BY CONSTRUCTION. Which halves of each compound
    // checkpoint are present, keyed by namespaced id across all five.
    //
    // TOP LEVEL, not inside each verdict (schema v8). Inside the verdict array
    // the item schema is shared by all five checkpoints, so `required` could
    // only have meant "every checkpoint reports every other checkpoint's
    // halves" — i.e. it could not be used at all. Hoisted, `required` says
    // exactly what it should: report all ten. That matters because the
    // measured failure was omission, not corruption — 42 of 55 "missing"
    // verdicts returned no halves, and "missing" is precisely where knowing
    // which half is absent has the most value.
    //
    // STRICTLY NON-GATING remains: merge reads these to describe a verdict and
    // to aim the next question, never to decide one. That is a risk decision —
    // ten model-emitted enums whose values, per the SDK trap above, are only
    // client-side validated. `.catch({})` because a wrong mark is a cosmetic
    // miss while a rejected response costs the student all five checkpoints.
    sub_elements: z
      .record(z.string(), z.enum(["present", "absent", "unclear"]))
      .catch({}),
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
      "evidence_role",
      "sub_elements",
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
          ],
          properties: {
            checkpoint_id: { type: "string", enum: ids },
            verdict: { type: "string", enum: ["satisfied", "uncertain", "missing"] },
            evidence_span: nullableString,
            reason_code: nullableString,
            layer1_agreement: { type: "boolean" },
            frame_link: { type: "string", enum: ["same", "different", "unclear"] },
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
      evidence_role: {
        type: "string",
        enum: ["problem_exists", "supports_justification", "unclear"],
      },
      // Every id REQUIRED: omission was the measured failure mode, and
      // constrained decoding is the only thing that actually prevents it.
      sub_elements: {
        type: "object",
        additionalProperties: false,
        required: Object.keys(subElementProps),
        properties: subElementProps,
      },
      priority_checkpoint_id: nullableString,
      next_question_id: nullableString,
    },
  };
}
