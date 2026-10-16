import { describe, expect, it } from "vitest";
import { getContentPack } from "@/content/registry";
import { buildSystemPrompt, buildUserPrompt } from "@/lib/ai/prompt";
import { buildAnswerSystemPrompt, buildAnswerUserPrompt } from "@/lib/ai/answer";
import { runRules } from "@/lib/rules/engine";

/**
 * A2 content order, section 3.5 (the X1 pin, test/x1-board.test.ts, for A2):
 * both A2 prompts are assembled from A2's own fragments, with nothing of A1's
 * left in them — no A1 checkpoint id quoted or used as a label, no A1
 * sub-element id, no A1 example word. The bare word "problem" is NOT banned:
 * A2's official strand says "to the problem", and it stands in the role line
 * and the definitions (landing/registry_patch.md section 6). The one generic
 * English use of "context" in the shared answer skeleton is named, not waved
 * through.
 */

const A1 = getContentPack("A1")!;
const A2 = getContentPack("A2")!;
const TEXT = "Before I design anything I will interview three classmates and read two articles, then decide which to do first.";
const A1_SUBS = A1.criterion.checkpoints.flatMap((c) => (c.sub_elements ?? []).map((s) => s.id));
const scan =
  buildSystemPrompt(A2.criterion) + "\n" +
  buildUserPrompt(TEXT, runRules(A2.criterion, TEXT).points.map((p) => ({ pointId: p.pointId, prior: p.prior })));
const answer =
  buildAnswerSystemPrompt(A2.criterion) + "\n" +
  buildAnswerUserPrompt(A2.criterion.checkpoints[1], [{ id: "current", question: "What will you do?", text: "a survey" }], TEXT, null);

describe("A2: both prompts carry nothing of A1's", () => {
  it.each([["scan", scan], ["answer", answer]])("%s: no A1 checkpoint id, sub id or example word", (_n, p) => {
    const GENERIC = ["(with the draft as context)"];
    const stripped = GENERIC.reduce((t, g) => t.split(g).join(""), p);
    expect(p.match(/["'`](persona|problem|context|justification|evidence)["'`]/g)).toBeNull();
    expect(p.match(/(^|\n)\s*(persona|problem|context|justification|evidence)\s*(:|—)/g)).toBeNull();
    expect(stripped.match(/\b(persona|context|justification|evidence)\b/g)).toBeNull();
    for (const s of A1_SUBS) expect(p.includes(s), s).toBe(false);
    expect(p.match(/\b(desk|lamp|bed|mom|bedroom|shadow|grandmother)\b/gi)).toBeNull();
  });

  it("and they are A2's: its own sub-element ids are there", () => {
    expect(scan).toContain("sub:questions.two_unknowns");
    expect(answer).toContain("sub:primary.method");
  });
});
