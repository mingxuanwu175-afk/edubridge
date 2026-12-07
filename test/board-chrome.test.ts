import { describe, expect, it } from "vitest";
import { getContentPack, type ContentPack } from "@/content/registry";
import { boardMetadata, buildChrome } from "@/lib/chrome";
import { getUiCopy } from "@/content/registry";
import { generateMetadata } from "@/app/page";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { runMockScan } from "@/lib/mock";
import { buildScanViewModel } from "@/lib/viewmodel";
import { buildSubmitReport } from "@/lib/submit";
import { ProgressChecklist } from "@/components/ProgressChecklist";
import { SubmitReadiness } from "@/components/SubmitReadiness";

/**
 * The page copy that follows the board (A2 code order, items 5, 6 and 7): each
 * board may declare its own lines in `display`; a board that does not (A1)
 * keeps exactly what it had. Fed A1's real pack and a synthetic one.
 */

/** A1's pack, deep-copied, with whichever optional display fields a test needs. */
function synthetic(fields: Record<string, string>): ContentPack {
  const p = structuredClone(getContentPack("A1")!);
  Object.assign(p.criterion.display, fields);
  return p;
}

describe("the tab title and page description (item 5)", () => {
  const search = (q: Record<string, string>) => ({ searchParams: Promise.resolve(q) });

  // Persona fix round 2026-12-04c, item 12: A1 declared neither, so its tab read "A1 Quick Check"
  // on the Chinese page too. It now declares the title in both languages (as A3 does) and still
  // no description, so the layout's description line stands.
  it("A1 declares its tab title in both languages and no description", async () => {
    expect(await generateMetadata(search({ board: "A1" }))).toMatchObject({ title: "EduBridge — A1 Quick Check", description: "Check what is missing from your design portfolio and develop your own answers." });
    expect(await generateMetadata(search({ board: "A1", lang: "zh" }))).toMatchObject({ title: "EduBridge — A1 快速检查", description: "检查设计作品集里的缺项，按问题自己补充。" });
    expect(boardMetadata(getContentPack("A1")!, "en")).toEqual({ title: "EduBridge — A1 Quick Check" });
  });

  it("the home page ('/', or a board id the registry does not know) is titled EduBridge with its own subtitle", async () => {
    expect(await generateMetadata(search({}))).toMatchObject({ title: "EduBridge", description: "Check what is missing from your design portfolio and develop your own answers." });
    expect(await generateMetadata(search({ lang: "zh" }))).toMatchObject({ title: "EduBridge", description: "检查设计作品集里的缺项，按问题自己补充。" });
    expect(await generateMetadata(search({ board: "XX" }))).toMatchObject({ title: "EduBridge", description: "Check what is missing from your design portfolio and develop your own answers." });
  });

  it("a board that declares them gets them, in the URL's language", () => {
    const p = synthetic({
      tab_title_en: "EduBridge: Z9",
      tab_title_zh: "EduBridge：Z9",
      page_description_en: "Checks Z9.",
      page_description_zh: "检查 Z9。",
    });
    expect(boardMetadata(p, "en")).toEqual({ title: "EduBridge: Z9", description: "Checks Z9." });
    expect(boardMetadata(p, "zh")).toEqual({ title: "EduBridge：Z9", description: "检查 Z9。" });
  });
});

describe("the three site-wide lines a board may replace (item 6)", () => {
  const three = (c: ReturnType<typeof buildChrome>) => [c.ui.input.genre_note, c.ui.selector.no_pack, c.ui.degraded.banner_body];

  it("a board that declares them gets its own, in both languages", () => {
    const p = synthetic({
      genre_note_en: "Z9 genre.",
      genre_note_zh: "Z9 体裁。",
      no_pack_en: "Z9 no pack.",
      no_pack_zh: "Z9 没有老师包。",
      degraded_note_en: "Z9 degraded.",
      degraded_note_zh: "Z9 降级。",
    });
    expect(three(buildChrome(p, "en"))).toEqual(["Z9 genre.", "Z9 no pack.", "Z9 degraded."]);
    expect(three(buildChrome(p, "zh"))).toEqual(["Z9 体裁。", "Z9 没有老师包。", "Z9 降级。"]);
  });

  it("A1 keeps the site-wide lines word for word, in both languages", () => {
    for (const lang of ["en", "zh"] as const) {
      const ui = getUiCopy(lang);
      expect(three(buildChrome(getContentPack("A1")!, lang))).toEqual([ui.input.genre_note, ui.selector.no_pack, ui.degraded.banner_body]);
    }
  });

  it("a board without them keeps the site-wide lines too", () => {
    const p = synthetic({});
    for (const lang of ["en", "zh"] as const) {
      const ui = getUiCopy(lang);
      expect(three(buildChrome(p, lang))).toEqual([ui.input.genre_note, ui.selector.no_pack, ui.degraded.banner_body]);
    }
  });
});

describe("the two standing lines: under the progress block and at the top of the Summary (item 7)", () => {
  const ui = getUiCopy("en");
  const COVER = "Z9: green is not the teacher's mark.";
  const LIMITS = "Z9: what this tool cannot see.";
  const view = buildScanViewModel(getContentPack("A1")!, ui, runMockScan(getContentPack("A1")!, "a draft about a lamp", {}, "en"), "en");
  const checklist = (extra: Record<string, unknown>) =>
    renderToStaticMarkup(
      createElement(ProgressChecklist, {
        rows: view.rows,
        satisfiedCount: view.satisfiedCount,
        totalCount: view.totalCount,
        progressLabel: "PROGRESS-LABEL",
        evidencePrefix: ui.checklist.evidence_prefix,
        evidencePrefixAnswer: ui.checklist.evidence_prefix_answer,
        skippedAction: ui.checklist.skipped_action,
        activePointId: null,
        animateReveal: false,
        subElementLegend: "DOT-LEGEND",
        ...extra,
      })
    );
  const summary = (extra: Record<string, unknown>) => {
    const report = buildSubmitReport(view, ui, {}, null, {}, { allClear: null });
    return renderToStaticMarkup(
      createElement(SubmitReadiness, {
        report,
        mapHeading: "m", mapLegend: "l", openHeading: "o", copiedNote: "c", backLabel: "b",
        onPickGap: () => {}, onBack: () => {},
        draftLabel: "d", draftHint: "h", draftValue: "a draft", onDraftChange: () => {},
        insertLabel: "i", insertedNote: "n", copyEntryLabel: "e", tooLongNote: null,
        englishReminder: "r", copyFailedNote: "f", insertedKeys: [], onInserted: () => {},
        finalScanLabel: "s", onFinalScan: () => {}, scanning: false, scanningStages: ["1", "2", "3"], error: null,
        ...extra,
      })
    );
  };

  it("a board that has them: both lines, after the progress block and before the dot legend", () => {
    const html = checklist({ coverageNote: COVER, limitsNote: LIMITS });
    expect(html).toContain(COVER.replace(/'/g, "&#x27;"));
    expect(html).toContain(LIMITS);
    expect(html.indexOf(LIMITS)).toBeGreaterThan(html.indexOf("PROGRESS-LABEL"));
    expect(html.indexOf(LIMITS)).toBeLessThan(html.indexOf("DOT-LEGEND"));
  });

  it("with the teacher's bar beside the official one: after both bars, never inside a column", () => {
    const html = checklist({ coverageNote: COVER, limitsNote: LIMITS, teacherProgressValue: { met: 1, total: 7 }, teacherProgressLabel: "TEACHER-LABEL" });
    // the teacher's bar is the right-hand column: the lines come after it, so after the whole row
    expect(html.indexOf(LIMITS)).toBeGreaterThan(html.indexOf("TEACHER-LABEL"));
    const grid = html.indexOf('class="grid grid-cols-2');
    const left = html.slice(grid, html.indexOf("TEACHER-LABEL"));
    expect(left).not.toContain(LIMITS);
  });

  it("at the top of the Summary, above its headline, and while a scan runs too", () => {
    for (const scanning of [false, true]) {
      const html = summary({ coverageNote: COVER, limitsNote: LIMITS, scanning });
      expect(html).toContain(LIMITS);
      const h2 = html.indexOf("</h2>");
      expect(html.indexOf(LIMITS)).toBeGreaterThan(h2);
    }
    const html = summary({ coverageNote: COVER, limitsNote: LIMITS });
    // above the headline zone (the "start with …" line when the page is not all green)
    const report = buildSubmitReport(view, ui, {}, null, {}, { allClear: null });
    expect(report.strongerLine).toBeTruthy();
    expect(html.indexOf(LIMITS)).toBeLessThan(html.indexOf(report.strongerLine!.slice(0, 20)));
  });

  it("A1 has neither: buildChrome gives null, and both places render as before", () => {
    for (const lang of ["en", "zh"] as const) {
      const c = buildChrome(getContentPack("A1")!, lang);
      expect(c.coverageNote).toBeNull();
      expect(c.limitsNote).toBeNull();
    }
    expect(checklist({ coverageNote: null, limitsNote: null })).toBe(checklist({}));
    expect(summary({ coverageNote: null, limitsNote: null })).toBe(summary({}));
  });

  it("the all-green dialog never receives them", () => {
    const src = readFileSync("components/QuickCheckScreen.tsx", "utf8");
    const dialog = src.slice(src.indexOf("<CelebrationDialog"), src.indexOf("/>", src.indexOf("<CelebrationDialog")));
    expect(dialog).not.toMatch(/coverageNote|limitsNote/);
  });
});
