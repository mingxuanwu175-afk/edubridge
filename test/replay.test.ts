import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

/**
 * STEP-3 REPLAY (round 4). The second zero-judgment-change instrument, next to
 * the B0 recording: where B0 drives the pipeline with SYNTHETIC verdicts built
 * to hit every rule, this feeds back the REAL raw verdicts the model returned
 * in the step-2 baseline battle — 3 runs × 17 scan fixtures and 3 runs × 9 FA
 * fixtures — through the host side: merge, the scan view model (en/zh), the
 * answer gates, the answer copy selection (en/zh), and the real /api/answer
 * route with the model mocked to return that verdict.
 *
 * Generated on the unchanged judgment code (B2 + battle results) and committed;
 * after every step-3 commit it is regenerated and byte-compared with that
 * commit's blob (`node scripts/recording-compare.mjs <base> test/recording/a1-replay.txt`).
 * Recorded per cell: status, cause, reasonCode, span, rationaleKey and the
 * rendered text — the full result objects, so nothing is filtered out.
 */

let routeVerdict: unknown = null;
vi.mock("@/lib/ai/client", async (importOriginal) => {
  const orig = await importOriginal<typeof import("@/lib/ai/client")>();
  return {
    ...orig,
    getAnthropicClient: () => ({
      messages: {
        create: async () => ({
          content: [{ type: "text", text: JSON.stringify(routeVerdict) }],
          stop_reason: "end_turn",
          usage: { output_tokens: 1 },
        }),
      },
    }),
  };
});

import { getContentPack, getUiCopy } from "@/content/registry";
import { runRules } from "@/lib/rules/engine";
import { mergeVerdicts } from "@/lib/merge";
import { runQuickScan } from "@/lib/pipeline";
import { buildScanViewModel } from "@/lib/viewmodel";
import { checklistRowRationale } from "@/lib/rowtext";
import { applyAnswerGates } from "@/lib/answer-merge";
import { selectAnswerRevise } from "@/lib/answer-copy";
import { mergeStates } from "@/lib/subdisplay";
import { POST as answerPOST } from "@/app/api/answer/route";
import type { AiVerdict } from "@/lib/ai/schema";
import type { AnswerVerdict } from "@/lib/ai/answer-schema";
import { FIXTURES } from "./fixtures/student-samples";
import { ANSWER_FIXTURES_ALL, FA_DRAFT, FA_FRAME } from "./fixtures/answer-samples";

const REPLAY_PATH = "test/recording/a1-replay.txt";
// The step-2 baseline battle (battle 1): its reports carry every raw verdict.
const scanBattle = JSON.parse(readFileSync("test/results/regression-2026-09-22T06-47-37-820Z.json", "utf8")) as {
  rawVerdicts: Array<Record<string, AiVerdict | null>>;
};
const faBattle = JSON.parse(readFileSync("test/results/fa-battle-2026-09-22T06-48-21-337Z.json", "utf8")) as {
  observations: Array<{ run: number; id: string; rawVerdict: AnswerVerdict }>;
};
const sha = (s: string) => createHash("sha256").update(s, "utf8").digest("hex");
const pack = getContentPack("A1")!;

beforeAll(() => {
  process.env.ANALYSIS_MODEL = "claude-sonnet-5";
  delete process.env.ANALYSIS_EFFORT;
  delete process.env.MOCK_MODE;
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-09-22T00:00:00.000Z"));
});
afterAll(() => {
  vi.useRealTimers();
});

const bank = Object.values(pack.questions.sets).flat();
function questionIdFor(pointId: string, text: string): string {
  const hit = bank.find((q) => q.en === text);
  if (hit) return hit.id;
  const cp = pack.criterion.checkpoints.find((c) => c.id === pointId)!;
  return pack.questions.sets[cp.question_set][0].id;
}

describe("step-3 replay of the baseline battle's raw verdicts", () => {
  it("replays every raw verdict through the host side and writes the file", async () => {
    const scan: string[] = [];
    const rawRuns = scanBattle.rawVerdicts;
    expect(rawRuns.length).toBe(3);
    for (const [i, run] of rawRuns.entries()) {
      for (const f of FIXTURES) {
        const raw = run[f.id];
        for (const lang of ["en", "zh"] as const) {
          // null = the battle made no call (low-information path): replay the
          // same path, which never reaches the model.
          const result = raw
            ? mergeVerdicts({ pack, rules: runRules(pack.criterion, f.text), ai: raw, studentText: f.text, knownStatuses: {}, lang })
            : await runQuickScan({ pack, text: f.text, lang });
          const vm = buildScanViewModel(pack, getUiCopy(lang), result, lang);
          // fix round 4: and the sentence each row actually shows (lib/rowtext.ts)
          scan.push(JSON.stringify({ run: i + 1, fixture: f.id, lang, result, vm, shown: vm.rows.map((r) => checklistRowRationale(r)) }, null, 2));
        }
      }
    }

    const answer: string[] = [];
    const route: string[] = [];
    const observations = faBattle.observations;
    expect(observations.length).toBe(27);
    for (const o of observations) {
      const f = ANSWER_FIXTURES_ALL.find((x) => x.id === o.id)!;
      const cp = pack.criterion.checkpoints.find((c) => c.id === f.pointId)!;
      const priors = (f.priorAnswers ?? []).map((p, i) => ({ id: `prior:${i}`, text: p.text }));
      const assessed = applyAnswerGates({
        checkpointId: f.pointId,
        ai: o.rawVerdict,
        answers: [...priors, { id: "current", text: f.answer }],
        draftText: FA_DRAFT,
        frame: FA_FRAME,
        rules: pack.criterion.judgment_rules,
      });
      const board = mergeStates({}, assessed.subElements);
      const boardPresent = new Set(Object.entries(board).filter(([, v]) => v === "present").map(([id]) => id));
      const subs = cp.sub_elements ?? [];
      const copy = Object.fromEntries(
        (["en", "zh"] as const).map((lang) => [
          lang,
          selectAnswerRevise({
            feedback: pack.feedback,
            revise: getUiCopy(lang).revise,
            lang,
            pointId: f.pointId,
            cause: assessed.cause,
            degraded: false,
            allLitOnBoard: subs.length > 0 && subs.every((se) => boardPresent.has(se.id)),
            // the replayed FA answers carry no scan board
            boardCoherence: false,
            subElements: subs.map((se) => ({ id: se.id, label: lang === "zh" ? se.label_zh : se.label_en })),
            states: assessed.subElements,
            boardPresent,
          }),
        ])
      );
      answer.push(JSON.stringify({ run: o.run, fixture: o.id, assessed, copy }, null, 2));

      // and the whole route, with the model returning exactly this verdict
      routeVerdict = o.rawVerdict;
      const body = {
        criterionId: "A1",
        pointId: f.pointId,
        questionId: questionIdFor(f.pointId, f.question),
        answer: f.answer,
        draftText: FA_DRAFT,
        projectFrame: FA_FRAME,
        ...(f.priorAnswers
          ? { priorAnswers: f.priorAnswers.map((p) => ({ questionId: questionIdFor(f.pointId, p.question), text: p.text })) }
          : {}),
      };
      const res = await answerPOST(
        new Request("http://localhost/api/answer", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) })
      );
      route.push(JSON.stringify({ run: o.run, fixture: o.id, httpStatus: res.status, reply: await res.json() }, null, 2));
    }

    const sections: Array<[string, string[]]> = [
      ["scan (mergeVerdicts on the battle's raw verdicts → result + view model, en and zh)", scan],
      ["answer (applyAnswerGates + selectAnswerRevise on the FA battle's raw verdicts)", answer],
      ["answer.route (real /api/answer, model mocked to return the raw verdict)", route],
    ];
    const header =
      "EduBridge · round 4 · step-3 replay of the baseline battle's raw verdicts\n" +
      "Generated by test/replay.test.ts. LF only, UTF-8. Byte-compare with\n" +
      "`node scripts/recording-compare.mjs <base> test/recording/a1-replay.txt`.\n\n";
    const file =
      header +
      sections.map(([name, recs]) => {
        const b = recs.join("\n");
        return `== ${name} ==\nsha256: ${sha(b)}\n${b}\n`;
      }).join("\n");
    expect(file.includes("\r")).toBe(false);
    mkdirSync("test/recording", { recursive: true });
    writeFileSync(REPLAY_PATH, file, "utf8");
  });
});
