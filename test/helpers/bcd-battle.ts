import { afterAll, describe, expect, it } from "vitest";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { getUiCopy } from "@/content/registry";
import { guardedPack } from "./all-packs";
import { boardRevise } from "@/lib/hint-frames";
import { runQuickScan } from "@/lib/pipeline";
import { clearVerdictCache, getCachedVerdict, verdictCacheKey } from "@/lib/ai/cache";
import { callAnswerJudgment, type AnswerExchange } from "@/lib/ai/answer";
import type { AnswerVerdict } from "@/lib/ai/answer-schema";
import { callAnswerHint, clearOfficialHintCache, type AnswerHintResult } from "@/lib/ai/answer-hint";
import { analysisModel } from "@/lib/ai/client";
import { analysisEffort } from "@/lib/ai/effort";
import type { AiVerdict } from "@/lib/ai/schema";
import { isMockForced } from "@/lib/env";
import { inputCharLimit, truncateInput } from "@/lib/limits";
import { answerGateExtras, applyAnswerGates, type AnswerAssessment } from "@/lib/answer-merge";
import { finishAnswerTurn, planAnswerTurn, type AnswerTurnInput, type HintSkip } from "@/lib/answer-continuation";
import { renderAnswerHint } from "@/lib/answer-hint-parts";
import { resolveAnswerRevise, selectAnswerRevise } from "@/lib/answer-copy";
import { SERVER_DEADLINE_MS } from "@/lib/request-timing";
import type { AnalysisResult } from "@/lib/types";
import { POST as analyzePOST } from "@/app/api/analyze/route";
import { loadEnvLocal } from "./env";
import { toRun, type FixtureRun } from "./gates";
import { scanRunFailures, type ScanRunGates } from "./bcd-scan-gates";
import { answerGateFailures, hintAsExpected, isFalseGreen, isTripwireBreak, type AnswerObservation } from "./bcd-answer-gates";
import { answerRequest } from "./bcd-answer-request";
import type { AnswerBoardKit, AnswerFixtureLike, BoardKit } from "./bcd-kit";
import { beginObservation, finishObservation, assertRecordedFailures, scanGate, scanCrossGate, checkScanProgress, instrumentedProgress, assertInstrumentedComplete, markInstrumentFailure } from "./verification";

/**
 * The three paid battles for the B, C and D boards (the architect's order of
 * 2026-11-21), written once and registered per board from a thin test file. Each
 * runs only when its switch is set (RUN_<ID>_REGRESSION, RUN_<ID>_BOUNDARY,
 * RUN_<ID>_ANSWER_BATTLE) and costs real API calls:
 *
 *   RUN_B1_REGRESSION=1 npx vitest run --config scripts/bench/anthropic.vitest.config.ts test/b1-regression.test.ts
 *
 * BATTLE_RUNS sets the number of runs (default 3; tier 乙 of the order is 1). With
 * one run there is nothing to compare, so the ★2 flip gate is empty by
 * construction; every other gate is unchanged. The gates are computed once, in
 * bcd-scan-gates.ts and bcd-answer-gates.ts (and the board's own boundary file),
 * persisted with the record before anything is asserted. Refuses MOCK_MODE; clears
 * the verdict and hint caches every run; a degraded scan or an unfinished answer
 * call aborts into a PARTIAL file (not finished: the whole battle may start again;
 * it is not a judgment).
 */

loadEnvLocal();
const runsOf = () => {
  const n = Number(process.env.BATTLE_RUNS ?? "3");
  return Number.isInteger(n) && n >= 1 ? n : 3;
};
const dirOf = (kit: BoardKit) => join(process.cwd(), "test", "results", kit.id.toLowerCase());
const lower = (kit: BoardKit) => kit.id.toLowerCase();

function preflight(): { model: string; effort: string } {
  if (isMockForced()) {
    throw new Error("MOCK_MODE=1 is set — refusing to run the paid battle: its results would be canned verdicts filed under a real model");
  }
  return { model: analysisModel(), effort: analysisEffort() };
}

// ── scan ─────────────────────────────────────────────────────────────────────
export function registerScanBattle(kit: BoardKit): void {
  const flag = `RUN_${kit.id}_REGRESSION`;
  const enabled = process.env[flag] === "1";
  afterAll(() => {
    delete process.env[flag];
  });
  describe.runIf(enabled)(`${kit.id} scan battle (real pipeline)`, () => {
    it(
      `holds every ${kit.id} scan gate on every run`,
      async () => {
        const pack = guardedPack(kit.id);
        const RUNS = runsOf();
        const DIR = dirOf(kit);
        expect(kit.scan.fixtures.length, `the ${kit.id} roster`).toBe(kit.scan.rosterSize);
        const { model, effort } = preflight();
        const startedAt = Date.now();
        const stamp = new Date().toISOString().replace(/[:.]/g, "-");
        mkdirSync(DIR, { recursive: true });

        const runs: FixtureRun[][] = [];
        const modelCalled: Array<Record<string, boolean>> = [];
        const rawVerdicts: Array<Record<string, AiVerdict | null>> = [];
        const durationsMs: Array<Record<string, number>> = [];
        try {
          for (let i = 0; i < RUNS; i++) {
            clearVerdictCache();
            clearOfficialHintCache();
            const run: FixtureRun[] = [];
            const called: Record<string, boolean> = {};
            const raw: Record<string, AiVerdict | null> = {};
            const took: Record<string, number> = {};
            runs.push(run);
            modelCalled.push(called);
            rawVerdicts.push(raw);
            durationsMs.push(took);
            for (const f of kit.scan.fixtures) {
              beginObservation(kit.id + "-scan", i + 1, f.id, getCachedVerdict(verdictCacheKey(pack.criterion, f.text)) !== undefined);
              const t0 = performance.now();
              const result = await runQuickScan({ pack, text: f.text });
              took[f.id] = Math.round(performance.now() - t0);
              raw[f.id] = getCachedVerdict(verdictCacheKey(pack.criterion, f.text)) ?? null;
              called[f.id] = raw[f.id] !== null;
              finishObservation({ result, rawVerdict: raw[f.id] }, called[f.id], !result.degraded);
              if (result.degraded) throw new Error(`${f.id} run ${i + 1}: pipeline degraded — API/key problem, battle aborted`);
              run.push(toRun(f.id, result));
              checkScanProgress(kit, i + 1, runs, called);
            }
          }
        } catch (err) {
          markInstrumentFailure(err);
          writeFileSync(
            join(DIR, `${lower(kit)}-scan-PARTIAL-${stamp}.json`),
            JSON.stringify({ aborted: String(err instanceof Error ? err.message : err), model, effort, completedRuns: instrumentedProgress()?.completedRuns.length ?? runs.filter(r => r.length === kit.scan.fixtures.length).length, instrumentation: instrumentedProgress(), runs, rawVerdicts, durationsMs }, null, 2),
            { flag: "wx" }
          );
          throw err;
        }

        const perRun: ScanRunGates[] = runs.map((run, i) => scanGate(kit, i + 1, run, modelCalled[i]));
        const failures = perRun.map((g) => scanRunFailures(g));
        const flips = scanCrossGate(kit, runs);
        const gates = {
          gateDefinition: `${kit.id} scan (bcd-scan-gates.ts): every run ≥ passLine of scoredCells; FP gate 0; hard gates 0; exact in-expectation; tripwires satisfied; low information with no model call; priority (A) reported === priorityOf(observed); ★2 flips within set or adjacent, never across a hard gate (empty for one run); record-only cells gate nothing`,
          runs: RUNS,
          perRun,
          failures,
          disallowedFlips: flips,
        };
        const durationMs = Date.now() - startedAt;
        const file = join(DIR, `${lower(kit)}-scan-${stamp}.json`);
        writeFileSync(file, JSON.stringify({ model, effort, durationMs, points: kit.points, gates, runs, modelCalled, rawVerdicts, durationsMs }, null, 2), { flag: "wx" });
        console.log(`model ${model} · effort ${effort} · ${Math.round(durationMs / 1000)}s · ${file}`);
        console.log(JSON.stringify({ scores: perRun.map((g) => `${g.score}/${g.scored}`), failures, disallowedFlips: flips }, null, 2));

        // Transcribed from the persisted gates; nothing is recomputed.
        gates.failures.forEach((f, i) => expect(f, `run ${i + 1}`).toEqual([]));
        expect(gates.disallowedFlips, "disallowed cross-run flips").toEqual([]);
        assertInstrumentedComplete();
      },
      3_600_000
    );
  });
  describe.runIf(!enabled)(`${kit.id} scan battle (skipped)`, () => {
    it(`set ${flag}=1 to run the paid ${kit.id} scan battle (${kit.scan.fixtures.length} fixtures × BATTLE_RUNS)`, () => {
      expect(true).toBe(true);
    });
  });
}

// ── boundary ─────────────────────────────────────────────────────────────────
export function registerBoundaryBattle(kit: BoardKit): void {
  const flag = `RUN_${kit.id}_BOUNDARY`;
  const enabled = process.env[flag] === "1";
  afterAll(() => {
    delete process.env[flag];
  });
  describe.runIf(enabled)(`${kit.id} boundary battle (real pipeline)`, () => {
    it(
      `holds every ${kit.id} boundary gate on every run`,
      async () => {
        const pack = guardedPack(kit.id);
        const RUNS = runsOf();
        const DIR = dirOf(kit);
        const { model, effort } = preflight();
        const startedAt = Date.now();
        const stamp = new Date().toISOString().replace(/[:.]/g, "-");
        mkdirSync(DIR, { recursive: true });

        const records: Array<{ id: string; run: number; mode: string; degraded: boolean; modelCalled: boolean; statuses: Record<string, string>; subElements: Record<string, Record<string, string>>; gateFailures: string[]; rawVerdict: AiVerdict | null; viaRoute: boolean; textLength: number }> = [];
        try {
          for (let run = 1; run <= RUNS; run++) {
            clearVerdictCache();
            clearOfficialHintCache();
            for (const b of kit.boundary.inputs) {
              let result: AnalysisResult;
              let judgedText = b.text;
              const viaRoute = kit.boundary.viaRoute.has(b.id);
              const cacheText = viaRoute ? truncateInput(b.text, inputCharLimit(pack.criterion)).text : b.text;
              beginObservation(kit.id + "-boundary", run, b.id, getCachedVerdict(verdictCacheKey(pack.criterion, cacheText)) !== undefined);
              if (viaRoute) {
                const res = await analyzePOST(
                  new Request("http://localhost/api/analyze", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ criterionId: kit.id, text: b.text }) })
                );
                if (res.status !== 200) throw new Error(`${b.id} run ${run}: /api/analyze answered ${res.status}`);
                result = ((await res.json()) as { result: AnalysisResult }).result;
                // the route cuts at the board's cap, so the raw verdict is keyed on that cut
                judgedText = truncateInput(b.text, inputCharLimit(pack.criterion)).text;
              } else {
                result = await runQuickScan({ pack, text: b.text });
              }
              const raw = getCachedVerdict(verdictCacheKey(pack.criterion, judgedText)) ?? null;
              finishObservation({ result, rawVerdict: raw }, raw !== null, !result.degraded);
              if (result.degraded) throw new Error(`${b.id} run ${run}: pipeline degraded — API/key problem, battle aborted`);
              const o = {
                id: b.id,
                mode: result.mode,
                degraded: result.degraded,
                modelCalled: raw !== null,
                statuses: Object.fromEntries(result.assessments.map((a) => [a.pointId, a.status])),
                subElements: Object.fromEntries(result.assessments.map((a) => [a.pointId, a.subElements])) as Record<string, Record<string, string>>,
              };
              const record = { ...o, run, gateFailures: kit.boundary.gateFailures(o), rawVerdict: raw, viaRoute, textLength: judgedText.length };
              records.push(record);
              assertRecordedFailures(kit.id + "-boundary:" + run + ":" + b.id, record.gateFailures, run, b.id);
            }
          }
        } catch (err) {
          markInstrumentFailure(err);
          writeFileSync(join(DIR, `${lower(kit)}-boundary-PARTIAL-${stamp}.json`), JSON.stringify({ aborted: String(err instanceof Error ? err.message : err), model, effort, instrumentation: instrumentedProgress(), records }, null, 2), { flag: "wx" });
          throw err;
        }
        const durationMs = Date.now() - startedAt;
        const gates = {
          gateDefinition: `${kit.id} boundary: the board's own gateFailures (its boundary-gates file) empty for every observation on every run`,
          runs: RUNS,
          failures: records.filter((r) => r.gateFailures.length > 0).map((r) => ({ run: r.run, id: r.id, failures: r.gateFailures })),
        };
        const file = join(DIR, `${lower(kit)}-boundary-${stamp}.json`);
        writeFileSync(file, JSON.stringify({ model, effort, durationMs, gates, records }, null, 2), { flag: "wx" });
        console.log(`model ${model} · effort ${effort} · ${Math.round(durationMs / 1000)}s · ${file}`);
        console.log(JSON.stringify(gates, null, 2));

        expect(gates.failures, `${kit.id} boundary gates`).toEqual([]);
        assertInstrumentedComplete();
      },
      1_800_000
    );
  });
  describe.runIf(!enabled)(`${kit.id} boundary battle (skipped)`, () => {
    it(`set ${flag}=1 to run the paid ${kit.id} boundary battle (${kit.boundary.inputs.length} inputs × BATTLE_RUNS)`, () => {
      expect(true).toBe(true);
    });
  });
}

// ── answer ───────────────────────────────────────────────────────────────────
type HintRecord =
  | { made: false; why: HintSkip }
  | { made: true; ok: true; missing: string[]; dropped: number; ms: number }
  | { made: true; ok: false; failure: string; ms: number };

interface AnswerRecord extends AnswerObservation {
  question: string;
  hintCall: HintRecord;
  hintExpect: number[] | null;
  hintAsExpected: boolean;
  falseGreen: boolean;
  tripwireBreak: boolean;
  gateFailures: string[];
  copyFrom: string;
  copyText: string;
  rawVerdict: AnswerVerdict;
  hostGates: AnswerAssessment["hostGates"] | null;
  knownStatuses: unknown;
  generationAttempts: unknown;
}

class NotFinished extends Error {}

async function observe(kit: AnswerBoardKit, f: AnswerFixtureLike, run: number): Promise<AnswerRecord> {
  const pack = guardedPack(kit.id);
  // as the route: the "still missing" frames are the board's own; the sentence choice gets the shared revise copy
  const hintFrames = { en: boardRevise(pack.criterion.display, "en"), zh: boardRevise(pack.criterion.display, "zh") };
  const frames = { en: getUiCopy("en").revise, zh: getUiCopy("zh").revise };
  const bank = Object.values(pack.questions.sets).flat();
  const questionOf = (id: string) => bank.find((q) => q.id === id)!;

  const req = answerRequest(kit, f);
  const cp = pack.criterion.checkpoints.find((c) => c.id === f.pointId)!;
  const started = Date.now();
  const deadline = started + SERVER_DEADLINE_MS;
  // the route's exchanges: each earlier answer with the EN stem of the question it answered
  const exchanges: AnswerExchange[] = [
    ...(req.priorAnswers ?? []).map((a, i) => ({ id: `prior:${i}:${a.questionId}`, question: questionOf(a.questionId).en, text: a.text })),
    { id: "current", question: questionOf(f.questionId).en, text: f.answer },
  ];
  let verdict: AnswerVerdict;
  try {
    verdict = await callAnswerJudgment(pack.criterion, cp, exchanges, req.draftText, null, deadline);
  } catch (err) {
    throw new NotFinished(`${f.id} run ${run}: the judgment call failed (${err instanceof Error ? err.message : String(err)})`);
  }
  const assessed = applyAnswerGates({
    checkpointId: f.pointId,
    ai: verdict,
    answers: exchanges.map((e) => ({ id: e.id, text: e.text })),
    draftText: req.draftText,
    frame: null,
    rules: pack.criterion.judgment_rules,
    subElementIds: (cp.sub_elements ?? []).map((se) => se.id),
    knownStatuses: req.knownStatuses,
    boardSubElements: req.boardSubElements,
    // as the route (app/api/answer/route.ts), through the same function. Hand-copied until
    // 2026-11-26, when the first C text exams ran without imageOnly (instrument defect).
    ...answerGateExtras(pack.criterion, f.pointId),
  });
  const turnInput: AnswerTurnInput = {
    criterion: pack.criterion,
    questions: pack.questions,
    pointId: f.pointId,
    questionId: f.questionId,
    status: assessed.status,
    cause: assessed.cause,
    degraded: false,
    mock: false,
    priorQuestionIds: (req.priorAnswers ?? []).map((a) => a.questionId),
    leftMs: deadline - Date.now(),
    subElements: assessed.subElements,
    knownStatuses: req.knownStatuses,
    boardSubElements: req.boardSubElements,
    generationAttempts: req.generationAttempts,
    targetSubId: req.targetSubId,
    questionHistory: req.questionHistory,
    targetLabels: req.targetLabels,
  };
  const plan = planAnswerTurn(turnInput);

  let hintCall: HintRecord;
  let hint = null;
  if (!plan.hint.call) {
    if (plan.hint.why === "no_time") throw new NotFinished(`${f.id} run ${run}: no time left for the hint call`);
    hintCall = { made: false, why: plan.hint.why };
  } else {
    const t0 = Date.now();
    const picked: AnswerHintResult = await callAnswerHint({
      criterion: pack.criterion,
      question: plan.hintQuestion!,
      exchanges: exchanges.map((e) => ({ question: e.question, text: e.text })),
      draftText: req.draftText,
      timeoutMs: plan.hint.timeoutMs,
    });
    const ms = Date.now() - t0;
    if (!picked.ok) throw new NotFinished(`${f.id} run ${run}: the hint call failed (${picked.failure}, ${ms} ms)`);
    hintCall = { made: true, ok: true, missing: picked.missing, dropped: picked.dropped, ms };
    hint = renderAnswerHint(picked.missing, plan.hintQuestion!, hintFrames);
  }
  const finish = finishAnswerTurn(turnInput, plan, hint);

  // the card's sentence, as the route renders it (English)
  const boardCoherence = (pack.criterion.judgment_rules.coherence_scope_scan ?? []).includes(f.pointId);
  const selected = selectAnswerRevise({
    feedback: pack.feedback,
    revise: frames.en,
    lang: "en",
    pointId: f.pointId,
    cause: assessed.cause,
    degraded: false,
    allLitOnBoard: plan.allLitOnBoard,
    boardCoherence,
    subElements: (cp.sub_elements ?? []).map((se) => ({ id: se.id, label: se.label_en })),
    states: assessed.subElements,
    boardPresent: plan.boardPresent,
    ...(hint ? { hint: hint.text.en } : {}),
  });
  const copy = resolveAnswerRevise(pack.feedback, "en", f.pointId, assessed.cause);

  const o: AnswerObservation = {
    run,
    id: f.id,
    status: assessed.status,
    cause: assessed.cause,
    subElements: assessed.subElements,
    degraded: false,
    hintParts: hint ? hint.parts : null,
    hintText: hint ? hint.partStrings : null,
    sameQuestionNext: finish.sameQuestionNext === true,
    copyContradicts: copy.contradicts,
  };
  const q = questionOf(f.questionId);
  const parts = q.in_answer_parts_en && q.in_answer_parts_zh ? { en: q.in_answer_parts_en, zh: q.in_answer_parts_zh } : undefined;
  return {
    ...o,
    question: f.questionId,
    hintCall,
    hintExpect: f.hint.expect,
    hintAsExpected: hintAsExpected(f, o),
    falseGreen: isFalseGreen(f, o),
    tripwireBreak: isTripwireBreak(kit.answer, f, o),
    gateFailures: answerGateFailures(kit.answer, f, o, parts),
    copyFrom: selected.from,
    copyText: selected.text,
    rawVerdict: verdict,
    hostGates: assessed.hostGates ?? null,
    knownStatuses: req.knownStatuses,
    generationAttempts: req.generationAttempts,
  };
}

export function registerAnswerBattle(kit: AnswerBoardKit): void {
  const flag = `RUN_${kit.id}_ANSWER_BATTLE`;
  const enabled = process.env[flag] === "1";
  afterAll(() => {
    delete process.env[flag];
  });
  describe.runIf(enabled)(`${kit.id} answer battle (real pipeline)`, () => {
    it(
      `holds every ${kit.id} answer gate on every run`,
      async () => {
        const RUNS = runsOf();
        const DIR = dirOf(kit);
        expect(kit.answer.fixtures.length, `the ${kit.id} answer roster`).toBe(kit.answer.rosterSize);
        const { model, effort } = preflight();
        const startedAt = Date.now();
        const stamp = new Date().toISOString().replace(/[:.]/g, "-");
        mkdirSync(DIR, { recursive: true });

        const records: AnswerRecord[] = [];
        try {
          for (let run = 1; run <= RUNS; run++) {
            clearVerdictCache();
            clearOfficialHintCache();
            for (const f of kit.answer.fixtures) {
              beginObservation(kit.id + "-answer", run, f.id, false);
              const record = await observe(kit, f, run);
              finishObservation(record, true);
              records.push(record);
              assertRecordedFailures(kit.id + "-answer:" + run + ":" + f.id, [
                ...record.gateFailures,
                ...(record.falseGreen ? ["falseGreen"] : []),
                ...(record.tripwireBreak ? ["withdrawTripwire"] : []),
              ], run, f.id);
            }
          }
        } catch (err) {
          markInstrumentFailure(err);
          writeFileSync(
            join(DIR, `${lower(kit)}-answer-PARTIAL-${stamp}.json`),
            JSON.stringify({ aborted: String(err instanceof Error ? err.message : err), notFinished: err instanceof NotFinished, model, effort, instrumentation: instrumentedProgress(), records }, null, 2),
            { flag: "wx" }
          );
          throw err;
        }
        const durationMs = Date.now() - startedAt;

        const gates = {
          gateDefinition: `${kit.id} answer: answerGateFailures (bcd-answer-gates.ts) empty for every observation on every run (status AND cause, sub-element sets and floors, the still-missing floor, the host's hint rules, no contradicting sentence); false greens and tripwire breaks named on their own; hintAsExpected recorded only`,
          runs: RUNS,
          failures: records.filter((r) => r.gateFailures.length > 0).map((r) => ({ run: r.run, id: r.id, failures: r.gateFailures })),
          falseGreens: records.filter((r) => r.falseGreen).map((r) => `${r.id} run ${r.run}`),
          tripwireBreaks: records.filter((r) => r.tripwireBreak).map((r) => `${r.id} run ${r.run}: withdraw and rewrite the sentence it protects`),
        };
        const parts = records.filter((r) => kit.answer.partsGroup.has(r.id));
        const hintStats = {
          made: records.filter((r) => r.hintCall.made).length,
          ok: records.filter((r) => r.hintCall.made && r.hintCall.ok).length,
          emptyList: records.filter((r) => r.hintCall.made && r.hintCall.ok && r.hintCall.missing.length === 0).length,
          notMade: Object.fromEntries(
            [...new Set(records.flatMap((r) => (r.hintCall.made ? [] : [r.hintCall.why])))].map((w) => [w, records.filter((r) => !r.hintCall.made && r.hintCall.why === w).length])
          ),
        };
        const hostGates = {
          columnNamesOnly: records.filter((r) => r.hostGates?.columnNamesOnly).map((r) => `${r.id} run ${r.run}`),
          clearedOnMiss: records.filter((r) => r.hostGates?.clearedOnMiss.length).map((r) => `${r.id} run ${r.run}: ${r.hostGates!.clearedOnMiss.join(", ")}`),
        };
        const file = join(DIR, `${lower(kit)}-answer-${stamp}.json`);
        writeFileSync(file, JSON.stringify({ model, effort, durationMs, gates, hintStats, hostGates, records }, null, 2), { flag: "wx" });

        const row = (r: AnswerRecord) =>
          `| ${r.run} | ${r.id} | ${r.status} | ${r.cause ?? "—"} | ${
            r.hintCall.made ? (r.hintCall.ok ? `made: [${r.hintCall.missing.join(",")}] dropped ${r.hintCall.dropped}, ${r.hintCall.ms} ms` : "failed") : `not made: ${r.hintCall.why}`
          } | ${r.hintParts ? `[${r.hintParts.join(",")}]` : "—"} | ${r.hintExpect ? `[${r.hintExpect.join(",")}]` : "—"} | ${r.sameQuestionNext} | ${
            [r.hostGates?.columnNamesOnly ? "column names only" : "", r.hostGates?.clearedOnMiss.length ? `cleared ${r.hostGates.clearedOnMiss.join(", ")}` : ""].filter(Boolean).join("; ") || "—"
          } | ${r.gateFailures.length === 0 ? "pass" : `**FAIL** ${r.gateFailures.join("; ")}`} |`;
        const lines = [
          `# ${kit.id} answer battle`,
          "",
          `runs: ${RUNS} · fixtures: ${kit.answer.fixtures.length} · model: ${model} · effort: ${effort} · ${Math.round(durationMs / 1000)}s`,
          "",
          `hint calls: made ${hintStats.made}, ok ${hintStats.ok} (empty list ${hintStats.emptyList}); not made: ${JSON.stringify(hintStats.notMade)}`,
          "",
          `host gates: column names only on ${hostGates.columnNamesOnly.length} observations; a missed checkpoint's only dot cleared on ${hostGates.clearedOnMiss.length}`,
          "",
          "## The requests as built (test/helpers/bcd-answer-request.ts)",
          "",
          "| fixture | knownStatuses | generationAttempts |",
          "|---|---|---|",
          ...records.filter((r) => r.run === 1).map((r) => `| ${r.id} | ${JSON.stringify(r.knownStatuses)} | ${JSON.stringify(r.generationAttempts)} |`),
          "",
          "## The still-missing (parts) group",
          "",
          "| run | fixture | status | cause | hint call | shown | expected (record only) | same question next | host gates | gates |",
          "|---|---|---|---|---|---|---|---|---|---|",
          ...parts.map(row),
          "",
          "## Every observation",
          "",
          "| run | fixture | status | cause | hint call | shown | expected (record only) | same question next | host gates | gates |",
          "|---|---|---|---|---|---|---|---|---|---|",
          ...records.map(row),
        ];
        writeFileSync(join(DIR, `${lower(kit)}-answer-${stamp}.md`), lines.join("\n"), { encoding: "utf8", flag: "wx" });
        console.log(`model ${model} · effort ${effort} · ${Math.round(durationMs / 1000)}s · ${file}`);
        console.log(JSON.stringify({ gates, hintStats }, null, 2));

        expect(gates.falseGreens, "false greens").toEqual([]);
        expect(gates.tripwireBreaks, "WITHDRAW-AND-REWRITE tripwire").toEqual([]);
        expect(gates.failures, "answerGateFailures").toEqual([]);
        assertInstrumentedComplete();
      },
      7_200_000
    );
  });
  describe.runIf(!enabled)(`${kit.id} answer battle (skipped)`, () => {
    it(`set ${flag}=1 to run the paid ${kit.id} answer battle (${kit.answer.fixtures.length} fixtures × BATTLE_RUNS)`, () => {
      expect(true).toBe(true);
    });
  });
}
