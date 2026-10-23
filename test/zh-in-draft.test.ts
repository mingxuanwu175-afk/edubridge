import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { getContentPack, getUiCopy } from "@/content/registry";
import { buildChrome } from "@/lib/chrome";
import { chineseAnswerInDraft } from "@/lib/langmix";
import { runMockScan } from "@/lib/mock";
import { buildScanViewModel } from "@/lib/viewmodel";
import { buildSubmitReport } from "@/lib/submit";
import { SubmitReadiness } from "@/components/SubmitReadiness";
import type { PointStatus } from "@/lib/types";

/**
 * A2 fix round 1, U15: 小雨 answered in Chinese, inserted the answer into an
 * English draft and scanned again; the all-confirmed Summary said nothing more
 * about it. While a mostly-Chinese answer of the session still sits word for
 * word in a mostly-English draft, the all-confirmed block says so. Never in the
 * dialog. Test text only; no student's words.
 */

const ZH = "我会去问五个同学他们的书桌有多高";
// long enough to stay mostly English with the answer in it (lib/langmix.ts counts each Chinese character once)
const DRAFT_EN =
  "Research plan. I will measure five desks in my classroom with a tape measure to find out how high they are. " +
  "I will read reviews of desk lamps on two online shops to find out how bright they are and what buyers complain about. " +
  "First the measuring, then the reviews, because the size decides everything else.";

describe("U15 · when a Chinese answer is still in the draft", () => {
  it("a Chinese answer, word for word in an English draft", () => {
    expect(chineseAnswerInDraft([{ text: ZH }], `${DRAFT_EN}\n\n${ZH}`)).toBe(true);
    expect(chineseAnswerInDraft([{ text: `  ${ZH}\n` }], `${DRAFT_EN}\n\n${ZH}`)).toBe(true);
  });
  it("rewritten in English, or never inserted: no", () => {
    expect(chineseAnswerInDraft([{ text: ZH }], DRAFT_EN)).toBe(false);
  });
  it("a mostly Chinese draft, or an English answer: no", () => {
    expect(chineseAnswerInDraft([{ text: ZH }], `${ZH}。我还会去图书馆查书。`)).toBe(false);
    expect(chineseAnswerInDraft([{ text: "I will ask five classmates" }], `${DRAFT_EN} I will ask five classmates`)).toBe(false);
  });
});

describe("U15 · where it shows", () => {
  const ui = getUiCopy("en");
  const pack = getContentPack("A2")!;
  const view = buildScanViewModel(pack, ui, runMockScan(pack, "a draft", {}, "en"), "en");
  const allSatisfied = Object.fromEntries(view.rows.map((r) => [r.pointId, "satisfied" as PointStatus]));
  const note = buildChrome(pack, "en").zhInDraft!;
  const render = (statuses: Record<string, PointStatus>) =>
    renderToStaticMarkup(
      createElement(SubmitReadiness, {
        report: buildSubmitReport(view, ui, statuses, null, {}, { allClear: pack.feedback.all_clear!.en }),
        zhInDraftNote: note,
        mapHeading: "m", mapLegend: "l", openHeading: "o", copiedNote: "c", backLabel: "b",
        onPickGap: () => {}, onBack: () => {},
        draftLabel: "d", draftHint: "h", draftValue: "a draft", onDraftChange: () => {},
        insertLabel: "i", insertedNote: "n", copyEntryLabel: "e", tooLongNote: null,
        englishReminder: "r", copyFailedNote: "f", insertedKeys: [], onInserted: () => {},
        finalScanLabel: "s", onFinalScan: () => {}, scanning: false, scanningStages: ["1", "2", "3"], error: null,
      })
    );
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/'/g, "&#x27;").replace(/"/g, "&quot;");

  it("in the all-confirmed block", () => {
    expect(render(allSatisfied)).toContain(esc(note));
  });
  it("not while something is still open", () => {
    expect(render({})).not.toContain(esc(note));
  });
  it("A2 declares it; A1 carries no key", () => {
    expect(buildChrome(pack, "zh").zhInDraft).toBeTruthy();
    expect("zhInDraft" in buildChrome(getContentPack("A1")!, "en")).toBe(false);
  });
});
