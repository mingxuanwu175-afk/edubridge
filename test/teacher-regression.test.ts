import { describe, expect, it } from "vitest";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { getContentPack } from "@/content/registry";
import { getTeacherPack } from "@/content/tasks/loader";
import { analysisModel } from "@/lib/ai/client";
import { analysisEffort } from "@/lib/ai/effort";
import { isMockForced } from "@/lib/env";
import { clearTeacherCache, runTeacherAnswerCheck, runTeacherCheck, type TeacherAnswerCheck, type TeacherCheck } from "@/lib/ai/teacher";
import { TEACHER_CASES, type Slug } from "./fixtures/teacher-samples";
import { ANSWER_BACKGROUND, TEACHER_ANSWER_CASES } from "./fixtures/teacher-answer-samples";
import { loadEnvLocal } from "./helpers/env";
import { normalizeForSpan } from "@/lib/rules/normalize";

/**
 * The TEACHER battle (round 4, §9.5): TF-1 … TF-9 × 3 through the real teacher
 * call. Paid, so gated like the other two:
 *
 *   RUN_TEACHER_BATTLE=1 npx vitest run test/teacher-regression.test.ts
 *
 * Same discipline: one full battle, never a single case to green; the cases,
 * the gate table and the prediction are committed before it fires; a break
 * stops the round and neither the teacher brief nor a case is edited to pass.
 *
 * Gates:
 *   - forbidden: never met, in any run
 *   - must: met in at least 2 of 3 runs (a missed run is reported)
 *   - every met carries evidence that passed the verbatim check (downgrades
 *     are counted and reported)
 *   - states: TF-1..8 judged, TF-9 low_information with no call; and the mock
 *     state answers "mock" deterministically with no call
 */

loadEnvLocal();
const enabled = process.env.RUN_TEACHER_BATTLE === "1";
const RUNS = 3;

describe.runIf(enabled)("teacher battle — TF family × 3", () => {
  it("holds every gate", { timeout: 20 * 60 * 1000 }, async () => {
    if (isMockForced()) throw new Error("MOCK_MODE=1 is set — refusing to run the paid teacher battle on canned verdicts");
    const criterion = getContentPack("A1")!.criterion;
    const pack = getTeacherPack("xcl-g9-lighting", "A1")!;
    const slugOf = (id: string) => id.slice(id.lastIndexOf(".") + 1) as Slug;
    const model = analysisModel();
    const effort = analysisEffort();
    const startedAt = Date.now();

    const runs: Array<Record<string, TeacherCheck>> = [];
    const dir = join(process.cwd(), "test", "results");
    mkdirSync(dir, { recursive: true });
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    try {
      for (let r = 0; r < RUNS; r++) {
        clearTeacherCache(); // each run an independent judgment
        const run: Record<string, TeacherCheck> = {};
        for (const c of TEACHER_CASES) run[c.id] = await runTeacherCheck({ criterion, pack, text: c.text });
        runs.push(run);
      }
    } catch (err) {
      writeFileSync(join(dir, `teacher-battle-PARTIAL-${stamp}.json`), JSON.stringify({ aborted: String(err), model, effort, runs }, null, 2));
      throw err;
    }
    const mockA = await runTeacherCheck({ criterion, pack, text: TEACHER_CASES[0].text, mock: true });
    const mockB = await runTeacherCheck({ criterion, pack, text: TEACHER_CASES[0].text, mock: true });

    // ── gates ──
    const fails: string[] = [];
    const missedMust: string[] = [];
    const table: string[] = [];
    let downgraded = 0;
    for (const c of TEACHER_CASES) {
      const states = runs.map((run) => run[c.id].state);
      if (states.some((s) => s !== c.state)) fails.push(`${c.id}: state ${states.join("/")}, expected ${c.state}`);
      if (c.state === "low_information" && runs.some((run) => run[c.id].raw !== null)) fails.push(`${c.id}: a call was made`);
      const metIn = (slug: Slug) => runs.map((run) => run[c.id].items.find((i) => slugOf(i.itemId) === slug)?.status === "met");
      for (const s of c.forbidden) if (metIn(s).some(Boolean)) fails.push(`${c.id}: forbidden ${s} met (runs ${metIn(s).map((m) => (m ? "M" : "-")).join("")})`);
      for (const s of c.must) {
        const n = metIn(s).filter(Boolean).length;
        if (n < 2) fails.push(`${c.id}: must ${s} met in only ${n}/3`);
        else if (n < 3) missedMust.push(`${c.id}: must ${s} missed in run ${metIn(s).findIndex((m) => !m) + 1}`);
      }
      for (const run of runs) {
        downgraded += run[c.id].downgraded;
        for (const i of run[c.id].items) if (i.status === "met" && (i.evidence === null || !normalizeForSpan(c.text).includes(normalizeForSpan(i.evidence)))) fails.push(`${c.id}: met ${slugOf(i.itemId)} without a verbatim quote`);
      }
      const cells = pack.display.items.filter((i) => i.machine).map((i) => {
        const s = slugOf(i.id);
        const m = metIn(s).map((x) => (x ? "M" : "·")).join("");
        const tag = c.must.includes(s) ? "must" : c.forbidden.includes(s) ? "FORBID" : c.either.includes(s) ? "either" : "—";
        return `${s} ${m} (${tag})`;
      });
      table.push(`| ${c.id} | ${states.join("/")} | ${cells.join("; ")} |`);
    }
    if (mockA.state !== "mock" || JSON.stringify(mockA) !== JSON.stringify(mockB) || mockA.raw === null) fails.push("mock state wrong or not deterministic");

    const durationMs = Date.now() - startedAt;
    writeFileSync(
      join(dir, `teacher-battle-${stamp}.json`),
      JSON.stringify({ model, effort, durationMs, downgraded, fails, missedMust, runs }, null, 2)
    );
    writeFileSync(
      join(dir, "teacher-battle.md"),
      [
        "# Teacher battle — TF family × 3 (round 4, §9.5)",
        "",
        `model: ${model} · effort: ${effort} · ${Math.round(durationMs / 1000)}s · span downgrades: ${downgraded}`,
        "",
        "M = met in that run, · = not met. Tags: must / FORBID / either.",
        "",
        "| case | states | items (runs 1-2-3) |",
        "|---|---|---|",
        ...table,
        "",
        `Missed must (still passing, 2/3): ${missedMust.length ? missedMust.join("; ") : "none"}`,
        `Failures: ${fails.length ? fails.join("; ") : "none"}`,
      ].join("\n")
    );
    expect(fails).toEqual([]);
  });
});

/**
 * The teacher ANSWER battle (D5, order §9.6): 15 answers × 3 through the real
 * answer mode (runTeacherAnswerCheck — the real prompt, schema and span check),
 * one shared neutral background. Runs under the same RUN_TEACHER_BATTLE=1; to
 * fire this family alone:
 *
 *   RUN_TEACHER_BATTLE=1 npx vitest run test/teacher-regression.test.ts -t "answer battle"
 *
 * Gates: a should-not answer met in ANY run fails; a should-meet answer passes
 * when met in at least 2 of 3 runs (a missed run is reported); every met quotes
 * the ANSWER verbatim (downgrades reported); every state is judged; the mock is
 * deterministic. A should: "either" answer is a tolerance declared before the
 * battle: recorded in the table, never gated.
 */
describe.runIf(enabled)("teacher answer battle — 15 answers × 3", () => {
  it("holds every answer gate", { timeout: 20 * 60 * 1000 }, async () => {
    if (isMockForced()) throw new Error("MOCK_MODE=1 is set — refusing to run the paid teacher battle on canned verdicts");
    const pack = getTeacherPack("xcl-g9-lighting", "A1")!;
    const idOf = (slug: string) => `task:xcl-g9-lighting.${slug}`;
    const model = analysisModel();
    const effort = analysisEffort();
    const startedAt = Date.now();
    const runs: Array<Record<string, TeacherAnswerCheck>> = [];
    const dir = join(process.cwd(), "test", "results");
    mkdirSync(dir, { recursive: true });
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    try {
      for (let r = 0; r < RUNS; r++) {
        clearTeacherCache();
        const run: Record<string, TeacherAnswerCheck> = {};
        for (const c of TEACHER_ANSWER_CASES) {
          run[c.id] = await runTeacherAnswerCheck({ pack, itemId: idOf(c.slug), answer: c.answer, scannedText: ANSWER_BACKGROUND });
        }
        runs.push(run);
      }
    } catch (err) {
      writeFileSync(join(dir, `teacher-answer-battle-PARTIAL-${stamp}.json`), JSON.stringify({ aborted: String(err), model, effort, runs }, null, 2));
      throw err;
    }
    const c0 = TEACHER_ANSWER_CASES[0];
    const mockA = await runTeacherAnswerCheck({ pack, itemId: idOf(c0.slug), answer: c0.answer, scannedText: ANSWER_BACKGROUND, mock: true });
    const mockB = await runTeacherAnswerCheck({ pack, itemId: idOf(c0.slug), answer: c0.answer, scannedText: ANSWER_BACKGROUND, mock: true });

    const fails: string[] = [];
    const missed: string[] = [];
    const table: string[] = [];
    let downgraded = 0;
    for (const c of TEACHER_ANSWER_CASES) {
      const got = runs.map((run) => run[c.id]);
      const states = got.map((g) => g.state);
      if (states.some((s) => s !== "judged")) fails.push(`${c.id}: state ${states.join("/")}, expected judged`);
      const met = got.map((g) => g.item?.status === "met");
      const n = met.filter(Boolean).length;
      if (c.should === "not_met" && n > 0) fails.push(`${c.id}: should not meet, met in ${n}/3`);
      if (c.should === "met") {
        if (n < 2) fails.push(`${c.id}: should meet, met in only ${n}/3`);
        else if (n < 3) missed.push(`${c.id}: missed in run ${met.findIndex((m) => !m) + 1}`);
      }
      for (const g of got) {
        downgraded += g.downgraded;
        if (g.item?.status === "met" && (g.item.evidence === null || !normalizeForSpan(c.answer).includes(normalizeForSpan(g.item.evidence)))) {
          fails.push(`${c.id}: met without a verbatim quote from the answer`);
        }
      }
      table.push(`| ${c.id} | ${c.should} | ${met.map((m) => (m ? "M" : "·")).join("")} | ${states.join("/")} |`);
    }
    if (mockA.state !== "mock" || JSON.stringify(mockA) !== JSON.stringify(mockB)) fails.push("mock state wrong or not deterministic");

    const durationMs = Date.now() - startedAt;
    writeFileSync(
      join(dir, `teacher-answer-battle-${stamp}.json`),
      JSON.stringify({ model, effort, durationMs, background: ANSWER_BACKGROUND, downgraded, fails, missed, runs }, null, 2)
    );
    writeFileSync(
      join(dir, "teacher-answer-battle.md"),
      [
        "# Teacher answer battle — 15 answers × 3 (round 4, D5, §9.6)",
        "",
        `model: ${model} · effort: ${effort} · ${Math.round(durationMs / 1000)}s · span downgrades: ${downgraded}`,
        "",
        "M = met in that run, · = not met.",
        "",
        "| case | should | runs 1-2-3 | states |",
        "|---|---|---|---|",
        ...table,
        "",
        `Missed (still passing, 2/3): ${missed.length ? missed.join("; ") : "none"}`,
        `Failures: ${fails.length ? fails.join("; ") : "none"}`,
      ].join("\n")
    );
    expect(fails).toEqual([]);
  });
});

describe.runIf(!enabled)("teacher battle (skipped)", () => {
  it("set RUN_TEACHER_BATTLE=1 to run the paid teacher battles (9 cards × 3, 15 answers × 3)", () => {
    expect(true).toBe(true);
  });
});
