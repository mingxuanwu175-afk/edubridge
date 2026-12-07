import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { initialState, lastAnswerFeedbackFor, loadSession, reducer, saveSession, sessionKeyFor, clearSession } from "@/hooks/useQuickCheck";
import { AnswerResponseSchema } from "@/lib/types";
import { clearTutorial, scopedKey, TUTORIAL_MARK_KEY } from "@/lib/tutorial-storage";
import { ErrorBoundary, CRASH_MARK_KEY } from "@/components/ErrorBoundary";
import { getContentPack } from "@/content/registry";
import { imageCapability } from "@/lib/image-capability";
import { pageMetadata } from "@/lib/page-metadata";

function memoryStorage() {
  const items = new Map<string, string>();
  return { items, getItem: (key: string) => items.get(key) ?? null, setItem: (key: string, value: string) => { items.set(key, value); }, removeItem: (key: string) => { items.delete(key); }, key: (index: number) => [...items.keys()][index] ?? null, get length() { return items.size; } };
}
let session: ReturnType<typeof memoryStorage>;
let local: ReturnType<typeof memoryStorage>;
beforeEach(() => {
  session = memoryStorage(); local = memoryStorage();
  vi.stubGlobal("sessionStorage", session); vi.stubGlobal("localStorage", local);
  vi.stubGlobal("window", { location: { reload: vi.fn() } });
});
afterEach(() => vi.unstubAllGlobals());

describe("tutorial isolation", () => {
  it("saves, restores and clears only the practice namespace, including crash recovery", () => {
    const ordinary = { ...initialState, draft: "Constructed ordinary draft", answerDraft: "Unsent ordinary answer" };
    saveSession(ordinary, "A1");
    for (const key of ["edubridge.selection.v1", "edubridge.scancache.v1", "edubridge.teachercache.v1", "edubridge.lastboard.v1", CRASH_MARK_KEY]) session.setItem(key, "protected bytes");
    const protectedBytes = new Map(session.items);
    saveSession({ ...initialState, draft: "Practice draft", teacher: { ...initialState.teacher, taskId: "must-not-restore" } }, "A1", "tutorial");
    expect(loadSession("A1", "zh", false, "tutorial")).toMatchObject({ draft: "Practice draft", teacher: { taskId: null } });
    expect(loadSession("A1", "en")?.draft).toBe(ordinary.draft);
    expect(sessionKeyFor("A1", "tutorial")).not.toBe(sessionKeyFor("A1"));
    for (const suffix of ["crash.outer", "crash.inner"]) {
      session.setItem(scopedKey(suffix, "tutorial"), "1");
      local.setItem(TUTORIAL_MARK_KEY, "done");
      const boundary = new ErrorBoundary({ title: "", body: "", bodyRepeat: "", restartLabel: "", clearLabel: "", children: null, markKey: scopedKey(suffix, "tutorial"), onClear: clearTutorial });
      boundary.handleClear();
      expect(session.items).toEqual(protectedBytes);
      expect(local.getItem(TUTORIAL_MARK_KEY)).toBeNull();
    }
    saveSession({ ...initialState, draft: "Replay" }, "A1", "tutorial");
    clearSession({ board: "A1", scope: "tutorial" });
    expect(session.items).toEqual(protectedBytes);
  });
});

describe("feedback follows the actual answer response", () => {
  const message = { en: "Actual response reason", zh: "本次实际回复的原因" };
  const response = AnswerResponseSchema.parse({ pointId: "evidence", status: "missing", confirmation: null, revisePrompt: message, degraded: false, updatedRow: null, carryAnchor: null, next: { en: { priority: null, question: null }, zh: { priority: null, question: null } } });
  it("survives Continue and language switches without leaking to another checkpoint", () => {
    let state = reducer({ ...initialState, activePointId: "evidence" }, { type: "ANSWER_START", seq: 7 });
    state = reducer(state, { type: "ANSWER_OK", seq: 7, response, answerText: "Constructed reply" });
    state = reducer(state, { type: "ACK_REVISE" });
    state = reducer(state, { type: "SET_LANG", lang: "zh" });
    expect(lastAnswerFeedbackFor(state, "evidence")?.[state.lang]).toBe(message.zh);
    expect(lastAnswerFeedbackFor(state, "problem")).toBeNull();
    expect(reducer(state, { type: "ANSWER_OK", seq: 6, response: { ...response, revisePrompt: { en: "stale", zh: "旧" } }, answerText: "old" })).toBe(state);
    expect(lastAnswerFeedbackFor(reducer(state, { type: "SCAN_START", seq: 8 }), "evidence")).toBeNull();
    expect(lastAnswerFeedbackFor(reducer(state, { type: "RESET" }), "evidence")).toBeNull();
  });
  it("transport/degraded failures do not become content feedback or charge attempts", () => {
    const started = reducer(initialState, { type: "ANSWER_START", seq: 1 });
    for (const state of [reducer(started, { type: "ANSWER_FAIL", seq: 1 }), reducer(started, { type: "ANSWER_OK", seq: 1, response: { ...response, degraded: true }, answerText: "Constructed" })]) {
      expect(lastAnswerFeedbackFor(state, "evidence")).toBeNull();
      expect(state.generationAttempts).toHaveLength(0);
      expect(state.answers).toEqual({});
    }
    const done = reducer(started, { type: "ANSWER_OK", seq: 1, response: { ...response, status: "satisfied", revisePrompt: null }, answerText: "Constructed" });
    expect(lastAnswerFeedbackFor(done, "evidence")).toBeNull();
  });
});

it("picture display derives the production whitelist, never an invented all-picture scope", () => {
  for (const id of ["B2", "B4", "D1"]) {
    const pack = getContentPack(id)!;
    const vm = imageCapability(pack, "en")!;
    expect(vm.imagePoints).toEqual(pack.criterion.checkpoints.filter(point => pack.criterion.input_images!.image_evidence_checkpoints!.includes(point.id)).map(point => point.name_en));
    if (id !== "B4") expect(vm.textPoints.length).toBeGreaterThan(0);
  }
  expect(imageCapability(getContentPack("A1")!, "en")).toBeNull();
});

it("private peer metadata contains no quoted or fragment material", () => {
  const result = pageMetadata("EduBridge", "Public purpose only", "zh", true);
  expect(result.robots).toEqual({ index: false, follow: false });
  expect(result.openGraph).toMatchObject({ locale: "zh_CN", images: [{ url: "/share.png", width: 1200, height: 630 }] });
});
