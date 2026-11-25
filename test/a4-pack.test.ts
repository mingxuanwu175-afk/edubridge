import { describe, expect, it } from "vitest";
import raw from "@/content/criteria/A4.json";
import rawFb from "@/content/feedback/A4.json";
import { getContentPack } from "@/content/registry";
import { buildSystemPrompt, buildUserPrompt } from "@/lib/ai/prompt";
import { buildAnswerSystemPrompt, buildAnswerUserPrompt } from "@/lib/ai/answer";
import { runRules } from "@/lib/rules/engine";
import { bannedLanguageHits } from "./helpers/pack-guards";

const A4 = getContentPack("A4")!;
const A1 = getContentPack("A1")!;
const c = A4.criterion;

describe("A4 own checks (content order, A4)", () => {
  it("fields zod drops today (hint frames, input_pptx) are present raw and clean", () => {
    const d = raw.display as Record<string, unknown>;
    expect((raw as Record<string, unknown>).input_pptx).toBe(true);
    for (const k of ["hint_template", "hint_template_any", "hint_template_mixed"]) {
      for (const l of ["en", "zh"]) {
        const v = d[`${k}_${l}`] as string;
        expect(v).toContain("{parts}");
        expect(bannedLanguageHits(v), k).toEqual([]);
        for (const w of c.naming_policy.forbidden_display_strings) expect(v.toLowerCase().includes(w.toLowerCase()), w).toBe(false);
      }
    }
  });

  it("every display _en key has its _zh twin and back", () => {
    const keys = Object.keys(raw.display).filter((k) => /_(en|zh)$/.test(k));
    for (const k of keys) {
      const twin = k.endsWith("_en") ? k.replace(/_en$/, "_zh") : k.replace(/_zh$/, "_en");
      expect(keys, k).toContain(twin);
    }
  });

  it("feedback en/zh have identical key trees", () => {
    const tree = (o: unknown, p = ""): string[] =>
      o && typeof o === "object" ? Object.entries(o as object).flatMap(([k, v]) => tree(v, `${p}.${k}`)) : [p];
    for (const block of ["rationale", "revise", "submit_perception", "confirmation", "all_clear"] as const) {
      const fb = rawFb as unknown as Record<string, Record<string, unknown>>;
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
        const block = (A4.feedback.rationale[lang] as unknown as Record<string, { reason_codes?: Record<string, string> }>)[cp.id];
        expect(Object.keys(block.reason_codes ?? {}).sort(), `${lang} ${cp.id}`).toEqual([...codes].sort());
      }
      // every code is explained in rule_7
      for (const code of codes) expect(r7.includes(`   ${code}:`), code).toBe(true);
    }
  });

  it("rule_11 lists exactly the sub-element ids, per checkpoint", () => {
    const r11 = c.prompts.scan.rule_11;
    const ids = c.checkpoints.flatMap((cp) => (cp.sub_elements ?? []).map((s) => s.id));
    const listed = r11.match(/sub:[a-z_]+\.[a-z_]+/g)!;
    expect(listed).toEqual(ids);
  });

  it("each example's quoted spans are verbatim in its student_text", () => {
    const ex = c.prompts.scan.examples.split("### Example ").slice(1);
    expect(ex.length).toBe(3);
    for (const e of ex) {
      const text = e.split('student_text:\n"')[1].split('"\n\nlayer1_priors')[0];
      for (const m of e.matchAll(/"evidence_span":"([^"]+)"/g)) expect(text.includes(m[1]), m[1]).toBe(true);
      const out = JSON.parse(e.split("output:\n")[1].split("\n\nNote:")[0]);
      expect(out.verdicts.map((v: { checkpoint_id: string }) => v.checkpoint_id)).toEqual(["findings", "analysis", "brief"]);
      for (const v of out.verdicts) {
        expect(out[v.verdict]).toContain(v.checkpoint_id);
        if (v.reason_code) {
          const cp = c.checkpoints.find((x) => x.id === v.checkpoint_id)!;
          expect(cp.layer1.anti_signals.map((a) => a.reason_code), v.reason_code).toContain(v.reason_code);
        }
      }
    }
  });

  const TEXT = "From my survey of 14 club members, 10 said pieces fall over on the coach. So every piece has to lock in place.";
  const scan = buildSystemPrompt(c) + "\n" + buildUserPrompt(TEXT, runRules(c, TEXT).points.map((p) => ({ pointId: p.pointId, prior: p.prior })));
  const answer = buildAnswerSystemPrompt(c) + "\n" + buildAnswerUserPrompt(c.checkpoints[0], [{ id: "current", question: "Which research?", text: "a survey" }], TEXT, null);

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
    expect(scan).toContain("sub:findings.from_research");
    expect(answer).toContain("sub:findings.two_found");
  });

  it("no question clause and no dot label/note reaches either prompt", () => {
    const clauses = Object.values(A4.questions.sets).flat().flatMap((q) => [q.in_answer_en, q.in_answer_zh]);
    for (const cl of clauses) expect(scan.includes(cl) || answer.includes(cl), cl).toBe(false);
    for (const se of c.checkpoints.flatMap((x) => x.sub_elements ?? [])) {
      for (const prose of [se.label_en, se.note ?? "x-none-x"]) {
        expect(scan.includes(prose) || buildAnswerSystemPrompt(c).includes(prose), prose).toBe(false);
      }
    }
  });
});

/**
 * Fix round R55-R61, R58 (the product owner's consent, 2026-11-26): the findings
 * dot's id carries the count it stands for (the B boards' precedent), and only
 * the id: the labels stay what the product owner approved on 2026-11-21.
 */
describe("R58 · counting dots carry the count in the id, never in the label", () => {
  const subs = c.checkpoints.flatMap((x) => x.sub_elements ?? []);

  it("a dot whose note asks for at least two names it in its id", () => {
    const counting = subs.filter((se) => /at least two/i.test(se.note ?? ""));
    expect(counting.length).toBeGreaterThan(0);
    for (const se of counting) expect(se.id, se.id).toMatch(/\.two_/);
    expect(subs.map((s) => s.id)).not.toContain("sub:findings.what_found");
  });

  it("a .two_ dot's label says no number (a lit dot on one finding must not claim two)", () => {
    for (const se of subs.filter((s) => /\.two_/.test(s.id))) {
      expect(se.label_en.toLowerCase(), se.id).not.toMatch(/\btwo\b/);
      expect(se.label_zh, se.id).not.toMatch(/两|二/);
    }
  });

  it("answer rule 10's sentence about ids that name a count has a counting id to read", () => {
    const rules = Object.values(c.prompts.answer ?? {}).join(" ").replace(/\s+/g, " ");
    expect(rules).toContain("An id that names how many things are needed");
    expect(subs.some((s) => /\.two_/.test(s.id))).toBe(true);
  });

  it("the content version moved with the rename, so no cached scan replays the old id", () => {
    expect(c.content_version).toBe("2");
  });
});
