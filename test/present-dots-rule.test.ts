import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { getContentPack } from "@/content/registry";
import { mergeVerdicts } from "@/lib/merge";
import { runRules } from "@/lib/rules/engine";
import type { AiVerdict } from "@/lib/ai/schema";
import { A3_FIXTURES } from "./fixtures/a3-student-samples";

/**
 * A3 scan battle 1, F32 (the architect's ruling; the product owner's consent,
 * 2026-11-12): judgment_rules.satisfied_needs_present_dots. On a declared
 * checkpoint, a satisfied whose own dots the model reported as not all present
 * is lowered to uncertain, cause model_uncertain, span cleared. Pinned with the
 * model's real reply from that battle: on the code before the rule, F32.analysis
 * came back satisfied with "sub:analysis.conclusion": "unclear".
 */

const A3 = getContentPack("A3")!;
const record = JSON.parse(readFileSync("test/results/a3/a3-scan-2026-11-12T14-14-18-680Z.json", "utf8")) as {
  rawVerdicts: Array<Record<string, AiVerdict | null>>;
};
const F32 = A3_FIXTURES.find((f) => f.id === "A3-F32_how_only_no_conclusion")!;
const merge = (pack: typeof A3, text: string, ai: AiVerdict) =>
  mergeVerdicts({ pack, rules: runRules(pack.criterion, text), ai, studentText: text, knownStatuses: {}, lang: "en" });
const row = (r: ReturnType<typeof merge>, id: string) => r.assessments.find((a) => a.pointId === id)!;
const withoutRule = () => {
  const p = structuredClone(A3);
  delete p.criterion.judgment_rules.satisfied_needs_present_dots;
  return p;
};

describe("satisfied_needs_present_dots", () => {
  it("F32's real reply from battle 1: analysis satisfied with the conclusion dot unclear becomes uncertain, model_uncertain, no span", () => {
    for (const [i, ai] of record.rawVerdicts.map((r) => r[F32.id]!).entries()) {
      const v = ai.verdicts.find((x) => x.checkpoint_id === "analysis")!;
      expect(v.verdict, `run ${i + 1} as recorded`).toBe("satisfied");
      expect(v.sub_elements?.["sub:analysis.conclusion"], `run ${i + 1} as recorded`).toBe("unclear");
      const a = row(merge(A3, F32.text, ai), "analysis");
      expect(a.status, `run ${i + 1}`).toBe("uncertain");
      expect(a.cause, `run ${i + 1}`).toBe("model_uncertain");
      expect(a.source, `run ${i + 1}`).toBe("ai_downgraded");
      expect(a.evidenceQuote ?? null, `run ${i + 1}`).toBeNull();
      // the other three rows of the same reply, all dots present, keep their satisfied
      for (const p of ["products", "features", "inspiration"]) expect(row(merge(A3, F32.text, ai), p).status, `${p} run ${i + 1}`).toBe("satisfied");
    }
  });

  it("satisfied with every dot present stays satisfied", () => {
    const ai = structuredClone(record.rawVerdicts[0][F32.id]!);
    ai.verdicts.find((x) => x.checkpoint_id === "analysis")!.sub_elements = { "sub:analysis.how_or_why": "present", "sub:analysis.conclusion": "present" };
    expect(row(merge(A3, F32.text, ai), "analysis").status).toBe("satisfied");
  });

  it("a board that does not declare the rule keeps the satisfied: A3 without it, and A1 and A2 declare none", () => {
    expect(row(merge(withoutRule(), F32.text, record.rawVerdicts[0][F32.id]!), "analysis").status).toBe("satisfied");
    for (const id of ["A1", "A2"]) expect(getContentPack(id)!.criterion.judgment_rules.satisfied_needs_present_dots, id).toBeUndefined();
  });

  it("the replay over battle 1 lowers F32.analysis and no other satisfied cell", () => {
    const lowered: string[] = [];
    for (const [i, raws] of record.rawVerdicts.entries()) {
      for (const f of A3_FIXTURES) {
        const ai = raws[f.id];
        if (!ai) continue;
        const before = merge(withoutRule(), f.text, ai);
        const after = merge(A3, f.text, ai);
        for (const a of before.assessments) {
          if (a.status === "satisfied" && row(after, a.pointId).status !== "satisfied") lowered.push(`run ${i + 1} ${f.id}.${a.pointId}`);
        }
      }
    }
    expect(lowered).toEqual([1, 2, 3].map((n) => `run ${n} ${F32.id}.analysis`));
  });
});
