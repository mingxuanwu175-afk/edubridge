import { describe, expect, it } from "vitest";
import { mkdirSync, writeFileSync } from "node:fs";
import { getContentPack } from "@/content/registry";
import { getTeacherPack } from "@/content/tasks/loader";
import { runQuickScan } from "@/lib/pipeline";
import { clearVerdictCache } from "@/lib/ai/cache";
import { callAnswerJudgment } from "@/lib/ai/answer";
import { clearTeacherCache, runTeacherAnswerCheck, runTeacherCheck } from "@/lib/ai/teacher";
import { analysisModel } from "@/lib/ai/client";
import { FIXTURES } from "../../test/fixtures/student-samples";
import { FA_DRAFT, FA_FRAME } from "../../test/fixtures/answer-samples";
import { TEACHER_CASES } from "../../test/fixtures/teacher-samples";
import { ANSWER_BACKGROUND, TEACHER_ANSWER_CASES } from "../../test/fixtures/teacher-answer-samples";
import { loadEnvLocal } from "../../test/helpers/env";

/**
 * 2026-09 bench: one unscored call per schema per model before the full run
 * (declared in docs/model_bench_report.md, round 4). Structured output
 * compiles each new schema once and keeps it for a day; the live model's
 * schemas are warm from production and today's battles, a candidate's are
 * not. Teacher calls have 15 s and no retry, so a first-call compile could
 * turn into "unavailable" — a gate failure the model did not cause.
 *
 * Schemas warmed: the scan's; the answer path's, one per checkpoint; the
 * teacher draft check's; the teacher answer check's (one schema, called once
 * per item, which also warms each item's system prompt). Every call is
 * recorded by the meter under this test's name; nothing here is scored — but
 * a warm-up that did not come back judged fails this test, so the full run
 * never starts on a schema the warm-up was meant to warm.
 */

loadEnvLocal();
const enabled = process.env.RUN_BENCH === "1";
const MODELS = (process.env.BENCH_MODELS ?? "").split(",").map((s) => s.trim()).filter(Boolean);

describe.skipIf(!enabled)("2026-09 warm-up: one call per schema per model", () => {
  it("scan, answer ×5 checkpoints, teacher draft, teacher answer ×7 items", { timeout: 30 * 60 * 1000 }, async () => {
    expect(MODELS.length, "set BENCH_MODELS").toBeGreaterThan(0);
    const pack = getContentPack("A1")!;
    const tpack = getTeacherPack("xcl-g9-lighting", "A1")!;
    const out: string[] = ["# 2026-09 warm-up (unscored)", ""];
    const notJudged: string[] = [];
    const before = process.env.ANALYSIS_MODEL;
    try {
      for (const model of MODELS) {
        process.env.ANALYSIS_MODEL = model;
        expect(analysisModel()).toBe(model);
        clearVerdictCache();
        clearTeacherCache();
        const line: string[] = [];
        const scan = await runQuickScan({ pack, text: FIXTURES.find((f) => f.id.startsWith("F2"))!.text });
        line.push(`scan ${scan.degraded ? "DEGRADED" : "ok"}`);
        if (scan.degraded) notJudged.push(`${model} scan`);
        for (const cp of pack.criterion.checkpoints) {
          try {
            await callAnswerJudgment(pack.criterion, cp, [{ id: "current", question: "Tell me about this part of your draft.", text: "I don't know yet." }], FA_DRAFT, FA_FRAME);
            line.push(`answer:${cp.id} ok`);
          } catch (e) {
            line.push(`answer:${cp.id} FAILED ${(e as Error).message.slice(0, 60)}`);
            notJudged.push(`${model} answer:${cp.id}`);
          }
        }
        const draft = await runTeacherCheck({ criterion: pack.criterion, pack: tpack, text: TEACHER_CASES[0].text });
        line.push(`teacher-draft ${draft.state}`);
        if (draft.state !== "judged") notJudged.push(`${model} teacher-draft ${draft.state}`);
        const seen = new Set<string>();
        for (const c of TEACHER_ANSWER_CASES) {
          if (seen.has(c.slug)) continue;
          seen.add(c.slug);
          const a = await runTeacherAnswerCheck({ pack: tpack, itemId: `task:xcl-g9-lighting.${c.slug}`, answer: c.answer, scannedText: ANSWER_BACKGROUND });
          line.push(`teacher-answer:${c.slug} ${a.state}`);
          if (a.state !== "judged") notJudged.push(`${model} teacher-answer:${c.slug} ${a.state}`);
        }
        out.push(`## ${model}`, ...line.map((l) => `- ${l}`), "");
      }
    } finally {
      if (before === undefined) delete process.env.ANALYSIS_MODEL;
      else process.env.ANALYSIS_MODEL = before;
    }
    mkdirSync("test/results/bench-2609", { recursive: true });
    writeFileSync("test/results/bench-2609/warmup.txt", out.join("\n"), "utf8");
    console.log(out.join("\n"));
    expect(notJudged, "a warm-up call did not come back judged").toEqual([]);
  });
});
