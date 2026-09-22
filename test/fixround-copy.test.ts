import { describe, expect, it } from "vitest";
import { getContentPack, getUiCopy } from "@/content/registry";
import { getTaskRegistry, listTeacherPacks } from "@/content/tasks/loader";
import { composeSubElementRevise } from "@/lib/answer-copy";

/**
 * The fix round's step 2 (§三): copy that reaches the recording. Two guards
 * the order asks for by name — what the English "still open" sentences may
 * say, and which Chinese third person may be used for the persona.
 */

const pack = getContentPack("A1")!;
const en = getUiCopy("en");

describe("the English sub-element sentences say what is open, not what the answer failed to do", () => {
  const partialShape = en.revise.sub_element_partial.split("{")[0];
  const openShape = en.revise.sub_element_open_only.split("{")[0];

  it("every checkpoint, every combination of halves: one of the two shapes, and never 'detect'", () => {
    const states = ["present", "absent", "unclear"] as const;
    let sentences = 0;
    for (const cp of pack.criterion.checkpoints) {
      const subs = cp.sub_elements ?? [];
      if (subs.length === 0) continue;
      const labels = subs.map((s) => ({ id: s.id, label: s.label_en }));
      // every assignment of the three states across this checkpoint's halves
      const total = states.length ** subs.length;
      for (let n = 0; n < total; n++) {
        const combo = Object.fromEntries(
          subs.map((s, i) => [s.id, states[Math.floor(n / states.length ** i) % states.length]])
        );
        const text = composeSubElementRevise(en.revise, labels, combo);
        if (!text) continue;
        sentences++;
        expect(text.startsWith(partialShape) || text.startsWith(openShape), `${cp.id}: ${text}`).toBe(true);
        expect(text, `${cp.id}: ${text}`).not.toMatch(/detect/i);
        expect(text, `${cp.id}: ${text}`).not.toContain("has not confirmed");
      }
    }
    expect(sentences).toBeGreaterThan(20);
  });

  it("no English half is named in a way that only reads inside the old sentence", () => {
    // "that the source shows the problem happening" only parsed as English
    // after "has not confirmed:". Each label now stands on its own.
    for (const cp of pack.criterion.checkpoints) {
      for (const s of cp.sub_elements ?? []) {
        expect(s.label_en.startsWith("that "), `${s.id}: ${s.label_en}`).toBe(false);
      }
    }
  });
});

describe("the Chinese persona is not a 他", () => {
  // The singular 他 for the persona: 他们 (plural, other people), 他人 (other
  // people) and 其他 are a different word and stay.
  const SINGULAR_HE = /(?<!其)他(?![人们])/;

  /** Every Chinese string a student can see, official packs and teacher packs alike. */
  const studentFacing: [string, string][] = [];
  const walk = (node: unknown, path: string) => {
    if (typeof node === "string") {
      if (/zh/.test(path)) studentFacing.push([path, node]);
    } else if (Array.isArray(node)) node.forEach((v, i) => walk(v, `${path}[${i}]`));
    else if (node && typeof node === "object") {
      for (const [k, v] of Object.entries(node)) {
        if (k === "judge" || k === "notes" || k === "_note" || k.startsWith("_")) continue; // model-only or documentation
        walk(v, `${path}.${k}`);
      }
    }
  };
  walk(pack.criterion.display, "criteria.display");
  walk(pack.criterion.checkpoints, "criteria.checkpoints");
  walk(pack.feedback, "feedback");
  walk(pack.questions, "questions");
  for (const [key, tp] of Object.entries(listTeacherPacks())) walk(tp.display, `tasks.${key}.display`);
  walk(getTaskRegistry().schools, "tasks.registry");

  it("no student-visible Chinese string uses the singular 他 for the persona", () => {
    const hits = studentFacing.filter(([, v]) => SINGULAR_HE.test(v)).map(([p, v]) => `${p}: ${v.slice(0, 40)}`);
    expect(hits).toEqual([]);
    expect(studentFacing.length).toBeGreaterThan(100); // the guard reaches a real corpus
  });

  it("it bites, and it leaves the words that are not that 他 alone", () => {
    expect(SINGULAR_HE.test("① 他的年龄 ② 问卷里人数最多的是哪个年龄段。")).toBe(true);
    expect(SINGULAR_HE.test("他们怎么受的影响")).toBe(false);
    expect(SINGULAR_HE.test("他人的反馈")).toBe(false);
    expect(SINGULAR_HE.test("其他人")).toBe(false);
    expect(SINGULAR_HE.test("使用者的年龄")).toBe(false);
  });
});
