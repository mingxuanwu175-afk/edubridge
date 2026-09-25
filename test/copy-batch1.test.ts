import { describe, expect, it } from "vitest";
import { getContentPack, getUiCopy } from "@/content/registry";

/**
 * Copy batch 1 (docs/copy_batches_zh.md, approved 2026-09-25) states the
 * threshold in words: "草稿不够 25 个字（英文 25 个词）". The number is only
 * true while it equals the threshold the scan and the teacher check both use
 * (lib/ai/teacher.ts counts the way the scan counts, Chinese by character), so
 * the batch asks for this pin.
 */
describe("the teacher too-short line names the real threshold", () => {
  const threshold = getContentPack("A1")!.criterion.detection_policy.short_input_bypass.token_threshold;

  it("every number in it is the short-input threshold, and it names it twice (字 and 词)", () => {
    const line = getUiCopy("zh").teacher.too_short;
    const numbers = (line.match(/\d+/g) ?? []).map(Number);
    expect(numbers).toEqual([threshold, threshold]);
    expect(line).toContain(`${threshold} 个字`);
    expect(line).toContain(`${threshold} 个词`);
  });

  it("the English line names it too (copy batch 1, English)", () => {
    const line = getUiCopy("en").teacher.too_short;
    expect((line.match(/\d+/g) ?? []).map(Number)).toEqual([threshold]);
    expect(line).toContain(`${threshold} words`);
  });
});
