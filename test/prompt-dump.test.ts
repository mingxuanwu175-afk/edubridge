import { describe, expect, it } from "vitest";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { getContentPack } from "@/content/registry";
import { buildSystemPrompt } from "@/lib/ai/prompt";
import { buildVerdictJsonSchema } from "@/lib/ai/schema";
import { buildAnswerSubBlock, buildAnswerSystemPrompt } from "@/lib/ai/answer";
import { buildAnswerJsonSchema } from "@/lib/ai/answer-schema";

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
