import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";

/**
 * B0 — THE ZERO-JUDGMENT-CHANGE RECORDING (round 4, step 1).
 *
 * The primary instrument for "A1's official judgment does not change" across
 * the whole of round 4. It mocks ONLY the Anthropic client and drives the real
 * entry points — `runQuickScan`, the real `/api/answer` route handler,
 * `verdictCacheKey`, `runRules` — then writes everything they did to
 * test/recording/a1-recording.txt: every request sent to the model, byte for
 * byte; every merged result, view model and route reply; the cache key; the
 * layer-1 results. After every later step this test is re-run and the file is
 * compared BYTE FOR BYTE with the blob committed in B0
 * (`node scripts/recording-compare.mjs <B0>`), never with `git diff` — the repo
 * has core.autocrlf=true and no .gitattributes, so git cannot see a CR change.
 *
 * The model's replies are fixed synthetic verdicts, designed so that EVERY
 * merge rule fires at least once (scan: span gate, L1 determinisation,
 * disallowed-code drop, J1.8 both codes, J1.8-b, artifact, elements_unlinked,
 * model_uncertain, dual role ×3, distinct span ×2, label domain, anchor ×2,
 * coherence, carry, skip, cold start both variants on both paths,
 * low_information, degraded; answer: span, coherence, artifact, dual role,
 * prior-answer sourcing, and every copy branch). The last assertion checks
 * that coverage from the OUTPUTS — a recipe that silently stopped triggering
 * its rule would otherwise leave a recording that proves less than it claims.
 *
 * Every rule firing once is not every pair of rules meeting once. Battle B's
 * F13 defect was an interaction — coherence could not replace the
 * elements_unlinked another gate had written — and this file never contained
 * it (fix round 1, step 6). Fix round 2 item 3 adds that pair
 * (F11's context), with its own coverage marker derived from the outputs.
 *
 * Entry-point signatures are frozen for the round: anything new is optional,
 * with a default that leaves A1's output unchanged.
 *
 * Determinism: model/effort pinned by env; Date pinned; the verdict cache is
 * cleared before each scenario, so each scenario makes exactly one scan call
 * and its zh re-render is a cache hit.
 *
 * Question ids: 7 of the 9 FA fixtures were written against the pre-v1.3.0
 * bank, so their question text is not a bank question and the route (which
 * takes an id) cannot send it. The route is driven with the bank question whose
 * text matches, else the first question of the checkpoint's set; the id used is
 * recorded with each request.
 */

type Captured = { path: "scan" | "answer"; params: Record<string, unknown> };
const captured: Captured[] = [];
let scanReply: (() => unknown) | null = null;
let answerReply: (() => unknown) | null = null;

vi.mock("@/lib/ai/client", async (importOriginal) => {
  const orig = await importOriginal<typeof import("@/lib/ai/client")>();
  return {
    ...orig,
    getAnthropicClient: () => ({
      messages: {
        create: async (params: Record<string, unknown>) => {
          const format = (params.output_config as { format?: { schema?: { properties?: Record<string, unknown> } } })
            ?.format;
          const isScan = Boolean(format?.schema?.properties?.verdicts);
          captured.push({ path: isScan ? "scan" : "answer", params: structuredClone(params) });
          const reply = isScan ? scanReply : answerReply;
          if (!reply) throw new Error("recording: no reply queued");
          const verdict = reply(); // throws to simulate an API failure
          return {
            content: [{ type: "text", text: JSON.stringify(verdict) }],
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
import { buildSystemPrompt, checkpointDefinitions } from "@/lib/ai/prompt";
import { buildAnswerSystemPrompt } from "@/lib/ai/answer";
import { buildScanViewModel } from "@/lib/viewmodel";
import { checklistRowRationale } from "@/lib/rowtext";
import { resolveAnswerRevise } from "@/lib/answer-copy";
import { selectPriority } from "@/lib/priority";
import { sentenceContaining } from "@/lib/carry";
import { POST as answerPOST } from "@/app/api/answer/route";
import type { AnalysisResult, PointStatus, PreviousAssessment } from "@/lib/types";
import { FIXTURES } from "./fixtures/student-samples";
import { ANSWER_FIXTURES_ALL, FA_DRAFT, FA_FRAME } from "./fixtures/answer-samples";
import { BOUNDARY_INPUTS } from "./fixtures/boundary-inputs";

const RECORDING_PATH = "test/recording/a1-recording.txt";
const FIXED_NOW = "2026-09-22T00:00:00.000Z";

// Base hashes the round must preserve (architect's order §5). Asserted, so a
// prompt that drifts by one byte fails here before any comparison runs.
const BASE = {
  scanSystem: { sha256: "515bcb10960e2805c7be3b69f25e2a40e334c01318f1dc62651304c991dab16a", length: 21411 },
  answerSystem: { sha256: "657cedaa93b09bb72d325e4fae38a3ed74dbc943c6d7ade9c026f1e33b463044", length: 12042 },
  definitions: { sha256: "f89353447fcf458702c77712a9ac06619d2c243b5ea7b4cf8d44c35723e31c76", length: 5755 },
};

const sha = (s: string) => createHash("sha256").update(s, "utf8").digest("hex");
const pack = getContentPack("A1")!;
// Round 4 step 3: the A1 constant became each checkpoint's pack field; the
// joined text must keep the base hash.
const CHECKPOINT_DEFINITIONS = checkpointDefinitions(pack.criterion);
const PIDS = pack.criterion.checkpoints
  .slice()
  .sort((a, b) => a.order - b.order)
  .map((c) => c.id);
const subIds = (pid: string) =>
  (pack.criterion.checkpoints.find((c) => c.id === pid)?.sub_elements ?? []).map((s) => s.id);

type Sub = "present" | "absent" | "unclear";
const allPresent = (pid: string) => Object.fromEntries(subIds(pid).map((id) => [id, "present" as Sub]));
const mixed = (pid: string) =>
  Object.fromEntries(subIds(pid).map((id, i) => [id, (i === 0 ? "present" : "absent") as Sub]));
const allAbsent = (pid: string) => Object.fromEntries(subIds(pid).map((id) => [id, "absent" as Sub]));

/** Verbatim sentence fragments of a text, used as spans that pass the gate. */
function sentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim().replace(/[.!?]+$/, ""))
    .filter((s) => s.length >= 12);
}

// ─────────────────────────── scan recipes ───────────────────────────
type Cell = {
  v: "satisfied" | "uncertain" | "missing";
  span?: string | null;
  rc?: string | null;
  fl?: "same" | "different" | "unclear";
  sub?: Record<string, Sub>;
};
interface Recipe {
  cells: Partial<Record<string, Cell>>;
  role?: "problem_exists" | "supports_justification" | "unclear";
  frame?: { user_span: string | null; problem_span: string | null };
  /** which rule this recipe is aimed at */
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
      frame_link: c.fl ?? "unclear",
      sub_elements: c.sub ?? {},
    };
  });
  return {
    criterion_id: pack.criterion.criterion_id,
    verdicts,
    project_frame: r.frame ?? { user_span: null, problem_span: null },
    satisfied: verdicts.filter((v) => v.verdict === "satisfied").map((v) => v.checkpoint_id),
    uncertain: verdicts.filter((v) => v.verdict === "uncertain").map((v) => v.checkpoint_id),
    missing: verdicts.filter((v) => v.verdict === "missing").map((v) => v.checkpoint_id),
    evidence_role: r.role ?? "unclear",
    priority_checkpoint_id: null,
    next_question_id: null,
  };
}

const BAD_SPAN = "a sentence the student never wrote anywhere in this draft";
const fx = (id: string) => {
  const f = FIXTURES.find((x) => x.id === id);
  if (!f) throw new Error(`recording: fixture ${id} missing`);
  return f;
};

function scanRecipe(id: string, text: string): Recipe {
  const s = sentences(text);
  switch (id) {
    case "F2_causal_trap":
      return {
        aim: "plain satisfied path (justification/evidence locked by L1)",
        cells: {
          persona: { v: "satisfied", span: s[0] },
          problem: { v: "satisfied", span: s[1] },
          context: { v: "satisfied", span: s[2] },
        },
      };
    case "F3_selfrating_persona": {
      const field = /common problems:\s*/i.exec(text)!;
      const inField = text
        .slice(field.index + field[0].length)
        .split(/(?<=\.)\s/)[1]
        .replace(/\.$/, "");
      return {
        aim: "label_domain; L1 reason code outranks the model's",
        cells: {
          persona: { v: "satisfied", span: s[1] },
          problem: { v: "satisfied", span: inField },
          context: { v: "uncertain", sub: mixed("context") },
          evidence: { v: "uncertain", rc: "unsourced_claim" },
        },
      };
    }
    case "F4_full_pass":
      return {
        aim: "span_verification_failed; distinct span justification←problem",
        cells: {
          persona: { v: "satisfied", span: BAD_SPAN },
          problem: { v: "satisfied", span: s[1] },
          context: { v: "satisfied", span: s[2] },
          justification: { v: "satisfied", span: s[1] },
          evidence: { v: "satisfied", span: s[3] },
        },
      };
    case "F5_cause_not_stake":
      return { aim: "cold start, default persona variant (full path)", cells: {} };
    case "F6_stakes_without_problem":
      return {
        aim: "anchor gate → anchor_missing",
        cells: {
          persona: { v: "satisfied", span: s[0] },
          justification: { v: "satisfied", span: s[s.length - 1] },
        },
      };
    case "F7_sourced_but_faceless":
      return {
        aim: "elements_unlinked; J1.8 veto of restates_problem",
        cells: {
          problem: { v: "uncertain", sub: allPresent("problem") },
          justification: { v: "uncertain", rc: "restates_problem", sub: mixed("justification") },
          evidence: { v: "satisfied", span: s[s.length - 1] },
        },
      };
    case "F8_second_language":
      return {
        aim: "a code outside the scan allow-list is dropped; elements_unlinked on context",
        cells: {
          persona: { v: "uncertain", rc: "universal_audience" },
          context: { v: "uncertain", sub: allPresent("context") },
        },
      };
    case "F9_real_lowband_A":
      return {
        aim: "J1.8-b: bare missing on justification with a CONSEQUENCE hit",
        cells: {
          persona: { v: "satisfied", span: s[0] },
          problem: { v: "satisfied", span: s[1] },
          context: { v: "satisfied", span: s[2] },
          justification: { v: "missing" },
          evidence: { v: "uncertain" },
        },
      };
    case "F10_survey_attribution":
      return {
        aim: "dual role, non-satisfied branch (model_uncertain → benefit_source_only)",
        role: "supports_justification",
        cells: {
          persona: { v: "uncertain" },
          context: { v: "satisfied", span: s[0] },
          evidence: { v: "uncertain" },
        },
      };
    case "F11_narrative_consequence":
      return {
        aim: "J1.8 veto of restates_cause; coherence over elements_unlinked on context (verified frame)",
        frame: { user_span: s[0], problem_span: s[1] },
        cells: {
          persona: { v: "satisfied", span: s[0] },
          problem: { v: "satisfied", span: s[1] },
          // every half present, no code: elements_unlinked is written first,
          // and the coherence section must be allowed to replace it
          context: { v: "uncertain", fl: "different", sub: allPresent("context") },
          justification: { v: "uncertain", rc: "restates_cause" },
          evidence: { v: "satisfied", span: s[s.length - 1] },
        },
      };
    case "F13_three_topic_platter":
      return {
        aim: "coherence_mismatch (satisfied capped; model_uncertain overwritten)",
        frame: { user_span: s[0], problem_span: s[1] },
        cells: {
          persona: { v: "satisfied", span: s[0], fl: "same" },
          problem: { v: "satisfied", span: s[1], fl: "same" },
          context: { v: "satisfied", span: s[2], fl: "different" },
          evidence: { v: "uncertain", fl: "different" },
        },
      };
    case "F14_same_project_facets":
      return {
        aim: "artifact_reference cause; verified frame published",
        frame: { user_span: s[0], problem_span: s[1] },
        cells: {
          persona: { v: "satisfied", span: s[0], fl: "same" },
          problem: { v: "satisfied", span: s[1], fl: "same" },
          context: { v: "uncertain", rc: "artifact_reference", fl: "same" },
          justification: { v: "satisfied", span: s[2], fl: "same" },
          evidence: { v: "satisfied", span: s[3], fl: "same" },
        },
      };
    case "FE_R1_role1_only":
      return {
        aim: "role-1 source stands satisfied",
        role: "problem_exists",
        cells: {
          persona: { v: "uncertain" },
          problem: { v: "satisfied", span: s[0] },
          context: { v: "satisfied", span: s[1] },
          evidence: { v: "satisfied", span: s[s.length - 1] },
        },
      };
    case "FE_R2_role2_only":
      return {
        aim: "dual role, satisfied branch; anchor gate → anchor_unconfirmed",
        role: "supports_justification",
        cells: {
          problem: { v: "uncertain", sub: mixed("problem") },
          justification: { v: "satisfied", span: s[1] },
          evidence: { v: "satisfied", span: s[s.length - 1] },
        },
      };
    case "FE_BOTH_dual_role":
      return {
        aim: "dual role, missing branch (self-contradiction reconciled to uncertain)",
        role: "supports_justification",
        cells: {
          persona: { v: "satisfied", span: s[0] },
          problem: { v: "satisfied", span: s[1] },
          context: { v: "satisfied", span: s[2] },
          justification: { v: "satisfied", span: s[3] },
          evidence: { v: "missing" },
        },
      };
    case "F15_long_text":
      return {
        aim: "distinct span context←persona",
        cells: {
          persona: { v: "satisfied", span: s[0] },
          problem: { v: "satisfied", span: s[1] },
          context: { v: "satisfied", span: s[0] },
          justification: { v: "satisfied", span: s[2] },
          evidence: { v: "satisfied", span: s[3] },
        },
      };
    case "B-zh":
      return { aim: "cold start, solution_as_problem persona variant (full path, Chinese)", cells: {} };
    case "B-negation-only":
    case "B-digits-only":
      return {
        aim: "boundary input reaching the model",
        cells: Object.fromEntries(PIDS.map((p) => [p, { v: "uncertain" } as Cell])),
      };
    case "B-nouns-only":
      return { aim: "boundary input reaching the model", cells: {} };
    default:
      return { aim: "below the word threshold — no model call expected", cells: {} };
  }
}

const BOUNDARY = BOUNDARY_INPUTS;

// ─────────────────────────── answer recipes ─────────────────────────
type AVerdict = {
  verdict: "satisfied" | "missing";
  reason_code: string | null;
  frame_link: "same" | "different" | "unclear";
  evidence_role: "problem_exists" | "supports_justification" | "unclear";
  sub_elements: Record<string, Sub>;
  evidence_span: string | null;
};
const av = (p: Partial<AVerdict>): AVerdict => ({
  verdict: "missing",
  reason_code: null,
  frame_link: "unclear",
  evidence_role: "unclear",
  sub_elements: {},
  evidence_span: null,
  ...p,
});

function answerRecipe(id: string, answer: string): { aim: string; verdict: AVerdict } {
  switch (id) {
    case "FA-1_artifact_on_frame":
      return { aim: "artifact veto", verdict: av({ reason_code: "artifact_reference", frame_link: "same" }) };
    case "FA-2_first_hand_observation":
      return {
        aim: "satisfied with a verified span",
        verdict: av({
          verdict: "satisfied",
          evidence_span: answer.split(/[,.;—]/)[0].trim(),
          frame_link: "same",
          sub_elements: allPresent("evidence"),
        }),
      };
    case "FA-3_artifact_off_frame":
      return {
        aim: "coherence outranks artifact when a frame is usable",
        verdict: av({ reason_code: "artifact_reference", frame_link: "different" }),
      };
    case "FA-4_bare_fragment":
      return { aim: "plain miss, no half-level data → per-checkpoint sentence", verdict: av({}) };
    case "FA-5_artifact_on_frame_variant":
      return {
        aim: "span_verification_failed",
        verdict: av({ verdict: "satisfied", evidence_span: BAD_SPAN, frame_link: "same" }),
      };
    case "FA-6_fragment_read_in_context":
      return { aim: "partial compose copy", verdict: av({ sub_elements: mixed("evidence") }) };
    case "FA-7_accumulated_fragments":
      return {
        aim: "span sourced from a PRIOR answer",
        verdict: av({ verdict: "satisfied", evidence_span: "3", sub_elements: allPresent("evidence") }),
      };
    case "FA-8_survey_aggregate_persona":
      return {
        aim: "label_domain is not an answer-path code → dropped",
        verdict: av({ reason_code: "label_domain" }),
      };
    case "FA-9_named_person_with_attribute":
      return {
        aim: "satisfied persona",
        verdict: av({
          verdict: "satisfied",
          evidence_span: answer.split(",")[0].trim(),
          sub_elements: allPresent("persona"),
        }),
      };
    default:
      throw new Error(`recording: no answer recipe for ${id}`);
  }
}

// ─────────────────────────── the run ─────────────────────────────────
const out = {
  layer1: [] as string[],
  scanResults: [] as string[],
  scanVms: [] as string[],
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
        points: r.points.map((p) => ({
          pointId: p.pointId,
          absent: p.absent,
          prior: p.prior,
          reasonCode: p.reasonCode,
        })),
      },
      null,
      2
    )
  );
  return r;
}

function scanCoverage(id: string, recipe: Recipe, res: AnalysisResult, l1: ReturnType<typeof runRules>) {
  const mv = verdictFrom(recipe);
  if (res.mode === "low_information") cover("low_information", id);
  if (res.degraded) cover("degraded", id);
  for (const a of res.assessments) {
    const m = mv.verdicts.find((v) => v.checkpoint_id === a.pointId)!;
    const p = l1.points.find((x) => x.pointId === a.pointId)!;
    const where = `${id}.${a.pointId}`;
    if (a.cause) {
      const scoped = a.pointId === "justification" || a.pointId === "context" ? `${a.pointId}.` : "";
      cover(`cause:${scoped}${a.cause}`, where);
    }
    // fix round 4, item 3: a short draft's rows show the one "not checked" line
    if (a.rationaleKey === "low_information_row") cover(`low_information_row@${res.mode}`, id);
    if (a.rationaleKey?.startsWith("cold_start.persona.")) {
      cover(`${a.rationaleKey}@${res.mode}${res.degraded ? "-degraded" : ""}`, id);
    }
    if (a.source === "carryover" && a.status === "satisfied") cover("carry", where);
    if (a.status === "skipped") cover("skip", where);
    if (res.mode !== "full" || res.degraded || p.absent) continue;
    if (p.reasonCode && m.reason_code && m.reason_code !== p.reasonCode && a.reasonCode === p.reasonCode) {
      cover("L1 reason code outranks model", where);
    }
    if (m.reason_code && !p.reasonCode && a.reasonCode === null && a.pointId !== "justification") {
      cover("disallowed code dropped", where);
    }
    if (
      a.pointId === "justification" &&
      (m.reason_code === "restates_cause" || m.reason_code === "restates_problem") &&
      a.reasonCode === null
    ) {
      cover(`J1.8 veto (${m.reason_code})`, where);
    }
    if (
      a.pointId === "justification" &&
      m.verdict === "missing" &&
      a.status === "uncertain" &&
      a.cause === "model_uncertain"
    ) {
      cover("J1.8-b", where);
    }
    if (a.pointId === "evidence" && a.cause === "benefit_source_only") cover(`dual role (${m.verdict})`, where);
    // The pair battle B's F13 found: the model's reply meets the
    // elements_unlinked trigger exactly (uncertain, no code, every half
    // present) AND reports a different frame — the output must be coherence.
    const halves = subIds(a.pointId);
    if (
      m.verdict === "uncertain" &&
      m.frame_link === "different" &&
      !m.reason_code &&
      halves.length >= 2 &&
      halves.every((h) => m.sub_elements[h] === "present") &&
      a.cause === "coherence_mismatch"
    ) {
      cover("coherence over elements_unlinked", where);
    }
  }
}

async function scanScenario(
  id: string,
  text: string,
  opts: {
    knownStatuses?: Record<string, PointStatus>;
    previousAssessments?: PreviousAssessment[];
    fail?: boolean;
    recipeId?: string;
  } = {}
) {
  const l1 = recordL1(id, text);
  const recipe = scanRecipe(opts.recipeId ?? id, text);
  clearVerdictCache();
  scanReply = opts.fail
    ? () => {
        throw new Error("recording: simulated API failure");
      }
    : () => verdictFrom(recipe);
  const before = captured.length;
  for (const lang of ["en", "zh"] as const) {
    const res = await runQuickScan({
      pack,
      text,
      lang,
      knownStatuses: opts.knownStatuses,
      previousAssessments: opts.previousAssessments,
    });
    out.scanResults.push(JSON.stringify({ input: id, lang, aim: recipe.aim, result: res }, null, 2));
    // Fix round 4: also the sentence each row actually SHOWS (lib/rowtext.ts),
    // which the view model alone does not say — the row chooses among its strings.
    const vm = buildScanViewModel(pack, getUiCopy(lang), res, lang);
    out.scanVms.push(JSON.stringify({ input: id, lang, vm, shown: vm.rows.map((r) => checklistRowRationale(r)) }, null, 2));
    if (lang === "en") scanCoverage(id, recipe, res, l1);
  }
  scanReply = null;
  return captured.length - before;
}

const bank = Object.values(pack.questions.sets).flat();
function questionIdFor(pointId: string, text: string): string {
  const hit = bank.find((q) => q.en === text);
  if (hit) return hit.id;
  const cp = pack.criterion.checkpoints.find((c) => c.id === pointId)!;
  return pack.questions.sets[cp.question_set][0].id;
}

type RouteReply = {
  status: string;
  cause: string | null;
  degraded: boolean;
  stopped: boolean;
  revisePrompt: { en: string } | null;
  carryAnchor: { evidenceQuote: string } | null;
  subElements?: Record<string, string>;
};

async function answerScenario(label: string, body: Record<string, unknown>, reply: (() => unknown) | null) {
  answerReply = reply;
  const res = await answerPOST(
    new Request("http://localhost/api/answer", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    })
  );
  answerReply = null;
  const json = await res.json();
  out.answerReplies.push(
    JSON.stringify({ scenario: label, request: body, httpStatus: res.status, reply: json }, null, 2)
  );
  return json as RouteReply;
}

function answerCoverage(label: string, pointId: string, j: RouteReply, priorTexts: string[]) {
  if (j.status === "satisfied") cover("answer:satisfied", label);
  if (j.cause) cover(`answer:cause:${j.cause}`, label);
  if (j.carryAnchor && priorTexts.some((t) => t.includes(j.carryAnchor!.evidenceQuote))) {
    cover("answer:span from a prior answer", label);
  }
  if (j.status !== "missing" || !j.revisePrompt) return;
  const text = j.revisePrompt.en;
  const ui = getUiCopy("en");
  if (j.degraded) return cover("answer copy:degraded", label);
  if (j.stopped) return cover("answer copy:stopped", label);
  if (text === pack.feedback.rationale.en.by_cause?.[`${pointId}.elements_unlinked`]) {
    return cover("answer copy:all lit, unconfirmed", label);
  }
  if (text === ui.revise.whole_unconfirmed) return cover("answer copy:whole unconfirmed", label);
  const keyed = resolveAnswerRevise(pack.feedback, "en", pointId, j.cause as never);
  if (j.cause && keyed.text && text === keyed.text) return cover("answer copy:cause-keyed", label);
  if (text === (keyed.text || ui.revise.generic_body)) return cover("answer copy:per-checkpoint fallback", label);
  cover("answer copy:partial compose", label);
}

beforeAll(() => {
  process.env.ANALYSIS_MODEL = "claude-sonnet-5";
  delete process.env.ANALYSIS_EFFORT;
  delete process.env.MOCK_MODE;
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(FIXED_NOW));
});
afterAll(() => {
  vi.useRealTimers();
});

describe("B0 recording", () => {
  it("base hashes hold", () => {
    const scan = buildSystemPrompt(pack.criterion);
    const answer = buildAnswerSystemPrompt(pack.criterion);
    expect({ sha256: sha(scan), length: scan.length }).toEqual(BASE.scanSystem);
    expect({ sha256: sha(answer), length: answer.length }).toEqual(BASE.answerSystem);
    expect({ sha256: sha(CHECKPOINT_DEFINITIONS), length: CHECKPOINT_DEFINITIONS.length }).toEqual(BASE.definitions);
  });

  it("drives the real scan and answer paths and writes the recording", async () => {
    // ── scan: 17 fixtures + 7 boundary inputs + 3 extra scenarios ──
    const calls: Record<string, number> = {};
    const textOf: Record<string, string> = {};
    for (const f of FIXTURES) {
      textOf[f.id] = f.text;
      calls[f.id] = await scanScenario(f.id, f.text);
    }
    for (const b of BOUNDARY) {
      textOf[b.id] = b.text;
      calls[b.id] = await scanScenario(b.id, b.text);
    }

    const f4 = fx("F4_full_pass");
    const s4 = sentences(f4.text);
    calls["X-carry-and-skip"] = await scanScenario("X-carry-and-skip", f4.text, {
      recipeId: "F4_full_pass",
      knownStatuses: { justification: "skipped" },
      previousAssessments: [
        {
          pointId: "persona",
          status: "satisfied",
          evidenceQuote: s4[0],
          evidenceSentence: sentenceContaining(f4.text, s4[0]),
          contentVersion: pack.criterion.content_version,
        },
      ],
    });
    textOf["X-carry-and-skip"] = f4.text;
    calls["X-degraded"] = await scanScenario("X-degraded", fx("F9_real_lowband_A").text, {
      fail: true,
      recipeId: "F9_real_lowband_A",
    });
    textOf["X-degraded"] = fx("F9_real_lowband_A").text;
    // rules-only degraded path on a Chinese passage (no locks, codes still computed)
    calls["X-degraded-zh"] = await scanScenario("X-degraded-zh", BOUNDARY[0].text, { fail: true, recipeId: "B-zh" });
    textOf["X-degraded-zh"] = BOUNDARY[0].text;

    // Each scenario at or above the word threshold called the model exactly
    // once (the zh re-render is a cache hit); below it, never. A failing one
    // makes four: the repair retry, twice — a failed verdict is never cached,
    // so the zh re-render tries again.
    const threshold = pack.criterion.detection_policy.short_input_bypass.token_threshold;
    for (const [id, n] of Object.entries(calls)) {
      const below = runRules(pack.criterion, textOf[id]).text.wordCount < threshold;
      expect(n, `${id} model calls`).toBe(below ? 0 : id.startsWith("X-degraded") ? 4 : 1);
    }

    // ── answer: FA ×9, with and without the project frame, through the real route ──
    for (const withFrame of [true, false]) {
      for (const f of ANSWER_FIXTURES_ALL) {
        const recipe = answerRecipe(f.id, f.answer);
        const body = {
          criterionId: "A1",
          pointId: f.pointId,
          questionId: questionIdFor(f.pointId, f.question),
          answer: f.answer,
          draftText: FA_DRAFT,
          lang: "en",
          projectFrame: withFrame ? FA_FRAME : null,
          ...(f.priorAnswers
            ? {
                priorAnswers: f.priorAnswers.map((p) => ({
                  questionId: questionIdFor(f.pointId, p.question),
                  text: p.text,
                })),
              }
            : {}),
        };
        const label = `${f.id}${withFrame ? "" : " (no frame)"}`;
        const j = await answerScenario(label, body, () => recipe.verdict);
        answerCoverage(label, f.pointId, j, (f.priorAnswers ?? []).map((p) => p.text));
      }
    }

    // extra answer scenarios for the copy branches FA does not reach
    answerCoverage(
      "X-dual-role",
      "evidence",
      await answerScenario(
        "X-dual-role",
        {
          criterionId: "A1",
          pointId: "evidence",
          questionId: questionIdFor("evidence", ""),
          answer: "an article I read says that good lighting helps students concentrate",
          draftText: FA_DRAFT,
          projectFrame: FA_FRAME,
        },
        () =>
          av({
            verdict: "satisfied",
            evidence_span: "good lighting helps students concentrate",
            evidence_role: "supports_justification",
            frame_link: "same",
          })
      ),
      []
    );
    answerCoverage(
      "X-all-lit",
      "evidence",
      await answerScenario(
        "X-all-lit",
        {
          criterionId: "A1",
          pointId: "evidence",
          questionId: questionIdFor("evidence", ""),
          answer: "three of my classmates, I asked them on Monday",
          draftText: FA_DRAFT,
          projectFrame: FA_FRAME,
          boardSubElements: { evidence: allPresent("evidence") },
          // fix round 5: the scan recorded no cause here, so the all-lit line may show
          boardCauses: {},
        },
        () => av({ sub_elements: allPresent("evidence") })
      ),
      []
    );
    const allMissing = Object.fromEntries(PIDS.map((p) => [p, "missing" as PointStatus]));
    const prio = selectPriority(pack.criterion, allMissing)!;
    answerCoverage(
      "X-stopped",
      prio,
      await answerScenario(
        "X-stopped",
        {
          criterionId: "A1",
          pointId: prio,
          questionId: questionIdFor(prio, ""),
          answer: "i don't know",
          draftText: FA_DRAFT,
          knownStatuses: allMissing,
          generationAttempts: [0, 1].map(() => ({
            checkpointId: prio,
            targetSubId: subIds(prio)[0],
            satisfied: false,
            litUp: false,
          })),
        },
        () => av({ sub_elements: allAbsent(prio) })
      ),
      []
    );
    answerCoverage(
      "X-degraded",
      "evidence",
      await answerScenario(
        "X-degraded",
        {
          criterionId: "A1",
          pointId: "evidence",
          questionId: questionIdFor("evidence", ""),
          answer: "my classmates said so",
          draftText: FA_DRAFT,
        },
        () => {
          throw new Error("recording: simulated API failure");
        }
      ),
      []
    );

    // Fix round 5, item 2: an evidence row the SCAN found to be a different
    // matter, every half lit on the board. A plain miss; an answer that lights
    // the half still open (S4, the common path); a span not in the answer.
    // Appended after every earlier scenario so the recorded indices stay put.
    const [SOURCE_HALF, SHOWS_HALF] = subIds("evidence");
    const overCoherence = (label: string, board: Record<string, string>, verdict: () => unknown) =>
      answerScenario(
        label,
        {
          criterionId: "A1",
          pointId: "evidence",
          questionId: questionIdFor("evidence", ""),
          answer: "three of my classmates, I asked them on Monday",
          draftText: FA_DRAFT,
          projectFrame: FA_FRAME,
          boardSubElements: { evidence: board },
          boardCauses: { evidence: "coherence_mismatch" },
        },
        verdict
      );
    for (const [label, board, verdict] of [
      ["X-all-lit-over-coherence", allPresent("evidence"), () => av({ sub_elements: allPresent("evidence") })],
      [
        "X-all-lit-over-coherence-S4",
        { [SOURCE_HALF]: "present", [SHOWS_HALF]: "unclear" },
        () => av({ frame_link: "same", sub_elements: { [SOURCE_HALF]: "absent", [SHOWS_HALF]: "present" } }),
      ],
      [
        "X-all-lit-over-coherence-span",
        allPresent("evidence"),
        () => av({ verdict: "satisfied", evidence_span: "a sentence the answer does not contain", sub_elements: allPresent("evidence") }),
      ],
    ] as const) {
      answerCoverage(label, "evidence", await overCoherence(label, board, verdict), []);
    }

    // Fix round 5, item 3: the answer is itself a different matter (its own
    // cause is coherence_mismatch), yet the model reported "one that shows the
    // problem happening" present. The reply carries it as unclear.
    const demoted = await answerScenario(
      "X-coherence-demotes",
      {
        criterionId: "A1",
        pointId: "evidence",
        questionId: questionIdFor("evidence", ""),
        answer: "three of my classmates, I asked them on Monday",
        draftText: FA_DRAFT,
        projectFrame: FA_FRAME,
      },
      () => av({ frame_link: "different", sub_elements: allPresent("evidence") })
    );
    answerCoverage("X-coherence-demotes", "evidence", demoted, []);
    if (
      demoted.cause === "coherence_mismatch" &&
      demoted.subElements?.[SHOWS_HALF] === "unclear" &&
      demoted.subElements?.[SOURCE_HALF] === "present"
    ) {
      cover("answer:coherence demotes a linked half", "X-coherence-demotes");
    }

    // ── assemble ──
    const prompts = new Map<string, string>();
    const reqLines = (path: "scan" | "answer") =>
      captured
        .filter((c) => c.path === path)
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
    const answerReqs = reqLines("answer");

    const required = [
      "cause:span_verification_failed",
      "L1 reason code outranks model",
      "disallowed code dropped",
      "J1.8 veto (restates_cause)",
      "J1.8 veto (restates_problem)",
      "J1.8-b",
      "cause:context.artifact_reference",
      "cause:elements_unlinked",
      "cause:model_uncertain",
      "dual role (satisfied)",
      "dual role (missing)",
      "dual role (uncertain)",
      "cause:justification.duplicate_span",
      "cause:context.duplicate_span",
      "cause:label_domain",
      "cause:justification.anchor_missing",
      "cause:justification.anchor_unconfirmed",
      "cause:context.coherence_mismatch",
      "coherence over elements_unlinked",
      "carry",
      "skip",
      "low_information",
      "degraded",
      "cold_start.persona.default@full",
      "cold_start.persona.if_solution_as_problem@full",
      "low_information_row@low_information",
      "answer:satisfied",
      "answer:cause:span_verification_failed",
      "answer:cause:coherence_mismatch",
      "answer:cause:artifact_reference",
      "answer:cause:benefit_source_only",
      "answer:span from a prior answer",
      "answer copy:degraded",
      "answer copy:stopped",
      "answer copy:all lit, unconfirmed",
      "answer copy:cause-keyed",
      "answer copy:partial compose",
      "answer copy:per-checkpoint fallback",
      "answer copy:whole unconfirmed",
      "answer:coherence demotes a linked half",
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
        baseHashes: {
          scanSystem: { sha256: sha(scanSys), length: scanSys.length },
          answerSystem: { sha256: sha(answerSys), length: answerSys.length },
          definitions: { sha256: sha(CHECKPOINT_DEFINITIONS), length: CHECKPOINT_DEFINITIONS.length },
        },
        scanCalls: scanReqs.length,
        answerCalls: answerReqs.length,
      },
      null,
      2
    );
    const cacheText = "My grandmother cannot read her medicine labels at night.";
    const cacheKey = JSON.stringify({ text: cacheText, key: verdictCacheKey(pack.criterion, cacheText) }, null, 2);
    const promptLines = [...prompts.entries()].map(([h, t]) =>
      JSON.stringify({ sha256: h, length: t.length, text: t }, null, 2)
    );

    const sections: Array<[string, string[]]> = [
      ["meta", [meta]],
      ["prompts (system texts, stored once, referenced from requests by sha256)", promptLines],
      ["layer1 (runRules per input: gateSkipped, wordCount, points[{pointId, absent, prior, reasonCode}])", out.layer1],
      ["cache_key (verdictCacheKey, model/effort pinned)", [cacheKey]],
      ["scan.requests (verbatim messages.create params)", scanReqs],
      ["scan.results (runQuickScan output, en then zh)", out.scanResults],
      ["scan.viewmodels (buildScanViewModel)", out.scanVms],
      ["answer.requests (verbatim messages.create params)", answerReqs],
      ["answer.replies (real /api/answer route: request body, HTTP status, JSON reply)", out.answerReplies],
      ["coverage (merge rule  <-  where it fired)", coverageLines],
    ];
    const header =
      "EduBridge · round 4 · zero-judgment-change recording (B0)\n" +
      "Generated by test/recording.test.ts. LF only, UTF-8, no \\r. Compare bytes with\n" +
      "`node scripts/recording-compare.mjs <B0-commit>`, never with git diff.\n" +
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
    expect(missing, `merge rules the recording failed to exercise:\n${coverageLines.join("\n")}`).toEqual([]);
  });
});
