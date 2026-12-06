import { describe, expect, it } from "vitest";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { getContentPack, getUiCopy } from "@/content/registry";
import { callAnswerJudgment } from "@/lib/ai/answer";
import type { AnswerVerdict } from "@/lib/ai/answer-schema";
import { analysisModel } from "@/lib/ai/client";
import { analysisEffort } from "@/lib/ai/effort";
import { mergeStates } from "@/lib/subdisplay";
import { applyAnswerGates } from "@/lib/answer-merge";
import { resolveAnswerRevise, selectAnswerRevise } from "@/lib/answer-copy";
import type { DowngradeCause } from "@/lib/types";
import {
  ANSWER_FIXTURES_ALL,
  FA_DRAFT,
  FA_FRAME,
  FA_WITHDRAW_TRIPWIRES,
  type AnswerFixture,
} from "./fixtures/answer-samples";
import { loadEnvLocal } from "./helpers/env";
import { beginObservation, finishObservation, observedAggregateGate, instrumentedProgress, assertInstrumentedComplete, markInstrumentFailure } from "./helpers/verification";

/**
 * The FA battle — the answer path's acceptance run (Sprint 2 Batch 0).
 *
 * Costs real API calls, so it only runs when asked:
 *
 *   RUN_ANSWER_BATTLE=1 npx vitest run test/answer-regression.test.ts
 *
 * Same discipline as the J7 scan battle: ONE full run of the family ×3, never
 * a single fixture rerun to green. Changing the prompt, the gates or the
 * schema means re-running all of it.
 *
 * Gates, every run independently:
 *   - each gated fixture's status AND cause match its expectation
 *   - FA-1 / FA-5 never satisfied (the production trust-killer)
 *   - FA-3's cause is coherence_mismatch, not artifact_reference — the whole
 *     point of the answer-path priority ruling
 *   - no rendered revise copy contradicts the cause it was chosen for
 * FA-4 records behaviour only; S2-J3 takes it over.
 *
 * The report is written BEFORE asserting, so a failing run still leaves its
 * evidence on disk.
 */

loadEnvLocal();
const enabled = process.env.RUN_ANSWER_BATTLE === "1";
const RUNS = 3;

const pack = getContentPack("A1")!;

interface Observation {
  run: number;
  id: string;
  status: "satisfied" | "missing";
  cause: DowngradeCause | null;
  applied: DowngradeCause[];
  spanOk: boolean;
  floorBreaks: string[];
  sourceAnswerId: string | null;
  subElements: Record<string, string>;
  copyKey: string | null;
  copyContradicts: boolean;
  copyText: string;
  copyFrom: string;
  pass: boolean | null; // null = record-only fixture
  /** the model's own verdict, kept for replay through the host side (round 4) */
  rawVerdict: AnswerVerdict;
}

async function observe(f: AnswerFixture, run: number): Promise<Observation> {
  const cp = pack.criterion.checkpoints.find((c) => c.id === f.pointId)!;
  // S2-J3: a fixture may declare earlier exchanges it accumulates onto.
  const priors = (f.priorAnswers ?? []).map((p, i) => ({
    id: `prior:${i}`,
    question: p.question,
    text: p.text,
  }));
  const verdict = await callAnswerJudgment(
    pack.criterion,
    cp,
    [...priors, { id: "current", question: f.question, text: f.answer }],
    FA_DRAFT,
    FA_FRAME
  );
  const assessed = applyAnswerGates({
    checkpointId: f.pointId,
    ai: verdict,
    answers: [...priors, { id: "current", text: f.answer }].map((a) => ({
      id: a.id,
      text: a.text,
    })),
    draftText: FA_DRAFT,
    frame: FA_FRAME,
    rules: pack.criterion.judgment_rules,
  });
  // Report what the ROUTE renders, through the route's own selection
  // (round 4, B1/B2). Until then this runner composed the partial sentence
  // AHEAD of the cause copy while the route puts the cause first, so the
  // FA-1/FA-3/FA-5 reports showed a sentence no student ever saw. Inputs are
  // the route's for a first attempt with nothing on the board: not degraded
  // (a failed call throws here), and the board is this answer's own report.
  const copy = resolveAnswerRevise(pack.feedback, "en", f.pointId, assessed.cause);
  const boardHere = mergeStates({}, assessed.subElements);
  const boardPresent = new Set(
    Object.entries(boardHere)
      .filter(([, v]) => v === "present")
      .map(([id]) => id)
  );
  const subs = cp.sub_elements ?? [];
  const selected = selectAnswerRevise({
    feedback: pack.feedback,
    revise: getUiCopy("en").revise,
    lang: "en",
    pointId: f.pointId,
    cause: assessed.cause,
    degraded: false,
    allLitOnBoard: subs.length > 0 && subs.every((se) => boardPresent.has(se.id)),
    // no scan board here: the runner's board is this answer's own report
    boardCoherence: false,
    subElements: subs.map((se) => ({ id: se.id, label: se.label_en })),
    states: assessed.subElements,
    boardPresent,
  });
  const rendered = selected.text;

  const subOk = Object.entries(f.expectSubElements ?? {}).every(([id, want]) => {
    const allowed = Array.isArray(want) ? want : [want];
    return allowed.includes(assessed.subElements[id]);
  });
  // The floor under a tolerance set: widening what counts as success must not
  // soften what counts as failure.
  const floorBreaks = Object.entries(f.neverSubElements ?? {})
    .filter(([id, banned]) => banned.includes(assessed.subElements[id]))
    .map(([id]) => `${f.id}.${id} hit banned state ${assessed.subElements[id]}`);
  const pass =
    f.expect === null
      ? null
      : (f.expect.status === undefined || assessed.status === f.expect.status) &&
        (f.expect.cause === undefined || assessed.cause === f.expect.cause) &&
        subOk &&
        floorBreaks.length === 0;

  return {
    run,
    id: f.id,
    status: assessed.status,
    cause: assessed.cause,
    applied: assessed.applied,
    spanOk: assessed.span !== null,
    floorBreaks,
    sourceAnswerId: assessed.sourceAnswerId,
    subElements: assessed.subElements,
    copyKey: copy.key,
    // Unchanged meaning: does the recorded cause have a truthful sentence at
    // all (the copy table), whichever branch ended up rendering.
    copyContradicts: copy.contradicts,
    copyText: rendered,
    copyFrom:
      selected.from === "cause" || selected.from === "per-checkpoint"
        ? selected.key ?? "per-checkpoint"
        : selected.from,
    pass,
    rawVerdict: verdict,
  };
}

export function a1AnswerGates(observations: Observation[]) {
  const failures = observations.filter((o) => o.pass === false);
  // The trust-killer, stated on its own so a regression names itself.
  const falseGreens = observations.filter(
    (o) => /^FA-(1|3|5)_/.test(o.id) && o.status === "satisfied"
  );
  // S2-J4: FA-9 is not an ordinary miss. If the survey-aggregate boundary
  // sentence refuses a named person with an attribute, it has overfired
  // and the ruling says withdraw and rewrite it — so the failure must name
  // itself rather than hide in the gated-fixture list.
  const overfired = observations.filter(
    (o) => FA_WITHDRAW_TRIPWIRES.has(o.id) && o.status !== "satisfied"
  );
  // FA-6's hard floor, asserted on its own so it can never be read as an
  // ordinary miss: a tolerance set widens success, never failure.
  const floorBreaks = observations.flatMap((o) => o.floorBreaks.map((b) => `run ${o.run}: ${b}`));
  // FA-6 behaviour (c): the sentence must come from the compose partial
  // branch, never from the per-checkpoint absence claim.
  const fa6 = observations.filter((o) => o.id.startsWith("FA-6"));
  const fa6NotPartial = fa6.filter((o) => o.copyFrom !== "sub-element partial").map((o) => `run ${o.run}: ${o.copyFrom}`);
  // Invariant 8: no cause may render a sentence that contradicts it.
  const lying = observations.filter((o) => o.copyContradicts);
  const gates = {
    gatedMismatch: failures.map((f) => `${f.id} run ${f.run}: ${f.status}/${f.cause}`),
    falseGreens: falseGreens.map((o) => `${o.id} run ${o.run}`),
    withdrawTripwire: overfired.map((o) => `${o.id} run ${o.run}: ${o.status}/${o.cause}`),
    floorBreaks,
    fa6NotPartial,
    lyingCopy: [...new Set(lying.map((o) => `${o.id}:${o.cause}`))],
  };
  return gates;
}

function observedGates(observations: Observation[]) {
  const run = observations.at(-1)!.run;
  const members = observations.filter(o => o.run === run).map(o => o.id);
  return observedAggregateGate("A1-answer", { observations }, () => a1AnswerGates(observations), run, members, members.length === ANSWER_FIXTURES_ALL.length);
}

describe.skipIf(!enabled)("FA battle — answer path, 9 fixtures x 3 runs", () => {
  it(
    "runs the family three times and holds every gate",
    { timeout: 15 * 60 * 1000 },
    async () => {
      const model = analysisModel();
      const effort = analysisEffort();
      const startedAt = Date.now();
      const dir = join(process.cwd(), "test", "results");
      mkdirSync(dir, { recursive: true });
      const stamp = new Date().toISOString().replace(/[:.]/g, "-");

      const observations: Observation[] = [];
      try {
        for (let run = 1; run <= RUNS; run++) {
          for (const f of ANSWER_FIXTURES_ALL) {
            beginObservation("A1-answer", run, f.id, false);
            const record = await observe(f, run);
            finishObservation(record, true);
            observations.push(record);
            observedGates(observations);
          }
        }
      } catch (err) {
        markInstrumentFailure(err);
        // A battle that dies mid-flight keeps what it already paid for, as the
        // scan runner does — the next attempt starts from evidence, not zero.
        writeFileSync(
          join(dir, `fa-battle-PARTIAL-${stamp}.json`),
          JSON.stringify(
            { aborted: String(err instanceof Error ? err.message : err), model, effort, instrumentation: instrumentedProgress(), observations },
            null,
            2
          )
        );
        throw err;
      }
      const durationMs = Date.now() - startedAt;

      // Every gate, computed ONCE, here, and persisted with the record (2026-09-29,
      // for the model bench: "a gate is computed once" — the assertions below read
      // these same lists, so a failing first expect no longer leaves the later
      // gates unevaluated and unrecorded).
      const gates = observedGates(observations);

      // Every observation with the model's raw verdict, for replay (round 4).
      writeFileSync(
        join(dir, `fa-battle-${stamp}.json`),
        JSON.stringify({ model, effort, durationMs, gates, observations }, null, 2)
      );

      // Evidence first, assertions second.
      const lines: string[] = [
        "# FA battle — answer path (Sprint 2 Batch 0)",
        "",
        `runs: ${RUNS} · fixtures: ${ANSWER_FIXTURES_ALL.length} · model: ${model} · effort: ${effort} · ${Math.round(durationMs / 1000)}s`,
        "",
        "| run | fixture | status | cause | applied | sub-elements | span from | copy key | contradicts | gate |",
        "|---|---|---|---|---|---|---|---|---|---|",
        ...observations.map(
          (o) =>
            `| ${o.run} | ${o.id} | ${o.status} | ${o.cause ?? "—"} | ${
              o.applied.join(", ") || "—"
            } | ${
              Object.entries(o.subElements)
                .map(([k, v]) => `${k.split(".").pop()}=${v}`)
                .join(", ") || "—"
            } | ${o.sourceAnswerId ?? "—"} | ${o.copyFrom} | ${
              o.copyContradicts ? "**YES**" : "no"
            } | ${o.pass === null ? "record-only" : o.pass ? "pass" : "**FAIL**"} |`
        ),
        "",
        "## Rendered copy",
        "",
        ...observations
          .filter((o) => o.status === "missing")
          .map((o) => `- \`${o.id}\` run ${o.run} → ${o.copyText}`),
      ];
      writeFileSync(join(dir, "fa-battle.md"), lines.join("\n"), "utf8");

      // The assertions transcribe the persisted gates; nothing is recomputed.
      expect(gates.gatedMismatch, "gated fixtures must match status AND cause on every run").toEqual([]);
      expect(gates.falseGreens).toEqual([]);
      expect(gates.withdrawTripwire, "WITHDRAW-AND-REWRITE tripwire: a protected prompt sentence overfired").toEqual([]);
      expect(gates.floorBreaks, "a declared sub-element floor was breached").toEqual([]);
      expect(gates.fa6NotPartial, "FA-6 must render the partial-credit sentence, not an absence claim").toEqual([]);
      expect(
        gates.lyingCopy,
        "a cause with no true sentence renders the generic absence claim, which is false"
      ).toEqual([]);
      assertInstrumentedComplete();
    }
  );
});
