import { clearTutorial, scopedKey } from "./tutorial-storage";
import { freshWalkProgress, safeWalkProgress, type WalkMode, type WalkProgress } from "./walkthrough";

export const WALK_STATUS_KEY = "edubridge.walkthrough.v2.practice";
export const WALK_PROGRESS_KEY = scopedKey("walkthrough.v2", "tutorial");
const modes: WalkMode[] = ["new", "offered", "active", "collapsed", "skipped", "completed"];
const listeners = new Set<() => void>();
let fallbackStatus = "", fallbackProgress = "";

export function readWalkSnapshot(): string {
  let status = fallbackStatus, progress = fallbackProgress;
  try { status = localStorage.getItem(WALK_STATUS_KEY) ?? ""; } catch { /* page memory */ }
  try { progress = sessionStorage.getItem(WALK_PROGRESS_KEY) ?? ""; } catch { /* page memory */ }
  return `${status}\n${progress}`;
}
export function parseWalkSnapshot(raw: string): { offered: boolean; mode: WalkMode; progress: WalkProgress } {
  const [a, b] = raw.split("\n");
  let status: { offered?: boolean; mode?: WalkMode } = {}, progress: unknown;
  try { status = JSON.parse(a); } catch { /* first use */ }
  try { progress = JSON.parse(b); } catch { /* practice reset or first use */ }
  return { offered: status?.offered === true, mode: modes.includes(status?.mode as WalkMode) ? status.mode! : "new", progress: safeWalkProgress(progress) };
}
export function subscribeWalk(listener: () => void): () => void {
  listeners.add(listener);
  const changed = (event: StorageEvent) => { if (event.key === WALK_STATUS_KEY || event.key === WALK_PROGRESS_KEY) listener(); };
  if (typeof window !== "undefined") window.addEventListener("storage", changed);
  return () => { listeners.delete(listener); if (typeof window !== "undefined") window.removeEventListener("storage", changed); };
}
function emit() { for (const listener of listeners) listener(); }
export function setWalkMode(mode: WalkMode): void {
  fallbackStatus = JSON.stringify({ version: 2, offered: true, mode });
  try { localStorage.setItem(WALK_STATUS_KEY, fallbackStatus); } catch { /* page memory fallback */ }
  emit();
}
export function saveWalkProgress(progress: WalkProgress): void {
  fallbackProgress = JSON.stringify(safeWalkProgress(progress));
  try { sessionStorage.setItem(WALK_PROGRESS_KEY, fallbackProgress); } catch { /* page memory fallback */ }
  emit();
}
export function replayWalkthrough(): void {
  saveWalkProgress(freshWalkProgress());
  setWalkMode("active");
}
/** Explicit practice crash cleanup; ordinary orientation and board keys are untouched. */
export function clearGuidedPractice(): void {
  clearTutorial();
  fallbackStatus = ""; fallbackProgress = "";
  try { localStorage.removeItem(WALK_STATUS_KEY); sessionStorage.removeItem(WALK_PROGRESS_KEY); } catch { /* no global fallback */ }
  emit();
}

export type OrientationScope = "home" | "workspace";
export function orientationKey(scope: OrientationScope): string { return `edubridge.walkthrough.v2.${scope}`; }
const orientationMemory: Record<OrientationScope, string> = { home: "", workspace: "" };
export function readOrientation(scope: OrientationScope): string {
  try { return localStorage.getItem(orientationKey(scope)) ?? ""; } catch { return orientationMemory[scope]; }
}
export function parseOrientation(raw: string): { mode: WalkMode; step: string } {
  try {
    const p = JSON.parse(raw);
    const mode = modes.includes(p?.mode) ? p.mode : "new";
    return { mode: mode === "active" && p.version !== 3 ? "collapsed" : mode, step: typeof p?.step === "string" && /^[a-z-]{1,40}$/.test(p.step) ? p.step : "" };
  } catch { return { mode: "new", step: "" }; }
}
export function saveOrientation(scope: OrientationScope, mode: WalkMode, step: string): void {
  const value = JSON.stringify({ version: 3, mode, step: /^[a-z-]{1,40}$/.test(step) ? step : "" });
  orientationMemory[scope] = value;
  try { localStorage.setItem(orientationKey(scope), value); } catch { /* page memory */ }
  emit();
}
export function subscribeOrientation(listener: () => void): () => void {
  listeners.add(listener);
  const changed = (event: StorageEvent) => { if (event.key === orientationKey("home") || event.key === orientationKey("workspace")) listener(); };
  if (typeof window !== "undefined") window.addEventListener("storage", changed);
  return () => { listeners.delete(listener); if (typeof window !== "undefined") window.removeEventListener("storage", changed); };
}
