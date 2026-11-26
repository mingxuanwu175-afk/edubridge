import { createHash } from "crypto";
import type { Criterion, TeacherPack } from "@/lib/types";
import { getAnthropicClient, analysisModel } from "./client";
import { analysisEffort } from "./effort";
import { draftHash } from "@/lib/frame";
import { normalizeForSpan, normalizeText } from "@/lib/rules/normalize";
import {
  TEACHER_ANSWER_SCHEMA_VERSION,
  TEACHER_HINT_SCHEMA_VERSION,
  TEACHER_SCHEMA_VERSION,
  TeacherAnswerVerdictSchema,
  TeacherHintSchema,
  buildTeacherAnswerJsonSchema,
  buildTeacherHintJsonSchema,
  buildTeacherJsonSchema,
  buildTeacherVerdictSchema,
  callGroupItems,
  isCounted,
  machineItems,
  TeacherCountedAnswerVerdictSchema,
  type TeacherAnswerVerdict,
  type TeacherVerdict,
} from "./teacher-schema";
import { isTemplateWording } from "@/lib/teacher-template";
import { isRetryable, retryClock, retryDelayMs } from "./attempts";
import { hintPartIds, missingPartIndexes, renderHint, type HintLang } from "@/lib/teacher-hint-parts";
import { getUiCopy } from "@/content/registry";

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

/** G10 fix round: why the host turned a met into not met (battle reports only; never sent to the browser) */
export type TeacherDowngradeCause = "span_not_found" | "teacher_template_echo" | "count_short" | "call_failed";

export interface TeacherCheck {
  state: TeacherState;
  items: TeacherItemResult[];
  /** met claims whose span failed the verbatim check (battle reports) */
  downgraded: number;
  /** the model's own output, for battle reports and replay; null without a call */
  raw: TeacherVerdict | null;
  /** G10 fix round: item id → why the host refused its met; absent when nothing was refused */
  causes?: Record<string, TeacherDowngradeCause>;
}

const MAX_TOKENS = 2000;
const TIMEOUT_MS = 15_000;

const slugOf = (id: string) => id.slice(id.lastIndexOf(".") + 1);

/**
 * The survey section, shared by both modes so the two can never drift apart. Its two
 * introducing lines come from the pack (G10 order: a pack may have no survey); with none it
 * is empty, and the prompt goes straight from the items to the output rules. It ends in its
 * own blank line, so a pack with a survey builds the prompt it always built, byte for byte
 * (test/prompt-dump.test.ts pins both modes for G9).
 */
function surveySection(pack: TeacherPack): string {
  const j = pack.judge;
  if (j.survey.length === 0 && j.written_responses.length === 0) return "";
  const parts: string[] = [];
  if (j.survey.length) parts.push(`${j.survey_intro_en}\n${j.survey.map((l) => `- ${l}`).join("\n")}`);
  if (j.written_responses.length) parts.push(`${j.written_responses_intro_en}\n${j.written_responses.map((r) => `- "${r}"`).join("\n")}`);
  return `## THE SURVEY\n\n${parts.join("\n\n")}\n\n`;
}

export function buildTeacherSystemPrompt(pack: TeacherPack, group?: readonly string[]): string {
  const j = pack.judge;
  const inCall = callGroupItems(pack, group);
  const items = inCall.map((i) => `${i.id}: ${j.criteria[slugOf(i.id)]}`).join("\n\n");
  const counted = inCall.filter((i) => isCounted(pack, i.id)).map((i) => i.id);
  return `${j.brief_en}

## ITEMS

Judge every item below. Each id is a key of your output object.

${items}

${surveySection(pack)}${counted.length ? countedOutput(counted, "student_text") : `## OUTPUT

Output one JSON object and nothing else. For every item id above give:
  "status": "met" | "not_met" | "unclear"
  "evidence_span": an EXACT, VERBATIM, CONTIGUOUS substring of student_text that
                   shows the item, or null.
A "met" needs an evidence_span found verbatim in student_text; a span that is
not found there is rejected and the item counts as not met. When genuinely
unsure, "unclear". No other text, in any field.`}`;
}

/**
 * G10 fix round (the architect, 2026-11-26): the output block when some items count
 * instances. The host does the counting; the model only quotes each instance once. A pack
 * with no counted items never reaches this, so its prompt is the one it always had.
 */
function countedOutput(counted: readonly string[], source: "student_text" | "the answer"): string {
  return `## OUTPUT

Output one JSON object and nothing else. For every item give "status":
"met" | "not_met" | "unclear", and its evidence:

- These items count separate instances: ${counted.join(", ")}.
  For each of them give "evidence_spans": a list with one EXACT, VERBATIM,
  CONTIGUOUS substring of ${source} for EACH separate instance the item counts
  (each test, each dimension, each reason, each step, each part), a different
  instance in every entry and none twice; an empty list when there is none.
- For every other item give "evidence_span": an EXACT, VERBATIM, CONTIGUOUS
  substring of ${source} that shows the item, or null.

Evidence not found verbatim in ${source} is rejected. A counted item is met only
when enough separate instances are quoted. When genuinely unsure, "unclear".
No other text, in any field.`;
}

/**
 * G10 fix round 2, per_item: the system prompt every item's call shares, word for word, so the
 * calls of one check share it (and the draft block after it) as a cached prefix. The item comes
 * last, in the user turn (buildTeacherItemTurn).
 */
export function buildTeacherPerItemSystemPrompt(pack: TeacherPack): string {
  const j = pack.judge;
  return `${j.brief_en}

## ONE ITEM

The student's text comes first; the ONE item to judge comes after it. Judge only
that item.

${surveySection(pack)}## OUTPUT

Output one JSON object and nothing else:
  "status": "met" | "not_met" | "unclear"
and the evidence the item's line asks for:
- an item marked (counted) counts separate instances: "evidence_spans", a list
  with one EXACT, VERBATIM, CONTIGUOUS substring of student_text for EACH
  separate instance of what the item counts (each test, each dimension, each
  reason, each step, each part), a different instance in every entry and none
  twice; an empty list when there is none;
- any other item: "evidence_span", an EXACT, VERBATIM, CONTIGUOUS substring of
  student_text that shows the item, or null.
Evidence not found verbatim in student_text is rejected. A counted item is met
only when enough separate instances of what it counts are quoted. When genuinely
unsure, "unclear". No other text, in any field.`;
}

/** The item's line, after the draft block. */
export function buildTeacherItemTurn(pack: TeacherPack, itemId: string): string {
  return `## ITEM

${itemId}${isCounted(pack, itemId) ? " (counted)" : ""}: ${pack.judge.criteria[slugOf(itemId)]}`;
}

/** Every prompt the draft check sends, in order: one, one per call group, or one per item. */
export function teacherDraftPrompts(pack: TeacherPack): string[] {
  if (pack.judge.draft_call === "per_item") {
    const system = buildTeacherPerItemSystemPrompt(pack);
    return machineItems(pack).map((i) => `${system}\0${buildTeacherItemTurn(pack, i.id)}`);
  }
  const groups = pack.judge.call_groups;
  return groups ? groups.map((g) => buildTeacherSystemPrompt(pack, g)) : [buildTeacherSystemPrompt(pack)];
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
      sha256(teacherDraftPrompts(pack).join("\0")),
      analysisModel(),
      analysisEffort(),
    ].join("\0")
  );
}

export function clearTeacherCache(): void {
  cache.clear();
  answerCache.clear();
  hintCache.clear();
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

/**
 * The quotes of one counted item that the host accepts as separate instances: found verbatim
 * in `source`, not the courseware's own wording, and none the same as (or inside) another.
 */
function countedInstances(spans: readonly string[] | undefined, source: string, templates: readonly string[]): { kept: string[]; template: boolean } {
  const norm = normalizeForSpan(source);
  const kept: string[] = [];
  const keptNorm: string[] = [];
  let template = false;
  for (const s of spans ?? []) {
    const n = normalizeForSpan(s);
    if (n.trim().length === 0 || !norm.includes(n)) continue;
    if (isTemplateWording(s, templates)) {
      template = true;
      continue;
    }
    if (keptNorm.some((k) => k.includes(n) || n.includes(k))) continue;
    kept.push(s);
    keptNorm.push(n);
  }
  return { kept, template };
}

/** F13 fix: list separators inside one quote: commas, semicolons, "and", and their Chinese forms */
const LIST_SEPARATOR = /\s*(?:[,;，；、]|and|以及|和|及)\s*/i;

/**
 * F13 fix (the architect's ruling, 2026-11-26), ANSWER path only: how many distinct items the
 * verified quotes list. One quote listing several items with commas, semicolons or "and" counts
 * as that many; every item is a piece of the verbatim quote, so it is in the answer. A piece that
 * is inside another, or repeats one, counts once. A quote with no separator counts as one.
 */
export function listedCount(quotes: readonly string[]): number {
  const parts: string[] = [];
  for (const q of quotes)
    for (const piece of q.split(LIST_SEPARATOR)) {
      const n = normalizeForSpan(piece).replace(/[.。]+$/, "").trim();
      if (!n || parts.some((k) => k.includes(n) || n.includes(k))) continue;
      parts.push(n);
    }
  return parts.length;
}

/**
 * Verified: "met" survives only with a verbatim span; everything else is not_met. G10 fix
 * round, for a pack that declares them (a pack without changes nothing): a quote that is the
 * courseware's own wording is refused (teacher_template_echo), and a counted item is met only
 * with enough separate, verified instances (count_short), counted by the host.
 */
export function settleTeacherVerdict(pack: TeacherPack, text: string, raw: TeacherVerdict): { items: TeacherItemResult[]; downgraded: number; causes?: Record<string, TeacherDowngradeCause> } {
  const norm = normalizeForSpan(text);
  const templates = (pack.judge.template_lines ?? []).map((t) => t.text);
  const counts = pack.judge.counts ?? {};
  const causes: Record<string, TeacherDowngradeCause> = {};
  let downgraded = 0;
  // every counted item's accepted instances first: a "more than half of" rule reads another item's
  const instances: Record<string, { kept: string[]; template: boolean }> = {};
  for (const i of machineItems(pack)) if (isCounted(pack, i.id)) instances[slugOf(i.id)] = countedInstances(raw[i.id]?.evidence_spans, text, templates);
  const items = machineItems(pack).map((i) => {
    const v = raw[i.id];
    const slug = slugOf(i.id);
    if (v?.status !== "met") return { itemId: i.id, status: "not_met" as const, evidence: null };
    const rule = counts[slug];
    if (rule) {
      const got = instances[slug];
      const base = rule.more_than_half_of ? (instances[rule.more_than_half_of]?.kept.length ?? 0) : 0;
      const enough = got.kept.length >= rule.min && (!rule.more_than_half_of || got.kept.length * 2 > base);
      if (enough) return { itemId: i.id, status: "met" as const, evidence: got.kept[0] };
      downgraded++;
      causes[i.id] = got.kept.length === 0 && got.template ? "teacher_template_echo" : got.kept.length === 0 && (v.evidence_spans ?? []).length > 0 ? "span_not_found" : "count_short";
      return { itemId: i.id, status: "not_met" as const, evidence: null };
    }
    const span = v.evidence_span ?? null;
    const ok = span !== null && span.trim().length > 0 && norm.includes(normalizeForSpan(span));
    if (ok && !isTemplateWording(span, templates)) return { itemId: i.id, status: "met" as const, evidence: span };
    downgraded++;
    causes[i.id] = ok ? "teacher_template_echo" : "span_not_found";
    return { itemId: i.id, status: "not_met" as const, evidence: null };
  });
  // a pack with neither field keeps its old result shape exactly (no causes key)
  return pack.judge.counts || pack.judge.template_lines ? { items, downgraded, causes } : { items, downgraded };
}
const settle = settleTeacherVerdict;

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
      const met = n % 2 === 0 && sentence;
      if (isCounted(pack, i.id)) return [i.id, met ? { status: "met", evidence_spans: [sentence] } : { status: "not_met", evidence_spans: [] }];
      return [i.id, met ? { status: "met", evidence_span: sentence } : { status: "not_met", evidence_span: null }];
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
    // F13 wrap-up (teacher_g10_answer_only_order.md v1): a pack judged from answers only. A draft
    // makes no model call and no host check; every item stays not confirmed yet (the blue ring)
    // until its question is answered. Before mock, so a demo draft lights nothing either.
    if (pack.judge.draft_call === "off") {
      return { state: "judged", items: machineItems(pack).map((i) => ({ itemId: i.id, status: "not_met" as const, evidence: null })), downgraded: 0, raw: null };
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

    if (pack.judge.draft_call === "per_item") {
      const result = await runPerItem(pack, text, input.signal);
      // a check with an item that failed is not remembered: the next scan asks again
      if (result.state === "judged" && !Object.values(result.causes ?? {}).includes("call_failed")) remember(key, result);
      return result;
    }
    // G10 fix round: a pack with call_groups is judged in one call per group, side by side
    // (each inside the same per-call timeout); one failed group fails the check.
    const groups: Array<readonly string[] | undefined> = pack.judge.call_groups ?? [undefined];
    const parts = await Promise.all(groups.map((g) => callTeacherDraft(pack, text, g, input.signal)));
    if (parts.every((x): x is TeacherVerdict => x !== null)) {
      const raw = Object.assign({}, ...parts) as TeacherVerdict;
      const result: TeacherCheck = { state: "judged", ...settle(pack, text, raw), raw };
      // ids, statuses and counts only — never student text: the footer tells
      // students this tool doesn't save what they paste in a database, and a
      // platform log is a store too.
      console.info(
        "[teacher] judged",
        `${pack.task_id}/${pack.criterion_id}@${pack.version}`,
        `met=${result.items.filter((i) => i.status === "met").length}/${result.items.length}`,
        `downgraded=${result.downgraded}`
      );
      remember(key, result);
      return result;
    }
    return { state: "unavailable", items: [], downgraded: 0, raw: null };
  } catch (err) {
    console.warn("[teacher] call failed:", err instanceof Error ? `${err.name}: ${err.message}` : String(err));
    return { state: "unavailable", items: [], downgraded: 0, raw: null };
  }
}

/**
 * G10 fix round 2 (the architect, 2026-11-26): the draft, one item per call, side by side, inside
 * ONE deadline of TIMEOUT_MS for the whole check. An item whose call fails or runs out of time is
 * not judged: it shows as not met (the "not confirmed yet" ring every unconfirmed item has) with
 * the cause call_failed, never met; the other items stand. Only when every item fails is the
 * check unavailable. A retryable error (429, 5xx, a dropped connection) is retried after the
 * SDK's own wait while time is left.
 */
async function runPerItem(pack: TeacherPack, text: string, signal?: AbortSignal): Promise<TeacherCheck> {
  const deadline = Date.now() + TIMEOUT_MS;
  const system = buildTeacherPerItemSystemPrompt(pack);
  const items = machineItems(pack);
  const replies = await Promise.all(items.map((i) => callTeacherItem(pack, text, system, i.id, deadline, signal)));
  if (replies.every((r) => r === null)) return { state: "unavailable", items: [], downgraded: 0, raw: null };
  const raw: TeacherVerdict = {};
  const failed: string[] = [];
  items.forEach((i, n) => {
    const r = replies[n];
    if (r) raw[i.id] = r;
    else {
      failed.push(i.id);
      raw[i.id] = isCounted(pack, i.id) ? { status: "not_met", evidence_spans: [] } : { status: "not_met", evidence_span: null };
    }
  });
  const settled = settle(pack, text, raw);
  const causes = { ...(settled.causes ?? {}) };
  for (const id of failed) causes[id] = "call_failed";
  console.info(
    "[teacher] judged per item",
    `${pack.task_id}/${pack.criterion_id}@${pack.version}`,
    `met=${settled.items.filter((i) => i.status === "met").length}/${settled.items.length}`,
    `downgraded=${settled.downgraded}`,
    `failed=${failed.length}`
  );
  return { state: "judged", items: settled.items, downgraded: settled.downgraded, raw, causes };
}

/** One item's call. null when it failed or ran out of time; never rejects. */
async function callTeacherItem(pack: TeacherPack, text: string, system: string, itemId: string, deadline: number, signal?: AbortSignal): Promise<TeacherVerdict[string] | null> {
  const counted = isCounted(pack, itemId);
  const schema = counted ? TeacherCountedAnswerVerdictSchema : TeacherAnswerVerdictSchema;
  for (let attempt = 0; ; attempt++) {
    const left = deadline - Date.now();
    if (left < 1_000) return null;
    try {
      const response = await getAnthropicClient().messages.create(
        {
          model: analysisModel(),
          max_tokens: MAX_TOKENS,
          system: [{ type: "text" as const, text: system }],
          output_config: {
            effort: analysisEffort(),
            format: { type: "json_schema" as const, schema: buildTeacherAnswerJsonSchema(counted) },
          },
          messages: [
            {
              role: "user" as const,
              content: [
                // the draft first, marked for caching: every item's call of this check shares it
                { type: "text" as const, text: buildTeacherUserPrompt(text), cache_control: { type: "ephemeral" as const } },
                { type: "text" as const, text: buildTeacherItemTurn(pack, itemId) },
              ],
            },
          ],
        },
        { signal, timeout: left, maxRetries: 0 }
      );
      for (const block of response.content) {
        if (block.type !== "text" || block.text.trim().length === 0) continue;
        const parsed = schema.safeParse(safeJson(block.text));
        if (parsed.success) return parsed.data as TeacherVerdict[string];
      }
      return null;
    } catch (err) {
      const wait = retryDelayMs(err);
      if (attempt >= 2 || !isRetryable(err) || deadline - Date.now() - wait < 2_000) {
        console.warn("[teacher] item call failed:", slugOf(itemId), err instanceof Error ? err.name : "error");
        return null;
      }
      await retryClock.sleep(wait);
    }
  }
}

/** One draft call (the whole pack, or one call group). null when nothing valid came back; may reject. */
async function callTeacherDraft(pack: TeacherPack, text: string, group: readonly string[] | undefined, signal?: AbortSignal): Promise<TeacherVerdict | null> {
  const schema = buildTeacherVerdictSchema(pack, group);
  const response = await getAnthropicClient().messages.create(
    {
      model: analysisModel(),
      max_tokens: MAX_TOKENS,
      system: [{ type: "text" as const, text: buildTeacherSystemPrompt(pack, group) }],
      output_config: {
        effort: analysisEffort(),
        format: { type: "json_schema" as const, schema: buildTeacherJsonSchema(pack, group) },
      },
      messages: [{ role: "user" as const, content: buildTeacherUserPrompt(text) }],
    },
    // Per request, leaving the shared client untouched: no retry (the
    // official scan owns the retry budget on a shared rate limit), and a
    // timeout well inside the route's 30s and the browser's 20s give-up.
    { signal, timeout: TIMEOUT_MS, maxRetries: 0 }
  );
  for (const block of response.content) {
    if (block.type !== "text" || block.text.trim().length === 0) continue;
    const parsed = schema.safeParse(safeJson(block.text));
    if (parsed.success) return parsed.data as TeacherVerdict;
  }
  console.warn(
    "[teacher] no text block validated:",
    `stop_reason=${response.stop_reason}`,
    `out=${response.usage?.output_tokens}`,
    `thinking=${(response.usage as { output_tokens_details?: { thinking_tokens?: number } } | undefined)?.output_tokens_details?.thinking_tokens}`,
    `blocks=${response.content.map((b) => b.type).join("+")}`
  );
  return null;
}

// ═══ D5: the answer mode — one teacher item, one student answer ═══
//
// The teacher layer's own questions. The answer is judged here and ONLY here:
// it never enters an official call (the official answer route's history holds
// official questions and answers only). Same model, effort, per-request
// options and never-reject contract as the draft mode; its own prompt, schema
// and cache. No 25-word threshold: a one-word answer ("Mia") is a real answer
// to "What is your persona's name?".

export interface TeacherAnswerCheck {
  state: "judged" | "mock" | "unavailable";
  /** the one item's result; null when nothing was judged */
  item: TeacherItemResult | null;
  /** a met whose span failed the verbatim check against the ANSWER */
  downgraded: number;
  raw: TeacherAnswerVerdict | null;
  /**
   * T1: set by the route after the verdict, never by this call — the missing
   * parts, rendered, for a judged not_met, else null. It is read by no judgment.
   */
  hint?: string | null;
}

/** The machine-judgeable item with this id, or null — the route answers 400 on null. */
export function answerableItem(pack: TeacherPack, itemId: string) {
  return machineItems(pack).find((i) => i.id === itemId && i.question !== undefined) ?? null;
}

/**
 * Assembled from the judge block like the draft mode, with the one item's
 * criterion (the same text, 9.4) and one added rule: evidence may come only
 * from the answer. Depends on nothing but its cache-key inputs.
 */
export function buildTeacherAnswerSystemPrompt(pack: TeacherPack, itemId: string): string {
  const j = pack.judge;
  return `${j.brief_en}

## ONE ITEM, ONE ANSWER

The student was asked one question about the item below and answered it.
Decide whether the ANSWER meets the item. The student's draft is shown as
background only: evidence may come only from the answer, never from the draft.

## ITEM

${itemId}: ${j.criteria[slugOf(itemId)]}

${surveySection(pack)}${isCounted(pack, itemId) ? `## OUTPUT

Output one JSON object and nothing else:
  "status": "met" | "not_met" | "unclear"
  "evidence_spans": a list with one EXACT, VERBATIM, CONTIGUOUS substring of the
                    answer for EACH separate instance the item counts (each test,
                    each dimension, each reason, each step, each part), a
                    different instance in every entry and none twice; an empty
                    list when there is none.
Evidence not found verbatim in the answer, including any taken from the draft,
is rejected. The item is met only when enough separate instances are quoted.
When genuinely unsure, "unclear". No other text, in any field.` : `## OUTPUT

Output one JSON object and nothing else:
  "status": "met" | "not_met" | "unclear"
  "evidence_span": an EXACT, VERBATIM, CONTIGUOUS substring of the answer that
                   shows the item, or null.
A "met" needs an evidence_span found verbatim in the answer; a span that is
not found there, including one taken from the draft, is rejected and the item
counts as not met. When genuinely unsure, "unclear". No other text, in any field.`}`;
}

/**
 * The question's STEM only, in English — the "what to include" clause is not a
 * judgment input (the 2026-08-09 ruling, same as the official answer path). The
 * stem comes from the pack by item id, never from the client.
 */
export function buildTeacherAnswerUserPrompt(stem: string, answer: string, scannedText: string): string {
  return `background — the student's draft (never evidence):
"""
${scannedText}
"""

question:
"""
${stem}
"""

answer:
"""
${answer}
"""`;
}

const answerCache = new Map<string, TeacherAnswerCheck>();

/**
 * Key: the mode, the item, the normalised answer and the normalised scanned
 * text (draftHash's normalisation for both), the pack's identity and version,
 * the answer schema version, this item's prompt hash, the model and the
 * effort. Nothing else reaches the call, so nothing else is in the key.
 */
export function teacherAnswerCacheKey(pack: TeacherPack, itemId: string, answer: string, scannedText: string): string {
  return sha256(
    [
      "answer",
      itemId,
      draftHash(answer),
      draftHash(scannedText),
      pack.task_id,
      pack.criterion_id,
      pack.version,
      TEACHER_ANSWER_SCHEMA_VERSION,
      sha256(buildTeacherAnswerSystemPrompt(pack, itemId)),
      analysisModel(),
      analysisEffort(),
    ].join("\0")
  );
}

function rememberAnswer(key: string, value: TeacherAnswerCheck): void {
  if (answerCache.has(key)) answerCache.delete(key);
  answerCache.set(key, value);
  if (answerCache.size > MAX_ENTRIES) {
    const oldest = answerCache.keys().next().value;
    if (oldest !== undefined) answerCache.delete(oldest);
  }
}

/**
 * Verified against the ANSWER only: a span found only in the draft is rejected. G10 fix round:
 * the courseware's own wording is refused, and a counted item needs `min` separate verified
 * instances in the answer ("more than half of" another item has no instances to read here).
 */
export function settleTeacherAnswer(pack: TeacherPack, itemId: string, answer: string, raw: TeacherAnswerVerdict): { item: TeacherItemResult; downgraded: number } {
  const templates = (pack.judge.template_lines ?? []).map((t) => t.text);
  const rule = pack.judge.counts?.[slugOf(itemId)];
  if (rule) {
    if (raw.status !== "met") return { item: { itemId, status: "not_met", evidence: null }, downgraded: 0 };
    const got = countedInstances(raw.evidence_spans, answer, templates);
    // F13 fix: on the answer path a quote that lists items counts by its items (the draft path keeps one per quote)
    return listedCount(got.kept) >= rule.min ? { item: { itemId, status: "met", evidence: got.kept[0] }, downgraded: 0 } : { item: { itemId, status: "not_met", evidence: null }, downgraded: 1 };
  }
  const span = raw.evidence_span ?? null;
  if (raw.status === "met" && span !== null && isTemplateWording(span, templates)) return { item: { itemId, status: "not_met", evidence: null }, downgraded: 1 };
  return settleAnswer(itemId, answer, raw);
}

function settleAnswer(itemId: string, answer: string, raw: TeacherAnswerVerdict): { item: TeacherItemResult; downgraded: number } {
  const span = raw.evidence_span ?? null;
  if (raw.status === "met") {
    if (span !== null && span.trim().length > 0 && normalizeForSpan(answer).includes(normalizeForSpan(span))) {
      return { item: { itemId, status: "met", evidence: span }, downgraded: 0 };
    }
    return { item: { itemId, status: "not_met", evidence: null }, downgraded: 1 };
  }
  return { item: { itemId, status: "not_met", evidence: null }, downgraded: 0 };
}

/**
 * The demo parachute, deterministic and offline: an answer of three words or
 * more is met, quoting the whole answer (a real substring); a shorter one is
 * not. Mirrors the official mock's "substantive answers pass".
 */
function mockAnswerVerdict(answer: string): TeacherAnswerVerdict {
  const trimmed = answer.trim();
  return normalizeText(trimmed).wordCount >= 3
    ? { status: "met", evidence_span: trimmed }
    : { status: "not_met", evidence_span: null };
}

/**
 * Judge one answer to one teacher item. NEVER rejects. The route has already
 * refused an unknown item or an empty answer; the guards here are the backstop
 * and make no call.
 */
export async function runTeacherAnswerCheck(input: {
  pack: TeacherPack;
  itemId: string;
  answer: string;
  scannedText: string;
  mock?: boolean;
  signal?: AbortSignal;
}): Promise<TeacherAnswerCheck> {
  const { pack, itemId, answer, scannedText } = input;
  const none: TeacherAnswerCheck = { state: "unavailable", item: null, downgraded: 0, raw: null };
  try {
    const item = answerableItem(pack, itemId);
    if (!item || answer.trim().length === 0) return none;
    if (input.mock) {
      const raw = mockAnswerVerdict(answer);
      const mockRaw: TeacherAnswerVerdict = isCounted(pack, itemId) ? { status: raw.status, evidence_spans: raw.evidence_span ? [raw.evidence_span] : [] } : raw;
      return { state: "mock", ...settleTeacherAnswer(pack, itemId, answer, mockRaw), raw: mockRaw };
    }

    const key = teacherAnswerCacheKey(pack, itemId, answer, scannedText);
    const hit = answerCache.get(key);
    if (hit) {
      answerCache.delete(key);
      answerCache.set(key, hit);
      return hit;
    }

    const response = await getAnthropicClient().messages.create(
      {
        model: analysisModel(),
        max_tokens: MAX_TOKENS,
        system: [{ type: "text" as const, text: buildTeacherAnswerSystemPrompt(pack, itemId) }],
        output_config: {
          effort: analysisEffort(),
          format: { type: "json_schema" as const, schema: buildTeacherAnswerJsonSchema(isCounted(pack, itemId)) },
        },
        messages: [{ role: "user" as const, content: buildTeacherAnswerUserPrompt(item.question!.en, answer, scannedText) }],
      },
      { signal: input.signal, timeout: TIMEOUT_MS, maxRetries: 0 }
    );
    for (const block of response.content) {
      if (block.type !== "text" || block.text.trim().length === 0) continue;
      const parsed = (isCounted(pack, itemId) ? TeacherCountedAnswerVerdictSchema : TeacherAnswerVerdictSchema).safeParse(safeJson(block.text));
      if (parsed.success) {
        const raw = parsed.data as TeacherAnswerVerdict;
        const result: TeacherAnswerCheck = { state: "judged", ...settleTeacherAnswer(pack, itemId, answer, raw), raw };
        // ids, status and a count — never the answer, the draft or the quote
        console.info(
          "[teacher] answer judged",
          `${pack.task_id}/${pack.criterion_id}@${pack.version}`,
          `item=${slugOf(itemId)}`,
          `status=${result.item!.status}`,
          `downgraded=${result.downgraded}`
        );
        rememberAnswer(key, result);
        return result;
      }
    }
    console.warn(
      "[teacher] answer: no text block validated:",
      `stop_reason=${response.stop_reason}`,
      `out=${response.usage?.output_tokens}`,
      `blocks=${response.content.map((b) => b.type).join("+")}`
    );
    return none;
  } catch (err) {
    console.warn("[teacher] answer call failed:", err instanceof Error ? `${err.name}: ${err.message}` : String(err));
    return none;
  }
}

// ═══ T1: the hint after a failed teacher answer ═══
//
// A SECOND call, made by the route only after the answer call returned a
// judged not_met, held apart from the verdict twice over:
//   1. it cannot reach the verdict — the answer call's prompt, schema, cache
//      key and status rule are untouched (pinned in test/prompt-dump.test.ts),
//      and nothing this call returns is read by any judgment;
//   2. it cannot see what it must not leak — no judge criteria, no survey, no
//      written responses, no draft. Only the requirement as the student saw it
//      (stem, "what to include" and its parts, in the student's language) and
//      the answer.
// Since T1 addendum 4 it writes nothing: it names which of the product owner's
// own parts are still missing, by id, and the host shows those parts verbatim
// in a fixed frame (lib/teacher-hint-parts.ts). Its output holds no free text.

const HINT_MAX_TOKENS = 300;
// The hint call's own ceiling. The route may give it less — never more — so the
// answer request replies before the browser gives up (lib/teacher-timing.ts).
export const HINT_TIMEOUT_MS = 8_000;

/** The hint call's system prompt. Takes no pack: nothing of the judge block may reach it. */
export function buildTeacherHintSystemPrompt(): string {
  return `A student answered one question about one of their teacher's requirements.

You are given the question, what the answer should include, the student's answer, and "what to include" split into numbered parts (p1, p2, …).

For each part, decide whether the student's answer contains that part's meaning. Saying it in other words counts as containing it.

List the ids of the parts the answer does not contain. If you are not sure whether a part is there, do not list it. If you cannot name any part as missing, return an empty list.

Output one JSON object and nothing else: {"missing": ["p1"]} — only ids from the list you were given, or {"missing": []}.`;
}

export function buildTeacherHintUserPrompt(stem: string, inAnswer: string, answer: string, parts: readonly string[]): string {
  const ids = hintPartIds(parts);
  return `the question:
"""
${stem}
"""

what the answer should include:
"""
${inAnswer}
"""

the parts:
${parts.map((p, i) => `${ids[i]}: ${p}`).join("\n")}

the student's answer:
"""
${answer}
"""`;
}

/** The requirement in the student's language, from the pack by item id — never from the client. */
function hintRequirement(pack: TeacherPack, itemId: string, lang: HintLang): { stem: string; inAnswer: string; parts: string[] } | null {
  const q = answerableItem(pack, itemId)?.question;
  if (!q) return null;
  return lang === "zh"
    ? { stem: q.zh, inAnswer: q.in_answer_zh, parts: q.in_answer_parts_zh }
    : { stem: q.en, inAnswer: q.in_answer_en, parts: q.in_answer_parts_en };
}

// What the call named, as parts in the clause's order; an empty list is the
// model's own answer ("I can't name one") and is cached like any other. A
// failed call is never entered. Rendering happens on the way out, so the entry
// holds the product owner's words, never a sentence.
const hintCache = new Map<string, string[]>();

/**
 * Key: the mode, the item, the normalised answer, the language, the pack's
 * identity and version, the hint schema version, the hash of everything the
 * call is told (system prompt, stem, clause, parts — so a display-only edit to
 * the question moves it), the model and the effort. Its own map: it never
 * shares an entry with either judgment cache.
 */
export function teacherHintCacheKey(pack: TeacherPack, itemId: string, answer: string, lang: HintLang): string {
  const req = hintRequirement(pack, itemId, lang);
  return sha256(
    [
      "hint",
      itemId,
      draftHash(answer),
      lang,
      pack.task_id,
      pack.criterion_id,
      pack.version,
      TEACHER_HINT_SCHEMA_VERSION,
      sha256([buildTeacherHintSystemPrompt(), req?.stem ?? "", req?.inAnswer ?? "", ...(req?.parts ?? [])].join("\0")),
      analysisModel(),
      analysisEffort(),
    ].join("\0")
  );
}

function rememberHint(key: string, value: string[]): void {
  if (hintCache.size >= MAX_ENTRIES) {
    const oldest = hintCache.keys().next().value;
    if (oldest !== undefined) hintCache.delete(oldest);
  }
  hintCache.set(key, value);
}

/** The parts, in the frame of the student's language — or null for none, or a red-line hit. */
function showHint(parts: readonly string[], lang: HintLang, tag: string[], pack: TeacherPack): string | null {
  if (parts.length === 0) return null;
  const copy = getUiCopy(lang).teacher;
  // Persona fix round 2026-11-27, item 1: a pack judged from answers only never confirms from
  // the draft, so its frame does not send the student there. Display only, after the verdict.
  const frame = pack.judge.draft_call === "off" ? { ...copy, hint_template: copy.hint_template_answers_only } : copy;
  const { text, redline } = renderHint(frame, parts);
  if (text === null) console.warn("[teacher] hint rejected", ...tag, `redline=${redline.join(",")}`);
  return text;
}

/**
 * The missing parts, rendered, for a judged not_met — or null. NEVER rejects
 * and never throws: a timeout, an API error, broken JSON, a missing field, only
 * only unknown ids or an empty list all come back null, and the student sees
 * the fixed sentence. Only the model's own answer is cached — a list naming
 * parts, or its honest empty list — never a failure or a reply naming nothing
 * it was given.
 */
export async function runTeacherHint(input: {
  pack: TeacherPack;
  itemId: string;
  answer: string;
  lang: HintLang;
  signal?: AbortSignal;
  /** T1 addendum 3: what is left before the answer request's deadline; capped at HINT_TIMEOUT_MS */
  timeoutMs?: number;
}): Promise<string | null> {
  const { pack, itemId, answer, lang } = input;
  const tag = [`${pack.task_id}/${pack.criterion_id}@${pack.version}`, `item=${slugOf(itemId)}`, `lang=${lang}`];
  try {
    const req = hintRequirement(pack, itemId, lang);
    if (!req || answer.trim().length === 0) return null;

    const key = teacherHintCacheKey(pack, itemId, answer, lang);
    const cached = hintCache.get(key);
    if (cached) return showHint(cached, lang, tag, pack);

    const response = await getAnthropicClient().messages.create(
      {
        model: analysisModel(),
        max_tokens: HINT_MAX_TOKENS,
        system: [{ type: "text" as const, text: buildTeacherHintSystemPrompt() }],
        output_config: {
          effort: analysisEffort(),
          format: { type: "json_schema" as const, schema: buildTeacherHintJsonSchema() },
        },
        messages: [{ role: "user" as const, content: buildTeacherHintUserPrompt(req.stem, req.inAnswer, answer, req.parts) }],
      },
      { signal: input.signal, timeout: Math.min(input.timeoutMs ?? HINT_TIMEOUT_MS, HINT_TIMEOUT_MS), maxRetries: 0 }
    );
    for (const block of response.content) {
      if (block.type !== "text" || block.text.trim().length === 0) continue;
      const parsed = TeacherHintSchema.safeParse(safeJson(block.text));
      if (!parsed.success) continue;
      const at = missingPartIndexes(parsed.data.missing, req.parts);
      const parts = at.map((i) => req.parts[i]);
      const ids = at.map((i) => hintPartIds(req.parts)[i]);
      // returned entries that name no part: unknown ids and repeats
      const dropped = parsed.data.missing.length - at.length;
      // Ids and counts only: the log never carries the answer or the parts' words.
      const counts = [`parts=${ids.join(",") || "-"}`, `of=${req.parts.length}`, `dropped=${dropped}`];
      if (parts.length === 0 && parsed.data.missing.length > 0) {
        // Something came back and none of it names a part: a broken reply, not
        // the model saying it cannot name one. Not cached, and logged apart so
        // it never counts toward the "returned an empty list" rate.
        console.warn("[teacher] hint unusable", ...tag, ...counts);
        return null;
      }
      console.info(parts.length === 0 ? "[teacher] hint none" : "[teacher] hint", ...tag, ...counts);
      rememberHint(key, parts);
      return showHint(parts, lang, tag, pack);
    }
    console.warn("[teacher] hint: no text block validated:", ...tag, `stop_reason=${response.stop_reason}`);
    return null;
  } catch (err) {
    console.warn("[teacher] hint call failed:", ...tag, err instanceof Error ? `${err.name}: ${err.message}` : String(err));
    return null;
  }
}
