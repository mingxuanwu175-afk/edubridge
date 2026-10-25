import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { getContentPack, getUiCopy } from "@/content/registry";
import { buildChrome } from "@/lib/chrome";
import { answerNeedsEnglishReminder, chineseAnswerInDraft } from "@/lib/langmix";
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

  // The closing review (A2 fix round 1) found the inserted answers counted against the very share they
  // must pass: a 120-word English draft with two inserted answers of 45 and 44 Chinese characters came out
  // 0.59 English, under 0.6, and the reminder did not show. The draft's own language is now judged without
  // those answers.
  const ZH_A = "我会去问五个同学他们书桌的高度，再量一量他们写作业时手肘离桌面有多远，最后把结果整理成一张表格。";
  const ZH_B = "我还会在网上读两家商店里台灯的买家评价，看看大家最常抱怨台灯哪里不好用，再决定灯要多亮才合适。";
  it("a short English draft with two Chinese answers inserted: still yes", () => {
    const en120 = Array.from({ length: 120 }, (_, i) => `word${i}`).join(" ");
    expect(chineseAnswerInDraft([{ text: ZH_A }, { text: ZH_B }], `${en120}\n\n${ZH_A}\n\n${ZH_B}`)).toBe(true);
  });
  it("a draft that is nothing but the Chinese answer: no", () => {
    expect(chineseAnswerInDraft([{ text: ZH_A }], ZH_A)).toBe(false);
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

/**
 * A2 fix round 2, V10 (R31): the same dilution, under each answer on the
 * Summary. The reminder judged the draft with the inserted Chinese answers
 * counted in, so two inserted answers hid the reminder under both of them.
 * Given the session's listed answers, it now leaves out the Chinese ones that
 * sit word for word in the draft before it judges the draft's language.
 */
describe("V10 · the reminder under each answer", () => {
  const ZH_A = "我会去问五个同学他们书桌的高度，再量一量他们写作业时手肘离桌面有多远，最后把结果整理成一张表格。";
  const ZH_B = "我还会在网上读两家商店里台灯的买家评价，看看大家最常抱怨台灯哪里不好用，再决定灯要多亮才合适。";
  const en120 = Array.from({ length: 120 }, (_, i) => `word${i}`).join(" ");
  const draft = `${en120}\n\n${ZH_A}\n\n${ZH_B}`;

  it("two Chinese answers inserted in a 120-word English draft: the reminder shows under each", () => {
    expect(answerNeedsEnglishReminder(ZH_A, draft, [ZH_A, ZH_B])).toBe(true);
    expect(answerNeedsEnglishReminder(ZH_B, draft, [ZH_A, ZH_B])).toBe(true);
  });
  it("without the listed answers it judges as before (the case the fix is for)", () => {
    expect(answerNeedsEnglishReminder(ZH_A, draft)).toBe(false);
  });
  it("answers not in the draft are not taken out; an English answer never gets the reminder", () => {
    expect(answerNeedsEnglishReminder(ZH_A, en120, [ZH_A, ZH_B])).toBe(true);
    expect(answerNeedsEnglishReminder("I will measure five desks", draft, [ZH_A, ZH_B])).toBe(false);
  });
  it("a draft that is mostly Chinese on its own: no reminder", () => {
    const zhDraft = `${ZH_A}\n\n研究计划：我会测量书桌，再读网上的评价，先测量后阅读。`;
    expect(answerNeedsEnglishReminder(ZH_A, zhDraft, [ZH_A])).toBe(false);
  });

  it("on the Summary: under each of the two listed answers", () => {
    const ui = getUiCopy("en");
    const pack = getContentPack("A2")!;
    const view = buildScanViewModel(pack, ui, runMockScan(pack, "a draft", {}, "en"), "en");
    const answers = {
      secondary: [
        { questionId: "A2.secondary.q01", text: ZH_A, span: ZH_A, at: "2026-10-26T00:00:00.000Z" },
        { questionId: "A2.secondary.q02", text: ZH_B, span: ZH_B, at: "2026-10-26T00:00:01.000Z" },
      ],
    };
    const html = renderToStaticMarkup(
      createElement(SubmitReadiness, {
        report: buildSubmitReport(view, ui, {}, null, answers),
        zhInDraftNote: null,
        mapHeading: "m", mapLegend: "l", openHeading: "o", copiedNote: "c", backLabel: "b",
        onPickGap: () => {}, onBack: () => {},
        draftLabel: "d", draftHint: "h", draftValue: draft, onDraftChange: () => {},
        insertLabel: "i", insertedNote: "n", copyEntryLabel: "e", tooLongNote: null,
        englishReminder: "REMIND-EN", copyFailedNote: "f", insertedKeys: [], onInserted: () => {},
        finalScanLabel: "s", onFinalScan: () => {}, scanning: false, scanningStages: ["1", "2", "3"], error: null,
      })
    );
    expect(html.split("REMIND-EN").length - 1).toBe(2);
  });
});
