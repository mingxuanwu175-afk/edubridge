import { describe, expect, it } from "vitest";
import { getContentPack } from "@/content/registry";
import { mergeStates } from "@/lib/subdisplay";
import {
  selectTarget,
  stopReason,
  type GenerationAttempt,
} from "@/lib/orchestration";
import { selectQuestion, type TargetSignal } from "@/lib/questions";
import {
  allSubElementsPresent,
  isNotLanded,
  selectSubElementTarget,
} from "@/lib/subelements";
import type { QuestionBank } from "@/lib/types";

/**
 * S2-J2 targeting. 增补 D requires question selection to stay a pure,
 * deterministic function with the tie cases enumerated — no model judgment may
 * enter it — so every branch below is driven directly rather than through the
 * pipeline.
 */

const pack = getContentPack("A1")!;
const cp = (id: string) => pack.criterion.checkpoints.find((c) => c.id === id)!;

describe("selectSubElementTarget", () => {
  it("targets absent over present", () => {
    const t = selectSubElementTarget(cp("persona"), {
      "sub:persona.named_user": "present",
      "sub:persona.distinguishing_attribute": "absent",
    });
    expect(t?.id).toBe("sub:persona.distinguishing_attribute");
  });

  it("treats unclear as a gap worth asking about (clarification 1)", () => {
    // Read literally, "still absent" would leave an unclear sub-element
    // permanently unasked and therefore permanently unresolvable.
    const t = selectSubElementTarget(cp("persona"), {
      "sub:persona.named_user": "present",
      "sub:persona.distinguishing_attribute": "unclear",
    });
    expect(t?.id).toBe("sub:persona.distinguishing_attribute");
    expect(isNotLanded("unclear")).toBe(true);
    expect(isNotLanded("absent")).toBe(true);
    expect(isNotLanded("present")).toBe(false);
  });

  it("weight decides before state does", () => {
    // named_user (weight 2, unclear) outranks the attribute (weight 1, absent)
    const t = selectSubElementTarget(cp("persona"), {
      "sub:persona.named_user": "unclear",
      "sub:persona.distinguishing_attribute": "absent",
    });
    expect(t?.id).toBe("sub:persona.named_user");
  });

  it("at EQUAL weight, absent beats unclear (clarification 1)", () => {
    // context's two halves are co-equal on purpose, which is what makes this
    // tiebreak reachable at all.
    const [a, b] = cp("context").sub_elements!;
    expect(a.weight).toBe(b.weight);
    expect(
      selectSubElementTarget(cp("context"), {
        [a.id]: "unclear",
        [b.id]: "absent",
      })?.id
    ).toBe(b.id);
    // ...and symmetrically, so the result is not just declaration order
    expect(
      selectSubElementTarget(cp("context"), {
        [a.id]: "absent",
        [b.id]: "unclear",
      })?.id
    ).toBe(a.id);
  });

  it("equal weight and equal state falls back to declaration order", () => {
    const [a] = cp("context").sub_elements!;
    const t = selectSubElementTarget(cp("context"), {
      "sub:context.place": "absent",
      "sub:context.occasion": "absent",
    });
    expect(t?.id).toBe(a.id);
  });

  it("skips targets already consumed this generation", () => {
    const t = selectSubElementTarget(
      cp("persona"),
      {
        "sub:persona.named_user": "absent",
        "sub:persona.distinguishing_attribute": "absent",
      },
      new Set(["sub:persona.named_user"])
    );
    expect(t?.id).toBe("sub:persona.distinguishing_attribute");
  });

  it("returns null when everything has landed", () => {
    expect(
      selectSubElementTarget(cp("persona"), {
        "sub:persona.named_user": "present",
        "sub:persona.distinguishing_attribute": "present",
      })
    ).toBeNull();
  });

  it("returns null when every remaining target is spent", () => {
    expect(
      selectSubElementTarget(
        cp("persona"),
        {
          "sub:persona.named_user": "absent",
          "sub:persona.distinguishing_attribute": "absent",
        },
        new Set([
          "sub:persona.named_user",
          "sub:persona.distinguishing_attribute",
        ])
      )
    ).toBeNull();
  });

  it("an unreported sub-element counts as not landed, not as present", () => {
    // A model that omits a key must not thereby grant it.
    expect(selectSubElementTarget(cp("persona"), {})?.id).toBe(
      "sub:persona.named_user"
    );
  });
});

describe("allSubElementsPresent (elements_unlinked trigger, clarification 2)", () => {
  it("true only when every half is present", () => {
    expect(
      allSubElementsPresent(cp("persona"), {
        "sub:persona.named_user": "present",
        "sub:persona.distinguishing_attribute": "present",
      })
    ).toBe(true);
  });

  it("one unclear is enough to stop it — unclear is not 'detected'", () => {
    expect(
      allSubElementsPresent(cp("persona"), {
        "sub:persona.named_user": "present",
        "sub:persona.distinguishing_attribute": "unclear",
      })
    ).toBe(false);
  });

  it("absent likewise, and an empty report likewise", () => {
    expect(
      allSubElementsPresent(cp("persona"), {
        "sub:persona.named_user": "present",
        "sub:persona.distinguishing_attribute": "absent",
      })
    ).toBe(false);
    expect(allSubElementsPresent(cp("persona"), {})).toBe(false);
  });

  it("a checkpoint with no sub-elements declared is never 'unlinked'", () => {
    expect(allSubElementsPresent({ sub_elements: [] }, {})).toBe(false);
    expect(allSubElementsPresent({ sub_elements: undefined }, {})).toBe(false);
  });
});

describe("selectQuestion freshness ordering (增补 D)", () => {
  // Two-part questions carrying one point each (S2-P1 rulings 2 and 4).
  const tq = (id: string, en: string, zh: string, targets: string[] = []) => ({
    id, en, zh,
    in_answer_en: "x", in_answer_zh: "x",
    primary_target: targets[0] ?? id,
    targets: targets.length ? targets : [id],
  });
  const bank: QuestionBank = {
    criterion_id: "A1",
    version: "test",
    selection: "test",
    sets: {
      j: [
        tq("q1", "one?", "一？"),
        tq("q2", "two?", "二？", ["restates_cause"]),
        tq("q3", "three?", "三？", ["sub:justification.consequence"]),
        tq("q4", "four?", "四？", ["restates_cause"]),
      ],
    },
  };
  const sub = (from: TargetSignal["from"]): TargetSignal => ({
    label: "sub:justification.consequence",
    from,
    kind: "sub_element",
  });
  const code = (from: TargetSignal["from"]): TargetSignal => ({
    label: "restates_cause",
    from,
    kind: "reason_code",
  });

  it("both labels present, sub-element fresher → sub-element wins", () => {
    expect(selectQuestion(bank, "j", [], [code("scan"), sub("answer")])!.question.id).toBe("q3");
  });

  it("the rule is freshness, not type: a fresher reason code beats a stale sub-element", () => {
    // This is the case that proves the ordering is not "sub-elements always
    // win" wearing a freshness costume.
    expect(selectQuestion(bank, "j", [], [sub("scan"), code("answer")])!.question.id).toBe("q2");
  });

  it("same event → sub-element first, as the tiebreak within one event", () => {
    expect(selectQuestion(bank, "j", [], [code("scan"), sub("scan")])!.question.id).toBe("q3");
  });

  it("only a sub-element label", () => {
    expect(selectQuestion(bank, "j", [], [sub("answer")])!.question.id).toBe("q3");
  });

  it("only a reason code", () => {
    expect(selectQuestion(bank, "j", [], [code("scan")])!.question.id).toBe("q2");
  });

  it("neither → the next unasked angle in pool order", () => {
    expect(selectQuestion(bank, "j", [], [])!.question.id).toBe("q1");
    expect(selectQuestion(bank, "j", [])!.question.id).toBe("q1");
  });

  it("a label with no question left passes the turn to the next label", () => {
    // Ruling 3 removed the rung, so this case is now expressed the way it
    // actually happens: q3 is the sub-element's only question and it has been
    // asked, so the reason code takes the turn. A label with nothing to offer
    // must not consume the turn and leave the student unasked.
    expect(
      selectQuestion(bank, "j", ["q3"], [sub("answer"), code("scan")])!.question.id
    ).toBe("q2");
  });

  it("a consumed target falls through to the next label", () => {
    expect(
      selectQuestion(bank, "j", ["q3"], [sub("answer"), code("scan")])!.question.id
    ).toBe("q2");
  });

  it("every targeted question asked → the unasked ladder question", () => {
    const q = selectQuestion(bank, "j", ["q2", "q3", "q4"], [sub("answer"), code("scan")]);
    expect(q!.question.id).toBe("q1");
  });

  // S2-J2 cross-generation freshness.
  it("prefers a session-unasked question for the target over any reuse", () => {
    // q3 already asked, but q3 is the ONLY sub-element question; the reason
    // code still has unasked q2, and freshness across the session outranks the
    // stale sub-element label.
    expect(
      selectQuestion(bank, "j", ["q3"], [sub("answer"), code("scan")])!.question.id
    ).toBe("q2");
  });

  it("reuses only after the pool is exhausted, and takes the FIRST for the label", () => {
    // Everything asked. Reuse is allowed now — and with the ladder gone there
    // is no "sharpest" question to prefer, so pool order decides here as it
    // does in every other branch.
    const q = selectQuestion(bank, "j", ["q1", "q2", "q3", "q4"], [code("scan")]);
    expect(q!.question.id).toBe("q2");
    expect(q!.matched).toBe("restates_cause");
  });

  it("reports WHICH label it was selected for", () => {
    // The consumption rule rides on this: a question with two tags consumes
    // only the one it was chosen for.
    const twoTags: QuestionBank = {
      ...bank,
      sets: {
        j: [
          tq("q1", "one?", "一？", [
            "sub:evidence.checkable_source",
            "sub:evidence.supports_problem",
          ]),
        ],
      },
    };
    const q = selectQuestion(twoTags, "j", [], [
      { label: "sub:evidence.supports_problem", from: "answer", kind: "sub_element" },
    ]);
    expect(q!.matched).toBe("sub:evidence.supports_problem");
    // the co-tag is NOT what it was chosen for, so it is not consumed
    expect(q!.matched).not.toBe("sub:evidence.checkable_source");
  });

  it("the legacy string form still behaves as a scan-derived reason code", () => {
    expect(selectQuestion(bank, "j", [], "restates_cause")!.question.id).toBe("q2");
  });
});

/**
 * 选题输入缺陷 (2026-08-10) — the third instance of "one answer's view vs the
 * board's view", and the first whose consequence was BEHAVIOUR rather than
 * copy: the orchestrator aimed a question at a half the board already showed
 * filled, and aimed with no view at all whenever the priority moved.
 *
 * Orchestration was never wrong. These pins are about the STATE it is handed,
 * so they are written on the merge and on selectTarget together — the pair is
 * the contract.
 */
describe("选题输入 — orchestration reads the merged board, never one answer", () => {
  const evidence = pack.criterion.checkpoints.find((c) => c.id === "evidence")!;
  const SOURCE = "sub:evidence.checkable_source";
  const SUPPORTS = "sub:evidence.supports_problem";
  // The production sequence: scan lit checkable_source; E2-1 was served for
  // supports_problem and failed.
  const afterFailedE21: GenerationAttempt[] = [
    { checkpointId: "evidence", targetSubId: SUPPORTS, satisfied: false, litUp: false },
  ];
  const boardLit = { [SOURCE]: "present" as const };
  // What a failed E2-1 reports: it never mentioned the source, so it says absent.
  const answerSaysNothing = { [SOURCE]: "absent" as const, [SUPPORTS]: "absent" as const };

  it("pin 1 — a half already lit on the board is never targeted (same checkpoint)", () => {
    const merged = mergeStates(boardLit, answerSaysNothing);
    const c = selectTarget(evidence, merged, afterFailedE21)!;
    expect(c.subElement.id).toBe(SUPPORTS);
  });

  it("pin 1b — and the un-merged input is what used to break it (guard bites)", () => {
    // Known positive: the exact input the route passed before the fix picks the
    // lit half. Without this the pin above could pass for unrelated reasons.
    const c = selectTarget(evidence, answerSaysNothing, afterFailedE21)!;
    expect(c.subElement.id).toBe(SOURCE);
  });

  it("pin 2 — cross-checkpoint: the board is read there too, not treated as empty", () => {
    // The worse half. The route used to pass {} for any checkpoint other than
    // the one just answered, so a scan-lit half was invisible to targeting.
    const persona = pack.criterion.checkpoints.find((c) => c.id === "persona")!;
    const NAMED = "sub:persona.named_user";
    const ATTR = "sub:persona.distinguishing_attribute";
    const board = { [NAMED]: "present" as const };
    expect(selectTarget(persona, mergeStates(board, {}), [])!.subElement.id).toBe(ATTR);
    // ...and with the old empty view it picks the lit one, by weight.
    expect(selectTarget(persona, {}, [])!.subElement.id).toBe(NAMED);
  });

  it("pin 3 — one answer's absent cannot overturn the board's present", () => {
    expect(mergeStates(boardLit, answerSaysNothing)[SOURCE]).toBe("present");
  });

  it("pin 4 — one answer's present DOES light a half the board had dark", () => {
    // Paired with pin 3 on purpose: together they prove this is a merge, not
    // "the board overrides the answer". Under an override the newly confirmed
    // half could never appear, and the student would answer into a void.
    const merged = mergeStates({ [SUPPORTS]: "absent" }, { [SUPPORTS]: "present" });
    expect(merged[SUPPORTS]).toBe("present");
    expect(selectTarget(evidence, mergeStates(boardLit, { [SUPPORTS]: "present" }), [])).toBeNull();
  });

  it("pin 5 — both halves lit is completion, not a stop", () => {
    const merged = mergeStates(boardLit, { [SUPPORTS]: "present" });
    expect(selectTarget(evidence, merged, afterFailedE21)).toBeNull();
    expect(stopReason(evidence, merged, afterFailedE21)).toBeNull();
  });

  it("pin 6 — unclear is still a gap, and still loses to a present", () => {
    // The graded merge has to survive the middle state: `unclear` outranks
    // `absent` (so it is not silently downgraded) and loses to `present` (so a
    // confirmed half is not re-opened by a later hedge).
    expect(mergeStates({ [SOURCE]: "unclear" }, { [SOURCE]: "absent" })[SOURCE]).toBe("unclear");
    expect(mergeStates({ [SOURCE]: "present" }, { [SOURCE]: "unclear" })[SOURCE]).toBe("present");
    const c = selectTarget(evidence, { [SOURCE]: "unclear", [SUPPORTS]: "present" }, [])!;
    expect(c.subElement.id).toBe(SOURCE);
  });

  it("pin 7 — merging states touches nothing but states", () => {
    // The whole fix is an input swap. Nothing here returns a verdict, a cause,
    // a span or a status, and selectTarget never has.
    const merged = mergeStates(boardLit, answerSaysNothing);
    expect(Object.keys(merged).sort()).toEqual([SOURCE, SUPPORTS].sort());
    for (const v of Object.values(merged)) {
      expect(["present", "absent", "unclear"]).toContain(v);
    }
    const c = selectTarget(evidence, merged, afterFailedE21)!;
    expect(Object.keys(c).sort()).toEqual(["phase", "rung", "subElement"]);
  });
});
