"use client";

import { useEffect, useRef, useState } from "react";
import type { PageUiCopy, UiCopy } from "@/lib/types";
import { clearSession, lastAnswerFeedbackFor, parkedPointIds, reviseCardCopy, useQuickCheck } from "@/hooks/useQuickCheck";
import { useTeacherSelection } from "@/hooks/useTeacherSelection";
import {
  activeTeacher,
  confirmedTeacherAnswers,
  groupTeacherItems,
  teacherAllClearInsert,
  teacherCopyFor,
  teacherAskable,
  teacherCopyOn,
  teacherJudged,
  teacherProgress,
  teacherSummaryData,
  type TeacherCatalogVM,
} from "@/lib/teacher-view";
import { allDoneCopy } from "@/lib/alldone";
import { allClearForDraft } from "@/lib/insert";
import { pointerNotice } from "@/lib/pointer";
import { AllDoneCard } from "./AllDoneCard";
import { DeltaStrip } from "./DeltaStrip";
import { mainPanel } from "@/lib/screens";
import { fillTemplate } from "@/lib/viewmodel";
import { INPUT_CHAR_LIMIT, overInputLimit } from "@/lib/limits";
import { truncationLine } from "@/lib/scan-tail";
import { chineseAnswerInDraft } from "@/lib/langmix";
import { reviseOpenNote } from "@/lib/open-note";
import { buildSubmitReport } from "@/lib/submit";
import { entryNoteKey, summaryHolds } from "@/lib/summary-entry";
import { allGreenLine } from "@/lib/all-green";
import { IntegrityNotice } from "./IntegrityNotice";
import { DraftInput } from "./DraftInput";
import { ImageTray } from "./ImageTray";
import { useImageTray } from "@/hooks/useImageTray";
import { answerRequestImages, requestImages, thumbsBySha, tickedBytes } from "@/lib/image-tray";
import { AnswerImageAttach } from "./AnswerImageAttach";
import { MAX_ANSWER_IMAGES, MAX_TOTAL_IMAGE_BYTES } from "@/lib/image-limits";
import { readSlideImages } from "@/lib/pptx-images";
import type { PptxSource } from "@/lib/pptx-archive";
import type { PptxSlide } from "@/lib/pptx";
import { ScanningStages } from "./ScanningStages";
import { ProgressChecklist } from "./ProgressChecklist";
import { FixNextCard } from "./FixNextCard";
import { lowInfoCard } from "@/lib/low-info";
import { boardImageModel } from "@/lib/progress-image";
import { SaveProgressImage } from "./SaveProgressImage";
import { PeerBoardTools } from "./PeerBoardTools";
import type { PeerBoards } from "@/lib/peer-link";
import { GapPicker } from "./GapPicker";
import { ConfirmationPanel } from "./ConfirmationPanel";
import { DegradedBanner } from "./DegradedBanner";
import { SubmitReadiness } from "./SubmitReadiness";
import { SkipDialog } from "./SkipDialog";
import { ErrorBoundary } from "./ErrorBoundary";
import { TeacherSelector } from "./TeacherSelector";
import { TeacherItems } from "./TeacherItems";
import { TeacherLegend } from "./TeacherLegend";
import { BoardPicker } from "./BoardPicker";
import { explainHref } from "@/lib/boards";
import { scopedKey } from "@/lib/tutorial-storage";
import { clearGuidedPractice } from "@/lib/walkthrough-store";
import { MetadataSync } from "./MetadataSync";
import { TutorialGuide } from "./TutorialGuide";
import { OrientationTour, type OrientationStep } from "./OrientationTour";
import { tabTitleFor } from "@/lib/tab-title";
import { useStudioDraft } from "./useStudioDraft";
import { usePageLanguage } from "./usePageLanguage";
import { StudioPaneContext, type StudioPane } from "./StudioPaneContext";
import { clearStudioDraftBuffers } from "@/lib/studio-draft";
import { stripBoardPrefix } from "@/lib/home";
import { useUsage } from "@/hooks/useUsage";
import { PAGE, track } from "@/lib/track";
import styles from "./Workspace.module.css";
import type { RefreshCopy } from "@/lib/ui-refresh-copy";
import type { ImageCapabilityVM } from "@/lib/image-capability";

export interface ChromeCopy {
  refresh: RefreshCopy;
  previewCheckpoints: { id: string; name: string }[];
  metadata: { title: string; description: string };
  imageCapability: ImageCapabilityVM | null;
  title: string;
  subtitle: string;
  provenance: string;
  /** C21: added to the provenance only while a teacher pack covers this board */
  provenanceTeacher: string | null;
  /** the footer's "based on" line — the board's (round 4, C22) */
  basedOn: string;
  /** C22, teacher version: only while a teacher pack covers this board */
  basedOnTeacher: string | null;
  /** C23: the evidence checkpoint reads the official wording more strictly — both modes */
  evidenceNote: string | null;
  /** round 4: schools, teachers and each pack's student-visible items, for this board */
  teacherCatalog: TeacherCatalogVM;
  /** the Summary's all-clear line in parts — the board's (round 4) */
  allClear: { lead: string; sep: string; close: string; close_after_answers?: string } | null;
  inputPlaceholder: string;
  /** A2 code order, item 7: the board's two standing lines, or null (A1 has neither) */
  coverageNote: string | null;
  limitsNote: string | null;
  /** A2 code order, item 3: the board this page checks, and every registered board by name */
  board: string;
  /**
   * A2 fix round 1, U7: the board's tab title in this language, for the
   * in-page language switch (lib/tab-title.ts). Absent for a board that
   * declares none (A1).
   */
  tabTitle?: string;
  /** A2 fix round 1, U16: each dot named on the checklist, the map's dots green. Absent on A1. */
  dotNames?: true;
  /** A2 fix round 1, U13: which parts this tool checks, in the part picker. Absent on A1. */
  partsNote?: string;
  /** A2 fix round 1, U14: the paste screen's over-the-limit line, {tail} to fill. Absent on A1. */
  truncationTemplate?: string;
  /** A2 fix round 1, U15: a Chinese answer still in an English draft, said in the all-confirmed block. Absent on A1. */
  zhInDraft?: string;
  /** A2 fix round 2, V2: the result page's line about a picture line in the scanned draft, {line} to fill. Absent on A1. */
  pointerTemplate?: string;
  /** A2 fix round 2, L1: the board's own input cap (A2: 20,000). Absent on A1, which keeps INPUT_CHAR_LIMIT. */
  charLimit?: number;
  /** A3: the .pptx picker's words, only on a board that accepts a .pptx */
  pptx?: UiCopy["input"]["pptx"];
  /** F11: the picture tray's words and the board's maximum, only on a board that takes pictures */
  images?: { copy: UiCopy["input"]["images"]; max: number; answer?: true };
  /** A3: "analyse more than one product", shown all the time; null elsewhere */
  oneProductNote: string | null;
  boards: { id: string; label: string }[];
  /** the site's words; input.pptx goes only to a board that accepts a .pptx (above) */
  ui: PageUiCopy;
}

interface Props {
  tutorial?: { evidencePoint: string; draft: string };
  criterionId: string;
  /** the pack's content_version, opaque here: it only keys the scan cache */
  contentVersion: string;
  /** initial language; after mount the reducer owns it (W1) */
  lang: "en" | "zh";
  /** every server-rendered chrome string, in BOTH languages, so the toggle
   *  is a local re-render and never a request */
  chrome: Record<"en" | "zh", ChromeCopy>;
  /** A2 fix round 2, L1: the board's input cap (lib/limits.ts inputCharLimit), the same in both
   *  languages, for the text a scan reads; the site-wide one when not given */
  charLimit?: number;
  /** F18 peer review: every board's checkpoint ids (to read a reply) and this board's checkpoint names */
  peer?: { links: PeerBoards; checkpoints: Record<"en" | "zh", Array<{ id: string; name: string }>> };
}

/**
 * Section 7 close-out, item 1: the boundary inside the screen catches what its children
 * throw, but an error in the screen's own body (its hooks, its view assembly) was above it and
 * left a white page. This one sits outside every hook of the body and shows the same crash
 * screen, in the language the page opened in. No hooks here, on purpose.
 */
export function QuickCheckScreen(props: Props) {
  const e = props.chrome[props.lang].ui.errors;
  return (
    <ErrorBoundary title={e.title} body={e.body} bodyRepeat={e.body_repeat} restartLabel={e.restart_button} clearLabel={e.clear_button}
      {...(props.tutorial ? { markKey: scopedKey("crash.outer", "tutorial"), onClear: clearGuidedPractice } : { onClear: () => { clearSession(); clearStudioDraftBuffers(); } })}>
      {(ready) => <QuickCheckScreenBody {...props} onSessionRendered={ready} />}
    </ErrorBoundary>
  );
}

function QuickCheckScreenBody({
  criterionId,
  contentVersion,
  lang,
  chrome,
  charLimit: boardLimit,
  peer,
  tutorial,
  onSessionRendered,
}: Props & { onSessionRendered?: () => void }) {
  const { state, sessionChecked, view, active, confirmation, revisePrompt, dispatch, scan, sendStarterAnswer, submitAnswer, submitTeacherAnswer, reset } = useQuickCheck(
    criterionId,
    // A2 fix round 2, L1: the board's cap, for the text a scan reads (the same in both languages)
    { lang, charLimit: boardLimit, ...(tutorial ? { scope: "tutorial" as const, draft: tutorial.draft } : {}) },
    contentVersion
  );
  useUsage(PAGE.board, criterionId, !tutorial);
  // the outer boundary takes its crash mark off only once the restored session has rendered:
  // an effect runs after a render that did not throw
  // Persona fix round 2026-12-04c, item 7: the Summary opened at whatever height the page
  // was scrolled to, so a tester landed in its middle and never saw its first lines. A Summary
  // the student opens starts from its top; a restored session is left where it is.
  const summaryPressed = useRef(false);
  const openSummary = () => {
    if (!tutorial) track("summary_open", criterionId);
    summaryPressed.current = true;
    dispatch({ type: "OPEN_SUBMIT" });
  };
  const {
    title,
    subtitle,
    provenance,
    provenanceTeacher,
    basedOn,
    basedOnTeacher,
    evidenceNote,
    allClear,
    inputPlaceholder,
    teacherCatalog,
    board,
    boards,
    coverageNote,
    limitsNote,
    dotNames,
    partsNote,
    truncationTemplate,
    zhInDraft,
    pointerTemplate,
    charLimit,
    pptx,
    images,
    oneProductNote,
    ui,
    refresh,
  } = chrome[state.lang];
  // F11: pictures in page memory only; a board that takes none never lists one
  const imageTray = useImageTray(images?.max ?? 0);
  const selectedImages = images ? requestImages(imageTray.tray) : undefined;
  const answerPending = state.answerInFlight?.seq === state.seq;
  const trayPanel = images && (
    <div id="workspace-images">
      {chrome[state.lang].imageCapability?.lines.map(line => <p key={line} className="my-2 text-sm text-muted">{line}</p>)}
      <ImageTray copy={images.copy} max={images.max} tray={imageTray.tray} notice={imageTray.notice}
        onAdd={imageTray.addFiles} onToggle={imageTray.toggleKey} />
    </div>
  );
  // C photo addendum 1: pictures attached to an answer, sent with the scan's ticked ones; the
  // two together stay inside the one total the request can carry
  const answerTray = useImageTray(images?.answer ? MAX_ANSWER_IMAGES : 0, MAX_TOTAL_IMAGE_BYTES - tickedBytes(imageTray.tray));
  // A2 fix round 2, L1: the board's own cap where it declares one (A2: 20,000), else 4,000
  const limit = charLimit ?? INPUT_CHAR_LIMIT;
  const [mobileTab, setMobileTab] = useState<StudioPane>("draft");
  const workbench = useStudioDraft({ state, ready: sessionChecked, board: criterionId, version: contentVersion, scope: tutorial ? "tutorial" : undefined,
    commit: text => dispatch({ type: "SET_DRAFT", draft: text, truncated: overInputLimit(text, limit) }), scan,
    markInserted: key => dispatch({ type: "MARK_INSERTED", key }), revealDraft: () => setMobileTab("draft") });
  const canScan = !answerPending && !workbench.scanPending && (!!workbench.workingDraft.trim() || !!selectedImages?.length);
  const scanWithImages = () => { if (canScan) { scanPressed.current = true; workbench.requestScan(selectedImages); } };
  const submitWithImages = () => { if (!workbench.resultsStale && !workbench.scanPending) return submitAnswer(images?.answer ? answerRequestImages(imageTray.tray, answerTray.tray) : undefined); };
  usePageLanguage(next => { dispatch({ type: "SET_LANG", lang: next }); const nextTitle = tabTitleFor(chrome, next); if (nextTitle) document.title = nextTitle; });
  useEffect(() => { if (workbench.ready) onSessionRendered?.(); }, [workbench.ready, onSessionRendered]);

  // the reducer records which request failed; it is worded here, in the
  // language on screen now, so a toggle after the failure re-words it too
  const errorText = state.error === "answer_unavailable" ? ui.teacher.answer_failed : state.error ? ui.errors[state.error] : null;

  // Round 4: the teacher selection. Ids only, so one catalog validates it for
  // both languages. A chosen teacher with no pack for this board is the C12
  // fallback: official only, decided here from the catalog.
  const { selection, notListed, choose, chooseNotListed, ready } = useTeacherSelection(chrome.en.teacherCatalog, !tutorial);
  const { taskId: activeTaskId, noPack } = activeTeacher(selection, teacherCatalog);
  useEffect(() => {
    const answersOnly = activeTaskId !== null && teacherCatalog.answersOnly.includes(activeTaskId);
    if (!tutorial && ready && (state.teacher.taskId !== activeTaskId || (state.teacher.answersOnly ?? false) !== answersOnly)) {
      dispatch({ type: "TEACHER_SET_TASK", taskId: activeTaskId, answersOnly });
    }
  }, [ready, activeTaskId, state.teacher.taskId, state.teacher.answersOnly, teacherCatalog, dispatch, tutorial]);
  // Teacher-mode copy (C19, C21, C22, C24) only while a pack covers this board —
  // never in the C12 fallback, including the server's no_pack backstop.
  const teacherOn = state.teacher.taskId !== null;
  const teacherCopy = teacherCopyOn(state.teacher);
  const teacherItems = teacherOn ? teacherCatalog.items[state.teacher.taskId ?? ""] ?? [] : [];
  const judgedTeacher = teacherJudged(state.teacher);
  // F5: the teacher layer's own count, from teacherMark and nothing else.
  const teacherBar = teacherProgress(teacherItems, state.teacher);
  // F3: a teacher question that can still be answered right now.
  const teacherOpen = teacherItems.some((i) => teacherAskable(i, state.teacher));
  // F2/F3: a checkpoint that went green from an answer whose words are not in
  // the draft yet — read off the row's own evidenceSource.
  const answersPending =
    view !== null &&
    view.rows.some(
      (r) => (state.statuses[r.pointId] ?? r.status) === "satisfied" && r.evidenceSource === "answer"
    );
  // Persona fix round 2026-12-04c, item 8: every row confirmed and at least one of them from an
  // answer that is not in the draft: the line over the checklist says so.
  const answersLineShown =
    answersPending && view !== null && state.phase !== "submitReport" && view.rows.every((r) => (state.statuses[r.pointId] ?? r.status) === "satisfied");
  // The Summary's report, built once: the Summary renders it, and the page's
  // all-green line reads its all-clear line rather than deciding again.
  const submitReport = view
    ? buildSubmitReport(
        view,
        ui,
        state.statuses,
        active.priority?.pointId ?? null,
        state.answers,
        {
          // A2 fix round 2, V7: the close that sends the draft back, while it holds an answer word for word
          allClear: allClearForDraft(allClear, Object.values(state.answers).flat(), workbench.workingDraft),
          // F4: the sentence follows the marks — a ring, then an
          // answer-lit tick, then all-confirmed.
          teacherInsert: teacherAllClearInsert(teacherItems, state.teacher, ui.teacher),
        },
        // F13 (product owner's ruling 7): the teacher's answers ride
        // along in "copy all as text".
        teacherItems
          .map((i) => ({
            name: i.label,
            entries: confirmedTeacherAnswers(state.teacher, i.id).map((a) => a.text),
          }))
          .filter((g) => g.entries.length > 0)
      )
    : null;
  // The Summary's teacher block, built once: the Summary renders it, and the
  // two lines about what the Summary holds read it (A2 fix round 1, U3).
  const teacherSummary = teacherOn
    ? teacherSummaryData(teacherItems, state.teacher, { ...ui.teacher, no_pack: ui.selector.no_pack })
    : null;
  const summaryHas = submitReport ? summaryHolds(submitReport, teacherSummary) : null;
  // F12 (product owner's ruling 6): the draft and the answers go; the school
  // and teacher stay chosen (the hook keeps their storage key).
  const startOver = () => {
    reset();
    workbench.reset(tutorial?.draft ?? "");
    setMobileTab("draft");
    imageTray.clear();
  };
  const teacherBlock = (items: typeof teacherItems) => (
    <TeacherItems
      answerPrimary={false}
      items={items}
      teacher={state.teacher}
      lang={state.lang}
      copy={teacherCopyFor(ui.teacher, state.teacher)}
      noPack={ui.selector.no_pack}
      answerCaption={ui.checklist.evidence_prefix_answer}
      evidenceLineTemplate={ui.checklist.evidence_line_template}
      quoteTemplate={ui.checklist.quote_template}
      inAnswerLabel={ui.fixnext.in_answer_label}
      inAnswerLineTemplate={ui.fixnext.in_answer_line_template}
      answerPlaceholder={ui.fixnext.answer_placeholder}
      submitDisabled={workbench.resultsStale || workbench.scanPending}
      onSubmitAnswer={(itemId, text) => { if (!workbench.resultsStale && !workbench.scanPending) return submitTeacherAnswer(itemId, text); }}
    />
  );
  const [gapPickerOpen, setGapPickerOpen] = useState(false);
  const [imageHandoff, setImageHandoff] = useState(false);
  const handoffOpened = useRef(false);
  useEffect(() => {
    if (!sessionChecked || handoffOpened.current || !images || new URLSearchParams(window.location.search).get("focus") !== "images") return;
    handoffOpened.current = true;
    setImageHandoff(true);
    setMobileTab("draft");
    if (state.phase === "submitReport") dispatch({ type: "CLOSE_SUBMIT" });
    requestAnimationFrame(() => document.getElementById("workspace-images")?.scrollIntoView({ block: "start" }));
  }, [sessionChecked, images, state.phase, dispatch]);
  // A2 fix round 1, U9: whether the student has moved the answer card since the
  // page loaded or a session was restored. The card unmounts while a result
  // panel or the Summary takes its place, so a card that mounts after one of
  // these actions must still bring its question into view (lib/focus.ts).
  const [studentMoved, setStudentMoved] = useState(false);
  // Persona fix round 2026-12-04c, item 5: "Start here" stood over every question card. It is
  // the first card's label: gone once the student has answered anything or chosen a checkpoint.
  const startHere = state.generationAttempts.length === 0 && !studentMoved ? ui.fixnext.recommend_label : null;
  // F8: after a scan the results replace the paste screen further down the
  // page; on a phone the student was left looking at the old scroll position.
  // Only a scan the student pressed scrolls — never a restored session.
  const mainRef = useRef<HTMLElement>(null);
  const scanPressed = useRef(false);
  useEffect(() => {
    if (state.phase === "reviewing" && scanPressed.current) {
      scanPressed.current = false;
      setMobileTab("coach");
      mainRef.current?.scrollIntoView({ block: "start" });
    }
    if (state.phase === "submitReport" && summaryPressed.current) {
      summaryPressed.current = false;
      mainRef.current?.scrollIntoView({ block: "start" });
    }
  }, [state.phase]);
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
  // F8/F11: one rule for "the entry screen" — the paste screen, and a scan
  // fired from it. A scan fired from the Summary keeps the workbench.
  // A2 fix round 1, U8: the main panel waits for the restore check, so a saved
  // session is not preceded by a frame of empty paste screen.
  const panel = mainPanel(workbench.ready, state.phase, state.scanOrigin);
  // Match studioResultsStale's full-text source; a retry lock is not an edit.
  // Only suppress duplicate edited-copy where the existing degraded banner renders.
  const draftTextChanged = workbench.workingDraft !== (state.scanInput?.text ?? state.draft);
  const unchangedDegradedDraft = panel === "workbench" && view?.degraded === true &&
    !draftTextChanged;

  // The server stopped questioning this point for this generation (fix
  // round 2, item 9) — a DERIVED state, never a PointStatus. A fresh scan
  // opens a new generation.
  const parkedIds = parkedPointIds(state);
  // F8: a short result's one question (lib/low-info.ts); null on an ordinary result
  const starter = view ? lowInfoCard(view, state.lowInfoAsked) : null;
  const activeParked =
    active.priority !== null && parkedIds.has(active.priority.pointId);
  // what the stopping attempt found, said before the stop itself
  const parkedReason =
    active.priority !== null ? state.stopRevise?.[active.priority.pointId]?.[state.lang] ?? null : null;
  // A2 code order, item 11: the miss card's note and button (the reply decided which)
  const reviseCard = reviseCardCopy(state.reviseFollowUp ?? "ladder", ui.revise);
  // A2 fix round 1, U17: a still-open half's definition line under the miss
  // card's feedback, for the checkpoint just answered (lib/open-note.ts)
  const openNote =
    state.phase === "revise" && view ? reviseOpenNote(state.answers, state.boardSubElements, view.rows) : null;
  // P5: five session-wide attempts float the Summary entry up to a primary action.
  const totalAttempts = Object.values(state.answers).reduce((s, a) => s + a.length, 0);
  const summaryPrimary = totalAttempts >= 5;
  const checklistLabel = view ? fillTemplate(ui.checklist.progress_template, { satisfied: view.satisfiedCount, total: view.totalCount }) : ui.fixnext.question_label;
  const orientationSteps: OrientationStep[] = [
    { id: "standards", title: ui.selector.official_heading, body: refresh["tour.standards"], target: { selector: '[data-tour="standards"]', slot: '[data-tour-slot="standards"]' } },
    ...(inSummary ? [
      { id: "draft", title: ui.input.label, body: ui.submit.draft_hint, target: { pane: "draft" as const, selector: "#draft", slot: '[data-tour-slot="draft"]' } },
      ...(Object.values(state.answers).some(entries => entries.length) ? [{ id: "insert", title: ui.submit.insert_button, body: ui.submit.draft_hint, target: { pane: "coach" as const, selector: '[data-tour="insert"]', slot: '[data-tour-slot="insert"]', last: true } }] : []),
    ] : panel === "entry" || panel === "placeholder" ? [
      { id: "draft", title: ui.input.label, body: refresh["tour.workspaceDraft"], target: { pane: "draft" as const, selector: "#draft", slot: '[data-tour-slot="draft"]' } },
      { id: "scan", title: ui.input.scan_button, body: refresh["tour.scan"], target: { pane: "draft" as const, selector: '[data-tour="scan"]', slot: '[data-tour-slot="scan"]' } },
    ] : [
      { id: "question", title: active.priority?.name ?? ui.fixnext.question_label, body: refresh[state.phase === "confirmed" || state.phase === "revise" ? "tour.feedback" : "tour.answer"], target: { pane: "coach" as const, selector: '[data-tour="answer"], [data-tour="feedback"], #workspace-question', slot: '[data-tour-slot="answer"]' } },
      { id: "checklist", title: checklistLabel, body: refresh["tour.checklist"], target: { pane: "checklist" as const, selector: "[data-progress-line]", slot: '[data-tour-slot="checklist"]' } },
      { id: "summary", title: refresh["studio.mergeAnswers"], body: refresh["tour.summary"], target: { pane: "coach" as const, selector: '[data-tour="summary"]', slot: '[data-tour-slot="summary"]' } },
    ]),
    { id: "practice", title: refresh["tutorial.entry"], body: refresh["tour.practiceOffer"], target: { selector: "[data-tour-practice-entry]" } },
    { id: "home", title: refresh["nav.home"], body: refresh["tour.normalHome"], target: { selector: "[data-home-navigation] a" } },
    { id: "replay", title: refresh["tour.entry"], body: refresh["tour.orientationComplete"], target: { selector: '[data-tour-entry="workspace"]' } },
  ];

  return (
    <ErrorBoundary
      title={ui.errors.title}
      body={ui.errors.body}
      bodyRepeat={ui.errors.body_repeat}
      restartLabel={ui.errors.restart_button}
      clearLabel={ui.errors.clear_button}
      ready={sessionChecked}
      {...(tutorial ? { markKey: scopedKey("crash.inner", "tutorial"), onClear: clearGuidedPractice } : { onClear: () => { clearSession(); clearStudioDraftBuffers(); } })}
    >
    <StudioPaneContext.Provider value={setMobileTab}>
    <div data-check-workspace data-mobile-tab={mobileTab} lang={state.lang} className={styles.workspace}>
      <MetadataSync lang={state.lang} title={tutorial ? `EduBridge — ${refresh["tutorial.entry"]}` : chrome[state.lang].metadata.title} description={tutorial ? refresh["meta.tutorial"] : chrome[state.lang].metadata.description} />
      <header className={styles.studioHeader}>
        <div className={styles.headerLeft}><BoardPicker compact copy={ui.board} boards={boards} current={board} lang={state.lang} partsNote={partsNote ?? null} portfolioLabel={ui.portfolio.entry_link} explainLabel={ui.explain.picker_link} groupLabel={refresh["polish.pickerGroup"]} /><h1>{stripBoardPrefix(title)}</h1></div>
        <div className={styles.headerRight}>
          {!tutorial && <div data-standard-selector><TeacherSelector copy={ui.selector} catalog={teacherCatalog} selection={selection} notListed={notListed} noPack={noPack} variant="chip" onChoose={choose} onNotListed={chooseNotListed} /></div>}
          <a className="btn btn-ghost" href={explainHref(board, state.lang)}>{ui.explain.picker_link}</a>
          {!tutorial && <OrientationTour scope="workspace" copy={refresh} steps={orientationSteps} refreshKey={`${state.phase}:${state.seq}`} />}
        </div>
      </header>
      <IntegrityNotice title={ui.integrity.title} body={ui.integrity.body} positioning={ui.integrity.positioning} compact showPositioning />
      <nav className={styles.mobileTabs} role="tablist" aria-label={title}>
        {(["draft", "coach", "checklist"] as const).map((tab, i, tabs) => <button id={`studio-tab-${tab}`} type="button" role="tab" key={tab} aria-selected={mobileTab === tab} aria-controls={tab === "draft" ? "workspace-draft" : tab === "coach" ? "workspace-question" : "workspace-checklist"} onClick={() => setMobileTab(tab)} onKeyDown={event => {
          if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
          event.preventDefault(); const next = tabs[(i + (event.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length]; setMobileTab(next); document.getElementById(`studio-tab-${next}`)?.focus();
        }}>{refresh[tab === "draft" ? "studio.draftTab" : tab === "coach" ? "studio.coachTab" : "studio.checklistTab"]}</button>)}
      </nav>

      <main ref={mainRef} className={styles.main}>
        {tutorial && <TutorialGuide state={state} evidencePoint={tutorial.evidencePoint} sample={tutorial.draft} copy={refresh} onReplay={startOver} pickerOpen={gapPickerOpen} actualDraft={workbench.workingDraft}
          labels={{ draft: ui.input.label, scan: ui.input.scan_button, checklist: checklistLabel, question: ui.fixnext.question_label, feedback: refresh["feedback.previous"], summary: ui.submit.entry_button, insert: ui.submit.insert_button, home: refresh["nav.home"], pick: ui.fixnext.choose_different }} />}
        {/* about the paste screen's own height (591px at 375 wide, 501px at
            1280), so a first visit, with nothing to restore, barely moves */}
        {panel === "placeholder" && (
          <div data-restore-placeholder aria-hidden="true" className="min-h-[37rem] sm:min-h-[31rem]" />
        )}

        {panel !== "placeholder" && (
          <div className={styles.studioSplit}><section id="workspace-draft" data-studio-pane="draft" className={styles.documentPane}>
            {imageHandoff && <p className="mb-3 text-sm text-muted">{refresh["portfolio.reselect"]}</p>}
            <fieldset disabled={answerPending || state.phase === "scanning" || workbench.scanPending}>
            <DraftInput
              label={ui.input.label}
              placeholder={inputPlaceholder}
              charLimitNote={ui.input.char_limit_note}
              truncationNotice={
                // A2 fix round 1, U14: a board's own line says where the scan will stop
                (truncationTemplate && truncationLine(truncationTemplate, workbench.workingDraft, limit)) || ui.input.truncation_notice
              }
              genreNote={chrome[state.lang].imageCapability ? "" : ui.input.genre_note}
              noUploadNote={ui.input.no_upload_note}
              pptx={pptx}
              {...(images
                ? {
                    images: {
                      copy: images.copy,
                      tray: trayPanel,
                      onPaste: imageTray.addFiles,
                      onSlides: async (bytes: PptxSource, ticked: ReadonlySet<number>, slides: readonly PptxSlide[], signal: AbortSignal) => {
                        const { unzip } = await import("fflate");
                        const found = await readSlideImages(bytes, (data, opts) =>
                          new Promise((resolve, reject) => unzip(data, opts, (err, files) => (err ? reject(err) : resolve(files)))), ticked);
                        if (signal.aborted) return 0;
                        return imageTray.setSlideImages(found, new Map(slides.map((sl) => [sl.position, sl.title ?? sl.preview])), signal);
                      },
                    },
                  }
                : {})}
              canScan={canScan}
              scanLabel={view ? ui.submit.final_scan_button : ui.input.scan_button}
              scanPrimary={inSummary || !view || (!summaryPrimary && !(starter?.variant === "ask" || (active.priority && active.question && !activeParked)))}
              value={workbench.workingDraft}
              // A2 fix round 2, L1: worked out from the draft against this board's cap, not
              // read from the session, which a tab open across the deploy saved against 4,000
              truncated={overInputLimit(workbench.workingDraft, limit)}
              busy={state.phase === "scanning" || answerPending || workbench.scanPending}
              error={state.error === "scan_failed" ? errorText : null}
              onChange={workbench.update}
              onScan={scanWithImages}
              editorRef={workbench.draftRef}
              scanRowRef={workbench.scanRowRef}
              onPlaced={workbench.markPlaced}
              limit={limit}
              toolsEpoch={workbench.toolsEpoch}
            />
            </fieldset>
          </section>
          <div className={styles.coachingPane}>
            {workbench.resultsStale && state.phase !== "scanning" && !unchangedDegradedDraft && <div className={styles.staleNotice} role="status"><h2>{refresh["studio.previousResults"]}</h2><p>{draftTextChanged ? refresh["studio.changed"] : ui.submit.final_scan_button}</p></div>}
            {state.phase === "scanning" && <ScanningStages stages={[ui.scanning.stage_reading, ui.scanning.stage_checking, ui.scanning.stage_preparing]} />}
            {!view && <aside className={styles.readyInspector}>
              <section data-studio-pane="coach" id="workspace-question" className={styles.readyCard}>
                <h2>{refresh["polish.readyTitle"]}</h2><p>{subtitle}</p>
              </section>
              <section data-studio-pane="checklist" id="workspace-checklist" className={styles.previewChecklist}>
                <ol>{chrome[state.lang].previewCheckpoints.map((point, index) => <li key={point.id}><span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span><span>{point.name}</span></li>)}</ol>
              </section>
            </aside>}
        {panel === "workbench" && !inSummary && images && imageTray.tray.length === 0 && (state.scanInput?.hasImages || !state.scannedText?.trim() ||
          view?.rows.some(row => row.evidenceImage || row.evidenceImages)) && (
          <p className="text-sm text-muted">{images.copy.memory_note}</p>
        )}
        {panel === "workbench" && view && (
          <>
            {/* Batch 0 item 1: an answer that failed to send must be visible
                here — before this, ANSWER_FAIL set an error nothing rendered. */}
            {errorText && (state.phase === "reviewing" || state.phase === "submitReport") && (
              <div
                data-tour="service-error" role="alert"
                className="rounded-xl border border-danger-line bg-danger-tint px-4 py-3 text-sm leading-relaxed text-danger-ink"
              >
                {errorText}
              </div>
            )}
            {view.degraded && (
              <div data-tour="service-error"><DegradedBanner
                title={ui.degraded.banner_title}
                body={ui.degraded.banner_body}
              /></div>
            )}
            {view.mode === "low_information" && (
              <div className="rounded-xl border border-line bg-field px-4 py-3 text-sm">
                <p className="font-bold text-ink">
                  {ui.low_information.title}
                </p>
                <p className="mt-0.5 leading-relaxed text-muted">
                  {starter?.variant === "ask"
                    ? ui.low_information.body_one_question
                    : starter?.variant === "after"
                      ? ui.low_information.body_after_answer
                      : ui.low_information.body}
                </p>
              </div>
            )}


            <div className={styles.results} data-summary={inSummary}>
              <section data-studio-pane="coach" id="workspace-question" className={styles.question}>
            {inSummary && submitReport ? (
              <SubmitReadiness
                draftRef={workbench.draftRef}
                onInsert={workbench.insert}
                report={submitReport}
                coverageNote={coverageNote}
                limitsNote={limitsNote}
                oneProductNote={oneProductNote}
                dotNames={dotNames}
                englishReminder={ui.submit.english_reminder}
                zhInDraftNote={
                  zhInDraft && chineseAnswerInDraft(Object.values(state.answers).flat(), workbench.workingDraft) ? zhInDraft : null
                }
                copyFailedNote={ui.submit.copy_failed}
                teacher={teacherSummary}
                expression={{
                  copy: ui.expression,
                  criterionId,
                  lang: state.lang,
                  // F14: read from the rows already on the page; the quick-check reducer is not touched
                  confirmed: (view?.rows ?? [])
                    .filter((r) => r.status === "satisfied" && r.evidenceSource !== "answer" && r.evidenceQuote)
                    .map((r) => ({ pointId: r.pointId, quote: r.evidenceQuote! })),
                  names: Object.fromEntries((view?.rows ?? []).map((r) => [r.pointId, r.name])),
                  mock: typeof window !== "undefined" && new URLSearchParams(window.location.search).has("mock"),
                  quoteTemplate: ui.checklist.quote_template,
                }}
                mapHeading={ui.submit.map_heading}
                mapLegend={ui.checklist.sub_element_legend}
                quoteTemplate={ui.checklist.quote_template}
                openHeading={ui.submit.open_heading}
                copiedNote={ui.submit.copied_note}
                backLabel={ui.submit.back_button}
                onPickGap={(pointId) => {
                  if (answerPending) return;
                  setStudentMoved(true);
                  setMobileTab("coach");
                  dispatch({ type: "CLOSE_SUBMIT" });
                  dispatch({ type: "CHOOSE_GAP", pointId });
                }}
                onBack={() => dispatch({ type: "CLOSE_SUBMIT" })}
                draftValue={workbench.workingDraft}
                insertLabel={ui.submit.insert_button}
                insertedNote={ui.submit.inserted_note}
                copyEntryLabel={ui.submit.copy_entry_button}
                insertedKeys={state.insertedAnswers}
                answerPending={answerPending}
                scanning={state.phase === "scanning"}
              />
            ) : state.phase === "confirmed" && confirmation ? (
              <ConfirmationPanel
                primary={!summaryPrimary}
                text={confirmation}
                // Persona fix round 2026-12-04c, item 5: the button said "Back to the checklist"
                // and the next thing on screen was the next question. It says what it does:
                // "Answer the next question" when one is waiting, the checklist otherwise.
                continueLabel={active.priority !== null && active.question !== null && !activeParked ? ui.revise.try_next : ui.confirmation.continue_button}
                onContinue={() => {
                  setStudentMoved(true);
                  dispatch({ type: "ACK_CONFIRM" });
                }}
              />
            ) : activeParked && active.priority ? (
              <section data-tour="feedback" className="card p-5">
                <p className="font-semibold text-ink">
                  {active.priority.name}
                </p>
                {parkedReason && (
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {parkedReason}
                  </p>
                )}
                <p className="mt-2 text-sm leading-relaxed text-muted">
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
                    className="btn btn-secondary"
                  >
                    {ui.parked.skip_button}
                  </button>
                  <button
                    type="button"
                    onClick={openSummary}
                    className={`btn ${summaryPrimary ? "btn-secondary" : "btn-primary"}`}
                  >
                    {ui.parked.summary_button}
                  </button>
                </div>
              </section>
            ) : state.phase === "revise" ? (
              <section data-tour="feedback" className="card p-5">
                <p className="font-semibold text-ink">
                  {ui.revise.heading}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {revisePrompt ?? ui.revise.generic_body}
                </p>
                {openNote && (
                  <p className="mt-2 text-sm leading-relaxed text-muted">{openNote}</p>
                )}
                {/* Batch 0 item 2: the question ladder is real (a miss queues a
                    sharper question) but was invisible — say so, and lead with
                    answering again rather than leaving the loop. A2 code order,
                    item 11: after a "still missing" hint the next card is this
                    same question, and the note and button say so. */}
                {reviseCard.note && (
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {reviseCard.note}
                  </p>
                )}
                <div className="mt-4 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      setStudentMoved(true);
                      dispatch({ type: "ACK_REVISE" });
                    }}
                    className={`btn ${summaryPrimary ? "btn-secondary" : "btn-primary"}`}
                  >
                    {reviseCard.button}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStudentMoved(true);
                      dispatch({ type: "ACK_REVISE" });
                      dispatch({ type: "EDIT_DRAFT" });
                    }}
                    className="text-sm text-muted underline-offset-2 hover:underline"
                  >
                    {ui.revise.action}
                  </button>
                </div>
              </section>
            ) : starter?.variant === "ask" ? (
              // F8 (PRD 4.3): the short draft's one question. Its answer goes into the draft and the
              // whole draft is scanned again; no other checkpoint, no setting aside.
              <FixNextCard
                primary={!summaryPrimary}
                submitDisabled={workbench.resultsStale || workbench.scanPending}
                priority={starter.priority}
                question={starter.question}
                recommendLabel={startHere}
                whyLabel={ui.fixnext.why_label}
                whyLineTemplate={ui.fixnext.why_line_template}
                questionLabel={ui.fixnext.question_label}
                inAnswerLabel={ui.fixnext.in_answer_label}
                inAnswerLineTemplate={ui.fixnext.in_answer_line_template}
                answerPlaceholder={ui.fixnext.answer_placeholder}
                fixButtonText={ui.low_information.answer_button}
                chooseDifferentLabel={ui.fixnext.choose_different}
                skipLabel={ui.fixnext.skip_link}
                reviseAction={ui.revise.action}
                studentMoved={studentMoved}
                answerDraft={state.answerDraft}
                busy={state.phase === "scanning"}
                onAnswerChange={(text) => dispatch({ type: "SET_ANSWER_DRAFT", text })}
                onSubmit={() => { if (!workbench.resultsStale && !workbench.scanPending) return sendStarterAnswer(); }}
                onEditDraft={() => dispatch({ type: "EDIT_DRAFT" })}
              />
            ) : starter?.variant === "after" ? (
              // F8: already asked once and still short: no second question, only "edit the draft"
              <FixNextCard
                primary={!summaryPrimary}
                submitDisabled={workbench.resultsStale || workbench.scanPending}
                priority={view.priority ?? { pointId: "", name: "", why: "", estimatedMinutes: 0 }}
                question={null}
                recommendLabel={startHere}
                whyLabel={ui.fixnext.why_label}
                whyLineTemplate={ui.fixnext.why_line_template}
                questionLabel={ui.fixnext.question_label}
                inAnswerLabel={ui.fixnext.in_answer_label}
                inAnswerLineTemplate={ui.fixnext.in_answer_line_template}
                answerPlaceholder={ui.fixnext.answer_placeholder}
                fixButtonText=""
                chooseDifferentLabel={ui.fixnext.choose_different}
                skipLabel={ui.fixnext.skip_link}
                reviseAction={ui.revise.action}
                studentMoved={studentMoved}
                answerDraft=""
                busy={false}
                onAnswerChange={() => {}}
                onSubmit={() => {}}
                onEditDraft={() => dispatch({ type: "EDIT_DRAFT" })}
              />
            ) : active.priority ? (
              <FixNextCard
                primary={!summaryPrimary}
                submitDisabled={workbench.resultsStale || workbench.scanPending}
                priority={active.priority}
                previousFeedback={lastAnswerFeedbackFor(state, active.priority.pointId) ? { label: refresh["feedback.previous"], text: lastAnswerFeedbackFor(state, active.priority.pointId)![state.lang] } : null}
                answerNote={images && !images.answer ? refresh["answer.textOnly"] : undefined}
                question={active.question}
                recommendLabel={startHere}
                whyLabel={ui.fixnext.why_label}
                whyLineTemplate={ui.fixnext.why_line_template}
                questionLabel={ui.fixnext.question_label}
                inAnswerLabel={ui.fixnext.in_answer_label}
                inAnswerLineTemplate={ui.fixnext.in_answer_line_template}
                answerPlaceholder={ui.fixnext.answer_placeholder}
                fixButtonText={fillTemplate(ui.fixnext.fix_button_template, {
                  name: active.priority.name,
                  minutes: active.priority.estimatedMinutes,
                })}
                chooseDifferentLabel={ui.fixnext.choose_different}
                skipLabel={ui.fixnext.skip_link}
                reviseAction={ui.revise.action}
                studentMoved={studentMoved}
                answerDraft={state.answerDraft}
                busy={answerPending}
                onAnswerChange={(text) => dispatch({ type: "SET_ANSWER_DRAFT", text })}
                onSubmit={submitWithImages}
                {...(images?.answer
                  ? {
                      attach: (
                        <AnswerImageAttach
                          copy={images.copy}
                          max={MAX_ANSWER_IMAGES}
                          tray={answerTray.tray}
                          notice={answerTray.notice}
                          onAdd={answerTray.addFiles}
                          onToggle={answerTray.toggleKey}
                        />
                      ),
                    }
                  : {})}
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
              // C25 + F3: it used to claim the draft carried every checkpoint,
              // which was false for one confirmed by an answer nobody had
              // inserted, and to say there was nothing left to answer while the
              // teacher's own questions were still open. It now says only what
              // is guaranteed, and defers to the teacher's open questions.
              (() => {
                const done = allDoneCopy(ui.fixnext, ui.submit.final_scan_button, {
                  setAside: view.rows.some((r) => r.status === "skipped"),
                  teacherOpen,
                  // item 8 (the architect's ruling): while the line over the checklist says it,
                  // the card does not say the same thing again on the same screen
                  answersPending: answersPending && !answersLineShown,
                });
                return (
                  <AllDoneCard
                    primary={!summaryPrimary}
                    done={done}
                    teacherOpen={teacherOpen}
                    summaryLabel={ui.parked.summary_button}
                    onOpenSummary={openSummary}
                  />
                );
              })()
            )}

              </section>
              <aside data-studio-pane="checklist" id="workspace-checklist" hidden={inSummary} className={styles.checklist}>
            {(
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
                evidenceLineTemplate={ui.checklist.evidence_line_template}
                quoteTemplate={ui.checklist.quote_template}
                {...(images ? { thumbs: { ...thumbsBySha(imageTray.tray), ...thumbsBySha(answerTray.tray) } } : {})}
                skippedAction={ui.checklist.skipped_action}
                activePointId={active.priority?.pointId ?? null}
                animateReveal={state.phase === "reviewing"}
                onPick={answerPending ? undefined : (pointId) => {
                  setStudentMoved(true);
                  setMobileTab("coach");
                  dispatch({ type: "CHOOSE_GAP", pointId });
                }}
                coverageNote={coverageNote}
                limitsNote={limitsNote}
                oneProductNote={oneProductNote}
                dotNames={dotNames}
                teacherProgressValue={teacherBar}
                teacherProgressLabel={
                  teacherBar
                    ? fillTemplate(ui.teacher.progress_template, { met: teacherBar.met, total: teacherBar.total })
                    : null
                }
                subElementLegend={
                  view.rows.some((r) => r.subElements.length > 0) ? ui.checklist.sub_element_legend : null
                }
                {...(() => {
                  // Teacher items never enter view.rows: they ride inside the row
                  // they hang on, or in one trailing item of their own (C18).
                  const grouped = groupTeacherItems(teacherItems, view.rows.map((r) => r.pointId));
                  return {
                    teacherFor: (pointId: string) =>
                      grouped.byRow[pointId] ? teacherBlock(grouped.byRow[pointId]) : null,
                    teacherTrailing:
                      grouped.wholePiece.length > 0 ? (
                        <li className="rounded-xl border border-line bg-card px-4 py-3">
                          <p className="font-bold text-ink">{ui.teacher.whole_piece}</p>
                          {teacherBlock(grouped.wholePiece)}
                        </li>
                      ) : null,
                  };
                })()}
              />
            )}              </aside>
            </div>

            {gapPickerOpen && !answerPending && state.phase === "reviewing" && (
              <GapPicker
                heading={ui.fixnext.gap_picker_heading}
                hint={ui.fixnext.gap_picker_hint}
                rows={view.rows}
                activePointId={active.priority?.pointId ?? null}
                onPick={(pointId) => {
                  setStudentMoved(true);
                  setMobileTab("coach");
                  dispatch({ type: "CHOOSE_GAP", pointId });
                  setGapPickerOpen(false);
                }}
              />
            )}

            {state.delta && (
              <DeltaStrip
                template={ui.checklist.delta_line_template}
                nameSeparator={ui.checklist.delta_name_separator}
                remainingLine={ui.checklist.delta_remaining_line_template}
                newlyPrefix={ui.checklist.delta_newly_complete_prefix}
                downgradedPrefix={ui.checklist.delta_downgraded_prefix}
                newlyComplete={state.delta.newlyComplete.map((id) => view.rows.find((r) => r.pointId === id)?.name ?? id)}
                downgraded={state.delta.downgraded.map((id) => view.rows.find((r) => r.pointId === id)?.name ?? id)}
                remaining={fillTemplate(ui.checklist.delta_remaining_template, {
                  count: view.totalCount - view.satisfiedCount,
                })}
              />
            )}

            {!inSummary && ((teacherCopy && state.teacher.answersOnly) || judgedTeacher) && (
              <div className="space-y-3">
                {teacherCopy && state.teacher.answersOnly && (
                  <p className="text-sm leading-relaxed text-info-ink">{ui.teacher.answers_only_note}</p>
                )}
                {judgedTeacher && (
                  <TeacherLegend
                    green={ui.teacher.legend_green}
                    blueTick={ui.teacher.legend_blue_tick}
                    blueRing={ui.teacher.legend_blue_ring}
                    dashed={ui.teacher.legend_dashed}
                  />
                )}
              </div>
            )}

            {/* A2 fix round 2, V2: a line of the scanned draft stands for a picture */}
            {!inSummary && pointerNotice(pointerTemplate, state.scannedText) && (
              <p className="rounded-xl bg-info-tint px-3 py-2 text-sm leading-relaxed text-info-ink">
                {pointerNotice(pointerTemplate, state.scannedText)}
              </p>
            )}

            {!inSummary && allGreenLine(submitReport?.allClear ?? null, allClear, ui.all_green.note) && (
              <p data-all-green className="rounded-xl bg-ok-tint px-3 py-2 text-sm leading-relaxed text-ok-ink">
                {allGreenLine(submitReport?.allClear ?? null, allClear, ui.all_green.note)}
              </p>
            )}



            {/* Persona fix round 2026-12-04c, item 8: every row green, some of them from answers
                that are not in the draft: a tester would have handed in the draft as it was. */}
            {answersLineShown && (
              <div data-answers-not-in-draft className="rounded-xl bg-info-tint px-3 py-2 text-sm leading-relaxed text-info-ink">
                <p>{ui.all_green.answers_note}</p>
                <button type="button" onClick={openSummary} className="mt-1 font-bold underline underline-offset-2">
                  {ui.parked.summary_button}
                </button>
              </div>
            )}

            {!inSummary && (
              <div data-studio-pane="coach" className={styles.tools}>
                <div className="flex flex-wrap items-center gap-4">
                  <button
                    data-tour="summary"
                    type="button"
                    onClick={openSummary}
                    className={
                      summaryPrimary
                        ? "btn btn-primary"
                        : "text-sm font-bold text-link underline-offset-2 hover:underline"
                    }
                  >
                    {refresh["studio.mergeAnswers"]}
                  </button>
                </div>
                <span data-tour-slot="summary" style={{ display: "contents" }} />
                {/* S2-P1 §2: both buttons were unlabelled jumps. Summary did not
                    say what was behind it, and Start over destroys the draft and
                    every answer with no warning at all. */}
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  {summaryHas ? ui.submit[entryNoteKey(summaryHas)] : ui.submit.entry_note}
                </p>
                {/* Item 9: the button that clears everything sits on a line of its own under a rule,
                    apart from the Summary button (as on the whole-portfolio page, 2026-12-04). */}
                <div className="mt-5 border-t border-line pt-3">
                  <button
                    type="button"
                    data-start-over
                    onClick={startOver}
                    className="py-2 text-sm text-muted underline-offset-2 hover:underline"
                  >
                    {ui.checklist.start_over}
                  </button>
                  <p className="text-sm leading-relaxed text-muted">
                    {ui.checklist.start_over_note}
                  </p>
                </div>
                {/* F10 (PRD 4.4): the checklist as a picture, drawn in this browser */}
                <div className="mt-3">
                  <SaveProgressImage
                    model={boardImageModel(view, { progressTemplate: ui.checklist.progress_template, footer: ui.progress_image.footer })}
                    label={ui.progress_image.button}
                    note={ui.progress_image.note}
                    failed={ui.progress_image.failed}
                    fileName={`edubridge-${criterionId}.png`}
                  />
                </div>
                {/* F18: a link for a classmate, and their reply; neither touches the checklist */}
                {peer && (
                  <PeerBoardTools
                    key={JSON.stringify([board, state.lang, state.draft])}
                    errorTitle={ui.errors.title}
                    copy={ui.peer}
                    lang={state.lang}
                    boardId={board}
                    boardName={boards.find((b) => b.id === board)?.label ?? board}
                    boardNames={Object.fromEntries(boards.map((b) => [b.id, b.label]))}
                    checkpoints={peer.checkpoints[state.lang]}
                    links={peer.links}
                    draft={state.draft}
                  />
                )}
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
                  setStudentMoved(true);
                  dispatch({ type: "SKIP_POINT", pointId: skipTarget.pointId });
                  setSkipTarget(null);
                }}
              />
            )}
          </>
        )}
          </div></div>)}
      </main>

      <footer className="mt-12 space-y-1.5 border-t border-line pt-4">
        <p className="text-sm leading-relaxed text-muted">{teacherCopy && basedOnTeacher ? basedOnTeacher : basedOn}</p>
        {/* P6: strand-i / task-brief detail folds away instead of leading */}
        <details className="text-sm leading-relaxed text-muted">
          <summary className="cursor-pointer select-none underline-offset-2 hover:underline">
            {ui.footer.about_standards_label}
          </summary>
          <p className="mt-1">{provenance}</p>
          {teacherCopy && provenanceTeacher && <p className="mt-1">{provenanceTeacher}</p>}
          {evidenceNote && <p className="mt-1">{evidenceNote}</p>}
        </details>
        <p className="text-sm leading-relaxed text-muted">{ui.footer.session_note}</p>
        {/* F11: the pictures' line beside the footer's, only where pictures can be sent */}
        {images && <p className="text-sm leading-relaxed text-muted">{images.copy.send_note}</p>}
      </footer>
    </div>
    </StudioPaneContext.Provider>
    </ErrorBoundary>
  );
}
