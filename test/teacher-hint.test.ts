import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";

/**
 * T1 — the hint after a failed teacher answer, offline. Since T1 addendum 4 the
 * hint call names which of the product owner's own parts of "what to include"
 * are still missing (by id), and the host shows those parts verbatim in a
 * fixed frame. The Anthropic client is the only mock; the real /api/teacher
 * route, the real judge, the real hint builders and the real caches run. The
 * mock answers each call by what it is: the judge (a status) or the hint (ids).
 */

type Call = { params: Record<string, unknown>; opts: Record<string, unknown> | undefined };
const calls: Call[] = [];
let judge: (() => unknown) | null = null;
let hint: (() => unknown) | null = null;
const isHint = (params: Record<string, unknown>) =>
  JSON.stringify((params.output_config as { format?: { schema?: unknown } })?.format?.schema ?? {}).includes('"missing"');
vi.mock("@/lib/ai/client", async (importOriginal) => {
  const orig = await importOriginal<typeof import("@/lib/ai/client")>();
  return {
    ...orig,
    getAnthropicClient: () => ({
      messages: {
        create: async (params: Record<string, unknown>, opts?: Record<string, unknown>) => {
          calls.push({ params, opts });
          const make = isHint(params) ? hint : judge;
          if (!make) throw new Error("no reply queued");
          const v = make();
          const text = typeof v === "string" ? v : JSON.stringify(v);
          return { content: [{ type: "text", text }], stop_reason: "end_turn", usage: { output_tokens: 1 } };
        },
      },
    }),
  };
});

import { getTeacherPack } from "@/content/tasks/loader";
import { getUiCopy } from "@/content/registry";
import { POST } from "@/app/api/teacher/route";
import { buildTeacherHintSystemPrompt, buildTeacherHintUserPrompt, clearTeacherCache, runTeacherHint, teacherHintCacheKey } from "@/lib/ai/teacher";
import { TEACHER_HINT_SCHEMA_VERSION, buildTeacherHintJsonSchema } from "@/lib/ai/teacher-schema";
import { hintPartIds, missingPartIndexes, renderHint, type HintFrame } from "@/lib/teacher-hint-parts";
import { initialTeacher, teacherAnswerNotice } from "@/lib/teacher-view";
import { initialState, reducer, type QuickCheckState } from "@/hooks/useQuickCheck";
import { redlineHits } from "@/lib/redlines";
import { TeacherItemSchema } from "@/lib/types";

const PACK = getTeacherPack("xcl-g9-lighting", "A1")!;
const AGE = "task:xcl-g9-lighting.age";
const QUOTE = "task:xcl-g9-lighting.quote";
const TRAITS = "task:xcl-g9-lighting.characteristics";
const SCANNED =
  "Many lamps are hard to adjust, so the light often ends up in the wrong place. " +
  "This project looks at why that happens and what a better lamp would need to change.";
const item = (id: string) => PACK.display.items.find((i) => i.id === id)!;
const q = (id: string) => item(id).question!;
const MACHINE = PACK.display.items.filter((i) => i.machine);
const slugOf = (id: string) => id.slice(id.lastIndexOf(".") + 1);
const frame = (lang: "en" | "zh"): HintFrame => getUiCopy(lang).teacher;
const render = (id: string, lang: "en" | "zh", at: number[]) =>
  renderHint(frame(lang), at.map((i) => q(id)[`in_answer_parts_${lang}`][i])).text;

async function ask(over: Record<string, unknown> = {}) {
  const res = await POST(
    new Request("http://localhost/api/teacher", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ mode: "answer", criterionId: "A1", teacherTaskId: "xcl-g9-lighting", itemId: AGE, answer: "She is a student.", scannedText: SCANNED, ...over }),
    })
  );
  return { status: res.status, json: (await res.json()) as { state: string; items: Array<{ itemId: string; status: string; evidence: string | null }>; hint?: string | null } };
}
const hintCalls = () => calls.filter((c) => isHint(c.params));

beforeEach(() => {
  calls.length = 0;
  judge = null;
  hint = null;
  clearTeacherCache();
  delete process.env.MOCK_MODE;
  process.env.ANALYSIS_MODEL = "claude-sonnet-5";
  delete process.env.ANALYSIS_EFFORT;
});
afterEach(() => {
  delete process.env.ANALYSIS_EFFORT;
});

// ═══ pin 1 · the parts are the product owner's split, word for word ═══

/** docs/t1_addendum4.md §1, read from the table, never copied by hand. */
function addendumParts(): Record<string, { zh: string[]; en: string[] }> {
  const doc = readFileSync("docs/t1_addendum4.md", "utf8").replace(/\r\n/g, "\n");
  const sec = doc.slice(doc.indexOf("### 1. 老师包"), doc.indexOf("### 1b."));
  const ticks = (cell: string) => [...cell.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
  const out: Record<string, { zh: string[]; en: string[] }> = {};
  for (const m of sec.matchAll(/^\| (\w+) \| (.+?) \| (.+?) \|$/gm)) if (m[1] !== "条目") out[m[1]] = { zh: ticks(m[2]), en: ticks(m[3]) };
  return out;
}

/** Every way a pack's parts can depart from the product owner's table. */
function partsVsTable(items: typeof MACHINE, table: ReturnType<typeof addendumParts>): string[] {
  const out: string[] = [];
  const slugs = items.map((i) => slugOf(i.id)).sort();
  if (JSON.stringify(Object.keys(table).sort()) !== JSON.stringify(slugs)) out.push(`items: ${slugs.join(",")}`);
  for (const i of items) {
    const want = table[slugOf(i.id)];
    for (const lang of ["zh", "en"] as const) {
      const got = i.question![`in_answer_parts_${lang}`];
      if (!want || JSON.stringify(got) !== JSON.stringify(want[lang])) out.push(`${i.id} ${lang}`);
      if (got.length === 0) out.push(`${i.id} ${lang}: no part`);
      // an optional part can never be one: nothing may call it missing
      if (got.some((part) => /可以参考|can be based on/i.test(part))) out.push(`${i.id} ${lang}: an optional part`);
    }
  }
  return out;
}

describe("pin 1 · every question's parts are the ones the product owner split", () => {
  const table = addendumParts();

  it("the table has the seven machine items, and every part of every question equals it, in both languages", () => {
    expect(partsVsTable(MACHINE, table)).toEqual([]);
    expect(Object.keys(table)).toHaveLength(7);
  });

  it("it bites: an edited part, an added optional part, a lost part — each is named", () => {
    const tampered = (slug: string, lang: "zh" | "en", f: (p: string[]) => string[]) =>
      MACHINE.map((i) => (slugOf(i.id) === slug ? { ...i, question: { ...i.question!, [`in_answer_parts_${lang}`]: f([...i.question![`in_answer_parts_${lang}`]]) } } : i));
    expect(partsVsTable(tampered("age", "en", (p) => ["your user's age", p[1]]), table)).toEqual(["task:xcl-g9-lighting.age en"]);
    expect(partsVsTable(tampered("characteristics", "zh", (p) => [...p, "可以参考IB学习者特质"]), table)).toEqual([
      "task:xcl-g9-lighting.characteristics zh",
      "task:xcl-g9-lighting.characteristics zh: an optional part",
    ]);
    expect(partsVsTable(tampered("quote", "zh", (p) => p.slice(1)), table)).toEqual(["task:xcl-g9-lighting.quote zh"]);
  });

  it("each part is a verbatim, ordered, non-overlapping piece of its clause — and the schema refuses one that is not", () => {
    for (const i of MACHINE) expect(TeacherItemSchema.safeParse(i).success, i.id).toBe(true);
    const bad = (tamper: (parts: string[]) => string[]) => {
      const it = item(AGE);
      return TeacherItemSchema.safeParse({ ...it, question: { ...it.question!, in_answer_parts_zh: tamper([...it.question!.in_answer_parts_zh]) } }).success;
    };
    expect(bad((p) => [p[0] + "吧", p[1]])).toBe(false); // an edited part
    expect(bad((p) => [p[1], p[0]])).toBe(false); // out of order
    expect(bad((p) => [p[0], p[0].slice(-3) + p[1]])).toBe(false); // overlapping its neighbour
    expect(bad(() => ["，"])).toBe(false); // punctuation, not words
    expect(bad(() => [" "])).toBe(false); // a space
    expect(bad(() => [])).toBe(false); // no part at all
    expect(bad((p) => p)).toBe(true); // and the real one passes
  });
});

// ═══ pin 2 · the host decides what is shown, never the model ═══

describe("pin 2 · the ids the call returns", () => {
  const parts = q(QUOTE).in_answer_parts_en; // three parts
  it("are numbered p1…pn in the clause's order", () => {
    expect(hintPartIds(parts)).toEqual(["p1", "p2", "p3"]);
  });
  it("an id it does not know exactly is dropped; only unknown ids → nothing", () => {
    expect(missingPartIndexes(["p2", "p9", "x", 3, null], parts)).toEqual([1]);
    expect(missingPartIndexes(["p0", "p4", "P1", "", " p1 "], parts)).toEqual([]);
    expect(missingPartIndexes([], parts)).toEqual([]);
  });
  it("a repeat is shown once, and the order is the clause's, not the model's", () => {
    expect(missingPartIndexes(["p3", "p1", "p3", "p1"], parts)).toEqual([0, 2]);
  });
});

// ═══ pin 4 · what is shown is the frame and the parts, nothing else ═══

describe("pin 4 · every rendered line is the frame plus the product owner's words", () => {
  /**
   * Take a rendered line apart from its frame — derived from the copy, never a
   * hand-written sentence. null when the line is not the frame around parts.
   */
  function unframe(line: string, lang: "en" | "zh"): string[] | null {
    const f = frame(lang);
    const [before, after] = f.hint_template.split("{parts}");
    const [open, close] = f.hint_part.split("{part}");
    if (!line.startsWith(before) || !line.endsWith(after)) return null;
    const pieces = line.slice(before.length, line.length - after.length).split(f.hint_join);
    if (pieces.some((p) => !p.startsWith(open) || !p.endsWith(close))) return null;
    return pieces.map((p) => p.slice(open.length, p.length - close.length));
  }

  it("the reverse reading bites: an edited word, an extra part or a broken frame does not come apart into the parts", () => {
    const parts = q(AGE).in_answer_parts_en;
    const line = render(AGE, "en", [0, 1])!;
    expect(unframe(line, "en")).toEqual(parts);
    expect(unframe(line.replace("counts too", "count too"), "en")).not.toEqual(parts);
    expect(unframe(line.replace(/\. Answer again/, `; “extra”. Answer again`), "en")).not.toEqual(parts);
    expect(unframe(line.replace("Still missing: ", "Missing: "), "en")).toBeNull();
  });

  it("a part is shown exactly as written, even one with a \"$\" in it", () => {
    const odd = ["costs under $$5", "a $& b", "x $' y"];
    expect(unframe(renderHint(frame("en"), odd).text!, "en")).toEqual(odd);
  });

  it("for every item, both languages and every set of parts: the line comes apart into exactly those parts, and no red line", () => {
    let lines = 0;
    for (const i of MACHINE) {
      for (const lang of ["zh", "en"] as const) {
        const parts = i.question![`in_answer_parts_${lang}`];
        for (let mask = 1; mask < 1 << parts.length; mask++) {
          const at = parts.map((_, k) => k).filter((k) => mask & (1 << k));
          const line = render(i.id, lang, at);
          expect(line, `${i.id} ${lang} ${at}`).not.toBeNull();
          expect(unframe(line!, lang)).toEqual(at.map((k) => parts[k]));
          expect(redlineHits(line!), line!).toEqual([]);
          lines++;
        }
      }
    }
    expect(lines).toBeGreaterThan(20);
  });

  it("nothing to show → null; a frame that would carry a red-line word → null, never shown", () => {
    expect(renderHint(frame("en"), []).text).toBeNull();
    const r = renderHint({ ...frame("en"), hint_template: "Still missing: {parts}, such as this." }, ["your user's name"]);
    expect(r.text).toBeNull();
    expect(r.redline.length).toBeGreaterThan(0);
  });
});

// ═══ the call: what it sees, what it may return, how it fails ═══

describe("the hint call sees only the requirement, its parts and the answer", () => {
  it("no criterion, no survey, no written response, no draft, no judge brief — in either language", async () => {
    judge = () => ({ status: "not_met", evidence_span: null });
    hint = () => ({ missing: ["p1"] });
    await ask({ lang: "zh", answer: "她是一个学生。" });
    const h = hintCalls();
    expect(h).toHaveLength(1);
    const sent = JSON.stringify(h[0].params);
    for (const c of Object.values(PACK.judge.criteria)) expect(sent.includes(JSON.stringify(c).slice(1, -1)), c).toBe(false);
    for (const l of PACK.judge.survey) expect(sent.includes(JSON.stringify(l).slice(1, -1)), l).toBe(false);
    for (const r of PACK.judge.written_responses) expect(sent.includes(r), r).toBe(false);
    expect(sent.includes(JSON.stringify(PACK.judge.brief_en).slice(1, -1))).toBe(false);
    expect(sent.includes("Many lamps are hard to adjust")).toBe(false);
    // the requirement in the student's language, from the pack, with its numbered parts
    const user = (h[0].params.messages as Array<{ content: string }>)[0].content;
    expect(user).toBe(buildTeacherHintUserPrompt(q(AGE).zh, q(AGE).in_answer_zh, "她是一个学生。", q(AGE).in_answer_parts_zh));
    for (const [k, p] of q(AGE).in_answer_parts_zh.entries()) expect(user).toContain(`p${k + 1}: ${p}`);
    expect(user.includes(q(AGE).en)).toBe(false);
  });

  it("a client-sent question never reaches it; the stem comes from the pack by item id", async () => {
    judge = () => ({ status: "not_met", evidence_span: null });
    hint = () => ({ missing: ["p1"] });
    await ask({ question: "INJECTED QUESTION", lang: "en" });
    const user = (hintCalls()[0].params.messages as Array<{ content: string }>)[0].content;
    expect(user).toContain(q(AGE).en);
    expect(user.includes("INJECTED QUESTION")).toBe(false);
  });

  it("its output obligation is a list of ids and nothing else; the prompt asks only that", () => {
    expect(buildTeacherHintJsonSchema()).toEqual({
      type: "object",
      additionalProperties: false,
      required: ["missing"],
      properties: { missing: { type: "array", items: { type: "string" } } },
    });
    const p = buildTeacherHintSystemPrompt();
    expect(p).toContain("Saying it in other words counts as containing it.");
    expect(p).toContain("If you are not sure whether a part is there, do not list it.");
    expect(p).toContain("return an empty list");
    expect(p).toContain('{"missing": []}');
    // nothing left of the sentence-writing rules
    expect(p).not.toMatch(/write the line|one sentence|Never:/i);
  });

  it("8-second timeout and no retries on the hint call", async () => {
    judge = () => ({ status: "not_met", evidence_span: null });
    hint = () => ({ missing: ["p1"] });
    await ask();
    expect(hintCalls()[0].opts?.timeout).toBe(8000);
    expect(hintCalls()[0].opts?.maxRetries).toBe(0);
  });
});

describe("the hint runs only after a judged not_met, and shows the parts in the frame", () => {
  it("not_met, judged: one hint call after the verdict; the reply carries the frame and the parts, in the clause's order", async () => {
    judge = () => ({ status: "not_met", evidence_span: null });
    hint = () => ({ missing: ["p2", "p9", "p1", "p2"] });
    const { json } = await ask();
    expect(json).toEqual({ state: "judged", items: [{ itemId: AGE, status: "not_met", evidence: null }], hint: render(AGE, "en", [0, 1]) });
    expect(calls.map((c) => (isHint(c.params) ? "hint" : "judge"))).toEqual(["judge", "hint"]);
  });
  it("in Chinese, the Chinese frame and the Chinese parts", async () => {
    judge = () => ({ status: "not_met", evidence_span: null });
    hint = () => ({ missing: ["p2"] });
    const { json } = await ask({ lang: "zh", answer: "她 16 岁。" });
    expect(json.hint).toBe(render(AGE, "zh", [1]));
  });
  it("met: no hint call", async () => {
    judge = () => ({ status: "met", evidence_span: "She is a student" });
    hint = () => ({ missing: ["p1"] });
    const { json } = await ask();
    expect(json.hint).toBeNull();
    expect(hintCalls()).toHaveLength(0);
  });
  it("mock: no call at all", async () => {
    hint = () => ({ missing: ["p1"] });
    const { json } = await ask({ mock: true, answer: "13" });
    expect(json.state).toBe("mock");
    expect(json.items[0].status).toBe("not_met");
    expect(json.hint).toBeNull();
    expect(calls).toHaveLength(0);
  });
  it("unavailable: no hint call", async () => {
    judge = () => {
      throw new Error("503");
    };
    hint = () => ({ missing: ["p1"] });
    const { json } = await ask();
    expect(json).toEqual({ state: "unavailable", items: [], hint: null });
    expect(hintCalls()).toHaveLength(0);
  });
});

describe("no part named, or a failed call, leaves the fixed sentence and the verdict exactly as they were", () => {
  const ui = getUiCopy("en").teacher;
  const notConfirmed = { state: "judged", items: [{ itemId: AGE, status: "not_met", evidence: null }], hint: null };
  const cases: Array<[string, () => unknown]> = [
    ["an empty list (not sure of any part)", () => ({ missing: [] })],
    ["only ids it does not know", () => ({ missing: ["p7", "age"] })],
    ["the call throws", () => {
      throw new Error("503");
    }],
    ["broken JSON", () => "{ missing: "],
    ["a missing field", () => ({ line: "You still need to give an age." })],
  ];
  for (const [name, reply] of cases) {
    it(`${name} → hint null, same verdict, the fixed sentence on screen`, async () => {
      judge = () => ({ status: "not_met", evidence_span: null });
      hint = reply;
      const { status, json } = await ask({ answer: "She is a student." });
      expect(status).toBe(200);
      expect(json).toEqual(notConfirmed);
      const t = { ...initialTeacher, answerNotConfirmed: AGE, answerHint: json.hint ? { itemId: AGE, text: json.hint, lang: "en" as const } : null };
      expect(teacherAnswerNotice(t, AGE, "en", ui)).toBe(ui.answer_not_confirmed);
    });
  }

  it("the verdict with a hint and without one is the same verdict", async () => {
    judge = () => ({ status: "not_met", evidence_span: null });
    hint = () => ({ missing: ["p1"] });
    const withHint = (await ask()).json;
    clearTeacherCache();
    hint = () => {
      throw new Error("503");
    };
    const without = (await ask()).json;
    expect(without.state).toBe(withHint.state);
    expect(without.items).toEqual(withHint.items);
  });
});

describe("its own cache", () => {
  const run = (lang: "en" | "zh", answer = "She is a student.") => runTeacherHint({ pack: PACK, itemId: AGE, answer, lang });

  it("same item, answer and language ask once; another language asks again; a failure is never cached", async () => {
    hint = () => ({ missing: ["p1"] });
    expect(await run("en")).toBe(render(AGE, "en", [0]));
    expect(await run("en", "She is a student.\r\n")).toBe(render(AGE, "en", [0])); // same after normalisation
    expect(calls).toHaveLength(1);
    expect(await run("zh")).toBe(render(AGE, "zh", [0]));
    expect(calls).toHaveLength(2);
    expect(teacherHintCacheKey(PACK, AGE, "a", "en")).not.toBe(teacherHintCacheKey(PACK, AGE, "a", "zh"));
    clearTeacherCache();
    calls.length = 0;
    hint = () => {
      throw new Error("503");
    };
    expect(await run("en")).toBeNull();
    hint = () => ({ missing: ["p2"] });
    expect(await run("en")).toBe(render(AGE, "en", [1]));
    expect(calls).toHaveLength(2);
  });

  it("a reply naming nothing it was given is not the model's empty list: null, not cached, logged apart", async () => {
    const logged: string[] = [];
    const spies = (["info", "warn"] as const).map((m) => vi.spyOn(console, m).mockImplementation((...args: unknown[]) => void logged.push(args.map(String).join(" "))));
    try {
      hint = () => ({ missing: ["P1", "age"] });
      expect(await run("en")).toBeNull();
      hint = () => ({ missing: ["p2"] });
      expect(await run("en")).toBe(render(AGE, "en", [1])); // asked again: nothing was cached
      expect(calls).toHaveLength(2);
      expect(logged.some((l) => l.startsWith("[teacher] hint unusable") && l.includes("dropped=2"))).toBe(true);
      expect(logged.some((l) => l.startsWith("[teacher] hint none"))).toBe(false);
    } finally {
      for (const sp of spies) sp.mockRestore();
    }
  });

  it("an empty list is the model's answer, so it is cached like one", async () => {
    hint = () => ({ missing: [] });
    expect(await run("en")).toBeNull();
    hint = () => ({ missing: ["p1"] });
    expect(await run("en")).toBeNull(); // the cached empty list, no second call
    expect(calls).toHaveLength(1);
  });

  it("a display-only edit to the question or its parts moves the key; so did the shape", () => {
    const edit = (over: Record<string, unknown>) => ({
      ...PACK,
      display: { ...PACK.display, items: PACK.display.items.map((i) => (i.id === AGE ? { ...i, question: { ...i.question!, ...over } } : i)) },
    });
    const base = teacherHintCacheKey(PACK, AGE, "a", "zh");
    expect(teacherHintCacheKey(edit({ zh: q(AGE).zh + "（改）" }), AGE, "a", "zh")).not.toBe(base);
    expect(teacherHintCacheKey(edit({ in_answer_parts_zh: [q(AGE).in_answer_parts_zh[0]] }), AGE, "a", "zh")).not.toBe(base);
    expect(TEACHER_HINT_SCHEMA_VERSION).toBe("3");
  });
});

describe("the hint's logs carry ids and counts, never the student's words or the parts' words", () => {
  it("a named part, an empty list and a dropped id are all logged by id", async () => {
    const logged: string[] = [];
    const spies = (["info", "warn", "error", "log"] as const).map((m) =>
      vi.spyOn(console, m).mockImplementation((...args: unknown[]) => void logged.push(args.map(String).join(" ")))
    );
    try {
      const answer = "Her nickname is Pebble and she paints murals.";
      judge = () => ({ status: "not_met", evidence_span: null });
      hint = () => ({ missing: ["p1", "p5"] });
      await ask({ itemId: QUOTE, answer });
      clearTeacherCache();
      hint = () => ({ missing: [] });
      await ask({ itemId: QUOTE, answer });
      expect(logged.some((l) => l.startsWith("[teacher] hint ") && l.includes("parts=p1") && l.includes("dropped=1"))).toBe(true);
      expect(logged.some((l) => l.startsWith("[teacher] hint none") && l.includes("parts=-"))).toBe(true);
      for (const l of logged) {
        for (const w of ["Pebble", "nickname", "murals", "paints", ...q(QUOTE).in_answer_parts_en]) expect(l.includes(w), `${w} in: ${l}`).toBe(false);
      }
    } finally {
      for (const s of spies) s.mockRestore();
    }
  });
});

// ═══ the client: the reducer keeps the line, the notice picks it ═══

describe("the reducer and the notice", () => {
  const ui = getUiCopy("en").teacher;
  const LINE = () => render(AGE, "en", [1])!;
  const start = (): QuickCheckState => ({
    ...initialState,
    teacher: { ...initialTeacher, taskId: "xcl-g9-lighting", status: "judged", scannedText: SCANNED, answerSeq: 1, answerPending: AGE },
  });
  const ok = (s: QuickCheckState, h: string | null, lang: "en" | "zh" = "en") =>
    reducer(s, {
      type: "TEACHER_ANSWER_OK",
      seq: 1,
      itemId: AGE,
      text: "She is a student.",
      lang,
      response: { state: "judged", items: [{ itemId: AGE, status: "not_met", evidence: null }], hint: h },
    });

  it("a not-confirmed answer with a hint shows the hint, in its own language only", () => {
    const s = ok(start(), LINE());
    expect(s.teacher.answerHint).toEqual({ itemId: AGE, text: LINE(), lang: "en" });
    expect(teacherAnswerNotice(s.teacher, AGE, "en", ui)).toBe(LINE());
    expect(teacherAnswerNotice(s.teacher, AGE, "zh", getUiCopy("zh").teacher)).toBe(getUiCopy("zh").teacher.answer_not_confirmed);
    expect(teacherAnswerNotice(s.teacher, TRAITS, "en", ui)).toBeNull();
  });
  it("without a hint, the fixed sentence; a failed request, the failure sentence", () => {
    expect(teacherAnswerNotice(ok(start(), null).teacher, AGE, "en", ui)).toBe(ui.answer_not_confirmed);
    const failedReq = reducer(start(), { type: "TEACHER_ANSWER_FAIL", seq: 1, itemId: AGE });
    expect(teacherAnswerNotice(failedReq.teacher, AGE, "en", ui)).toBe(ui.answer_failed);
  });
  it("the next try clears the old line; the question does not change", () => {
    const s = ok(start(), LINE());
    const next = reducer(s, { type: "TEACHER_ANSWER_START", seq: 2, itemId: AGE });
    expect(next.teacher.answerHint).toBeNull();
    expect(teacherAnswerNotice(next.teacher, AGE, "en", ui)).toBeNull();
    expect(s.teacher.failedThisGen[AGE]).toBe(1);
  });
});
