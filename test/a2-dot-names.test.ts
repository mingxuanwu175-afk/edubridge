import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { getContentPack, getUiCopy } from "@/content/registry";
import { buildChrome } from "@/lib/chrome";
import { runMockScan } from "@/lib/mock";
import { buildScanViewModel } from "@/lib/viewmodel";
import { buildSubmitReport } from "@/lib/submit";
import { ProgressChecklist } from "@/components/ProgressChecklist";
import { SubmitReadiness } from "@/components/SubmitReadiness";
import type { AnalysisResult } from "@/lib/types";

/**
 * A2 fix round 1, U16: on A2 each checklist dot is followed by its name in
 * small text (the dot labels already authorised to land), because six testers
 * of seven could not tell what the dots meant and the name rode only on a
 * hover title a phone never shows. The title and the screen-reader label stay.
 * A2's map draws its solid dots in the checklist's green. A1 sets no switch and
 * renders as before.
 */

const ui = getUiCopy("en");
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");

function view(board: "A1" | "A2") {
  const pack = getContentPack(board)!;
  const result: AnalysisResult = structuredClone(runMockScan(pack, "a draft about a desk lamp and the research for it", {}, "en"));
  for (const a of result.assessments) {
    const cp = pack.criterion.checkpoints.find((c) => c.id === a.pointId)!;
    a.status = "uncertain";
    a.subElements = Object.fromEntries((cp.sub_elements ?? []).map((s, i) => [s.id, i === 0 ? "present" : "absent"]));
  }
  return buildScanViewModel(pack, ui, result, "en");
}

const checklist = (board: "A1" | "A2", dotNames?: true) => {
  const v = view(board);
  return {
    v,
    html: renderToStaticMarkup(
      createElement(ProgressChecklist, {
        rows: v.rows,
        satisfiedCount: v.satisfiedCount,
        totalCount: v.totalCount,
        progressLabel: "P",
        evidencePrefix: ui.checklist.evidence_prefix,
        evidencePrefixAnswer: ui.checklist.evidence_prefix_answer,
        skippedAction: ui.checklist.skipped_action,
        activePointId: null,
        animateReveal: false,
        subElementLegend: "L",
        ...(dotNames ? { dotNames } : {}),
      })
    ),
  };
};

const summary = (board: "A1" | "A2", dotNames?: true) => {
  const v = view(board);
  const report = buildSubmitReport(v, ui, {}, null, {}, { allClear: null });
  return renderToStaticMarkup(
    createElement(SubmitReadiness, {
      report,
      mapHeading: "m", mapLegend: "l", openHeading: "o", copiedNote: "c", backLabel: "b",
      onPickGap: () => {}, onBack: () => {},
      draftLabel: "d", draftHint: "h", draftValue: "a draft", onDraftChange: () => {},
      insertLabel: "i", insertedNote: "n", copyEntryLabel: "e", tooLongNote: null,
      englishReminder: "r", copyFailedNote: "f", insertedKeys: [], onInserted: () => {},
      finalScanLabel: "s", onFinalScan: () => {}, scanning: false, scanningStages: ["1", "2", "3"], error: null,
      ...(dotNames ? { dotNames } : {}),
    })
  );
};

describe("U16 · the switch reaches the page through the chrome", () => {
  it("A2 declares it; A1 carries no key", () => {
    expect(buildChrome(getContentPack("A2")!, "en").dotNames).toBe(true);
    expect(buildChrome(getContentPack("A2")!, "zh").dotNames).toBe(true);
    expect("dotNames" in buildChrome(getContentPack("A1")!, "en")).toBe(false);
  });
});

describe("U16 · the checklist names each dot on A2", () => {
  it("with the switch: every dot's name is written after it, and its title and label stay", () => {
    const { v, html } = checklist("A2", true);
    for (const se of v.rows.flatMap((r) => r.subElements)) {
      expect(html).toContain(`>${esc(se.label)}<`);
      expect(html).toContain(`title="${esc(se.label)}"`);
      expect(html).toContain(`aria-label="${esc(se.label)}"`);
    }
  });

  it("without it (A1): names only in the title and the label, as before", () => {
    const { v, html } = checklist("A1");
    for (const se of v.rows.flatMap((r) => r.subElements)) {
      expect(html).not.toContain(`>${esc(se.label)}<`);
      expect(html).toContain(`title="${esc(se.label)}"`);
    }
  });
});

describe("U16 · the map's solid dots in the checklist's green on A2", () => {
  it("with the switch: green", () => {
    const html = summary("A2", true);
    expect(html).toContain("h-1.5 w-1.5 rounded-full bg-green-600");
    expect(html).not.toContain("h-1.5 w-1.5 rounded-full bg-neutral-700");
  });
  it("without it: dark grey, as before", () => {
    const html = summary("A1");
    expect(html).toContain("h-1.5 w-1.5 rounded-full bg-neutral-700");
    expect(html).not.toContain("h-1.5 w-1.5 rounded-full bg-green-600");
  });
});
