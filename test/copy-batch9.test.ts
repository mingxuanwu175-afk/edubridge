import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { getContentPack, getUiCopy } from "@/content/registry";
import { runRules } from "@/lib/rules/engine";
import { mergeVerdicts } from "@/lib/merge";
import { buildScanViewModel } from "@/lib/viewmodel";
import { checklistRowRationale } from "@/lib/rowtext";
import { selectAnswerRevise } from "@/lib/answer-copy";
import type { AiVerdict } from "@/lib/ai/schema";
import type { Lang } from "@/lib/copy";
import { runMockScan } from "@/lib/mock";
import { normalizeText } from "@/lib/rules/normalize";
import { FIXTURES } from "./fixtures/student-samples";
import { BOUNDARY_INPUTS } from "./fixtures/boundary-inputs";

/**
 * Copy batch 9 (docs/copy_batches_zh.md / _en.md, "第九批" / "Batch 9").
 *
 * The five all-lit lines now say "两部分都已从你写下的内容中确认 / Both parts
 * were confirmed from what you have written". That is true only if (a) every
 * checkpoint that has such a line defines exactly two halves, and (b) the line
 * never renders unless every DEFINED half is lit — on the scan row and on the
 * answer card. (b) held only from fix round 4 item 4 on; before it, a row with
 * one reported half of two, lit, showed this line.
 */

const pack = getContentPack("A1")!;
const cps = pack.criterion.checkpoints;
const unlinked = (lang: Lang, id: string) => pack.feedback.rationale[lang].by_cause![`${id}.elements_unlinked`];

describe("batch 9 · the all-lit lines render only over two lit halves", () => {
  it("every checkpoint with an all-lit line defines exactly two halves ('两部分 / both parts')", () => {
    for (const cp of cps) {
      for (const lang of ["en", "zh"] as const) {
        if (!unlinked(lang, cp.id)) continue;
        expect(cp.sub_elements?.length, `${cp.id}`).toBe(2);
      }
    }
  });

  // Two battles' real raw verdicts through the real merge, view model and row
  // choice — and every row again with each reported half dropped in turn, the
  // shape item 4 fixed (the model omitting a half), which no battle produced.
  const BATTLES = ["regression-2026-09-29T09-01-44-799Z.json", "regression-2026-09-29T10-26-56-608Z.json"];
  for (const lang of ["en", "zh"] as const) {
    it(`scan rows (${lang}): whenever a row shows an all-lit line, every defined half is lit`, () => {
      let shown = 0;
      let rows = 0;
      for (const file of BATTLES) {
        const b = JSON.parse(readFileSync(`test/results/${file}`, "utf8")) as { rawVerdicts: Array<Record<string, AiVerdict | null>> };
        for (const run of b.rawVerdicts) {
          for (const f of FIXTURES) {
            const raw = run[f.id];
            if (!raw) continue;
            const variants: AiVerdict[] = [raw];
            for (const v of raw.verdicts) {
              for (const id of Object.keys(v.sub_elements ?? {})) {
                const { [id]: _dropped, ...rest } = v.sub_elements;
                void _dropped;
                variants.push({ ...raw, verdicts: raw.verdicts.map((w) => (w === v ? { ...w, sub_elements: rest } : w)) });
              }
            }
            for (const ai of variants) {
              const result = mergeVerdicts({ pack, rules: runRules(pack.criterion, f.text), ai, studentText: f.text, knownStatuses: {}, lang });
              for (const row of buildScanViewModel(pack, getUiCopy(lang), result, lang).rows) {
                rows++;
                const cp = cps.find((c) => c.id === row.pointId)!;
                if (checklistRowRationale(row) !== unlinked(lang, cp.id)) continue;
                shown++;
                const lit = new Set(row.subElements.filter((s) => s.present).map((s) => s.id));
                expect(
                  (cp.sub_elements ?? []).every((s) => lit.has(s.id)),
                  `${file} ${f.id} ${cp.id}: ${JSON.stringify(row.subElements)}`
                ).toBe(true);
              }
            }
          }
        }
      }
      // the property was exercised, not vacuously true
      expect(rows).toBeGreaterThan(1000);
      expect(shown).toBeGreaterThan(0);
    });
  }

  it("the answer card: an all-lit line only when every defined half is lit on the board", () => {
    const STATES = [undefined, "present", "absent", "unclear"] as const;
    let shown = 0;
    for (const cp of cps) {
      const subs = cp.sub_elements ?? [];
      if (subs.length !== 2) continue;
      const [a, b] = subs.map((s) => s.id);
      for (const sa of STATES) for (const sb of STATES) for (const boardA of [false, true]) for (const boardB of [false, true]) {
        const states = Object.fromEntries(
          [[a, sa], [b, sb]].filter(([, s]) => s !== undefined)
        ) as Record<string, "present" | "absent" | "unclear">;
        const board = new Set([...(boardA || sa === "present" ? [a] : []), ...(boardB || sb === "present" ? [b] : [])]);
        const r = selectAnswerRevise({
          feedback: pack.feedback,
          revise: getUiCopy("en").revise,
          lang: "en",
          pointId: cp.id,
          cause: null,
          degraded: false,
          allLitOnBoard: subs.every((s) => board.has(s.id)),
          boardCoherence: false,
          subElements: subs.map((s) => ({ id: s.id, label: s.label_en })),
          states,
          boardPresent: board,
        });
        if (r.text !== unlinked("en", cp.id)) continue;
        shown++;
        expect(board.has(a) && board.has(b), `${cp.id} ${sa}/${sb} board ${boardA}/${boardB}`).toBe(true);
      }
    }
    expect(shown).toBeGreaterThan(0);
  });
});

/**
 * The short-draft banner (low_information.body). Batch 9 stated the threshold
 * ("草稿不够 25 个字（英文 25 个词）") on the condition, from the product owner,
 * that nothing else can make a draft "short"; if something can, the number
 * half-sentence is dropped. Something can: ?mock in the URL (honoured in
 * production, the documented parachute) and MOCK_MODE=1 route the scan through
 * lib/mock.ts, which counts whitespace tokens only — a Chinese draft with no
 * spaces is one "word" there. So the banner landed without the number.
 *
 * If the mock ever counts the way the scan does, the first test here goes red:
 * only then may a number come back, pinned to the threshold the way
 * test/copy-batch1.test.ts pins teacher.too_short.
 */
describe("batch 9 · the short-draft banner states no number", () => {
  const threshold = pack.criterion.detection_policy.short_input_bypass.token_threshold;
  const draft = BOUNDARY_INPUTS.find((b) => b.id === "B-zh")!.text;

  it("a second trigger exists: a Chinese draft long by the scan's count is 'short' on the mock path", () => {
    expect(normalizeText(draft).wordCount).toBeGreaterThanOrEqual(threshold);
    expect(runMockScan(pack, draft).mode).toBe("low_information");
  });

  it("so the banner carries no number, in either language", () => {
    for (const lang of ["en", "zh"] as const) {
      expect(getUiCopy(lang).low_information.body, lang).not.toMatch(/\d/);
      // F8 (2026-11-26): the short draft's two new lines are shown on the same trigger
      for (const k of ["body_one_question", "body_after_answer"] as const) {
        expect(getUiCopy(lang).low_information[k], `${lang} ${k}`).toBeTypeOf("string");
        expect(getUiCopy(lang).low_information[k], `${lang} ${k}`).not.toMatch(/\d/);
      }
    }
  });
});
