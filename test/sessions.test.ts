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

  it("empty drafts retain both submitted words and unsent text across transient phases", () => {
    for (const phase of ["verifying","scanning"] as const) {
      const saved = scannedWith("", {phase, answerDraft:"Constructed unsent text", answers:{problem:[{questionId:"q",text:"Saved reply",at:"",span:null}]}});
      saveSession(saved,"A1");
      const restored=loadSession("A1","zh")!;
      expect(restored).toMatchObject({phase:"reviewing",answerDraft:saved.answerDraft,answers:saved.answers,views:saved.views,lang:"zh",answerInFlight:null});
    }
  });
  it("ignores v3, corrupt data, anonymous non-A1 snapshots and unsupported phases", () => {
    const s=scannedWith("");
    store.set("edubridge.quickcheck.v3",JSON.stringify(s));
    expect(loadSession("A1","en")).toBeNull();
    for(const invalid of ["{", JSON.stringify({...s,phase:"mystery"}), JSON.stringify({...s,answers:[]}), JSON.stringify({...s,draft:2})]) {
      store.set(sessionKeyFor("A1"),invalid);
      expect(loadSession("A1","en")).toBeNull();
    }
    store.set(sessionKeyFor(B),JSON.stringify(s));
    expect(loadSession(B,"en")).toBeNull();
  });
  it("a snapshot naming another board never restores here", () => {
    store.set(sessionKeyFor(B), JSON.stringify({ ...scannedWith("A1 draft"), criterionId: "A1" }));
    expect(loadSession(B, "en")).toBeNull();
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
