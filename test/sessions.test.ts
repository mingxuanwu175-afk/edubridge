import { beforeEach, describe, expect, it } from "vitest";
import { getContentPack, getUiCopy } from "@/content/registry";
import { runMockScan } from "@/lib/mock";
import { buildScanViewModel } from "@/lib/viewmodel";
import { initialTeacher } from "@/lib/teacher-view";
import type { AnalyzeResponse } from "@/lib/types";
import {
  clearSession,
  initialState,
  loadSession,
  reducer,
  saveSession,
  sessionKeyFor,
  type QuickCheckState,
} from "@/hooks/useQuickCheck";
import { FIXTURES } from "./fixtures/student-samples";
import { buildSubmitReport } from "@/lib/submit";
import { celebrationBody, pageAllGreenFor } from "@/lib/celebrate";
import { buildChrome } from "@/lib/chrome";

/**
 * Each board keeps its own session (A2 code order, item 2). The storage
 * functions the hook calls (saveSession, loadSession, clearSession) against
 * an in-memory sessionStorage; B stands for any board after A1.
 */

const B = "Z9";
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

const pack = getContentPack("A1")!;
const F4 = FIXTURES.find((f) => f.id === "F4_full_pass")!;
function scannedWith(draft: string, over: Partial<QuickCheckState> = {}): QuickCheckState {
  const result = runMockScan(pack, F4.text, {}, "en");
  const response: AnalyzeResponse = {
    result,
    views: { en: buildScanViewModel(pack, getUiCopy("en"), result, "en"), zh: buildScanViewModel(pack, getUiCopy("zh"), result, "zh") },
  };
  const s = [
    { type: "SCAN_START", seq: 1, text: draft } as const,
    { type: "SCAN_OK", seq: 1, response } as const,
  ].reduce(reducer, { ...initialState, draft });
  return { ...s, ...over };
}

describe("each board keeps its own session", () => {
  it("an A1 snapshot written before boards (its key, no board in it) restores as it always did", () => {
    const s = scannedWith("draft one");
    store.set("edubridge.quickcheck.v4", JSON.stringify({ ...s, error: null })); // the old saveSession's exact shape
    const restored = loadSession("A1", s.lang)!;
    // what the old loadSession returned for it, field by field
    const expected = {
      ...initialState,
      ...JSON.parse(JSON.stringify({ ...s, error: null })),
      phase: s.phase,
      error: null,
      answerInFlight: null,
      teacher: { ...initialTeacher, ...s.teacher, status: s.teacher.status, pendingText: null, answerPending: null },
      celebrating: false,
    };
    expect(restored).toEqual(expected);
    expect(sessionKeyFor("A1")).toBe("edubridge.quickcheck.v4");
  });

  it("A1 and B keep their own drafts", () => {
    saveSession(scannedWith("A1 draft"), "A1");
    expect(loadSession(B, "en")).toBeNull(); // B is empty, not A1's draft
    saveSession(scannedWith("B draft"), B);
    expect(loadSession("A1", "en")!.draft).toBe("A1 draft");
    expect(loadSession(B, "en")!.draft).toBe("B draft");
    expect(sessionKeyFor(B)).toBe(`edubridge.quickcheck.v4:${B}`);
  });

  it("a snapshot naming another board never restores here", () => {
    store.set(sessionKeyFor(B), JSON.stringify({ ...scannedWith("A1 draft"), criterionId: "A1" }));
    expect(loadSession(B, "en")).toBeNull();
  });

  it("A1 having popped its celebration does not carry over: B starts not-green", () => {
    saveSession(scannedWith("A1 draft", { lastAllGreen: true }), "A1");
    const b = loadSession(B, "en") ?? initialState;
    expect(b.lastAllGreen).toBe(false);
  });

  it("the language is the page's, not the snapshot's", () => {
    saveSession(scannedWith("A1 draft", { lang: "en" }), "A1");
    expect(loadSession("A1", "zh")!.lang).toBe("zh");
    saveSession(scannedWith("A1 draft", { lang: "zh" }), "A1");
    expect(loadSession("A1", "en")!.lang).toBe("en");
  });

  it("Start over on B clears only B: its session and its cache entries", () => {
    saveSession(scannedWith("A1 draft"), "A1");
    saveSession(scannedWith("B draft"), B);
    const scanKey = (board: string) => JSON.stringify({ contentVersion: "v", body: { criterionId: board, text: "x" } });
    const teacherKey = (board: string) => JSON.stringify({ criterionId: board, teacherTaskId: "t", text: "x" });
    store.set("edubridge.scancache.v1", JSON.stringify([{ key: scanKey("A1"), response: {} }, { key: scanKey(B), response: {} }]));
    store.set("edubridge.teachercache.v1", JSON.stringify([{ key: teacherKey("A1"), response: {} }, { key: teacherKey(B), response: {} }]));
    store.set("edubridge.selection.v1", '{"schoolId":"s","taskId":null}');
    clearSession({ keepSelection: true, board: B });
    expect(store.has(sessionKeyFor("A1"))).toBe(true);
    expect(store.has(sessionKeyFor(B))).toBe(false);
    expect(JSON.parse(store.get("edubridge.scancache.v1")!).map((e: { key: string }) => e.key)).toEqual([scanKey("A1")]);
    expect(JSON.parse(store.get("edubridge.teachercache.v1")!).map((e: { key: string }) => e.key)).toEqual([teacherKey("A1")]);
    expect(store.has("edubridge.selection.v1")).toBe(true);
  });

  it("a cache left with no entries for any board is removed", () => {
    const scanKey = JSON.stringify({ contentVersion: "v", body: { criterionId: B } });
    store.set("edubridge.scancache.v1", JSON.stringify([{ key: scanKey, response: {} }]));
    clearSession({ keepSelection: true, board: B });
    expect(store.has("edubridge.scancache.v1")).toBe(false);
  });

  it("the crash restart clears every board, both caches and the selection", () => {
    saveSession(scannedWith("A1 draft"), "A1");
    saveSession(scannedWith("B draft"), B);
    store.set("edubridge.scancache.v1", "[]");
    store.set("edubridge.teachercache.v1", "[]");
    store.set("edubridge.selection.v1", "{}");
    clearSession();
    expect([...store.keys()]).toEqual([]);
  });
});

// ── A2 code order, item 8: the celebration follows each board ────────────────
//
// What the page does, step by step, through the real functions: the hook's
// restore effect (loadSession; restore only a session with a draft), the
// hook's save effect (saveSession after every change), and the screen's
// effect (no view → nothing; otherwise pageAllGreenFor over the report's
// all-clear line → ALL_GREEN_SEEN). "Pops" and "does not pop" read the
// reducer's `celebrating`, never pixels.

/** A synthetic board B: A1's pack with its own all-clear line. */
const packB = (() => {
  const p = structuredClone(getContentPack("A1")!);
  p.feedback.all_clear = {
    en: { lead: "B: every checkpoint is confirmed.", sep: " ", close: "B close." },
    zh: { lead: "B：检查点都确认了。", sep: "", close: "B 收尾。" },
  };
  return p;
})();
const packFor = (board: string) => (board === B ? packB : getContentPack("A1")!);

function greenOf(s: QuickCheckState, board: string): boolean | null {
  const view = s.views?.[s.lang] ?? null;
  if (!view) return null;
  const p = packFor(board);
  const report = buildSubmitReport(view, getUiCopy(s.lang), s.statuses, null, s.answers, { allClear: p.feedback.all_clear?.[s.lang] ?? null });
  return pageAllGreenFor(report.allClear, [], s.teacher);
}
/** one render-and-effects cycle after a state change on `board` */
function settle(s: QuickCheckState, board: string): QuickCheckState {
  const g = greenOf(s, board);
  const next = g === null ? s : reducer(s, { type: "ALL_GREEN_SEEN", green: g });
  saveSession(next, board);
  return next;
}
/** opening a board's page in this tab */
function open(board: string): QuickCheckState {
  const fresh = { ...initialState, lang: "en" as const };
  const saved = loadSession(board, "en");
  return settle(saved && saved.draft ? reducer(fresh, { type: "RESTORE", state: saved }) : fresh, board);
}
/** a scan whose every row comes back satisfied (or not) */
let walkSeq = 100;
function scanAll(s: QuickCheckState, board: string, green: boolean): QuickCheckState {
  const p = packFor(board);
  const result = runMockScan(p, F4.text, {}, "en");
  const lit = (v: ReturnType<typeof buildScanViewModel>) =>
    green ? { ...v, rows: v.rows.map((r) => ({ ...r, status: "satisfied" as const })), satisfiedCount: v.rows.length } : v;
  const response: AnalyzeResponse = {
    result,
    views: { en: lit(buildScanViewModel(p, getUiCopy("en"), result, "en")), zh: lit(buildScanViewModel(p, getUiCopy("zh"), result, "zh")) },
  };
  walkSeq += 1;
  let t = settle(reducer({ ...s, draft: F4.text }, { type: "SET_DRAFT", draft: F4.text, truncated: false }), board);
  t = settle(reducer(t, { type: "SCAN_START", seq: walkSeq, text: F4.text }), board);
  return settle(reducer(t, { type: "SCAN_OK", seq: walkSeq, response }), board);
}
const closeDialog = (s: QuickCheckState, board: string) => settle(reducer(s, { type: "CELEBRATION_CLOSED" }), board);

describe("the celebration follows each board (item 8)", () => {
  it("A1 green; B (never opened) does not pop; B's first green scan pops once with B's line; neither pops again on the way back", () => {
    let a1 = scanAll(open("A1"), "A1", true);
    expect(a1.celebrating).toBe(true);
    a1 = closeDialog(a1, "A1");

    // B has no session yet and no scan: nothing pops
    let b = open(B);
    expect(b.celebrating).toBe(false);
    // B's first scan is all green: it pops, once
    b = scanAll(b, B, true);
    expect(b.celebrating).toBe(true);
    // its body is B's all-clear line's first sentence, not A1's
    expect(celebrationBody(buildChrome(packB, "en").allClear)).toBe("B: every checkpoint is confirmed.");
    expect(celebrationBody(buildChrome(packB, "en").allClear)).not.toBe(celebrationBody(buildChrome(getContentPack("A1")!, "en").allClear));
    b = closeDialog(b, B);

    // back to A1, already green: no pop
    expect(open("A1").celebrating).toBe(false);
    // and back to B, green before: no pop
    expect(open(B).celebrating).toBe(false);
  });

  it("from a green A1 to a B that has a draft but no scan yet: no pop", () => {
    const a1 = closeDialog(scanAll(open("A1"), "A1", true), "A1");
    expect(a1.lastAllGreen).toBe(true);
    saveSession({ ...initialState, draft: "a draft on B, not scanned yet" }, B);
    const b = open(B);
    expect(b.draft).toBe("a draft on B, not scanned yet");
    expect(b.celebrating).toBe(false);
  });
});
