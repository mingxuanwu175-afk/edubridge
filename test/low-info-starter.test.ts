import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { getContentPack, getUiCopy, listCriterionIds } from "@/content/registry";
import { runQuickScan } from "@/lib/pipeline";
import { buildScanViewModel } from "@/lib/viewmodel";
import { lowInfoCard, starterDraft } from "@/lib/low-info";
import { initialState, loadSession, reducer, scanRequestBody, starterScanBody, type QuickCheckState } from "@/hooks/useQuickCheck";
import { FixNextCard } from "@/components/FixNextCard";
import type { AnalyzeResponse } from "@/lib/types";

/**
 * F8 (PRD 4.3; the architect's order, 2026-11-26): a draft too short to check gets one
 * question, the view model's own; the answer goes at the end of the draft, word for word,
 * and the whole draft is scanned again. Never /api/answer; never a second question.
 */

/** the merged text holds the draft and the answer in order with nothing added but line breaks */
function onlyBreaksAdded(draft: string, answer: string, merged: string): boolean {
  return merged.replace(/\n/g, "") === draft.replace(/\s+$/, "").replace(/\n/g, "") + answer.trim().replace(/\n/g, "");
}

describe("starterDraft", () => {
  it("puts the answer after the draft as its own paragraph, changing nothing else", () => {
    expect(starterDraft("I want to make a lamp.", "My user is my sister.")).toBe("I want to make a lamp.\n\nMy user is my sister.");
    expect(onlyBreaksAdded("I want to make a lamp.", "My user is my sister.", starterDraft("I want to make a lamp.", "My user is my sister."))).toBe(true);
    expect(starterDraft("", "  My user.  ")).toBe("My user.");
    expect(starterDraft("Same.\n\n", "Same.")).toBe("Same.\n\nSame.");
  });

  it("bites: a merge that changed one character is caught", () => {
    expect(onlyBreaksAdded("I want to make a lamp.", "My user is my sister.", "I want to make a lamp.\n\nMy user is my Sister.")).toBe(false);
  });
});

async function shortView(id: string, lang: "en" | "zh" = "en") {
  const pack = getContentPack(id)!;
  const text = "I want to make something.";
  const result = await runQuickScan({ pack, text, lang });
  return { pack, text, result, view: buildScanViewModel(pack, getUiCopy(lang), result, lang) };
}

describe("lowInfoCard", () => {
  it("on every board a short draft gets the root checkpoint and its first question", async () => {
    for (const id of listCriterionIds()) {
      const { pack, result, view } = await shortView(id);
      expect(result.mode, id).toBe("low_information");
      const card = lowInfoCard(view, false);
      expect(card?.variant, id).toBe("ask");
      if (card?.variant !== "ask") continue;
      const root = [...pack.criterion.checkpoints].sort((a, b) => a.order - b.order).find((c) => c.anchor === null)!;
      expect(card.priority.pointId, id).toBe(root.id);
      expect(card.question.id, id).toBe(pack.questions.sets[root.question_set][0].id);
    }
  });

  it("only one question: once asked, the next short result has none; a full result is the ordinary card", async () => {
    const { view } = await shortView("A1");
    expect(lowInfoCard(view, true)).toEqual({ variant: "after" });
    expect(lowInfoCard({ ...view, mode: "full" }, false)).toBeNull();
    expect(lowInfoCard({ ...view, priority: null, question: null }, false)).toEqual({ variant: "none" });
  });
});

async function scannedShort(id: string): Promise<QuickCheckState> {
  const { pack, text, result } = await shortView(id);
  const views = { en: buildScanViewModel(pack, getUiCopy("en"), result, "en"), zh: buildScanViewModel(pack, getUiCopy("zh"), result, "zh") };
  let s: QuickCheckState = { ...initialState, draft: text };
  s = reducer(s, { type: "SCAN_START", seq: 1, text });
  s = reducer(s, { type: "SCAN_OK", seq: 1, response: { result, views } as AnalyzeResponse });
  return s;
}

describe("the reducer", () => {
  it("LOW_INFO_SEND puts the answer into the draft, marks the question asked, and records no answer attempt", async () => {
    let s = await scannedShort("A1");
    s = { ...s, answerDraft: "My user is my sister, who reads in bed." };
    const before = s;
    const merged = starterDraft(s.draft, s.answerDraft);
    s = reducer(s, { type: "LOW_INFO_SEND", draft: merged, truncated: false, questionId: "A1.persona.q01" });
    expect(s.draft).toBe(merged);
    expect(s.lowInfoAsked).toBe(true);
    expect(s.answerDraft).toBe("");
    expect(s.questionHistory.askedIds).toContain("A1.persona.q01");
    expect(s.answers).toEqual(before.answers);
    expect(s.generationAttempts).toEqual(before.generationAttempts);
    expect(s.statuses).toEqual(before.statuses);
  });

  it("a full scan clears it, a short one keeps it, start over clears it, an old session has it false", async () => {
    const short = await scannedShort("A1");
    let s = reducer(short, { type: "LOW_INFO_SEND", draft: "x", truncated: false, questionId: "A1.persona.q01" });
    const { result, views } = { result: short.views && { ...(await shortView("A1")).result }, views: short.views! };
    s = reducer(s, { type: "SCAN_START", seq: 2 });
    s = reducer(s, { type: "SCAN_OK", seq: 2, response: { result: { ...result!, mode: "low_information" }, views } as AnalyzeResponse });
    expect(s.lowInfoAsked).toBe(true);
    s = reducer(s, { type: "SCAN_START", seq: 3 });
    s = reducer(s, { type: "SCAN_OK", seq: 3, response: { result: { ...result!, mode: "full" }, views } as AnalyzeResponse });
    expect(s.lowInfoAsked).toBe(false);
    s = reducer({ ...s, lowInfoAsked: true }, { type: "RESET" });
    expect(s.lowInfoAsked).toBe(false);
    const store = new Map<string, string>();
    (globalThis as { sessionStorage?: unknown }).sessionStorage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) };
    const { lowInfoAsked: _drop, ...old } = short;
    void _drop;
    store.set("edubridge.quickcheck.v4", JSON.stringify({ ...old, criterionId: "A1" }));
    expect(loadSession("A1", "en")!.lowInfoAsked).toBe(false);
  });
});

describe("no answer route", () => {
  it("the request is the ordinary scan body of the merged draft, and carries no answer field", async () => {
    const s = { ...(await scannedShort("C1")), answerDraft: "Step 1: cut the wood." };
    const body = starterScanBody(s, "C1", "en", false);
    expect(body).toEqual(scanRequestBody({ ...s, draft: starterDraft(s.draft, s.answerDraft) }, "C1", "en", false));
    expect(body.text).toBe(starterDraft(s.draft, s.answerDraft));
    for (const k of ["questionId", "answer", "pointId", "priorAnswers"]) expect(k in body, k).toBe(false);
  });
});

describe("the one-question card", () => {
  it("has no 'choose a different checkpoint' and no 'set it aside' when those handlers are not given", async () => {
    const { view } = await shortView("A1");
    const ui = getUiCopy("en");
    const props = {
      priority: view.priority!,
      question: view.question,
      recommendLabel: "",
      whyLabel: "",
      whyLineTemplate: "{why}",
      questionLabel: "",
      inAnswerLabel: "",
      inAnswerLineTemplate: "{items}",
      answerPlaceholder: "",
      fixButtonText: ui.low_information.answer_button,
      chooseDifferentLabel: ui.fixnext.choose_different,
      skipLabel: ui.fixnext.skip_link,
      reviseAction: ui.revise.action,
      studentMoved: false,
      answerDraft: "",
      busy: false,
      onAnswerChange: () => {},
      onSubmit: () => {},
      onEditDraft: () => {},
    };
    const without = renderToStaticMarkup(createElement(FixNextCard, props));
    expect(without).toContain(ui.low_information.answer_button);
    expect(without).not.toContain(ui.fixnext.choose_different);
    expect(without).not.toContain(ui.fixnext.skip_link);
    const withThem = renderToStaticMarkup(createElement(FixNextCard, { ...props, onToggleGapPicker: () => {}, onSkip: () => {} }));
    expect(withThem).toContain(ui.fixnext.choose_different);
  });
});
