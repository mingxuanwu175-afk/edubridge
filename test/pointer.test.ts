import { describe, expect, it } from "vitest";
import { getContentPack, getUiCopy } from "@/content/registry";
import { buildChrome } from "@/lib/chrome";
import { runMockScan } from "@/lib/mock";
import { buildScanViewModel } from "@/lib/viewmodel";
import { pointerLine, pointerNotice } from "@/lib/pointer";
import { initialState, reducer, type QuickCheckState } from "@/hooks/useQuickCheck";

/**
 * A2 fix round 2, V2 (R20), narrowed after the truth check (the architect's
 * ruling): only a line starting [Image, [Photo, [Picture or [Screenshot raises
 * the result page's line (lib/pointer.ts). Test text only.
 */

const PLAN = "Research plan for a desk organiser.\nPrimary research: I will measure ten desks.";

describe("picture lines (A2 fix round 2, V2)", () => {
  it("a line starting with one of the four shapes: yes", () => {
    expect(pointerLine(`${PLAN}\n[Photo: my desk]`)).toBe("[Photo: my desk]");
    expect(pointerLine(`${PLAN}\n[Image 1]\nMore text after it.`)).toBe("[Image 1]");
    expect(pointerLine(`[Picture: the lamp]\n${PLAN}`)).toBe("[Picture: the lamp]");
    expect(pointerLine(`${PLAN}\n  [Screenshot 2]`)).toBe("[Screenshot 2]");
  });
  it("the sentences the truth check held the wider triggers on: no", () => {
    expect(pointerLine(`${PLAN}\nI will make a mind map to see what users need most.`)).toBeNull();
    expect(pointerLine(`Mind map\n- comfort\n- size\n${PLAN}\nAs you can see in my mind map, comfort is the biggest need.`)).toBeNull();
    expect(pointerLine(`${PLAN}\nEmail the questionnaire to the class as an attached file.`)).toBeNull();
  });
  it("the other shapes once named are not raised either", () => {
    expect(pointerLine(`${PLAN}\n[Diagram of the stand]`)).toBeNull();
    expect(pointerLine(`${PLAN}\n[Figure 2]`)).toBeNull();
    expect(pointerLine(`${PLAN}\n(Image: survey results)`)).toBeNull();
    expect(pointerLine(`Check my mind map on my drive.\n${PLAN}`)).toBeNull();
    expect(pointerLine(`${PLAN}\nPlease see the attached plan.`)).toBeNull();
  });
  it("words that only mention photos, a picture word mid-line, a web address: no", () => {
    expect(pointerLine(`I will take photos of desks.\n${PLAN}`)).toBeNull();
    expect(pointerLine(`I made a mind map of my ideas.\n${PLAN}`)).toBeNull();
    expect(pointerLine(`My notes [Photo: desk] are below.\n${PLAN}`)).toBeNull();
    expect(pointerLine(`[Image] www.example.com/photo.png\n${PLAN}`)).toBeNull();
    expect(pointerLine(`[Photo] https://example.com/desk.jpg`)).toBeNull();
  });
  it("only where the word stands for a picture: a topic word or a modifier in brackets is left alone (the second truth check)", () => {
    for (const line of [
      "[Picture frame survey: what size do pupils want?]",
      "[Image quality]",
      "[Picture-frame survey: what size do pupils want?]",
      "[Photo-sharing app survey: who uses it and why?]",
      "[Picture-perfect desks]",
      "[Image-editing software comparison]",
      "[Screenshot-tool interview]",
      "[Image of our school: what do Year 7s think of it?]",
      "[Photo of the Week board: what do students want to see?]",
      "[Picture of Health campaign research]",
      "[picture of the lamp]",
      "[Screenshot of my survey]",
    ]) {
      expect(pointerLine(`${line}\n${PLAN}`), line).toBeNull();
    }
    expect(pointerLine(`[Photos 1-3: the desks]\n${PLAN}`)).toBe("[Photos 1-3: the desks]");
    expect(pointerLine(`[Image - my desk]\n${PLAN}`)).toBe("[Image - my desk]");
    expect(pointerLine(`[Photo]\n${PLAN}`)).toBe("[Photo]");
  });
  // The architect's ruling after the second check: what is in the brackets ending in a question
  // mark reads as a research question, not a caption ("Image" there can mean reputation).
  it("bracketed text ending in a question mark is left alone; a caption still counts", () => {
    expect(pointerLine(`[Image: how do pupils see our school?]\n${PLAN}`)).toBeNull();
    expect(pointerLine(`[Picture: 学生怎么看我们学校？]\n${PLAN}`)).toBeNull();
    expect(pointerLine(`[Photo: what do pupils keep on their desks?\n${PLAN}`)).toBeNull();
    expect(pointerLine(`[Image: pupils' desks in my classroom]\n${PLAN}`)).toBe("[Image: pupils' desks in my classroom]");
    expect(pointerLine(`[Photo 3: is this desk too small?] my notes\n${PLAN}`)).toBeNull();
  });
  it("a long line is cut at 80 characters", () => {
    const long = `[Photo: ${"a".repeat(100)}]`;
    expect(pointerLine(long)).toBe(`${long.slice(0, 80)}…`);
  });
  it("nothing to point at: null", () => {
    expect(pointerLine(PLAN)).toBeNull();
    expect(pointerLine("")).toBeNull();
  });
});

describe("the picture line on the result page (A2 fix round 2, V2)", () => {
  const pack = getContentPack("A2")!;
  const DRAFT = `${PLAN}\n[Photo: my desk]`;
  const response = () => {
    const result = runMockScan(pack, DRAFT, {}, "en");
    return { result, views: { en: buildScanViewModel(pack, getUiCopy("en"), result, "en"), zh: buildScanViewModel(pack, getUiCopy("zh"), result, "zh") } };
  };
  const scan = (scannedText?: string): QuickCheckState => {
    let s: QuickCheckState = { ...initialState, draft: DRAFT };
    s = reducer(s, { type: "SCAN_START", seq: 1 });
    return reducer(s, { type: "SCAN_OK", seq: 1, response: response(), ...(scannedText !== undefined ? { scannedText } : {}) });
  };

  it("SCAN_OK keeps the text the scan read; without it, none (as an old session)", () => {
    expect(scan(DRAFT).scannedText).toBe(DRAFT);
    expect("scannedText" in scan()).toBe(false);
    // a later scan without it drops the earlier one rather than keep a stale text
    const again = reducer({ ...scan(DRAFT), seq: 1 }, { type: "SCAN_START", seq: 2 });
    expect("scannedText" in reducer(again, { type: "SCAN_OK", seq: 2, response: response() })).toBe(false);
  });
  it("the line fills {line}; no template, no text or no picture line: nothing", () => {
    expect(pointerNotice("Line: “{line}”.", DRAFT)).toBe("Line: “[Photo: my desk]”.");
    expect(pointerNotice(undefined, DRAFT)).toBeNull();
    expect(pointerNotice("Line: “{line}”.", undefined)).toBeNull();
    expect(pointerNotice("Line: “{line}”.", PLAN)).toBeNull();
  });
  it("A2 declares the line in both languages; A1 carries no key", () => {
    expect(pack.criterion.display.pointer_notice_en).toContain("{line}");
    expect(pack.criterion.display.pointer_notice_zh).toContain("{line}");
    expect(buildChrome(pack, "en").pointerTemplate).toBe(pack.criterion.display.pointer_notice_en);
    expect(buildChrome(pack, "zh").pointerTemplate).toBe(pack.criterion.display.pointer_notice_zh);
    expect("pointerTemplate" in buildChrome(getContentPack("A1")!, "en")).toBe(false);
  });
});
