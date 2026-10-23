import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { getContentPack, getUiCopy } from "@/content/registry";
import { runMockScan } from "@/lib/mock";
import { buildScanViewModel } from "@/lib/viewmodel";
import { labelLine } from "@/lib/labelline";
import { FixNextCard } from "@/components/FixNextCard";
import { TeacherQuestionCard } from "@/components/TeacherQuestionCard";

/**
 * A2 fix round 1, U6: the Chinese card read 「这个检查点为什么重要: ……」 (a
 * half-width colon) and 「回答里说清： 一类……」 (a space after the colon): both
 * were hard-coded in the components. The lines now come from two copy
 * templates; the existing labels are not changed by a character.
 */

const noop = () => {};
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");

function card(lang: "en" | "zh") {
  const ui = getUiCopy(lang);
  const pack = getContentPack("A2")!;
  const view = buildScanViewModel(pack, ui, runMockScan(pack, "a draft", {}, lang), lang);
  return {
    ui,
    view,
    html: renderToStaticMarkup(
      createElement(FixNextCard, {
        priority: view.priority!,
        question: view.question,
        recommendLabel: ui.fixnext.recommend_label,
        whyLabel: ui.fixnext.why_label,
        whyLineTemplate: ui.fixnext.why_line_template,
        questionLabel: ui.fixnext.question_label,
        inAnswerLabel: ui.fixnext.in_answer_label,
        inAnswerLineTemplate: ui.fixnext.in_answer_line_template,
        answerPlaceholder: "",
        fixButtonText: "",
        chooseDifferentLabel: "",
        skipLabel: "",
        reviseAction: "",
        studentMoved: false,
        answerDraft: "",
        busy: false,
        onAnswerChange: noop,
        onSubmit: noop,
        onToggleGapPicker: noop,
        onSkip: noop,
        onEditDraft: noop,
      })
    ),
  };
}

describe("U6 · the two templates", () => {
  it("English: a colon and a space after the why label, one space after the clause label", () => {
    const ui = getUiCopy("en");
    expect(labelLine(ui.fixnext.why_line_template, "why", ui.fixnext.why_label)).toEqual({ head: `${ui.fixnext.why_label}: `, tail: "" });
    expect(labelLine(ui.fixnext.in_answer_line_template, "items", ui.fixnext.in_answer_label)).toEqual({ head: `${ui.fixnext.in_answer_label} `, tail: "" });
  });
  it("Chinese: a full-width colon, and no space after 「回答里说清：」", () => {
    const ui = getUiCopy("zh");
    expect(labelLine(ui.fixnext.why_line_template, "why", ui.fixnext.why_label)).toEqual({ head: `${ui.fixnext.why_label}：`, tail: "" });
    expect(labelLine(ui.fixnext.in_answer_line_template, "items", ui.fixnext.in_answer_label)).toEqual({ head: ui.fixnext.in_answer_label, tail: "" });
  });
});

describe("U6 · the cards draw them", () => {
  it("the Chinese answer card: full-width colon, no space before the clause", () => {
    const { ui, view, html } = card("zh");
    expect(html).toContain(esc(`${ui.fixnext.why_label}：`) + "</span>" + esc(view.priority!.why));
    expect(html).toContain(esc(ui.fixnext.in_answer_label) + "</span>" + esc(view.question!.inAnswer));
    expect(html).not.toContain(esc(`${ui.fixnext.why_label}: `));
  });
  it("the English answer card: as before", () => {
    const { ui, view, html } = card("en");
    expect(html).toContain(esc(`${ui.fixnext.why_label}: `) + "</span>" + esc(view.priority!.why));
    expect(html).toContain(esc(`${ui.fixnext.in_answer_label} `) + "</span>" + esc(view.question!.inAnswer));
  });
  it("the teacher question card, in Chinese", () => {
    const ui = getUiCopy("zh");
    const html = renderToStaticMarkup(
      createElement(TeacherQuestionCard, {
        stem: "s",
        inAnswerLabel: ui.fixnext.in_answer_label,
        inAnswerLineTemplate: ui.fixnext.in_answer_line_template,
        inAnswer: "要写的东西。",
        placeholder: "",
        submitLabel: "",
        busy: false,
        notice: null,
        onSubmit: noop,
      })
    );
    expect(html).toContain(esc(ui.fixnext.in_answer_label) + "</span>要写的东西。");
  });
});
