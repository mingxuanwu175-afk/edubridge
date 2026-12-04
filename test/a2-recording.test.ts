import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";

/**
 * THE A2 RECORDING (A2 content order, section 3.6), after test/recording.test.ts.
 *
 * Mocks ONLY the Anthropic client and drives the real entry points on the A2
 * board — `runQuickScan`, the real `/api/answer` route, and (for the input cap)
 * the real `/api/analyze` route — then writes everything they did to
 * test/recording/a2-recording.txt: every request sent to the model, byte for
 * byte; every merged result, view model, shown row sentence and route reply;
 * the layer-1 results; a cache key.
 *
 * The client tells three calls apart by their output schema: `properties`
 * has `verdicts` (the scan), `properties` has `verdict` (the answer judge), or
 * `required` is exactly ["missing"] (the hint) — never test/teacher-hint.test.ts's
 * `isHint`, which looks for the word "missing" anywhere and would take both
 * judges' `verdict` enums for it.
 *
 * The replies are fixed synthetic verdicts, aimed so that every rule the order
 * lists fires at least once. The last section checks that coverage from the
 * OUTPUTS, and the test fails if any rule did not fire. Answer requests built
 * from fixtures go through test/helpers/a2-answer-request.ts, the one builder
 * the battle runner uses too; where a scenario changes one field of that
 * request, its aim says which.
 *
 * Determinism: model and effort pinned by env; Date pinned; the verdict cache
 * and the hint cache are cleared before each scenario.
 */

type Kind = "scan" | "judge" | "hint";
const captured: Array<{ kind: Kind; params: Record<string, unknown> }> = [];
let scanReply: (() => unknown) | null = null;
let judgeReply: (() => unknown) | null = null;
let hintReply: (() => unknown) | null = null;

vi.mock("@/lib/ai/client", async (importOriginal) => {
  const orig = await importOriginal<typeof import("@/lib/ai/client")>();
  return {
    ...orig,
    getAnthropicClient: () => ({
      messages: {
        create: async (params: Record<string, unknown>) => {
          const schema = ((params.output_config as { format?: { schema?: Record<string, unknown> } })?.format?.schema ?? {}) as {
            properties?: Record<string, unknown>;
            required?: unknown;
          };
          const props = schema.properties ?? {};
          const req = schema.required;
          const kind: Kind | null = "verdicts" in props
            ? "scan"
            : "verdict" in props
              ? "judge"
              : Array.isArray(req) && req.length === 1 && req[0] === "missing"
                ? "hint"
                : null;
          if (!kind) throw new Error("a2-recording: a call of no known kind");
          captured.push({ kind, params: structuredClone(params) });
          const reply = kind === "scan" ? scanReply : kind === "judge" ? judgeReply : hintReply;
          if (!reply) throw new Error(`a2-recording: no ${kind} reply queued`);
          const v = reply(); // throws to simulate an API failure
          return {
            content: [{ type: "text", text: typeof v === "string" ? v : JSON.stringify(v) }],
            stop_reason: "end_turn",
            usage: { output_tokens: 1 },
          };
        },
      },
    }),
  };
});

import { getContentPack, getUiCopy } from "@/content/registry";
import { runQuickScan } from "@/lib/pipeline";
import { runRules } from "@/lib/rules/engine";
import { clearVerdictCache, verdictCacheKey } from "@/lib/ai/cache";
import { clearOfficialHintCache } from "@/lib/ai/answer-hint";
import { buildSystemPrompt } from "@/lib/ai/prompt";
import { buildAnswerSystemPrompt } from "@/lib/ai/answer";
import { buildScanViewModel } from "@/lib/viewmodel";
import { checklistRowRationale } from "@/lib/rowtext";
import { mergeStates } from "@/lib/subdisplay";
import { INPUT_CHAR_LIMIT, inputCharLimit } from "@/lib/limits";
import { POST as answerPOST } from "@/app/api/answer/route";
import { POST as analyzePOST } from "@/app/api/analyze/route";
import type { AnalysisResult, AnswerRequest } from "@/lib/types";
import type { GenerationAttempt } from "@/lib/orchestration";
import { A2_FIXTURES } from "./fixtures/a2-student-samples";
import { A2_BOUNDARY_INPUTS } from "./fixtures/a2-boundary-inputs";
import { A2_ANSWER_FIXTURES, A2_FA_DRAFT } from "./fixtures/a2-answer-samples";
import { a2AnswerRequest, a2KnownStatuses } from "./helpers/a2-answer-request";

const RECORDING_PATH = "test/recording/a2-recording.txt";
const FIXED_NOW = "2026-10-16T00:00:00.000Z";

const sha = (s: string) => createHash("sha256").update(s, "utf8").digest("hex");
const pack = getContentPack("A2")!;
const ui = getUiCopy("en");
const PIDS = pack.criterion.checkpoints.slice().sort((a, b) => a.order - b.order).map((c) => c.id);
const subIds = (pid: string) => (pack.criterion.checkpoints.find((c) => c.id === pid)?.sub_elements ?? []).map((s) => s.id);
const ONE_DOT = PIDS.filter((p) => subIds(p).length === 1);
const TWO_DOT = PIDS.filter((p) => subIds(p).length >= 2);
const ANTI = Object.fromEntries(
  pack.criterion.checkpoints.map((c) => [c.id, c.layer1.anti_signals.map((a) => a.reason_code).filter((r): r is string => Boolean(r))])
);
const bank = Object.values(pack.questions.sets).flat();
const questionOf = (id: string) => bank.find((q) => q.id === id)!;

type Sub = "present" | "absent" | "unclear";
const allPresent = (pid: string) => Object.fromEntries(subIds(pid).map((id) => [id, "present" as Sub]));

function sentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim().replace(/[.!?]+$/, ""))
    .filter((s) => s.length >= 12);
}

// ─────────────────────────── scan recipes ───────────────────────────
type Cell = { v: "satisfied" | "uncertain" | "missing"; span?: string | null; rc?: string | null; sub?: Record<string, Sub> };
interface Recipe {
  cells: Partial<Record<string, Cell>>;
  aim: string;
}

function verdictFrom(r: Recipe) {
  const verdicts = PIDS.map((id) => {
    const c: Cell = r.cells[id] ?? { v: "missing" };
    return {
      checkpoint_id: id,
      verdict: c.v,
      evidence_span: c.span ?? null,
      reason_code: c.rc ?? null,
      layer1_agreement: true,
      frame_link: "unclear",
      sub_elements: c.sub ?? {},
    };
  });
  return {
    criterion_id: pack.criterion.criterion_id,
    verdicts,
    project_frame: { user_span: null, problem_span: null },
    satisfied: verdicts.filter((v) => v.verdict === "satisfied").map((v) => v.checkpoint_id),
    uncertain: verdicts.filter((v) => v.verdict === "uncertain").map((v) => v.checkpoint_id),
    missing: verdicts.filter((v) => v.verdict === "missing").map((v) => v.checkpoint_id),
    priority_checkpoint_id: null,
    next_question_id: null,
  };
}

const BAD_SPAN = "a sentence the student never wrote anywhere in this draft";
const fx = (id: string) => {
  const f = A2_FIXTURES.find((x) => x.id === id);
  if (!f) throw new Error(`a2-recording: fixture ${id} missing`);
  return f;
};

/** The four rounds that put every wired code on its checkpoint once: round k gives each checkpoint its k-th code. */
function codesRound(k: number): Recipe {
  const cells: Partial<Record<string, Cell>> = {};
  for (const pid of PIDS) {
    const code = ANTI[pid][k];
    if (code) cells[pid] = { v: "uncertain", rc: code };
  }
  // A code from the other board, never wired on A2: dropped, and the row says the model could not tell.
  if (k === 3) cells.primary = { v: "uncertain", rc: "universal_audience" };
  return { aim: `wired codes, round ${k + 1}${k === 3 ? "; an unwired code dropped (primary)" : ""}`, cells };
}

function scanRecipe(id: string, text: string): Recipe {
  const s = sentences(text);
  switch (id) {
    case "S-span":
      return {
        aim: "span_verification_failed on questions; a plain satisfied on primary",
        cells: { questions: { v: "satisfied", span: BAD_SPAN }, primary: { v: "satisfied", span: s[1] } },
      };
    case "S-codes-1":
      return codesRound(0);
    case "S-codes-2":
      return codesRound(1);
    case "S-codes-3":
      return codesRound(2);
    case "S-codes-4":
      return codesRound(3);
    case "S-artifact":
      return {
        aim: "artifact_reference becomes the cause on all five checkpoints",
        cells: Object.fromEntries(PIDS.map((p) => [p, { v: "uncertain", rc: "artifact_reference" } as Cell])),
      };
    case "S-unlinked":
      return {
        aim: "elements_unlinked on the two-dot checkpoints; a one-dot checkpoint uncertain with no code and no dot → model_uncertain",
        cells: {
          questions: { v: "uncertain" },
          primary: { v: "uncertain", sub: allPresent("primary") },
          secondary: { v: "uncertain", sub: allPresent("secondary") },
        },
      };
    case "S-one-dot-lit":
      return {
        aim: "one-dot checkpoints, the dot lit, the row not confirmed → the whole-unconfirmed line",
        cells: Object.fromEntries(ONE_DOT.map((p) => [p, { v: "uncertain", sub: allPresent(p) } as Cell])),
      };
    case "S-cold-start":
      return { aim: "all five missing on a draft that is not short: the cold start lines", cells: {} };
    default:
      return { aim: "boundary input", cells: {} };
  }
}

// ─────────────────────────── the run ─────────────────────────────────
const out = {
  layer1: [] as string[],
  scanResults: [] as string[],
  scanVms: [] as string[],
  analyzeReplies: [] as string[],
  answerReplies: [] as string[],
  coverage: new Map<string, string[]>(),
};
const cover = (rule: string, where: string) => {
  const list = out.coverage.get(rule) ?? [];
  if (!list.includes(where)) list.push(where);
  out.coverage.set(rule, list);
};

function recordL1(id: string, text: string) {
  const r = runRules(pack.criterion, text);
  out.layer1.push(
    JSON.stringify(
      {
        input: id,
        gateSkipped: r.gateSkipped,
        wordCount: r.text.wordCount,
        points: r.points.map((p) => ({ pointId: p.pointId, absent: p.absent, prior: p.prior, reasonCode: p.reasonCode })),
      },
      null,
      2
    )
  );
  return r;
}

function scanCoverage(id: string, recipe: Recipe, res: AnalysisResult) {
  const mv = verdictFrom(recipe);
  if (res.mode === "low_information") cover("low_information", id);
  if (res.degraded) cover("degraded", id);
  if (res.mode === "full" && !res.degraded && res.assessments.every((a) => a.rationaleKey?.startsWith("cold_start."))) {
    cover("cold_start@full", id);
  }
  if (res.mode !== "full" || res.degraded) return;
  const vm = buildScanViewModel(pack, ui, res, "en");
  for (const a of res.assessments) {
    const m = mv.verdicts.find((v) => v.checkpoint_id === a.pointId)!;
    const where = `${id}.${a.pointId}`;
    if (a.cause) cover(`cause:${a.pointId}.${a.cause}`, where);
    if (a.cause === "span_verification_failed") cover("cause:span_verification_failed", where);
    if (a.reasonCode && a.reasonCode === m.reason_code && ANTI[a.pointId].includes(a.reasonCode)) {
      cover(`code:${a.pointId}.${a.reasonCode}`, where);
    }
    if (m.reason_code && !ANTI[a.pointId].includes(m.reason_code) && m.reason_code !== "artifact_reference" && a.reasonCode === null && a.cause === "model_uncertain") {
      cover("unwired code dropped → model_uncertain", where);
    }
    if (ONE_DOT.includes(a.pointId) && m.verdict === "uncertain" && !m.reason_code && a.cause === "model_uncertain") {
      cover("one-dot uncertain, no code → model_uncertain", where);
    }
    const row = vm.rows.find((r) => r.pointId === a.pointId)!;
    if (ONE_DOT.includes(a.pointId) && a.status !== "satisfied") {
      const [dot] = row.subElementsDefined ?? [];
      const lit = (row.subElements ?? []).some((s) => s.id === dot?.id && s.present);
      if (dot && lit && checklistRowRationale(row) === ui.checklist.sub_element_whole_unconfirmed.replace("{landed}", dot.label)) {
        cover(`one dot lit, row not confirmed → whole-unconfirmed line: ${a.pointId}`, where);
      }
    }
  }
}

async function scanScenario(id: string, text: string, opts: { fail?: boolean; recipeId?: string } = {}) {
  recordL1(id, text);
  const recipe = scanRecipe(opts.recipeId ?? id, text);
  clearVerdictCache();
  scanReply = opts.fail
    ? () => {
        throw new Error("a2-recording: simulated API failure");
      }
    : () => verdictFrom(recipe);
  const before = captured.length;
  for (const lang of ["en", "zh"] as const) {
    const res = await runQuickScan({ pack, text, lang });
    out.scanResults.push(JSON.stringify({ input: id, lang, aim: recipe.aim, result: res }, null, 2));
    const vm = buildScanViewModel(pack, getUiCopy(lang), res, lang);
    out.scanVms.push(JSON.stringify({ input: id, lang, vm, shown: vm.rows.map((r) => checklistRowRationale(r)) }, null, 2));
    if (lang === "en") scanCoverage(id, recipe, res);
  }
  scanReply = null;
  return captured.length - before;
}

// ── answers ──
type AVerdict = { verdict: "satisfied" | "missing"; reason_code: string | null; frame_link: "same" | "different" | "unclear"; sub_elements: Record<string, Sub>; evidence_span: string | null };
const av = (p: Partial<AVerdict>): AVerdict => ({ verdict: "missing", reason_code: null, frame_link: "unclear", sub_elements: {}, evidence_span: null, ...p });

type Reply = {
  status: string;
  cause: string | null;
  degraded: boolean;
  stopped: boolean;
  litUp?: boolean;
  sameQuestionNext?: boolean;
  subElements?: Record<string, Sub>;
  revisePrompt: { en: string; zh: string } | null;
  carryAnchor: { evidenceQuote: string | null } | null;
  next: { en: { priority: { pointId: string } | null; question: { id: string } | null } };
  refreshedQuestions: { en: Record<string, { id: string }> };
};

interface AnswerRun {
  label: string;
  body: AnswerRequest;
  reply: Reply;
  hintCalls: number;
  hintFailed: boolean;
  hintEmpty: boolean;
}

async function answerScenario(label: string, body: AnswerRequest, judge: () => unknown, hint: (() => unknown) | null): Promise<AnswerRun> {
  clearOfficialHintCache();
  judgeReply = judge;
  let hintFailed = false;
  let hintEmpty = false;
  hintReply = hint
    ? () => {
        try {
          const v = hint();
          if (v && typeof v === "object" && Array.isArray((v as { missing?: unknown }).missing) && (v as { missing: unknown[] }).missing.length === 0) hintEmpty = true;
          return v;
        } catch (err) {
          hintFailed = true;
          throw err;
        }
      }
    : null;
  const before = captured.filter((c) => c.kind === "hint").length;
  const res = await answerPOST(
    new Request("http://localhost/api/answer", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) })
  );
  judgeReply = null;
  hintReply = null;
  const reply = (await res.json()) as Reply;
  out.answerReplies.push(JSON.stringify({ scenario: label, request: body, httpStatus: res.status, reply }, null, 2));
  const hintCalls = captured.filter((c) => c.kind === "hint").length - before;
  return { label, body, reply, hintCalls, hintFailed, hintEmpty };
}

function answerCoverage(run: AnswerRun, priorTexts: string[]) {
  const { label, body, reply: j } = run;
  const q = questionOf(body.questionId);
  const hasParts = (q.in_answer_parts_en ?? []).length > 0;
  if (j.cause) cover(`answer:cause:${j.cause}`, label);
  if (j.cause === "span_verification_failed" && body.draftText.length > 0) {
    // the judge quoted the DRAFT; only an answer can carry a span
    const judged = captured.filter((c) => c.kind === "judge").at(-1);
    const sent = JSON.stringify(judged?.params ?? {});
    if (sent.includes("spans must NOT come from here")) cover("answer: a span from the draft is refused", label);
  }
  if (j.carryAnchor?.evidenceQuote && priorTexts.some((t) => t.includes(j.carryAnchor!.evidenceQuote!))) {
    cover("answer:span from a prior answer", label);
  }
  if (j.sameQuestionNext === true) cover("sameQuestionNext: true", label);
  if (j.sameQuestionNext === false) cover("sameQuestionNext: false", label);
  if (hasParts && j.sameQuestionNext === true && j.revisePrompt) {
    const rules = q.in_answer_parts_rules ?? [];
    if (rules.every((r) => r.rule === "must") && j.revisePrompt.en.startsWith(ui.revise.hint_template.split("{parts}")[0])) cover("hint: must parts", label);
    if (rules.every((r) => r.rule === "any_of") && j.revisePrompt.en.startsWith(ui.revise.hint_template_any.split("{parts}")[0])) cover("hint: a whole any-of group", label);
  }
  if (!hasParts || j.sameQuestionNext !== false) return;
  const merged = mergeStates((body.boardSubElements ?? {})[body.pointId] ?? {}, j.subElements ?? {});
  const reanswer = (body.priorAnswers ?? []).some((p) => p.questionId === body.questionId);
  if (run.hintCalls === 0 && j.cause) cover("no hint: a cause", label);
  else if (run.hintCalls === 0 && j.status === "missing" && merged[q.primary_target] === "present") cover("no hint: the point already lit", label);
  else if (run.hintCalls === 0 && reanswer && j.status === "missing" && j.next.en.question?.id !== body.questionId) cover("no hint: the second answer to it, and another question next", label);
  else if (run.hintCalls === 0 && j.next.en.priority?.pointId !== body.pointId) cover("no hint: the next card is another checkpoint", label);
  else if (run.hintCalls === 1 && run.hintEmpty) cover("no hint: the pick named nothing", label);
  else if (run.hintCalls === 1 && run.hintFailed && !j.degraded && j.status === "missing") cover("no hint: the pick failed, the verdict stands", label);
}

beforeAll(() => {
  process.env.ANALYSIS_MODEL = "claude-sonnet-5";
  delete process.env.ANALYSIS_EFFORT;
  delete process.env.MOCK_MODE;
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(FIXED_NOW));
  vi.spyOn(console, "info").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterAll(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("A2 recording", () => {
  it("drives the real scan and answer paths on A2 and writes the recording", async () => {
    // ── scan ──
    const calls: Record<string, number> = {};
    const textOf: Record<string, string> = {};
    const scen = async (id: string, text: string, opts: { fail?: boolean; recipeId?: string } = {}) => {
      textOf[id] = text;
      calls[id] = await scanScenario(id, text, opts);
    };
    const F1 = fx("A2-F1_ceiling_full_plan").text;
    const F20 = fx("A2-F20_prose_plan").text;
    await scen("S-span", F1);
    for (const n of [1, 2, 3, 4]) await scen(`S-codes-${n}`, F20);
    await scen("S-artifact", fx("A2-F19b_screenshot_intro_over_threshold").text);
    await scen("S-unlinked", F20);
    await scen("S-one-dot-lit", F20);
    await scen("S-cold-start", fx("A2-F5_all_tests_no_lookup").text);
    await scen("S-degraded", F20, { fail: true, recipeId: "S-span" });
    // A2 fix round 2, L2: the 20,001-character input goes through the analyze route at the end of this
    // section instead, so no record before it moves (recording-cells registers only records appended at a
    // section's end)
    for (const b of A2_BOUNDARY_INPUTS) if (b.id !== "B-A2-20001-chars") await scen(b.id, b.text);

    // At or above the word threshold, one model call per scenario (the zh
    // re-render is a cache hit); below it, none; a failing one makes four (the
    // repair retry, twice: a failed verdict is never cached).
    const threshold = pack.criterion.detection_policy.short_input_bypass.token_threshold;
    for (const [id, n] of Object.entries(calls)) {
      const below = runRules(pack.criterion, textOf[id]).text.wordCount < threshold;
      expect(n, `${id} model calls`).toBe(below ? 0 : id === "S-degraded" ? 4 : 1);
    }

    // The input cap: only the analyze route cuts, so the boundary inputs go through it too. A2 fix
    // round 2, L1: A2's cap is its own, 20,000, so the 4,001-character input now reaches the model whole.
    const long = A2_BOUNDARY_INPUTS.find((b) => b.id === "B-A2-4001-chars")!;
    expect(long.text.length).toBe(INPUT_CHAR_LIMIT + 1);
    clearVerdictCache();
    scanReply = () => verdictFrom({ aim: "the input cap", cells: {} });
    const beforeCap = captured.length;
    const capRes = await analyzePOST(
      new Request("http://localhost/api/analyze", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ criterionId: "A2", text: long.text }) })
    );
    scanReply = null;
    const capJson = (await capRes.json()) as { result: AnalysisResult };
    out.analyzeReplies.push(JSON.stringify({ input: long.id, httpStatus: capRes.status, result: capJson.result }, null, 2));
    const capCalls = captured.slice(beforeCap).filter((c) => c.kind === "scan");
    const sentUser = JSON.stringify(capCalls[0]?.params.messages ?? "");
    if (capCalls.length === 1 && sentUser.includes(JSON.stringify(long.text.slice(-40)).slice(1, -1)) && capJson.result.mode === "full") {
      cover("A2 takes 4,001 characters whole", long.id);
    }

    // A2 fix round 2, L2: one character over A2's own cap, so the route cuts it to the first 20,000.
    const over = A2_BOUNDARY_INPUTS.find((b) => b.id === "B-A2-20001-chars")!;
    const cutAt = inputCharLimit(pack.criterion);
    expect(over.text.length).toBe(cutAt + 1);
    clearVerdictCache();
    scanReply = () => verdictFrom({ aim: "the input cap", cells: {} });
    const beforeCut = captured.length;
    const cutRes = await analyzePOST(
      new Request("http://localhost/api/analyze", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ criterionId: "A2", text: over.text }) })
    );
    scanReply = null;
    const cutJson = (await cutRes.json()) as { result: AnalysisResult };
    out.analyzeReplies.push(JSON.stringify({ input: over.id, httpStatus: cutRes.status, result: cutJson.result }, null, 2));
    const cutCalls = captured.slice(beforeCut).filter((c) => c.kind === "scan");
    const cutSent = JSON.stringify(cutCalls[0]?.params.messages ?? "");
    const sentHas = (s: string) => cutSent.includes(JSON.stringify(s).slice(1, -1));
    if (cutCalls.length === 1 && sentHas(over.text.slice(cutAt - 40, cutAt)) && !sentHas(over.text.slice(-40)) && cutJson.result.mode === "full") {
      cover("A2 cuts at 20,000", over.id);
    }

    // A2 fix round 2, JM: a quote the draft's own headings put outside the plan, through the real route.
    // Appended last, so no record before it moves.
    const outside = fx("A2-F56_whole_a_answer_at_end").text;
    clearVerdictCache();
    scanReply = () =>
      verdictFrom({
        aim: "a quote outside the plan",
        cells: { primary: { v: "satisfied", span: "I will put a grid stand from a local shop at our classroom door for a week and count how many classmates use it." } },
      });
    const outRes = await analyzePOST(
      new Request("http://localhost/api/analyze", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ criterionId: "A2", text: outside }) })
    );
    scanReply = null;
    const outJson = (await outRes.json()) as { result: AnalysisResult };
    out.analyzeReplies.push(JSON.stringify({ input: "A2-F56_whole_a_answer_at_end", httpStatus: outRes.status, result: outJson.result }, null, 2));
    const outRow = outJson.result.assessments.find((a) => a.pointId === "primary");
    if (outRow?.status === "uncertain" && outRow.cause === "outside_own_section") cover("a quote outside the plan is lowered", "A2-F56_whole_a_answer_at_end");

    // ── answers, through the real route ──
    const fa = (id: string) => {
      const f = A2_ANSWER_FIXTURES.find((x) => x.id.startsWith(id));
      if (!f) throw new Error(`a2-recording: answer fixture ${id} missing`);
      return f;
    };
    const run = async (label: string, body: AnswerRequest, judge: () => unknown, hint: (() => unknown) | null, priorTexts: string[] = []) =>
      answerCoverage(await answerScenario(label, body, judge, hint), priorTexts);

    // a span from the draft, not the answer: refused
    const draftLine = A2_FA_DRAFT.split("\n")[1].split(".")[0];
    await run("A-span-from-draft", a2AnswerRequest(fa("A2-FA01")), () => av({ verdict: "satisfied", evidence_span: draftLine }), () => ({ missing: [] }));
    // a screenshot answer: the artifact veto, and no hint for a cause
    await run("A-screenshot", a2AnswerRequest(fa("A2-FA100")), () => av({ reason_code: "artifact_reference" }), () => ({ missing: ["p1"] }));
    // the span taken from an earlier answer
    const fa90 = fa("A2-FA90");
    const priorText = fa90.priorAnswers![0].text;
    await run(
      "A-span-from-prior",
      a2AnswerRequest(fa90),
      () => av({ verdict: "satisfied", evidence_span: priorText.replace(/[.!?]+$/, ""), sub_elements: allPresent("questions") }),
      () => ({ missing: [] }),
      [priorText]
    );
    // the hint: must parts, and a whole any-of group
    await run("A-hint-must", a2AnswerRequest(fa("A2-FA04")), () => av({}), () => ({ missing: ["p2"] }));
    await run("A-hint-group", a2AnswerRequest(fa("A2-FA33")), () => av({}), () => ({ missing: ["p1", "p2", "p3"] }));
    // no hint: the point lit by this answer. On a checkpoint with two dots
    // since A2 addendum 7: a miss can no longer light the only dot of a
    // one-dot checkpoint (lib/answer-merge.ts clearOnMiss), so A2-FA04, the
    // scenario's fixture until then, now gets its hint.
    const fa26 = fa("A2-FA26");
    await run("A-no-hint-point-lit", a2AnswerRequest(fa26), () => av({ sub_elements: { [questionOf(fa26.questionId).primary_target]: "present" } }), () => ({ missing: ["p2"] }));
    // no hint: the second answer to the same question
    await run("A-no-hint-reanswer", a2AnswerRequest(fa("A2-FA96")), () => av({}), () => ({ missing: ["p2"] }));
    // no hint: "start here" is another checkpoint (the one field changed: knownStatuses left empty)
    await run("A-no-hint-next-elsewhere", { ...a2AnswerRequest(fa("A2-FA43")), knownStatuses: {} }, () => av({}), () => ({ missing: ["p1"] }));
    // no hint: the pick names nothing; the pick fails and the verdict stands
    await run("A-no-hint-empty", a2AnswerRequest(fa("A2-FA05")), () => av({}), () => ({ missing: [] }));
    await run("A-no-hint-pick-failed", a2AnswerRequest(fa("A2-FA06")), () => av({}), () => {
      throw new Error("a2-recording: simulated hint failure");
    });

    // the fuse switch: one answer lights a new dot, the next only re-reports it,
    // and after three in a row with nothing new the checkpoint stops
    const point = "primary";
    const qid = "A2.primary.q01";
    const method = subIds(point)[0];
    let board: Record<string, Sub> = {};
    let attempts: GenerationAttempt[] = [];
    const priors: Array<{ questionId: string; text: string }> = [];
    const litUps: boolean[] = [];
    const stops: boolean[] = [];
    for (let i = 0; i < 4; i++) {
      const body: AnswerRequest = {
        criterionId: "A2",
        pointId: point,
        questionId: qid,
        answer: `answer ${i + 1}: I will survey my classmates.`,
        draftText: A2_FA_DRAFT,
        lang: "en",
        mock: false,
        projectFrame: null,
        boardCauses: null,
        targetLabels: {},
        priorAnswers: [...priors],
        boardSubElements: { [point]: board },
        knownStatuses: a2KnownStatuses(point),
        targetSubId: questionOf(qid).primary_target,
        generationAttempts: attempts,
        questionHistory: { askedIds: priors.length ? [qid] : [], timesTargeted: { [point]: priors.length } },
      };
      const r = await answerScenario(`A-fuse-${i + 1}`, body, () => av({ sub_elements: { [method]: "present" } }), () => ({ missing: [] }));
      answerCoverage(r, []);
      litUps.push(r.reply.litUp === true);
      stops.push(r.reply.stopped);
      board = mergeStates(board, r.reply.subElements ?? {}) as Record<string, Sub>;
      attempts = [...attempts, { checkpointId: point, targetSubId: body.targetSubId ?? null, satisfied: r.reply.status === "satisfied", litUp: r.reply.litUp ?? false }];
      priors.push({ questionId: qid, text: body.answer });
    }
    if (litUps[0] === true) cover("switch: a newly lit dot counts as progress", "A-fuse-1");
    if (litUps[1] === false) cover("switch: a re-reported dot does not", "A-fuse-2");
    if (stops.join() === "false,false,false,true") cover("switch: stopped after three answers without a new dot", "A-fuse-4");

    // ── assemble ──
    const prompts = new Map<string, string>();
    const reqLines = (kind: Kind) =>
      captured
        .filter((c) => c.kind === kind)
        .map((c, i) => {
          const p = structuredClone(c.params) as { system?: Array<{ text: string }> };
          for (const block of p.system ?? []) {
            const h = sha(block.text);
            prompts.set(h, block.text);
            block.text = `sha256:${h}`;
          }
          return JSON.stringify({ n: i + 1, request: p }, null, 2);
        });
    const scanReqs = reqLines("scan");
    const judgeReqs = reqLines("judge");
    const hintReqs = reqLines("hint");

    const required = [
      "cause:span_verification_failed",
      ...PIDS.flatMap((p) => ANTI[p].map((c) => `code:${p}.${c}`)),
      "unwired code dropped → model_uncertain",
      ...PIDS.map((p) => `cause:${p}.artifact_reference`),
      "one-dot uncertain, no code → model_uncertain",
      ...TWO_DOT.map((p) => `cause:${p}.elements_unlinked`),
      ...ONE_DOT.map((p) => `one dot lit, row not confirmed → whole-unconfirmed line: ${p}`),
      "low_information",
      "degraded",
      "cold_start@full",
      "A2 takes 4,001 characters whole",
      "A2 cuts at 20,000",
      "a quote outside the plan is lowered",
      "answer: a span from the draft is refused",
      "answer:cause:artifact_reference",
      "answer:span from a prior answer",
      "hint: must parts",
      "hint: a whole any-of group",
      "no hint: a cause",
      "no hint: the point already lit",
      "no hint: the second answer to it, and another question next",
      "no hint: the next card is another checkpoint",
      "no hint: the pick named nothing",
      "no hint: the pick failed, the verdict stands",
      "sameQuestionNext: true",
      "sameQuestionNext: false",
      "switch: a newly lit dot counts as progress",
      "switch: a re-reported dot does not",
      "switch: stopped after three answers without a new dot",
    ];
    const coverageLines = [...out.coverage.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([rule, where]) => `${rule}  <-  ${where.join(", ")}`);

    const scanSys = buildSystemPrompt(pack.criterion);
    const answerSys = buildAnswerSystemPrompt(pack.criterion);
    const meta = JSON.stringify(
      {
        model: process.env.ANALYSIS_MODEL,
        effort: "low (ANALYSIS_EFFORT unset)",
        fixedNow: FIXED_NOW,
        systemPrompts: {
          scan: { sha256: sha(scanSys), length: scanSys.length },
          answer: { sha256: sha(answerSys), length: answerSys.length },
        },
        scanCalls: scanReqs.length,
        judgeCalls: judgeReqs.length,
        hintCalls: hintReqs.length,
      },
      null,
      2
    );
    const cacheText = "Before I design my lamp I need to find out how bright the light on the page has to be.";
    const cacheKey = JSON.stringify({ text: cacheText, key: verdictCacheKey(pack.criterion, cacheText) }, null, 2);
    const promptLines = [...prompts.entries()].map(([h, t]) => JSON.stringify({ sha256: h, length: t.length, text: t }, null, 2));

    const sections: Array<[string, string[]]> = [
      ["meta", [meta]],
      ["prompts (system texts, stored once, referenced from requests by sha256)", promptLines],
      ["layer1 (runRules per input: gateSkipped, wordCount, points[{pointId, absent, prior, reasonCode}])", out.layer1],
      ["cache_key (verdictCacheKey, model/effort pinned)", [cacheKey]],
      ["scan.requests (verbatim messages.create params)", scanReqs],
      ["scan.results (runQuickScan output, en then zh)", out.scanResults],
      ["scan.viewmodels (buildScanViewModel, and the sentence each row shows)", out.scanVms],
      ["analyze.replies (real /api/analyze route: the input cap)", out.analyzeReplies],
      ["answer.requests (the judge: verbatim messages.create params)", judgeReqs],
      ["hint.requests (the pick: verbatim messages.create params)", hintReqs],
      ["answer.replies (real /api/answer route: request body, HTTP status, JSON reply)", out.answerReplies],
      ["coverage (rule  <-  where it fired)", coverageLines],
    ];
    const header =
      "EduBridge · A2 recording\n" +
      "Generated by test/a2-recording.test.ts. LF only, UTF-8, no \\r. Compare bytes, never git diff.\n" +
      "Layout: each section is '== <name> ==', 'sha256: <hex of body>', the body, a blank line.\n" +
      "Serialization: JSON.stringify(value, null, 2) per record; records joined by '\\n'.\n\n";
    const body = sections
      .map(([name, recs]) => {
        const b = recs.join("\n");
        return `== ${name} ==\nsha256: ${sha(b)}\n${b}\n`;
      })
      .join("\n");
    const file = header + body;
    expect(file.includes("\r")).toBe(false);
    mkdirSync("test/recording", { recursive: true });
    writeFileSync(RECORDING_PATH, file, "utf8");

    const missing = required.filter((r) => !out.coverage.has(r));
    expect(missing, `rules the A2 recording failed to exercise:\n${coverageLines.join("\n")}`).toEqual([]);
    expect((out.coverage.get("low_information") ?? []).length, "low information on at least two boundary inputs").toBeGreaterThanOrEqual(2);
  });
});
