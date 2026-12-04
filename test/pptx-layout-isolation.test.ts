import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { readPptx, tickedText } from "@/lib/pptx";
import { readDeckLayout } from "@/lib/pptx-layout/read";
import { runLayoutChecks } from "@/lib/pptx-layout/checks";
import { box, bullets, deck, para, run, slide, sp } from "./fixtures/pptx-layout-slides";

/**
 * F15 design §7 L9: the layout check changes nothing that goes into a judgment. The text a
 * student puts in the box comes from lib/pptx.ts alone, and reading the layout neither
 * changes the bytes nor what readPptx returns; and nothing on the scan, answer or portfolio
 * path imports the layout code, so its result cannot reach a request body. (Since the persona
 * fix round of 2026-12-04b the portfolio page's hook keeps a finished result for the visit under
 * a key of its own; it imports only the result's type and schema from lib/types, and
 * test/fixround-persona1204b.test.ts pins that the result is in no snapshot and no request.)
 */

const IMPORTS_LAYOUT = /(from\s+|import\(\s*)["'][^"']*(pptx-layout|PptxLayoutPanel)[^"']*["']/;

const bytes = () =>
  deck([
    slide([sp([para(run("Design brief", { sz: 3600 }))], { ph: { type: "title" } }), box("The user is a G9 student.", [0, 0, 100, 100], { sz: 900 })]),
    slide([sp(bullets(10, { pPr: '<a:buChar char="•"/>' }))]),
  ]);

describe("L9: the judgment's input is untouched", () => {
  it("readPptx and tickedText give the same before and after a layout run on the same bytes", async () => {
    const b = bytes();
    const copy = b.slice();
    const before = await readPptx(b, async (d, o) => (await import("fflate")).unzipSync(d, o));
    const layout = await readDeckLayout(b, async (d, o) => (await import("fflate")).unzipSync(d, o), async () => {});
    expect(layout.ok && runLayoutChecks(layout.deck).length).toBeGreaterThan(0);
    const after = await readPptx(b, async (d, o) => (await import("fflate")).unzipSync(d, o));
    expect(after).toEqual(before);
    expect(b).toEqual(copy);
    if (!before.ok || !after.ok) throw new Error("fixture did not read");
    const all = new Set(before.slides.map((s) => s.position));
    expect(tickedText(after.slides, all)).toBe(tickedText(before.slides, all));
  });

  it("the import check bites on a static and a dynamic import, and not on a comment", () => {
    expect(IMPORTS_LAYOUT.test('import { runLayoutChecks } from "@/lib/pptx-layout/checks";')).toBe(true);
    expect(IMPORTS_LAYOUT.test('const m = await import("../pptx-layout/read");')).toBe(true);
    expect(IMPORTS_LAYOUT.test('import { PptxLayoutPanel } from "./PptxLayoutPanel";')).toBe(true);
    expect(IMPORTS_LAYOUT.test("// see test/pptx-layout-display.test.ts")).toBe(false);
  });

  it("only the panel and its own tests import the layout code", () => {
    const root = process.cwd();
    const allowed = new Set(["components/PptxLayoutPanel.tsx", "components/PptxPicker.tsx", "components/PortfolioScreen.tsx"]);
    const seen: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const p = join(dir, name);
        if (statSync(p).isDirectory()) walk(p);
        else if (/\.(ts|tsx)$/.test(name)) {
          const rel = relative(root, p).replace(/\\/g, "/");
          if (rel.startsWith("lib/pptx-layout/")) continue;
          const src = readFileSync(p, "utf8");
          if (IMPORTS_LAYOUT.test(src) && !allowed.has(rel)) seen.push(rel);
        }
      }
    };
    for (const d of ["app", "components", "hooks", "lib"]) walk(join(root, d));
    expect(seen).toEqual([]);
  });
});
