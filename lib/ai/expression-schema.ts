import { z } from "zod";
import { EXPRESSION_MODEL_CATEGORIES } from "@/lib/types";

/**
 * F14 the expression layer (design §4.3): what the model may return. No free-text field
 * reaches the screen: `span` is only looked up in the draft (lib/expression/locate.ts),
 * and what is shown is the draft's own slice. Written by hand so the enum stays on the wire.
 */

// Bumped whenever the shape changes; part of the cache key.
export const EXPRESSION_SCHEMA_VERSION = "1";

export const EXPRESSION_JSON_SCHEMA: Record<string, unknown> = {
  type: "object",
  additionalProperties: false,
  required: ["flags"],
  properties: {
    flags: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["category", "span"],
        properties: {
          category: { type: "string", enum: [...EXPRESSION_MODEL_CATEGORIES] },
          span: { type: "string" },
        },
      },
    },
  },
};

/**
 * Not strict: a field the model adds is dropped, never read. `category` is a plain string
 * here because the enum is not guaranteed (CLAUDE.md, SDK trap 4); the host keeps only the
 * four it knows and drops the rest, never defaulting one.
 */
export const ExpressionModelReplySchema = z.object({
  flags: z.array(z.object({ category: z.string(), span: z.string() })),
});
export type ExpressionModelReply = z.infer<typeof ExpressionModelReplySchema>;
