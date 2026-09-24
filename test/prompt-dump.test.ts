import { describe, expect, it } from "vitest";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { getContentPack } from "@/content/registry";
import { buildSystemPrompt } from "@/lib/ai/prompt";
import { buildVerdictJsonSchema } from "@/lib/ai/schema";
import { buildAnswerSubBlock, buildAnswerSystemPrompt } from "@/lib/ai/answer";
import { buildAnswerJsonSchema } from "@/lib/ai/answer-schema";
import { createHash } from "node:crypto";
import { getTeacherPack } from "@/content/tasks/loader";
import { buildTeacherAnswerSystemPrompt, buildTeacherAnswerUserPrompt, teacherAnswerCacheKey } from "@/lib/ai/teacher";
import { buildTeacherAnswerJsonSchema } from "@/lib/ai/teacher-schema";

/**
 * What actually reaches the model — dumped from the REAL builders, never
 * reconstructed here.
 *
 * Two jobs, and the second is why this file is permanent:
 *
 * 1. A byte-level artifact to diff between commits. A revert that is "the same
 *    as far as I can tell" is not a revert; twice this sprint a hand-reasoned
 *    mixed state produced a run that looked like evidence about a change that
 *    had not been made.
 * 2. The standing pin on the closed road (CLAUDE.md): sub-element DEFINITIONS
 *    are not a judgment input. On the scan path that is measured — shipping the
 *    pack's label/note text collapsed evidence toward "missing" because the
 *    model read the definitions as criteria. On the answer path it is
 *    precautionary and untested. Either way the guard is the same: the ids may
 *    go, the prose may not.
 *
 * If a future ruling reopens that road, this test is what has to be edited
 * first — which is the point.
 */

const pack = getContentPack("A1")!;
const subElements = pack.criterion.checkpoints.flatMap((c) => c.sub_elements ?? []);

const scanPrompt = buildSystemPrompt(pack.criterion);
// The answer path splits: a criterion-wide system prompt (cacheable) plus a
// per-checkpoint block in the user prompt. Both halves, or the guard has a
// hole exactly where the ids live.
const answerPrompt =
  buildAnswerSystemPrompt(pack.criterion) +
  "\n" +
  pack.criterion.checkpoints.map((c) => buildAnswerSubBlock(c)).join("\n");

describe("what reaches the model", () => {
  it("writes both prompts and both schemas to disk", () => {
    const dir = join(process.cwd(), "test", "results");
    mkdirSync(dir, { recursive: true });
    writeFileSync(
      join(dir, "model-inputs.txt"),
      [
        "===== SCAN SYSTEM PROMPT =====",
        scanPrompt,
        "",
        "===== SCAN JSON SCHEMA =====",
        JSON.stringify(buildVerdictJsonSchema(pack.criterion), null, 2),
        "",
        "===== ANSWER SYSTEM PROMPT + PER-CHECKPOINT SUB BLOCKS =====",
        answerPrompt,
        "",
        // One schema per checkpoint, the shape production sends: each answer
        // call carries only the target checkpoint's own sub-element ids. The
        // dump used to show one map of all ten, a request never made.
        ...pack.criterion.checkpoints.flatMap((c) => [
          `===== ANSWER JSON SCHEMA — ${c.id} =====`,
          JSON.stringify(buildAnswerJsonSchema((c.sub_elements ?? []).map((s) => s.id)), null, 2),
          "",
        ]),
      ].join("\n"),
      "utf8"
    );
    expect(scanPrompt.length).toBeGreaterThan(0);
  });

  it("sends sub-element IDS to both paths", () => {
    // The ids are the reporting contract and must be there, or rule 11 / rule
    // 10 name fields the model cannot fill.
    for (const se of subElements) {
      expect(scanPrompt).toContain(se.id);
      expect(answerPrompt).toContain(se.id);
    }
  });

  it("sends the question bank's answer clauses to neither path", () => {
    // Closed road (2026-08-09 ruling). The clause reaches the model only
    // through the student's fuller answer — never as prompt text, where it
    // would read as a threshold. Same channel as the sub-element definitions
    // below, and that road has the measured collapse.
    const pack2 = getContentPack("A1")!;
    const clauses = Object.values(pack2.questions.sets)
      .flat()
      .flatMap((q) => [q.in_answer_en, q.in_answer_zh]);
    expect(clauses.length).toBe(68);
    const leaked = clauses.filter(
      (c) => scanPrompt.includes(c) || answerPrompt.includes(c)
    );
    expect(leaked, "an answer clause leaked into a prompt").toEqual([]);
  });

  it("sends sub-element DEFINITIONS to neither path", () => {
    // Closed road. label_en is the student-facing name of a half; note is its
    // rubric definition. Both read as thresholds when they land in a prompt.
    const leaked: string[] = [];
    for (const se of subElements) {
      for (const prose of [se.label_en, se.note].filter(Boolean) as string[]) {
        if (scanPrompt.includes(prose)) leaked.push(`scan: ${se.id} — ${prose}`);
        if (answerPrompt.includes(prose)) leaked.push(`answer: ${se.id} — ${prose}`);
      }
    }
    expect(leaked, "sub-element definitions leaked into a prompt").toEqual([]);
  });
});

/**
 * T1 acceptance 1: the teacher ANSWER judgment does not move when the hint is
 * added. The hint is a second call made after the verdict, and the order rests
 * "no battle for the hint" on this: the judge's system prompt, its user prompt,
 * its schema and its cache key are byte-identical before and after T1 steps
 * 1–4. Pinned at 1b4c48c (step 0 landed, steps 1–4 not yet written), from the
 * real builders. Item 6 of step 0 (the Chinese question text) cannot move any
 * of these: the judge reads the English stem only and the key does not carry
 * display text.
 */
describe("T1 pin: the teacher answer judgment, byte for byte", () => {
  const PINS: Record<string, { system: string; key: string }> = {
    "task:xcl-g9-lighting.name": { system: "c808409e7141cd5b05fcb9d7d0732d1641021e342e7481c16998079c095609dd", key: "66cdce4475ebc442190cf1a9fa273b5a778f7e3ae94d87cfb9b6dda553bd7df2" },
    "task:xcl-g9-lighting.age": { system: "377cb18fe9e25c13abce5efdb26acb364cb9275db42445cd6283c5eef6249e14", key: "a8378f40a2ea8a6b96fd7383affa624b664ae979128227dca969114c002a3616" },
    "task:xcl-g9-lighting.bio": { system: "e219ceb64450cf9eb4a7565a257f89b103e7e6e7f9df743685189f3436d38f64", key: "dd5b930c6992cb3268a5807642e5d2fcf6fdcc7bdd605e23c5d98509fb2ff6b7" },
    "task:xcl-g9-lighting.tasks": { system: "9aa5bab08a43f306776fd048fe39177a6355f9f82f589ebb76a0644bcfc40843", key: "ca33ce7d8c4ec33f7e8d4994677e23de021240bf4be3c214e91b6bea82c83d5c" },
    "task:xcl-g9-lighting.characteristics": { system: "0e81ded3c07b25da04c3a19dcee2b04d17292c104b8f35d4a9388a755dcb3e23", key: "804b5759ad26f896c623da2b093b1dba75208d0aed30dd9509234dadeba78736" },
    "task:xcl-g9-lighting.quote": { system: "f372592f9fe5b2928b236e2f8a6f9c5806b3c9d8477c6c3929d13c94f31de12c", key: "059ed104f6e759dcf55f2da00f14d5a92c4b6cd311f185861213c65c583757f6" },
    "task:xcl-g9-lighting.majority": { system: "fa8f4aa6f7f0c918f2bb2d15abcebc953a35bcb96381910579ac97a2743b0b5d", key: "5ea4b5000af1f886d7b22a9b3b2b7824d40c58fde9c56c4825a87f876c6cb833" },
  };
  const USER = "2deebb0fe34d03561fc9e4e1832e15a6ec2a692223d2fcccc71274897c4fdd12";
  const SCHEMA = "8636f58cb74b72721fb348fbe06a75df442e60680a5d358854ea111c3af4d126";

  const sha = (s: string) => createHash("sha256").update(s, "utf8").digest("hex");
  const teacher = getTeacherPack("xcl-g9-lighting", "A1")!;
  const pinEnv = () => {
    process.env.ANALYSIS_MODEL = "claude-sonnet-5";
    delete process.env.ANALYSIS_EFFORT;
  };

  it("every machine item's system prompt and cache key, the user prompt and the schema", () => {
    pinEnv();
    const ids = teacher.display.items.filter((i) => i.machine).map((i) => i.id);
    expect(ids).toEqual(Object.keys(PINS));
    for (const id of ids) {
      expect(sha(buildTeacherAnswerSystemPrompt(teacher, id)), `${id} system prompt`).toBe(PINS[id].system);
      expect(teacherAnswerCacheKey(teacher, id, "PIN ANSWER", "PIN DRAFT"), `${id} cache key`).toBe(PINS[id].key);
    }
    expect(sha(buildTeacherAnswerUserPrompt("PIN STEM", "PIN ANSWER", "PIN DRAFT"))).toBe(USER);
    expect(sha(JSON.stringify(buildTeacherAnswerJsonSchema()))).toBe(SCHEMA);
  });

  it("the pin bites: a one-word change to a criterion, or another model, moves it", () => {
    pinEnv();
    const id = "task:xcl-g9-lighting.tasks";
    const edited = { ...teacher, judge: { ...teacher.judge, criteria: { ...teacher.judge.criteria, tasks: teacher.judge.criteria.tasks + " " } } };
    expect(sha(buildTeacherAnswerSystemPrompt(edited, id))).not.toBe(PINS[id].system);
    expect(teacherAnswerCacheKey(edited, id, "PIN ANSWER", "PIN DRAFT")).not.toBe(PINS[id].key);
    process.env.ANALYSIS_MODEL = "another-model";
    expect(teacherAnswerCacheKey(teacher, id, "PIN ANSWER", "PIN DRAFT")).not.toBe(PINS[id].key);
    pinEnv();
  });
});
