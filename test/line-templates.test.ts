import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { getContentPack, getUiCopy } from "@/content/registry";
import { runMockScan } from "@/lib/mock";
import { buildScanViewModel } from "@/lib/viewmodel";
import { ProgressChecklist } from "@/components/ProgressChecklist";
import { EvidenceLine } from "@/components/EvidenceLine";
import { DeltaStrip } from "@/components/DeltaStrip";
import type { AnalysisResult } from "@/lib/types";

/**
 * A2 fix round 2, V8 (R26): the quote's caption and the two "since last scan"
 * strips put a hard-coded space after their label, so Chinese read
 * 「来自你的草稿： “…”」. The space now lives in the copy templates
 * (checklist.evidence_line_template, checklist.delta_line_template): none in
 * Chinese, as before in English. Both boards share these lines.
 */

const QUOTE = "I will measure ten desks in my classroom";

function satisfiedRowHtml(lang: "en" | "zh", board: "A1" | "A2" | "A3" | "A4" | "B1" | "B2" | "B3" | "B4" | "C1" | "C4" | "D1" | "D2" | "D3" | "D4" = "A2") {
  const pack = getContentPack(board)!;
  const ui = getUiCopy(lang);
  const result: AnalysisResult = structuredClone(runMockScan(pack, QUOTE, {}, lang));
  const a = result.assessments[0];
  a.status = "satisfied";
  a.evidenceQuote = QUOTE;
  const v = buildScanViewModel(pack, ui, result, lang);
  return renderToStaticMarkup(
    createElement(ProgressChecklist, {
      rows: v.rows.slice(0, 1),
      satisfiedCount: 1,
      totalCount: 1,
      progressLabel: "P",
      evidencePrefix: ui.checklist.evidence_prefix,
      evidencePrefixAnswer: ui.checklist.evidence_prefix_answer,
      evidenceLineTemplate: ui.checklist.evidence_line_template,
      skippedAction: ui.checklist.skipped_action,
      activePointId: null,
      animateReveal: false,
      onPick: () => {},
      coverageNote: null,
      limitsNote: null,
    })
  );
}

describe("the quote caption (A2 fix round 2, V8)", () => {
  it("Chinese: no space between the caption and the quote, on both boards", () => {
    for (const board of ["A1", "A2", "A3", "A4", "B1", "B2", "B3", "B4", "C1", "C4", "D1", "D2", "D3", "D4"] as const) {
      const html = satisfiedRowHtml("zh", board);
      expect(html).toContain(`${getUiCopy("zh").checklist.evidence_prefix}<mark`);
      expect(html).not.toContain(`${getUiCopy("zh").checklist.evidence_prefix} <mark`);
    }
  });
  it("English: the space stays", () => {
    expect(satisfiedRowHtml("en")).toContain(`${getUiCopy("en").checklist.evidence_prefix} <mark`);
  });
  it("the caption line the teacher layer reuses, from the same template", () => {
    const zh = renderToStaticMarkup(createElement(EvidenceLine, { template: getUiCopy("zh").checklist.evidence_line_template, label: "来自你的回答：", quote: "问五个同学", markClassName: "m" }));
    expect(zh).toBe('来自你的回答：<mark class="m">“问五个同学”</mark>');
    const en = renderToStaticMarkup(createElement(EvidenceLine, { template: getUiCopy("en").checklist.evidence_line_template, label: "From your answer:", quote: "ask five", markClassName: "m" }));
    expect(en).toBe('From your answer: <mark class="m">“ask five”</mark>');
  });
});

describe("the since-last-scan strips (A2 fix round 2, V8)", () => {
  const strip = (lang: "en" | "zh") => {
    const ui = getUiCopy(lang);
    return renderToStaticMarkup(
      createElement(DeltaStrip, {
        template: ui.checklist.delta_line_template,
        newlyPrefix: ui.checklist.delta_newly_complete_prefix,
        downgradedPrefix: ui.checklist.delta_downgraded_prefix,
        newlyComplete: ["A", "B"],
        downgraded: ["C"],
        remaining: "R",
      })
    );
  };
  it("Chinese: no space after either label", () => {
    const ui = getUiCopy("zh");
    const html = strip("zh");
    expect(html).toContain(`${ui.checklist.delta_newly_complete_prefix}<span class="font-medium">A · B</span>`);
    expect(html).toContain(`${ui.checklist.delta_downgraded_prefix}<span class="font-medium">C</span>`);
  });
  it("English: the space stays", () => {
    const ui = getUiCopy("en");
    const html = strip("en");
    expect(html).toContain(`${ui.checklist.delta_newly_complete_prefix} <span class="font-medium">A · B</span>`);
    expect(html).toContain(`${ui.checklist.delta_downgraded_prefix} <span class="font-medium">C</span>`);
  });
  it("a strip with nothing in it draws no line", () => {
    const ui = getUiCopy("en");
    const html = renderToStaticMarkup(
      createElement(DeltaStrip, { template: ui.checklist.delta_line_template, newlyPrefix: "N", downgradedPrefix: "D", newlyComplete: [], downgraded: ["C"], remaining: "R" })
    );
    expect(html).not.toContain("N");
    expect(html).toContain("D <span");
  });
});
