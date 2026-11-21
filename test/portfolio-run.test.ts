import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getContentPack, getUiCopy } from "@/content/registry";
import { runMockScan } from "@/lib/mock";
import { buildScanViewModel } from "@/lib/viewmodel";
import { initialState, loadSession, reducer, scanRequestBody, type QuickCheckState } from "@/hooks/useQuickCheck";
import { buildPortfolioStrands } from "@/lib/portfolio-chrome";
import { partsToRun, rowStatus, runPart, runPool } from "@/lib/portfolio-run";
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
