import { describe, expect, it } from "vitest";
import { getContentPack } from "@/content/registry";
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
  const bank: QuestionBank = {
    criterion_id: "A1",
    version: "test",
    selection: "test",
    sets: {
      j: [
        { id: "q1", en: "one?", zh: "一？" },
        { id: "q2", en: "two?", zh: "二？", targets: ["restates_cause"] },
        { id: "q3", en: "three?", zh: "三？", targets: ["sub:justification.consequence"] },
        { id: "q4", en: "four?", zh: "四？", targets: ["restates_cause"] },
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
    expect(selectQuestion(bank, "j", 0, [], [code("scan"), sub("answer")])!.id).toBe("q3");
  });

  it("the rule is freshness, not type: a fresher reason code beats a stale sub-element", () => {
    // This is the case that proves the ordering is not "sub-elements always
    // win" wearing a freshness costume.
    expect(selectQuestion(bank, "j", 0, [], [sub("scan"), code("answer")])!.id).toBe("q2");
  });

  it("same event → sub-element first, as the tiebreak within one event", () => {
    expect(selectQuestion(bank, "j", 0, [], [code("scan"), sub("scan")])!.id).toBe("q3");
  });

  it("only a sub-element label", () => {
    expect(selectQuestion(bank, "j", 0, [], [sub("answer")])!.id).toBe("q3");
  });

  it("only a reason code", () => {
    expect(selectQuestion(bank, "j", 0, [], [code("scan")])!.id).toBe("q2");
  });

  it("neither → the pure ladder", () => {
    expect(selectQuestion(bank, "j", 0, [], [])!.id).toBe("q1");
    expect(selectQuestion(bank, "j", 0, [])!.id).toBe("q1");
  });

  it("no targeted question at or below the rung → the next label, then the ladder", () => {
    // q3 sits at depth 2, so from rung 3 the sub-element has nothing to offer;
    // the reason code's q4 does. A label with no question must not consume the
    // turn and leave the student unasked.
    expect(selectQuestion(bank, "j", 3, [], [sub("answer"), code("scan")])!.id).toBe("q4");
  });

  it("a consumed target falls through to the next label", () => {
    expect(
      selectQuestion(bank, "j", 0, ["q3"], [sub("answer"), code("scan")])!.id
    ).toBe("q2");
  });

  it("every label exhausted → the ladder, never a repeat", () => {
    const q = selectQuestion(bank, "j", 0, ["q2", "q3", "q4"], [sub("answer"), code("scan")]);
    expect(q!.id).toBe("q1");
  });

  it("the legacy string form still behaves as a scan-derived reason code", () => {
    expect(selectQuestion(bank, "j", 0, [], "restates_cause")!.id).toBe("q2");
  });
});
