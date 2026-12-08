"use client";

import { useCallback, useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { parseOrientation, readOrientation, saveOrientation, subscribeOrientation, type OrientationScope } from "@/lib/walkthrough-store";
import type { RefreshCopy } from "@/lib/ui-refresh-copy";
import { GuidedTip, TourResume, type TipTarget } from "./GuidedTip";
import styles from "./GuidedTip.module.css";
import { TourLaunch, TourEntryIcon } from "./TourLaunch";

export interface OrientationStep { id: string; title: string; body: string; target: TipTarget }
const serverSnapshot = () => "";
export function OrientationTour({ scope, copy, steps, refreshKey = "" }: { scope: OrientationScope; copy: RefreshCopy; steps: OrientationStep[]; refreshKey?: string }) {
  const read = useCallback(() => readOrientation(scope), [scope]);
  const raw = useSyncExternalStore(subscribeOrientation, read, serverSnapshot);
  const ready = useSyncExternalStore(subscribeOrientation, () => true, () => false);
  const meta = useMemo(() => parseOrientation(raw), [raw]);
  const entry = useRef<HTMLButtonElement>(null);
  const index = Math.max(0, steps.findIndex(step => step.id === meta.step));
  const step = steps[index];
  useEffect(() => {
    if (!ready || meta.mode !== "new" || !steps.length) return;
    const frame = requestAnimationFrame(() => saveOrientation(scope, "active", steps[0].id));
    return () => cancelAnimationFrame(frame);
  }, [ready, meta.mode, scope, steps]);
  const close = (mode: "collapsed" | "skipped" | "completed") => {
    const focusInTip = !!document.activeElement?.closest("[data-walkthrough-tip]");
    saveOrientation(scope, mode, step?.id ?? "");
    if (focusInTip) entry.current?.focus({ preventScroll: true });
  };
  const hide = () => close("collapsed");
  const show = () => saveOrientation(scope, "active", step?.id ?? steps[0]?.id ?? "");
  return <div className="contents">
    <TourLaunch><button type="button" ref={entry} data-tour-entry={scope} aria-label={copy["tour.entry"]} title={copy["tour.invite"]} className={styles.entry} onClick={() => saveOrientation(scope, "active", steps[0]?.id ?? "")}><TourEntryIcon /><span data-tour-label>{copy["tour.entry"]}</span></button></TourLaunch>
    <TourResume visible={meta.mode === "collapsed"} label={copy["tour.show"]} onShow={show} />
    {step && <GuidedTip active={ready && meta.mode === "active"} target={step.target} stepId={`${scope}:${step.id}:${refreshKey}`}
      title={step.title} body={step.body} waiting={copy["tour.missing"]} onHide={hide}>
      {located => <>
        <p className="w-full text-sm text-muted">{copy["tour.step"].replace("{current}", String(index + 1))}</p>
        <button type="button" data-primary="true" disabled={!located} onClick={() => index === steps.length - 1 ? close("completed") : saveOrientation(scope, "active", steps[index + 1].id)}>{copy[index === steps.length - 1 ? "tour.finish" : "tour.next"]}</button>
        <button type="button" onClick={hide}>{copy["tour.hide"]}</button>
        <button type="button" onClick={() => close("skipped")}>{copy["tour.skip"]}</button>
      </>}
    </GuidedTip>}
    {meta.mode === "completed" && <span className="sr-only" role="status">{copy["tour.orientationComplete"]}</span>}
  </div>;
}
