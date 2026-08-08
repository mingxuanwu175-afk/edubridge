import { describe, expect, it } from "vitest";
import { getContentPack } from "@/content/registry";
import { runRules } from "@/lib/rules/engine";
import { mergeVerdicts } from "@/lib/merge";
import { buildScanViewModel } from "@/lib/viewmodel";
import { buildVerdictJsonSchema, type AiVerdict } from "@/lib/ai/schema";
import { getUiCopy } from "@/content/registry";
import type { Verdict } from "@/lib/types";

/**
 * S2-J1 — sub-elements are STRICTLY NON-GATING. That decision is what made it
 * safe to ship ten new model-emitted enums into the one layer whose stability
 * is the product, so it has to be provable rather than stated.
 */

const pack = getContentPack("A1")!;
const ui = getUiCopy("en");

const TEXT =
  "Chen Hao is a Grade 9 student who walks fifteen minutes to the bus every morning. His schoolbag weighs about nine kilograms on the science-room scale. Because the bag is so heavy, his shoulder hurts in PE and the doctor found a strain. If nothing changes he will have to stop playing basketball this season. I surveyed twelve classmates and nine said their bags hurt their shoulders too.";
const SPANS: Record<string, string> = {
  persona:
    "Chen Hao is a Grade 9 student who walks fifteen minutes to the bus every morning",
  problem: "his shoulder hurts in PE and the doctor found a strain",
  context: "His schoolbag weighs about nine kilograms on the science-room scale",
  justification:
    "If nothing changes he will have to stop playing basketball this season",
  evidence:
    "I surveyed twelve classmates and nine said their bags hurt their shoulders too",
};

type SubState = "present" | "absent" | "unclear";

function ai(subs: Record<string, Record<string, SubState>>): AiVerdict {
  return {
    criterion_id: "A1",
    verdicts: ["persona", "problem", "context", "justification", "evidence"].map(
      (id) => ({
        checkpoint_id: id,
        verdict: "satisfied" as const,
        evidence_span: SPANS[id],
        reason_code: null,
        layer1_agreement: true,
        frame_link: "same" as const,
        sub_elements: subs[id] ?? {},
      })
    ) as AiVerdict["verdicts"],
    satisfied: [],
    uncertain: [],
    missing: [],
    evidence_role: "problem_exists",
    project_frame: { user_span: SPANS.persona, problem_span: SPANS.problem },
    priority_checkpoint_id: null,
    next_question_id: null,
  };
}

function merge(v: AiVerdict, text = TEXT) {
  return mergeVerdicts({
    pack,
    rules: runRules(pack.criterion, text),
    ai: v,
    studentText: text,
    knownStatuses: {},
  });
}

const statusesOf = (r: ReturnType<typeof merge>) =>
  Object.fromEntries(r.assessments.map((a) => [a.pointId, a.status])) as Record<
    string,
    Verdict
  >;

function everySub(state: SubState): Record<string, Record<string, SubState>> {
  const out: Record<string, Record<string, SubState>> = {};
  for (const cp of pack.criterion.checkpoints) {
    out[cp.id] = Object.fromEntries(
      (cp.sub_elements ?? []).map((s) => [s.id, state])
    );
  }
  return out;
}

describe("S2-J1 sub-elements are strictly non-gating", () => {
  it("all-absent sub-elements change no verdict", () => {
    expect(statusesOf(merge(ai(everySub("absent"))))).toEqual(
      statusesOf(merge(ai({})))
    );
  });

  it("all-present sub-elements change no verdict either", () => {
    // Both directions matter: non-gating means they cannot pull a verdict DOWN
    // and cannot push one UP.
    expect(statusesOf(merge(ai(everySub("present"))))).toEqual(
      statusesOf(merge(ai({})))
    );
  });

  it("nor causes, spans or priority", () => {
    const a = merge(ai({}));
    const b = merge(ai(everySub("absent")));
    expect(b.priorityPointId).toBe(a.priorityPointId);
    expect(b.assessments.map((x) => [x.cause, x.evidenceQuote])).toEqual(
      a.assessments.map((x) => [x.cause, x.evidenceQuote])
    );
  });

  it("a checkpoint never renders another checkpoint's marks", () => {
    // The wire schema is one flat map across all five checkpoints, because
    // structured output cannot key properties on a sibling field. The filter
    // in merge is the only thing keeping evidence's marks off the persona row.
    const r = merge(ai({ persona: { "sub:evidence.checkable_source": "present" } }));
    const persona = r.assessments.find((a) => a.pointId === "persona")!;
    expect(persona.subElements).toEqual({});
  });

  it("an L1-locked checkpoint carries no sub-element description", () => {
    // The lock is a proof of absence; the model never got to judge, so its
    // description of the halves is not worth carrying.
    const bare = "I want to make something.";
    const r = merge(ai({ persona: { "sub:persona.named_user": "present" } }), bare);
    const persona = r.assessments.find((a) => a.pointId === "persona")!;
    expect(persona.status).toBe("missing");
    expect(persona.subElements).toEqual({});
  });
});

describe("S2-J1 presentation constraints (增补 I / red line 2)", () => {
  it("the view model exposes marks and a dimension label — never a count", () => {
    const r = merge(
      ai({
        persona: {
          "sub:persona.named_user": "present",
          "sub:persona.distinguishing_attribute": "absent",
        },
      })
    );
    const row = buildScanViewModel(pack, ui, r, "en").rows.find(
      (x) => x.pointId === "persona"
    )!;
    expect(row.subElements).toEqual([
      {
        id: "sub:persona.named_user",
        label: "A specific person or group",
        present: true,
      },
      {
        id: "sub:persona.distinguishing_attribute",
        label: "A distinguishing attribute",
        present: false,
      },
    ]);
    for (const key of Object.keys(row)) {
      expect(key).not.toMatch(/count|total|score|percent/i);
    }
  });

  it("absent and unclear are indistinguishable to the client", () => {
    const pick = (state: SubState) =>
      buildScanViewModel(
        pack,
        ui,
        merge(ai({ persona: { "sub:persona.named_user": state } })),
        "en"
      ).rows.find((r) => r.pointId === "persona")!.subElements;
    expect(pick("absent")).toEqual(pick("unclear"));
  });

  it("labels are localised", () => {
    const zh = buildScanViewModel(pack, ui, merge(ai({})), "zh").rows.find(
      (r) => r.pointId === "persona"
    )!;
    expect(zh.subElements[0].label).toBe("指名了具体的人或人群");
  });

  it("the internal gloss never reaches the view model", () => {
    // criteria/A1.json documents P-b as "age / role / routine / limitation".
    // Rendered, that is a menu of content directions — red line 3.
    const gloss = pack.criterion.checkpoints
      .flatMap((c) => c.sub_elements ?? [])
      .map((s) => s.note ?? "")
      .join(" ");
    expect(gloss).toContain("age / role / routine / limitation");
    const rendered = JSON.stringify(buildScanViewModel(pack, ui, merge(ai({})), "en"));
    expect(rendered).not.toContain("age / role / routine / limitation");
  });
});

describe("S2-J1 wire schema", () => {
  it("declares a real enum for every sub-element id", () => {
    const schema = buildVerdictJsonSchema(pack.criterion) as {
      properties: {
        verdicts: {
          items: {
            required: string[];
            properties: {
              sub_elements: { properties: Record<string, { enum?: string[] }> };
            };
          };
        };
      };
    };
    const item = schema.properties.verdicts.items;
    expect(item.required).toContain("sub_elements");
    const ids = pack.criterion.checkpoints.flatMap((c) =>
      (c.sub_elements ?? []).map((s) => s.id)
    );
    expect(Object.keys(item.properties.sub_elements.properties)).toEqual(ids);
    for (const id of ids) {
      expect(item.properties.sub_elements.properties[id].enum).toEqual([
        "present",
        "absent",
        "unclear",
      ]);
    }
  });
});
