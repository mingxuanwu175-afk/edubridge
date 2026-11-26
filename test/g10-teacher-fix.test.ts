import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * The G10 fix round's host rules (the architect's ruling, 2026-11-26), offline: template
 * wording, counted items, C1's two calls. G9's prompts stay pinned byte for byte in
 * test/prompt-dump.test.ts; here only the new behaviour, each rule shown to bite.
 */

type Block = { text: string; cache_control?: unknown };
const calls: Array<{ system: string; schema: Record<string, unknown>; content?: Block[] }> = [];
let reply: (system: string, call: { system: string; content?: Block[] }) => unknown = () => ({});
vi.mock("@/lib/ai/client", async (importOriginal) => {
  const orig = await importOriginal<typeof import("@/lib/ai/client")>();
  return {
    ...orig,
    getAnthropicClient: () => ({
      messages: {
        create: async (params: { system: Array<{ text: string }>; output_config: { format: { schema: Record<string, unknown> } }; messages: Array<{ content: unknown }> }) => {
          const system = params.system[0].text;
          const c = params.messages[0].content;
          const call = { system, schema: params.output_config.format.schema, content: Array.isArray(c) ? (c as Block[]) : undefined };
          calls.push(call);
          return { content: [{ type: "text", text: JSON.stringify(reply(system, call)) }], stop_reason: "end_turn", usage: { output_tokens: 1 } };
        },
      },
    }),
  };
});

import { getContentPack } from "@/content/registry";
import { getStagedTeacherPack, getTeacherPack } from "@/content/tasks/loader";
import { isTemplateWording } from "@/lib/teacher-template";
import { buildTeacherAnswerSystemPrompt, buildTeacherSystemPrompt, clearTeacherCache, runTeacherAnswerCheck, runTeacherCheck, settleTeacherAnswer, settleTeacherVerdict, teacherDraftPrompts } from "@/lib/ai/teacher";
import { buildTeacherJsonSchema, machineItems } from "@/lib/ai/teacher-schema";
import type { TeacherPack } from "@/lib/types";

const TASK = "xcl-g10-reverse-engineering";
const pack = (b: string) => (getTeacherPack(TASK, b) ?? getStagedTeacherPack(TASK, b))!;
/**
 * F13 wrap-up: the live C1 and D1 packs no longer judge drafts (draft_call "off"). The draft
 * mechanisms this file pins (one call per item, template lines, host counting) stay in the code
 * and are pinned on copies that still judge drafts one item per call, so these tests keep
 * reaching the code they guard instead of passing on a draft that is never judged.
 */
const judgingDrafts = (p: TeacherPack): TeacherPack => ({ ...p, judge: { ...p.judge, draft_call: "per_item" } });
const C1 = judgingDrafts(pack("C1"));
const D1 = judgingDrafts(pack("D1"));
const id = (slug: string) => `task:${TASK}.${slug}`;
const slugOf = (i: string) => i.slice(i.lastIndexOf(".") + 1);
const allNotMet = (p: TeacherPack) =>
  Object.fromEntries(machineItems(p).map((i) => [i.id, p.judge.counts?.[slugOf(i.id)] ? { status: "not_met", evidence_spans: [] } : { status: "not_met", evidence_span: null }]));

beforeEach(() => {
  calls.length = 0;
  clearTeacherCache();
});

describe("template wording (host)", () => {
  const lines = ["❌ Poor: Wood", "✅ Good: 6 mm plywood and PVA adhesive", "Acrylic", "Potential materials"];
  it("courseware pieces, cut at its own markers, are template wording", () => {
    expect(isTemplateWording("❌ Wood ✅ 6 mm plywood and PVA adhesive", lines)).toBe(true);
    expect(isTemplateWording("Potential materials:", lines)).toBe(true);
  });
  it("bites the other way: one piece of the student's own and it is not", () => {
    expect(isTemplateWording("6 mm plywood and acrylic", lines)).toBe(false);
    expect(isTemplateWording("I will use 6 mm plywood and PVA adhesive for the base", lines)).toBe(false);
    expect(isTemplateWording("anything", [])).toBe(false);
  });
  it("every registered line is in the deck the pack cites (C1 and D1 have them; G9 has none)", () => {
    expect(C1.judge.template_lines!.length).toBeGreaterThan(50);
    expect(D1.judge.template_lines!.length).toBeGreaterThan(30);
    expect(getTeacherPack("xcl-g9-lighting", "A1")!.judge.template_lines).toBeUndefined();
  });
});

describe("counted items (host)", () => {
  const text = "Test 1: hold 4 books for 10 minutes. Test 2: drop it from 50 cm. Test 3: tilt it 3 times. Test 4: carry it 20 m.";
  const withAmounts = (spans: string[]) => ({ ...allNotMet(D1), [id("amounts")]: { status: "met", evidence_spans: spans } });
  it("met with two verified, distinct instances", () => {
    const r = settleTeacherVerdict(D1, text, withAmounts(["hold 4 books for 10 minutes", "drop it from 50 cm"]) as never);
    expect(r.items.find((i) => i.itemId === id("amounts"))!.status).toBe("met");
  });
  it("bites: one instance, the same instance twice, one inside another, or a quote not in the text is short", () => {
    for (const spans of [["hold 4 books for 10 minutes"], ["drop it from 50 cm", "drop it from 50 cm"], ["hold 4 books for 10 minutes", "4 books"], ["hold 4 books for 10 minutes", "lift 9 kg"]]) {
      const r = settleTeacherVerdict(D1, text, withAmounts(spans) as never);
      expect(r.items.find((i) => i.itemId === id("amounts"))!.status, JSON.stringify(spans)).toBe("not_met");
      expect(r.causes?.[id("amounts")]).toBe("count_short");
    }
  });
  it("more than half of the verified tests: 3 of 4 is met, 2 of 4 is not", () => {
    const tests = ["Test 1: hold 4 books for 10 minutes.", "Test 2: drop it from 50 cm.", "Test 3: tilt it 3 times.", "Test 4: carry it 20 m."];
    const base = { ...allNotMet(D1), [id("test_count")]: { status: "met", evidence_spans: tests } };
    const why = (spans: string[]) => settleTeacherVerdict(D1, text, { ...base, [id("why")]: { status: "met", evidence_spans: spans } } as never).items.find((i) => i.itemId === id("why"))!.status;
    expect(why(["hold 4 books", "drop it from 50 cm", "tilt it 3 times"])).toBe("met");
    expect(why(["hold 4 books", "drop it from 50 cm"])).toBe("not_met");
  });
  it("the answer path checks the floor only", () => {
    const ans = "The angle test shows the hinge holds, and the grip test shows the feet hold the desk.";
    expect(settleTeacherAnswer(D1, id("why"), ans, { status: "met", evidence_spans: ["The angle test shows the hinge holds", "the grip test shows the feet hold the desk"] }).item.status).toBe("met");
    expect(settleTeacherAnswer(D1, id("why"), ans, { status: "met", evidence_spans: ["The angle test shows the hinge holds"] }).item.status).toBe("not_met");
  });
  it("a counted item's schema asks for a list of quotes; an uncounted one keeps its single quote, and no enum sits under a nullable type", () => {
    const s = buildTeacherJsonSchema(D1) as { properties: Record<string, { required: string[]; properties: Record<string, { type: unknown; enum?: unknown }> }> };
    expect(s.properties[id("amounts")].required).toEqual(["status", "evidence_spans"]);
    expect(s.properties[id("compare_original")].required).toEqual(["status", "evidence_span"]);
    for (const item of Object.values(s.properties)) for (const prop of Object.values(item.properties)) if (prop.enum) expect(prop.type).toBe("string");
  });
});

describe("C1 and D1 judge a draft one item per call (fix round 2)", () => {
  const itemOf = (c: { system: string; content?: Array<{ text: string; cache_control?: unknown }> }) => /## ITEM\n\n(task:[^\s:(]+)/.exec(c.content!.at(-1)!.text)?.[1];
  it("only C1 and D1 switch it on; counts name machine items; a 'more than half of' item names a counted one", () => {
    // live packs: answers only (F13 wrap-up); the per-item mechanism is pinned on the copies above
    expect(pack("C1").judge.draft_call).toBe("off");
    expect(pack("D1").judge.draft_call).toBe("off");
    expect(C1.judge.call_groups).toBeUndefined();
    expect(getTeacherPack("xcl-g9-lighting", "A1")!.judge.draft_call).toBeUndefined();
    expect(getTeacherPack(TASK, "A3")!.judge.draft_call).toBeUndefined();
    for (const p of [C1, D1]) {
      const machine = machineItems(p).map((i) => slugOf(i.id));
      for (const [slug, rule] of Object.entries(p.judge.counts ?? {})) {
        expect(machine).toContain(slug);
        if (rule.more_than_half_of) expect(p.judge.counts![rule.more_than_half_of]).toBeDefined();
      }
    }
  });
  it("one call per machine item: the same system prompt and draft block every time (a shared, cached prefix), the item last", async () => {
    reply = () => ({ status: "not_met", evidence_span: null, evidence_spans: [] });
    const text = "A long enough C1 draft. ".repeat(10);
    const r = await runTeacherCheck({ criterion: getContentPack("C1")!.criterion, pack: C1, text });
    expect(r.state).toBe("judged");
    expect(calls).toHaveLength(10);
    expect(new Set(calls.map((c) => c.system)).size).toBe(1);
    expect(new Set(calls.map((c) => c.content![0].text)).size).toBe(1);
    expect(calls.every((c) => c.content![0].cache_control !== undefined)).toBe(true);
    expect(calls.map(itemOf).sort()).toEqual(machineItems(C1).map((i) => i.id).sort());
    expect(teacherDraftPrompts(C1)).toHaveLength(10);
  });
  it("one item's call failing leaves that item not met (call_failed, never met) and the rest standing; all failing is unavailable", async () => {
    const amounts = id("amounts");
    reply = (_s, c) => (itemOf(c) === amounts ? { broken: true } : itemOf(c) === id("compare_original") ? { status: "met", evidence_span: "the same test on the original" } : { status: "not_met", evidence_spans: [], evidence_span: null });
    const text = "Test 1 runs the same test on the original stand and on mine, with a protractor, three times. ".repeat(3);
    const r = await runTeacherCheck({ criterion: getContentPack("D1")!.criterion, pack: D1, text });
    expect(r.state).toBe("judged");
    expect(r.items.find((i) => i.itemId === amounts)!.status).toBe("not_met");
    expect(r.causes?.[amounts]).toBe("call_failed");
    expect(r.items.find((i) => i.itemId === id("compare_original"))!.status).toBe("met");
    clearTeacherCache();
    reply = () => ({ broken: true });
    expect((await runTeacherCheck({ criterion: getContentPack("D1")!.criterion, pack: D1, text })).state).toBe("unavailable");
  });
  it("a rate-limited item call is retried after the SDK's wait and then judged", async () => {
    const Anthropic = (await import("@anthropic-ai/sdk")).default;
    const { retryClock } = await import("@/lib/ai/attempts");
    const sleep = vi.spyOn(retryClock, "sleep").mockResolvedValue();
    let first = true;
    reply = (_s, c) => {
      if (itemOf(c) === id("repeats") && first) {
        first = false;
        throw new Anthropic.APIError(429, undefined, "rate limited", new Headers());
      }
      return { status: "not_met", evidence_spans: [], evidence_span: null };
    };
    const r = await runTeacherCheck({ criterion: getContentPack("D1")!.criterion, pack: D1, text: "A long enough D1 draft. ".repeat(10) });
    expect(r.state).toBe("judged");
    expect(r.causes?.[id("repeats")]).toBeUndefined();
    expect(sleep).toHaveBeenCalled();
    sleep.mockRestore();
  });
  it("the counted output block appears only where an item counts; G9's prompts have no trace of it", () => {
    const g9 = getTeacherPack("xcl-g9-lighting", "A1")!;
    expect(buildTeacherSystemPrompt(g9)).not.toContain("evidence_spans");
    expect(buildTeacherSystemPrompt(D1)).toContain("evidence_spans");
    expect(buildTeacherAnswerSystemPrompt(D1, id("compare_original"))).not.toContain("evidence_spans");
    expect(buildTeacherAnswerSystemPrompt(D1, id("amounts"))).toContain("evidence_spans");
  });
  it("the answer call sends a counted item's list schema and settles it by the floor", async () => {
    reply = () => ({ status: "met", evidence_spans: ["10 items"] });
    const r = await runTeacherAnswerCheck({ pack: D1, itemId: id("amounts"), answer: "I load 10 items for the capacity test.", scannedText: "x" });
    expect(r.state).toBe("judged");
    expect(r.item!.status).toBe("not_met");
    expect((calls[0].schema as { required: string[] }).required).toEqual(["status", "evidence_spans"]);
  });
});

describe("the fix round's withdrawal gates bite (offline)", () => {
  it("two count-lowered must cells, or must hit under 95%, withdraw", async () => {
    const { g10Gates, g10Failures } = await import("./helpers/g10-teacher-gates");
    const c = { id: "X-1", text: "t", must: ["amounts", "repeats"], forbidden: [], either: [], state: "judged" as const };
    const check = {
      state: "judged" as const,
      items: [
        { itemId: id("amounts"), status: "not_met" as const, evidence: null },
        { itemId: id("repeats"), status: "not_met" as const, evidence: null },
      ],
      downgraded: 2,
      raw: null,
      causes: { [id("amounts")]: "count_short" as const, [id("repeats")]: "count_short" as const },
    };
    const g = g10Gates("D1", [c], [], [{ "X-1": check }], [], null, null, 15_000, new Set(["amounts", "repeats"]));
    const f = g10Failures(g);
    expect(f.some((x) => x.startsWith("WITHDRAW W1"))).toBe(true);
    expect(f.some((x) => x.startsWith("WITHDRAW W2"))).toBe(true);
    // a pack that counts nothing (A3, G9) never withdraws on these
    expect(g10Failures(g10Gates("A3", [c], [], [{ "X-1": check }], [], null, null, 15_000)).some((x) => x.startsWith("WITHDRAW"))).toBe(false);
    // fix round 2: a per-item pack's draft p95 over 12 s withdraws; under it does not
    const slow = g10Gates("D1", [], [], [{}], [], null, null, 15_000, new Set(), [3_000, 4_000, 13_000], 12_000);
    expect(g10Failures(slow).some((x) => x.startsWith("WITHDRAW W3"))).toBe(true);
    expect(g10Failures(g10Gates("D1", [], [], [{}], [], null, null, 15_000, new Set(), [3_000, 4_000, 11_000], 12_000)).some((x) => x.startsWith("WITHDRAW W3"))).toBe(false);
  });
});
