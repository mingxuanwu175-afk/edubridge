import { describe, expect, it } from "vitest";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { getContentPack, getUiCopy } from "@/content/registry";
import { callAnswerJudgment } from "@/lib/ai/answer";
import { applyAnswerGates } from "@/lib/answer-merge";
import { composeSubElementRevise, resolveAnswerRevise } from "@/lib/answer-copy";
import type { DowngradeCause } from "@/lib/types";
import {
  ANSWER_FIXTURES_ALL,
  FA_DRAFT,
  FA_FRAME,
  FA_WITHDRAW_TRIPWIRES,
  type AnswerFixture,
} from "./fixtures/answer-samples";
import { loadEnvLocal } from "./helpers/env";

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
  });
  // Report what the ROUTE would render, not just the cause-keyed row. The
  // partial-credit sentence is composed ahead of the cause copy, so a report
  // that only shows resolveAnswerRevise() shows a sentence the student would
  // never see — which is exactly how the last run made a fixed copy defect
  // look unfixed.
  const copy = resolveAnswerRevise(pack.feedback, "en", f.pointId, assessed.cause);
  const composed = composeSubElementRevise(
    getUiCopy("en").revise,
    (cp.sub_elements ?? []).map((se) => ({ id: se.id, label: se.label_en })),
    assessed.subElements
  );
  const rendered = composed ?? copy.text;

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
    copyContradicts: copy.contradicts,
    copyText: rendered,
    copyFrom: composed ? "sub-element partial" : copy.key ?? "per-checkpoint",
    pass,
  };
}

describe.skipIf(!enabled)("FA battle — answer path, 9 fixtures x 3 runs", () => {
  it(
    "runs the family three times and holds every gate",
    { timeout: 15 * 60 * 1000 },
    async () => {
      const observations: Observation[] = [];
      for (let run = 1; run <= RUNS; run++) {
        for (const f of ANSWER_FIXTURES_ALL) {
          observations.push(await observe(f, run));
        }
      }

      // Evidence first, assertions second.
      const dir = join(process.cwd(), "test", "results");
      mkdirSync(dir, { recursive: true });
      const lines: string[] = [
        "# FA battle — answer path (Sprint 2 Batch 0)",
        "",
        `runs: ${RUNS} · fixtures: ${ANSWER_FIXTURES_ALL.length}`,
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

      const failures = observations.filter((o) => o.pass === false);
      expect(
        failures.map((f) => `${f.id} run ${f.run}: ${f.status}/${f.cause}`),
        "gated fixtures must match status AND cause on every run"
      ).toEqual([]);

      // The trust-killer, stated on its own so a regression names itself.
      const falseGreens = observations.filter(
        (o) => /^FA-(1|3|5)_/.test(o.id) && o.status === "satisfied"
      );
      expect(falseGreens.map((o) => `${o.id} run ${o.run}`)).toEqual([]);

      // S2-J4: FA-9 is not an ordinary miss. If the survey-aggregate boundary
      // sentence refuses a named person with an attribute, it has overfired
      // and the ruling says withdraw and rewrite it — so the failure must name
      // itself rather than hide in the gated-fixture list.
      const overfired = observations.filter(
        (o) => FA_WITHDRAW_TRIPWIRES.has(o.id) && o.status !== "satisfied"
      );
      expect(
        overfired.map((o) => `${o.id} run ${o.run}: ${o.status}/${o.cause}`),
        "WITHDRAW-AND-REWRITE tripwire: a protected prompt sentence overfired"
      ).toEqual([]);

      // FA-6's hard floor, asserted on its own so it can never be read as an
      // ordinary miss: a tolerance set widens success, never failure.
      expect(
        observations.flatMap((o) => o.floorBreaks.map((b) => `run ${o.run}: ${b}`)),
        "a declared sub-element floor was breached"
      ).toEqual([]);

      // FA-6 behaviour (c): the sentence must come from the compose partial
      // branch, never from the per-checkpoint absence claim.
      const fa6 = observations.filter((o) => o.id.startsWith("FA-6"));
      expect(
        fa6.filter((o) => o.copyFrom !== "sub-element partial").map((o) => `run ${o.run}: ${o.copyFrom}`),
        "FA-6 must render the partial-credit sentence, not an absence claim"
      ).toEqual([]);

      // Invariant 8: no cause may render a sentence that contradicts it.
      const lying = observations.filter((o) => o.copyContradicts);
      expect(
        [...new Set(lying.map((o) => `${o.id}:${o.cause}`))],
        "a cause with no true sentence renders the generic absence claim, which is false"
      ).toEqual([]);
    }
  );
});
