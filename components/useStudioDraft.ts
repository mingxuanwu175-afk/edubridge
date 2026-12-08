"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { QuickCheckState } from "@/hooks/useQuickCheck";
import type { AnalyzeImage } from "@/lib/types";
import type { BrowserScope } from "@/lib/tutorial-storage";
import { planInsert } from "@/lib/insert";
import { clearStudioDraftBuffers, readStudioBuffer, reconcileStudioBuffer, studioBufferKey, studioResultsStale, studioSource, studioSourceMatches, type StudioBuffer } from "@/lib/studio-draft";

interface Options {
  state: QuickCheckState; ready: boolean; board: string; version: string; scope?: BrowserScope;
  commit: (text: string) => void; scan: (images?: readonly AnalyzeImage[]) => Promise<void>;
  markInserted: (key: string) => void; revealDraft: () => void;
}
interface PendingScan { text: string; images?: readonly AnalyzeImage[]; before: QuickCheckState; launched: boolean; finished: boolean }

/** UI-only editing and caret ownership. The business hook remains the request source. */
export function useStudioDraft({ state, ready, board, version, scope, commit, scan, markInserted, revealDraft }: Options) {
  const [buffer, setBuffer] = useState<StudioBuffer | null>(null);
  const [scanPending, setScanPending] = useState(false);
  const [toolsEpoch, setToolsEpoch] = useState(0);
  const [scanTick, setScanTick] = useState(0), [selectionTick, setSelectionTick] = useState(0);
  const draftRef = useRef<HTMLTextAreaElement>(null), scanRowRef = useRef<HTMLDivElement>(null);
  const placedByStudent = useRef(false), pendingSelection = useRef<{ start: number; end: number } | null>(null);
  const pending = useRef<PendingScan | null>(null), resetText = useRef<string | null>(null);
  const live = useRef({ state, buffer, scan, commit, markInserted, revealDraft });
  useLayoutEffect(() => { live.current = { state, buffer, scan, commit, markInserted, revealDraft }; }, [state, buffer, scan, commit, markInserted, revealDraft]);
  const source = useMemo(() => studioSource(state, version), [state, version]);
  const key = studioBufferKey(board, scope);
  useLayoutEffect(() => {
    if (!ready) return;
    const resetting = resetText.current;
    resetText.current = null;
    setBuffer(previous => {
      if (resetting !== null) return { v: 1, source, text: resetting, retry: false };
      if (previous) return reconcileStudioBuffer(previous, source);
      let raw: string | null = null;
      try { raw = sessionStorage.getItem(key); } catch { /* memory-only editing */ }
      return readStudioBuffer(raw, source);
    });
  }, [ready, key, source]);
  useEffect(() => {
    if (!ready || !buffer || !studioSourceMatches(buffer.source, source)) return;
    try { sessionStorage.setItem(key, JSON.stringify(buffer)); } catch { /* memory-only editing */ }
  }, [ready, buffer, key, source]);

  // A click commits first. This effect can only run on the subsequent state object.
  useEffect(() => {
    const request = pending.current;
    if (!request || request.launched || state === request.before || state.draft !== request.text) return;
    request.launched = true;
    void scan(request.images).catch(() => {}).finally(() => {
      if (pending.current !== request) return;
      request.finished = true; setScanTick(tick => tick + 1);
    });
  }, [state, scan, scanTick]);
  useEffect(() => () => { pending.current = null; }, []);
  useLayoutEffect(() => {
    const request = pending.current;
    if (!request?.launched || !request.finished || state.phase === "scanning" || state.answerInFlight) return;
    const accepted = state.views !== request.before.views && state.views !== null && state.generationAttempts.length === 0;
    const successful = accepted && !state.error && !state.views?.[state.lang].degraded;
    setBuffer(previous => previous ? { ...previous, source, retry: !successful } : previous);
    pending.current = null; setScanPending(false);
  }, [state, source, scanTick]);

  const workingDraft = buffer?.text ?? state.draft;
  useLayoutEffect(() => {
    const selection = pendingSelection.current, el = draftRef.current;
    if (!selection || !el) return;
    pendingSelection.current = null;
    el.setSelectionRange(selection.start, selection.end); el.focus({ preventScroll: true });
    el.scrollIntoView({ block: "nearest" }); scanRowRef.current?.scrollIntoView({ block: "nearest" });
    if (el.scrollHeight > el.clientHeight) {
      const share = el.value.length ? selection.end / el.value.length : 1;
      el.scrollTop = Math.max(0, Math.min(share * el.scrollHeight - el.clientHeight / 2, el.scrollHeight - el.clientHeight));
    }
  }, [workingDraft, selectionTick]);

  const update = (text: string) => setBuffer(previous => previous ? { ...previous, text } : { v: 1, source, text, retry: false });
  const requestScan = (images?: readonly AnalyzeImage[]) => {
    const current = live.current;
    if (pending.current || current.state.phase === "scanning" || current.state.answerInFlight) return;
    const text = current.buffer?.text ?? current.state.draft;
    if (!text.trim() && !images?.length) return;
    pending.current = { text, images, before: current.state, launched: false, finished: false };
    setScanPending(true);
    setBuffer(previous => previous ? { ...previous, retry: !!current.state.views } : previous);
    current.commit(text); setScanTick(tick => tick + 1);
  };
  const insert = (text: string, insertedKey: string) => {
    const current = live.current;
    if (scanPending || current.state.phase === "scanning" || current.state.answerInFlight) return;
    const draft = current.buffer?.text ?? current.state.draft;
    const caret = placedByStudent.current && draftRef.current ? draftRef.current.selectionEnd : null;
    const plan = planInsert(draft, text, caret);
    pendingSelection.current = { start: plan.start, end: plan.end };
    current.revealDraft();
    if (plan.kind === "insert") update(plan.next);
    setSelectionTick(tick => tick + 1); current.markInserted(insertedKey);
  };
  const reset = (text: string) => {
    clearStudioDraftBuffers(scope, board); pending.current = null; setScanPending(false);
    setToolsEpoch(epoch => epoch + 1);
    placedByStudent.current = false; pendingSelection.current = null; resetText.current = text;
    setBuffer({ v: 1, source, text, retry: false });
  };
  return { ready: ready && buffer !== null, workingDraft, resultsStale: !!buffer && studioResultsStale(buffer, state.views !== null), scanPending, toolsEpoch, update, requestScan, insert, reset, draftRef, scanRowRef, markPlaced: () => { placedByStudent.current = true; } };
}
