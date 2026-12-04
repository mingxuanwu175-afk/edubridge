import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

/**
 * THE A2 REPLAY (A2 content order, section 11.1), after test/replay.test.ts:
 * the REAL raw replies the model returned in the A2 battles of record (the
 * scan family's confirmation battle, counted as passed by the product owner's
 * ruling of 2026-10-17, addendum 6; the answer family's re-fire, counted as
 * passed by his ruling of 2026-10-18, addendum 8), the judge's and the hint's,
 * fed back through the host side: the scan merge and view model (en and zh,
 * with the sentence each row shows), the answer path's whole continuation
 * (applyAnswerGates, planAnswerTurn, the hint's host, finishAnswerTurn,
 * selectAnswerRevise in both languages), and the real /api/answer route with
 * the model mocked to return exactly those replies. Written to
 * test/recording/a2-replay.txt; its base is set in
 * test/recording/baseline-a2.json.
 *
 * The route must make the hint call exactly where the battle made it: the
 * replay counts the calls and fails on any difference, so a host change that
 * moves the hint decision cannot pass as a byte change in the file alone.
 */

let judgeReply: unknown = null;
let hintReply: unknown = null;
let hintCalls = 0;
vi.mock("@/lib/ai/client", async (importOriginal) => {
  const orig = await importOriginal<typeof import("@/lib/ai/client")>();
  const { isHintCall } = await import("./helpers/pack-guards");
  return {
    ...orig,
    getAnthropicClient: () => ({
      messages: {
        create: async (params: Record<string, unknown>) => {
          if (isHintCall(params)) hintCalls++;
          const v = isHintCall(params) ? hintReply : judgeReply;
          if (v === null) throw new Error("a2-replay: no reply for this call");
          return { content: [{ type: "text", text: JSON.stringify(v) }], stop_reason: "end_turn", usage: { output_tokens: 1 } };
        },
      },
    }),
  };
});

import { getContentPack, getUiCopy } from "@/content/registry";
import { runRules } from "@/lib/rules/engine";
import { mergeVerdicts } from "@/lib/merge";
import { runQuickScan } from "@/lib/pipeline";
import { buildScanViewModel } from "@/lib/viewmodel";
import { truncateInput } from "@/lib/limits";
import { checklistRowRationale } from "@/lib/rowtext";
import { applyAnswerGates } from "@/lib/answer-merge";
import { selectAnswerRevise } from "@/lib/answer-copy";
import { finishAnswerTurn, planAnswerTurn } from "@/lib/answer-continuation";
import { renderAnswerHint } from "@/lib/answer-hint-parts";
import { clearOfficialHintCache } from "@/lib/ai/answer-hint";
import { SERVER_DEADLINE_MS } from "@/lib/request-timing";
import { POST as answerPOST } from "@/app/api/answer/route";
import type { AiVerdict } from "@/lib/ai/schema";
import type { AnswerVerdict } from "@/lib/ai/answer-schema";
import { A2_FIXTURES } from "./fixtures/a2-student-samples";
import { A2_ANSWER_FIXTURES } from "./fixtures/a2-answer-samples";
import { a2AnswerRequest } from "./helpers/a2-answer-request";

const REPLAY_PATH = "test/recording/a2-replay.txt";
// The A2 battles of record (docs/a2_battles.md, battles 3 and 4): their records carry every raw reply.
const SCAN_BATTLE = "test/results/a2/a2-scan-2026-10-17T09-20-56-568Z.json";
const ANSWER_BATTLE = "test/results/a2/a2-answer-2026-10-17T17-30-21-269Z.json";
const scanBattle = JSON.parse(readFileSync(SCAN_BATTLE, "utf8")) as {
  rawVerdicts: Array<Record<string, AiVerdict | null>>;
  runs: Array<Array<{ fixtureId: string; statuses: Record<string, string> }>>;
};
const answerBattle = JSON.parse(readFileSync(ANSWER_BATTLE, "utf8")) as {
  records: Array<{ run: number; id: string; status: string; cause: string | null; rawVerdict: AnswerVerdict; hintCall: { made: boolean; ok?: boolean; missing?: string[] } }>;
};
const sha = (s: string) => createHash("sha256").update(s, "utf8").digest("hex");
const pack = getContentPack("A2")!;
const frames = { en: getUiCopy("en").revise, zh: getUiCopy("zh").revise };
const bank = Object.values(pack.questions.sets).flat();
const questionOf = (id: string) => bank.find((q) => q.id === id)!;

beforeAll(() => {
  process.env.ANALYSIS_MODEL = "claude-sonnet-5";
  delete process.env.ANALYSIS_EFFORT;
  delete process.env.MOCK_MODE;
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-10-18T00:00:00.000Z"));
  vi.spyOn(console, "info").mockImplementation(() => {});
});
afterAll(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("A2 replay of the accepted battles' raw replies", () => {
  it("replays every raw reply through the host side and writes the file", async () => {
    const scan: string[] = [];
    expect(scanBattle.rawVerdicts.length).toBe(3);
    for (const [i, run] of scanBattle.rawVerdicts.entries()) {
      for (const f of A2_FIXTURES) {
        // A2 fix round 1, JA: only the fixtures this record has (A2-F44 came after it);
        // a null value is the battle's no-call path and is replayed as such
        if (!Object.hasOwn(run, f.id)) continue;
        const raw = run[f.id];
        for (const lang of ["en", "zh"] as const) {
          // null = the battle made no call (the low-information path): replay that path
          const result = raw
            ? mergeVerdicts({ pack, rules: runRules(pack.criterion, f.text), ai: raw, studentText: f.text, knownStatuses: {}, lang })
            : await runQuickScan({ pack, text: f.text, lang });
          // A2 fix round 2, V1: the text the route's scan would read, for the label-only line
          const vm = buildScanViewModel(pack, getUiCopy(lang), result, lang, undefined, truncateInput(f.text).text);
          // the host side must give back what the battle recorded from the same raw reply
          const recorded = scanBattle.runs[i].find((x) => x.fixtureId === f.id)!.statuses;
          expect(Object.fromEntries(result.assessments.map((a) => [a.pointId, a.status])), `${f.id} run ${i + 1} ${lang}`).toEqual(recorded);
          scan.push(JSON.stringify({ run: i + 1, fixture: f.id, lang, result, vm, shown: vm.rows.map((r) => checklistRowRationale(r)) }, null, 2));
        }
      }
    }

    const answer: string[] = [];
    const route: string[] = [];
    // the accepted record holds the 96 fixtures of its day; fixtures written after it (A2-FA120, FA121) are not in it
    expect(answerBattle.records.length).toBe(96 * 3);
    for (const o of answerBattle.records) {
      const f = A2_ANSWER_FIXTURES.find((x) => x.id === o.id)!;
      const req = a2AnswerRequest(f);
      const cp = pack.criterion.checkpoints.find((c) => c.id === f.pointId)!;
      const exchanges = [
        ...(req.priorAnswers ?? []).map((a, i) => ({ id: `prior:${i}:${a.questionId}`, question: questionOf(a.questionId).en, text: a.text })),
        { id: "current", question: questionOf(f.questionId).en, text: f.answer },
      ];
      const assessed = applyAnswerGates({
        checkpointId: f.pointId,
        ai: o.rawVerdict,
        answers: exchanges.map((e) => ({ id: e.id, text: e.text })),
        draftText: req.draftText,
        frame: null,
        rules: pack.criterion.judgment_rules,
      });
      const turnInput = {
        criterion: pack.criterion,
        questions: pack.questions,
        pointId: f.pointId,
        questionId: f.questionId,
        status: assessed.status,
        cause: assessed.cause,
        degraded: false,
        mock: false,
        priorQuestionIds: (req.priorAnswers ?? []).map((a) => a.questionId),
        leftMs: SERVER_DEADLINE_MS,
        subElements: assessed.subElements,
        knownStatuses: req.knownStatuses,
        boardSubElements: req.boardSubElements,
        generationAttempts: req.generationAttempts,
        targetSubId: req.targetSubId,
        questionHistory: req.questionHistory,
        targetLabels: req.targetLabels,
      };
      expect({ status: assessed.status, cause: assessed.cause }, `${o.id} run ${o.run}`).toEqual({ status: o.status, cause: o.cause });
      const plan = planAnswerTurn(turnInput);
      const picked = o.hintCall.made && o.hintCall.ok ? o.hintCall.missing ?? [] : null;
      const hint = plan.hint.call && plan.hintQuestion && picked ? renderAnswerHint(picked, plan.hintQuestion, frames) : null;
      const finish = finishAnswerTurn(turnInput, plan, hint);
      const copy = Object.fromEntries(
        (["en", "zh"] as const).map((lang) => [
          lang,
          selectAnswerRevise({
            feedback: pack.feedback,
            revise: frames[lang],
            lang,
            pointId: f.pointId,
            cause: assessed.cause,
            degraded: false,
            allLitOnBoard: plan.allLitOnBoard,
            boardCoherence: (pack.criterion.judgment_rules.coherence_scope_scan ?? []).includes(f.pointId),
            subElements: (cp.sub_elements ?? []).map((se) => ({ id: se.id, label: lang === "zh" ? se.label_zh : se.label_en })),
            states: assessed.subElements,
            boardPresent: plan.boardPresent,
            ...(hint ? { hint: hint.text[lang] } : {}),
          }),
        ])
      );
      answer.push(
        JSON.stringify(
          { run: o.run, fixture: o.id, assessed, hintDecision: plan.hint, hint, nextPriority: plan.nextPriorityId, stopped: plan.stopped, finish, copy },
          null,
          2
        )
      );

      // and the whole route, with the model returning exactly those replies
      clearOfficialHintCache();
      judgeReply = o.rawVerdict;
      hintReply = picked ? { missing: picked } : null;
      hintCalls = 0;
      const res = await answerPOST(
        new Request("http://localhost/api/answer", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(req) })
      );
      route.push(JSON.stringify({ run: o.run, fixture: o.id, httpStatus: res.status, reply: await res.json() }, null, 2));
      expect(hintCalls, `${o.id} run ${o.run}: the route's hint call against the battle's`).toBe(o.hintCall.made ? 1 : 0);
    }

    const sections: Array<[string, string[]]> = [
      ["scan (mergeVerdicts on the A2 scan battle's raw verdicts → result + view model + shown sentence, en and zh)", scan],
      ["answer (the A2 answer battle's raw replies through the gates, the continuation, the hint's host and the copy selection)", answer],
      ["answer.route (real /api/answer, the model mocked to return the raw replies)", route],
    ];
    const header =
      "EduBridge · A2 replay of the accepted battles' raw replies\n" +
      "Generated by test/a2-replay.test.ts. LF only, UTF-8. Compare bytes, never git diff.\n\n";
    const file =
      header +
      sections
        .map(([name, recs]) => {
          const b = recs.join("\n");
          return `== ${name} ==\nsha256: ${sha(b)}\n${b}\n`;
        })
        .join("\n");
    expect(file.includes("\r")).toBe(false);
    mkdirSync("test/recording", { recursive: true });
    writeFileSync(REPLAY_PATH, file, "utf8");
  });
});
