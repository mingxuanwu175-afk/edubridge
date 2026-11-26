import { afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { getUiCopy } from "@/content/registry";
import { readDeckLayout } from "@/lib/pptx-layout/read";
import { runLayoutChecks } from "@/lib/pptx-layout/checks";
import { layoutDisplay } from "@/lib/pptx-layout/display";
import { box, deck, slide, unzip } from "./fixtures/pptx-layout-slides";

/**
 * F15 design §6, §7 L8: the whole check runs in the browser. At run time no network call of
 * any kind is made; in the source there is no fetch, no /api/ route, no beacon, no storage.
 * This is what makes the hint's "the file isn't uploaded" true.
 */

afterEach(() => vi.unstubAllGlobals());

describe("L8: no network, no storage", () => {
  it("a full run calls no fetch, XMLHttpRequest or sendBeacon", async () => {
    const fetch = vi.fn();
    const xhr = vi.fn();
    const beacon = vi.fn();
    vi.stubGlobal("fetch", fetch);
    vi.stubGlobal("XMLHttpRequest", xhr);
    vi.stubGlobal("navigator", { sendBeacon: beacon });
    const r = await readDeckLayout(deck([slide([box("tiny", [0, 0, 100, 100], { sz: 800 })])]), unzip, async () => {});
    expect(r.ok).toBe(true);
    if (r.ok) layoutDisplay(runLayoutChecks(r.deck), getUiCopy("en").input.pptx.layout, "en");
    expect(fetch).not.toHaveBeenCalled();
    expect(xhr).not.toHaveBeenCalled();
    expect(beacon).not.toHaveBeenCalled();
  });

  it("the source holds no network or storage call", () => {
    const root = process.cwd();
    const files = [...readdirSync(join(root, "lib", "pptx-layout")).map((f) => join(root, "lib", "pptx-layout", f)), join(root, "components", "PptxLayoutPanel.tsx")];
    expect(files.length).toBeGreaterThan(5);
    for (const f of files) {
      const src = readFileSync(f, "utf8");
      for (const banned of ["fetch(", "/api/", "sendBeacon", "XMLHttpRequest", "sessionStorage", "localStorage", "track("]) expect(src.includes(banned), `${f}: ${banned}`).toBe(false);
    }
  });

  it("the source check bites: the expression panel, which does call a route, is caught", () => {
    const src = readFileSync(join(process.cwd(), "components", "ExpressionPanel.tsx"), "utf8");
    expect(src.includes("fetch(") || src.includes("/api/")).toBe(true);
  });
});
