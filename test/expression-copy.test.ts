import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { getUiCopy } from "@/content/registry";
import { EXPRESSION_CHAR_LIMIT, EXPRESSION_MAX_FLAGS, EXPRESSION_MIN_WORDS } from "@/lib/request-timing";
import { redlineHits } from "@/lib/redlines";

/** F14 the expression layer, T11, T5 and T6 (design §7). */

const fmt = (n: number) => n.toLocaleString("en-US");

describe("T11: the numbers the student reads are the numbers the code uses", () => {
  for (const lang of ["en", "zh"] as const) {
    const c = getUiCopy(lang).expression;
    it(`${lang}: 8,000 characters, 60 words, 2 of each kind and 6 in all`, () => {
      expect(c.truncated).toContain(fmt(EXPRESSION_CHAR_LIMIT));
      expect(c.too_short).toContain(String(EXPRESSION_MIN_WORDS));
      expect(c.more).toContain(String(EXPRESSION_MAX_FLAGS));
      expect(c.more).toContain("2");
      expect(c.categories.wall_of_text.why).toContain("150");
      expect(c.categories.wall_of_text.why_cjk).toContain("300");
    });
  }
  it("both languages have the same keys; {name} appears only in the point_at_end lines", () => {
    const keys = (o: unknown, p = ""): string[] =>
      typeof o === "object" && o !== null ? Object.entries(o).flatMap(([k, v]) => keys(v, `${p}.${k}`)) : [p];
    const en = getUiCopy("en").expression;
    const zh = getUiCopy("zh").expression;
    expect(keys(zh).sort()).toEqual(keys(en).sort());
    for (const c of [en, zh]) {
      const all = JSON.stringify(c);
      const withName = keys(c).filter((k) => {
        const v = k.split(".").slice(1).reduce<unknown>((o, s) => (o as Record<string, unknown>)[s], c);
        return typeof v === "string" && v.includes("{name}");
      });
      expect(withName.sort()).toEqual([".categories.point_at_end.label", ".categories.point_at_end.why"]);
      expect(all).not.toMatch(/\{(?!name\})\w+\}/);
    }
  });
});

describe("T5: the red-line check catches a planted word in this block", () => {
  it("bites", () => {
    const planted = { ...getUiCopy("en").expression, hint: "We suggest you split this sentence." };
    expect(redlineHits(JSON.stringify(planted)).length).toBeGreaterThan(0);
    const plantedZh = { ...getUiCopy("zh").expression, hint: "建议把这句拆开。" };
    expect(redlineHits(JSON.stringify(plantedZh)).length).toBeGreaterThan(0);
    expect(redlineHits(JSON.stringify(getUiCopy("en").expression))).toEqual([]);
    expect(redlineHits(JSON.stringify(getUiCopy("zh").expression))).toEqual([]);
  });
});

describe("T6: the expression layer cannot reach a scan or an answer", () => {
  const read = (p: string) => readFileSync(p, "utf8");
  it("no judgment file and not the quick-check hook imports it", () => {
    for (const f of [
      "hooks/useQuickCheck.ts",
      "lib/ai/prompt.ts",
      "lib/ai/schema.ts",
      "lib/ai/analyze.ts",
      "lib/ai/answer.ts",
      "lib/ai/answer-hint.ts",
      "lib/ai/cache.ts",
      "lib/merge.ts",
      "lib/answer-merge.ts",
      "lib/scan-cache.ts",
      "lib/pipeline.ts",
    ]) {
      expect(read(f), f).not.toMatch(/expression/i);
    }
  });
  it("its effort is fixed, never the judgment's (an effort experiment on the judge does not move it)", () => {
    const src = read("lib/ai/expression.ts");
    expect(src).toContain('EXPRESSION_EFFORT = "low"');
    expect(src).not.toMatch(/analysisEffort|ANALYSIS_EFFORT/);
  });
});
