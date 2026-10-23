import { describe, expect, it } from "vitest";
import { getContentPack, getUiCopy } from "@/content/registry";
import { runMockScan } from "@/lib/mock";
import { buildScanViewModel } from "@/lib/viewmodel";
import { buildSubmitReport } from "@/lib/submit";
import { clipForMap } from "@/lib/mapclip";
import type { PointStatus } from "@/lib/types";

/**
 * A2 fix round 1, U5: the Summary map clipped quotes at eight space-separated
 * words, so a long Chinese sentence (no spaces) came through whole and pushed
 * its box out. A mostly-Han text is now clipped at 24 characters. Test text
 * only; no student's words.
 */

const zhLong = "我会去图书馆找关于书桌高度的资料，再问五个同学平时写作业的时候桌子高不高";
const zh24 = "我会去图书馆找关于书桌高度的资料，再问五个同学平";

describe("U5 · clipping a map quote", () => {
  it("mostly Chinese: the first 24 characters and an ellipsis", () => {
    expect(Array.from(zhLong).length).toBeGreaterThan(24);
    expect(clipForMap(zhLong)).toBe(`${Array.from(zhLong).slice(0, 24).join("")}…`);
  });

  it("exactly 24 characters: unchanged", () => {
    expect(Array.from(zh24)).toHaveLength(24);
    expect(clipForMap(zh24)).toBe(zh24);
  });

  it("English: eight words, as before", () => {
    const en = "I will ask five classmates how high their desks are at home";
    expect(clipForMap(en)).toBe("I will ask five classmates how high their…");
    expect(clipForMap("I will ask five classmates.")).toBe("I will ask five classmates.");
  });

  it("mixed text goes by whichever script makes up most of it", () => {
    const mostlyEn = "I will look up desk heights in 图书馆 books and ask my classmates at school";
    expect(clipForMap(mostlyEn)).toBe("I will look up desk heights in 图书馆…");
    const mostlyZh = "我会用 Google 搜书桌高度的标准，还会去问学校里的五位老师和十个同学";
    const clipped = clipForMap(mostlyZh);
    expect(clipped.endsWith("…")).toBe(true);
    expect(Array.from(clipped.slice(0, -1))).toHaveLength(24);
  });
});

describe("U5 · the Summary map uses it", () => {
  it("a long Chinese quote on a confirmed row reaches the map clipped", () => {
    const pack = getContentPack("A2")!;
    const ui = getUiCopy("zh");
    const result = runMockScan(pack, "a draft", {}, "zh");
    const view = buildScanViewModel(pack, ui, result, "zh");
    const id = view.rows[0].pointId;
    const rows = view.rows.map((r) => (r.pointId === id ? { ...r, status: "satisfied" as const, evidenceQuote: zhLong } : r));
    const statuses: Record<string, PointStatus> = { [id]: "satisfied" };
    const report = buildSubmitReport({ ...view, rows }, ui, statuses, null);
    expect(report.map.nodes.find((n) => n.pointId === id)!.quote).toBe(clipForMap(zhLong));
  });
});
