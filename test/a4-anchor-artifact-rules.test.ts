import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { getContentPack } from "@/content/registry";
import { mergeVerdicts } from "@/lib/merge";
import { applyAnswerGates } from "@/lib/answer-merge";
import { runRules } from "@/lib/rules/engine";
import type { AiVerdict } from "@/lib/ai/schema";
import type { AnswerVerdict } from "@/lib/ai/answer-schema";
import { A4_FIXTURES } from "./fixtures/a4-student-samples";
import { A4_ANSWER_FIXTURES } from "./fixtures/a4-answer-samples";
import { A3_ANSWER_FIXTURES } from "./fixtures/a3-answer-samples";
import { a4AnswerRequest } from "./helpers/a4-answer-request";

/**
 * A4's two host rules (the product owner's consent in the builder's chat,
 * 2026-11-21), pinned with the real records of the A4 and A3 battles:
 *   anchor_veto            analysis cannot be complete while findings holds nothing
 *   answer_artifact_words  the screenshot reason needs a picture or attachment word
 * A1, A2 and A3 declare neither.
 */

const A4 = getContentPack("A4")!;
const without = (...keys: Array<"anchor_veto" | "answer_artifact_words">) => {
  const p = structuredClone(A4);
  for (const k of keys) delete p.criterion.judgment_rules[k];
  return p;
};
const scanRecords = readdirSync("test/results/a4")
  .filter((n) => /^a4-scan-2026.*\.json$/.test(n))
  .map((n) => JSON.parse(readFileSync(`test/results/a4/${n}`, "utf8")) as { rawVerdicts: Array<Record<string, AiVerdict | null>> });
const scan = (pack: typeof A4, text: string, ai: AiVerdict) =>
  mergeVerdicts({ pack, rules: runRules(pack.criterion, text), ai, studentText: text, knownStatuses: {}, lang: "en" });
const statusOf = (r: ReturnType<typeof scan>, id: string) => r.assessments.find((a) => a.pointId === id)!.status;

type Fx = { id: string; pointId: string; answer: string; draft: string; priorAnswers?: Array<{ text: string }> };
const answer = (pack: typeof A4, f: Fx, ai: AnswerVerdict, extra: { knownStatuses?: Record<string, string>; boardSubElements?: Record<string, Record<string, "present" | "absent" | "unclear">> } = {}) =>
  applyAnswerGates({
    checkpointId: f.pointId,
    ai,
    answers: [...(f.priorAnswers ?? []).map((p, i) => ({ id: `prior:${i}`, text: p.text })), { id: "current", text: f.answer }],
    draftText: f.draft,
    frame: null,
    rules: pack.criterion.judgment_rules,
    subElementIds: (pack.criterion.checkpoints.find((c) => c.id === f.pointId)?.sub_elements ?? []).map((s) => s.id),
    ...extra,
  });

describe("anchor_veto on the scan path", () => {
  it("replayed over all nine A4 scan runs it changes nothing (analysis was never satisfied with findings missing)", () => {
    const changed: string[] = [];
    for (const rec of scanRecords) {
      rec.rawVerdicts.forEach((raws, i) => {
        for (const f of A4_FIXTURES) {
          const ai = raws[f.id];
          if (!ai) continue;
          if (statusOf(scan(without("anchor_veto"), f.text, ai), "analysis") !== statusOf(scan(A4, f.text, ai), "analysis")) changed.push(`run ${i + 1} ${f.id}`);
        }
      });
    }
    expect(scanRecords.length).toBeGreaterThanOrEqual(3);
    expect(changed).toEqual([]);
  });

  it("bites: a real reply with analysis satisfied, its findings verdict turned to missing, lowers analysis to uncertain", () => {
    const f = A4_FIXTURES.find((x) => x.id === "A4-F22_analysis_restates_finding")!;
    const ai = structuredClone(scanRecords.flatMap((r) => r.rawVerdicts.map((v) => v[f.id]!)).find((v) => v.verdicts.find((x) => x.checkpoint_id === "analysis")!.verdict === "satisfied")!);
    expect(statusOf(scan(A4, f.text, ai), "analysis")).toBe("satisfied");
    ai.verdicts.find((x) => x.checkpoint_id === "findings")!.verdict = "missing";
    const a = scan(A4, f.text, ai).assessments.find((x) => x.pointId === "analysis")!;
    expect(a.status).toBe("uncertain");
    expect(a.cause).toBe("model_uncertain");
    expect(statusOf(scan(without("anchor_veto"), f.text, ai), "analysis")).toBe("satisfied");
  });
});

describe("anchor_veto on the answer path", () => {
  const FA26 = A4_ANSWER_FIXTURES.find((f) => f.id === "A4-FA26_m1-1_meaning_no_finding")! as unknown as Fx;
  const rec = JSON.parse(readFileSync("test/results/a4/a4-answer-2026-11-12T19-20-50-092Z.json", "utf8")) as { records: Array<{ id: string; run: number; status: string; rawVerdict: AnswerVerdict }> };

  it("FA26's real replies: vetoed when the request says findings is missing and no findings dot is lit; kept when findings is satisfied", () => {
    const replies = rec.records.filter((r) => r.id === FA26.id && r.status === "satisfied");
    expect(replies).toHaveLength(3);
    for (const r of replies) {
      expect(answer(A4, FA26, r.rawVerdict, { knownStatuses: { findings: "missing" }, boardSubElements: {} }).status, `run ${r.run}`).toBe("missing");
      expect(answer(A4, FA26, r.rawVerdict, { knownStatuses: { findings: "missing" }, boardSubElements: {} }).cause, `run ${r.run}`).toBeNull();
      expect(answer(A4, FA26, r.rawVerdict, { knownStatuses: { findings: "satisfied" } }).status, `run ${r.run}`).toBe("satisfied");
      expect(answer(A4, FA26, r.rawVerdict, { knownStatuses: { findings: "missing" }, boardSubElements: { findings: { "sub:findings.what_found": "present" } } }).status, `run ${r.run}`).toBe("satisfied");
      expect(answer(without("anchor_veto"), FA26, r.rawVerdict, { knownStatuses: { findings: "missing" }, boardSubElements: {} }).status, `run ${r.run}`).toBe("satisfied");
    }
  });
});

describe("FA26's request, as the battle builds it", () => {
  it("says findings is missing with no findings dot lit, so the rule fires on FA26's real replies", () => {
    const f = A4_ANSWER_FIXTURES.find((x) => x.id === "A4-FA26_m1-1_meaning_no_finding")!;
    const req = a4AnswerRequest(f);
    expect(req.knownStatuses?.findings).toBe("missing");
    const rec = JSON.parse(readFileSync("test/results/a4/a4-answer-2026-11-12T19-20-50-092Z.json", "utf8")) as { records: Array<{ id: string; status: string; rawVerdict: AnswerVerdict }> };
    for (const r of rec.records.filter((x) => x.id === f.id && x.status === "satisfied")) {
      expect(answer(A4, f as unknown as Fx, r.rawVerdict, { knownStatuses: req.knownStatuses, boardSubElements: req.boardSubElements }).status).toBe("missing");
    }
  });
});

describe("answer_artifact_words", () => {
  it("replayed over A4 answer fire 1, it drops the screenshot cause on FA41 runs 1 and 3 and FA63 run 3, and nowhere else", () => {
    const rec = JSON.parse(readFileSync("test/results/a4/a4-answer-2026-11-12T19-20-50-092Z.json", "utf8")) as { records: Array<{ id: string; run: number; cause: string | null; rawVerdict: AnswerVerdict }> };
    const changed = rec.records
      .filter((r) => {
        const f = A4_ANSWER_FIXTURES.find((x) => x.id === r.id)! as unknown as Fx;
        return answer(without("answer_artifact_words"), f, r.rawVerdict).cause !== answer(A4, f, r.rawVerdict).cause;
      })
      .map((r) => `${r.id} run ${r.run}`);
    expect(changed.sort()).toEqual(["A4-FA41_d1-1_teacher_brief run 1", "A4-FA41_d1-1_teacher_brief run 3", "A4-FA63_zh_d1-1_product_only run 3"]);
  });

  it("A4's word list applied to A3's live board would change none of A3 answer fire 3's 18 screenshot causes", () => {
    const A3 = getContentPack("A3")!;
    const A3w = structuredClone(A3);
    A3w.criterion.judgment_rules.answer_artifact_words = A4.criterion.judgment_rules.answer_artifact_words;
    const rec = JSON.parse(readFileSync("test/results/a3/a3-answer-2026-11-12T18-00-25-463Z.json", "utf8")) as { records: Array<{ id: string; cause: string | null; rawVerdict: AnswerVerdict }> };
    const shots = rec.records.filter((r) => r.cause === "artifact_reference");
    expect(shots).toHaveLength(18);
    for (const r of shots) {
      const f = A3_ANSWER_FIXTURES.find((x) => x.id === r.id)! as unknown as Fx;
      expect(answer(A3w as typeof A4, f, r.rawVerdict).cause, r.id).toBe("artifact_reference");
    }
  });
});

it("A1, A2 and A3 declare neither rule", () => {
  for (const id of ["A1", "A2", "A3"]) {
    const jr = getContentPack(id)!.criterion.judgment_rules;
    expect(jr.anchor_veto, id).toBeUndefined();
    expect(jr.answer_artifact_words, id).toBeUndefined();
  }
});
