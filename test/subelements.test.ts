import { describe, expect, it } from "vitest";
import { getContentPack } from "@/content/registry";
import { runRules } from "@/lib/rules/engine";
import { mergeVerdicts } from "@/lib/merge";
import { buildScanViewModel } from "@/lib/viewmodel";
import { buildVerdictJsonSchema, type AiVerdict } from "@/lib/ai/schema";
import { buildSystemPrompt } from "@/lib/ai/prompt";
import { buildAnswerSystemPrompt } from "@/lib/ai/answer";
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
        // schema v7: reported inside each verdict. The item schema is shared by
        // all five checkpoints, so any of the ten ids can arrive on any row —
        // which is what merge's filter exists to handle.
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
    const r = merge(ai({ persona: { "sub:persona.named_user": "present" } }));
    const zh = buildScanViewModel(pack, ui, r, "zh").rows.find(
      (x) => x.pointId === "persona"
    )!;
    expect(zh.subElements[0].label).toBe("指名了具体的人或人群");
  });

  it("the DEFINITION never reaches the view model, only the label", () => {
    // `note` reaches neither the model (closed road, pinned below) nor the
    // screen. The screen half is red line 3: "age, role, routine, environment,
    // or a limitation they live with" rendered to a student is a menu of
    // content directions. Asserted over every definition rather than one
    // literal, so rewording a definition cannot quietly retire this check.
    const rendered = JSON.stringify(
      buildScanViewModel(pack, ui, merge(ai(everySub("present"))), "en")
    );
    const notes = pack.criterion.checkpoints
      .flatMap((c) => c.sub_elements ?? [])
      .map((se) => se.note)
      .filter((n): n is string => Boolean(n));
    expect(notes.length).toBe(10);
    for (const note of notes) {
      expect(rendered, `definition leaked: ${note}`).not.toContain(note);
    }
    // ...while the labels DO render, so this is not passing by rendering nothing
    expect(rendered).toContain("A specific person or group");
  });
});

describe("S2-J1 wire schema (v7) — and why v8 was withdrawn", () => {
  it("sub_elements is reported INSIDE each verdict, and is not required", () => {
    // v8 hoisted this to the top level and required all ten, to stop "missing"
    // verdicts silently omitting the halves (42 of 55 did). It worked — and it
    // cost the scan battle 83/84/82 → 77/70/64 with 23 illegal flips, with
    // `problem` and `context` collapsing toward `missing`. Merge never read the
    // marks either way; obliging the MODEL to produce them was enough. Withdrawn
    // by ruling, back to the last configuration measured green.
    //
    // The omission defect is therefore open and accepted for now, mitigated at
    // the display layer: no data → no marks (below), so an unreported half
    // renders as nothing rather than as a hollow mark claiming absence.
    const schema = buildVerdictJsonSchema(pack.criterion) as {
      required: string[];
      properties: {
        verdicts: {
          items: {
            required: string[];
            properties: {
              sub_elements: {
                required?: string[];
                properties?: Record<string, { enum?: string[] }>;
              };
            };
          };
        };
      };
    };
    const ids = pack.criterion.checkpoints.flatMap((c) =>
      (c.sub_elements ?? []).map((s) => s.id)
    );

    expect(schema.required).not.toContain("sub_elements");
    const item = schema.properties.verdicts.items;
    // The KEY is required on each verdict...
    expect(item.required).toContain("sub_elements");
    const sub = item.properties.sub_elements;
    // ...but none of the ten ids inside it is. That gap is the omission defect
    // in one line: `sub_elements: {}` satisfies this schema completely, and on
    // "missing" verdicts that is what the model returned.
    expect(sub.required).toBeUndefined();
    expect(Object.keys(sub.properties!)).toEqual(ids);
    for (const id of ids) {
      expect(sub.properties![id].enum).toEqual(["present", "absent", "unclear"]);
    }
  });

  it("sub-element DEFINITIONS never enter either prompt — this road is closed", () => {
    // Shipping the pack's definitions to the model was tried on the scan path
    // and reverted: it did not move the cell it was aimed at, and it collapsed
    // evidence toward "missing" by being read as a criterion, overturning the
    // presence-vs-fit boundary (rule 9 / J2). Architect ruling: reintroducing
    // sub-element definitions as a judgment input is a judgment change, to be
    // ruled on before attempted. This pin is that ruling, enforced.
    const scan = buildSystemPrompt(pack.criterion);
    const answer = buildAnswerSystemPrompt(pack.criterion);
    const notes = pack.criterion.checkpoints
      .flatMap((c) => c.sub_elements ?? [])
      .map((se) => se.note)
      .filter((n): n is string => Boolean(n));
    expect(notes.length).toBe(10);
    for (const note of notes) {
      expect(scan, `definition entered the scan prompt: ${note}`).not.toContain(note);
      expect(answer, `definition entered the answer prompt: ${note}`).not.toContain(note);
    }
    // The ids still go, so this is not passing by shipping nothing.
    expect(scan).toContain("sub:evidence.checkable_source");
  });
});

describe("no data → no marks (architect ruling)", () => {
  it("an L1-locked checkpoint renders no marks at all", () => {
    // Two hollow marks would be the display layer asserting an absence the
    // pipeline never claimed.
    const bare = "I want to make something.";
    const r = merge(ai({ persona: { "sub:persona.named_user": "present" } }), bare);
    const row = buildScanViewModel(pack, ui, r, "en").rows.find(
      (x) => x.pointId === "persona"
    )!;
    expect(row.status).toBe("missing");
    expect(row.subElements).toEqual([]);
  });

  it("a partially reported checkpoint renders only what was reported", () => {
    const r = merge(ai({ persona: { "sub:persona.named_user": "absent" } }));
    const row = buildScanViewModel(pack, ui, r, "en").rows.find(
      (x) => x.pointId === "persona"
    )!;
    expect(row.subElements).toHaveLength(1);
    expect(row.subElements[0].id).toBe("sub:persona.named_user");
  });
});
