import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { getContentPack } from "@/content/registry";
import { mergeVerdicts } from "@/lib/merge";
import { applyAnswerGates } from "@/lib/answer-merge";
import { runRules } from "@/lib/rules/engine";
import type { AiVerdict } from "@/lib/ai/schema";
import type { AnswerVerdict } from "@/lib/ai/answer-schema";
import { A4_FIXTURES } from "./fixtures/a4-student-samples";
import { B1_FIXTURES } from "./fixtures/b1-student-samples";
import { getUiCopy } from "@/content/registry";
import { buildScanViewModel } from "@/lib/viewmodel";
import { checklistRowRationale } from "@/lib/rowtext";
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

/** the records predate the R58 rename (2026-11-26): their findings dot carries the old id */
const remap = (ai: AiVerdict): AiVerdict => {
  const out = structuredClone(ai);
  for (const v of out.verdicts) {
    const se = (v.sub_elements ?? {}) as Record<string, "present" | "absent" | "unclear">;
    if ("sub:findings.what_found" in se) {
      se["sub:findings.two_found"] = se["sub:findings.what_found"];
      delete se["sub:findings.what_found"];
    }
  }
  return out;
};
const F11 = A4_FIXTURES.find((x) => x.id === "A4-F11_whole_A_brief_only_in_A4")!;
const F11_RECORD = "test/results/a4/a4-scan-2026-11-12T19-02-41-312Z.json";
const f11Reply = () => remap((JSON.parse(readFileSync(F11_RECORD, "utf8")) as { rawVerdicts: Array<Record<string, AiVerdict>> }).rawVerdicts[0][F11.id]);
const withoutOutside = () => {
  const p = structuredClone(A4);
  p.criterion.judgment_rules.anchor_veto = p.criterion.judgment_rules.anchor_veto!.map(({ checkpoint, anchor }) => ({ checkpoint, anchor }));
  return p;
};

describe("anchor_veto on the scan path", () => {
  it("replayed over all nine A4 scan runs it changes exactly one cell: F11 in the third fire's first run (R59)", () => {
    const changed: string[] = [];
    for (const rec of scanRecords) {
      rec.rawVerdicts.forEach((raws, i) => {
        for (const f of A4_FIXTURES) {
          const raw = raws[f.id];
          if (!raw) continue;
          const ai = remap(raw);
          if (statusOf(scan(without("anchor_veto"), f.text, ai), "analysis") !== statusOf(scan(A4, f.text, ai), "analysis")) changed.push(`run ${i + 1} ${f.id}`);
        }
      });
    }
    expect(scanRecords.length).toBeGreaterThanOrEqual(3);
    expect(changed).toEqual([`run 1 ${F11.id}`]);
  });

  it("bites: a real reply with analysis satisfied, its findings verdict turned to missing, lowers analysis to uncertain", () => {
    const f = A4_FIXTURES.find((x) => x.id === "A4-F22_analysis_restates_finding")!;
    const ai = remap(scanRecords.flatMap((r) => r.rawVerdicts.map((v) => v[f.id]!)).find((v) => v.verdicts.find((x) => x.checkpoint_id === "analysis")!.verdict === "satisfied")!);
    expect(statusOf(scan(A4, f.text, ai), "analysis")).toBe("satisfied");
    ai.verdicts.find((x) => x.checkpoint_id === "findings")!.verdict = "missing";
    const a = scan(A4, f.text, ai).assessments.find((x) => x.pointId === "analysis")!;
    expect(a.status).toBe("uncertain");
    expect(a.cause).toBe("model_uncertain");
    expect(Object.values(a.subElements ?? {})).not.toContain("present");
    expect(statusOf(scan(without("anchor_veto"), f.text, ai), "analysis")).toBe("satisfied");
  });
});

describe("R59 · the findings quote refused by the section gate (when_anchor_outside_section)", () => {
  it("F11's recorded reply: findings is lowered by the section gate, analysis goes to uncertain with its dot no longer lit", () => {
    const r = scan(A4, F11.text, f11Reply());
    const findings = r.assessments.find((x) => x.pointId === "findings")!;
    expect(findings.status).toBe("uncertain");
    expect(findings.cause).toBe("outside_own_section");
    const analysis = r.assessments.find((x) => x.pointId === "analysis")!;
    expect(analysis.status).toBe("uncertain");
    expect(analysis.cause).toBe("model_uncertain");
    expect(analysis.subElements?.["sub:analysis.what_it_means"]).not.toBe("present");
  });

  it("the row says the cause's sentence, not 'confirmed from what you have written'", () => {
    const r = scan(A4, F11.text, f11Reply());
    for (const lang of ["en", "zh"] as const) {
      const row = buildScanViewModel(A4, getUiCopy(lang), r, lang).rows.find((x) => x.pointId === "analysis")!;
      expect(checklistRowRationale(row)).toBe(A4.feedback.rationale[lang].by_cause!["analysis.model_uncertain"]);
    }
  });

  it("bites: without the switch F11's analysis stays satisfied", () => {
    expect(statusOf(scan(withoutOutside(), F11.text, f11Reply()), "analysis")).toBe("satisfied");
  });

  it("bites on a second fixture: F12's real reply with the findings quote moved to the A1 section", () => {
    const f = A4_FIXTURES.find((x) => x.id === "A4-F12_whole_A_full")!;
    const ai = remap(scanRecords[0].rawVerdicts[0][f.id]!);
    expect(statusOf(scan(A4, f.text, ai), "analysis")).toBe("satisfied");
    const fv = ai.verdicts.find((x) => x.checkpoint_id === "findings")!;
    fv.verdict = "satisfied";
    fv.evidence_span = "In a quick hands-up count in my class, 19 of 26 students said they had tripped over a bag at least once this term";
    expect(f.text).toContain(fv.evidence_span);
    const r = scan(A4, f.text, ai);
    expect(r.assessments.find((x) => x.pointId === "findings")!.cause).toBe("outside_own_section");
    expect(statusOf(r, "analysis")).toBe("uncertain");
    expect(statusOf(scan(withoutOutside(), f.text, ai), "analysis")).toBe("satisfied");
  });

  it("B1 declares the veto without the switch: its two scan fires replay unchanged", () => {
    const B1 = getContentPack("B1")!;
    const noVeto = structuredClone(B1);
    delete noVeto.criterion.judgment_rules.anchor_veto;
    const recs = readdirSync("test/results/b1")
      .filter((n) => /^b1-scan-2026.*\.json$/.test(n))
      .map((n) => JSON.parse(readFileSync(`test/results/b1/${n}`, "utf8")) as { rawVerdicts: Array<Record<string, AiVerdict | null>> });
    expect(recs.length).toBe(2);
    expect(B1.criterion.judgment_rules.anchor_veto?.every((r) => r.when_anchor_outside_section === undefined)).toBe(true);
    const changed: string[] = [];
    for (const rec of recs)
      rec.rawVerdicts.forEach((raws, i) => {
        for (const f of B1_FIXTURES) {
          const ai = raws[f.id];
          if (!ai) continue;
          const mergeB1 = (pack: typeof B1) => mergeVerdicts({ pack, rules: runRules(pack.criterion, f.text), ai, studentText: f.text, knownStatuses: {}, lang: "en" });
          const a = mergeB1(B1).assessments.map((x) => `${x.pointId}:${x.status}:${JSON.stringify(x.subElements)}`).join("|");
          const b = mergeB1(noVeto).assessments.map((x) => `${x.pointId}:${x.status}:${JSON.stringify(x.subElements)}`).join("|");
          if (a !== b) changed.push(`run ${i + 1} ${f.id}`);
        }
      });
    expect(changed).toEqual([]);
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
      expect(answer(A4, FA26, r.rawVerdict, { knownStatuses: { findings: "missing" }, boardSubElements: { findings: { "sub:findings.two_found": "present" } } }).status, `run ${r.run}`).toBe("satisfied");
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

describe("R58 · the renamed findings dot drives satisfied_needs_present_dots", () => {
  it("bites: F9's real satisfied reply with the counting dot reported absent lowers findings; without the rule it stays satisfied", () => {
    const f = A4_FIXTURES.find((x) => x.id === "A4-F9_A1_statement_only")!;
    const raw = scanRecords.flatMap((r) => r.rawVerdicts.map((v) => v[f.id]!)).find((v) => v?.verdicts.find((x) => x.checkpoint_id === "findings")!.verdict === "satisfied")!;
    const ai = remap(raw);
    expect(statusOf(scan(A4, f.text, ai), "findings")).toBe("satisfied");
    (ai.verdicts.find((x) => x.checkpoint_id === "findings")!.sub_elements as Record<string, string>)["sub:findings.two_found"] = "absent";
    expect(statusOf(scan(A4, f.text, ai), "findings")).toBe("uncertain");
    const noRule = structuredClone(A4);
    noRule.criterion.judgment_rules.satisfied_needs_present_dots = noRule.criterion.judgment_rules.satisfied_needs_present_dots!.filter((x) => x !== "findings");
    expect(statusOf(scan(noRule, f.text, ai), "findings")).toBe("satisfied");
  });
});
