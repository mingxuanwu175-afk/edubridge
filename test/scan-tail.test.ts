import { describe, expect, it } from "vitest";
import { getContentPack } from "@/content/registry";
import { buildChrome } from "@/lib/chrome";
import { INPUT_CHAR_LIMIT, truncateInput } from "@/lib/limits";
import { scanTail, truncationLine } from "@/lib/scan-tail";

/**
 * A2 fix round 1, U14 (addendum 1: the paste screen's line only): Kai pasted
 * a whole Criterion A, and the notice spoke only of "the first 4,000"; it now
 * quotes where the scan will stop. Test text only; no student's words.
 */

const filler = (n: number) => "a ".repeat(n / 2); // n code units of short words

describe("U14 · where the scan stops", () => {
  it("English: the last six words before the cut, the cut word as it is cut", () => {
    const text = `${filler(INPUT_CHAR_LIMIT - 38)}first research question: how high is the desk in\tcentimetres for each pupil`;
    expect(text.length).toBeGreaterThan(INPUT_CHAR_LIMIT);
    expect(scanTail(text)).toBe("…research question: how high is t");
  });

  it("tabs and line breaks become one space", () => {
    const text = `${filler(INPUT_CHAR_LIMIT - 20)}one\t\ttwo\nthree\r\nfour five six seven eight nine ten`;
    expect(scanTail(text)).not.toMatch(/[\t\n\r]/);
    expect(scanTail(text)).not.toContain("  ");
  });

  it("Chinese: no space in the last 30 characters, so the last 12 characters", () => {
    const text = "我".repeat(INPUT_CHAR_LIMIT - 20) + "第一个研究问题是书桌应该多高才适合学生写作业再往后是别的";
    expect(scanTail(text)).toBe("…书桌应该多高才适合学生写");
  });

  // The closing review (A2 fix round 1) found nothing tying the quote to the cut the scan route really
  // makes (truncateInput, lib/limits.ts): scanTail cuts on its own. The quote must be the end of exactly the
  // text the route keeps, whitespace folded, less the lone half of a pair that the route keeps and the quote
  // drops (half a character cannot be shown).
  it("quotes the end of exactly the text the scan route keeps", () => {
    const texts = [
      `${filler(INPUT_CHAR_LIMIT - 38)}first research question: how high is the desk in\tcentimetres for each pupil`,
      "我".repeat(INPUT_CHAR_LIMIT - 20) + "第一个研究问题是书桌应该多高才适合学生写作业再往后是别的",
      `${filler(INPUT_CHAR_LIMIT - 20)}one\t\ttwo\nthree\r\nfour five six seven eight nine ten`,
      `${"b".repeat(INPUT_CHAR_LIMIT - 1)}😀 and more text after the cut`,
    ];
    for (const text of texts) {
      const kept = truncateInput(text).text.replace(/[\ud800-\udbff]$/, "");
      const flat = kept.replace(/\s+/g, " ").trimEnd();
      const quoted = scanTail(text).slice(1);
      expect(flat.endsWith(quoted), quoted).toBe(true);
    }
  });

  it("a cut through a surrogate pair drops the lone half", () => {
    const text = `${"b".repeat(INPUT_CHAR_LIMIT - 1)}😀 and more text after the cut`;
    expect(text.charCodeAt(INPUT_CHAR_LIMIT - 1)).toBeGreaterThanOrEqual(0xd800);
    const tail = scanTail(text);
    expect(/[\ud800-\udbff](?![\udc00-\udfff])/.test(tail)).toBe(false);
    expect(tail).toBe(`…${"b".repeat(12)}`);
  });
});

describe("U14 · the paste screen's line", () => {
  const T = "Your paste is longer than 4,000 characters, so only the first 4,000 will be checked, up to “{tail}”.";
  it("exactly 4,000 characters: no line", () => {
    expect(truncationLine(T, "c".repeat(INPUT_CHAR_LIMIT))).toBeNull();
  });
  it("just over 4,000: the line, with the place it stops", () => {
    const draft = `${filler(INPUT_CHAR_LIMIT - 10)}stop here please`;
    expect(truncationLine(T, draft)).toBe(T.replace("{tail}", scanTail(draft)));
  });
  // Withdrawn in A2 fix round 1 (the line said the paste "will be checked" only up to the cut, while the
  // answer judge reads the whole draft). A2 fix round 2, L1: A2 declares batch 12's line for its 20,000
  // cap, which speaks of the scan only and quotes no tail; A1 declares none and keeps the shared line.
  it("A1 declares none; A2 declares its own line, with no {tail} in it", () => {
    for (const lang of ["en", "zh"] as const) {
      expect("truncationTemplate" in buildChrome(getContentPack("A1")!, lang)).toBe(false);
      const a2 = buildChrome(getContentPack("A2")!, lang).truncationTemplate;
      expect(a2).toBeTruthy();
      expect(a2).not.toContain("{tail}");
      expect(a2).toContain("20,000");
    }
  });
});
