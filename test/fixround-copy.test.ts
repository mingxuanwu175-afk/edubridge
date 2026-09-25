import { describe, expect, it } from "vitest";
import { getContentPack, getUiCopy } from "@/content/registry";
import { composeSubElementRevise } from "@/lib/answer-copy";

/**
 * The fix round's step 2 (§三): copy that reaches the recording. The order
 * asked for two guards by name — what the English "still open" sentences may
 * say, and which Chinese third person may be used for the persona. The second
 * is retired; see the note below.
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

/*
 * The second guard, "the Chinese persona is not a 他", is retired (fix round 2,
 * item 8). Step 2's pronoun pass replaced 他 in approved question and feedback
 * copy that the product owner never saw; item 8 restores that copy, and whether
 * 他 should stand for a persona who may be a girl (persona test C5) is the
 * product owner's open ruling, not this file's. A guard asserting either answer
 * would be deciding it. When the ruling comes, the guard comes back in its
 * direction. The question bank is now held to the master word for word instead
 * (test/question-master.test.ts).
 */
