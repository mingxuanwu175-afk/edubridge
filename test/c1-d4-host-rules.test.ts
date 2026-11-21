import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { getContentPack } from "@/content/registry";
import { mergeVerdicts } from "@/lib/merge";
import { applyAnswerGates } from "@/lib/answer-merge";
import { runRules } from "@/lib/rules/engine";
import type { AiVerdict } from "@/lib/ai/schema";
import type { AnswerVerdict } from "@/lib/ai/answer-schema";
import { C1_FIXTURES } from "./fixtures/c1-student-samples";
import { D4_ANSWER_FIXTURES } from "./fixtures/d4-answer-samples";
import { KIT_D4 } from "./kits/d4";
import { answerRequest } from "./helpers/bcd-answer-request";

/**
 * Two host rules, the product owner's consent in the builder's chat, 2026-11-21
 * (the architect's triage of the second B, C and D fire):
 *   C1  missing_needs_absent_dots  a missing the model itself returned, while it
 *       reported a dot of the same row present, is raised to uncertain (scan)
 *   D4  anchor_veto reason <- impact  no "why" is complete while the effect holds nothing (answer);
 *       measured only, not declared: it also vetoes three positive controls
 * Each is pinned with the real records of the fire that showed the break.
 */

const C1 = getContentPack("C1")!;
const D4 = getContentPack("D4")!;
const noMissingRule = (() => {
  const p = structuredClone(C1);
  delete p.criterion.judgment_rules.missing_needs_absent_dots;
  return p;
})();
// D4's pack does NOT declare the veto: replayed over the fire's replies it also hits three
// positive controls (below), reported to the architect 2026-11-21. The rule is applied in memory here.
const noVeto = D4;
const withVeto = (() => {
  const p = structuredClone(D4);
  p.criterion.judgment_rules.anchor_veto = [{ checkpoint: "reason", anchor: "impact" }];
  return p;
})();

const scan = (pack: typeof C1, text: string, ai: AiVerdict) =>
  mergeVerdicts({ pack, rules: runRules(pack.criterion, text), ai, studentText: text, knownStatuses: {}, lang: "en" });
const statusOf = (r: ReturnType<typeof scan>, id: string) => r.assessments.find((a) => a.pointId === id)!.status;

describe("C1 missing_needs_absent_dots (scan)", () => {
  const files = readdirSync("test/results/c1").filter((n) => /^c1-scan-2026.*\.json$/.test(n));
  const recs = files.map((n) => JSON.parse(readFileSync(`test/results/c1/${n}`, "utf8")) as { rawVerdicts: Array<Record<string, AiVerdict | null>> });

  it("replayed over every recorded C1 scan, it changes only F33's time_resources", () => {
    const changed: string[] = [];
    for (const rec of recs) {
      rec.rawVerdicts.forEach((raws, i) => {
        for (const f of C1_FIXTURES) {
          const ai = raws[f.id];
          if (!ai) continue;
          const a = scan(noMissingRule, f.text, ai);
          const b = scan(C1, f.text, ai);
          for (const x of a.assessments) if (x.status !== statusOf(b, x.pointId)) changed.push(`run ${i + 1} ${f.id} ${x.pointId} ${x.status}->${statusOf(b, x.pointId)}`);
        }
      });
    }
    expect(changed.length).toBeGreaterThan(0);
    for (const c of changed) expect(c, c).toMatch(/F33_zh_no_time time_resources missing->uncertain$/);
  });

  it("bites: a real reply with a resource dot present and the row missing is raised; with every dot absent it stays missing", () => {
    const f = C1_FIXTURES.find((x) => x.id.includes("F33"))!;
    const ai = structuredClone(
      recs.flatMap((r) => r.rawVerdicts.map((v) => v[f.id]!)).find((v) => {
        const t = v.verdicts.find((x) => x.checkpoint_id === "time_resources")!;
        return t.verdict === "missing" && Object.values(t.sub_elements ?? {}).includes("present");
      })!
    );
    const out = scan(C1, f.text, ai).assessments.find((x) => x.pointId === "time_resources")!;
    expect(out.status).toBe("uncertain");
    expect(out.cause).toBe("model_uncertain");
    expect(statusOf(scan(noMissingRule, f.text, ai), "time_resources")).toBe("missing");
    const t = ai.verdicts.find((x) => x.checkpoint_id === "time_resources")!;
    for (const k of Object.keys(t.sub_elements ?? {})) t.sub_elements![k] = "absent";
    expect(statusOf(scan(C1, f.text, ai), "time_resources")).toBe("missing");
  });
});

describe("D4 anchor_veto reason <- impact (answer), NOT declared in the pack", () => {
  const rec = JSON.parse(readFileSync(`test/results/d4/${readdirSync("test/results/d4").filter((n) => /^d4-answer-2026.*\.json$/.test(n)).sort().pop()}`, "utf8")) as {
    records: Array<{ id: string; run: number; status: string; rawVerdict: AnswerVerdict }>;
  };
  const run = (pack: typeof D4, id: string, ai: AnswerVerdict) => {
    const f = D4_ANSWER_FIXTURES.find((x) => x.id === id)!;
    const req = answerRequest(KIT_D4, f);
    return applyAnswerGates({
      checkpointId: f.pointId,
      ai,
      answers: [...(f.priorAnswers ?? []).map((p, i) => ({ id: `prior:${i}`, text: p.text })), { id: "current", text: f.answer }],
      draftText: f.draft,
      frame: null,
      rules: pack.criterion.judgment_rules,
      subElementIds: (pack.criterion.checkpoints.find((c) => c.id === f.pointId)?.sub_elements ?? []).map((s) => s.id),
      knownStatuses: req.knownStatuses,
      boardSubElements: req.boardSubElements,
    });
  };

  it("replayed over every D4 answer reply of the fire, the veto hits FA15 (intended) and three positive controls whose own sentence states the effect", () => {
    const changed = rec.records
      .filter((r) => run(noVeto, r.id, r.rawVerdict).status !== run(withVeto, r.id, r.rawVerdict).status)
      .map((r) => `${r.id} run ${r.run}`);
    expect(changed).toEqual([
      "D4-FA15_y3-1_cause_no_impact run 1",
      "D4-FA20_y3-3_pass_sentence run 1",
      "D4-FA42_y3-1_reanswer_adds_impact run 1",
      "D4-FA53_zh_y3-3_feature_impact run 1",
    ]);
  });

  it("bites: FA15's satisfied reply is vetoed with the rule and kept without it", () => {
    const r = rec.records.find((x) => x.id.startsWith("D4-FA15_") && x.status === "satisfied")!;
    expect(run(noVeto, r.id, r.rawVerdict).status).toBe("satisfied");
    expect(run(withVeto, r.id, r.rawVerdict).status).toBe("missing");
  });
});
