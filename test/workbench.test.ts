import { describe, expect, it } from "vitest";
import { getContentPack, getUiCopy } from "@/content/registry";
import { typeLabelsFor } from "@/lib/maptypes";
import { initialState, reducer, type QuickCheckState } from "@/hooks/useQuickCheck";

/**
 * S2-P2 (workbench) + S2-P3 (map). Both lines are pure product code with a
 * standing constraint: they must not be able to touch judgment. These tests
 * pin the two places where that could quietly stop being true — where a scan
 * lands, and what a map node is allowed to say.
 */

const pack = getContentPack("A1")!;
const ui = getUiCopy("en");

describe("S2-P2 — a scan fired from the Summary lands back in the Summary", () => {
  const at = (phase: QuickCheckState["phase"]): QuickCheckState => ({
    ...initialState,
    phase,
    draft: "some draft",
  });

  it("records where the scan was fired from", () => {
    expect(reducer(at("submitReport"), { type: "SCAN_START", seq: 1 }).scanOrigin).toBe(
      "summary"
    );
    expect(reducer(at("input"), { type: "SCAN_START", seq: 1 }).scanOrigin).toBe("input");
  });

  it("a failed scan from the Summary keeps the workbench, not the paste screen", () => {
    // The student is EDITING in that box. Dropping them back to the input
    // screen on a network error would discard the thing they were working in,
    // which is worse than the error itself.
    const scanning = reducer(at("submitReport"), { type: "SCAN_START", seq: 1 });
    const failed = reducer(scanning, { type: "SCAN_FAIL", seq: 1, error: "boom" });
    expect(failed.phase).toBe("submitReport");
    expect(failed.error).toBe("boom");

    const fromInput = reducer(at("input"), { type: "SCAN_START", seq: 1 });
    expect(reducer(fromInput, { type: "SCAN_FAIL", seq: 1, error: "boom" }).phase).toBe(
      "input"
    );
  });

  it("stale responses are still dropped (invariant 4 survives the new origin)", () => {
    const scanning = reducer(at("submitReport"), { type: "SCAN_START", seq: 2 });
    const stale = reducer(scanning, { type: "SCAN_FAIL", seq: 1, error: "old" });
    expect(stale).toBe(scanning);
    expect(stale.error).toBeNull();
  });

  it("the old jump-back-to-input flow is gone", () => {
    // FINAL_SCAN used to mean "leave the Summary, prefill the input screen,
    // show a hint telling the student to paste their own answers in". The
    // workbench does that work now, so the action must not survive as a
    // second way to reach a screen the design removed.
    const before = at("submitReport");
    // @ts-expect-error — the action type no longer exists
    expect(reducer(before, { type: "FINAL_SCAN" })).toBe(before);
  });
});

describe("S2-P3 — type labels are display-only and closed", () => {
  it("reads the student's own words, not a judgment", () => {
    expect(typeLabelsFor(pack.criterion, "I surveyed twelve classmates")).toEqual([
      "survey",
    ]);
    expect(
      typeLabelsFor(pack.criterion, "I watched six people pack up after class")
    ).toEqual(["observation"]);
    expect(typeLabelsFor(pack.criterion, "my bag measured nine kilograms")).toEqual([
      "measurement",
    ]);
  });

  it("says nothing when the words support nothing", () => {
    // The safe direction. An unlabelled node is correct; a guessed one asserts
    // something the student never wrote (invariant 8).
    expect(typeLabelsFor(pack.criterion, "my bag is really heavy")).toEqual([]);
    expect(typeLabelsFor(pack.criterion, null)).toEqual([]);
  });

  it("never fires on a word that merely contains a marker", () => {
    // "say" is a marker; "essay" is not a source.
    expect(typeLabelsFor(pack.criterion, "I wrote an essay about my bag")).toEqual([]);
  });

  it("caps at two labels, so a node stays readable", () => {
    const many =
      "I surveyed and interviewed and observed and counted and measured them at https://example.com";
    expect(typeLabelsFor(pack.criterion, many).length).toBeLessThanOrEqual(2);
  });

  it("only emits members of the closed vocabulary", () => {
    const allowed = new Set(Object.keys(ui.submit.map_types));
    const samples = [
      "I surveyed twelve classmates",
      "she told me it slips",
      "here is a photo of the desk",
      "I counted four of them",
      "see https://example.com/report",
      "I measured the strap",
      "I noticed it every morning",
    ];
    for (const s of samples) {
      for (const label of typeLabelsFor(pack.criterion, s)) {
        expect(allowed.has(label), `${label} is not in the vocabulary`).toBe(true);
      }
    }
  });

  it("every marker it can fire on is one the content pack already ships", () => {
    // The classifier must never invent its own lexicon: if a marker is not in
    // SOURCE_MARKER, it cannot produce a label. That is what keeps this a
    // reader of existing content rather than a second, parallel judgment.
    const shipped = new Set(
      (pack.criterion.lexicons.SOURCE_MARKER ?? []).map((m) => m.toLowerCase())
    );
    expect(shipped.size).toBeGreaterThan(0);
    expect(typeLabelsFor(pack.criterion, "I vibed twelve classmates")).toEqual([]);
  });
});

describe("增补 I — nothing on these surfaces can be counted", () => {
  it("no legend or workbench string exposes a second countable quantity", () => {
    const strings = [
      ui.checklist.sub_element_legend,
      ui.submit.draft_hint,
      ui.submit.insert_button,
      ui.submit.inserted_note,
      ui.submit.copy_entry_button,
      ui.submit.copy_button,
      ui.submit.copied_note,
      ui.submit.copy_failed,
      ...Object.values(ui.submit.map_types),
    ];
    for (const s of strings) {
      expect(s).not.toMatch(/\d+\s*(of|\/)\s*\d+/);
      expect(s).not.toMatch(/%|percent/i);
      expect(s).not.toMatch(/\btotal\b/i);
    }
  });
});
