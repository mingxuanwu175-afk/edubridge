import { describe, expect, it } from "vitest";
import { getContentPack } from "@/content/registry";
import { buildSystemPrompt, buildUserPrompt } from "@/lib/ai/prompt";
import { buildAnswerSystemPrompt, buildAnswerUserPrompt } from "@/lib/ai/answer";
import { runRules } from "@/lib/rules/engine";

/**
 * The C/D build's own checks (C1, C4, D1-D4), one loop over the six boards,
 * shaped after test/a4-pack.test.ts. What it holds: display _en/_zh twins,
 * identical feedback key trees, reason codes agreeing three ways
 * (layer1.anti_signals = scan.rule_7 line = feedback reason_codes), rule_11
 * listing exactly the pack's dots, each scan example's spans verbatim in its
 * student_text and its codes the checkpoint's own, nothing of A1 in either
 * prompt, and no clause, dot label or dot note reaching either prompt
 * (CLAUDE.md: dot definitions are not a judgment input).
 *
 * Not copied from A4: the bare-word check for A1's checkpoint names, because
 * D2's checkpoint ids include "evidence" (fixed by the D2 design result); the
 * A1 dot ids and A1's example words are still checked.
 */

const BOARDS = ["C1", "C4", "D1", "D2", "D3", "D4"] as const;
const A1 = getContentPack("A1")!;
const A1_SUBS = A1.criterion.checkpoints.flatMap((x) => (x.sub_elements ?? []).map((s) => s.id));

const tree = (o: unknown, p = ""): string[] =>
  o && typeof o === "object" ? Object.entries(o as object).flatMap(([k, v]) => tree(v, `${p}.${k}`)) : [p];

for (const id of BOARDS) {
  const pack = getContentPack(id)!;
  const c = pack.criterion;

  describe(`${id} own checks (C/D build)`, () => {
    it("is registered with its own id", () => {
      expect(c.criterion_id).toBe(id);
      expect(c.input_pptx).toBe(true);
      expect(c.input_char_limit).toBe(20000);
      expect(c.judgment_rules.satisfied_needs_present_dots).toEqual(c.checkpoints.map((x) => x.id));
    });

    it("every display _en key has its _zh twin and back", () => {
      const keys = Object.keys(c.display).filter((k) => /_(en|zh)$/.test(k));
      for (const k of keys) {
        const twin = k.endsWith("_en") ? k.replace(/_en$/, "_zh") : k.replace(/_zh$/, "_en");
        expect(keys, k).toContain(twin);
      }
    });

    it("the still-missing frames name this board's own part, never the research plan", () => {
      for (const k of ["hint_template", "hint_template_any", "hint_template_mixed"] as const) {
        expect(c.display[`${k}_en`]).not.toMatch(/research plan/i);
        expect(c.display[`${k}_zh`]).not.toContain("研究计划");
      }
    });

    it("feedback en/zh have identical key trees", () => {
      const fb = pack.feedback as unknown as Record<string, Record<string, unknown>>;
      for (const block of ["rationale", "revise", "submit_perception", "confirmation", "all_clear"]) {
        expect(tree(fb[block].en).sort(), block).toEqual(tree(fb[block].zh).sort());
      }
    });

    it("reason codes agree both ways: anti_signals, scan rule_7, feedback copy", () => {
      const r7 = c.prompts.scan.rule_7;
      for (const cp of c.checkpoints) {
        const codes = cp.layer1.anti_signals.map((a) => a.reason_code!);
        const line = r7.split("\n").find((l) => l.trim().startsWith(`${cp.id}:`))!;
        const listed = line.split(":")[1].split("|").map((s) => s.trim());
        expect(listed.sort(), cp.id).toEqual([...codes, "artifact_reference"].sort());
        for (const lang of ["en", "zh"] as const) {
          const block = (pack.feedback.rationale[lang] as unknown as Record<string, { reason_codes?: Record<string, string> }>)[cp.id];
          expect(Object.keys(block.reason_codes ?? {}).sort(), `${lang} ${cp.id}`).toEqual([...codes].sort());
        }
        for (const code of codes) expect(r7.includes(`   ${code}:`), code).toBe(true);
      }
    });

    it("rule_11 lists exactly the sub-element ids, per checkpoint", () => {
      const ids = c.checkpoints.flatMap((cp) => (cp.sub_elements ?? []).map((s) => s.id));
      expect(c.prompts.scan.rule_11.match(/sub:[a-z_]+\.[a-z_]+/g)).toEqual(ids);
    });

    it("each example's quoted spans are verbatim in its student_text, and its codes are the checkpoint's own", () => {
      const ex = c.prompts.scan.examples.split("### Example ").slice(1);
      expect(ex.length).toBe(3);
      for (const e of ex) {
        const text = e.split('student_text:\n"')[1].split('"\n\nlayer1_priors')[0];
        for (const m of e.matchAll(/"evidence_span":"([^"]+)"/g)) expect(text.includes(m[1]), m[1]).toBe(true);
        const out = JSON.parse(e.split("output:\n")[1].split("\n\nNote:")[0]);
        expect(out.criterion_id).toBe(id);
        expect(out.verdicts.map((v: { checkpoint_id: string }) => v.checkpoint_id)).toEqual(c.checkpoints.map((x) => x.id));
        for (const v of out.verdicts) {
          expect(out[v.verdict]).toContain(v.checkpoint_id);
          if (v.reason_code) {
            const cp = c.checkpoints.find((x) => x.id === v.checkpoint_id)!;
            expect(cp.layer1.anti_signals.map((a) => a.reason_code), v.reason_code).toContain(v.reason_code);
          }
        }
      }
    });

    const TEXT = "Test 1 checks specification 1, the board must weigh less than 150 g. I will weigh it and note the grams.";
    const scan = buildSystemPrompt(c) + "\n" + buildUserPrompt(TEXT, runRules(c, TEXT).points.map((p) => ({ pointId: p.pointId, prior: p.prior })));
    const answer = buildAnswerSystemPrompt(c) + "\n" + buildAnswerUserPrompt(c.checkpoints[0], [{ id: "current", question: "Which one?", text: "the first" }], TEXT, null);

    it("both prompts carry nothing of A1's: no A1 dot id, no A1 example word", () => {
      for (const p of [scan, answer]) {
        for (const s of A1_SUBS) expect(p.includes(s), s).toBe(false);
        expect(p.match(/\b(desk|lamp|bed|mom|bedroom|shadow|grandmother)\b/gi)).toBeNull();
      }
      expect(scan).toContain(c.checkpoints[0].sub_elements![0].id);
    });

    it("no question clause and no dot label/note reaches either prompt", () => {
      const clauses = Object.values(pack.questions.sets).flat().flatMap((q) => [q.in_answer_en, q.in_answer_zh]);
      for (const cl of clauses) expect(scan.includes(cl) || answer.includes(cl), cl).toBe(false);
      for (const se of c.checkpoints.flatMap((x) => x.sub_elements ?? [])) {
        for (const prose of [se.label_en, se.note ?? "x-none-x"]) {
          expect(scan.includes(prose) || buildAnswerSystemPrompt(c).includes(prose), prose).toBe(false);
        }
      }
    });
  });
}

describe("C2, C3, C5 are not judged: the C boards say so, and say only that", () => {
  it("C1 and C4 carry the same parts note, naming the three strands this tool doesn't check", () => {
    const n1 = getContentPack("C1")!.criterion.display;
    const n4 = getContentPack("C4")!.criterion.display;
    expect(n1.parts_note_zh).toBe(n4.parts_note_zh);
    expect(n1.parts_note_en).toBe(n4.parts_note_en);
    for (const s of ["C2", "C3", "C5"]) {
      expect(n1.parts_note_zh).toContain(s);
      expect(n1.parts_note_en).toContain(s);
    }
  });
  it("no C2, C3 or C5 board is registered", () => {
    for (const s of ["C2", "C3", "C5"]) expect(getContentPack(s)).toBeNull();
  });
});
