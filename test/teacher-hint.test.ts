import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * T1 — the hint after a failed teacher answer, offline. The Anthropic client is
 * the only mock; the real /api/teacher route, the real judge, the real hint
 * builders, the real guard and the real caches run. The mock answers each call
 * by what it is: the judge (a status) or the hint (a line).
 */

type Call = { params: Record<string, unknown>; opts: Record<string, unknown> | undefined };
const calls: Call[] = [];
let judge: (() => unknown) | null = null;
let hint: (() => unknown) | null = null;
const isHint = (params: Record<string, unknown>) =>
  JSON.stringify((params.output_config as { format?: { schema?: unknown } })?.format?.schema ?? {}).includes('"line"');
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
import {
  buildTeacherHintSystemPrompt,
  clearTeacherCache,
  runTeacherHint,
  teacherHintCacheKey,
} from "@/lib/ai/teacher";
import { TEACHER_HINT_SCHEMA_VERSION, buildTeacherHintJsonSchema } from "@/lib/ai/teacher-schema";
import { HINT_OPENERS, checkTeacherHint, maskForLog, type HintGuardInput } from "@/lib/teacher-hint-guard";
import { initialTeacher, teacherAnswerNotice } from "@/lib/teacher-view";
import { initialState, reducer, type QuickCheckState } from "@/hooks/useQuickCheck";
import { BANNED_ZH } from "@/lib/redlines";

const PACK = getTeacherPack("xcl-g9-lighting", "A1")!;
const AGE = "task:xcl-g9-lighting.age";
const TRAITS = "task:xcl-g9-lighting.characteristics";
const SCANNED =
  "Many lamps are hard to adjust, so the light often ends up in the wrong place. " +
  "This project looks at why that happens and what a better lamp would need to change.";
const q = (id: string) => PACK.display.items.find((i) => i.id === id)!.question!;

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

const GOOD_ZH = `${HINT_OPENERS.zh[0]}使用者的年龄。`;
const GOOD_EN = `${HINT_OPENERS.en[0]} say how old your persona is.`;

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

// ═══ step 2 · the guard, check by check (acceptance 2: each one bites) ═══

const base = (over: Partial<HintGuardInput>): HintGuardInput => ({
  line: GOOD_ZH,
  lang: "zh",
  answer: "她是一个学生。",
  stem: q(AGE).zh,
  inAnswer: q(AGE).in_answer_zh,
  survey: PACK.judge.survey,
  writtenResponses: PACK.judge.written_responses,
  ...over,
});
const failed = (over: Partial<HintGuardInput>) => checkTeacherHint(base(over)).failures.map((f) => f.check);

describe("the hint guard: a clean line passes", () => {
  it("in Chinese and in English, including words the requirement itself uses", () => {
    expect(checkTeacherHint(base({})).ok).toBe(true);
    expect(checkTeacherHint(base({ lang: "en", line: GOOD_EN, answer: "She is a student.", stem: q(AGE).en, inAnswer: q(AGE).in_answer_en })).ok).toBe(true);
  });
  it("sharing a function word or an opener with the answer is not echoing it", () => {
    const r = checkTeacherHint(base({ lang: "en", line: GOOD_EN, answer: "They still need a lamp that works with their desk.", stem: q(AGE).en, inAnswer: q(AGE).in_answer_en }));
    expect(r.ok, JSON.stringify(r.failures)).toBe(true);
  });
});

describe("the hint guard: every check bites on a line it must stop", () => {
  it("1 · empty, more than one line, too long", () => {
    expect(failed({ line: "   " })).toContain("empty");
    expect(failed({ line: `${GOOD_ZH}\n再写一句。` })).toContain("newline");
    expect(failed({ line: HINT_OPENERS.zh[0] + "使".repeat(40) + "。" })).toContain("too_long");
    expect(failed({ lang: "en", line: `${HINT_OPENERS.en[0]} ${"say ".repeat(30)}it.`, answer: "x" })).toContain("too_long");
  });
  it("2 · a question", () => {
    expect(failed({ line: "你还需要写出使用者的年龄吗？" })).toContain("question");
    expect(failed({ lang: "en", line: "You still need to say how old your persona is?", answer: "x" })).toContain("question");
  });
  it("3 · the build's red-line vocabulary, in both languages", () => {
    expect(failed({ line: "你还需要写出几个性格特点，比如善良。" })).toContain("redline");
    expect(failed({ lang: "en", line: "You still need to name a few traits, such as kindness.", answer: "x" })).toContain("redline");
    expect(failed({ line: "你还需要写出年龄，做得好。" })).toContain("redline");
    // the guard's list is the build's list, not a copy
    for (const w of BANNED_ZH) expect(failed({ line: `你还需要写出${w}。` }), w).toContain("redline");
  });
  it("4 · an echo of the student's own words, Chinese and English", () => {
    const zh = checkTeacherHint(base({ answer: "她叫小雨，喜欢在卧室画画。", line: "你还需要说清卧室画画的时候使用者多大。" }));
    expect(zh.failures.map((f) => f.check)).toContain("echo");
    expect(zh.echoed).toEqual(expect.arrayContaining(["卧室画", "室画画"]));
    const en = checkTeacherHint(base({ lang: "en", answer: "She loves painting at night.", line: "You still need to say how old she is when painting.", stem: q(AGE).en, inAnswer: q(AGE).in_answer_en }));
    expect(en.failures.map((f) => f.check)).toContain("echo");
    expect(en.echoed).toContain("painting");
  });
  it("5 · data: a digit, or three words of the survey or its written responses", () => {
    expect(failed({ line: "你还需要写出和调查里 72% 一致的年龄。" })).toContain("digits");
    expect(failed({ line: "你还需要写出１４岁。" })).toContain("digits");
    expect(failed({ lang: "en", line: "You still need to show less shadow when writing.", answer: "x" })).toContain("survey");
    // "cannot adjust easily" is three consecutive words of the survey, with no digit in them
    expect(failed({ lang: "en", line: "You still need to say why it cannot adjust easily.", answer: "x" })).toEqual(["survey"]);
  });
  it("a log may see the reason, never the student's words", () => {
    const r = checkTeacherHint(base({ answer: "她叫小雨，喜欢在卧室画画。", line: "你还需要说清卧室画画的时候使用者多大。" }));
    const masked = maskForLog("你还需要说清卧室画画的时候使用者多大。", r.echoed);
    expect(masked).not.toContain("卧室");
    expect(masked).not.toContain("画画");
    expect(masked).toContain("[…]");
    expect(maskForLog("You still need to say when painting happens.", ["painting"])).toBe("You still need to say when […] happens.");
  });
});

// ═══ step 1 · the call: what it sees, what it may say, how it fails ═══

describe("the hint call sees only the requirement and the answer", () => {
  it("no criterion, no survey, no written response, no draft, no judge brief — in either language", async () => {
    judge = () => ({ status: "not_met", evidence_span: null });
    hint = () => ({ line: GOOD_ZH });
    await ask({ lang: "zh", answer: "她是一个学生。" });
    const h = hintCalls();
    expect(h).toHaveLength(1);
    const sent = JSON.stringify(h[0].params);
    for (const c of Object.values(PACK.judge.criteria)) expect(sent.includes(JSON.stringify(c).slice(1, -1)), c).toBe(false);
    for (const l of PACK.judge.survey) expect(sent.includes(JSON.stringify(l).slice(1, -1)), l).toBe(false);
    for (const r of PACK.judge.written_responses) expect(sent.includes(r), r).toBe(false);
    expect(sent.includes(JSON.stringify(PACK.judge.brief_en).slice(1, -1))).toBe(false);
    expect(sent.includes("Many lamps are hard to adjust")).toBe(false);
    // the requirement in the student's language, from the pack
    const user = (h[0].params.messages as Array<{ content: string }>)[0].content;
    expect(user).toContain(q(AGE).zh);
    expect(user).toContain(q(AGE).in_answer_zh);
    expect(user).toContain("她是一个学生。");
    expect(user.includes(q(AGE).en)).toBe(false);
  });

  it("a client-sent question never reaches it; the stem comes from the pack by item id", async () => {
    judge = () => ({ status: "not_met", evidence_span: null });
    hint = () => ({ line: GOOD_EN });
    await ask({ question: "INJECTED QUESTION", lang: "en" });
    const user = (hintCalls()[0].params.messages as Array<{ content: string }>)[0].content;
    expect(user).toContain(q(AGE).en);
    expect(user.includes("INJECTED QUESTION")).toBe(false);
  });

  it("its output obligation is one line and nothing else; 8 s, no retry; the prompt forbids content", () => {
    expect(buildTeacherHintJsonSchema()).toEqual({ type: "object", additionalProperties: false, required: ["line"], properties: { line: { type: ["string", "null"] } } });
    for (const lang of ["en", "zh"] as const) {
      const p = buildTeacherHintSystemPrompt(lang);
      expect(p).toContain("Never:");
      expect(p).toContain("give an example");
      expect(p).toContain("mention, quote or restate anything the student wrote");
      expect(p).toContain("ask a question");
      // T1 addendum §二.1: the two rules the first English walkthrough earned
      expect(p).toContain("never about the student themselves");
      expect(p).toContain("tell the student to think about, look at, refer to or consider anything");
      // T1 addendum 2: the way out of the blind spot, and no overstating
      expect(p).toContain('return null for "line"');
      expect(p).toContain("Use only the strength of the requirement's own words");
      expect(p).toContain(HINT_OPENERS[lang][0]);
    }
  });

  it("8-second timeout and no retries on the hint call", async () => {
    judge = () => ({ status: "not_met", evidence_span: null });
    hint = () => ({ line: GOOD_EN });
    await ask();
    expect(hintCalls()[0].opts?.timeout).toBe(8000);
    expect(hintCalls()[0].opts?.maxRetries).toBe(0);
  });
});

describe("the hint runs only after a judged not_met", () => {
  it("not_met, judged: one hint call after the verdict, and its line in the reply", async () => {
    judge = () => ({ status: "not_met", evidence_span: null });
    hint = () => ({ line: GOOD_EN });
    const { json } = await ask();
    expect(json).toEqual({ state: "judged", items: [{ itemId: AGE, status: "not_met", evidence: null }], hint: GOOD_EN });
    expect(calls.map((c) => (isHint(c.params) ? "hint" : "judge"))).toEqual(["judge", "hint"]);
  });
  it("met: no hint call", async () => {
    judge = () => ({ status: "met", evidence_span: "She is a student" });
    hint = () => ({ line: GOOD_EN });
    const { json } = await ask();
    expect(json.hint).toBeNull();
    expect(hintCalls()).toHaveLength(0);
  });
  it("mock: no call at all", async () => {
    hint = () => ({ line: GOOD_EN });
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
    hint = () => ({ line: GOOD_EN });
    const { json } = await ask();
    expect(json).toEqual({ state: "unavailable", items: [], hint: null });
    expect(hintCalls()).toHaveLength(0);
  });
});

// ═══ acceptance 2 through the route, and acceptance 4 ═══

describe("a refused or failed hint leaves the fixed sentence and the verdict exactly as they were", () => {
  const ui = getUiCopy("en").teacher;
  const notConfirmed = { state: "judged", items: [{ itemId: AGE, status: "not_met", evidence: null }], hint: null };

  const cases: Array<[string, () => unknown]> = [
    ["1 · too long", () => ({ line: `${HINT_OPENERS.en[0]} ${"say ".repeat(40)}it.` })],
    ["2 · a question", () => ({ line: "You still need to say how old your persona is?" })],
    ["3 · a red-line word", () => ({ line: "You still need to give an age, such as a number." })],
    ["4 · an echo", () => ({ line: "You still need to say how old the student is." })],
    ["5 · data", () => ({ line: "You still need to give an age of 13." })],
    ["the call throws", () => {
      throw new Error("503");
    }],
    ["broken JSON", () => "{ line: "],
    ["a missing field", () => ({ text: GOOD_EN })],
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
    hint = () => ({ line: GOOD_EN });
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
  it("same item, answer and language ask once; another language asks again; a failure or a refusal is never cached", async () => {
    const run = (lang: "en" | "zh", answer = "She is a student.") => runTeacherHint({ pack: PACK, itemId: AGE, answer, lang });
    hint = () => ({ line: GOOD_EN });
    expect(await run("en")).toBe(GOOD_EN);
    expect(await run("en", "She is a student.\r\n")).toBe(GOOD_EN); // same after normalisation
    expect(calls).toHaveLength(1);
    hint = () => ({ line: GOOD_ZH });
    expect(await run("zh")).toBe(GOOD_ZH);
    expect(calls).toHaveLength(2);
    expect(teacherHintCacheKey(PACK, AGE, "a", "en")).not.toBe(teacherHintCacheKey(PACK, AGE, "a", "zh"));
    clearTeacherCache();
    calls.length = 0;
    hint = () => {
      throw new Error("503");
    };
    expect(await run("en")).toBeNull();
    hint = () => ({ line: "You still need to say?" });
    expect(await run("en")).toBeNull();
    hint = () => ({ line: GOOD_EN });
    expect(await run("en")).toBe(GOOD_EN);
    expect(calls).toHaveLength(3);
  });

  it("a display-only edit to the question moves the key", () => {
    const edited = {
      ...PACK,
      display: { ...PACK.display, items: PACK.display.items.map((i) => (i.id === AGE ? { ...i, question: { ...i.question!, zh: i.question!.zh + "（改）" } } : i)) },
    };
    expect(teacherHintCacheKey(edited, AGE, "a", "zh")).not.toBe(teacherHintCacheKey(PACK, AGE, "a", "zh"));
  });
});

describe("the hint's logs carry reasons and ids, never the student's words", () => {
  it("a refused echo is logged masked; an accepted line is logged by length only", async () => {
    const logged: string[] = [];
    const spies = (["info", "warn", "error", "log"] as const).map((m) =>
      vi.spyOn(console, m).mockImplementation((...args: unknown[]) => void logged.push(args.map(String).join(" ")))
    );
    try {
      const answer = "Her nickname is Pebble and she paints murals.";
      judge = () => ({ status: "not_met", evidence_span: null });
      hint = () => ({ line: "You still need to say how old Pebble is." });
      await ask({ itemId: TRAITS, answer });
      clearTeacherCache();
      hint = () => ({ line: `${HINT_OPENERS.en[0]} list a few of your persona's characteristics.` });
      await ask({ itemId: TRAITS, answer });
      expect(logged.some((l) => l.startsWith("[teacher] hint rejected") && l.includes("echo"))).toBe(true);
      expect(logged.some((l) => l.startsWith("[teacher] hint ") && l.includes("chars="))).toBe(true);
      for (const l of logged) {
        for (const w of ["Pebble", "nickname", "murals", "paints"]) expect(l.includes(w), `${w} in: ${l}`).toBe(false);
      }
    } finally {
      for (const s of spies) s.mockRestore();
    }
  });
});

// ═══ step 4 · the client: the reducer keeps the line, the notice picks it ═══

describe("the reducer and the notice", () => {
  const ui = getUiCopy("en").teacher;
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
    const s = ok(start(), GOOD_EN);
    expect(s.teacher.answerHint).toEqual({ itemId: AGE, text: GOOD_EN, lang: "en" });
    expect(teacherAnswerNotice(s.teacher, AGE, "en", ui)).toBe(GOOD_EN);
    expect(teacherAnswerNotice(s.teacher, AGE, "zh", getUiCopy("zh").teacher)).toBe(getUiCopy("zh").teacher.answer_not_confirmed);
    expect(teacherAnswerNotice(s.teacher, TRAITS, "en", ui)).toBeNull();
  });
  it("without a hint, the fixed sentence; a failed request, the failure sentence", () => {
    expect(teacherAnswerNotice(ok(start(), null).teacher, AGE, "en", ui)).toBe(ui.answer_not_confirmed);
    const failedReq = reducer(start(), { type: "TEACHER_ANSWER_FAIL", seq: 1, itemId: AGE });
    expect(teacherAnswerNotice(failedReq.teacher, AGE, "en", ui)).toBe(ui.answer_failed);
  });
  it("the next try clears the old line; the question does not change", () => {
    const s = ok(start(), GOOD_EN);
    const next = reducer(s, { type: "TEACHER_ANSWER_START", seq: 2, itemId: AGE });
    expect(next.teacher.answerHint).toBeNull();
    expect(teacherAnswerNotice(next.teacher, AGE, "en", ui)).toBeNull();
    // one more unconfirmed try used, as before T1
    expect(s.teacher.failedThisGen[AGE]).toBe(1);
  });
});

// ═══ T1 addendum 2 · the model's own null: nothing listed is missing ═══

describe("line: null — the blind spot answered honestly", () => {
  it("is not a refusal: no rejection is logged, the fixed sentence shows, the verdict is untouched", async () => {
    const logged: string[] = [];
    const spies = (["info", "warn"] as const).map((m) => vi.spyOn(console, m).mockImplementation((...args: unknown[]) => void logged.push(args.map(String).join(" "))));
    try {
      judge = () => ({ status: "not_met", evidence_span: null });
      hint = () => ({ line: null });
      const { json } = await ask();
      expect(json).toEqual({ state: "judged", items: [{ itemId: AGE, status: "not_met", evidence: null }], hint: null });
      expect(logged.some((l) => l.startsWith("[teacher] hint none"))).toBe(true);
      expect(logged.some((l) => l.startsWith("[teacher] hint rejected"))).toBe(false);
      const t = { ...initialTeacher, answerNotConfirmed: AGE, answerHint: null };
      expect(teacherAnswerNotice(t, AGE, "en", getUiCopy("en").teacher)).toBe(getUiCopy("en").teacher.answer_not_confirmed);
    } finally {
      for (const s of spies) s.mockRestore();
    }
  });

  it("is the model's answer, so it is cached like a line; a refusal still is not", async () => {
    const run = () => runTeacherHint({ pack: PACK, itemId: AGE, answer: "She is a student.", lang: "en" });
    hint = () => ({ line: null });
    expect(await run()).toBeNull();
    hint = () => ({ line: GOOD_EN });
    expect(await run()).toBeNull(); // the cached null, no second call
    expect(calls).toHaveLength(1);
    clearTeacherCache();
    calls.length = 0;
    hint = () => ({ line: "You still need to say?" }); // refused by the guard
    expect(await run()).toBeNull();
    hint = () => ({ line: GOOD_EN });
    expect(await run()).toBe(GOOD_EN); // a refusal was not cached: it asked again
    expect(calls).toHaveLength(2);
  });

  it("the schema version moved with the shape, so no pre-change hint is served", () => {
    expect(TEACHER_HINT_SCHEMA_VERSION).toBe("2");
  });
});
