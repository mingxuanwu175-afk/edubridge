"use client";

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { QuickCheckState } from "@/hooks/useQuickCheck";
import type { RefreshCopy } from "@/lib/ui-refresh-copy";
import { markTutorial } from "@/lib/tutorial-storage";
import { homeHref } from "@/lib/boards";
import { fillTemplate } from "@/lib/viewmodel";
import { canFinishWalkthrough, didAcceptWalkRequest, freshWalkProgress, nextWalkExplanation, observeWalkthrough, WALK_STEPS, walkthroughPoint, watchWalkRequest, type WalkRequest } from "@/lib/walkthrough";
import { parseWalkSnapshot, readWalkSnapshot, replayWalkthrough, saveWalkProgress, setWalkMode, subscribeWalk } from "@/lib/walkthrough-store";
import { GuidedTip, TourResume, type TipTarget } from "./GuidedTip";
import styles from "./GuidedTip.module.css";
import { TourLaunch, TourEntryIcon, focusTourLauncher, closeTourHelp } from "./TourLaunch";
import workspaceStyles from "./Workspace.module.css";

const server = () => "";
export function TutorialGuide({ state, evidencePoint, sample, copy, onReplay, pickerOpen, labels, actualDraft = state.draft }: {
  state: QuickCheckState; evidencePoint: string; sample: string; copy: RefreshCopy; onReplay: () => void; pickerOpen: boolean;
  labels: { draft: string; scan: string; checklist: string; question: string; feedback: string; summary: string; insert: string; home: string; pick: string };
  actualDraft?: string;
}) {
  const raw = useSyncExternalStore(subscribeWalk, readWalkSnapshot, server);
  const ready = useSyncExternalStore(subscribeWalk, () => true, () => false);
  const meta = useMemo(() => parseWalkSnapshot(raw), [raw]);
  const stateRef = useRef(state), progressRef = useRef(meta.progress);
  const requestRef = useRef<WalkRequest | null>(null);
  useLayoutEffect(() => { stateRef.current = state; progressRef.current = meta.progress; }, [state, meta.progress]);
  const entry = useRef<HTMLButtonElement>(null);
  const notesId = useId();
  const [notesOpen, setNotesOpen] = useState(false);
  useEffect(() => {
    if (meta.mode !== "active") return;
    const request = requestRef.current;
    const next = observeWalkthrough(meta.progress, state, evidencePoint, request, actualDraft);
    const failedReply = request && state.phase !== "scanning" && !state.answerInFlight && (
      (state !== request.before && state.error) || (state.views !== request.before.views && state.views?.[state.lang].degraded)
    );
    if (failedReply || didAcceptWalkRequest(request, state)) requestRef.current = null;
    if (next !== meta.progress) saveWalkProgress(next);
  }, [meta.mode, meta.progress, state, evidencePoint, actualDraft]);
  useEffect(() => {
    if (meta.mode !== "active") return;
    const action = (event: MouseEvent) => {
      const button = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-tour-action]") : null;
      if (!button || button.matches(":disabled") || !button.closest("[data-check-workspace]")) return;
      const current = stateRef.current, progress = progressRef.current;
      if (button.dataset.tourAction === "scan") {
        requestRef.current = watchWalkRequest("scan", current);
        saveWalkProgress({ ...freshWalkProgress(), step: "scan" });
      }
      if (button.dataset.tourAction === "answer") {
        requestRef.current = progress.step === "answer" || progress.step === "submit" ? watchWalkRequest("answer", current) : null;
      }
      if (button.dataset.tourAction === "insert" && progress.step === "insert") saveWalkProgress({ ...progress, insertIntent: true });
    };
    document.addEventListener("click", action, true);
    return () => document.removeEventListener("click", action, true);
  }, [meta.mode]);
  const view = state.views?.[state.lang];
  const point = meta.progress.pointId ?? walkthroughPoint(state, evidencePoint, null);
  const preferredPoint = walkthroughPoint(state, evidencePoint, meta.progress.pointId);
  const checkpointName = view?.rows.find(row => row.pointId === preferredPoint)?.name ?? labels.question;
  const pointSelector = point ? `[data-tour-point=${JSON.stringify(point)}]` : "";
  const step = meta.progress.step;
  const targets: Record<typeof step, TipTarget> = {
    draft: { pane: "draft", selector: '#draft, #workbench-draft', slot: '[data-tour-slot="draft"]' },
    scan: { pane: "draft", selector: '[data-tour="scan"], [data-tour="draft-toggle"]', slot: '[data-tour-slot="scan"]' },
    checklist: { pane: "checklist", selector: '[data-progress-line]', slot: '[data-tour-slot="checklist"]' },
    pick: pickerOpen && preferredPoint ? { pane: "coach", selector: `[data-tour="point"][data-tour-point=${JSON.stringify(preferredPoint)}]`, slot: '[data-tour-slot="pick"]' } : { pane: "coach", selector: '[data-tour="pick"]', slot: '[data-tour-slot="pick"]' },
    answer: { pane: "coach", selector: '#workspace-question [data-tour="answer"]', slot: '[data-tour-slot="answer"]' },
    submit: { pane: "coach", selector: '#workspace-question [data-tour="submit"]', slot: '[data-tour-slot="submit"]' },
    feedback: { pane: "coach", selector: `[data-tour="feedback"], [data-tour="checkpoint"]${pointSelector}`, slot: '[data-tour-slot="feedback"]' },
    summary: { pane: "coach", selector: '[data-tour="summary"]', slot: '[data-tour-slot="summary"]' },
    insert: { pane: "coach", selector: `[data-tour="insert"]${pointSelector}`, slot: `[data-tour-slot="insert"]${pointSelector}`, last: true },
    home: { selector: '[data-home-navigation] a' },
  };
  const busy = state.phase === "scanning" || !!state.answerInFlight;
  const failed = !!state.error || !!view?.degraded;
  const bodyKey = busy ? "tour.wait" : failed ? "tour.error" : `tour.${step}` as keyof RefreshCopy;
  const target: TipTarget = busy ? { pane: state.phase === "scanning" ? "draft" : "coach", selector: state.phase === "scanning" ? '[data-tour="scan"], [data-tour="draft-toggle"]' : '[data-tour="submit"]', slot: '[data-tour-slot="scan"]' } : failed ? { pane: state.error === "scan_failed" ? "draft" : "coach", selector: '[data-tour="service-error"], [data-tour="scan"], [data-tour="draft-toggle"]', slot: '[data-tour-slot="scan"]' } : targets[step];
  const title = step === "pick" ? labels.pick : labels[step === "answer" || step === "submit" ? "question" : step as keyof typeof labels] ?? labels.question;
  const close = (mode: "collapsed" | "skipped" | "completed") => {
    const focusInTip = !!document.activeElement?.closest("[data-walkthrough-tip]");
    setWalkMode(mode); if (focusInTip) focusTourLauncher(entry.current);
  };
  const hide = () => close("collapsed");
  // This legacy mark describes the practice only, never completion of the new guide.
  useEffect(() => {
    const words = point ? state.answers[point] ?? [] : [];
    if (state.insertedAnswers.length && actualDraft !== sample && words.some(answer => answer.text.trim() && actualDraft.includes(answer.text))) markTutorial("done");
  }, [state.insertedAnswers.length, actualDraft, sample, state.answers, point]);
  const show = () => { closeTourHelp(); if (meta.mode === "completed") replayWalkthrough(); else setWalkMode("active"); };
  const showLabel = meta.mode === "completed" ? copy["tour.replay"] : copy["tour.show"];
  return <section data-tutorial-guide className={workspaceStyles.practiceStrip}>
    <div className={workspaceStyles.practiceBar}>
      <button type="button" className={workspaceStyles.practiceDisclosure} aria-expanded={notesOpen} aria-controls={notesId}
        aria-label={copy[notesOpen ? "polish.hidePracticeNotes" : "polish.practiceNotes"]} title={copy["tutorial.label"]} onClick={() => setNotesOpen(open => !open)}>
        <span>{copy["tutorial.label"]}</span>
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="m5 8 5 5 5-5" /></svg>
      </button>
      <div className={workspaceStyles.practiceActions}>
        <button type="button" className={workspaceStyles.practiceAction} aria-label={showLabel} title={showLabel} onClick={show}><TourEntryIcon /><span>{showLabel}</span></button>
        <button type="button" className={workspaceStyles.practiceAction} aria-label={copy["tutorial.replay"]} title={copy["tutorial.replay"]} onClick={() => { onReplay(); replayWalkthrough(); }}>
          <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7a6 6 0 1 1-.2 6M4 3v4h4" /></svg><span>{copy["tutorial.replay"]}</span>
        </button>
        <a className={workspaceStyles.practiceAction} href={homeHref(state.lang)} aria-label={copy["tutorial.exit"]} title={copy["tutorial.exit"]}>
          <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M8 4H4v12h4M9 10h8m-3-3 3 3-3 3" /></svg><span>{copy["tutorial.exit"]}</span>
        </a>
      </div>
    </div>
    <div id={notesId} hidden={!notesOpen} className={workspaceStyles.practiceMaterial}>
      <h2>{copy["polish.practiceNotes"]}</h2>
      <p>{copy["tutorial.label"]}</p><p>{copy["tutorial.source"]}</p>
    </div>
    <TourLaunch><button ref={entry} type="button" aria-label={showLabel} className={styles.entry} onClick={show}><TourEntryIcon /><span data-tour-label>{showLabel}</span></button></TourLaunch>
    {meta.mode === "completed" && <p role="status" className={workspaceStyles.practiceComplete}>{copy["tour.complete"]}</p>}
    <TourResume visible={meta.mode === "collapsed"} label={copy["tour.show"]} onShow={() => setWalkMode("active")} />
    <GuidedTip active={ready && meta.mode === "active"} target={target} stepId={`practice:${step}:${state.phase}:${state.seq}:${pickerOpen}`}
      title={title} body={fillTemplate(copy[bodyKey], { name: checkpointName })} waiting={copy["tour.missing"]} onHide={hide}
      onShown={() => {
        if (step !== "home") return;
        const latest = parseWalkSnapshot(readWalkSnapshot());
        if (latest.mode === "active" && latest.progress.step === "home" && !latest.progress.homeShown) saveWalkProgress({ ...latest.progress, homeShown: true });
      }}>
      {located => <>
        <p className="w-full text-muted">{copy["tour.step"].replace("{current}", String(WALK_STEPS.indexOf(step) + 1))}</p>
        {!busy && !failed && ["draft", "checklist", "answer", "feedback"].includes(step) && <button type="button" disabled={!located} data-primary="true" onClick={() => saveWalkProgress(nextWalkExplanation(meta.progress, located))}>{copy["tour.next"]}</button>}
        {step === "home" && !failed && !busy && <button type="button" disabled={!located || !canFinishWalkthrough(meta.progress)} data-primary="true" onClick={() => close("completed")}>{copy["tour.finish"]}</button>}
        <button type="button" onClick={hide}>{copy["tour.hide"]}</button>
        <button type="button" onClick={() => close("skipped")}>{copy["tour.skip"]}</button>
      </>}
    </GuidedTip>
  </section>;
}
