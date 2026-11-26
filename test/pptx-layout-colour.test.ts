import { describe, expect, it } from "vitest";
import { contrast, luminance, normHex, quantise } from "@/lib/pptx-layout/colour";

/** F15 design §7 L4: WCAG 2.2 relative luminance and contrast. */

describe("contrast", () => {
  it("black on white is 21:1", () => {
    expect(contrast("#000000", "#FFFFFF")).toBeCloseTo(21, 5);
    expect(contrast("#FFFFFF", "#000000")).toBeCloseTo(21, 5);
  });
  it("the common WCAG boundary pair: #777777 is under 4.5 on white, #767676 is over", () => {
    expect(contrast("#777777", "#FFFFFF")).toBeLessThan(4.5);
    expect(contrast("#777777", "#FFFFFF")).toBeCloseTo(4.48, 2);
    expect(contrast("#767676", "#FFFFFF")).toBeGreaterThan(4.5);
    expect(contrast("#767676", "#FFFFFF")).toBeCloseTo(4.54, 2);
  });
  it("the 0.04045 threshold: 10/255 is linear, 11/255 is on the curve", () => {
    // 10/255 = 0.0392 (≤ 0.04045): s / 12.92
    expect(luminance("#0A0A0A")).toBeCloseTo(10 / 255 / 12.92, 8);
    // 11/255 = 0.0431 (> 0.04045): ((s + 0.055) / 1.055) ^ 2.4
    expect(luminance("#0B0B0B")).toBeCloseTo(((11 / 255 + 0.055) / 1.055) ** 2.4, 8);
  });
});

describe("hex and quantising", () => {
  it("normalises and refuses what is not six hex digits", () => {
    expect(normHex("a0a0a0")).toBe("#A0A0A0");
    expect(normHex("#FFF")).toBeNull();
    expect(normHex("red")).toBeNull();
    expect(normHex(undefined)).toBeNull();
  });
  it("#333333 and #343434 are one colour; #333333 and #444444 are two", () => {
    expect(quantise("#333333")).toBe(quantise("#343434"));
    expect(quantise("#333333")).not.toBe(quantise("#444444"));
  });
});
