import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * The teacher call and its route (round 4, step 5), offline. The Anthropic
 * client is the only mock; the real /api/teacher route, the real prompt and
 * schema builders, the real verification and cache run.
 */

type Call = { params: Record<string, unknown>; opts: Record<string, unknown> | undefined };
const calls: Call[] = [];
let reply: (() => unknown) | null = null;
vi.mock("@/lib/ai/client", async (importOriginal) => {
  const orig = await importOriginal<typeof import("@/lib/ai/client")>();
  return {
    ...orig,
    getAnthropicClient: () => ({
      messages: {
        create: async (params: Record<string, unknown>, opts?: Record<string, unknown>) => {
          calls.push({ params, opts });
          if (!reply) throw new Error("no reply queued");
          const v = reply();
          return { content: [{ type: "text", text: JSON.stringify(v) }], stop_reason: "end_turn", usage: { output_tokens: 1 } };
        },
      },
    }),
  };
});

import { getContentPack } from "@/content/registry";
import { getTeacherPack } from "@/content/tasks/loader";
import { buildSystemPrompt } from "@/lib/ai/prompt";
import { buildTeacherAnswerJsonSchema, buildTeacherJsonSchema } from "@/lib/ai/teacher-schema";
import {
  buildTeacherAnswerSystemPrompt,
  buildTeacherSystemPrompt,
  clearTeacherCache,
  runTeacherAnswerCheck,
  runTeacherCheck,
  teacherAnswerCacheKey,
  teacherCacheKey,
} from "@/lib/ai/teacher";
import { POST } from "@/app/api/teacher/route";

const A1 = getContentPack("A1")!;
const PACK = getTeacherPack("xcl-g9-lighting", "A1")!;
const MACHINE = PACK.display.items.filter((i) => i.machine).map((i) => i.id);
const CARD =
  "Name: Lin. Age: 14. Lin studies at the desk in her bedroom every evening. " +
  "She reads and writes her history notes there. Her lamp throws a shadow when her hand is on the page. " +
  "She wants a light she can move where she needs it. She is caring and a thinker.";

async function post(body: Record<string, unknown>) {
  const res = await POST(new Request("http://localhost/api/teacher", {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body),
  }));
  return { status: res.status, json: (await res.json()) as { state: string; items: Array<{ itemId: string; status: string; evidence: string | null }> } };
}
const verdict = (over: Record<string, { status: string; evidence_span: string | null }> = {}) =>
  Object.fromEntries(MACHINE.map((id) => [id, over[id] ?? { status: "not_met", evidence_span: null }]));

beforeEach(() => {
  calls.length = 0;
  reply = null;
  clearTeacherCache();
  delete process.env.MOCK_MODE;
  process.env.ANALYSIS_MODEL = "claude-sonnet-5";
  delete process.env.ANALYSIS_EFFORT;
});
afterEach(() => {
  delete process.env.ANALYSIS_EFFORT;
});

describe("the teacher schema and prompt are the teacher's own", () => {
  it("one required property per machine-judgeable item; the image is not asked about", () => {
    const s = buildTeacherJsonSchema(PACK) as { required: string[]; properties: Record<string, { properties: Record<string, unknown>; required: string[] }> };
    expect(s.required).toEqual(MACHINE);
    expect(MACHINE).toHaveLength(7);
    expect(s.required).not.toContain("task:xcl-g9-lighting.image");
    for (const id of MACHINE) {
      expect(Object.keys(s.properties[id].properties)).toEqual(["status", "evidence_span"]); // span last
      expect(s.properties[id].properties.status).toEqual({ type: "string", enum: ["met", "not_met", "unclear"] });
    }
  });

  it("the prompt is assembled from the judge block, and shares nothing with the official prompt", () => {
    const p = buildTeacherSystemPrompt(PACK);
    expect(p.startsWith(PACK.judge.brief_en)).toBe(true);
    for (const c of Object.values(PACK.judge.criteria)) expect(p).toContain(c);
    for (const l of PACK.judge.survey) expect(p).toContain(l);
    for (const r of PACK.judge.written_responses) expect(p).toContain(r);
    const official = buildSystemPrompt(A1.criterion);
    expect(p).not.toContain("## VERDICT RULES");
    for (const c of A1.criterion.checkpoints) expect(p.includes(c.definition)).toBe(false);
    expect(official.includes(PACK.judge.brief_en)).toBe(false);
  });

  it("the cache key moves with the pack version, the model and the effort — and only the text otherwise", () => {
    const base = teacherCacheKey(PACK, CARD);
    expect(teacherCacheKey(PACK, CARD + "\r\n")).toBe(base); // same normalisation as draftHash
    expect(teacherCacheKey({ ...PACK, version: `${PACK.version}-next` }, CARD)).not.toBe(base);
    process.env.ANALYSIS_MODEL = "another-model";
    expect(teacherCacheKey(PACK, CARD)).not.toBe(base);
    process.env.ANALYSIS_MODEL = "claude-sonnet-5";
    process.env.ANALYSIS_EFFORT = "high";
    expect(teacherCacheKey(PACK, CARD)).not.toBe(base);
  });
});

describe("the real /api/teacher route, every state", () => {
  it("no_pack: a task with no pack for this board", async () => {
    const { status, json } = await post({ criterionId: "A1", teacherTaskId: "no-such-task", text: CARD });
    expect(status).toBe(200);
    expect(json).toEqual({ state: "no_pack", items: [] });
    expect(calls).toHaveLength(0);
  });

  it("low_information: under the scan's threshold, counted like the scan (Chinese too) — zero calls", async () => {
    expect((await post({ criterionId: "A1", teacherTaskId: "xcl-g9-lighting", text: "Name: Lin. Age: 14." })).json).toEqual({ state: "low_information", items: [] });
    expect((await post({ criterionId: "A1", teacherTaskId: "xcl-g9-lighting", text: "林，十四岁。" })).json.state).toBe("low_information");
    // 30 Chinese characters is enough, as it is for the scan
    reply = () => verdict();
    expect((await post({ criterionId: "A1", teacherTaskId: "xcl-g9-lighting", text: "林十四岁，她每天晚上在卧室的书桌上学习和读书，灯的影子挡住了她写字的手。" })).json.state).toBe("judged");
    expect(calls).toHaveLength(1);
  });

  it("mock: deterministic, no network, every quoted span a real substring", async () => {
    const a = await post({ criterionId: "A1", teacherTaskId: "xcl-g9-lighting", text: CARD, mock: true });
    const b = await post({ criterionId: "A1", teacherTaskId: "xcl-g9-lighting", text: CARD, mock: true });
    expect(a.json).toEqual(b.json);
    expect(a.json.state).toBe("mock");
    expect(a.json.items.map((i) => i.itemId)).toEqual(MACHINE);
    for (const i of a.json.items.filter((x) => x.status === "met")) expect(CARD.includes(i.evidence!)).toBe(true);
    expect(calls).toHaveLength(0);
  });

  it("judged: a met needs a verbatim span; unclear folds into not_met; the image never appears", async () => {
    reply = () =>
      verdict({
        "task:xcl-g9-lighting.name": { status: "met", evidence_span: "Name: Lin" },
        "task:xcl-g9-lighting.age": { status: "met", evidence_span: "Age: 15" }, // not in the text
        "task:xcl-g9-lighting.tasks": { status: "met", evidence_span: "She reads and writes her history notes there" },
        "task:xcl-g9-lighting.quote": { status: "unclear", evidence_span: null },
      });
    const { json } = await post({ criterionId: "A1", teacherTaskId: "xcl-g9-lighting", text: CARD });
    expect(json.state).toBe("judged");
    const by = Object.fromEntries(json.items.map((i) => [i.itemId, i]));
    expect(by["task:xcl-g9-lighting.name"]).toEqual({ itemId: "task:xcl-g9-lighting.name", status: "met", evidence: "Name: Lin" });
    expect(by["task:xcl-g9-lighting.age"]).toEqual({ itemId: "task:xcl-g9-lighting.age", status: "not_met", evidence: null });
    expect(by["task:xcl-g9-lighting.tasks"].status).toBe("met");
    expect(by["task:xcl-g9-lighting.quote"].status).toBe("not_met");
    expect(json.items.map((i) => i.itemId)).not.toContain("task:xcl-g9-lighting.image");
    // it writes nothing official
    expect(Object.keys(json).sort()).toEqual(["items", "state"]);
  });

  it("per request: its own timeout and no retry, the shared client untouched; the prompt is the teacher's", async () => {
    reply = () => verdict();
    await post({ criterionId: "A1", teacherTaskId: "xcl-g9-lighting", text: CARD });
    expect(calls[0].opts?.timeout).toBe(15000);
    expect(calls[0].opts?.maxRetries).toBe(0);
    expect(calls[0].params.max_tokens).toBe(2000);
    expect((calls[0].params.system as Array<{ text: string }>)[0].text).toBe(buildTeacherSystemPrompt(PACK));
  });

  it("cached: the same text asks the model once; a failure is never cached", async () => {
    reply = () => verdict();
    await post({ criterionId: "A1", teacherTaskId: "xcl-g9-lighting", text: CARD });
    await post({ criterionId: "A1", teacherTaskId: "xcl-g9-lighting", text: CARD });
    expect(calls).toHaveLength(1);

    clearTeacherCache();
    calls.length = 0;
    reply = () => {
      throw new Error("503");
    };
    expect((await post({ criterionId: "A1", teacherTaskId: "xcl-g9-lighting", text: CARD })).json).toEqual({ state: "unavailable", items: [] });
    reply = () => verdict();
    expect((await post({ criterionId: "A1", teacherTaskId: "xcl-g9-lighting", text: CARD })).json.state).toBe("judged");
    expect(calls).toHaveLength(2);
  });

  it("strict on status: a corrupt value degrades the call instead of inventing a verdict", async () => {
    reply = () => verdict({ "task:xcl-g9-lighting.name": { status: "maybe", evidence_span: null } });
    expect((await post({ criterionId: "A1", teacherTaskId: "xcl-g9-lighting", text: CARD })).json.state).toBe("unavailable");
  });

  it("never rejects — an abort resolves to unavailable", async () => {
    reply = () => {
      const e = new Error("aborted");
      e.name = "AbortError";
      throw e;
    };
    const ac = new AbortController();
    ac.abort();
    await expect(runTeacherCheck({ criterion: A1.criterion, pack: PACK, text: CARD, signal: ac.signal })).resolves.toMatchObject({ state: "unavailable" });
  });

  it("MOCK_MODE=1 forces the mock, like the official routes", async () => {
    process.env.MOCK_MODE = "1";
    expect((await post({ criterionId: "A1", teacherTaskId: "xcl-g9-lighting", text: CARD })).json.state).toBe("mock");
    expect(calls).toHaveLength(0);
  });

  it("malformed requests get 400", async () => {
    expect((await post({ criterionId: "A1", text: CARD })).status).toBe(400);
    expect((await post({ criterionId: "ZZ", teacherTaskId: "xcl-g9-lighting", text: CARD })).status).toBe(400);
  });
});

// ═══ D5: the answer mode ═══

const NAME = "task:xcl-g9-lighting.name";
const TASKS = "task:xcl-g9-lighting.tasks";
const SCANNED =
  "Many lamps are hard to adjust, so the light often ends up in the wrong place. " +
  "This project looks at why that happens and what a better lamp would need to change.";
const ask = (over: Record<string, unknown> = {}) =>
  post({ mode: "answer", criterionId: "A1", teacherTaskId: "xcl-g9-lighting", itemId: NAME, answer: "Mia", scannedText: SCANNED, ...over });
const item = (id: string) => PACK.display.items.find((i) => i.id === id)!;

describe("answer mode: its own prompt and schema", () => {
  it("one item, one answer: the same two fields, real enum, span last, nothing else", () => {
    const s = buildTeacherAnswerJsonSchema() as { required: string[]; properties: Record<string, unknown>; additionalProperties: boolean };
    expect(s.required).toEqual(["status", "evidence_span"]);
    expect(Object.keys(s.properties)).toEqual(["status", "evidence_span"]);
    expect(s.properties.status).toEqual({ type: "string", enum: ["met", "not_met", "unclear"] });
    expect(s.additionalProperties).toBe(false);
  });

  it("the prompt carries this item's criterion only, the survey, and the answer-only evidence rule", () => {
    const p = buildTeacherAnswerSystemPrompt(PACK, TASKS);
    expect(p.startsWith(PACK.judge.brief_en)).toBe(true);
    expect(p).toContain(`${TASKS}: ${PACK.judge.criteria.tasks}`);
    for (const [slug, c] of Object.entries(PACK.judge.criteria)) if (slug !== "tasks") expect(p.includes(c), slug).toBe(false);
    for (const l of PACK.judge.survey) expect(p).toContain(l);
    for (const r of PACK.judge.written_responses) expect(p).toContain(r);
    expect(p).toContain("evidence may come only from the answer, never from the draft");
    // nothing official
    expect(p).not.toContain("## VERDICT RULES");
    for (const c of A1.criterion.checkpoints) expect(p.includes(c.definition)).toBe(false);
  });

  it("the stem comes from the pack by item id, in English; the include clause and a client-sent question never reach the model", async () => {
    reply = () => ({ status: "met", evidence_span: "Mia" });
    await ask({ question: "INJECTED QUESTION", itemId: TASKS, answer: "A light she can move." });
    const user = (calls[0].params.messages as Array<{ content: string }>)[0].content;
    const q = item(TASKS).question!;
    expect(user).toContain(q.en);
    for (const s of [q.in_answer_en, q.in_answer_zh, q.zh, "INJECTED QUESTION"]) expect(user.includes(s), s).toBe(false);
    expect(user).toContain(SCANNED);
    expect((calls[0].params.system as Array<{ text: string }>)[0].text).toBe(buildTeacherAnswerSystemPrompt(PACK, TASKS));
    expect(calls[0].opts?.timeout).toBe(15000);
    expect(calls[0].opts?.maxRetries).toBe(0);
  });
});

describe("answer mode through the real route", () => {
  it("no 25-word threshold: a one-word answer is judged", async () => {
    reply = () => ({ status: "met", evidence_span: "Mia" });
    const { status, json } = await ask();
    expect(status).toBe(200);
    expect(json).toEqual({ state: "judged", items: [{ itemId: NAME, status: "met", evidence: "Mia" }], hint: null });
    expect(calls).toHaveLength(1);
  });

  it("evidence must come from the answer: a span found only in the scanned text is refused and counted", async () => {
    reply = () => ({ status: "met", evidence_span: "hard to adjust" }); // in SCANNED, not in the answer
    const r = await runTeacherAnswerCheck({ pack: PACK, itemId: TASKS, answer: "She needs a lamp.", scannedText: SCANNED });
    expect(r.state).toBe("judged");
    expect(r.item).toEqual({ itemId: TASKS, status: "not_met", evidence: null });
    expect(r.downgraded).toBe(1);
  });

  it("unclear folds into not_met; a corrupt status degrades to unavailable, never an invented verdict", async () => {
    reply = () => ({ status: "unclear", evidence_span: null });
    expect((await ask()).json).toEqual({ state: "judged", items: [{ itemId: NAME, status: "not_met", evidence: null }], hint: null });
    clearTeacherCache();
    reply = () => ({ status: "maybe", evidence_span: null });
    expect((await ask()).json).toEqual({ state: "unavailable", items: [], hint: null });
  });

  it("invalid requests get 400, like the draft mode: the image item, an unknown item, an empty answer, missing fields", async () => {
    reply = () => ({ status: "met", evidence_span: "Mia" });
    expect((await ask({ itemId: "task:xcl-g9-lighting.image" })).status).toBe(400); // dashed box: nothing to judge by
    expect((await ask({ itemId: "task:xcl-g9-lighting.frustrations" })).status).toBe(400); // removed
    expect((await ask({ itemId: "task:xcl-g9-lighting.environment" })).status).toBe(400); // withdrawn 2026-09-24
    expect((await ask({ itemId: "task:xcl-g9-lighting.goals" })).status).toBe(400); // withdrawn 2026-09-25
    expect((await ask({ itemId: "persona" })).status).toBe(400); // an official id is not a teacher item
    expect((await ask({ answer: "   \n " })).status).toBe(400);
    expect((await ask({ scannedText: undefined })).status).toBe(400);
    expect((await ask({ itemId: undefined })).status).toBe(400);
    expect(calls).toHaveLength(0);
  });

  it("no_pack for a task with no pack, like the draft mode", async () => {
    expect((await ask({ teacherTaskId: "no-such-task" })).json).toEqual({ state: "no_pack", items: [] });
    expect(calls).toHaveLength(0);
  });

  it("mock: deterministic and offline; three words or more is met quoting the answer, fewer is not", async () => {
    const a = await ask({ mock: true, itemId: TASKS, answer: "  A light she can move.  " });
    const b = await ask({ mock: true, itemId: TASKS, answer: "  A light she can move.  " });
    expect(a.json).toEqual(b.json);
    expect(a.json).toEqual({ state: "mock", items: [{ itemId: TASKS, status: "met", evidence: "A light she can move." }], hint: null });
    expect((await ask({ mock: true })).json).toEqual({ state: "mock", items: [{ itemId: NAME, status: "not_met", evidence: null }], hint: null });
    process.env.MOCK_MODE = "1";
    expect((await ask()).json.state).toBe("mock");
    expect(calls).toHaveLength(0);
  });

  it("its own cache: same item, answer and scanned text ask once; any of the three changing asks again; a failure is never cached", async () => {
    reply = () => ({ status: "met", evidence_span: "Mia" });
    await ask();
    await ask({ answer: "Mia\r\n" }); // same after normalisation
    expect(calls).toHaveLength(1);
    await ask({ itemId: "task:xcl-g9-lighting.characteristics" });
    await ask({ scannedText: SCANNED + " More." });
    await ask({ answer: "Mia Chen" });
    expect(calls).toHaveLength(4);
    // the answer mode never shares a key with the draft mode
    expect(teacherAnswerCacheKey(PACK, NAME, CARD, CARD)).not.toBe(teacherCacheKey(PACK, CARD));
    clearTeacherCache();
    calls.length = 0;
    reply = () => {
      throw new Error("503");
    };
    expect((await ask()).json).toEqual({ state: "unavailable", items: [], hint: null });
    reply = () => ({ status: "met", evidence_span: "Mia" });
    expect((await ask()).json.state).toBe("judged");
    expect(calls).toHaveLength(2);
  });

  it("never rejects — an abort resolves to unavailable", async () => {
    reply = () => {
      const e = new Error("aborted");
      e.name = "AbortError";
      throw e;
    };
    const ac = new AbortController();
    ac.abort();
    await expect(
      runTeacherAnswerCheck({ pack: PACK, itemId: NAME, answer: "Mia", scannedText: SCANNED, signal: ac.signal })
    ).resolves.toMatchObject({ state: "unavailable", item: null });
  });
});

describe("the teacher logs carry ids, statuses and counts — never student text", () => {
  it("draft and answer modes, judged and failed", async () => {
    const logged: string[] = [];
    const spies = (["info", "warn", "error", "log"] as const).map((m) =>
      vi.spyOn(console, m).mockImplementation((...args: unknown[]) => void logged.push(args.map(String).join(" ")))
    );
    try {
      const answer = "She reads and writes her history notes at her desk.";
      reply = () => verdict({ "task:xcl-g9-lighting.tasks": { status: "met", evidence_span: "She reads and writes her history notes there" } });
      await post({ criterionId: "A1", teacherTaskId: "xcl-g9-lighting", text: CARD });
      reply = () => ({ status: "met", evidence_span: "reads and writes her history notes" });
      await ask({ itemId: "task:xcl-g9-lighting.tasks", answer });
      clearTeacherCache();
      reply = () => {
        throw new Error("503");
      };
      await post({ criterionId: "A1", teacherTaskId: "xcl-g9-lighting", text: CARD });
      await ask({ itemId: "task:xcl-g9-lighting.tasks", answer });
      expect(logged.some((l) => l.startsWith("[teacher] judged"))).toBe(true); // the guard reaches real log lines
      expect(logged.some((l) => l.startsWith("[teacher] answer judged"))).toBe(true);
      expect(logged.some((l) => l.startsWith("[teacher] answer call failed"))).toBe(true);
      for (const l of logged) {
        for (const s of [CARD, answer, SCANNED, "the desk in her bedroom", "Lin"]) expect(l.includes(s), `${l} carries "${s}"`).toBe(false);
      }
    } finally {
      for (const s of spies) s.mockRestore();
    }
  });
});
