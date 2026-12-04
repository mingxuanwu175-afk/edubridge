import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { getContentPack, getUiCopy } from "@/content/registry";
import { boardMetadata, buildChrome } from "@/lib/chrome";
import { FixNextCard } from "@/components/FixNextCard";
import { runMockScan } from "@/lib/mock";
import { buildScanViewModel } from "@/lib/viewmodel";
import { buildSubmitReport } from "@/lib/submit";
import { allDoneCopy } from "@/lib/alldone";

/**
 * Persona fix round 2026-12-04, third run (D3, A3, A2; the architect's order v1), items 4 to 13:
 * nothing here touches a judgment. Items 1 to 3 were diagnosed only (the ledger).
 */

const screen = readFileSync("components/QuickCheckScreen.tsx", "utf8");
const summary = readFileSync("components/SubmitReadiness.tsx", "utf8");

describe("item 4: after an insert the scan button is brought on screen", () => {
  it("the row that holds it is scrolled into view after the box", () => {
    expect(summary).toMatch(/el\.scrollIntoView\(\{ block: "nearest" \}\);[\s\S]{0,400}scanRowRef\.current\?\.scrollIntoView\(\{ block: "nearest" \}\)/);
    expect(summary).toMatch(/<div ref=\{scanRowRef\}[^>]*>\s*<button\s+type="button"\s+onClick=\{onFinalScan\}/);
  });
});

describe("item 5: the confirmation's button says what it does; 'Start here' is the first card's label", () => {
  it("'Answer the next question' when a question is waiting, 'Back to the checklist' otherwise", () => {
    expect(screen).toContain("continueLabel={active.priority !== null && active.question !== null && !activeParked ? ui.revise.try_next : ui.confirmation.continue_button}");
    expect(getUiCopy("en").revise.try_next).toBe("Answer the next question");
    expect(getUiCopy("en").confirmation.continue_button).toBe("Back to the checklist");
  });
  it("the label is passed only before any answer and before the student has moved", () => {
    expect(screen).toContain("const startHere = state.generationAttempts.length === 0 && !studentMoved ? ui.fixnext.recommend_label : null;");
    expect(screen.match(/recommendLabel=\{startHere\}/g)).toHaveLength(3);
    expect(screen).not.toContain("recommendLabel={ui.fixnext.recommend_label}");
  });
  it("a card given no label draws none, and a card given one draws it", () => {
    const props = {
      priority: { pointId: "p", name: "Research Questions", why: "why", estimatedMinutes: 2 },
      question: null,
      whyLabel: "Why",
      whyLineTemplate: "{label}: {why}",
      questionLabel: "One question at a time",
      inAnswerLabel: "Your answer should include:",
      inAnswerLineTemplate: "{label} {items}",
      answerPlaceholder: "",
      fixButtonText: "Check",
      chooseDifferentLabel: "Other",
      skipLabel: "Skip",
      reviseAction: "Revise",
      studentMoved: true,
      answerDraft: "",
      busy: false,
      onAnswerChange: () => {},
      onSubmit: () => {},
      onEditDraft: () => {},
    };
    const without = renderToStaticMarkup(createElement(FixNextCard, { ...props, recommendLabel: null } as never));
    const withLabel = renderToStaticMarkup(createElement(FixNextCard, { ...props, recommendLabel: "Start here" } as never));
    expect(without).not.toContain("Start here");
    expect(without).toContain("Research Questions");
    expect(withLabel).toContain("Start here");
  });
});

describe("item 6: the portfolio's finished run says the check is done, not that the work is", () => {
  it("'Checked.' in front of the sentence's approved second half", () => {
    expect(getUiCopy("en").portfolio.all_done).toBe("Checked. Open each part to see its results and answer its questions.");
    expect(getUiCopy("zh").portfolio.all_done.startsWith("查完了。")).toBe(true);
  });
});

describe("item 7: a Summary the student opens starts from its top", () => {
  it("opening it marks the press, and the phase change scrolls the page's main to its start", () => {
    expect(screen).toMatch(/summaryPressed\.current = true;\s*dispatch\(\{ type: "OPEN_SUBMIT" \}\)/);
    expect(screen).toMatch(/state\.phase === "submitReport" && summaryPressed\.current\) \{\s*summaryPressed\.current = false;\s*mainRef\.current\?\.scrollIntoView\(\{ block: "start" \}\)/);
  });
});

describe("item 8: every row green, some from answers not in the draft", () => {
  it("the line, in both languages", () => {
    expect(getUiCopy("en").all_green.answers_note).toBe("Some ticks came from your answers, not your draft. Put those answers into your draft before you hand it in.");
    expect(getUiCopy("zh").all_green.answers_note).toBe("有几个勾来自你的回答，不是草稿。交作业前，把这些回答放进草稿。");
  });
  it("is drawn only when a tick really stands on an answer and every row is confirmed, with the way into the Summary", () => {
    expect(screen).toMatch(/const answersLineShown =\s*answersPending && view !== null && state\.phase !== "submitReport" && view\.rows\.every\(\(r\) => \(state\.statuses\[r\.pointId\] \?\? r\.status\) === "satisfied"\);/);
    expect(screen).toMatch(/\{answersLineShown && \(\s*<div data-answers-not-in-draft/);
    // the all-done card does not say the same thing on the same screen (the architect's ruling)
    expect(screen).toContain("answersPending: answersPending && !answersLineShown,");
    expect(screen).toMatch(/\{ui\.all_green\.answers_note\}<\/p>\s*<button type="button" onClick=\{openSummary\}/);
    // answersPending is read off the rows: satisfied, with the evidence from an answer
    expect(screen).toMatch(/const answersPending =[\s\S]{0,200}=== "satisfied" && r\.evidenceSource === "answer"/);
  });
});

describe("item 9: Start over sits apart from the Summary button", () => {
  it("on a line of its own, under a rule, after the Summary's note", () => {
    const row = screen.slice(screen.indexOf("{ui.submit.entry_button}"), screen.indexOf("{ui.checklist.start_over_note}"));
    expect(row).toMatch(/<\/div>[\s\S]*<div className="mt-5 border-t border-line pt-3">\s*<button\s+type="button"\s+data-start-over/);
    expect(screen.match(/onClick=\{startOver\}/g)).toHaveLength(1);
  });
});

describe("item 12: A1's tab title follows the page's language", () => {
  it("as A3 writes its own", () => {
    const a1 = getContentPack("A1")!;
    expect(boardMetadata(a1, "en").title).toBe("EduBridge — A1 Quick Check");
    expect(boardMetadata(a1, "zh").title).toBe("EduBridge — A1 快速检查");
    expect(buildChrome(a1, "zh").tabTitle).toBe("EduBridge — A1 快速检查");
    expect(getContentPack("A3")!.criterion.display.tab_title_zh).toBe("EduBridge — A3 快速检查");
  });
});

describe("item 8, the card: with the line over the checklist the card keeps to what is guaranteed", () => {
  it("answersPending false: no second sentence about answers and no Summary button on the card", () => {
    const ui = getUiCopy("en");
    const withLine = allDoneCopy(ui.fixnext, ui.submit.final_scan_button, { setAside: false, teacherOpen: false, answersPending: false });
    const without = allDoneCopy(ui.fixnext, ui.submit.final_scan_button, { setAside: false, teacherOpen: false, answersPending: true });
    expect(withLine.lines.join(" ")).not.toContain("from your answers");
    expect(withLine.summaryButton).toBe(false);
    expect(without.lines.join(" ")).toContain("from your answers");
  });
});

describe("item 10: answers that were not confirmed are listed in a group of their own", () => {
  const ui = getUiCopy("en");
  const pack = getContentPack("A2")!;
  const view = buildScanViewModel(pack, ui, runMockScan(pack, "a draft about a lunch box and the research for it", {}, "en"), "en");
  const at = "2026-12-04T00:00:00.000Z";
  const answers = {
    priority: [
      { questionId: "A2.priority.q01", text: "I dont know yet", span: null, at, lit: [] },
      { questionId: "A2.priority.q01", text: "The survey comes first and the web search comes later.", span: "The survey comes first and the web search comes later.", at, lit: [] },
      { questionId: "A2.priority.q02", text: "I dont know yet", span: null, at, lit: [] },
      { questionId: "A2.priority.q02", text: "   ", span: null, at, lit: [] },
    ],
  };
  const report = buildSubmitReport(view, ui, {}, null, answers);

  it("the heading, in both languages", () => {
    expect(ui.submit.unconfirmed_heading).toBe("Answers not confirmed yet");
    expect(getUiCopy("zh").submit.unconfirmed_heading).toBe("还没确认的回答");
  });
  it("an answer that carried nothing and lit nothing is listed once, as typed, under its checkpoint; the confirmed one stays where it was", () => {
    expect(report.unconfirmed?.heading).toBe("Answers not confirmed yet");
    expect(report.unconfirmed?.groups).toEqual([{ pointId: "priority", name: view.rows.find((r) => r.pointId === "priority")!.name, entries: ["I dont know yet"] }]);
    expect(report.answers?.groups.find((g) => g.pointId === "priority")?.entries.map((e) => e.text)).toEqual(["The survey comes first and the web search comes later."]);
  });
  it("no such answers: no group", () => {
    expect(buildSubmitReport(view, ui, {}, null, { priority: [answers.priority[1]] }).unconfirmed).toBeNull();
    expect(buildSubmitReport(view, ui, {}, null, {}).unconfirmed).toBeNull();
  });
  it("the Summary draws the group with the insert and copy buttons", () => {
    expect(summary).toMatch(/\{report\.unconfirmed && \(\s*<div className="mt-6" data-unconfirmed-answers>/);
    expect(summary).toMatch(/report\.unconfirmed\.groups\.map[\s\S]{0,900}onClick=\{\(\) => insert\(text, key\)\}/);
  });
});
