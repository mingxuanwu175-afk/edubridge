import { describe, expect, it, vi } from "vitest";
import { createElement, isValidElement, type ReactElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { getUiCopy } from "@/content/registry";
import { allDoneCopy } from "@/lib/alldone";
import { AllDoneCard } from "@/components/AllDoneCard";

/**
 * A2 fix round 2, V11 (R32): the "nothing left to answer" card, moved out of
 * QuickCheckScreen unchanged so its button can be tested without a browser.
 * The button is drawn exactly when allDoneCopy says so (the card carries the
 * "open the Summary" line), and pressing it calls the Summary opener.
 */

const ui = getUiCopy("en");
const done = (answersPending: boolean, teacherOpen = false) =>
  allDoneCopy(ui.fixnext, ui.submit.final_scan_button, { setAside: false, teacherOpen, answersPending });

// Walks a rendered element tree for the first element of a given type.
function find(node: ReactNode, type: string): ReactElement<{ onClick?: () => void; children?: ReactNode }> | null {
  if (Array.isArray(node)) {
    for (const child of node) {
      const hit = find(child, type);
      if (hit) return hit;
    }
    return null;
  }
  if (!isValidElement(node)) return null;
  const el = node as ReactElement<{ onClick?: () => void; children?: ReactNode }>;
  if (el.type === type) return el;
  return find(el.props.children, type);
}

describe("AllDoneCard (A2 fix round 2, V11)", () => {
  it("draws the Summary button when the card's line points at the Summary", () => {
    for (const teacherOpen of [false, true]) {
      const html = renderToStaticMarkup(
        createElement(AllDoneCard, { done: done(true, teacherOpen), teacherOpen, summaryLabel: ui.parked.summary_button, onOpenSummary: () => {} })
      );
      expect(html).toContain(`>${ui.parked.summary_button}</button>`);
      expect(html).toContain(ui.fixnext.all_done_answers_note.split("{scan}")[0]);
    }
  });

  it("draws no button when there is no such line", () => {
    const html = renderToStaticMarkup(
      createElement(AllDoneCard, { done: done(false), teacherOpen: false, summaryLabel: ui.parked.summary_button, onOpenSummary: () => {} })
    );
    expect(html).not.toContain("<button");
    expect(html).toContain(ui.fixnext.all_done_title);
  });

  it("pressing the button opens the Summary", () => {
    const onOpenSummary = vi.fn();
    const tree = AllDoneCard({ done: done(true), teacherOpen: false, summaryLabel: ui.parked.summary_button, onOpenSummary });
    const button = find(tree, "button");
    expect(button).not.toBeNull();
    button!.props.onClick!();
    expect(onOpenSummary).toHaveBeenCalledTimes(1);
  });

  it("the walker finds nothing in a card without a button (it is not vacuous)", () => {
    const tree = AllDoneCard({ done: done(false), teacherOpen: false, summaryLabel: ui.parked.summary_button, onOpenSummary: () => {} });
    expect(find(tree, "button")).toBeNull();
    expect(find(tree, "section")).not.toBeNull();
  });
});
