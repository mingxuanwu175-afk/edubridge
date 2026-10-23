import { describe, expect, it } from "vitest";
import { getContentPack, getUiCopy } from "@/content/registry";
import { runMockScan } from "@/lib/mock";
import { buildScanViewModel } from "@/lib/viewmodel";
import { openNoteFor } from "@/lib/open-note";

/**
 * A2 fix round 1, U17: on A2's answer card, once the student has answered,
 * a still-unlit half that carries a definition line for the student shows it
 * under the feedback. Only A2's "what you will do yourself" half has one.
 */

const METHOD = "sub:primary.method";
const rows = (board: "A1" | "A2", lang: "en" | "zh") => {
  const pack = getContentPack(board)!;
  return buildScanViewModel(pack, getUiCopy(lang), runMockScan(pack, "a draft", {}, lang), lang).rows;
};
const primary = (lang: "en" | "zh") => rows("A2", lang).find((r) => r.pointId === "primary")!.subElementsDefined;

describe("U17 · when the definition line shows", () => {
  it("answered at least once, the half still unlit: shown, whatever the card says above it", () => {
    const note = primary("en").find((h) => h.id === METHOD)!.openNote!;
    expect(note).toBeTruthy();
    expect(openNoteFor(primary("en"), {}, 1)).toBe(note);
    expect(openNoteFor(primary("en"), { [METHOD]: "absent" }, 2)).toBe(note);
    expect(openNoteFor(primary("en"), { [METHOD]: "unclear" }, 1)).toBe(note);
  });
  it("the half lit on the board: not shown", () => {
    expect(openNoteFor(primary("en"), { [METHOD]: "present" }, 1)).toBeNull();
  });
  it("not answered yet: not shown", () => {
    expect(openNoteFor(primary("en"), {}, 0)).toBeNull();
  });
  it("the Chinese view carries the Chinese line", () => {
    expect(primary("zh").find((h) => h.id === METHOD)!.openNote).toContain("一手研究");
  });
});

describe("U17 · halves with no line", () => {
  it("A2's other halves carry none", () => {
    for (const row of rows("A2", "en")) {
      for (const h of row.subElementsDefined) if (h.id !== METHOD) expect("openNote" in h, h.id).toBe(false);
    }
  });
  it("A1 carries none, so nothing shows there", () => {
    for (const row of rows("A1", "en")) {
      expect(openNoteFor(row.subElementsDefined, {}, 1)).toBeNull();
      for (const h of row.subElementsDefined) expect("openNote" in h).toBe(false);
    }
  });
});
