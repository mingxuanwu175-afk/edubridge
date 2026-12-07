import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { getContentPack, getUiCopy } from "@/content/registry";
import { buildChrome } from "@/lib/chrome";
import { buildHomeChrome } from "@/lib/home-chrome";
import { mainPanel } from "@/lib/screens";
import { QuickCheckScreen } from "@/components/QuickCheckScreen";

/**
 * A2 fix round 1, U8: the page used to start from the reducer's empty state, so
 * the server's HTML and the first frame were an empty paste screen; a saved
 * session replaced it only after the mount effect ran (switching boards is a
 * whole-page load). Until the restore check has run, the main panel is now an
 * empty placeholder. The header and the integrity notice render as before
 * (red line 4: the notice is never removed).
 */

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");

describe("U8 · which main panel to draw", () => {
  it("before the restore check: a placeholder, whatever the reducer holds", () => {
    expect(mainPanel(false, "input", "input")).toBe("placeholder");
    expect(mainPanel(false, "reviewing", "input")).toBe("placeholder");
    expect(mainPanel(false, "submitReport", "summary")).toBe("placeholder");
  });
  it("after it: the entry screen or the workbench, as before", () => {
    expect(mainPanel(true, "input", "input")).toBe("entry");
    expect(mainPanel(true, "scanning", "input")).toBe("entry");
    expect(mainPanel(true, "scanning", "summary")).toBe("workbench");
    expect(mainPanel(true, "reviewing", "input")).toBe("workbench");
    expect(mainPanel(true, "submitReport", "summary")).toBe("workbench");
  });
});

describe("U8 · the first frame, before any effect has run", () => {
  for (const board of ["A1", "A2", "A3", "A4", "B1", "B2", "B3", "B4", "C1", "C4", "D1", "D2", "D3", "D4"]) {
    it(`${board}: no empty paste box; the title and the integrity notice are there`, () => {
      const pack = getContentPack(board)!;
      const chrome = { en: buildChrome(pack, "en"), zh: buildChrome(pack, "zh") };
      const html = renderToStaticMarkup(
        createElement(QuickCheckScreen, {
          navigation: buildHomeChrome(),
          criterionId: pack.criterion.criterion_id,
          contentVersion: pack.criterion.content_version,
          lang: "en",
          chrome,
        })
      );
      expect(html).not.toContain('id="draft"');
      expect(html).toContain("data-restore-placeholder");
      expect(html).toContain(esc(chrome.en.title));
      expect(html).toContain(esc(getUiCopy("en").integrity.title));
    });
  }
});
