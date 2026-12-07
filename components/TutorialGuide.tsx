"use client";

import { useEffect } from "react";
import type { QuickCheckState } from "@/hooks/useQuickCheck";
import type { RefreshCopy } from "@/lib/ui-refresh-copy";
import { markTutorial } from "@/lib/tutorial-storage";
import { homeHref } from "@/lib/boards";

export function TutorialGuide({ state, evidencePoint, sample, copy, onReplay }: {
  state: QuickCheckState; evidencePoint: string; sample: string; copy: RefreshCopy; onReplay: () => void;
}) {
  const tried = state.generationAttempts.some(attempt => attempt.checkpointId === evidencePoint);
  const words = state.answers[evidencePoint] ?? [];
  const inserted = tried && state.insertedAnswers.length > 0 && state.draft !== sample && words.some(answer => answer.text.trim() && state.draft.includes(answer.text));
  const current = !state.views || state.views[state.lang].degraded || state.error ? "tutorial.scan" : inserted ? "tutorial.done" : tried ? "tutorial.review" : "tutorial.evidence";
  useEffect(() => { if (inserted) markTutorial("done"); }, [inserted]);
  return <section data-tutorial-guide className="space-y-3 rounded-xl border border-line p-4">
    <p className="font-semibold">{copy["tutorial.label"]}</p>
    <p className="text-sm text-muted">{copy["tutorial.source"]}</p>
    <p aria-live="polite">{copy[current]}</p>
    <div className="flex flex-wrap items-center gap-3">
      <a className="btn btn-secondary" href={current === "tutorial.scan" ? "#workspace-draft" : "#workspace-question"}>{copy["tutorial.start"]}</a>
      <button type="button" className="min-h-11 text-sm text-link" onClick={onReplay}>{copy["tutorial.replay"]}</button>
      <a className="inline-flex min-h-11 items-center text-sm text-link" href={homeHref(state.lang)} onClick={() => markTutorial("skipped")}>{copy["tutorial.skip"]}</a>
      <a className="inline-flex min-h-11 items-center text-sm text-link" href={homeHref(state.lang)}>{copy["tutorial.exit"]}</a>
    </div>
  </section>;
}
