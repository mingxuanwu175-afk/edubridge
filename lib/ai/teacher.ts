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
  machineItems,
  type TeacherAnswerVerdict,
  type TeacherVerdict,
} from "./teacher-schema";
import { HINT_OPENERS, checkTeacherHint, maskForLog, type HintLang } from "@/lib/teacher-hint-guard";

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

const slugOf = (id: string) => id.slice(id.lastIndexOf(".") + 1);

/** The survey section, shared by both modes so the two can never drift apart. */
function surveySection(pack: TeacherPack): string {
  const j = pack.judge;
  const survey = j.survey.map((l) => `- ${l}`).join("\n");
  const responses = j.written_responses.map((r) => `- "${r}"`).join("\n");
  return `## THE SURVEY

The class survey the persona should be built from (n=50):
${survey}

Written responses the survey collected:
${responses}`;
}

export function buildTeacherSystemPrompt(pack: TeacherPack): string {
  const j = pack.judge;
  const items = machineItems(pack)
    .map((i) => `${i.id}: ${j.criteria[slugOf(i.id)]}`)
    .join("\n\n");
  return `${j.brief_en}

## ITEMS

Judge every item below. Each id is a key of your output object.

${items}

${surveySection(pack)}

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
   * T1: set by the route after the verdict, never by this call — the guarded
   * hint line for a judged not_met, else null. It is read by no judgment.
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

${surveySection(pack)}

## OUTPUT

Output one JSON object and nothing else:
  "status": "met" | "not_met" | "unclear"
  "evidence_span": an EXACT, VERBATIM, CONTIGUOUS substring of the answer that
                   shows the item, or null.
A "met" needs an evidence_span found verbatim in the answer; a span that is
not found there, including one taken from the draft, is rejected and the item
counts as not met. When genuinely unsure, "unclear". No other text, in any field.`;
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

/** Verified against the ANSWER only: a span found only in the draft is rejected. */
function settleAnswer(itemId: string, answer: string, raw: TeacherAnswerVerdict): { item: TeacherItemResult; downgraded: number } {
  const span = raw.evidence_span;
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
      return { state: "mock", ...settleAnswer(itemId, answer, raw), raw };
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
          format: { type: "json_schema" as const, schema: buildTeacherAnswerJsonSchema() },
        },
        messages: [{ role: "user" as const, content: buildTeacherAnswerUserPrompt(item.question!.en, answer, scannedText) }],
      },
      { signal: input.signal, timeout: TIMEOUT_MS, maxRetries: 0 }
    );
    for (const block of response.content) {
      if (block.type !== "text" || block.text.trim().length === 0) continue;
      const parsed = TeacherAnswerVerdictSchema.safeParse(safeJson(block.text));
      if (parsed.success) {
        const raw = parsed.data;
        const result: TeacherAnswerCheck = { state: "judged", ...settleAnswer(itemId, answer, raw), raw };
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
// Red line 1 opens here for the first time: until now the model's only free
// text was evidenceQuote, and it had to be the student's own words. So this is
// a SECOND call, made by the route only after the answer call returned a
// judged not_met, and it is held apart from the verdict twice over:
//   1. it cannot reach the verdict — the answer call's prompt, schema, cache
//      key and status rule are untouched (pinned in test/prompt-dump.test.ts),
//      and nothing this call returns is read by any judgment;
//   2. it cannot see what it must not leak — no judge criteria, no survey, no
//      written responses, no draft. Only the requirement as the student saw it
//      (stem and "what to include", in the student's language) and the answer.
// Every line it writes passes lib/teacher-hint-guard.ts or is thrown away.

const HINT_MAX_TOKENS = 300;
// The hint call's own ceiling. The route may give it less — never more — so the
// answer request replies before the browser gives up (lib/teacher-timing.ts).
export const HINT_TIMEOUT_MS = 8_000;

const HINT_LANGUAGE: Record<HintLang, string> = {
  zh: `Write the line in Chinese, no more than 40 characters, as one sentence ending with "。". Start it with "${HINT_OPENERS.zh[0]}" or "${HINT_OPENERS.zh[1]}". Use plain words a Grade 9 student would use. Do not start with "请" or "对于", and use no English.`,
  en: `Write the line in English, no more than 30 words, as one sentence ending with a full stop. Start it with "${HINT_OPENERS.en[0]}". Use plain, common words for a Grade 9 student who may speak English as a second language, and no idioms.`,
};

/** The hint call's system prompt. Takes no pack: nothing of the judge block may reach it. */
export function buildTeacherHintSystemPrompt(lang: HintLang): string {
  return `A student answered one question about one of their teacher's requirements. The answer was checked and did not meet the requirement. You write one line telling the student which part of the requirement is not yet in their answer.

You are given only the requirement as the student saw it (its question and what the answer should include) and the student's answer.

Describe the requirement itself, using the requirement's own words. If you cannot tell which part is missing, say in one line what the requirement asks for.

If the answer already gives every part of what the answer should include, return null for "line". Do not invent something missing.

Never:
- mention, quote or restate anything the student wrote;
- give an example, a sample answer, a topic or any direction for what to write;
- praise, judge or comment on the student;
- ask a question;
- use numbers;
- write as if the requirement were about the student: it is about the persona, the user the student is describing, never about the student themselves;
- tell the student to think about, look at, refer to or consider anything: say only what the requirement asks for;
- say more than the requirement says: what it calls something to refer to, or something mentioned, must not become something required or included. Use only the strength of the requirement's own words.

${HINT_LANGUAGE[lang]}

Output one JSON object and nothing else: {"line": "..."} — or {"line": null} when nothing listed is missing.`;
}

export function buildTeacherHintUserPrompt(stem: string, inAnswer: string, answer: string): string {
  return `the question:
"""
${stem}
"""

what the answer should include:
"""
${inAnswer}
"""

the student's answer:
"""
${answer}
"""`;
}

/** The requirement in the student's language, from the pack by item id — never from the client. */
function hintRequirement(pack: TeacherPack, itemId: string, lang: HintLang): { stem: string; inAnswer: string } | null {
  const q = answerableItem(pack, itemId)?.question;
  if (!q) return null;
  return lang === "zh" ? { stem: q.zh, inAnswer: q.in_answer_zh } : { stem: q.en, inAnswer: q.in_answer_en };
}

// A null entry is the model's own answer ("nothing listed is missing"), cached
// like a line; a failed or refused call is never entered.
const hintCache = new Map<string, string | null>();

/**
 * Key: the mode, the item, the normalised answer, the language, the pack's
 * identity and version, the hint schema version, the hash of everything the
 * call is told (system prompt, stem, clause — so a display-only edit to the
 * question moves it), the model and the effort. Its own map: it never shares
 * an entry with either judgment cache.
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
      sha256([buildTeacherHintSystemPrompt(lang), req?.stem ?? "", req?.inAnswer ?? ""].join("\0")),
      analysisModel(),
      analysisEffort(),
    ].join("\0")
  );
}

function rememberHint(key: string, value: string | null): void {
  if (hintCache.size >= MAX_ENTRIES) {
    const oldest = hintCache.keys().next().value;
    if (oldest !== undefined) hintCache.delete(oldest);
  }
  hintCache.set(key, value);
}

/**
 * One line for a judged not_met, or null. NEVER rejects and never throws: a
 * timeout, an API error, broken JSON, a missing field or a line the guard
 * refuses all come back null, and the student sees the fixed sentence. So does
 * the model's own null ("nothing listed is missing"). Only a guarded line or
 * that null is cached.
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
    if (hintCache.has(key)) return hintCache.get(key) ?? null;

    const response = await getAnthropicClient().messages.create(
      {
        model: analysisModel(),
        max_tokens: HINT_MAX_TOKENS,
        system: [{ type: "text" as const, text: buildTeacherHintSystemPrompt(lang) }],
        output_config: {
          effort: analysisEffort(),
          format: { type: "json_schema" as const, schema: buildTeacherHintJsonSchema() },
        },
        messages: [{ role: "user" as const, content: buildTeacherHintUserPrompt(req.stem, req.inAnswer, answer) }],
      },
      { signal: input.signal, timeout: Math.min(input.timeoutMs ?? HINT_TIMEOUT_MS, HINT_TIMEOUT_MS), maxRetries: 0 }
    );
    for (const block of response.content) {
      if (block.type !== "text" || block.text.trim().length === 0) continue;
      const parsed = TeacherHintSchema.safeParse(safeJson(block.text));
      if (!parsed.success) continue;
      if (parsed.data.line === null) {
        // The blind spot, answered honestly: every listed part is there and the
        // judge still said not met. The fixed sentence shows; the count of these
        // is what the walkthrough uses to size the gap between clause and judge.
        console.info("[teacher] hint none", ...tag);
        rememberHint(key, null);
        return null;
      }
      const verdict = checkTeacherHint({
        line: parsed.data.line,
        lang,
        answer,
        stem: req.stem,
        inAnswer: req.inAnswer,
        survey: pack.judge.survey,
        writtenResponses: pack.judge.written_responses,
      });
      if (!verdict.ok) {
        // The reason and the line, for the walkthrough to count misses — with
        // every echoed student word masked, so the log carries none of them.
        console.warn(
          "[teacher] hint rejected",
          ...tag,
          `checks=${verdict.failures.map((f) => `${f.check}(${f.detail})`).join(",")}`,
          `line=${JSON.stringify(maskForLog(parsed.data.line, verdict.echoed))}`
        );
        return null;
      }
      console.info("[teacher] hint", ...tag, `chars=${Array.from(verdict.line!).length}`);
      rememberHint(key, verdict.line!);
      return verdict.line!;
    }
    console.warn("[teacher] hint: no text block validated:", ...tag, `stop_reason=${response.stop_reason}`);
    return null;
  } catch (err) {
    console.warn("[teacher] hint call failed:", ...tag, err instanceof Error ? `${err.name}: ${err.message}` : String(err));
    return null;
  }
}
