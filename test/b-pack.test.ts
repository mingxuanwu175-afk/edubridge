import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { getContentPack } from "@/content/registry";
import { buildSystemPrompt, buildUserPrompt } from "@/lib/ai/prompt";
import { buildAnswerSystemPrompt, buildAnswerUserPrompt } from "@/lib/ai/answer";
import { runRules } from "@/lib/rules/engine";
import { bannedLanguageHits } from "./helpers/pack-guards";

/**
 * B1-B4 own checks (B content build), the same set test/a4-pack.test.ts runs on
 * A4, looped over the four Criterion B boards: raw keys present and clean,
 * display and feedback en/zh paired, reason codes agreeing three ways, rule_11
 * listing exactly the dots, each example's spans verbatim, nothing of A1's in
 * either prompt, and no clause, dot label or dot note reaching a prompt.
 */

const A1 = getContentPack("A1")!;
const BOARDS = ["B1", "B2", "B3", "B4"] as const;
const raw = (kind: string, id: string) => JSON.parse(readFileSync(`content/${kind}/${id}.json`, "utf8"));

describe.each(BOARDS)("%s own checks (B content build)", (id) => {
  const pack = getContentPack(id)!;
  const c = pack.criterion;
  const rc = raw("criteria", id);
  const rf = raw("feedback", id);

  it("criterion_id, content_version, char limit and the .pptx switch are the board's", () => {
    expect(c.criterion_id).toBe(id);
    expect(c.content_version).toBe("1");
    expect(c.input_char_limit).toBe(20000);
    expect(c.input_pptx).toBe(true);
    expect(c.judgment_rules.satisfied_needs_present_dots).toEqual(c.checkpoints.map((x) => x.id));
    expect(c.judgment_rules.section_gate!.own_parts).toEqual([id.toLowerCase()]);
  });

  it("hint frames are present, clean and end with this board's own part", () => {
    const d = rc.display as Record<string, string>;
    for (const k of ["hint_template", "hint_template_any", "hint_template_mixed"]) {
      for (const l of ["en", "zh"]) {
        const v = d[`${k}_${l}`];
        expect(v).toContain("{parts}");
        expect(v.includes("research plan") || v.includes("研究计划"), v).toBe(false);
        expect(bannedLanguageHits(v), k).toEqual([]);
        for (const w of c.naming_policy.forbidden_display_strings) expect(v.toLowerCase().includes(w.toLowerCase()), w).toBe(false);
      }
    }
  });

  it("every display _en key has its _zh twin and back", () => {
    const keys = Object.keys(rc.display).filter((k) => /_(en|zh)$/.test(k));
    for (const k of keys) {
      const twin = k.endsWith("_en") ? k.replace(/_en$/, "_zh") : k.replace(/_zh$/, "_en");
      expect(keys, k).toContain(twin);
    }
  });

  it("feedback en/zh have identical key trees", () => {
    const tree = (o: unknown, p = ""): string[] =>
      o && typeof o === "object" ? Object.entries(o as object).flatMap(([k, v]) => tree(v, `${p}.${k}`)) : [p];
    for (const block of ["rationale", "revise", "submit_perception", "confirmation", "all_clear"]) {
      expect(tree(rf[block].en).sort(), block).toEqual(tree(rf[block].zh).sort());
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

  it("each example's quoted spans are verbatim in its student_text, and its codes are the checkpoint's", () => {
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
        if (v.verdict === "satisfied") expect(v.evidence_span).not.toBeNull();
        if (v.reason_code) {
          const cp = c.checkpoints.find((x) => x.id === v.checkpoint_id)!;
          expect(cp.layer1.anti_signals.map((a) => a.reason_code), v.reason_code).toContain(v.reason_code);
        }
      }
    }
  });

  const TEXT = "Size: at most 11 x 5 x 3 cm, so it fits in the accessory compartment of an oboe case. Checked with calipers.";
  const scan = buildSystemPrompt(c) + "\n" + buildUserPrompt(TEXT, runRules(c, TEXT).points.map((p) => ({ pointId: p.pointId, prior: p.prior })));
  const answer = buildAnswerSystemPrompt(c) + "\n" + buildAnswerUserPrompt(c.checkpoints[0], [{ id: "current", question: "Which one?", text: "the pouch" }], TEXT, null);

  it("both prompts carry nothing of A1's (same pins as test/a2-prompt-leak.test.ts)", () => {
    const A1_SUBS = A1.criterion.checkpoints.flatMap((x) => (x.sub_elements ?? []).map((s) => s.id));
    for (const p of [scan, answer]) {
      const stripped = p.split("(with the draft as context)").join("");
      expect(p.match(/["'`](persona|problem|context|justification|evidence)["'`]/g)).toBeNull();
      expect(p.match(/(^|\n)\s*(persona|problem|context|justification|evidence)\s*(:|—)/g)).toBeNull();
      expect(stripped.match(/\b(persona|context|justification|evidence)\b/g)).toBeNull();
      for (const s of A1_SUBS) expect(p.includes(s), s).toBe(false);
      expect(p.match(/\b(desk|lamp|bed|mom|bedroom|shadow|grandmother)\b/gi)).toBeNull();
    }
    expect(scan).toContain(c.checkpoints[c.checkpoints.length - 1].sub_elements![0].id);
    expect(answer).toContain(c.checkpoints[0].sub_elements![0].id);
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

  it("Design Brief stays banned on this board", () => {
    expect(c.naming_policy.forbidden_display_strings).toContain("Design Brief");
  });
});
