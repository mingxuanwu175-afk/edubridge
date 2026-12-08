"use client";

import { useState, useSyncExternalStore } from "react";
import type { RefreshCopy } from "@/lib/ui-refresh-copy";
import { markTutorial, TUTORIAL_MARK_KEY } from "@/lib/tutorial-storage";
import styles from "./HomeStudio.module.css";

const subscribe = () => () => {};
const read = () => { try { return localStorage.getItem(TUTORIAL_MARK_KEY); } catch { return null; } };
export function TutorialInvitation({ lang, copy, compact = false }: { lang: "en" | "zh"; copy: RefreshCopy; compact?: boolean }) {
  const status = useSyncExternalStore(subscribe, read, () => null);
  const [dismissed, setDismissed] = useState(false);
  return <section className={compact ? "inline-flex text-sm" : styles.practiceInvite}>
    {!compact && <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M5 4h14v16H5zM8 8h8M8 12h5M8 16h6" /></svg>}
    <a data-tour-practice-entry className="inline-flex min-h-11 items-center font-semibold text-link" href={`/tutorial${lang === "zh" ? "?lang=zh" : ""}`}>{copy["tutorial.entry"]}</a>
    {!compact && !status && !dismissed && <>
      <p className="text-muted">{copy["tutorial.invite"]}</p>
      <button className="min-h-11 text-link" type="button" onClick={() => { markTutorial("skipped"); setDismissed(true); }}>{copy["tutorial.skip"]}</button>
    </>}
  </section>;
}
