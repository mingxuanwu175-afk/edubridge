import { createHash } from "crypto";
import type { Criterion, TeacherPack } from "@/lib/types";
import { getAnthropicClient, analysisModel } from "./client";
import { analysisEffort } from "./effort";
import { draftHash } from "@/lib/frame";
import { normalizeForSpan, normalizeText } from "@/lib/rules/normalize";
import {
  TEACHER_SCHEMA_VERSION,
  buildTeacherJsonSchema,
  buildTeacherVerdictSchema,
  machineItems,
  type TeacherVerdict,
} from "./teacher-schema";

/**
 * THE TEACHER CALL (round 4, step 5) — a separate, independent judgment of one
 * teacher's extra requirements. It shares nothing with the official judgment
 * but the model and effort settings: its own prompt (assembled from the
 * teacher pack's judge block only), its own schema, its own cache, its own
 * route. No official result, session state or language reaches it, and
 * nothing it returns reaches an official verdict.
 *
 * It never rejects. Every failure — timeout, abort, bad JSON, API error —
 * resolves to state "unavailable", which is never cached.
 */

export type TeacherState = "judged" | "low_information" | "mock" | "unavailable" | "no_pack";

export interface TeacherItemResult {
  itemId: string;
  /** "unclear" from the model is folded into not_met here, server-side */
  status: "met" | "not_met";
  /** the verified quote, kept in the reply for tests; not rendered this round */
  evidence: string | null;
}

export interface TeacherCheck {
  state: TeacherState;
  items: TeacherItemResult[];
  /** met claims whose span failed the verbatim check (battle reports) */
  downgraded: number;
  /** the model's own output, for battle reports and replay; null without a call */
  raw: TeacherVerdict | null;
}

const MAX_TOKENS = 2000;
const TIMEOUT_MS = 15_000;

export function buildTeacherSystemPrompt(pack: TeacherPack): string {
  const j = pack.judge;
  const slug = (id: string) => id.slice(id.lastIndexOf(".") + 1);
  const items = machineItems(pack)
    .map((i) => `${i.id}: ${j.criteria[slug(i.id)]}`)
    .join("\n\n");
  const survey = j.survey.map((l) => `- ${l}`).join("\n");
  const responses = j.written_responses.map((r) => `- "${r}"`).join("\n");
  return `${j.brief_en}

## ITEMS

Judge every item below. Each id is a key of your output object.

${items}

## THE SURVEY

The class survey the persona should be built from (n=50):
${survey}

Written responses the survey collected:
${responses}

## OUTPUT

Output one JSON object and nothing else. For every item id above give:
  "status": "met" | "not_met" | "unclear"
  "evidence_span": an EXACT, VERBATIM, CONTIGUOUS substring of student_text that
                   shows the item, or null.
A "met" needs an evidence_span found verbatim in student_text; a span that is
not found there is rejected and the item counts as not met. When genuinely
unsure, "unclear". No other text, in any field.`;
}

export function buildTeacherUserPrompt(text: string): string {
  return `student_text:
"""
${text}
"""`;
}

// ── cache: the teacher call's own, never shared with the official one ──

const MAX_ENTRIES = 200;
const cache = new Map<string, TeacherCheck>();

const sha256 = (s: string) => createHash("sha256").update(s, "utf8").digest("hex");

/**
 * Key: the normalised text (draftHash, the same normalisation the frame uses),
 * the pack's identity and version, the schema version, the prompt's hash, the
 * model and the effort — and nothing else. Session state and language are not
 * inputs to this call, so they are not in the key.
 */
export function teacherCacheKey(pack: TeacherPack, text: string): string {
  return sha256(
    [
      draftHash(text),
      pack.task_id,
      pack.criterion_id,
      pack.version,
      TEACHER_SCHEMA_VERSION,
      sha256(buildTeacherSystemPrompt(pack)),
      analysisModel(),
      analysisEffort(),
    ].join("\0")
  );
}

export function clearTeacherCache(): void {
  cache.clear();
}

function remember(key: string, value: TeacherCheck): void {
  if (cache.has(key)) cache.delete(key);
  cache.set(key, value);
  if (cache.size > MAX_ENTRIES) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
}

// ── the parts of a check ──

/** Verified: "met" survives only with a verbatim span; everything else is not_met. */
function settle(pack: TeacherPack, text: string, raw: TeacherVerdict): { items: TeacherItemResult[]; downgraded: number } {
  const norm = normalizeForSpan(text);
  let downgraded = 0;
  const items = machineItems(pack).map((i) => {
    const v = raw[i.id];
    const span = v?.evidence_span ?? null;
    if (v?.status === "met") {
      const ok = span !== null && span.trim().length > 0 && norm.includes(normalizeForSpan(span));
      if (ok) return { itemId: i.id, status: "met" as const, evidence: span };
      downgraded++;
    }
    return { itemId: i.id, status: "not_met" as const, evidence: null };
  });
  return { items, downgraded };
}

/**
 * The demo parachute: deterministic, no network, every quoted span a real
 * substring. Alternate machine items are met, each quoting one sentence of
 * the text. Displayed exactly as a judged result, with no label.
 */
function mockVerdict(pack: TeacherPack, text: string): TeacherVerdict {
  const sentences = text.split(/(?<=[.!?。！？])\s*/).map((s) => s.trim()).filter(Boolean);
  return Object.fromEntries(
    machineItems(pack).map((i, n) => {
      const sentence = sentences[n % Math.max(1, sentences.length)];
      return [i.id, n % 2 === 0 && sentence ? { status: "met", evidence_span: sentence } : { status: "not_met", evidence_span: null }];
    })
  ) as TeacherVerdict;
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

/**
 * Run one teacher check. NEVER rejects: the caller gets a state for every
 * outcome, and an abort after the browser gave up leaves no unhandled
 * rejection behind.
 */
export async function runTeacherCheck(input: {
  criterion: Criterion;
  pack: TeacherPack;
  text: string;
  mock?: boolean;
  signal?: AbortSignal;
}): Promise<TeacherCheck> {
  const { criterion, pack, text } = input;
  try {
    // Too short: the same threshold as the scan, counted the way the scan
    // counts (normalizeText also counts Chinese). Zero calls.
    if (normalizeText(text).wordCount < criterion.detection_policy.short_input_bypass.token_threshold) {
      return { state: "low_information", items: [], downgraded: 0, raw: null };
    }
    if (input.mock) {
      const raw = mockVerdict(pack, text);
      return { state: "mock", ...settle(pack, text, raw), raw };
    }

    const key = teacherCacheKey(pack, text);
    const hit = cache.get(key);
    if (hit) {
      cache.delete(key);
      cache.set(key, hit);
      return hit;
    }

    const client = getAnthropicClient();
    const schema = buildTeacherVerdictSchema(pack);
    const response = await client.messages.create(
      {
        model: analysisModel(),
        max_tokens: MAX_TOKENS,
        system: [{ type: "text" as const, text: buildTeacherSystemPrompt(pack) }],
        output_config: {
          effort: analysisEffort(),
          format: { type: "json_schema" as const, schema: buildTeacherJsonSchema(pack) },
        },
        messages: [{ role: "user" as const, content: buildTeacherUserPrompt(text) }],
      },
      // Per request, leaving the shared client untouched: no retry (the
      // official scan owns the retry budget on a shared rate limit), and a
      // timeout well inside the route's 30s and the browser's 20s give-up.
      { signal: input.signal, timeout: TIMEOUT_MS, maxRetries: 0 }
    );
    for (const block of response.content) {
      if (block.type !== "text" || block.text.trim().length === 0) continue;
      const parsed = schema.safeParse(safeJson(block.text));
      if (parsed.success) {
        const raw = parsed.data as TeacherVerdict;
        const result: TeacherCheck = { state: "judged", ...settle(pack, text, raw), raw };
        // ids, statuses and counts only — never student text: the footer tells
        // students nothing they paste is stored on a server.
        console.info(
          "[teacher] judged",
          `${pack.task_id}/${pack.criterion_id}@${pack.version}`,
          `met=${result.items.filter((i) => i.status === "met").length}/${result.items.length}`,
          `downgraded=${result.downgraded}`
        );
        remember(key, result);
        return result;
      }
    }
    console.warn(
      "[teacher] no text block validated:",
      `stop_reason=${response.stop_reason}`,
      `out=${response.usage?.output_tokens}`,
      `thinking=${(response.usage as { output_tokens_details?: { thinking_tokens?: number } } | undefined)?.output_tokens_details?.thinking_tokens}`,
      `blocks=${response.content.map((b) => b.type).join("+")}`
    );
    return { state: "unavailable", items: [], downgraded: 0, raw: null };
  } catch (err) {
    console.warn("[teacher] call failed:", err instanceof Error ? `${err.name}: ${err.message}` : String(err));
    return { state: "unavailable", items: [], downgraded: 0, raw: null };
  }
}
