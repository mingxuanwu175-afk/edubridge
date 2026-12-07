import { describe, expect, it } from "vitest";
import { getContentPack, getUiCopy } from "@/content/registry";
import { runRules } from "@/lib/rules/engine";
import { mergeVerdicts } from "@/lib/merge";
import { buildScanViewModel } from "@/lib/viewmodel";
import { higherState, mergeSubElementRows } from "@/lib/subdisplay";
import { composeSubElementRevise } from "@/lib/answer-copy";
import { checklistRowRationale } from "@/lib/rowtext";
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

/** Explicit missing rows preserve this display fixture's previous empty-list semantics. */
const emptyAi: AiVerdict = {
  criterion_id: "A1",
  verdicts: pack.criterion.checkpoints.map((checkpoint) => ({
    checkpoint_id: checkpoint.id,
    verdict: "missing",
    evidence_span: null,
    reason_code: null,
    layer1_agreement: true,
    frame_link: "unclear",
    sub_elements: {},
  })),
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

/**
 * 修一 / 修二 — the three defects the product owner's production self-test
 * exposed. The judgment layer was right every time; the display and the copy
 * were the ones telling the student something untrue.
 */
describe("修一 — 'still open' is about the work, not about one reply", () => {
  const SOURCE = "sub:evidence.checkable_source";
  const SUPPORTS = "sub:evidence.supports_problem";
  const labels = [
    { id: SOURCE, label: "a source others can check" },
    { id: SUPPORTS, label: "that the source shows the problem happening" },
  ];
  const uiRevise = ui.revise;

  it("a half already lit on the board is not listed as still open", () => {
    // The production case: the scan had lit checkable_source, the student then
    // answered about something else, and the card listed checkable_source as
    // "not confirmed". Both sentences were true of their own scope and the
    // pair contradicted itself on screen.
    const out = composeSubElementRevise(
      uiRevise,
      labels,
      { [SOURCE]: "absent", [SUPPORTS]: "unclear" },
      new Set([SOURCE])
    );
    expect(out).not.toBeNull();
    expect(out).not.toContain("a source others can check");
    expect(out).toContain("that the source shows the problem happening");
  });

  it("without the board set it still behaves as before (guard bites)", () => {
    // Known positive: same states, empty board → the old wording returns,
    // proving the intersection is what changed the outcome and not something
    // else in thefunction.
    const out = composeSubElementRevise(uiRevise, labels, {
      [SOURCE]: "absent",
      [SUPPORTS]: "unclear",
    });
    expect(out).toContain("a source others can check");
  });

  // A2 fix round 2, V5 (R23): the judge reads all of this checkpoint's answers in
  // the generation together (app/api/answer/route.ts), so a dot it reports present
  // may have come from an earlier answer. `landed` is what the judge confirmed when
  // this answer was sent, and the sentence says so by time, not by source.
  it("landed is untouched by the board, and worded as what was confirmed when this answer was sent", () => {
    const states = { [SOURCE]: "present", [SUPPORTS]: "absent" } as const;
    const out = composeSubElementRevise(uiRevise, labels, states, new Set());
    expect(out!.startsWith("Confirmed when you sent this answer: ")).toBe(true);
    expect(out).toContain("a source others can check");
    const zhLabels = labels.map((l) => ({ ...l, label: l.id }));
    const zh = composeSubElementRevise(getUiCopy("zh").revise, zhLabels, states, new Set());
    expect(zh!.startsWith("发出这条回答时确认了：")).toBe(true);
    expect(out).not.toContain("Confirmed by this answer");
  });

  it("intersection empty → no partial sentence, so the caller must speak instead", () => {
    // This is the hand-off into 修二: silence here is only correct because
    // something else takes over.
    expect(
      composeSubElementRevise(
        uiRevise,
        labels,
        { [SOURCE]: "absent", [SUPPORTS]: "absent" },
        new Set([SOURCE, SUPPORTS])
      )
    ).toBeNull();
  });
});

describe("修二 — all lit and still not confirmed must not go mute", () => {
  const rowWith = (
    present: boolean[],
    rationale: string,
    allLit: string | null,
    status: "uncertain" | "satisfied" = "uncertain"
  ) => ({
    pointId: "evidence",
    order: 5,
    name: "Evidence",
    description: "",
    status,
    statusLabel: "Partly there",
    subElements: [
      { id: "sub:evidence.checkable_source", label: "a", present: present[0] },
      { id: "sub:evidence.supports_problem", label: "b", present: present[1] },
    ],
    typeLabels: [],
    rationale,
    rationaleAllLit: allLit,
    subElementsDefined: [
      { id: "sub:evidence.checkable_source", label: "a" },
      { id: "sub:evidence.supports_problem", label: "b" },
    ],
    rationaleDenies: [] as string[],
    rationalePartial: null,
    evidenceQuote: null,
    why: "",
    estimatedMinutes: 2,
    question: null,
  });

  // The choice ChecklistRow makes, through the function it calls (fix round 4:
  // this used to be a hand-copied reimplementation, which would have stayed
  // green through any change to the real one).
  const shown = (r: ReturnType<typeof rowWith>) => checklistRowRationale(r);

  it("every half lit + not satisfied → the elements_unlinked sentence takes over", () => {
    const r = rowWith([true, true], "STALE single-cause line", "each part found, not joined");
    expect(shown(r)).toBe("each part found, not joined");
  });

  it("the stale single-cause line is NOT what renders in that state", () => {
    const r = rowWith([true, true], "STALE single-cause line", "each part found, not joined");
    expect(shown(r)).not.toContain("STALE");
  });

  it("one half still dark → the scan sentence stays (guard bites both ways)", () => {
    const r = rowWith([true, false], "the ordinary line", "unlinked");
    expect(shown(r)).toBe("the ordinary line");
  });

  it("every checkpoint actually has an elements_unlinked sentence to switch to", () => {
    // A takeover with nothing to take over with would be silent failure.
    for (const cp of pack.criterion.checkpoints) {
      for (const lang of ["en", "zh"] as const) {
        const s = pack.feedback.rationale[lang].by_cause?.[`${cp.id}.elements_unlinked`];
        expect(typeof s === "string" && s.length > 0, `${cp.id}/${lang}`).toBe(true);
      }
    }
  });

  it("pin 4 again: none of this is reachable from a satisfied row", () => {
    const r = rowWith([true, true], "x", "y", "satisfied");
    expect(shown(r)).toBe("x");
  });
});

describe("残留 A — FAMILY pin: no rendered sentence may name a lit half", () => {
  const SOURCE = "sub:evidence.checkable_source";
  const SUPPORTS = "sub:evidence.supports_problem";
  const labels = [
    { id: SOURCE, label: "a source others can check" },
    { id: SUPPORTS, label: "that the source shows the problem happening" },
  ];
  const STATES = ["present", "absent", "unclear"] as const;

  /**
   * Asserted on the OUTPUT, over every state combination, rather than on any
   * one branch. Four separate branches have now had to learn this rule one at
   * a time; pinned here there is nowhere for a fifth to grow.
   *
   * Scoped to the STILL-OPEN clause, deliberately. The confirming clause names
   * a lit half on purpose — "This answer confirms: a source others can check"
   * is why that mark is lit, and it agrees with the board rather than
   * contradicting it. The defect was only ever a lit half appearing in the
   * list of what is missing.
   */
  // The marker comes from the copy itself, so a rewording cannot quietly stop
  // this scan from looking at the right half of the sentence (order §三.2).
  const stillOpenMarker = ui.revise.sub_element_partial.split("{open}")[0].trimEnd().split(". ").pop()!;
  const openPart = (text: string): string => {
    const i = text.indexOf(stillOpenMarker);
    return i === -1 ? text : text.slice(i);
  };

  it("exhaustively: a board-lit half is never listed as still open", () => {
    const offenders: string[] = [];
    for (const a of STATES) {
      for (const b of STATES) {
        for (const lit of [[SOURCE], [SUPPORTS], [SOURCE, SUPPORTS]]) {
          const text = composeSubElementRevise(
            ui.revise,
            labels,
            { [SOURCE]: a, [SUPPORTS]: b },
            new Set(lit)
          );
          if (text === null) continue;
          const scope = openPart(text);
          for (const id of lit) {
            const label = labels.find((l) => l.id === id)!.label;
            if (scope.includes(label)) {
              offenders.push(`${a}/${b} lit=${lit.join("+")} → ${text}`);
            }
          }
        }
      }
    }
    expect(offenders).toEqual([]);
  });

  it("and it still SPEAKS whenever something is genuinely open (not silence)", () => {
    // The other half of the rule: bounding the sentence must not turn it mute,
    // or the fix becomes the defect it replaced.
    for (const a of STATES) {
      const text = composeSubElementRevise(
        ui.revise,
        labels,
        { [SOURCE]: "present", [SUPPORTS]: a },
        new Set([SOURCE])
      );
      if (a === "present") expect(text).toBeNull();
      else expect(text, `open half went unmentioned for ${a}`).not.toBeNull();
    }
  });

  it("guard bites: without the board set, the lit half IS named", () => {
    const text = composeSubElementRevise(
      ui.revise,
      labels,
      { [SOURCE]: "absent", [SUPPORTS]: "absent" },
      new Set()
    );
    expect(text).toContain("a source others can check");
  });
});

describe("残留 B — the shown question is always the selector's current output", () => {
  const q = (id: string) => ({ id, text: id, inAnswer: "x" });

  it("a refreshed question replaces the one the scan left on the row", () => {
    const view = viewOf("I want to make something.");
    const stale = {
      ...view,
      rows: view.rows.map((r) =>
        r.pointId === "evidence" ? { ...r, question: q("A1.evidence.q02") } : r
      ),
    };
    const before: QuickCheckState = {
      ...initialState,
      phase: "verifying",
      seq: 1,
      views: { en: stale, zh: stale },
      activePointId: "persona",
      questionHistory: { askedIds: ["A1.evidence.q02"], timesTargeted: {} },
    };
    const response = {
      pointId: "persona",
      status: "missing",
      cause: null,
      subElements: {},
      subElementRows: { en: [], zh: [] },
      refreshedQuestions: {
        en: { evidence: q("A1.evidence.q03") },
        zh: { evidence: q("A1.evidence.q03") },
      },
      nextTargetSubId: null,
      stopped: false,
      confirmation: null,
      revisePrompt: { en: "r", zh: "r" },
      degraded: false,
      updatedRow: null,
      carryAnchor: null,
      next: { en: { priority: null, question: null }, zh: { priority: null, question: null } },
    } as unknown as AnswerResponse;

    const after = reducer(before, { type: "ANSWER_OK", seq: 1, response, answerText: "x" });
    const evidence = after.views!.en.rows.find((r) => r.pointId === "evidence")!;
    // The row was NOT the one answered, and it still moved on.
    expect(evidence.question!.id).toBe("A1.evidence.q03");
  });

  it("an already-asked question is never what a row goes on showing", () => {
    // The display-layer mirror of the selection rule: while the pool still has
    // an unasked angle, the session must not be shown one it has answered.
    const view = viewOf("I want to make something.");
    const stale = {
      ...view,
      rows: view.rows.map((r) =>
        r.pointId === "evidence" ? { ...r, question: q("A1.evidence.q02") } : r
      ),
    };
    const before: QuickCheckState = {
      ...initialState,
      phase: "verifying",
      seq: 1,
      views: { en: stale, zh: stale },
      activePointId: "persona",
      questionHistory: { askedIds: ["A1.evidence.q02"], timesTargeted: {} },
    };
    const response = {
      pointId: "persona",
      status: "missing",
      cause: null,
      subElements: {},
      subElementRows: { en: [], zh: [] },
      // The route computes this for EVERY still-open checkpoint, which is what
      // makes the assertion below hold for rows the student never touched —
      // including the one just answered, whose question becomes "asked" in
      // this very reducer step.
      refreshedQuestions: {
        en: {
          evidence: q("A1.evidence.q03"),
          persona: q("A1.persona.q09"),
          problem: q("A1.problem.q02"),
          context: q("A1.context.q04"),
          justification: q("A1.justification.q03"),
        },
        zh: {
          evidence: q("A1.evidence.q03"),
          persona: q("A1.persona.q09"),
          problem: q("A1.problem.q02"),
          context: q("A1.context.q04"),
          justification: q("A1.justification.q03"),
        },
      },
      nextTargetSubId: null,
      stopped: false,
      confirmation: null,
      revisePrompt: { en: "r", zh: "r" },
      degraded: false,
      updatedRow: null,
      carryAnchor: null,
      next: { en: { priority: null, question: null }, zh: { priority: null, question: null } },
    } as unknown as AnswerResponse;

    const after = reducer(before, { type: "ANSWER_OK", seq: 1, response, answerText: "x" });
    const asked = new Set(after.questionHistory.askedIds);
    for (const r of after.views!.en.rows) {
      if (r.question) expect(asked.has(r.question.id), `${r.pointId} re-shows an asked question`).toBe(false);
    }
  });
});
