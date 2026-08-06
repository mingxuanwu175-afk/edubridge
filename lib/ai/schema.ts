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
 */

// Bumped whenever the structured-output shape changes — a cache-key
// ingredient (J3①): verdicts parsed under an older shape must never replay
// into a merge that expects the newer one.
// "2" = J2 evidence_role; "3" = J4 project_frame + per-verdict frame_link.
export const SCHEMA_VERSION = "3";

export function buildVerdictSchema(criterion: Criterion) {
  const ids = criterion.checkpoints
    .slice()
    .sort((a, b) => a.order - b.order)
    .map((c) => c.id) as [string, ...string[]];

  return z.object({
    criterion_id: z.string(),
    verdicts: z.array(
      z.object({
        checkpoint_id: z.enum(ids),
        verdict: z.enum(["satisfied", "uncertain", "missing"]),
        evidence_span: z.string().nullable(),
        reason_code: z.string().nullable(),
        layer1_agreement: z.boolean(),
        // J4: does this checkpoint's material belong to the same project
        // frame as the stated problem? Caps apply server-side, and only to
        // context/evidence/justification.
        frame_link: z.enum(["same", "different", "unclear"]),
      })
    ),
    // J4: the project frame — who the project is for and the FIRST problem
    // statement attached to them, both verbatim (server-verified substrings).
    project_frame: z.object({
      user_span: z.string().nullable(),
      problem_span: z.string().nullable(),
    }),
    satisfied: z.array(z.string()),
    uncertain: z.array(z.string()),
    missing: z.array(z.string()),
    // J2: typed role of the strongest external source found (dual-role
    // policy `role2-credits-justification`). Never free text; the merge layer
    // turns supports_justification into cause=benefit_source_only.
    evidence_role: z.enum(["problem_exists", "supports_justification", "unclear"]),
    priority_checkpoint_id: z.enum(ids).nullable(),
    next_question_id: z.string().nullable(),
    confidence: z.enum(["high", "medium", "low"]),
  });
}

export type AiVerdict = z.infer<ReturnType<typeof buildVerdictSchema>>;
