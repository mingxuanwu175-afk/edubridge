import type { QuickCheckState } from "@/hooks/useQuickCheck";

export const WALK_STEPS = ["draft", "scan", "checklist", "pick", "answer", "submit", "feedback", "summary", "insert", "home"] as const;
export type WalkStep = typeof WALK_STEPS[number];
export type WalkMode = "new" | "offered" | "active" | "collapsed" | "skipped" | "completed";
export interface WalkProgress {
  step: WalkStep;
  pointId: string | null;
  insertIntent: boolean;
  homeShown: boolean;
}
export const freshWalkProgress = (): WalkProgress => ({ step: "draft", pointId: null, insertIntent: false, homeShown: false });

/** A real click's snapshot lives only in this mounted guide, never in storage.
 * seq restarts on mount; accepted reducer outputs, including cache replay, replace
 * these references. Merely starting a request or rendering an old view does not.
 */
export interface WalkRequest {
  kind: "scan" | "answer";
  before: QuickCheckState;
}
export function watchWalkRequest(kind: WalkRequest["kind"], state: QuickCheckState): WalkRequest {
  return { kind, before: state };
}
export function didAcceptWalkRequest(request: WalkRequest | null, state: QuickCheckState): boolean {
  if (!request || state.error || state.views?.[state.lang].degraded || state.phase === "scanning" || state.answerInFlight || !state.views || state.views === request.before.views) return false;
  if (request.kind === "scan") return (state.phase === "reviewing" || state.phase === "submitReport") && state.statuses !== request.before.statuses && state.generationAttempts !== request.before.generationAttempts && state.generationAttempts.length === 0;
  return (state.phase === "confirmed" || state.phase === "revise") && state.generationAttempts !== request.before.generationAttempts && state.generationAttempts.length === request.before.generationAttempts.length + 1;
}

/** Public UI ids only; the server's priority and verdict are never changed here. */
export function walkthroughPoint(state: QuickCheckState, preferred: string, chosen: string | null): string | null {
  const rows = state.views?.[state.lang]?.rows ?? [];
  const available = (id: string | null) => rows.find(row => row.pointId === id && row.status !== "satisfied" && row.status !== "skipped" && row.question && !state.stoppedThisGen.includes(row.pointId));
  return available(chosen)?.pointId ?? available(preferred)?.pointId ?? available(state.activePointId)?.pointId ?? null;
}

/** Next acknowledges explanations only. It cannot complete a scan, answer or insertion. */
export function nextWalkExplanation(progress: WalkProgress, targetVisible: boolean): WalkProgress {
  if (!targetVisible) return progress;
  const next: Partial<Record<WalkStep, WalkStep>> = { draft: "scan", checklist: "pick", answer: "submit", feedback: "summary" };
  return next[progress.step] ? { ...progress, step: next[progress.step]! } : progress;
}

export function observeWalkthrough(progress: WalkProgress, state: QuickCheckState, preferred: string, request: WalkRequest | null = null, actualDraft = state.draft): WalkProgress {
  const view = state.views?.[state.lang];
  if (state.error || view?.degraded || state.phase === "scanning" || state.answerInFlight) return progress;
  if ((progress.step === "draft" || progress.step === "scan") && request?.kind === "scan" && didAcceptWalkRequest(request, state)) {
    return { ...progress, step: "checklist" };
  }
  if (progress.step === "pick") {
    const point = walkthroughPoint(state, preferred, progress.pointId);
    if (point && state.activePointId === point && view?.rows.find(row => row.pointId === point)?.question) return { ...progress, step: "answer", pointId: point };
    if (!point) return { ...progress, step: "summary" };
  }
  if ((progress.step === "answer" || progress.step === "submit") && request?.kind === "answer" && didAcceptWalkRequest(request, state)) {
    return { ...progress, step: "feedback", pointId: state.generationAttempts.at(-1)!.checkpointId };
  }
  if (progress.step === "answer" || progress.step === "submit") {
    const current = walkthroughPoint(state, preferred, state.activePointId);
    if (!current) return { ...progress, step: "summary" };
    if (state.activePointId !== progress.pointId) return { ...progress, pointId: state.activePointId };
  }
  if (progress.step === "feedback" && state.phase === "reviewing" && state.activePointId !== progress.pointId && state.lastAnswerFeedback?.pointId === progress.pointId) {
    return { ...progress, step: "summary" };
  }
  if ((progress.step === "feedback" || progress.step === "summary") && state.phase === "submitReport") return { ...progress, step: Object.values(state.answers).some(entries => entries.length) ? "insert" : "home", homeShown: false };
  if (progress.step === "insert" && progress.insertIntent && state.insertedAnswers.length > 0) {
    const entries = progress.pointId ? state.answers[progress.pointId] ?? [] : Object.values(state.answers).flat();
    if (entries.some(answer => answer.text.trim() && actualDraft.includes(answer.text))) return { ...progress, step: "home", homeShown: false };
  }
  return progress;
}

export function canFinishWalkthrough(progress: WalkProgress): boolean {
  return progress.step === "home" && progress.homeShown;
}

/** Whitelist the watched metadata; never serialize answers or insertion keys (which contain text). */
export function safeWalkProgress(value: unknown): WalkProgress {
  const p = value && typeof value === "object" ? value as Partial<WalkProgress> : {};
  return {
    step: WALK_STEPS.includes(p.step as WalkStep) ? p.step as WalkStep : "draft",
    pointId: typeof p.pointId === "string" && /^[a-zA-Z0-9_.:-]{1,80}$/.test(p.pointId) ? p.pointId : null,
    insertIntent: p.insertIntent === true, homeShown: p.homeShown === true,
  };
}
