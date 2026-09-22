"use client";

import { useState } from "react";
import type { UiCopy } from "@/lib/types";
import { useQuickCheck } from "@/hooks/useQuickCheck";
import { fillTemplate } from "@/lib/viewmodel";
import { INPUT_CHAR_LIMIT } from "@/lib/limits";
import { buildSubmitReport } from "@/lib/submit";
import { IntegrityNotice } from "./IntegrityNotice";
import { DraftInput } from "./DraftInput";
import { ScanningStages } from "./ScanningStages";
import { ProgressChecklist } from "./ProgressChecklist";
import { FixNextCard } from "./FixNextCard";
import { GapPicker } from "./GapPicker";
import { ConfirmationPanel } from "./ConfirmationPanel";
import { DegradedBanner } from "./DegradedBanner";
import { SubmitReadiness } from "./SubmitReadiness";
import { SkipDialog } from "./SkipDialog";
import { ErrorBoundary } from "./ErrorBoundary";

export interface ChromeCopy {
  title: string;
  subtitle: string;
  provenance: string;
  /** the footer's "based on" line — the board's (round 4) */
  basedOn: string;
  /** the Summary's all-clear line in parts — the board's (round 4) */
  allClear: { lead: string; sep: string; close: string } | null;
  inputPlaceholder: string;
  ui: UiCopy;
}

interface Props {
  criterionId: string;
  /** initial language; after mount the reducer owns it (W1) */
  lang: "en" | "zh";
  /** every server-rendered chrome string, in BOTH languages, so the toggle
   *  is a local re-render and never a request */
  chrome: Record<"en" | "zh", ChromeCopy>;
}

export function QuickCheckScreen({ criterionId, lang, chrome }: Props) {
  const { state, view, active, confirmation, revisePrompt, dispatch, scan, submitAnswer, reset } = useQuickCheck(criterionId, {
    scanFailed: chrome[lang].ui.errors.scan_failed,
    answerFailed: chrome[lang].ui.errors.answer_failed,
    lang,
  });
  const { title, subtitle, provenance, basedOn, allClear, inputPlaceholder, ui } = chrome[state.lang];
  const [gapPickerOpen, setGapPickerOpen] = useState(false);
  const [skipTarget, setSkipTarget] = useState<{
    pointId: string;
    name: string;
    why: string;
  } | null>(null);

  // S2-P2: a scan fired from the Summary keeps the workbench on screen — the
  // student is editing in it, so swapping it for the paste screen mid-scan
  // would throw away the thing they are working in.
  const inSummary =
    state.phase === "submitReport" ||
    (state.phase === "scanning" && state.scanOrigin === "summary");
  const inScan =
    (state.phase === "input" || state.phase === "scanning") && !inSummary;

  // P5: three failed attempts on a point in this generation parks it — a
  // DERIVED state, never a PointStatus. A fresh scan opens a new generation.
  const parkedIds = new Set(
    Object.entries(state.attemptsThisGen)
      .filter(([id, n]) => n >= 3 && state.statuses[id] !== "satisfied")
      .map(([id]) => id)
  );
  const activeParked =
    active.priority !== null && parkedIds.has(active.priority.pointId);
  // P5: five session-wide attempts float the Summary entry up to a primary action.
  const totalAttempts = Object.values(state.answers).reduce((s, a) => s + a.length, 0);

  return (
    <ErrorBoundary
      title={ui.errors.title}
      body={ui.errors.body}
      restartLabel={ui.errors.restart_button}
    >
    <div className="mx-auto w-full max-w-2xl px-6 py-10">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50">
            {title}
          </h1>
          <p className="mt-1 text-sm leading-relaxed text-neutral-500">{subtitle}</p>
        </div>
        {/* W1: a pure client re-render — both languages are already in state,
            so the toggle cannot reach the server and therefore cannot move a
            verdict. The URL is kept in step for reload/share, without a
            navigation that would discard the session. */}
        <button
          type="button"
          onClick={() => {
            const next = state.lang === "zh" ? "en" : "zh";
            dispatch({ type: "SET_LANG", lang: next });
            const url = next === "zh" ? "/?lang=zh" : "/";
            window.history.replaceState(null, "", url);
          }}
          className="shrink-0 text-sm text-neutral-500 underline-offset-2 hover:underline"
        >
          {state.lang === "zh" ? "English" : "中文"}
        </button>
      </header>

      <div className="mt-5">
        <IntegrityNotice
          title={ui.integrity.title}
          body={ui.integrity.body}
          positioning={ui.integrity.positioning}
        />
      </div>

      <main className="mt-8 space-y-6">
        {inScan && (
          <>
            <DraftInput
              label={ui.input.label}
              placeholder={inputPlaceholder}
              charLimitNote={ui.input.char_limit_note}
              truncationNotice={ui.input.truncation_notice}
              genreNote={ui.input.genre_note}
              noUploadNote={ui.input.no_upload_note}
              scanLabel={ui.input.scan_button}
              value={state.draft}
              truncated={state.truncated}
              busy={state.phase === "scanning"}
              error={state.error}
              onChange={(text) =>
                dispatch({
                  type: "SET_DRAFT",
                  draft: text,
                  truncated: text.length > INPUT_CHAR_LIMIT,
                })
              }
              onScan={scan}
            />
            {state.phase === "scanning" && (
              <ScanningStages
                stages={[
                  ui.scanning.stage_reading,
                  ui.scanning.stage_checking,
                  ui.scanning.stage_preparing,
                ]}
              />
            )}
          </>
        )}

        {!inScan && view && (
          <>
            {/* Batch 0 item 1: an answer that failed to send must be visible
                here — before this, ANSWER_FAIL set an error nothing rendered. */}
            {state.error && state.phase === "reviewing" && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50/70 px-4 py-3 text-sm leading-relaxed text-red-900 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
              >
                {state.error}
              </div>
            )}
            {view.degraded && (
              <DegradedBanner
                title={ui.degraded.banner_title}
                body={ui.degraded.banner_body}
              />
            )}
            {view.mode === "low_information" && (
              <div className="rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm dark:border-neutral-800 dark:bg-neutral-900">
                <p className="font-medium text-neutral-900 dark:text-neutral-100">
                  {ui.low_information.title}
                </p>
                <p className="mt-0.5 leading-relaxed text-neutral-600 dark:text-neutral-400">
                  {ui.low_information.body}
                </p>
              </div>
            )}

            {inSummary ? (
              <SubmitReadiness
                report={buildSubmitReport(
                  view,
                  ui,
                  state.statuses,
                  active.priority?.pointId ?? null,
                  state.answers,
                  { allClear }
                )}
                mapHeading={ui.submit.map_heading}
                mapLegend={ui.checklist.sub_element_legend}
                openHeading={ui.submit.open_heading}
                copiedNote={ui.submit.copied_note}
                backLabel={ui.submit.back_button}
                onPickGap={(pointId) => {
                  dispatch({ type: "CLOSE_SUBMIT" });
                  dispatch({ type: "CHOOSE_GAP", pointId });
                }}
                onBack={() => dispatch({ type: "CLOSE_SUBMIT" })}
                draftLabel={ui.input.label}
                draftHint={ui.submit.draft_hint}
                draftValue={state.draft}
                onDraftChange={(text) =>
                  dispatch({
                    type: "SET_DRAFT",
                    draft: text,
                    truncated: text.length > INPUT_CHAR_LIMIT,
                  })
                }
                insertLabel={ui.submit.insert_button}
                insertedNote={ui.submit.inserted_note}
                copyEntryLabel={ui.submit.copy_entry_button}
                insertedKeys={state.insertedAnswers}
                onInserted={(key) => dispatch({ type: "MARK_INSERTED", key })}
                finalScanLabel={ui.submit.final_scan_button}
                onFinalScan={scan}
                scanning={state.phase === "scanning"}
                scanningStages={[
                  ui.scanning.stage_reading,
                  ui.scanning.stage_checking,
                  ui.scanning.stage_preparing,
                ]}
                error={state.phase === "submitReport" ? state.error : null}
              />
            ) : state.phase === "confirmed" && confirmation ? (
              <ConfirmationPanel
                text={confirmation}
                continueLabel={ui.confirmation.continue_button}
                onContinue={() => dispatch({ type: "ACK_CONFIRM" })}
              />
            ) : activeParked && active.priority ? (
              <section className="rounded-xl border-2 border-neutral-300 bg-white p-5 dark:border-neutral-700 dark:bg-neutral-900">
                <p className="font-semibold text-neutral-900 dark:text-neutral-100">
                  {active.priority.name}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                  {ui.parked.body}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() =>
                      active.priority &&
                      setSkipTarget({
                        pointId: active.priority.pointId,
                        name: active.priority.name,
                        why: active.priority.why,
                      })
                    }
                    className="inline-flex items-center rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-800 transition hover:bg-neutral-50 dark:border-neutral-600 dark:text-neutral-200 dark:hover:bg-neutral-800"
                  >
                    {ui.parked.skip_button}
                  </button>
                  <button
                    type="button"
                    onClick={() => dispatch({ type: "OPEN_SUBMIT" })}
                    className="inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
                  >
                    {ui.parked.summary_button}
                  </button>
                </div>
              </section>
            ) : state.phase === "revise" ? (
              <section className="rounded-xl border-2 border-neutral-300 bg-white p-5 dark:border-neutral-700 dark:bg-neutral-900">
                <p className="font-semibold text-neutral-900 dark:text-neutral-100">
                  {ui.revise.heading}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                  {revisePrompt ?? ui.revise.generic_body}
                </p>
                {/* Batch 0 item 2: the question ladder is real (a miss queues a
                    sharper question) but was invisible — say so, and lead with
                    answering again rather than leaving the loop. */}
                <p className="mt-2 text-xs leading-relaxed text-neutral-400">
                  {ui.revise.ladder_note}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => dispatch({ type: "ACK_REVISE" })}
                    className="inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
                  >
                    {ui.revise.try_next}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      dispatch({ type: "ACK_REVISE" });
                      dispatch({ type: "EDIT_DRAFT" });
                    }}
                    className="text-sm text-neutral-600 underline-offset-2 hover:underline dark:text-neutral-400"
                  >
                    {ui.revise.action}
                  </button>
                </div>
              </section>
            ) : active.priority ? (
              <FixNextCard
                priority={active.priority}
                question={active.question}
                recommendLabel={ui.fixnext.recommend_label}
                whyLabel={ui.fixnext.why_label}
                questionLabel={ui.fixnext.question_label}
                inAnswerLabel={ui.fixnext.in_answer_label}
                answerPlaceholder={ui.fixnext.answer_placeholder}
                fixButtonText={fillTemplate(ui.fixnext.fix_button_template, {
                  name: active.priority.name,
                  minutes: active.priority.estimatedMinutes,
                })}
                chooseDifferentLabel={ui.fixnext.choose_different}
                skipLabel={ui.fixnext.skip_link}
                reviseAction={ui.revise.action}
                answerDraft={state.answerDraft}
                busy={state.phase === "verifying"}
                onAnswerChange={(text) => dispatch({ type: "SET_ANSWER_DRAFT", text })}
                onSubmit={submitAnswer}
                onToggleGapPicker={() => setGapPickerOpen((v) => !v)}
                onSkip={() =>
                  active.priority &&
                  setSkipTarget({
                    pointId: active.priority.pointId,
                    name: active.priority.name,
                    why: active.priority.why,
                  })
                }
                onEditDraft={() => dispatch({ type: "EDIT_DRAFT" })}
              />
            ) : (
              <section className="rounded-xl border-2 border-green-200 bg-green-50/60 p-5 dark:border-green-900 dark:bg-green-950/40">
                <p className="font-semibold text-green-900 dark:text-green-200">
                  {ui.fixnext.all_done_title}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-green-950/80 dark:text-green-100/80">
                  {ui.fixnext.all_done_body}
                </p>
              </section>
            )}

            {gapPickerOpen && state.phase === "reviewing" && (
              <GapPicker
                heading={ui.fixnext.gap_picker_heading}
                hint={ui.fixnext.gap_picker_hint}
                rows={view.rows}
                activePointId={active.priority?.pointId ?? null}
                onPick={(pointId) => {
                  dispatch({ type: "CHOOSE_GAP", pointId });
                  setGapPickerOpen(false);
                }}
              />
            )}

            {state.delta && (
              <div className="space-y-1 rounded-lg border border-neutral-200 bg-white px-4 py-2.5 text-sm dark:border-neutral-800 dark:bg-neutral-900">
                {state.delta.newlyComplete.length > 0 && (
                  <p className="text-green-700 dark:text-green-400">
                    {ui.checklist.delta_newly_complete_prefix}{" "}
                    <span className="font-medium">
                      {state.delta.newlyComplete
                        .map((id) => view.rows.find((r) => r.pointId === id)?.name ?? id)
                        .join(" · ")}
                    </span>{" "}
                    <span className="text-neutral-400">
                      ·{" "}
                      {fillTemplate(ui.checklist.delta_remaining_template, {
                        count: view.totalCount - view.satisfiedCount,
                      })}
                    </span>
                  </p>
                )}
                {state.delta.downgraded.length > 0 && (
                  <p className="text-amber-700 dark:text-amber-400">
                    {ui.checklist.delta_downgraded_prefix}{" "}
                    <span className="font-medium">
                      {state.delta.downgraded
                        .map((id) => view.rows.find((r) => r.pointId === id)?.name ?? id)
                        .join(" · ")}
                    </span>
                  </p>
                )}
              </div>
            )}

            {!inSummary && (
              <ProgressChecklist
                rows={view.rows}
                satisfiedCount={view.satisfiedCount}
                totalCount={view.totalCount}
                progressLabel={fillTemplate(ui.checklist.progress_template, {
                  satisfied: view.satisfiedCount,
                  total: view.totalCount,
                })}
                evidencePrefix={ui.checklist.evidence_prefix}
                evidencePrefixAnswer={ui.checklist.evidence_prefix_answer}
                skippedAction={ui.checklist.skipped_action}
                activePointId={active.priority?.pointId ?? null}
                animateReveal={state.phase === "reviewing"}
                onPick={(pointId) => dispatch({ type: "CHOOSE_GAP", pointId })}
              />
            )}

            {!inSummary && (
              <div className="border-t border-neutral-200 pt-4 dark:border-neutral-800">
                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => dispatch({ type: "OPEN_SUBMIT" })}
                    className={
                      totalAttempts >= 5
                        ? "inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
                        : "text-sm font-medium text-blue-700 underline-offset-2 hover:underline dark:text-blue-400"
                    }
                  >
                    {ui.submit.entry_button}
                  </button>
                  <button
                    type="button"
                    onClick={reset}
                    className="text-sm text-neutral-400 underline-offset-2 hover:underline"
                  >
                    {ui.checklist.start_over}
                  </button>
                </div>
                {/* S2-P1 §2: both buttons were unlabelled jumps. Summary did not
                    say what was behind it, and Start over destroys the draft and
                    every answer with no warning at all. */}
                <p className="mt-1.5 text-xs leading-relaxed text-neutral-500">
                  {ui.submit.entry_note}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-neutral-400">
                  {ui.checklist.start_over_note}
                </p>
              </div>
            )}

            {skipTarget && (
              <SkipDialog
                title={fillTemplate(ui.skip_dialog.title_template, {
                  name: skipTarget.name,
                })}
                why={skipTarget.why}
                consequenceIntro={ui.skip_dialog.consequence_intro}
                consequences={ui.skip_dialog.consequences}
                keepLabel={ui.skip_dialog.keep_button}
                confirmLabel={ui.skip_dialog.confirm_button}
                onKeep={() => setSkipTarget(null)}
                onConfirm={() => {
                  dispatch({ type: "SKIP_POINT", pointId: skipTarget.pointId });
                  setSkipTarget(null);
                }}
              />
            )}
          </>
        )}
      </main>

      <footer className="mt-12 space-y-1.5 border-t border-neutral-200 pt-4 dark:border-neutral-800">
        <p className="text-xs leading-relaxed text-neutral-400">{basedOn}</p>
        {/* P6: strand-i / task-brief detail folds away instead of leading */}
        <details className="text-xs leading-relaxed text-neutral-400">
          <summary className="cursor-pointer select-none underline-offset-2 hover:underline">
            {ui.footer.about_standards_label}
          </summary>
          <p className="mt-1">{provenance}</p>
        </details>
        <p className="text-xs leading-relaxed text-neutral-400">{ui.footer.session_note}</p>
      </footer>
    </div>
    </ErrorBoundary>
  );
}
