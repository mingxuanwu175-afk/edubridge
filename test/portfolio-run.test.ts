import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getContentPack, getUiCopy } from "@/content/registry";
import { runMockScan } from "@/lib/mock";
import { buildScanViewModel } from "@/lib/viewmodel";
import { clearSession, initialState, loadSession, saveSession, reducer, requestScan, scanRequestBody, type QuickCheckState } from "@/hooks/useQuickCheck";
import { buildPortfolioStrands } from "@/lib/portfolio-chrome";
import { partsReplacing, partsToRun, rowStatus, runPart, runPool } from "@/lib/portfolio-run";
import type { AnalyzeResponse } from "@/lib/types";
import { FIXTURES } from "./fixtures/student-samples";

/**
 * A part's scan from the whole-portfolio page is the single-board scan: same request body
 * byte for byte, written into that part's own session, nothing extra riding along.
 */
let store: Map<string, string>;
beforeEach(() => {
  store = new Map();
  (globalThis as { sessionStorage?: unknown }).sessionStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
    get length() {
      return store.size;
    },
    key: (i: number) => [...store.keys()][i] ?? null,
  };
});
afterEach(() => vi.unstubAllGlobals());

const strands = buildPortfolioStrands();
const A1 = strands.find((s) => s.id === "A1")!;
const A1pack = getContentPack("A1")!;
const TEXT = FIXTURES.find((f) => f.id === "F4_full_pass")!.text;
const response = (): AnalyzeResponse => {
  const result = runMockScan(A1pack, TEXT, {}, "en");
  return { result, views: { en: buildScanViewModel(A1pack, getUiCopy("en"), result, "en"), zh: buildScanViewModel(A1pack, getUiCopy("zh"), result, "zh") } };
};
function stubFetch(ok = true) {
  const sent: string[] = [];
  vi.stubGlobal("window", { location: { search: "" } });
  vi.stubGlobal(
    "fetch",
    vi.fn(async (_url: string, init: { body: string }) => {
      sent.push(init.body);
      return { ok, status: ok ? 200 : 500, json: async () => response() };
    })
  );
  return sent;
}

describe("runPool", () => {
  it("never runs more than n at once, starts in order, and resolves when all have finished", async () => {
    let live = 0;
    let peak = 0;
    const order: number[] = [];
    const tasks = Array.from({ length: 9 }, (_, i) => async () => {
      order.push(i);
      live++;
      peak = Math.max(peak, live);
      await new Promise((r) => setTimeout(r, 5));
      live--;
      return i;
    });
    const out = await runPool(tasks, 4);
    expect(peak).toBe(4);
    expect(order).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    expect(out).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
  });
  it("stops taking new work as soon as the generation is cancelled", async () => {
    const controller = new AbortController();
    let finish!: () => void;
    const wait = new Promise<void>(done => { finish = done; });
    const started: number[] = [];
    const tasks = Array.from({ length: 7 }, (_, index) => async () => {
      started.push(index);
      await wait;
      return index;
    });
    const result = runPool(tasks, 2, controller.signal);
    expect(started).toEqual([0, 1]);
    controller.abort();
    finish();
    expect(await result).toEqual([0, 1, null, null, null, null, null]);
    expect(started).toEqual([0, 1]);
  });
  it("a task that throws is a null and does not stop the others", async () => {
    const out = await runPool([async () => 1, async () => { throw new Error("x"); }, async () => 3], 2);
    expect(out).toEqual([1, null, 3]);
  });
});

describe("partsToRun", () => {
  it("registered strands with text only; never one the tool does not check", () => {
    const ids = partsToRun(strands, { A1: "some text", A2: "  ", C2: "text", B1: "text" }).map((s) => s.id);
    expect(ids).toEqual(["A1", "B1"]);
  });
});

describe("the request body", () => {
  it("is exactly what the board's own page builds for the same state: the portfolio adds no key", async () => {
    const sent = stubFetch();
    await runPart({ strand: A1, text: TEXT, lang: "en", mock: false });
    const s = reducer({ ...initialState, lang: "en" }, { type: "SET_DRAFT", draft: TEXT, truncated: false });
    expect(sent).toHaveLength(1);
    expect(sent[0]).toBe(JSON.stringify(scanRequestBody(s, "A1", "en", false)));
    expect(Object.keys(JSON.parse(sent[0])).sort()).toEqual(["criterionId", "knownStatuses", "lang", "mock", "previousAssessments", "questionHistory", "text"]);
  });
  it("the pin bites: a body with one extra key would not equal it", () => {
    const s = reducer({ ...initialState, lang: "en" }, { type: "SET_DRAFT", draft: TEXT, truncated: false });
    const real = JSON.stringify(scanRequestBody(s, "A1", "en", false));
    const tampered = JSON.stringify({ ...scanRequestBody(s, "A1", "en", false), source: "portfolio" });
    expect(tampered).not.toBe(real);
  });
});

describe("runPart writes the part's own session", () => {
  it("a successful scan leaves a reviewing session with its views, restorable as the board's page restores it", async () => {
    stubFetch();
    expect(await runPart({ strand: A1, text: TEXT, lang: "en", mock: false })).toBe("done");
    const back = loadSession("A1", "en")!;
    expect(back.phase).toBe("reviewing");
    expect(back.draft).toBe(TEXT);
    expect(back.views).not.toBeNull();
    expect(rowStatus(back)).toBe("done");
  });
  it("a part that already has a session is scanned from it: its statuses ride in the body, as a re-scan", async () => {
    const sent = stubFetch();
    await runPart({ strand: A1, text: TEXT, lang: "en", mock: false });
    await runPart({ strand: A1, text: `${TEXT} More.`, lang: "en", mock: false });
    expect(sent).toHaveLength(2);
    const second = JSON.parse(sent[1]);
    expect(second.text).toBe(`${TEXT} More.`);
    expect(second).toHaveProperty("previousAssessments");
  });
  it("a failed request writes nothing and leaves an earlier session as it was", async () => {
    stubFetch();
    await runPart({ strand: A1, text: TEXT, lang: "en", mock: false });
    const before = store.get([...store.keys()].find((k) => k.startsWith("edubridge.quickcheck"))!);
    stubFetch(false);
    expect(await runPart({ strand: A1, text: "different text", lang: "en", mock: false })).toBe("failed");
    expect(store.get([...store.keys()].find((k) => k.startsWith("edubridge.quickcheck"))!)).toBe(before);
  });
});

describe("discarding obsolete portfolio work", () => {
  it("a late body cannot overwrite a newer scan or cache it", async () => {
    let resume!: (r: AnalyzeResponse) => void;
    const late = new Promise<AnalyzeResponse>((resolve) => { resume = resolve; });
    vi.stubGlobal("fetch", vi.fn()
      .mockResolvedValueOnce({ ok: true, json: () => late })
      .mockResolvedValueOnce({ ok: true, json: response }));
    const old = runPart({ strand: A1, text: "Earlier constructed input", lang: "en", mock: false });
    await runPart({ strand: A1, text: "Later constructed input", lang: "en", mock: false });
    const saved = new Map(store);
    resume(response());
    await old;
    expect(store).toEqual(saved);
  });
});

describe("portfolio cancellation and save revisions", () => {
  const args = { strand: A1, text: TEXT, lang: "en" as const, mock: false };
  it.each(["abort", "same-text edit", "clear", "clear all"] as const)("drops a late body after %s", async (reason) => {
    let resume!: (response: AnalyzeResponse) => void;
    const body = new Promise<AnalyzeResponse>((done) => { resume = done; });
    const controller = new AbortController();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: () => body }));
    const request = runPart({ ...args, signal: controller.signal });
    await Promise.resolve();
    if (reason === "abort") controller.abort();
    if (reason === "same-text edit") saveSession({ ...initialState, draft: TEXT, answerDraft: "Saved pending answer." }, "A1");
    if (reason === "clear") clearSession({ board: "A1" });
    if (reason === "clear all") clearSession();
    const checkpoint = new Map(store);
    resume(response());
    expect(await request).toBe("failed");
    expect(store).toEqual(checkpoint);
  });
  it("rejects the old response after the identical snapshot is cleared and recreated", async () => {
    const snapshot = { ...initialState, draft: TEXT };
    saveSession(snapshot, "A1");
    let release!: (response: AnalyzeResponse) => void;
    const late = new Promise<AnalyzeResponse>((resolve) => { release = resolve; });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: () => late }));
    const oldRun = runPart(args);
    await Promise.resolve();
    clearSession({ board: "A1" });
    saveSession(snapshot, "A1");
    const recreated = new Map(store);
    release(response());
    expect(await oldRun).toBe("failed");
    expect(store).toEqual(recreated);
  });

  it("restores the original board when storage fails while saving the last-board marker", async () => {
    saveSession({ ...initialState, draft: "Previous saved text" }, "A1");
    const before = new Map(store);
    const originalWrite = sessionStorage.setItem.bind(sessionStorage);
    vi.spyOn(sessionStorage, "setItem").mockImplementation((key, value) => {
      if (key !== "edubridge.quickcheck.v4") throw Error("Storage unavailable");
      originalWrite(key, value);
    });
    stubFetch();
    expect(await runPart(args)).toBe("failed");
    expect(store).toEqual(before);
  });

  it("refuses to overwrite malformed or unreadable storage", async () => {
    const sent = stubFetch();
    store.set("edubridge.quickcheck.v4", "{");
    expect(await runPart(args)).toBe("failed");
    expect(store.get("edubridge.quickcheck.v4")).toBe("{");
    vi.spyOn(sessionStorage, "getItem").mockImplementation(() => { throw Error("blocked"); });
    expect(await runPart(args)).toBe("failed");
    expect(sent).toHaveLength(0);
  });
});

describe("only an identified successful scan may be reused", () => {
  const args = { strand: A1, text: TEXT, lang: "en" as const, mock: false };
  it("the default cap and an explicit default are one identity; editing and undoing keeps it", async () => {
    const sent = stubFetch();
    let s = { ...initialState, draft: TEXT };
    const scan = await requestScan({body:scanRequestBody(s,"A1","en",false),contentVersion:A1.contentVersion!});
    if (!scan.ok) throw new Error("Expected a completed scan");
    s = reducer(s,{type:"SCAN_START",seq:1,text:TEXT});
    s = reducer(s,{type:"SCAN_OK",seq:1,response:scan.response,scannedText:scan.scannedText,scanInput:scan.scanInput});
    s = reducer(s,{type:"SET_DRAFT", draft:TEXT+" changed", truncated:false});
    s = reducer(s,{type:"SET_DRAFT", draft:TEXT, truncated:false});
    saveSession(s,"A1");
    await runPart(args);
    expect(sent).toHaveLength(1);
    await runPart({ ...args, strand: {...A1,charLimit:1234} });
    expect(sent).toHaveLength(2);
  });
  it("repeated degraded retries preserve the pending answer; a failed retry leaves the whole snapshot alone", async () => {
    const r = response();
    r.result.degraded = r.views.en.degraded = r.views.zh.degraded = true;
    vi.stubGlobal("fetch",vi.fn().mockResolvedValue({ok:true,json:async()=>r}));
    saveSession({...initialState,draft:TEXT,answerDraft:"Keep until retry."},"A1");
    for (let i=0;i<2;i++) {
      expect(await runPart(args)).toBe("done");
      expect(loadSession("A1","en")?.answerDraft).toBe("Keep until retry.");
      expect(rowStatus(loadSession("A1","en"))).toBe("degraded");
    }
    expect(fetch).toHaveBeenCalledTimes(2);
    const before = new Map(store);
    stubFetch(false);
    expect(await runPart(args)).toBe("failed");
    expect(store).toEqual(before);
  });
  it.each(["absent", "wrong board", "language disagreement", "malformed"])("tries again for a %s bilingual view", async (damage) => {
    stubFetch();
    await runPart(args);
    const key = "edubridge.quickcheck.v4";
    const state = JSON.parse(store.get(key)!);
    if (damage === "absent") delete state.views.zh;
    if (damage === "malformed") delete state.views.zh.title;
    if (damage === "wrong board") state.views.en.criterionId = "B2";
    if (damage === "language disagreement") state.views.zh.degraded = true;
    state.answers = { problem: [{ text: "Retain the earlier response.", questionId: "q", span: null, at: "" }] };
    store.set(key, JSON.stringify(state));
    store.delete("edubridge.scancache.v1");
    const sent = stubFetch();
    expect(await runPart(args)).toBe("done");
    expect(sent).toHaveLength(1);
    expect(loadSession("A1","en")?.answers).toEqual(state.answers);
  });

  it("a successful short-draft result is reusable", async () => {
    const result = runMockScan(A1pack, "short", {}, "en");
    const payload = { result, views: { en: buildScanViewModel(A1pack,getUiCopy("en"),result,"en"),
      zh: buildScanViewModel(A1pack,getUiCopy("zh"),result,"zh") } };
    expect(result.mode).toBe("low_information");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ok:true,json:async()=>payload}));
    await runPart({...args,text:"short"});
    store.delete("edubridge.scancache.v1");
    await runPart({...args,text:"short"});
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("a missing session identity can still use an existing successful cache entry", async () => {
    const sent = stubFetch();
    await runPart(args);
    saveSession({...initialState,draft:TEXT},"A1");
    await runPart(args);
    expect(sent).toHaveLength(1);
    expect(loadSession("A1","en")?.scanInput?.version).toBe(A1.contentVersion);
  });
  it.each(["degraded", "old-version", "edited"] as const)("resubmits after %s", async (kind) => {
    const first = response();
    if (kind === "degraded") {
      first.result.degraded = first.views.en.degraded = first.views.zh.degraded = true;
    }
    if (kind === "old-version") first.result.contentVersion = "previous";
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => first }));
    await runPart({ strand: A1, text: TEXT, lang: "en", mock: false });
    store.delete("edubridge.scancache.v1");
    let text = TEXT;
    if (kind === "edited") {
      text += " Edited after scan.";
      const saved = loadSession("A1", "en")!;
      saveSession(reducer(saved, { type: "SET_DRAFT", draft: text, truncated: false }), "A1");
    }
    const sent = stubFetch();
    expect(await runPart({ strand: A1, text, lang: "en", mock: false })).toBe("done");
    expect(sent).toHaveLength(1);
  });
});

describe("rowStatus", () => {
  it("no session, a session with no scan, a degraded scan and a full one", () => {
    expect(rowStatus(null)).toBe("not_run");
    expect(rowStatus({ ...initialState } as QuickCheckState)).toBe("not_run");
    const r = response();
    const withViews = (degraded: boolean): QuickCheckState => ({ ...initialState, views: { en: { ...r.views.en, degraded }, zh: { ...r.views.zh, degraded } } });
    expect(rowStatus(withViews(true))).toBe("degraded");
    expect(rowStatus(withViews(false))).toBe("done");
  });
});

// Persona fix round 2026-12-04, item 2: checking the parts again after adding one part to one
// page re-scanned every part, and a part whose text had not changed lost what its answers had
// confirmed (an answer that is not in the draft does not survive a scan).
describe("a part whose text is the same as last time is left as it is", () => {
  const sessionKey = () => [...store.keys()].find((k) => k.startsWith("edubridge.quickcheck"))!;
  it("same text again: no request, and the session (an answer's tick included) is untouched", async () => {
    const sent = stubFetch();
    await runPart({ strand: A1, text: TEXT, lang: "en", mock: false });
    // the student answers a question on the board's page: a tick from an answer, not in the draft
    const s = JSON.parse(store.get(sessionKey())!) as QuickCheckState;
    const open = Object.keys(s.statuses).find((id) => s.statuses[id] !== "satisfied") ?? Object.keys(s.statuses)[0];
    s.statuses[open] = "satisfied";
    s.answers = { ...s.answers, [open]: [{ text: "An exam answer written on the board's page.", outcome: "satisfied" }] } as never;
    store.set(sessionKey(), JSON.stringify(s));
    const before = store.get(sessionKey());
    expect(await runPart({ strand: A1, text: TEXT, lang: "en", mock: false })).toBe("done");
    expect(sent).toHaveLength(1);
    expect(store.get(sessionKey())).toBe(before);
  });
  it("control: changed text is scanned again", async () => {
    const sent = stubFetch();
    await runPart({ strand: A1, text: TEXT, lang: "en", mock: false });
    await runPart({ strand: A1, text: `${TEXT} More.`, lang: "en", mock: false });
    expect(sent).toHaveLength(2);
  });
  it("control: the same text with no scan result yet is scanned", async () => {
    const sent = stubFetch();
    store.set("edubridge.quickcheck.v4", JSON.stringify({ ...initialState, lang: "en", draft: TEXT, criterionId: "A1" }));
    await runPart({ strand: A1, text: TEXT, lang: "en", mock: false });
    expect(sent).toHaveLength(1);
  });
  it("partsReplacing names only the parts whose saved draft differs from the text about to go in", () => {
    const B = strands.find((s) => s.id === "A2")!;
    const drafts: Record<string, string> = { A1: TEXT, A2: "an older draft" };
    expect(partsReplacing([A1, B], { A1: TEXT, A2: "a new draft" }, (id) => drafts[id] ?? null)).toEqual(["A2"]);
    expect(partsReplacing([A1, B], { A1: TEXT, A2: "a new draft" }, () => null)).toEqual([]);
  });
});
