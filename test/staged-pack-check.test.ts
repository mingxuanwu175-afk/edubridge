import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * C photo boards (F12): a staged pack checked from its files, before it is wired into the
 * registry. Runs only with STAGED_BOARD set (`STAGED_BOARD=C2 npx vitest run
 * test/staged-pack-check.test.ts`), so the three boards can be written side by side without
 * touching content/registry.ts. Every content guard the registered boards pass is run here
 * on the one board; once wired, the same guards run on it from the ordinary tests.
 */

import { CriterionSchema, FeedbackPackSchema, QuestionBankSchema } from "@/lib/types";
import type { ContentPack } from "@/content/registry";
import { RULE_FAMILIES } from "@/lib/rules/engine";
import { buildImageSystemPrompt } from "@/lib/ai/image-prompt";
import { buildAnswerImageSystemPrompt, buildAnswerSystemPrompt } from "@/lib/ai/answer";
import { buildSystemPrompt } from "@/lib/ai/prompt";
import { buildMultiImageVerdictJsonSchema } from "@/lib/ai/schema";
import { imageIdsFor } from "@/lib/image-limits";
import {
  allClearHits,
  anchorBranchHits,
  anchorHits,
  angleHits,
  answerCopyCoverageHits,
  answerCopyResolveHits,
  answerCopyStale,
  answerCopyUnreachableLies,
  bannedLanguageHits,
  denialCrossHits,
  denialTableHits,
  forbiddenDisplayHits,
  packEntries,
  rationaleQuestionHits,
  stateNameHits,
  teacherScaleHits,
  thresholdHits,
  twoPartHits,
} from "./helpers/pack-guards";

const BOARD = process.env.STAGED_BOARD;
const read = (dir: string) => JSON.parse(readFileSync(join(process.cwd(), "content", dir, `${BOARD}.json`), "utf8"));

describe.skipIf(!BOARD)(`staged pack ${BOARD}`, () => {
  const parsed = {
    criterion: CriterionSchema.safeParse(BOARD ? read("criteria") : {}),
    questions: QuestionBankSchema.safeParse(BOARD ? read("questions") : {}),
    feedback: FeedbackPackSchema.safeParse(BOARD ? read("feedback") : {}),
  };
  it("all three files parse", () => {
    expect(parsed.criterion.error?.issues ?? [], "criteria").toEqual([]);
    expect(parsed.questions.error?.issues ?? [], "questions").toEqual([]);
    expect(parsed.feedback.error?.issues ?? [], "feedback").toEqual([]);
  });
  if (!parsed.criterion.success || !parsed.questions.success || !parsed.feedback.success) return;
  const pack: ContentPack = { criterion: parsed.criterion.data, questions: parsed.questions.data, feedback: parsed.feedback.data };
  const crit = pack.criterion;
  const ids = crit.checkpoints.map((c) => c.id);

  it("criterion_id matches the file", () => expect(crit.criterion_id).toBe(BOARD));

  it("red lines: no banned language, no forbidden display string, no teacher scale word, no bare state names", () => {
    const entries = packEntries(pack, `${BOARD}:`);
    expect(entries.flatMap((e) => bannedLanguageHits(e.value).map((h) => `${e.path}: ${h}`))).toEqual([]);
    expect(forbiddenDisplayHits(pack, entries)).toEqual([]);
    expect(teacherScaleHits(pack)).toEqual([]);
    expect(rationaleQuestionHits(pack.feedback.rationale)).toEqual([]);
    expect(twoPartHits(pack.questions.sets)).toEqual([]);
    expect(stateNameHits(crit.internal_states.display_label_en)).toEqual([]);
  });

  it("structure guards the registered boards pass", () => {
    expect(anchorHits(pack)).toEqual([]);
    expect(angleHits(pack).hits).toEqual([]);
    expect(allClearHits(pack)).toEqual([]);
    expect(thresholdHits(pack)).toEqual([]);
    expect(anchorBranchHits(pack)).toEqual([]);
    expect(answerCopyCoverageHits(pack)).toEqual([]);
    expect(answerCopyResolveHits(pack)).toEqual([]);
    expect(answerCopyUnreachableLies(pack)).toEqual([]);
    expect(answerCopyStale(pack)).toEqual([]);
    expect(denialTableHits(pack)).toEqual({ missing: [], extra: [] });
    expect(denialCrossHits(pack)).toEqual([]);
  });

  it("every declared family exists and its lexicons are in the pack", () => {
    for (const c of crit.checkpoints) {
      const name = c.layer1.family;
      if (name === undefined) continue;
      expect(RULE_FAMILIES[name], `${c.id}: unknown family ${name}`).toBeDefined();
      for (const lx of RULE_FAMILIES[name].lexicons) expect(crit.lexicons[lx]?.length ?? 0, `${c.id} reads ${lx}`).toBeGreaterThan(0);
    }
  });

  it("every checkpoint is covered in every copy block, both languages; by_cause keys name real checkpoints", () => {
    for (const lang of ["en", "zh"] as const) {
      const r = pack.feedback.rationale[lang] as Record<string, unknown> & { cold_start: Record<string, unknown> };
      for (const cp of ids) {
        const block = r[cp] as { missing?: unknown; uncertain?: unknown } | undefined;
        expect(block && typeof block.missing === "object" && typeof block.uncertain === "object", `${lang} rationale.${cp}`).toBe(true);
        expect(r.cold_start[cp], `${lang} cold_start.${cp}`).toBeDefined();
      }
      for (const block of ["revise", "submit_perception", "confirmation"] as const) {
        const table = pack.feedback[block][lang] as Record<string, string>;
        for (const cp of ids) expect(typeof table[cp] === "string" && table[cp].length > 0, `${block}.${lang}.${cp}`).toBe(true);
      }
      for (const key of Object.keys(pack.feedback.rationale[lang].by_cause ?? {})) {
        if (key.startsWith("_") || key.startsWith("*.")) continue;
        const parts = key.split(".");
        const target = parts[0] === "answer" ? parts[1] : parts[0];
        expect(ids.includes(target) || (parts[0] === "answer" && target === "shared"), `${lang} by_cause.${key}`).toBe(true);
      }
    }
  });

  it("pictures: multi evidence, answer pictures on, every picture prompt builds", () => {
    const im = crit.input_images!;
    expect(im?.enabled).toBe(true);
    expect(im.image_evidence).toBe("multi");
    expect(im.answer_images).toBe(true);
    expect(im.max_images).toBe(10);
    expect(() => buildSystemPrompt(crit)).not.toThrow();
    expect(() => buildImageSystemPrompt(crit)).not.toThrow();
    expect(() => buildAnswerSystemPrompt(crit)).not.toThrow();
    expect(() => buildAnswerImageSystemPrompt(crit, imageIdsFor(3))).not.toThrow();
    expect(() => buildMultiImageVerdictJsonSchema(crit)).not.toThrow();
  });

  it("each image_count_short sentence names the number its checkpoint's min_images sets (architect, 2026-11-26)", () => {
    const words: Record<number, { en: string[]; zh: string[] }> = {
      1: { en: ["none could be counted"], zh: ["没有一张能算进去"] },
      2: { en: ["at least two", "fewer than two"], zh: ["至少两张", "不到两张"] },
    };
    for (const lang of ["en", "zh"] as const) {
      const bc = pack.feedback.rationale[lang].by_cause ?? {};
      for (const [key, text] of Object.entries(bc)) {
        const m = /^(?:answer\.)?([a-z_]+)\.image_count_short$/.exec(key);
        if (!m) continue;
        const need = im(m[1]);
        expect(words[need], `${key}: no wording known for ${need}`).toBeDefined();
        for (const w of words[need][lang]) expect(String(text), `${lang} ${key}`).toContain(w);
      }
    }
    function im(cp: string): number {
      return crit.input_images?.min_images?.[cp] ?? 1;
    }
  });
});
