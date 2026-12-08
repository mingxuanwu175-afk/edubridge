import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { initialState, reducer, type QuickCheckState } from "@/hooks/useQuickCheck";
import { getContentPack, getUiCopy } from "@/content/registry";
import { runMockScan } from "@/lib/mock";
import { buildScanViewModel, fillTemplate } from "@/lib/viewmodel";
import { refreshCopy } from "@/lib/ui-refresh-copy";
import { canFinishWalkthrough, freshWalkProgress, nextWalkExplanation, observeWalkthrough, safeWalkProgress, walkthroughPoint, watchWalkRequest } from "@/lib/walkthrough";
import { AnswerResponseSchema } from "@/lib/types";
import { clearGuidedPractice, orientationKey, parseOrientation, parseWalkSnapshot, readOrientation, readWalkSnapshot, replayWalkthrough, saveOrientation, saveWalkProgress, setWalkMode, WALK_PROGRESS_KEY, WALK_STATUS_KEY } from "@/lib/walkthrough-store";
import { TUTORIAL_MARK_KEY } from "@/lib/tutorial-storage";
import { tipPlacement } from "@/lib/tip-placement";

function memoryStorage() {
  const values = new Map<string, string>();
  return { values, getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); }, removeItem: (key: string) => { values.delete(key); }, get length() { return values.size; }, key: (index: number) => [...values.keys()][index] ?? null };
}
let local: ReturnType<typeof memoryStorage>, session: ReturnType<typeof memoryStorage>;
beforeEach(() => { local = memoryStorage(); session = memoryStorage(); vi.stubGlobal("localStorage", local); vi.stubGlobal("sessionStorage", session); });
afterEach(() => vi.unstubAllGlobals());

const pack = getContentPack("A1")!;
const result = runMockScan(pack, "Constructed practice text only for this offline UI replay.", {}, "en");
const view = buildScanViewModel(pack, getUiCopy("en"), result, "en");
it("the production formatter fills the current-language VM checkpoint name and exposes no token", () => {
  const zh = buildScanViewModel(pack, getUiCopy("zh"), result, "zh");
  const name = zh.rows.find(row => row.pointId === "evidence")!.name;
  const text = fillTemplate(refreshCopy("zh")["tour.pick"], { name });
  expect(text).toBe(`点这里，再选“${name}”。`);
  expect(name).toBe("支持性证据"); expect(text).not.toMatch(/\{|checkpoint/);
});
function state(over: Partial<QuickCheckState> = {}): QuickCheckState {
  return { ...initialState, seq: 4, phase: "reviewing", views: { en: view, zh: { ...view } }, ...over };
}

describe("watching ordinary controls is separate from practice", () => {
  it("legacy active introductions become manual continuation while completion and skip remain intact", () => {
    expect(parseOrientation(JSON.stringify({ version: 2, mode: "active", step: "checklist" }))).toEqual({ mode: "collapsed", step: "checklist" });
    for (const mode of ["completed", "skipped"] as const) expect(parseOrientation(JSON.stringify({ version: 2, mode, step: "home" }))).toEqual({ mode, step: "home" });
    saveOrientation("workspace", "active", "checklist");
    expect(parseOrientation(readOrientation("workspace"))).toEqual({ mode: "active", step: "checklist" });
    expect(JSON.parse(local.getItem(orientationKey("workspace"))!).version).toBe(3);
  });
  it("old practice done does not suppress any new scope, and three scopes do not complete each other", () => {
    local.setItem(TUTORIAL_MARK_KEY, "done");
    expect(parseOrientation(readOrientation("home")).mode).toBe("new");
    expect(parseOrientation(readOrientation("workspace")).mode).toBe("new");
    expect(parseWalkSnapshot(readWalkSnapshot()).mode).toBe("new");
    saveOrientation("home", "completed", "home");
    expect(parseOrientation(readOrientation("workspace")).mode).toBe("new");
    setWalkMode("completed");
    expect(parseOrientation(readOrientation("workspace")).mode).toBe("new");
  });
  it("hide, skip, complete and replay are distinct metadata without changing ordinary data", () => {
    const ordinary = new Map([["edubridge.quickcheck.v4", "Constructed draft and unsent answer"], ["edubridge.selection.v1", "Constructed teacher selection"], ["edubridge.scancache.v1", "Original cache bytes"]]);
    for (const [key, value] of ordinary) session.setItem(key, value);
    for (const mode of ["collapsed", "skipped", "completed", "active"] as const) {
      saveOrientation("workspace", mode, "standards");
      expect(parseOrientation(readOrientation("workspace")).mode).toBe(mode);
      for (const [key, value] of ordinary) expect(session.getItem(key)).toBe(value);
    }
    replayWalkthrough();
    for (const [key, value] of ordinary) expect(session.getItem(key)).toBe(value);
    expect(parseWalkSnapshot(readWalkSnapshot()).progress.step).toBe("draft");
  });
  it("only whitelisted progress is stored; raw answers and insertion keys cannot ride into metadata", () => {
    const unsafe = { ...freshWalkProgress(), pointId: "evidence", draft: "PRIVATE_TEST_WORDS", answer: "PRIVATE_TEST_WORDS", insertedKeys: ["ans:evidence:PRIVATE_TEST_WORDS"] };
    saveWalkProgress(unsafe);
    expect(session.getItem(WALK_PROGRESS_KEY)).not.toContain("PRIVATE_TEST_WORDS");
    expect(Object.keys(JSON.parse(session.getItem(WALK_PROGRESS_KEY)!))).toEqual(Object.keys(freshWalkProgress()));
    expect(safeWalkProgress({ step: "invented", pointId: "raw text not an id" })).toEqual(freshWalkProgress());
  });
  it("practice crash cleanup removes only practice, preserving ordinary sessions and both ordinary introductions", () => {
    session.setItem("edubridge.quickcheck.v4", "protected");
    session.setItem("edubridge.selection.v1", "protected-choice");
    saveOrientation("home", "completed", "home"); saveOrientation("workspace", "collapsed", "draft");
    const home = local.getItem(orientationKey("home")), workspace = local.getItem(orientationKey("workspace"));
    replayWalkthrough(); clearGuidedPractice();
    expect(session.getItem("edubridge.quickcheck.v4")).toBe("protected");
    expect(session.getItem("edubridge.selection.v1")).toBe("protected-choice");
    expect(local.getItem(orientationKey("home"))).toBe(home);
    expect(local.getItem(orientationKey("workspace"))).toBe(workspace);
    expect(local.getItem(WALK_STATUS_KEY)).toBeNull();
    expect(session.getItem(WALK_PROGRESS_KEY)).toBeNull();
  });
});

describe("practice requires real user actions and actual returned state", () => {
  it("Next cannot pass scan, choose-point, submit, Summary or insertion, even with a prior result", () => {
    for (const step of ["scan", "pick", "submit", "summary", "insert"] as const) {
      const progress = { ...freshWalkProgress(), step };
      expect(nextWalkExplanation(progress, true)).toBe(progress);
    }
    const draft = freshWalkProgress();
    expect(nextWalkExplanation(draft, false)).toBe(draft);
    expect(observeWalkthrough({ ...draft, step: "scan" }, state(), "evidence").step).toBe("scan");
  });
  it("a clicked scan plus a new accepted result proceeds, while busy/degraded/error cannot", () => {
    const progress = { ...freshWalkProgress(), step: "scan" as const };
    const before = state(), request = watchWalkRequest("scan", before);
    const current = reducer(reducer(before, { type: "SCAN_START", seq: 5 }), { type: "SCAN_OK", seq: 5, response: { result, views: { en: { ...view }, zh: { ...view } } } });
    expect(observeWalkthrough(progress, current, "evidence", request).step).toBe("checklist");
    for (const changed of [state({ phase: "scanning" }), state({ error: "scan_failed" }), state({ views: { en: { ...view, degraded: true }, zh: view } })]) expect(observeWalkthrough(progress, changed, "evidence", request)).toBe(progress);
    expect(observeWalkthrough(progress, before, "evidence", request)).toBe(progress);
  });
  it("a finished/skipped preferred point falls back only to the real current open point without changing priority", () => {
    const rows = view.rows.map((row, index) => ({ ...row, status: index === 0 ? "satisfied" as const : "missing" as const }));
    const current = state({ activePointId: rows[1].pointId, views: { en: { ...view, rows }, zh: { ...view, rows } } });
    const snapshot = structuredClone(current);
    expect(walkthroughPoint(current, rows[0].pointId, null)).toBe(rows[1].pointId);
    expect(current).toEqual(snapshot);
  });
  it("an accepted answer is observed; a failed transport with no recorded attempt is not a content success", () => {
    const before = state({ activePointId: "evidence" });
    const progress = { ...freshWalkProgress(), step: "submit" as const, pointId: "evidence" };
    const request = watchWalkRequest("answer", before);
    expect(observeWalkthrough(progress, state({ activePointId: "evidence", generationAttempts: [] }), "evidence", request)).toBe(progress);
    const response = AnswerResponseSchema.parse({ pointId: "evidence", status: "missing", confirmation: null, revisePrompt: null, degraded: false, updatedRow: null, carryAnchor: null, next: { en: { priority: null, question: null }, zh: { priority: null, question: null } } });
    const accepted = reducer(reducer(before, { type: "ANSWER_START", seq: 5 }), { type: "ANSWER_OK", seq: 5, response, answerText: "Constructed answer" });
    expect(observeWalkthrough(progress, accepted, "evidence", request)).toMatchObject({ step: "feedback", pointId: "evidence" });
  });
  it("old inserted text cannot finish the new guide; insertion needs its real action, then a shown home tip and explicit Finish", () => {
    setWalkMode("active");
    const words = "Constructed answer kept verbatim.";
    const current = state({ draft: `Constructed draft.\n\n${words}`, insertedAnswers: [`ans:evidence:${words}`], answers: { evidence: [{ text: words, questionId: "q", span: words, at: "" }] } });
    const progress = { ...freshWalkProgress(), step: "insert" as const, pointId: "evidence" };
    expect(observeWalkthrough(progress, current, "evidence")).toBe(progress);
    const next = observeWalkthrough({ ...progress, insertIntent: true }, current, "evidence");
    expect(next.step).toBe("home"); expect(canFinishWalkthrough(next)).toBe(false);
    expect(canFinishWalkthrough({ ...next, homeShown: true })).toBe(true);
    saveWalkProgress({ ...next, homeShown: true });
    expect(parseWalkSnapshot(readWalkSnapshot()).mode).toBe("active");
    expect(observeWalkthrough({ ...progress, insertIntent: true }, { ...current, draft: "No answer here" }, "evidence").step).toBe("insert");
  });
});

it("positions outside the actual control and home bar; impossible geometry uses inline instead of lying about an anchor", () => {
  const rect = { top: 400, bottom: 462, left: 145, right: 215, width: 70, height: 62 };
  const placed = tipPlacement(rect, { width: 360, height: 812, safeTop: 68 }, { width: 320, height: 220 });
  expect(placed.side).toBe("below");
  if (placed.side !== "inline") { expect(placed.top).toBeGreaterThanOrEqual(rect.bottom + 12); expect(placed.left + placed.arrow).toBe(180); }
  expect(tipPlacement({ ...rect, top: 70, bottom: 800, height: 730 }, { width: 360, height: 812, safeTop: 68 }, { width: 320, height: 240 }).side).toBe("inline");
  expect(tipPlacement({ ...rect, top: 900, bottom: 962 }, { width: 360, height: 812, safeTop: 68 }, { width: 320, height: 240 }).side).toBe("inline");
  const home = { top: 4, bottom: 48, left: 16, right: 190, width: 174, height: 44 };
  const homeTip = tipPlacement(home, { width: 360, height: 812, safeTop: 68, headerTarget: true }, { width: 320, height: 220 });
  expect(homeTip.side).toBe("below");
  if (homeTip.side !== "inline") expect(homeTip.top).toBeGreaterThanOrEqual(68);
});
