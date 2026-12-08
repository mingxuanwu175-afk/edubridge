import { scopedKey, type BrowserScope } from "./tutorial-storage";
import type { QuickCheckState } from "@/hooks/useQuickCheck";

const PREFIX = "edubridge.studioDraft.v1:";
export interface StudioSource { draft: string; scan: QuickCheckState["scanInput"] | null; version: string }
export interface StudioBuffer { v: 1; source: StudioSource; text: string; retry: boolean }

export function studioSource(state: QuickCheckState, version: string): StudioSource {
  return { draft: state.draft, scan: state.scanInput ?? null, version };
}
export function studioSourceMatches(a: StudioSource, b: StudioSource): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}
export function studioBufferKey(board: string, scope?: BrowserScope): string { return scopedKey(PREFIX + board, scope); }
export function readStudioBuffer(raw: string | null, source: StudioSource): StudioBuffer {
  try {
    const parsed = JSON.parse(raw ?? "null");
    if (parsed?.v === 1 && typeof parsed.text === "string" && parsed.source && studioSourceMatches(parsed.source, source)) return { v: 1, source, text: parsed.text, retry: parsed.retry === true };
  } catch { /* Unrelated or stale UI records cannot replace the business source. */ }
  return { v: 1, source, text: source.draft, retry: false };
}
export function studioResultsStale(buffer: StudioBuffer, hasResults: boolean): boolean {
  return hasResults && (buffer.retry || buffer.text !== (buffer.source.scan?.text ?? buffer.source.draft));
}
export function reconcileStudioBuffer(buffer: StudioBuffer, source: StudioSource): StudioBuffer {
  if (studioSourceMatches(buffer.source, source)) return buffer;
  // LOW_INFO_SEND and accepted source changes follow through only while the editor was clean.
  const text = buffer.text === buffer.source.draft ? source.draft : buffer.text;
  return { ...buffer, source, text };
}
export function clearStudioDraftBuffers(scope?: BrowserScope, board?: string): void {
  try {
    if (board) { sessionStorage.removeItem(studioBufferKey(board, scope)); return; }
    const prefix = scopedKey(PREFIX, scope);
    const keys = Array.from({ length: sessionStorage.length }, (_, i) => sessionStorage.key(i));
    for (const key of keys) if (key?.startsWith(prefix)) sessionStorage.removeItem(key);
  } catch { /* Storage is optional; no global clear fallback. */ }
}
