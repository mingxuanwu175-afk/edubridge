import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { A2_ANSWER_FIXTURES } from "./fixtures/a2-answer-samples";
import FROZEN from "./fixtures/a2-bank-parts-battle4.json";
import {
  a2AnswerGateFailures,
  a2IsFalseGreen,
  a2IsTripwireBreak,
  type A2AnswerObservation,
  type A2ClauseParts,
} from "./helpers/a2-answer-gates";

/**
 * A2 build, battle 4: counted as passed by the product owner's ruling of
 * 2026-10-18 (A2 content order, addendum 8, section 2), with no further fire.
 * The re-fire's persisted record is re-read here through the production gate
 * functions, under the answer bank as that ruling left it (A2-FA47 and
 * A2-FA67 record only, A2-FA28's method dot recorded), after
 * test/a2-battle3-ruling.test.ts.
 *
 * Nothing here computes a gate. It reads each persisted observation and calls
 * a2AnswerGateFailures, a2IsFalseGreen and a2IsTripwireBreak exactly as
 * test/a2-answer-regression.test.ts does when it fires, with the question's
 * clause parts as the bank held them when battle 4 was judged (18e069e),
 * frozen in test/fixtures/a2-bank-parts-battle4.json: the hint gate compares
 * the shown text with the parts word for word, and A2 fix round 1 (W1, J5)
 * rewrites some of them. The record itself is never rewritten.
 *
 * It runs on every `npm test`, with no skip: a later change to A2's answer
 * bank or gates that would undo the ruling turns it red. A2_REGATE_OUT=1
 * writes the re-read beside the record.
 */

const RECORD = "test/results/a2/a2-answer-2026-10-17T17-30-21-269Z.json";
const OUT = "test/results/a2/a2-answer-2026-10-17T17-30-21-269Z.regate-after-ruling.json";
const EXAM_FILES = ["test/fixtures/a2-answer-samples.ts"];
const lfSha256 = (p: string) =>
  createHash("sha256").update(readFileSync(p, "utf8").replace(/\r/g, ""), "utf8").digest("hex");

type PersistedObservation = A2AnswerObservation & Record<string, unknown>;
interface PersistedAnswerRecord {
  model: string;
  effort: string;
  records: PersistedObservation[];
}

const frozenParts: Record<string, { en: string[]; zh: string[] }> = FROZEN.parts;

describe("A2 battle 4, counted as passed by the product owner's ruling", () => {
  it("re-reads the re-fire's record through the production gates: every gate holds on every run", () => {
    const record = JSON.parse(readFileSync(RECORD, "utf8")) as PersistedAnswerRecord;
    // the record is of 2026-10: 96 fixtures, three runs. Fixtures written after it (A2-FA120, FA121) are not in it.
    expect(record.records).toHaveLength(96 * 3);

    const perRun = [1, 2, 3].map((run) => {
      const failures: Array<{ id: string; failures: string[] }> = [];
      const falseGreens: string[] = [];
      const tripwireBreaks: string[] = [];
      for (const r of record.records.filter((x) => x.run === run)) {
        const f = A2_ANSWER_FIXTURES.find((x) => x.id === r.id);
        expect(f, `${r.id}: not in the answer bank`).toBeDefined();
        // the observation as the runner built it, before it added its own fields
        const o: A2AnswerObservation = {
          run: r.run,
          id: r.id,
          status: r.status,
          cause: r.cause,
          subElements: r.subElements,
          degraded: r.degraded,
          hintParts: r.hintParts,
          hintText: r.hintText,
          sameQuestionNext: r.sameQuestionNext,
          copyContradicts: r.copyContradicts,
        };
        const frozen = frozenParts[f!.questionId];
        const parts: A2ClauseParts | undefined = frozen ? { en: frozen.en, zh: frozen.zh } : undefined;
        const fs = a2AnswerGateFailures(f!, o, parts);
        if (fs.length > 0) failures.push({ id: r.id, failures: fs });
        if (a2IsFalseGreen(f!, o)) falseGreens.push(r.id);
        if (a2IsTripwireBreak(f!, o)) tripwireBreaks.push(r.id);
      }
      return { run, observations: record.records.filter((x) => x.run === run).length, failures, falseGreens, tripwireBreaks };
    });

    if (process.env.A2_REGATE_OUT === "1") {
      writeFileSync(
        OUT,
        JSON.stringify(
          {
            about:
              "battle 4's re-fire, re-read through the production gates under the answer bank after the product owner's ruling of 2026-10-18 (A2 content order, addendum 8, section 2); the record is unchanged",
            record: RECORD,
            recordLfSha256: lfSha256(RECORD),
            examFiles: Object.fromEntries(EXAM_FILES.map((p) => [p, lfSha256(p)])),
            functions: [
              "a2AnswerGateFailures (test/helpers/a2-answer-gates.ts), per observation, with the question's clause parts as the A2 bank held them at 18e069e (test/fixtures/a2-bank-parts-battle4.json)",
              "a2IsFalseGreen (test/helpers/a2-answer-gates.ts), per observation",
              "a2IsTripwireBreak (test/helpers/a2-answer-gates.ts), per observation",
            ],
            model: record.model,
            effort: record.effort,
            gates: { perRun },
          },
          null,
          2
        ) + "\n"
      );
    }

    for (const g of perRun) {
      expect(g.observations, `run ${g.run}`).toBe(96);
      expect(g.failures, `run ${g.run}: a2AnswerGateFailures`).toEqual([]);
      expect(g.falseGreens, `run ${g.run}: false greens`).toEqual([]);
      expect(g.tripwireBreaks, `run ${g.run}: tripwire breaks`).toEqual([]);
    }
  });
});
