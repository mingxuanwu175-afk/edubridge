import { z } from "zod";
import type { TeacherPack } from "@/lib/types";

/**
 * The teacher call's output shape (round 4, step 5) — its own schema, never the
 * official one. One required property per MACHINE-judgeable item; an item the
 * machine cannot see (the image) is not in the schema at all, so the model is
 * never asked about it. Real enums on the wire (raw JSON Schema), and
 * evidence_span sits LAST in every item for the same reason as the official
 * schemas: end-of-generation garbage lands where the verbatim check rejects it.
 * No other free-text field exists.
 */

// A teacher-call cache-key ingredient: bump when this shape changes.
export const TEACHER_SCHEMA_VERSION = "1";

export const TEACHER_STATUSES = ["met", "not_met", "unclear"] as const;

export function machineItems(pack: TeacherPack) {
  return pack.display.items.filter((i) => i.machine);
}

export const slugOfItem = (id: string) => id.slice(id.lastIndexOf(".") + 1);

/** G10 fix round: an item whose criterion counts instances (judge.counts). */
export const isCounted = (pack: TeacherPack, itemId: string) => pack.judge.counts?.[slugOfItem(itemId)] !== undefined;

/**
 * The machine items one call judges: all of them, or one of the pack's call_groups
 * (G10 fix round: C1's ten items in two calls). A pack without groups has one call.
 */
export function callGroupItems(pack: TeacherPack, group?: readonly string[]) {
  const all = machineItems(pack);
  return group ? all.filter((i) => group.includes(slugOfItem(i.id))) : all;
}

const SINGLE_ITEM = {
  type: "object",
  additionalProperties: false,
  required: ["status", "evidence_span"],
  properties: {
    status: { type: "string", enum: [...TEACHER_STATUSES] },
    evidence_span: { type: ["string", "null"] },
  },
};
/** a counted item: one verbatim quote per instance, an array (never null), quotes last */
const COUNTED_ITEM = {
  type: "object",
  additionalProperties: false,
  required: ["status", "evidence_spans"],
  properties: {
    status: { type: "string", enum: [...TEACHER_STATUSES] },
    evidence_spans: { type: "array", items: { type: "string" } },
  },
};

export function buildTeacherJsonSchema(pack: TeacherPack, group?: readonly string[]): Record<string, unknown> {
  const items = callGroupItems(pack, group);
  const ids = items.map((i) => i.id);
  return {
    type: "object",
    additionalProperties: false,
    required: ids,
    properties: Object.fromEntries(ids.map((id) => [id, isCounted(pack, id) ? COUNTED_ITEM : SINGLE_ITEM])),
  };
}

/**
 * Client-side validation of what came back. STRICT on `status`: it is the
 * judgment, and a defaulted judgment would be an invented one — a corrupt
 * value fails the parse and the call degrades to "unavailable".
 */
export function buildTeacherVerdictSchema(pack: TeacherPack, group?: readonly string[]) {
  const item = z.object({
    status: z.enum(TEACHER_STATUSES),
    evidence_span: z.string().nullable(),
  });
  const counted = z.object({
    status: z.enum(TEACHER_STATUSES),
    evidence_spans: z.array(z.string()),
  });
  return z.object(Object.fromEntries(callGroupItems(pack, group).map((i) => [i.id, isCounted(pack, i.id) ? counted : item])));
}
export type TeacherVerdictItem = { status: (typeof TEACHER_STATUSES)[number]; evidence_span?: string | null; evidence_spans?: string[] };
export type TeacherVerdict = Record<string, TeacherVerdictItem>;

// ── D5 answer mode: one item, one answer ──

// A cache-key ingredient of the answer mode: bump when this shape changes.
export const TEACHER_ANSWER_SCHEMA_VERSION = "1";

/**
 * The answer mode judges ONE item against ONE answer, so the shape is the
 * draft mode's per-item object on its own: the same two fields, real enums,
 * evidence_span last, no other free text.
 */
export function buildTeacherAnswerJsonSchema(counted = false): Record<string, unknown> {
  if (counted) return COUNTED_ITEM;
  return {
    type: "object",
    additionalProperties: false,
    required: ["status", "evidence_span"],
    properties: {
      status: { type: "string", enum: [...TEACHER_STATUSES] },
      evidence_span: { type: ["string", "null"] },
    },
  };
}

/** Strict on `status`, as in the draft mode: a corrupt verdict degrades the call. */
export const TeacherAnswerVerdictSchema = z.object({
  status: z.enum(TEACHER_STATUSES),
  evidence_span: z.string().nullable(),
});
export const TeacherCountedAnswerVerdictSchema = z.object({
  status: z.enum(TEACHER_STATUSES),
  evidence_spans: z.array(z.string()),
});
export type TeacherAnswerVerdict = TeacherVerdictItem;

// ── T1: the hint after a failed answer — its own call, its own shape ──

// A hint-cache-key ingredient: bump when this shape changes.
// 2 (T1 addendum 2): line may be null.
// 3 (T1 addendum 4): no line at all — the ids of the missing parts.
export const TEACHER_HINT_SCHEMA_VERSION = "3";

/**
 * The hint call's whole output obligation: the ids of the parts of "what to
 * include" the answer does not yet contain, and nothing else — no free text, no
 * status, no evidence. The verdict was reached by the answer call; the words the
 * student sees are the product owner's parts in a fixed frame
 * (lib/teacher-hint-parts.ts). An empty list is the honest "I can't name one":
 * the student gets the fixed sentence. The ids are plain strings on purpose —
 * the SDK does not enforce enums on the wire, so the host drops any id it does
 * not know rather than trusting a declared set.
 */
export function buildTeacherHintJsonSchema(): Record<string, unknown> {
  return {
    type: "object",
    additionalProperties: false,
    required: ["missing"],
    properties: { missing: { type: "array", items: { type: "string" } } },
  };
}

export const TeacherHintSchema = z.object({ missing: z.array(z.unknown()) });
