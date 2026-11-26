import { describe, expect, it } from "vitest";

/**
 * F12 (C photo boards): C2, C3 and C5 are staged until real photos arrive and their
 * battles pass (c_photo_addendum1.md 二.3). Staged means written and guarded, never served:
 * no lookup a page or route uses can find them. And the architect's ruling of 2026-11-26:
 * a sentence that names how many pictures a checkpoint needs names its min_images.
 */

import { getContentPack, getStagedContentPack, listCriterionIds, listStagedCriterionIds } from "@/content/registry";
import { pickBoard } from "@/lib/boards";
import { POST as analyzePOST } from "@/app/api/analyze/route";
import { POST as answerPOST } from "@/app/api/answer/route";
import { guardedPack, guardedPackIds } from "./helpers/all-packs";

const STAGED = ["C2", "C3", "C5"];
const post = (body: unknown) => new Request("http://x", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

describe("C photo boards are staged, not served", () => {
  it("the staged table holds them; the served lookups do not", () => {
    expect(listStagedCriterionIds()).toEqual(STAGED);
    for (const id of STAGED) {
      expect(getStagedContentPack(id), id).not.toBeNull();
      expect(getContentPack(id), id).toBeNull();
      expect(listCriterionIds(), id).not.toContain(id);
      expect(pickBoard(id, listCriterionIds()), id).not.toBe(id);
    }
  });
  it("the scan and answer routes refuse them", async () => {
    for (const id of STAGED) {
      const scan = await analyzePOST(post({ criterionId: id, text: "x", mock: true }));
      expect(scan.status, id).toBe(400);
      const ans = await answerPOST(post({ criterionId: id, pointId: guardedPack(id).criterion.checkpoints[0].id, questionId: "q01", answer: "x", draftText: "x", mock: true }));
      expect(ans.status, id).toBe(400);
    }
  });
  it("the guards cover them", () => {
    for (const id of STAGED) expect(guardedPackIds()).toContain(id);
  });
});

describe("a count in a sentence matches min_images (architect, 2026-11-26)", () => {
  const WORDS: Record<number, { en: string[]; zh: string[] }> = {
    1: { en: ["none could be counted"], zh: ["没有一张能算进去"] },
    2: { en: ["at least two", "fewer than two"], zh: ["至少两张", "不到两张"] },
  };
  for (const id of guardedPackIds()) {
    const { criterion, feedback } = guardedPack(id);
    if (criterion.input_images?.image_evidence !== "multi") continue;
    it(`${id}: every image_count_short line names its checkpoint's number`, () => {
      let n = 0;
      for (const lang of ["en", "zh"] as const) {
        for (const [key, text] of Object.entries(feedback.rationale[lang].by_cause ?? {})) {
          const m = /^(?:answer\.)?([a-z_]+)\.image_count_short$/.exec(key);
          if (!m) continue;
          const need = criterion.input_images?.min_images?.[m[1]] ?? 1;
          expect(WORDS[need], `${id} ${key}: no wording known for ${need}`).toBeDefined();
          for (const w of WORDS[need][lang]) expect(String(text), `${id} ${lang} ${key}`).toContain(w);
          n++;
        }
      }
      expect(n, `${id}: no image_count_short line checked`).toBeGreaterThan(0);
    });
  }
  it("bites: a line naming two on a checkpoint that needs one is caught", () => {
    expect(["This checkpoint needs at least two photos"].some((t) => WORDS[1].en.every((w) => t.includes(w)))).toBe(false);
  });
});
