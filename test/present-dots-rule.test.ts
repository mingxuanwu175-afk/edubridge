import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { getContentPack } from "@/content/registry";
import { mergeVerdicts } from "@/lib/merge";
import { applyAnswerGates } from "@/lib/answer-merge";
import type { AnswerVerdict } from "@/lib/ai/answer-schema";
import { runRules } from "@/lib/rules/engine";
import type { AiVerdict } from "@/lib/ai/schema";
import { A3_FIXTURES } from "./fixtures/a3-student-samples";
import { A3_ANSWER_FIXTURES } from "./fixtures/a3-answer-samples";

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

/**
 * The same rule on the answer path (A3 answer fire 2, FA44; the architect's
 * ruling, the product owner's consent 2026-11-13). FA44's two "is made this way
 * because" sentences came back satisfied on all three runs while the model's
 * own conclusion dot read absent, unclear, unclear.
 */
describe("satisfied_needs_present_dots on the answer path", () => {
  const answerRecord = JSON.parse(readFileSync("test/results/a3/a3-answer-2026-11-12T15-57-45-587Z.json", "utf8")) as {
    records: Array<{ id: string; run: number; status: string; rawVerdict: AnswerVerdict }>;
  };
  const fixtureOf = (id: string) => A3_ANSWER_FIXTURES.find((f) => f.id === id)!;
  const gate = (pack: typeof A3, id: string, ai: AnswerVerdict) => {
    const f = fixtureOf(id);
    const cp = pack.criterion.checkpoints.find((c) => c.id === f.pointId)!;
    return applyAnswerGates({
      checkpointId: f.pointId,
      ai,
      answers: [...(f.priorAnswers ?? []).map((p, i) => ({ id: `prior:${i}`, text: p.text })), { id: "current", text: f.answer }],
      draftText: f.draft,
      frame: null,
      rules: pack.criterion.judgment_rules,
      subElementIds: (cp.sub_elements ?? []).map((se) => se.id),
    });
  };
  const FA44 = "A3-FA44_k1-3_why_two";

  it("FA44's real replies: satisfied as recorded, missing with no cause once the rule reads the model's own dots", () => {
    const fa44 = answerRecord.records.filter((r) => r.id === FA44);
    expect(fa44).toHaveLength(3);
    for (const r of fa44) {
      expect(r.status, `run ${r.run} as recorded`).toBe("satisfied");
      expect(r.rawVerdict.sub_elements["sub:analysis.conclusion"], `run ${r.run}`).not.toBe("present");
      const a = gate(A3, FA44, r.rawVerdict);
      expect(a.status, `run ${r.run}`).toBe("missing");
      expect(a.cause, `run ${r.run}`).toBeNull();
      expect(a.span, `run ${r.run}`).toBeNull();
    }
  });

  it("a dot the model left out counts as not seen when the caller names the checkpoint's dots", () => {
    const ai = structuredClone(answerRecord.records.find((r) => r.id === FA44)!.rawVerdict);
    ai.sub_elements = { "sub:analysis.how_or_why": "present" };
    expect(gate(A3, FA44, ai).status).toBe("missing");
    ai.sub_elements = { "sub:analysis.how_or_why": "present", "sub:analysis.conclusion": "present" };
    expect(gate(A3, FA44, ai).status).toBe("satisfied");
  });

  it("replayed over all 282 observations of fire 2, it lowers FA44 ×3 and nothing else; a board without the rule keeps them", () => {
    const lowered = answerRecord.records
      .filter((r) => gate(withoutRule(), r.id, r.rawVerdict).status === "satisfied" && gate(A3, r.id, r.rawVerdict).status !== "satisfied")
      .map((r) => `${r.id} run ${r.run}`);
    expect(lowered).toEqual([1, 2, 3].map((n) => `${FA44} run ${n}`));
  });
});
