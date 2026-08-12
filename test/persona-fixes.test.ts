import { describe, expect, it } from "vitest";
import { getContentPack, getUiCopy } from "@/content/registry";
import { initialState, reducer, type Action, type QuickCheckState } from "@/hooks/useQuickCheck";

/**
 * The five fixes from the four-persona simulation round. Every one of them is
 * a display or copy defect: the judgment layer was right in all four sessions.
 */

const pack = getContentPack("A1")!;

describe("修一 — every route into editing the draft shows the draft", () => {
  const DRAFT = "my user is a student in my class";

  /**
   * EXHAUSTIVE over the actions that can land a student in a draft-editing
   * state. Pinned as a set rather than one case, because the defect was
   * precisely a route that S2-P2 forgot when it abolished the paste screen —
   * and a second forgotten route would look identical to a student.
   */
  const EDITING_ENTRIES: Action[] = [
    { type: "EDIT_DRAFT" },
    { type: "OPEN_SUBMIT" },
  ];

  it("lands on the workbench with the draft present, from every entry", () => {
    for (const action of EDITING_ENTRIES) {
      const before: QuickCheckState = {
        ...initialState,
        phase: "reviewing",
        draft: DRAFT,
      };
      const after = reducer(before, action);
      expect(after.phase, `${action.type} left the workbench`).toBe("submitReport");
      expect(after.draft, `${action.type} lost the draft`).toBe(DRAFT);
    }
  });

  it("the abolished paste screen is not reachable from a session with a draft", () => {
    // RESET is the one deliberate way back, and it is a different promise:
    // the student asked for a blank slate, and the copy says so.
    for (const action of EDITING_ENTRIES) {
      const after = reducer(
        { ...initialState, phase: "reviewing", draft: DRAFT },
        action
      );
      expect(after.phase).not.toBe("input");
    }
    expect(reducer({ ...initialState, draft: DRAFT }, { type: "RESET" }).draft).toBe("");
  });
});

describe("修四 — inserted marks survive a re-render, and reset with the generation", () => {
  it("three inserts hold three marks at once", () => {
    // The tester inserted three answers and watched the first two labels snap
    // back to "Insert into draft", with no way to tell whether the text had
    // been dropped.
    let s: QuickCheckState = { ...initialState, phase: "submitReport" };
    for (const key of ["persona:0", "problem:0", "evidence:1"]) {
      s = reducer(s, { type: "MARK_INSERTED", key });
    }
    expect(s.insertedAnswers).toEqual(["persona:0", "problem:0", "evidence:1"]);
  });

  it("marking the same insert twice does not duplicate it", () => {
    let s: QuickCheckState = { ...initialState };
    s = reducer(s, { type: "MARK_INSERTED", key: "persona:0" });
    const again = reducer(s, { type: "MARK_INSERTED", key: "persona:0" });
    expect(again).toBe(s);
  });
});

describe("修二 / 修五 — the Chinese interface says it in Chinese", () => {
  const zh = getUiCopy("zh");

  it("tells the student there is nothing to upload, in both languages", () => {
    expect(getUiCopy("en").input.no_upload_note).toMatch(/nothing to upload/i);
    expect(zh.input.no_upload_note).toContain("不需要上传");
  });

  it("no structural UI word is left in bare English on the Chinese side", () => {
    // The tester's own point: rubric terms are worth keeping in English with a
    // gloss, but "checkpoint" and "Summary" are OUR words for OUR screen, and
    // leaving them untranslated puts a roadblock exactly where the weakest
    // reader needs the most footing.
    const BARE = /\b(checkpoint|summary)\b/i;
    const offenders: string[] = [];
    const walk = (o: unknown, path: string) => {
      if (typeof o === "string") {
        if (path.startsWith("_") || path.includes("._status")) return;
        if (BARE.test(o)) offenders.push(`${path}: ${o}`);
      } else if (o && typeof o === "object") {
        for (const [k, v] of Object.entries(o)) walk(v, path ? `${path}.${k}` : k);
      }
    };
    walk(zh, "ui");
    // ...and everything else the Chinese interface renders, not just ui.zh:
    // the criterion's display block and the feedback pack reach the screen too.
    walk(pack.criterion.display.label_zh, "criterion.label");
    walk(pack.criterion.display.subtitle_zh, "criterion.subtitle");
    walk(pack.criterion.display.unit_noun_zh, "criterion.unit_noun");
    walk(pack.criterion.display.provenance_zh, "criterion.provenance");
    for (const cp of pack.criterion.checkpoints) {
      walk(cp.name_zh, `cp.${cp.id}.name`);
      walk(cp.why_it_matters_zh, `cp.${cp.id}.why`);
      walk(cp.student_description_zh, `cp.${cp.id}.desc`);
      for (const se of cp.sub_elements ?? []) walk(se.label_zh, `sub.${se.id}`);
    }
    walk(pack.feedback.rationale.zh, "feedback.rationale");
    walk(pack.feedback.revise.zh, "feedback.revise");
    expect(offenders).toEqual([]);
  });

  it("no leftover English-style spacing around Chinese words", () => {
    // A mechanical term swap leaves "这个检查点 为什么重要" — the space is a
    // ghost of the English word that used to sit there, and Chinese does not
    // write it.
    const bad: string[] = [];
    const scan = (o: unknown, path: string) => {
      if (typeof o === "string") {
        if (/[一-鿿] +[一-鿿]/.test(o)) bad.push(`${path}: ${o}`);
      } else if (o && typeof o === "object") {
        for (const [k, v] of Object.entries(o)) scan(v, path ? `${path}.${k}` : k);
      }
    };
    scan(zh, "ui");
    expect(bad).toEqual([]);
  });

  it("rubric terms that DO stay in English carry a Chinese gloss on first use", () => {
    const placeholder = pack.criterion.task_layer?.input_guidance_zh ?? "";
    for (const [term, gloss] of [
      ["Problem Statement", "问题陈述"],
      ["persona", "使用者画像"],
      ["design brief", "设计说明"],
    ] as const) {
      expect(placeholder).toContain(term);
      expect(placeholder, `${term} has no gloss`).toContain(gloss);
    }
  });

  it("the two phrases the tester could not parse are gone", () => {
    const evidence = pack.criterion.checkpoints.find((c) => c.id === "evidence")!;
    expect(evidence.why_it_matters_zh).not.toContain("读起来是两回事");
    expect(pack.criterion.display.provenance_zh).not.toContain("PCUP");
    const linked = pack.criterion.checkpoints
      .flatMap((c) => c.sub_elements ?? [])
      .find((s) => s.id === "sub:justification.linked_to_problem")!;
    expect(linked.label_zh).toBe("代价确实是这个问题造成的");
  });
});
