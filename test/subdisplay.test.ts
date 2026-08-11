import { describe, expect, it } from "vitest";
import { getContentPack, getUiCopy } from "@/content/registry";
import { runRules } from "@/lib/rules/engine";
import { mergeVerdicts } from "@/lib/merge";
import { buildScanViewModel } from "@/lib/viewmodel";
import { higherState, mergeSubElementRows } from "@/lib/subdisplay";
import { initialState, reducer, type QuickCheckState } from "@/hooks/useQuickCheck";
import type { AnswerResponse, ScanViewModel } from "@/lib/types";
import type { AiVerdict } from "@/lib/ai/schema";

/**
 * The four pins the architect named for the partial-credit display fix.
 * Nothing here may move a verdict — that is pin 4, and it is the reason this
 * change needed no battle.
 */

const pack = getContentPack("A1")!;
const ui = getUiCopy("en");
const NAMED = "sub:persona.named_user";
const ATTR = "sub:persona.distinguishing_attribute";

const row = (id: string, present: boolean) => ({ id, label: id, present });

/** A model response that decides nothing — the rules layer supplies the rest. */
const emptyAi: AiVerdict = {
  criterion_id: "A1",
  verdicts: [],
  satisfied: [],
  uncertain: [],
  missing: [],
  evidence_role: "unclear",
  project_frame: { user_span: null, problem_span: null },
  priority_checkpoint_id: null,
  next_question_id: null,
} as unknown as AiVerdict;

function scanOf(text: string) {
  const result = mergeVerdicts({
    pack,
    rules: runRules(pack.criterion, text),
    ai: emptyAi,
    studentText: text,
    knownStatuses: {},
  });
  const view = buildScanViewModel(pack, ui, result, "en");
  return { result, view };
}
const viewOf = (text: string): ScanViewModel => scanOf(text).view;

describe("pin 1 — a partial answer lights its mark", () => {
  it("an unreported half becomes a lit mark when the answer confirms it", () => {
    expect(mergeSubElementRows([], [row(NAMED, true)])).toEqual([row(NAMED, true)]);
  });

  it("a hollow mark from the scan fills in", () => {
    expect(
      mergeSubElementRows([row(NAMED, false), row(ATTR, false)], [row(NAMED, true)])
    ).toEqual([row(NAMED, true), row(ATTR, false)]);
  });
});

describe("pin 2 — a later answer never puts a lit mark out", () => {
  it("silence about a confirmed half leaves it lit", () => {
    // The failure this prevents: the student answers, one half lights, they
    // answer again about the OTHER half, and the first mark goes dark — which
    // reads as "you lost that", and it is not true.
    expect(mergeSubElementRows([row(NAMED, true)], [row(NAMED, false)])).toEqual([
      row(NAMED, true),
    ]);
  });

  it("state ranking is present > unclear > absent > never reported", () => {
    expect(higherState("present", "absent")).toBe("present");
    expect(higherState("unclear", "absent")).toBe("unclear");
    expect(higherState(undefined, "absent")).toBe("absent");
    expect(higherState("absent", undefined)).toBe("absent");
    expect(higherState(undefined, undefined)).toBeUndefined();
  });

  it("no data → no marks survives: an id nobody reported never appears", () => {
    expect(mergeSubElementRows([], [])).toEqual([]);
  });

  it("row order is stable, so the display does not reshuffle under the student", () => {
    const merged = mergeSubElementRows(
      [row(ATTR, false), row(NAMED, false)],
      [row(NAMED, true), row("sub:evidence.checkable_source", true)]
    );
    expect(merged.map((r) => r.id)).toEqual([
      ATTR,
      NAMED,
      "sub:evidence.checkable_source",
    ]);
  });
});

describe("pin 3 — a re-scan opens a new generation and re-judges", () => {
  const TEXT = "Chen Hao is a Grade 9 student who walks to the bus every morning.";

  it("SCAN_OK replaces the rows wholesale, so answer-lit marks do not survive it", () => {
    // A mark may go dark — but only here, on an explicit re-scan of edited
    // text, which is exactly where the statuses rule allows a downgrade too.
    const { result, view } = scanOf(TEXT);
    const lit = {
      ...view,
      rows: view.rows.map((r) =>
        r.pointId === "persona"
          ? { ...r, subElements: [{ id: NAMED, label: "x", present: true }] }
          : r
      ),
    };
    const before: QuickCheckState = {
      ...initialState,
      phase: "reviewing",
      draft: TEXT,
      seq: 1,
      views: { en: lit, zh: lit },
    };
    const after = reducer(before, {
      type: "SCAN_OK",
      seq: 1,
      response: { result, views: { en: view, zh: view } } as never,
    });
    const persona = after.views!.en.rows.find((r) => r.pointId === "persona")!;
    expect(persona.subElements.some((s) => s.present)).toBe(false);
  });
});

describe("pin 4 — none of this can move a verdict", () => {
  it("the merge touches marks and nothing else on the row", () => {
    const view = viewOf("I want to make something.");
    const before: QuickCheckState = {
      ...initialState,
      phase: "verifying",
      seq: 1,
      views: { en: view, zh: view },
      activePointId: "persona",
    };
    const response = {
      pointId: "persona",
      status: "missing",
      cause: null,
      subElements: { [NAMED]: "present" },
      subElementRows: {
        en: [{ id: NAMED, label: "who the user is", present: true }],
        zh: [{ id: NAMED, label: "使用者是谁", present: true }],
      },
      nextTargetSubId: ATTR,
      stopped: false,
      confirmation: null,
      revisePrompt: { en: "r", zh: "r" },
      degraded: false,
      updatedRow: null,
      carryAnchor: null,
      next: {
        en: { priority: null, question: null },
        zh: { priority: null, question: null },
      },
    } as unknown as AnswerResponse;

    const after = reducer(before, {
      type: "ANSWER_OK",
      seq: 1,
      response,
      answerText: "a student in my class",
    });

    const b = before.views!.en.rows;
    const a = after.views!.en.rows;
    // statuses, causes, quotes and the satisfied count are all untouched...
    expect(a.map((r) => r.status)).toEqual(b.map((r) => r.status));
    expect(a.map((r) => r.evidenceQuote)).toEqual(b.map((r) => r.evidenceQuote));
    expect(after.views!.en.satisfiedCount).toBe(before.views!.en.satisfiedCount);
    expect(after.statuses.persona ?? "missing").not.toBe("satisfied");
    // ...and the mark the answer confirmed is now lit, which is the whole point.
    const persona = a.find((r) => r.pointId === "persona")!;
    expect(persona.subElements.find((s) => s.id === NAMED)?.present).toBe(true);
  });
});
