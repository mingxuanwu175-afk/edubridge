import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { getContentPack, getUiCopy, listCriterionIds } from "@/content/registry";
import { getTaskRegistry } from "@/content/tasks/loader";
import { buildChrome } from "@/lib/chrome";
import { INPUT_CHAR_LIMIT, inputCharLimit, overInputLimit, truncateInput } from "@/lib/limits";
import { truncationLine } from "@/lib/scan-tail";

/**
 * A2 fix round 2, L1 (the product owner, 2026-10-26: 「字符扩展吧 2万字」): A2
 * declares its own input cap, 20,000; A1 declares none and keeps 4,000. The
 * scan route cuts each board's text at its own cap, and the board's own lines
 * say its number. Shape and wiring only; what the model then judges is the
 * battle's business (JL).
 */

const A1 = getContentPack("A1")!;
const A2 = getContentPack("A2")!;

describe("each board's cap (A2 fix round 2, L1)", () => {
  it("A2 reads up to 20,000; A1 keeps the site-wide 4,000", () => {
    expect(inputCharLimit(A2.criterion)).toBe(20_000);
    expect(inputCharLimit(A1.criterion)).toBe(INPUT_CHAR_LIMIT);
    expect(A1.criterion.input_char_limit).toBeUndefined();
  });
  it("the cut and the over-the-cap test follow the limit they are given", () => {
    const long = "x".repeat(20_001);
    expect(truncateInput(long, 20_000)).toEqual({ text: "x".repeat(20_000), truncated: true });
    expect(truncateInput("x".repeat(20_000), 20_000).truncated).toBe(false);
    expect(truncateInput("x".repeat(4_001)).text.length).toBe(4_000);
    expect(overInputLimit("x".repeat(4_001))).toBe(true);
    expect(overInputLimit("x".repeat(4_001), 20_000)).toBe(false);
    expect(overInputLimit(long, 20_000)).toBe(true);
  });
  it("the paste screen's line counts against the board's cap", () => {
    const T = "cut at {tail}";
    expect(truncationLine(T, "x".repeat(4_001), 20_000)).toBeNull();
    expect(truncationLine(T, `${"word ".repeat(4_001)}`, 20_000)).not.toBeNull();
    expect(truncationLine(T, "x".repeat(4_001))).not.toBeNull();
  });
});

describe("the board's own lines (A2 fix round 2, L1)", () => {
  it("A2's chrome carries its cap and its own three lines; A1's carries the shared ones and no cap", () => {
    for (const lang of ["en", "zh"] as const) {
      const ui = getUiCopy(lang);
      const a2 = buildChrome(A2, lang);
      const a1 = buildChrome(A1, lang);
      const d = A2.criterion.display;
      expect(a2.charLimit).toBe(20_000);
      expect(a2.ui.input.char_limit_note).toBe(lang === "zh" ? d.char_limit_note_zh : d.char_limit_note_en);
      expect(a2.ui.submit.draft_too_long).toBe(lang === "zh" ? d.draft_too_long_zh : d.draft_too_long_en);
      expect(a2.truncationTemplate).toBe(lang === "zh" ? d.truncation_notice_zh : d.truncation_notice_en);
      for (const line of [a2.ui.input.char_limit_note, a2.ui.submit.draft_too_long, a2.truncationTemplate!]) {
        expect(line).toContain("20,000");
        expect(line).not.toContain("4,000");
        expect(line).not.toContain("{tail}");
      }
      expect("charLimit" in a1).toBe(false);
      expect("truncationTemplate" in a1).toBe(false);
      expect(a1.ui.input.char_limit_note).toBe(ui.input.char_limit_note);
      expect(a1.ui.submit.draft_too_long).toBe(ui.submit.draft_too_long);
    }
  });
  it("A2's paste line renders with no {tail} to fill", () => {
    const tpl = buildChrome(A2, "en").truncationTemplate!;
    const html = renderToStaticMarkup(createElement("p", null, truncationLine(tpl, "word ".repeat(4_100), 20_000)));
    expect(html).toContain("20,000");
  });
});

describe("the teacher route cuts at the board's own cap (G10 teacher order: the blue ticks read what the green ones read)", () => {
  const covered = new Set(getTaskRegistry().schools.flatMap((s) => s.tasks.flatMap((t) => t.packs)));
  /** every truncateInput call in a route's source names the board's own cap */
  const cutsAtBoardCap = (source: string) => {
    const calls = source.match(/truncateInput\([^;]*?\)\.text|truncateInput\([^;]*?\);/g) ?? [];
    return calls.length > 0 && calls.every((c) => c.includes("inputCharLimit(official.criterion)"));
  };
  const route = readFileSync(join(process.cwd(), "app", "api", "teacher", "route.ts"), "utf8");

  it("both teacher modes cut at inputCharLimit(official.criterion)", () => {
    expect(cutsAtBoardCap(route)).toBe(true);
  });
  it("boards with their own cap now carry teacher packs (A3, C1 and D1 listed); A1 has none, so it stays at 4,000", () => {
    expect(listCriterionIds().filter((id) => covered.has(id) && inputCharLimit(getContentPack(id)!.criterion) !== INPUT_CHAR_LIMIT).sort()).toEqual(["A3", "C1", "D1"]);
    expect(inputCharLimit(getContentPack("A1")!.criterion)).toBe(INPUT_CHAR_LIMIT);
  });
  it("it bites: a bare cut at the site-wide 4,000 is caught", () => {
    expect(cutsAtBoardCap(route.replace("truncateInput(parsed.data.text, inputCharLimit(official.criterion))", "truncateInput(parsed.data.text)"))).toBe(false);
  });
});
