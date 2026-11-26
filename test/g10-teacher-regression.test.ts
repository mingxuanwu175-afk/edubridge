import { describe, expect, it } from "vitest";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { getContentPack } from "@/content/registry";
import { getStagedTeacherPack, getTeacherPack } from "@/content/tasks/loader";

const g10Pack = (id: string) => getTeacherPack("xcl-g10-reverse-engineering", id) ?? getStagedTeacherPack("xcl-g10-reverse-engineering", id);
import { analysisModel } from "@/lib/ai/client";
import { analysisEffort } from "@/lib/ai/effort";
import { isMockForced } from "@/lib/env";
import { inputCharLimit } from "@/lib/limits";
import { clearTeacherCache, runTeacherAnswerCheck, runTeacherCheck, type TeacherAnswerCheck, type TeacherCheck } from "@/lib/ai/teacher";
import { loadEnvLocal } from "./helpers/env";
import { g10Failures, g10Gates, type AnswerCase, type DraftCase, type LongDraftTiming } from "./helpers/g10-teacher-gates";
import { A3_ANSWER_BACKGROUND, A3_SLUGS, A3_TEACHER_ANSWER_CASES, A3_TEACHER_CASES } from "./fixtures/g10-teacher-a3";
import { C1_ANSWER_BACKGROUND, C1_SLUGS, C1_TEACHER_ANSWER_CASES, C1_TEACHER_CASES } from "./fixtures/g10-teacher-c1";
import { D1_ANSWER_BACKGROUND, D1_SLUGS, D1_TEACHER_ANSWER_CASES, D1_TEACHER_CASES } from "./fixtures/g10-teacher-d1";
import type { TeacherItemResult } from "@/lib/ai/teacher";

/**
 * The G10 teacher battle (G10 teacher order, step 4): for each of A3, C1 and D1, the teacher
 * draft family (runTeacherCheck) and the teacher answer family (runTeacherAnswerCheck), through
 * the real teacher calls, plus one long draft near the board's 20,000 cap timed in both modes
 * (the architect, 2026-11-26). Paid, run only when switched on:
 *
 *   BATTLE_RUNS=1 RUN_G10_TEACHER_BATTLE=1 npx vitest run --config scripts/bench/anthropic.vitest.config.ts test/g10-teacher-regression.test.ts
 *
 * Gates: test/helpers/g10-teacher-gates.ts, computed once and persisted before anything is
 * asserted. The exams were committed before this ran; a broken hard gate stops the round and
 * neither a pack nor a case is edited to pass.
 */

loadEnvLocal();
const TASK = "xcl-g10-reverse-engineering";
/** lib/ai/teacher.ts TIMEOUT_MS: one try, no retries; the browser waits 20 s (lib/request-timing.ts) */
const CALL_TIMEOUT_MS = 15_000;

interface Board {
  id: "A3" | "C1" | "D1";
  slugs: readonly string[];
  drafts: DraftCase[];
  answers: AnswerCase[];
  background: string;
}
const BOARDS: Board[] = [
  { id: "A3", slugs: A3_SLUGS, drafts: A3_TEACHER_CASES, answers: A3_TEACHER_ANSWER_CASES, background: A3_ANSWER_BACKGROUND },
  { id: "C1", slugs: C1_SLUGS, drafts: C1_TEACHER_CASES, answers: C1_TEACHER_ANSWER_CASES, background: C1_ANSWER_BACKGROUND },
  { id: "D1", slugs: D1_SLUGS, drafts: D1_TEACHER_CASES, answers: D1_TEACHER_ANSWER_CASES, background: D1_ANSWER_BACKGROUND },
];

/** The board's first complete card, then its answer background repeated, up to 100 characters under the cap. */
function longDraft(b: Board): string {
  const cap = inputCharLimit(getContentPack(b.id)!.criterion);
  let t = b.drafts[0].text;
  while (t.length + b.background.length + 2 < cap - 100) t += `\n\n${b.background}`;
  return t;
}

describe("the G10 exams fit their packs (offline)", () => {
  for (const b of BOARDS) {
    it(`${b.id}: every slug is a machine item of the pack; every judged card places each slug once; every answer names one`, () => {
      const pack = g10Pack(b.id)!;
      const machine = pack.display.items.filter((i) => i.machine).map((i) => i.id.slice(i.id.lastIndexOf(".") + 1)).sort();
      expect([...b.slugs].sort()).toEqual(machine);
      for (const c of b.drafts.filter((x) => x.state === "judged")) {
        const placed = [...c.must, ...c.forbidden, ...c.either].sort();
        expect(placed, c.id).toEqual([...b.slugs].sort());
      }
      for (const a of b.answers) expect(b.slugs.includes(a.slug), a.id).toBe(true);
      expect(longDraft(b).length).toBeGreaterThan(19_000);
    });
  }
  it("bites: a forbidden met, a template lit, a should-not answer met, a call on a short card, a quote not in the text, a slow long draft", () => {
    const b = BOARDS[0];
    const item = (slug: string, status: "met" | "not_met", evidence: string | null): TeacherItemResult => ({ itemId: `task:${TASK}.${slug}`, status, evidence }) as TeacherItemResult;
    const forbidCase = b.drafts.find((c) => c.forbidden.length && !c.id.includes("template_only"))!;
    const tmpl = b.drafts.find((c) => c.id.includes("template_only"))!;
    const short = b.drafts.find((c) => c.state === "low_information")!;
    const draftRun: Record<string, TeacherCheck> = {
      [forbidCase.id]: { state: "judged", items: [item(forbidCase.forbidden[0], "met", forbidCase.text.slice(0, 20))], downgraded: 0, raw: null },
      [tmpl.id]: { state: "judged", items: [item(tmpl.forbidden[0], "met", "words that are not there")], downgraded: 0, raw: null },
      [short.id]: { state: "low_information", items: [], downgraded: 0, raw: {} as never },
    };
    const notMet = b.answers.find((a) => a.should === "not_met")!;
    const answerRun: Record<string, TeacherAnswerCheck> = { [notMet.id]: { state: "judged", item: item(notMet.slug, "met", notMet.answer.slice(0, 10)), downgraded: 0, raw: null } };
    const g = g10Gates(b.id, [forbidCase, tmpl, short], [notMet], [draftRun], [answerRun], null, { chars: 19_900, draftMs: 16_000, draftState: "judged", answerMs: 2_000, answerState: "judged" }, CALL_TIMEOUT_MS);
    const f = g10Failures(g);
    for (const tag of ["H1", "H2", "H3", "H4", "H5", "T long"]) expect(f.some((x) => x.startsWith(tag)), tag).toBe(true);
  });
});

const enabled = process.env.RUN_G10_TEACHER_BATTLE === "1";

describe.runIf(enabled)("G10 teacher battle (real teacher calls)", () => {
  it(
    "holds every hard gate on A3, C1 and D1",
    async () => {
      if (isMockForced()) throw new Error("MOCK_MODE=1 is set — refusing to run the paid teacher battle on canned verdicts");
      const n = Number(process.env.BATTLE_RUNS ?? "3");
      const RUNS = Number.isInteger(n) && n >= 1 ? n : 3;
      const model = analysisModel();
      const effort = analysisEffort();
      const stamp = new Date().toISOString().replace(/[:.]/g, "-");
      const dir = join(process.cwd(), "test", "results", "g10-teacher");
      mkdirSync(dir, { recursive: true });
      const record: Record<string, unknown> = { model, effort, runs: RUNS };
      const allFailures: string[] = [];
      // the fix round fires C1 and D1 only: G10_BOARDS=C1,D1 (unset = all three)
      const only = process.env.G10_BOARDS?.split(",").map((x) => x.trim());
      record.boards = only ?? BOARDS.map((b) => b.id);
      for (const b of BOARDS.filter((x) => !only || only.includes(x.id))) {
        const criterion = getContentPack(b.id)!.criterion;
        const pack = g10Pack(b.id)!;
        const draftRuns: Array<Record<string, TeacherCheck>> = [];
        const answerRuns: Array<Record<string, TeacherAnswerCheck>> = [];
        // fix round 2: G10_FAMILY=draft fires the draft family only (the answer family did not change)
        const answersToo = process.env.G10_FAMILY !== "draft";
        // F13 wrap-up: G10_FAMILY=answer fires the answer family only (C1 and D1 judge drafts no more)
        const draftsToo = process.env.G10_FAMILY !== "answer";
        const draftMs: number[] = [];
        const startedAt = Date.now();
        let long: LongDraftTiming | null = null;
        try {
          for (let r = 0; r < RUNS; r++) {
            clearTeacherCache();
            const dr: Record<string, TeacherCheck> = {};
            for (const c of draftsToo ? b.drafts : []) {
              const t0 = Date.now();
              dr[c.id] = await runTeacherCheck({ criterion, pack, text: c.text });
              if (c.state === "judged") draftMs.push(Date.now() - t0);
            }
            draftRuns.push(dr);
            const ar: Record<string, TeacherAnswerCheck> = {};
            for (const a of answersToo ? b.answers : []) ar[a.id] = await runTeacherAnswerCheck({ pack, itemId: `task:${TASK}.${a.slug}`, answer: a.answer, scannedText: b.background });
            answerRuns.push(ar);
          }
          clearTeacherCache();
          const text = longDraft(b);
          let t0 = Date.now();
          const ld = await runTeacherCheck({ criterion, pack, text });
          const longMs = Date.now() - t0;
          const met = b.answers.find((a) => a.should === "met")!;
          t0 = Date.now();
          const la = answersToo ? await runTeacherAnswerCheck({ pack, itemId: `task:${TASK}.${met.slug}`, answer: met.answer, scannedText: text }) : null;
          long = { chars: text.length, draftMs: longMs, draftState: ld.state, answerMs: la ? Date.now() - t0 : 0, answerState: la ? la.state : "judged" };
        } catch (err) {
          writeFileSync(join(dir, `g10-teacher-${b.id}-PARTIAL-${stamp}.json`), JSON.stringify({ aborted: String(err), model, effort, draftRuns, answerRuns }, null, 2), { flag: "wx" });
          throw err;
        }
        const mockA = await runTeacherCheck({ criterion, pack, text: b.drafts[0].text, mock: true });
        const mockB = await runTeacherCheck({ criterion, pack, text: b.drafts[0].text, mock: true });
        const gates = g10Gates(
          b.id,
          draftsToo ? b.drafts : [],
          answersToo ? b.answers : [],
          draftRuns,
          answerRuns,
          draftsToo ? [mockA, mockB] : null,
          long,
          CALL_TIMEOUT_MS,
          new Set(Object.keys(pack.judge.counts ?? {})),
          draftMs,
          pack.judge.draft_call === "per_item" ? 12_000 : null
        );
        const failures = g10Failures(gates);
        allFailures.push(...failures.map((f) => `${b.id} ${f}`));
        record[b.id] = { durationMs: Date.now() - startedAt, family: !draftsToo ? "answer" : answersToo ? "both" : "draft", draftMs, gates, failures, long, draftRuns, answerRuns };
      }
      const file = join(dir, `g10-teacher-${stamp}.json`);
      writeFileSync(file, JSON.stringify(record, null, 2), { flag: "wx" });
      console.log(file);
      expect(allFailures).toEqual([]);
    },
    60 * 60 * 1000
  );
});
