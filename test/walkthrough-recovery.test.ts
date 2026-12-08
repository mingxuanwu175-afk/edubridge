import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { initialState, loadSession, reducer, requestScan, saveSession, type QuickCheckState } from "@/hooks/useQuickCheck";
import { getContentPack, getUiCopy } from "@/content/registry";
import { runMockScan } from "@/lib/mock";
import { buildScanViewModel } from "@/lib/viewmodel";
import { AnswerResponseSchema, AnalyzeRequestSchema } from "@/lib/types";
import { freshWalkProgress, observeWalkthrough, watchWalkRequest, safeWalkProgress } from "@/lib/walkthrough";

const text = "Constructed offline practice draft for request acceptance and recovery only.";
const pack = getContentPack("A1")!;
const result = runMockScan(pack, text, {}, "en");
const response = { result, views: { en: buildScanViewModel(pack, getUiCopy("en"), result, "en"), zh: buildScanViewModel(pack, getUiCopy("zh"), result, "zh") } };
const answer = AnswerResponseSchema.parse({ pointId: "evidence", status: "missing", confirmation: null, revisePrompt: { en: "Actual returned reason", zh: "本次回复的原因" }, degraded: false, updatedRow: null, carryAnchor: null, next: { en: { priority: null, question: null }, zh: { priority: null, question: null } } });
function memoryStorage() {
  const values = new Map<string, string>();
  return { getItem: (k: string) => values.get(k) ?? null, setItem: (k: string, v: string) => { values.set(k, v); }, removeItem: (k: string) => { values.delete(k); } };
}
beforeEach(() => { vi.stubGlobal("sessionStorage", memoryStorage()); });
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });
function restored(seq: number): QuickCheckState {
  const current = reducer(reducer({ ...initialState, draft: text }, { type: "SCAN_START", seq }), { type: "SCAN_OK", seq, response: structuredClone(response) });
  expect(saveSession(current, "A1", "tutorial")).toBe(true);
  const loaded = loadSession("A1", "en", false, "tutorial")!;
  expect(loaded.seq).toBe(seq);
  return loaded;
}
it("accepts the first lower-sequence scan after a real saved session restore", () => {
  const before = restored(7);
  const progress = { ...freshWalkProgress(), step: "scan" as const };
  const request = watchWalkRequest("scan", before);
  const started = reducer(before, { type: "SCAN_START", seq: 1 });
  const done = reducer(started, { type: "SCAN_OK", seq: 1, response: structuredClone(response) });
  expect(observeWalkthrough(progress, done, "evidence", request).step).toBe("checklist");
});
it("accepts a same-sequence restored scan from the actual request cache without observing an intermediate render", async () => {
  const body = AnalyzeRequestSchema.parse({ text, lang: "en", criterionId: "A1", knownStatuses: {} });
  const fetcher = vi.fn(async () => new Response(JSON.stringify(response), { status: 200 }));
  vi.stubGlobal("fetch", fetcher);
  const args = { body, contentVersion: result.contentVersion, scope: "tutorial" as const };
  expect((await requestScan(args)).ok).toBe(true);
  const before = restored(1);
  const progress = { ...freshWalkProgress(), step: "scan" as const };
  const request = watchWalkRequest("scan", before);
  const cached = await requestScan(args);
  expect(cached.ok).toBe(true); expect(fetcher).toHaveBeenCalledTimes(1);
  if (!cached.ok) throw new Error("Expected local cache replay");
  const done = reducer(reducer(before, { type: "SCAN_START", seq: 1 }), { type: "SCAN_OK", seq: 1, response: cached.response });
  expect(observeWalkthrough(progress, done, "evidence", request).step).toBe("checklist");
});
it.each([7, 1])("accepts the first answer after saved session seq %i with a new seq 1", (savedSeq) => {
  const before = restored(savedSeq);
  const progress = { ...freshWalkProgress(), step: "submit" as const, pointId: "evidence" };
  const request = watchWalkRequest("answer", before);
  const done = reducer(reducer(before, { type: "ANSWER_START", seq: 1 }), { type: "ANSWER_OK", seq: 1, response: answer, answerText: "Constructed answer." });
  expect(observeWalkthrough(progress, done, "evidence", request)).toMatchObject({ step: "feedback", pointId: "evidence" });
});
it("old intent metadata, old views, in-flight, rejected/stale and degraded replies cannot advance", () => {
  const before = restored(7);
  const progress = safeWalkProgress({ ...freshWalkProgress(), step: "scan", scanIntent: 0, answerIntent: 0, answerCountBefore: 0 });
  expect(progress).not.toHaveProperty("scanIntent");
  expect(progress).not.toHaveProperty("answerIntent");
  expect(observeWalkthrough(progress, before, "evidence")).toBe(progress);
  const request = watchWalkRequest("scan", before);
  const started = reducer(before, { type: "SCAN_START", seq: 1 });
  const degraded = structuredClone(response); degraded.views.en.degraded = true;
  for (const current of [before, reducer(before, { type: "SET_LANG", lang: "zh" }), started, reducer(started, { type: "SCAN_FAIL", seq: 1 }), reducer(started, { type: "SCAN_OK", seq: 8, response }), reducer(started, { type: "SCAN_OK", seq: 1, response: degraded })]) {
    expect(observeWalkthrough(progress, current, "evidence", request)).toBe(progress);
  }
  const answerProgress = { ...freshWalkProgress(), step: "submit" as const, pointId: before.activePointId };
  const answerRequest = watchWalkRequest("answer", before);
  const pending = reducer(before, { type: "ANSWER_START", seq: 1 });
  for (const current of [before, pending, reducer(pending, { type: "ANSWER_FAIL", seq: 1 }), reducer(pending, { type: "ANSWER_OK", seq: 8, response: answer, answerText: text }), reducer(pending, { type: "ANSWER_OK", seq: 1, response: { ...answer, degraded: true }, answerText: text })]) {
    expect(observeWalkthrough(answerProgress, current, "evidence", answerRequest)).toBe(answerProgress);
  }
  const done = reducer(started, { type: "SCAN_OK", seq: 1, response: structuredClone(response) });
  expect(observeWalkthrough(progress, done, "evidence")).toBe(progress); // a new mount has no live click receipt
});
