import { describe, expect, it } from "vitest";
import { normalizeText } from "@/lib/rules/normalize";
import { locate, normMap } from "@/lib/expression/locate";
import { segment, sentenceAround, words } from "@/lib/expression/segment";
import { checkAnchor, expressionFlags, pointAtEnd, wallOfText } from "@/lib/expression/gates";
import { KNOWN_TERMS } from "@/lib/expression/known-terms";
import { canPress, expressionReducer, expressionView, initialExpression, tooShortForExpression } from "@/lib/expression/state";
import type { ExpressionResponse } from "@/lib/types";

/**
 * F14 the expression layer, the host side (design §6.1's host questions; T8, T9). No model
 * call anywhere: these run on every CI and must all pass.
 */

const en = (n: number) => Array.from({ length: n }, (_, i) => `word${i}`).join(" ");
const zh = (n: number) => "字".repeat(n);
const flagsOf = (text: string, anchors: Array<{ category: string; span: string }> = [], confirmed: Array<{ pointId: string; quote: string }> = []) =>
  expressionFlags(text, anchors, confirmed);

describe("locating an anchor (the scan's normalisation, offsets back in the original)", () => {
  it("the normalised text is exactly the scan's", () => {
    for (const t of ["  Hello   “World”\n\tIt’s  ok ", "中文　全角空格\n下一行", "A B  c"]) {
      expect(normMap(t).norm).toBe(normalizeText(t).norm);
    }
  });
  it("finds through curly quotes, odd spaces and line breaks, and returns original offsets", () => {
    const t = "She said “it’s   too\nbright” at night.";
    const m = normMap(t);
    const l = locate(m, `"it's too bright"`);
    expect(l.count).toBe(1);
    expect(t.slice(l.first!.start, l.first!.end)).toBe("“it’s   too\nbright”");
  });
  it("counts every occurrence; nothing found is a miss", () => {
    const m = normMap("the lamp. The lamp. the LAMP");
    expect(locate(m, "the lamp").count).toBe(3);
    expect(locate(m, "a chair").first).toBeNull();
    expect(locate(m, "   ").first).toBeNull();
  });
});

describe("sentences and paragraphs", () => {
  it("Chinese full stops split with no space after them; a decimal point does not", () => {
    const p = segment("我的使用者是小林。她每天写作业！真的吗？It is 1.5 m long. Then more.");
    const texts = p[0].sentences.map((s) => "我的使用者是小林。她每天写作业！真的吗？It is 1.5 m long. Then more.".slice(s.start, s.end));
    expect(texts).toEqual(["我的使用者是小林。", "她每天写作业！", "真的吗？", "It is 1.5 m long.", "Then more."]);
  });
  it("a paragraph is one line; a table line and a short heading line are marked", () => {
    const t = "Design ideas\nIdea\tWhat it is\nMy first idea is a lamp. It folds.";
    const p = segment(t);
    expect(p).toHaveLength(3);
    expect(p[0].sentences[0].heading).toBe(true);
    expect(p[1].sentences[0].table).toBe(true);
    expect(p[2].sentences.map((s) => s.heading || s.table)).toEqual([false, false]);
  });
  it("an anchor across two sentences has no sentence", () => {
    const t = "One thing here. Another thing there.";
    expect(sentenceAround(segment(t), 4, 20)).toBeNull();
  });
});

describe("the long paragraph (host only)", () => {
  it("150 words is not past 150; 151 is", () => {
    for (const [n, hit] of [[149, false], [150, false], [151, true]] as const) {
      const t = `${en(n)}.`;
      expect(wallOfText(t, segment(t)).length, String(n)).toBe(hit ? 1 : 0);
    }
  });
  it("300 characters is not past 300; 301 is", () => {
    for (const [n, hit] of [[299, false], [300, false], [301, true]] as const) {
      const t = `${zh(n)}。`;
      expect(wallOfText(t, segment(t)).length, String(n)).toBe(hit ? 1 : 0);
    }
  });
  it("a line break ends the paragraph; table lines do not count", () => {
    const split = `${en(100)}.\n${en(100)}.`;
    expect(wallOfText(split, segment(split))).toEqual([]);
    const table = `${en(100)}\tcell\t${en(100)}`;
    expect(wallOfText(table, segment(table))).toEqual([]);
  });
});

describe("the confirming sentence last in its paragraph (host only)", () => {
  const para4 = "Mei plays the violin. She practises every evening. Her stand is too low. Her neck hurts after twenty minutes.";
  const quote = "Her neck hurts after twenty minutes";
  it("a four-sentence paragraph with the quote in its last sentence: flagged, with the checkpoint", () => {
    const f = pointAtEnd(para4, normMap(para4), segment(para4), [{ pointId: "problem", quote }]);
    expect(f).toEqual([{ category: "point_at_end", start: para4.indexOf("Her neck"), end: para4.length, pointId: "problem" }]);
  });
  it("bites: three sentences, the first sentence, a quote found twice, a quote not last: nothing", () => {
    const three = "She practises every evening. Her stand is too low. Her neck hurts after twenty minutes.";
    expect(pointAtEnd(three, normMap(three), segment(three), [{ pointId: "p", quote }])).toEqual([]);
    expect(pointAtEnd(para4, normMap(para4), segment(para4), [{ pointId: "p", quote: "Mei plays the violin" }])).toEqual([]);
    const twice = `${para4} ${quote}.`;
    expect(pointAtEnd(twice, normMap(twice), segment(twice), [{ pointId: "p", quote }])).toEqual([]);
    expect(pointAtEnd(para4, normMap(para4), segment(para4), [{ pointId: "p", quote: "Her stand is too low" }])).toEqual([]);
  });
  it("a table line after the sentence in the same line keeps it from being last", () => {
    const t = `${para4.slice(0, -1)}\tcell`;
    expect(pointAtEnd(t, normMap(t), segment(t), [{ pointId: "p", quote }])).toEqual([]);
  });
});

describe("the model's anchors, checked", () => {
  const long = `My product has to fold flat when it is not used, it has to hold at least one laptop and four textbooks, and it should cost less than a normal organiser because most of the classmates I asked said their parents would not pay much for desk items.`;
  const text = `My persona is Lina. ${long} I measured her desk.`;
  const m = normMap(text);
  const p = segment(text);
  it("several_ideas widens to the whole sentence; under 30 words it is dropped", () => {
    const f = checkAnchor(text, m, p, { category: "several_ideas", span: "My product has to fold flat when it is not used" }, []);
    expect(text.slice(f!.start, f!.end)).toBe(long);
    expect(checkAnchor(text, m, p, { category: "several_ideas", span: "My persona is Lina" }, [])).toBeNull();
    expect(words(long).latin).toBeGreaterThanOrEqual(30);
  });
  it("Chinese several_ideas needs 60 characters", () => {
    const t = `${zh(59)}。${"字".repeat(61)}。`;
    const s = segment(t);
    expect(checkAnchor(t, normMap(t), s, { category: "several_ideas", span: zh(20) }, [])).toBeNull(); // not unique
    const t2 = `短句。第二句开头${"甲".repeat(56)}。第三句开头${"乙".repeat(54)}。`;
    expect(checkAnchor(t2, normMap(t2), segment(t2), { category: "several_ideas", span: "第二句开头甲甲" }, [])).not.toBeNull();
    expect(checkAnchor(t2, normMap(t2), segment(t2), { category: "several_ideas", span: "第三句开头乙乙" }, [])).toBeNull();
  });
  it("an unknown category, a copied anchor that is not there, an anchor found twice: dropped", () => {
    expect(checkAnchor(text, m, p, { category: "grammar", span: "My persona is Lina" }, [])).toBeNull();
    expect(checkAnchor(text, m, p, { category: "several_ideas", span: "a better persona would be" }, [])).toBeNull();
    const twice = "It is hot. It is hot.";
    expect(checkAnchor(twice, normMap(twice), segment(twice), { category: "unclear_reference", span: "It is hot" }, [])).toBeNull();
  });
  it("unsourced_claim: needs a number or a general word; a source word vetoes it; a confirmed quote vetoes it", () => {
    const t = "Around 70% of teenagers carry heavy bags. In my survey of 24 classmates, 15 said their shoulders hurt. Amira walks to school.";
    const mm = normMap(t);
    const ss = segment(t);
    expect(checkAnchor(t, mm, ss, { category: "unsourced_claim", span: "Around 70% of teenagers" }, [])).not.toBeNull();
    expect(checkAnchor(t, mm, ss, { category: "unsourced_claim", span: "In my survey of 24 classmates" }, [])).toBeNull();
    expect(checkAnchor(t, mm, ss, { category: "unsourced_claim", span: "Amira walks to school" }, [])).toBeNull();
    const conf = [{ start: 0, end: 10 }];
    expect(checkAnchor(t, mm, ss, { category: "unsourced_claim", span: "Around 70% of teenagers" }, conf)).toBeNull();
  });
  it("every source word vetoes", () => {
    for (const w of ["according to the nurse", "we surveyed", "I interviewed", "the questionnaire", "I asked", "we asked", "the source", "http://x.y", "www.site", "(Smith 2023)", "[1]", "根据报告", "调查", "问卷", "采访", "访谈", "来源", "引自", "据新闻报道"]) {
      const t = `Most people have 3 lamps, ${w}.`;
      expect(checkAnchor(t, normMap(t), segment(t), { category: "unsourced_claim", span: "Most people have 3 lamps" }, []), w).toBeNull();
    }
  });
  it("unclear_reference needs a word that refers back", () => {
    const t = "On the table there is a lamp and a laptop. It gets too hot. Leo stops working.";
    const mm = normMap(t);
    const ss = segment(t);
    expect(checkAnchor(t, mm, ss, { category: "unclear_reference", span: "It gets too hot" }, [])).not.toBeNull();
    expect(checkAnchor(t, mm, ss, { category: "unclear_reference", span: "Leo stops working" }, [])).toBeNull();
    const z = "桌上有台灯和电脑。它太热了。小林停下来。";
    expect(checkAnchor(z, normMap(z), segment(z), { category: "unclear_reference", span: "它太热了" }, [])).not.toBeNull();
  });
  it("undefined_term: the word itself, first place; course words, long phrases and explained words are dropped", () => {
    // the next sentence must not start "PLA is": by the design's rule (note 2) that counts as explaining it
    const t = "I will print it in PLA because the printer uses it. The stand needs a wide base. PLA is cheap.";
    const f = checkAnchor(t, normMap(t), segment(t), { category: "undefined_term", span: "PLA" }, []);
    expect([f!.start, f!.end]).toEqual([t.indexOf("PLA"), t.indexOf("PLA") + 3]);
    for (const term of KNOWN_TERMS) {
      const k = `My ${term} is here. Then more.`;
      expect(checkAnchor(k, normMap(k), segment(k), { category: "undefined_term", span: term }, []), term).toBeNull();
    }
    const longPhrase = "one two three four five six seven";
    expect(checkAnchor(`${longPhrase}.`, normMap(`${longPhrase}.`), segment(`${longPhrase}.`), { category: "undefined_term", span: longPhrase }, [])).toBeNull();
    for (const ex of ["PLA (a plastic) is used.", "PLA, a plastic, is used.", "PLA means a plastic.", "PLA is a plastic from plants.", "PLA 是指一种塑料。", "PLA 即一种塑料。"]) {
      expect(checkAnchor(ex, normMap(ex), segment(ex), { category: "undefined_term", span: "PLA" }, []), ex).toBeNull();
    }
    const nextSentence = "I print in PLA. PLA is a plastic made from corn.";
    expect(checkAnchor(nextSentence, normMap(nextSentence), segment(nextSentence), { category: "undefined_term", span: "PLA" }, [])).toBeNull();
  });
  it("a heading or a table line is never flagged", () => {
    const t = "PLA stand\nMaterial\tPLA\nMost people own 3 lamps.";
    expect(checkAnchor(t, normMap(t), segment(t), { category: "undefined_term", span: "PLA" }, [])).toBeNull();
  });
});

describe("settling the list", () => {
  const sents = Array.from({ length: 8 }, (_, i) => `Most of the ${i + 2} people I know have ${i + 3} lamps in ${i + 1} rooms`);
  const text = `${sents.join(". ")}.`;
  it("each kind at most 2, overlaps settled by priority, in text order; the rest says more", () => {
    const r = flagsOf(text, sents.slice(0, 5).map((s) => ({ category: "unsourced_claim", span: s })));
    expect(r.flags).toHaveLength(2);
    expect(r.more).toBe(true);
    expect(r.flags[0].start).toBeLessThan(r.flags[1].start);
  });
  it("an overlap keeps the higher category only", () => {
    const r = flagsOf(text, [
      { category: "unclear_reference", span: sents[0] },
      { category: "unsourced_claim", span: sents[0] },
    ]);
    expect(r.flags.map((f) => f.category)).toEqual(["unsourced_claim"]);
    expect(r.more).toBe(false);
  });
  it("at most 6 in all, in text order whatever order the model gave", () => {
    const t = [
      ...Array.from({ length: 3 }, (_, i) => `Most of the ${i} kids have ${i + 4} bags`),
      ...Array.from({ length: 3 }, (_, i) => `On the desk there is a lamp and a pen and it ${i} breaks`),
      ...Array.from({ length: 3 }, (_, i) => `I use PLA${i} for the stand`),
    ].join(". ") + ".";
    const anchors = [
      ...Array.from({ length: 3 }, (_, i) => ({ category: "undefined_term", span: `PLA${i}` })),
      ...Array.from({ length: 3 }, (_, i) => ({ category: "unclear_reference", span: `On the desk there is a lamp and a pen and it ${i} breaks` })),
      ...Array.from({ length: 2 }, (_, i) => ({ category: "unsourced_claim", span: `Most of the ${i} kids have ${i + 4} bags` })),
    ];
    const r = flagsOf(t, anchors);
    expect(r.flags.length).toBeLessThanOrEqual(6);
    expect(r.more).toBe(true);
    expect([...r.flags].sort((a, b) => a.start - b.start)).toEqual(r.flags);
  });
  it("only the first 8 anchors are read", () => {
    const anchors = Array.from({ length: 9 }, (_, i) => ({ category: "unsourced_claim", span: sents[i % 8] }));
    const r = flagsOf(text, [...Array.from({ length: 8 }, () => ({ category: "x", span: "y" })), anchors[0]]);
    expect(r.flags).toEqual([]);
  });
});

describe("the button (T8: only a press sends)", () => {
  const long = en(70);
  const reply: ExpressionResponse = { state: "none", truncated: false, more: false, flags: [] };
  it("a press runs; its reply lands; a reply to an older press is dropped", () => {
    let s = expressionReducer(initialExpression, { type: "PRESS", snapshot: long });
    const first = s.seq;
    s = expressionReducer(s, { type: "PRESS", snapshot: long });
    expect(expressionReducer(s, { type: "REPLY", seq: first, response: reply })).toBe(s);
    s = expressionReducer(s, { type: "REPLY", seq: s.seq, response: reply });
    expect(s.kind).toBe("done");
  });
  it("the box changed: stale; the box back to the snapshot: the result again", () => {
    let s = expressionReducer(initialExpression, { type: "PRESS", snapshot: long });
    s = expressionReducer(s, { type: "REPLY", seq: s.seq, response: reply });
    expect(expressionView(s, long)).toBe("result");
    expect(expressionView(s, `${long} more`)).toBe("stale");
  });
  it("a scan starting clears the block, and a late reply then lands nowhere", () => {
    let s = expressionReducer(initialExpression, { type: "PRESS", snapshot: long });
    const seq = s.seq;
    s = expressionReducer(s, { type: "SCAN_STARTED" });
    expect(expressionReducer(s, { type: "REPLY", seq, response: reply }).kind).toBe("idle");
  });
  it("cannot press while scanning, while running, on an empty or a short draft (60 words, a Chinese character each)", () => {
    expect(canPress(initialExpression, long, false)).toBe(true);
    expect(canPress(initialExpression, long, true)).toBe(false);
    expect(canPress({ kind: "running", seq: 1, snapshot: long }, long, false)).toBe(false);
    expect(canPress(initialExpression, "", false)).toBe(false);
    expect(tooShortForExpression(en(59))).toBe(true);
    expect(tooShortForExpression(en(60))).toBe(false);
    expect(tooShortForExpression(zh(59))).toBe(true);
    expect(tooShortForExpression(zh(60))).toBe(false);
  });
});
