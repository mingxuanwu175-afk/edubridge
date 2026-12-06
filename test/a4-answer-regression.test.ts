import { afterAll, describe, expect, it } from "vitest";
import { mkdirSync, writeFileSync } from "node:fs";
import { isAbsolute, join, relative, resolve } from "node:path";
import { getContentPack, getUiCopy } from "@/content/registry";
import { boardRevise } from "@/lib/hint-frames";
import { callAnswerJudgment, type AnswerExchange } from "@/lib/ai/answer";
import type { AnswerVerdict } from "@/lib/ai/answer-schema";
import { callAnswerHint, clearOfficialHintCache, type AnswerHintResult } from "@/lib/ai/answer-hint";
import { clearVerdictCache } from "@/lib/ai/cache";
import { analysisModel } from "@/lib/ai/client";
import { analysisEffort } from "@/lib/ai/effort";
import { isMockForced } from "@/lib/env";
import { applyAnswerGates, type AnswerAssessment } from "@/lib/answer-merge";
import { finishAnswerTurn, planAnswerTurn, type AnswerTurnInput, type HintSkip } from "@/lib/answer-continuation";
import { renderAnswerHint } from "@/lib/answer-hint-parts";
import { resolveAnswerRevise, selectAnswerRevise } from "@/lib/answer-copy";
import { SERVER_DEADLINE_MS } from "@/lib/request-timing";
import { A4_ANSWER_FIXTURES, A4_FA_PARTS_GROUP, A4_FA_ROSTER_SIZE, type A4AnswerFixture } from "./fixtures/a4-answer-samples";
import { loadEnvLocal } from "./helpers/env";
import { beginObservation, finishObservation, assertRecordedFailures, instrumentedProgress, assertInstrumentedComplete, markInstrumentFailure } from "./helpers/verification";
import { a4AnswerRequest } from "./helpers/a4-answer-request";
import {
  a4AnswerGateFailures,
  a4HintAsExpected,
  a4IsFalseGreen,
  a4IsTripwireBreak,
  type A4AnswerObservation,
} from "./helpers/a4-answer-gates";

/**
 * The A4 answer battle (A4/A4 order v1, A4 item 4; modelled on the A2 runner):
 * the 66 A4 answer fixtures × 3 runs, the still-missing ("parts") group reported
 * in its own section.
 * Costs real API calls, so it only runs when asked:
 *
 *   RUN_A4_ANSWER_BATTLE=1 npx vitest run --config scripts/bench/anthropic.vitest.config.ts test/a4-answer-regression.test.ts
 *
 * Each observation walks exactly the functions the /api/answer route calls,
 * in its order — callAnswerJudgment (deadline: this observation's start plus
 * SERVER_DEADLINE_MS) → applyAnswerGates → planAnswerTurn (time left as the
 * route computes it) → the hint call when it says so → renderAnswerHint →
 * finishAnswerTurn → selectAnswerRevise. Whether a hint is shown and what the
 * next card is come from lib/answer-continuation.ts; nothing here restates
 * its conditions. The request is built the one way
 * (test/helpers/a4-answer-request.ts).
 *
 * Gates: a4AnswerGateFailures on every observation (test/helpers/a4-answer-gates.ts),
 * persisted with the record before anything is asserted; false greens and
 * tripwire breaks named on their own; a4HintAsExpected recorded only.
 * Not finished (PARTIAL; the battle may start again from the beginning, it is
 * not a judgment): the judgment call failing, a hint call failing (an error, a
 * timeout, a reply that cannot be read), or no time left for the hint call.
 * The model's honest empty list is a valid reply, not a failure.
 *
 * SMOKE (the architect's ruling at release): A4_ANSWER_SMOKE=<fixture id>
 * walks that one fixture once, the judge and the hint, and writes its record
 * under A4_SMOKE_OUT, a directory that must be outside the repository. A
 * smoke is not part of any battle and asserts nothing about the gates.
 */

loadEnvLocal();
const enabled = process.env.RUN_A4_ANSWER_BATTLE === "1";
const smokeId = process.env.A4_ANSWER_SMOKE ?? "";
// BATTLE_RUNS sets the runs (default 3; tier 乙 is 1), as in test/helpers/bcd-battle.ts
const RUNS = ((n) => (Number.isInteger(n) && n >= 1 ? n : 3))(Number(process.env.BATTLE_RUNS ?? "3"));
const DIR = join(process.cwd(), "test", "results", "a4");

afterAll(() => {
  delete process.env.RUN_A4_ANSWER_BATTLE;
  delete process.env.A4_ANSWER_SMOKE;
});

const pack = getContentPack("A4")!;
// as the route: the "still missing" frames are the board's own (A4 declares them); the sentence
// choice gets the shared revise copy
const hintFrames = { en: boardRevise(pack.criterion.display, "en"), zh: boardRevise(pack.criterion.display, "zh") };
const frames = { en: getUiCopy("en").revise, zh: getUiCopy("zh").revise };
const bank = Object.values(pack.questions.sets).flat();
const questionOf = (id: string) => bank.find((q) => q.id === id)!;

type HintRecord =
  | { made: false; why: HintSkip }
  | { made: true; ok: true; missing: string[]; dropped: number; ms: number }
  | { made: true; ok: false; failure: string; ms: number };

interface Record_ extends A4AnswerObservation {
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
  /** addendum 7's two gates, as lib/answer-merge.ts reported them (transcribed, never re-derived) */
  hostGates: AnswerAssessment["hostGates"] | null;
  /** the request as built, for the report's table */
  knownStatuses: unknown;
  generationAttempts: unknown;
}

class NotFinished extends Error {}

async function observe(f: A4AnswerFixture, run: number): Promise<Record_> {
  const req = a4AnswerRequest(f);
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

  const o: A4AnswerObservation = {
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
    hintAsExpected: a4HintAsExpected(f, o),
    falseGreen: a4IsFalseGreen(f, o),
    tripwireBreak: a4IsTripwireBreak(f, o),
    gateFailures: a4AnswerGateFailures(f, o, parts),
    copyFrom: selected.from,
    copyText: selected.text,
    rawVerdict: verdict,
    hostGates: assessed.hostGates ?? null,
    knownStatuses: req.knownStatuses,
    generationAttempts: req.generationAttempts,
  };
}

function preflight(): { model: string; effort: string } {
  if (isMockForced()) {
    throw new Error("MOCK_MODE=1 is set — refusing to run: its results would be canned verdicts filed under a real model");
  }
  return { model: analysisModel(), effort: analysisEffort() };
}

describe.runIf(smokeId !== "")("A4 answer smoke (one fixture, once; not a battle)", () => {
  it("walks the judge and the hint once and writes the record outside the repository", async () => {
    const { model, effort } = preflight();
    const out = process.env.A4_SMOKE_OUT ?? "";
    expect(out, "A4_SMOKE_OUT names the smoke's directory").not.toBe("");
    const rel = relative(process.cwd(), resolve(out));
    expect(rel.startsWith("..") || isAbsolute(rel), "the smoke writes outside the repository").toBe(true);
    const f = A4_ANSWER_FIXTURES.find((x) => x.id === smokeId);
    expect(f, `no A4 answer fixture ${smokeId}`).toBeDefined();
    clearVerdictCache();
    clearOfficialHintCache();
    const rec = await observe(f!, 0);
    mkdirSync(out, { recursive: true });
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    writeFileSync(join(out, `a4-answer-smoke-${stamp}.json`), JSON.stringify({ model, effort, fixture: smokeId, record: rec }, null, 2), { flag: "wx" });
    console.log(JSON.stringify({ model, effort, status: rec.status, cause: rec.cause, hintCall: rec.hintCall, gateFailures: rec.gateFailures }, null, 2));
  }, 120_000);
});

describe.runIf(enabled && smokeId === "")("A4 answer battle (real pipeline)", () => {
  it(
    "holds every A4 answer gate on every run",
    async () => {
      expect(A4_ANSWER_FIXTURES.length, "the A4 answer roster").toBe(A4_FA_ROSTER_SIZE);
      const { model, effort } = preflight();
      const startedAt = Date.now();
      const stamp = new Date().toISOString().replace(/[:.]/g, "-");
      mkdirSync(DIR, { recursive: true });

      const records: Record_[] = [];
      try {
        for (let run = 1; run <= RUNS; run++) {
          clearVerdictCache();
          clearOfficialHintCache();
          for (const f of A4_ANSWER_FIXTURES) {
            beginObservation("A4-answer", run, f.id, false);
            const record = await observe(f, run);
            finishObservation(record, true);
            records.push(record);
            assertRecordedFailures("A4-answer:" + run + ":" + f.id, [
              ...record.gateFailures,
              ...(record.falseGreen ? ["falseGreen"] : []),
              ...(record.tripwireBreak ? ["withdrawTripwire"] : []),
            ], run, f.id);
          }
        }
      } catch (err) {
        markInstrumentFailure(err);
        writeFileSync(
          join(DIR, `a4-answer-PARTIAL-${stamp}.json`),
          JSON.stringify({ aborted: String(err instanceof Error ? err.message : err), notFinished: err instanceof NotFinished, model, effort, instrumentation: instrumentedProgress(), records }, null, 2),
          { flag: "wx" }
        );
        throw err;
      }
      const durationMs = Date.now() - startedAt;

      // Every gate was computed once, per observation, in observe(); here it is only gathered.
      const gates = {
        gateDefinition:
          "A4 answer: a4AnswerGateFailures empty for every observation on every run (status AND cause, sub-element sets and floors, the 「19细」 floor, the host's hint rules, no contradicting sentence); false greens and tripwire breaks named on their own; a4HintAsExpected recorded only",
        failures: records.filter((r) => r.gateFailures.length > 0).map((r) => ({ run: r.run, id: r.id, failures: r.gateFailures })),
        falseGreens: records.filter((r) => r.falseGreen).map((r) => `${r.id} run ${r.run}`),
        tripwireBreaks: records.filter((r) => r.tripwireBreak).map((r) => `${r.id} run ${r.run}: withdraw and rewrite the sentence it protects`),
      };
      const parts = records.filter((r) => A4_FA_PARTS_GROUP.has(r.id));
      const hintStats = {
        made: records.filter((r) => r.hintCall.made).length,
        ok: records.filter((r) => r.hintCall.made && r.hintCall.ok).length,
        emptyList: records.filter((r) => r.hintCall.made && r.hintCall.ok && r.hintCall.missing.length === 0).length,
        notMade: Object.fromEntries(
          [...new Set(records.flatMap((r) => (r.hintCall.made ? [] : [r.hintCall.why])))].map((w) => [w, records.filter((r) => !r.hintCall.made && r.hintCall.why === w).length])
        ),
      };
      // Addendum 7's two gates, gathered from what each observation persisted.
      const hostGates = {
        columnNamesOnly: records.filter((r) => r.hostGates?.columnNamesOnly).map((r) => `${r.id} run ${r.run}`),
        clearedOnMiss: records.filter((r) => r.hostGates?.clearedOnMiss.length).map((r) => `${r.id} run ${r.run}: ${r.hostGates!.clearedOnMiss.join(", ")}`),
      };
      const file = join(DIR, `a4-answer-${stamp}.json`);
      writeFileSync(file, JSON.stringify({ model, effort, durationMs, gates, hintStats, hostGates, records }, null, 2), { flag: "wx" });

      const row = (r: Record_) =>
        `| ${r.run} | ${r.id} | ${r.status} | ${r.cause ?? "—"} | ${
          r.hintCall.made ? (r.hintCall.ok ? `made: [${r.hintCall.missing.join(",")}] dropped ${r.hintCall.dropped}, ${r.hintCall.ms} ms` : "failed") : `not made: ${r.hintCall.why}`
        } | ${r.hintParts ? `[${r.hintParts.join(",")}]` : "—"} | ${r.hintExpect ? `[${r.hintExpect.join(",")}]` : "—"} | ${r.sameQuestionNext} | ${
          [r.hostGates?.columnNamesOnly ? "column names only" : "", r.hostGates?.clearedOnMiss.length ? `cleared ${r.hostGates.clearedOnMiss.join(", ")}` : ""].filter(Boolean).join("; ") || "—"
        } | ${r.gateFailures.length === 0 ? "pass" : `**FAIL** ${r.gateFailures.join("; ")}`} |`;
      const lines = [
        "# A4 answer battle",
        "",
        `runs: ${RUNS} · fixtures: ${A4_ANSWER_FIXTURES.length} · model: ${model} · effort: ${effort} · ${Math.round(durationMs / 1000)}s`,
        "",
        `hint calls: made ${hintStats.made}, ok ${hintStats.ok} (empty list ${hintStats.emptyList}); not made: ${JSON.stringify(hintStats.notMade)}`,
        "",
        `host gates (addendum 7): column names only on ${hostGates.columnNamesOnly.length} observations; a missed checkpoint's only dot cleared on ${hostGates.clearedOnMiss.length}`,
        "",
        "## The requests as built (test/helpers/a4-answer-request.ts)",
        "",
        "| fixture | knownStatuses | generationAttempts |",
        "|---|---|---|",
        ...records.filter((r) => r.run === 1).map((r) => `| ${r.id} | ${JSON.stringify(r.knownStatuses)} | ${JSON.stringify(r.generationAttempts)} |`),
        "",
        "## 「19细」 group",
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
      writeFileSync(join(DIR, `a4-answer-${stamp}.md`), lines.join("\n"), { encoding: "utf8", flag: "wx" });
      console.log(`model ${model} · effort ${effort} · ${Math.round(durationMs / 1000)}s · ${file}`);
      console.log(JSON.stringify({ gates, hintStats }, null, 2));

      // Transcribed from the persisted record; nothing is recomputed.
      expect(gates.falseGreens, "false greens").toEqual([]);
      expect(gates.tripwireBreaks, "WITHDRAW-AND-REWRITE tripwire").toEqual([]);
      expect(gates.failures, "a4AnswerGateFailures").toEqual([]);
      assertInstrumentedComplete();
    },
    7_200_000
  );
});

describe.runIf(!enabled && smokeId === "")("A4 answer battle (skipped)", () => {
  it("set RUN_A4_ANSWER_BATTLE=1 to run the paid A4 answer battle (66 fixtures × 3 runs), or A4_ANSWER_SMOKE=<id> with A4_SMOKE_OUT for a one-fixture smoke", () => {
    expect(true).toBe(true);
  });
});
