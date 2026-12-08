import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { getUiCopy } from "@/content/registry";
import { initialState, reducer, type QuickCheckState } from "@/hooks/useQuickCheck";

/**
 * A failure is worded in the language on screen, not the page's first language
 * (2026-09-29). Before this, the screen handed the hook its first language's
 * sentences and the reducer stored the sentence: a student who loaded the page
 * in English, switched to 中文 and then had a scan fail read "The scan did not
 * come back. Your draft is untouched — run it again." Now the reducer records
 * WHICH request failed and the screen words it from the current language's copy.
 */

const start = (lang: "en" | "zh"): QuickCheckState => ({ ...initialState, phase: "input", draft: "some draft", lang });

describe("the reducer records which request failed, never a sentence", () => {
  it("a failed scan and a failed answer each leave their key", () => {
    const scanning = reducer(start("en"), { type: "SCAN_START", seq: 1 });
    expect(reducer(scanning, { type: "SCAN_FAIL", seq: 1 }).error).toBe("scan_failed");
    const answering = reducer({ ...start("en"), phase: "reviewing" }, { type: "ANSWER_START", seq: 1 });
    expect(reducer(answering, { type: "ANSWER_FAIL", seq: 1 }).error).toBe("answer_failed");
  });

  it("a toggle after the failure keeps the failure, and the current language's copy words it", () => {
    for (const [key, action] of [
      ["scan_failed", { type: "SCAN_FAIL", seq: 1 }],
      ["answer_failed", { type: "ANSWER_FAIL", seq: 1 }],
    ] as const) {
      let s = reducer(start("en"), key === "scan_failed" ? { type: "SCAN_START", seq: 1 } : { type: "ANSWER_START", seq: 1 });
      s = reducer(s, action);
      s = reducer(s, { type: "SET_LANG", lang: "zh" });
      expect(s.error).toBe(key);
      const shown = getUiCopy(s.lang).errors[key];
      expect(shown).toBe(getUiCopy("zh").errors[key]);
      expect(shown).not.toBe(getUiCopy("en").errors[key]);
      // and back: the same failure, worded in English again
      s = reducer(s, { type: "SET_LANG", lang: "en" });
      expect(getUiCopy(s.lang).errors[key]).toBe(getUiCopy("en").errors[key]);
    }
  });
});

/**
 * The screen's side, read from the source: the failure is worded once, from the
 * copy of state.lang (the reducer's language), and nothing hands the hook a
 * sentence in the page's first language.
 */
function screenWordsFailureNow(src: string): string[] {
  const out: string[] = [];
  if (!src.includes("} = chrome[state.lang];")) out.push("the copy is not the current language's");
  if (!src.includes('const errorText = state.error === "answer_unavailable" ? ui.teacher.answer_failed : state.error ? ui.errors[state.error] : null;')) out.push("the failure is not worded from that copy");
  if (/chrome\[lang\]/.test(src)) out.push("the first language's copy is still read");
  if (/ui\.errors\.(scan_failed|answer_failed)/.test(src)) out.push("a failure sentence is picked outside the current copy");
  if (/\{state\.error\}|=\{state\.error\}|\? state\.error :/.test(src)) out.push("the raw failure key is rendered");
  return out;
}

describe("the screen words the failure in the language on screen", () => {
  const SRC = readFileSync("components/QuickCheckScreen.tsx", "utf8");

  it("the screen reads the failure through the current language's copy only", () => {
    expect(screenWordsFailureNow(SRC)).toEqual([]);
  });

  it("it bites: the old wiring (first language's sentences into the hook) is named", () => {
    const old = SRC.replace(
      '    { lang, charLimit: boardLimit, ...(tutorial ? { scope: "tutorial" as const, draft: tutorial.draft } : {}) },',
      "    {\n      scanFailed: chrome[lang].ui.errors.scan_failed,\n      answerFailed: chrome[lang].ui.errors.answer_failed,\n      lang,\n      charLimit: boardLimit,\n    },"
    ).replace('error={state.error === "scan_failed" ? errorText : null}', "error={state.error}");
    expect(old).not.toBe(SRC);
    expect(screenWordsFailureNow(old)).toEqual([
      "the first language's copy is still read",
      "a failure sentence is picked outside the current copy",
      "the raw failure key is rendered",
    ]);
  });
});
