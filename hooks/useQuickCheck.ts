"use client";

import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import type {
  AnalyzeImage,
  AnalyzeRequest,
  AnalyzeResponse,
  AnswerImage,
  AnswerResponse,
  PointStatus,
  ProjectFrame,
  QuestionHistory,
  ScanViewModel,
  TeacherResponse,
} from "@/lib/types";
import { mergeStates, mergeSubElementRows } from "@/lib/subdisplay";
import { truncateInput } from "@/lib/limits";
import { buildOfficialAnswerBody } from "@/lib/answer-request";
import { initialTeacher, type TeacherSlice } from "@/lib/teacher-view";
import { TEACHER_ANSWER_CLIENT_TIMEOUT_MS } from "@/lib/teacher-timing";
import { ANSWER_CLIENT_TIMEOUT_MS, SCAN_CLIENT_TIMEOUT_MS, TEACHER_CHECK_CLIENT_TIMEOUT_MS } from "@/lib/request-timing";
import { mayCacheScan, scanCacheKey } from "@/lib/scan-cache";
import { DEFAULT_BOARD } from "@/lib/boards";
import { LAST_BOARD_KEY } from "@/lib/home";
import { track } from "@/lib/track";
import { normalizeForSpan } from "@/lib/rules/normalize";
import { lowInfoCard, starterDraft } from "@/lib/low-info";
import { INPUT_CHAR_LIMIT, overInputLimit } from "@/lib/limits";
import { cacheKeyBody, withImages } from "@/lib/images";
import { clearTutorial, scopedKey, type BrowserScope } from "@/lib/tutorial-storage";

/**
 * Front-end state machine (TECH_SPEC §6).
 *
 * Two iron laws, enforced in the reducer and nowhere else:
 *   1. Stale responses are dropped by sequence number — a slow scan can never
 *      overwrite a newer one (kills the ✅→⬜ flashback).
 *   2. Within a generation, statuses only move up (applyStatus on the answer
 *      path). An explicit scan is the ONLY thing that may downgrade, always
 *      visibly (delta strip). Since J3②, a scan's satisfied carry is decided
 *      SERVER-side by sentence anchors (previousAssessments) — an
 *      answer-earned ✅ survives a re-scan only once its sentence lives in
 *      the draft. The client no longer force-protects it.
 */

export type Phase =
  | "input"
  | "scanning"
  | "reviewing"
  | "verifying"
  | "confirmed"
  | "revise"
  | "submitReport";

export type Lang = "en" | "zh";

/** Anything the server renders is held in both languages (W1). */
export interface Bilingual<T> {
  en: T;
  zh: T;
}

export interface QuickCheckState {
  phase: Phase;
  scanInput?: { board: string; text: string; limit: number; version: string; hasImages: boolean; degraded: boolean };
  seq: number;
  draft: string;
  truncated: boolean;
  /**
   * W1: both language renderings of the same judgment, held together. The
   * language toggle picks one — it never re-scans, so it cannot move a
   * verdict. `useQuickCheck` exposes the selected one as `view`.
   */
  views: Bilingual<ScanViewModel> | null;
  lang: Lang;
  statuses: Record<string, PointStatus>;
  confirmedByAnswer: string[];
  /**
   * Every answer attempt this session, grouped by checkpoint. `text` is the
   * full verbatim answer; `span` is the server-verified excerpt that carried
   * the checkpoint (null for attempts that did not confirm it), set on the
   * answer that holds it — which may be an earlier one than the answer that
   * completed the checkpoint (A2 fix round 1, U2a). `lit`: the dots this
   * answer newly lit on the board when it was sent (U2b); absent in a session
   * saved before U2b, which then lists only highlighted answers.
   */
  answers: Record<
    string,
    { questionId: string; text: string; span: string | null; at: string; lit?: string[] }[]
  >;
  /**
   * J3②: sentence anchors for satisfied checkpoints — echoed to the server as
   * previousAssessments on every scan. Scan-derived anchors point into the
   * draft; answer-derived anchors point into the answer (and carry only once
   * the student weaves that sentence into the draft).
   */
  carryAnchors: Record<
    string,
    {
      evidenceQuote: string | null;
      evidenceSentence: string | null;
      contentVersion: string;
      /** F11: the tick stands on this picture, not on a sentence */
      evidenceImageSha?: string;
      /** C photo addendum 1: the tick stands on all of these pictures */
      evidenceImageShas?: string[];
    }
  >;
  /**
   * J5: last failure label per open point (reason_code ?? cause from the
   * latest scan) — relayed to the answer route so the next question can
   * target the actual gap instead of just climbing the ladder.
   */
  targetLabels: Record<string, string>;
  /**
   * Fix round 5, item 2: each checkpoint's own `cause` from the latest scan
   * (never reasonCode ?? cause). Set by SCAN_OK only; null until a scan lands,
   * and in a session saved before this field existed — the route then assumes
   * a coherence cause wherever the scan could have recorded one.
   */
  boardCauses: Record<string, string> | null;
  // Batch 0 / 增补 C: the frame from the CURRENT scan generation, relayed
  // back on /api/answer so an answer is judged against the same project
  // context the scan established. null on a degraded scan; the server
  // re-verifies it against the draft hash before asserting anything.
  projectFrame: ProjectFrame | null;
  /**
   * S2-J3: the (question, answer) run per checkpoint for THIS generation,
   * relayed so the server judges the replies together. Reset on every scan —
   * a new generation is a new account, and carrying old fragments into it
   * would credit work the student has since edited away.
   */
  answersThisGen: Record<string, { questionId: string; text: string }[]>;
  /**
   * S2-J2: this generation's attempt log. The budget (per sub-element) and the
   * fuse (per checkpoint) are DERIVED from it server-side, so there are no
   * counters here to fall out of step. Cleared on every scan — stopping is
   * always "for this round", never a closed gap.
   */
  generationAttempts: {
    checkpointId: string;
    targetSubId: string | null;
    satisfied: boolean;
    litUp: boolean;
  }[];
  /** which sub-element the question now on screen is aimed at */
  activeTargetSubId: string | null;
  /**
   * Checkpoints whose questioning the SERVER stopped for this generation — its
   * per-half budget or its fuse (lib/orchestration.ts). This alone parks a
   * checkpoint (fix round 2, item 9; product owner, 2026-09-25). The client
   * used to park on its own count of three failed answers per checkpoint,
   * which always fired first, so the server's rule never ran: a student who
   * had just lit a half was still sent away on the fourth try.
   */
  stoppedThisGen: string[];
  /**
   * The reason sentence of the attempt that stopped each checkpoint, shown on
   * its parked card before the stop sentence. Kept per checkpoint, because the
   * card can be revisited after other answers have replaced revisePrompt.
   */
  stopRevise: Record<string, Bilingual<string>>;
  questionHistory: QuestionHistory;
  /**
   * Which checkpoint the Fix Next card is on. Stored as an ID, not as
   * rendered strings: the card's name/why/question are read out of the
   * current language's view, so a toggle re-renders them for free.
   */
  activePointId: string | null;
  answerDraft: string;
  confirmation: Bilingual<string> | null;
  revisePrompt: Bilingual<string> | null;
  /** Display-only server feedback, scoped to its point and scan/request sequence. */
  lastAnswerFeedback?: { pointId: string; seq: number; message: Bilingual<string> } | null;
  /**
   * A2 code order, item 11: what the miss card says comes next, from the
   * reply's sameQuestionNext (reviseFollowUpOf). "ladder" when the reply has no
   * such key — every A1 question — and the card is exactly as before.
   */
  reviseFollowUp: ReviseFollowUp;
  /**
   * Which request failed — a key into ui.errors, never the sentence itself:
   * the screen renders it in the language on screen NOW. A sentence picked at
   * dispatch time stayed in the page's first language after a toggle (a failed
   * scan in the Chinese screen said "The scan did not come back").
   */
  error: RequestFailure | null;
  /**
   * S2-P2: where the running scan was fired from. The Summary is a workbench
   * now — Final scan there scans the draft box in place and the Summary
   * refreshes under it, so the same SCAN_* cycle has to land back where it
   * started instead of always returning to the checklist.
   */
  scanOrigin: "input" | "summary";
  /**
   * Fix round 3: the answer request in flight — the checkpoint, question and
   * targeted half it was sent for, recorded at ANSWER_START from the same state
   * its request body was built from. ANSWER_OK files the attempt under THIS,
   * never under whatever is on screen when the reply lands: the student may
   * have moved to another checkpoint meanwhile, and the wrong question was then
   * marked asked and sent to the model, later, as this answer's question.
   */
  answerInFlight: { seq: number; pointId: string; questionId: string; targetSubId: string | null } | null;
  /**
   * The BOARD's graded sub-element state, per checkpoint — the one world state
   * every consumer reads (see lib/subdisplay.ts). Language-independent, so a
   * toggle cannot touch it. Reset by a scan, upgraded by answers.
   */
  boardSubElements: Record<string, Record<string, "present" | "absent" | "unclear">>;
  /**
   * 修四: which answers have been placed into the draft this generation.
   * "Inserted." used to be a two-second flash inside the component, so
   * inserting a second answer re-rendered the first one's label back to
   * "Insert into draft" — a tester read that as "did the earlier ones get
   * dropped?" and had to re-scan to find out. The insertion always worked;
   * what was missing was a record of it that outlives a re-render.
   */
  insertedAnswers: string[];
  /**
   * A2 fix round 2, V2: the text the last scan read (the draft cut where the
   * route cuts it), for the result page's picture line (lib/pointer.ts). The
   * official layer's own, never the teacher layer's. A session saved before it
   * has none, and shows no line.
   */
  scannedText?: string;
  /** first full-scan satisfied count, kept for a later Before/After read */
  firstScanCount: number | null;
  /** visible re-scan feedback: what a fresh explicit scan changed */
  delta: { newlyComplete: string[]; downgraded: string[] } | null;
  /**
   * Round 4 (D4, D5): the teacher layer, in its own block. Never inside a
   * ChecklistRowVM (an official answer replaces its whole row). Counted only
   * in the teacher layer's own blue bar (fix round F5) — never in the official
   * progress, the all-clear test, priority or the map — and never read by an
   * official request (see lib/answer-request.ts).
   */
  teacher: TeacherSlice;
  /**
   * F8 (PRD 4.3): the one question of a short draft has been answered and its answer put
   * into the draft. Cleared by a full scan, so a later short draft gets one question again.
   */
  lowInfoAsked: boolean;
}

export const initialState: QuickCheckState = {
  phase: "input",
  seq: 0,
  draft: "",
  truncated: false,
  views: null,
  lang: "en",
  statuses: {},
  confirmedByAnswer: [],
  answers: {},
  carryAnchors: {},
  targetLabels: {},
  boardCauses: null,
  projectFrame: null,
  answersThisGen: {},
  generationAttempts: [],
  activeTargetSubId: null,
  stoppedThisGen: [],
  stopRevise: {},
  questionHistory: { askedIds: [], timesTargeted: {} },
  activePointId: null,
  answerDraft: "",
  confirmation: null,
  revisePrompt: null,
  reviseFollowUp: "ladder",
  error: null,
  scanOrigin: "input",
  answerInFlight: null,
  boardSubElements: {},
  insertedAnswers: [],
  firstScanCount: null,
  delta: null,
  teacher: initialTeacher,
  lowInfoAsked: false,
};

/** The two failures the screen reports in its own words (content/ui*.json › errors). */
export type RequestFailure = "scan_failed" | "answer_failed" | "answer_unavailable";

export type Action =
  | { type: "SET_DRAFT"; draft: string; truncated: boolean }
  /** F8: the short draft's one answer, already put at the end of the draft (lib/low-info.ts) */
  | { type: "LOW_INFO_SEND"; draft: string; truncated: boolean; questionId: string }
  | { type: "SCAN_START"; seq: number; /** the text this scan sends (the teacher judges it once the scan lands) */ text?: string }
  | { type: "SCAN_OK"; seq: number; response: AnalyzeResponse; scannedText?: string; scanInput?: QuickCheckState["scanInput"] }
  | { type: "SCAN_FAIL"; seq: number }
  | { type: "SET_ANSWER_DRAFT"; text: string }
  | { type: "ANSWER_START"; seq: number }
  | { type: "ANSWER_OK"; seq: number; response: AnswerResponse; answerText: string }
  | { type: "ANSWER_FAIL"; seq: number }
  | { type: "ACK_CONFIRM" }
  | { type: "ACK_REVISE" }
  | { type: "CHOOSE_GAP"; pointId: string }
  | { type: "SKIP_POINT"; pointId: string }
  | { type: "SET_LANG"; lang: Lang }
  | { type: "OPEN_SUBMIT" }
  | { type: "CLOSE_SUBMIT" }
  | { type: "MARK_INSERTED"; key: string }
  | { type: "EDIT_DRAFT" }
  | { type: "RESET" }
  | { type: "RESTORE"; state: QuickCheckState }
  // round 4: the teacher layer's own cycle, with its own sequence numbers
  | { type: "TEACHER_SET_TASK"; taskId: string | null; answersOnly?: boolean }
  | { type: "TEACHER_START"; seq: number }
  | { type: "TEACHER_OK"; seq: number; taskId: string; response: TeacherResponse }
  | { type: "TEACHER_FAIL"; seq: number }
  | { type: "TEACHER_ANSWER_START"; seq: number; itemId: string }
  | { type: "TEACHER_ANSWER_OK"; seq: number; itemId: string; text: string; response: TeacherResponse; lang?: Lang }
  | { type: "TEACHER_ANSWER_FAIL"; seq: number; itemId: string };

/** Monotonic upgrade: satisfied never silently reverts. */
function applyStatus(current: PointStatus | undefined, next: PointStatus): PointStatus {
  if (current === "satisfied" && next !== "satisfied") return "satisfied";
  return next;
}

/** Apply one transformation to both language renderings (W1). */
function mapViews(
  views: Bilingual<ScanViewModel>,
  fn: (v: ScanViewModel, lang: Lang) => ScanViewModel
): Bilingual<ScanViewModel> {
  return { en: fn(views.en, "en"), zh: fn(views.zh, "zh") };
}

/**
 * The Fix Next card, read out of a view. Derived rather than stored, so a
 * language toggle needs no server round-trip and no state migration.
 */
export function activeFrom(
  view: ScanViewModel | null,
  activePointId: string | null
): { priority: ScanViewModel["priority"]; question: ScanViewModel["question"] } {
  const row = activePointId
    ? view?.rows.find((r) => r.pointId === activePointId) ?? null
    : null;
  if (!row) return { priority: null, question: null };
  return {
    priority: {
      pointId: row.pointId,
      name: row.name,
      why: row.why,
      estimatedMinutes: row.estimatedMinutes,
    },
    question: row.question
      ? {
          id: row.question.id,
          pointId: row.pointId,
          text: row.question.text,
          inAnswer: row.question.inAnswer,
        }
      : null,
  };
}

export function reducer(state: QuickCheckState, action: Action): QuickCheckState {
  switch (action.type) {
    case "SET_DRAFT":
      return { ...state, draft: action.draft, truncated: action.truncated };

    case "LOW_INFO_SEND":
      // Not an answer attempt: the words are in the draft now, and the scan that follows
      // judges them there. answers, attempts and statuses are left alone.
      return {
        ...state,
        draft: action.draft,
        truncated: action.truncated,
        answerDraft: "",
        lowInfoAsked: true,
        questionHistory: {
          ...state.questionHistory,
          askedIds: state.questionHistory.askedIds.includes(action.questionId)
            ? state.questionHistory.askedIds
            : [...state.questionHistory.askedIds, action.questionId],
        },
      };

    case "SCAN_START":
      return {
        ...state,
        phase: "scanning",
        seq: action.seq,
        error: null,
        confirmation: null,
        revisePrompt: null,
        lastAnswerFeedback: null,
        scanOrigin: state.phase === "submitReport" ? "summary" : "input",
        // 10.2: a new scan voids the old teacher result (and drops any reply
        // still in flight). The text it sends is what the teacher request
        // will judge once this scan lands — never the live draft.
        teacher: {
          ...state.teacher,
          pendingText: action.text ?? state.draft,
          ...(state.teacher.taskId
            ? { status: "pending" as const, items: {}, seq: state.teacher.seq + 1 }
            : {}),
        },
      };

    case "SET_LANG":
      // W1: a pure re-render. Statuses, anchors, answers and the active
      // checkpoint are untouched — the toggle picks a rendering, and a
      // rendering cannot be a judgment. No delta strip either: nothing
      // changed about the work.
      return { ...state, lang: action.lang };

    case "SCAN_OK": {
      if (action.seq !== state.seq) return state; // stale response — dropped
      const { result, views } = action.response;
      const view = views[state.lang];

      // The server already applied skip + sentence-anchored carry (J3②) —
      // its statuses are authoritative. The client's job is the visible
      // delta: what this explicit scan changed, downgrades included.
      const isRescan = state.views !== null;
      const nextStatuses: Record<string, PointStatus> = {};
      const downgraded: string[] = [];
      const newlyComplete: string[] = [];
      for (const row of view.rows) {
        const prev = state.statuses[row.pointId];
        if (prev === "satisfied" && row.status !== "satisfied") downgraded.push(row.pointId);
        if (prev !== "satisfied" && row.status === "satisfied") newlyComplete.push(row.pointId);
        nextStatuses[row.pointId] = row.status;
      }

      // Rebuild the sentence anchors from this scan's assessments. Anchors
      // that did not carry (answer sentence not yet woven in) drop with their
      // row — that downgrade is visible above.
      const carryAnchors: QuickCheckState["carryAnchors"] = {};
      const targetLabels: QuickCheckState["targetLabels"] = {};
      const boardCauses: Record<string, string> = {};
      // A scan re-judges the whole draft, so it REPLACES the board rather than
      // merging into it — the same rule the dots follow, and the only place a
      // half is allowed to go dark.
      const board: QuickCheckState["boardSubElements"] = {};
      for (const a of result.assessments) {
        board[a.pointId] = { ...(a.subElements ?? {}) };
        if (a.cause) boardCauses[a.pointId] = a.cause;
        if (a.status === "satisfied") {
          carryAnchors[a.pointId] = {
            evidenceQuote: a.evidenceQuote,
            evidenceSentence: a.evidenceSentence,
            contentVersion: result.contentVersion,
            ...(a.evidenceImage ? { evidenceImageSha: a.evidenceImage.sha256 } : {}),
            ...(a.evidenceImages?.length ? { evidenceImageShas: a.evidenceImages.map((i) => i.sha256) } : {}),
          };
        } else {
          const label = a.reasonCode ?? a.cause;
          if (label) targetLabels[a.pointId] = label;
        }
      }

      // A2 fix round 2, V2: SCAN_OK without the text keeps none (as an old session)
      const { scannedText: _previous, scanInput: _previousInput, ...rest } = state;
      void _previousInput;
      void _previous;
      return {
        ...rest,
        ...(action.scanInput ? { scanInput: action.scanInput } : {}),
        ...(action.scannedText !== undefined ? { scannedText: action.scannedText } : {}),
        phase: state.scanOrigin === "summary" ? "submitReport" : "reviewing",
        views,
        // F8: a full scan ends the short-draft turn; a short one keeps "already asked"
        lowInfoAsked: result.mode === "full" ? false : state.lowInfoAsked,
        statuses: nextStatuses,
        carryAnchors,
        targetLabels,
        boardCauses,
        projectFrame: result.projectFrame ?? null,
        // a fresh scan opens a new generation: the server's budget and fuse
        // start over, so nothing stays parked
        answersThisGen: {},
        generationAttempts: [],
        activeTargetSubId: null,
        stoppedThisGen: [],
        stopRevise: {},
        boardSubElements: board,
        insertedAnswers: [],
        activePointId: view.priority?.pointId ?? null,
        answerDraft: "",
        firstScanCount:
          state.firstScanCount === null && result.mode === "full"
            ? view.satisfiedCount
            : state.firstScanCount,
        delta:
          isRescan && (newlyComplete.length > 0 || downgraded.length > 0)
            ? { newlyComplete, downgraded }
            : null,
        // The teacher judges the text this scan judged. "idle" hands it to the
        // hook, which sends the teacher request now that the official result
        // is in (never alongside it). A new generation: answer-lit ticks and
        // the per-item answer budget start over; the answer log stays.
        teacher: {
          ...state.teacher,
          scannedText: state.teacher.pendingText ?? state.draft,
          pendingText: null,
          status: "idle",
          items: {},
          seq: state.teacher.seq + 1,
          // Persona fix round 2026-11-27, item 1: a pack judged from answers only confirms
          // nothing from the draft, so a scan must not end what the answers confirmed
          litByAnswer: state.teacher.answersOnly ? state.teacher.litByAnswer : {},
          failedThisGen: {},
          answerSeq: state.teacher.answerSeq + 1,
          answerPending: null,
          answerFailed: null,
          answerNotConfirmed: null,
          answerHint: null,
        },
      };
    }

    case "SCAN_FAIL":
      if (action.seq !== state.seq) return state;
      // Back to wherever the scan was fired from — a failed scan from the
      // Summary must not throw away the workbench the student was editing in.
      return {
        ...state,
        phase: state.scanOrigin === "summary" ? "submitReport" : "input",
        error: "scan_failed",
        // the board on screen is still the last landed scan's: re-request the
        // teacher result for that same text (usually a client-cache hit)
        teacher: {
          ...state.teacher,
          pendingText: null,
          ...(state.teacher.status === "pending" ? { status: "idle" as const } : {}),
        },
      };

    case "SET_ANSWER_DRAFT":
      return { ...state, answerDraft: action.text };

    case "ANSWER_START": {
      // fix round 3: what this answer is for, read from the state its request body was built from
      const sentFor = activeFrom(state.views?.[state.lang] ?? null, state.activePointId);
      return {
        ...state,
        phase: "verifying",
        seq: action.seq,
        error: null,
        answerInFlight: {
          seq: action.seq,
          pointId: sentFor.priority?.pointId ?? "",
          questionId: sentFor.question?.id ?? "",
          targetSubId: state.activeTargetSubId,
        },
      };
    }

    case "ANSWER_OK": {
      if (action.seq !== state.seq) return state;
      const r = action.response;
      if (r.degraded) {
        return { ...state, phase: state.phase === "submitReport" ? "submitReport" : "reviewing", error: "answer_unavailable", answerInFlight: null };
      }
      // fix round 3: filed under the question this answer was SENT for — the one
      // on screen now may be another checkpoint's, if the student moved on
      const sent = state.answerInFlight?.seq === action.seq ? state.answerInFlight : null;
      const questionId =
        sent?.questionId ?? activeFrom(state.views?.[state.lang] ?? null, state.activePointId).question?.id ?? "";
      const asked = new Set(state.questionHistory.askedIds);
      if (questionId) asked.add(questionId);
      // timesTargeted counts ANSWER ATTEMPTS (failed ones included) — the
      // question index for a point is exactly this counter, so a miss makes
      // the next question for the same point sharper. Pure re-renders never
      // pass through here and never advance.
      const times = { ...state.questionHistory.timesTargeted };
      times[r.pointId] = (times[r.pointId] ?? 0) + 1;
      const questionHistory = {
        askedIds: [...asked],
        timesTargeted: times,
      };

      // Verbatim answer log for the submit read — every attempt, the
      // student's own words, never rewritten. The verified span records
      // WHICH sentences carried the checkpoint (the green part).
      // A2 fix round 1, U2b: `lit` is what this answer newly lit — reported
      // present here and not yet lit on the board before this merge (the
      // measure fuse_newly_lit_only uses), so the Summary can offer an answer
      // that confirmed a part without carrying the whole checkpoint.
      const boardBefore = state.boardSubElements[r.pointId] ?? {};
      const lit = Object.entries(r.subElements ?? {})
        .filter(([id, v]) => v === "present" && boardBefore[id] !== "present")
        .map(([id]) => id);
      const own: QuickCheckState["answers"][string] = [
        ...(state.answers[r.pointId] ?? []),
        { questionId, text: action.answerText, span: null, at: new Date().toISOString(), lit },
      ];
      // A2 fix round 1, U2a: the highlight goes on the answer that holds the
      // quote. The judge reads a checkpoint's answers together, so the quote
      // may come from an earlier one, and the server takes its carry anchor
      // from that answer (newest first, app/api/answer/route.ts): a student
      // who inserts the highlighted answer must keep the tick on the next scan.
      const quote = r.updatedRow?.en.evidenceQuote ?? null;
      if (quote) {
        const needle = normalizeForSpan(quote);
        let holder = own.length - 1;
        for (let i = own.length - 1; i >= 0; i--) {
          if (needle && normalizeForSpan(own[i].text).includes(needle)) {
            holder = i;
            break;
          }
        }
        own[holder] = { ...own[holder], span: quote };
      }
      const answers = { ...state.answers, [r.pointId]: own };

      // The board takes the answer as an INPUT to the merge, never as the world
      // (lib/subdisplay.ts). This is the single store the dots, the sentences
      // and question targeting all read.
      const nextBoard = {
        ...state.boardSubElements,
        [r.pointId]: mergeStates(
          state.boardSubElements[r.pointId] ?? {},
          r.subElements ?? {}
        ),
      };

      // Both languages get the same structural update — the replacement row
      // and the newly selected question, each in its own wording (W1).
      const applyAnswer = (v: ScanViewModel, lang: Lang): ScanViewModel => {
        const next = r.next[lang];
        const rows = v.rows.map((row) => {
          let out =
            row.pointId === r.pointId && r.updatedRow ? r.updatedRow[lang] : row;
          // A2 fix round 2, V9 (R30): the answer route's complete row carries no
          // defined halves, and the Summary names an earlier answer's lit dots
          // from them (lib/submit.ts); a completing verdict that leaves the
          // earlier dot unmentioned would drop that answer. Keep the scan's.
          if (out !== row && (out.subElementsDefined ?? []).length === 0 && (row.subElementsDefined ?? []).length > 0) {
            out = { ...out, subElementsDefined: row.subElementsDefined };
          }
          // S2-P1 defect fix: the marks follow EVERY answer, not only one that
          // carried the whole checkpoint. Before this, a partial answer printed
          // "This answer confirms: X" beside a mark that stayed hollow.
          // Monotonic within the generation — see lib/subdisplay.ts.
          if (out.pointId === r.pointId) {
            out = {
              ...out,
              subElements: mergeSubElementRows(
                out.subElements,
                r.subElementRows?.[lang] ?? []
              ),
            };
          }
          // 残留 B: every open row takes the selector's CURRENT question, not
          // the one the scan left on it. A row that keeps stock the selector
          // has moved past is how "work on a different checkpoint" re-served a
          // question this session had already asked.
          const fresh = r.refreshedQuestions?.[lang]?.[out.pointId];
          if (fresh) {
            out = { ...out, question: fresh };
          } else if (next.question && out.pointId === next.question.pointId) {
            out = {
              ...out,
              question: {
                id: next.question.id,
                text: next.question.text,
                inAnswer: next.question.inAnswer,
              },
            };
          }
          return out;
        });
        return {
          ...v,
          rows,
          satisfiedCount: rows.filter((row) => row.status === "satisfied").length,
        };
      };

      // S2-J2: every attempt joins the log, satisfied or not. A satisfied one
      // charges no budget, but it still ends the checkpoint's dead streak and
      // still counts as having asked about its sub-element — coverage is about
      // what was asked, the budget about what misfired.
      const generationAttempts = [
        ...state.generationAttempts,
        {
          checkpointId: r.pointId,
          targetSubId: sent ? sent.targetSubId : state.activeTargetSubId,
          satisfied: r.status === "satisfied",
          // "Lit up" = a half turned present on this attempt, which resets the
          // dead streak: fatigue comes from misfiring in a row, not from
          // answering. A board with orchestration.fuse_newly_lit_only sends its
          // own (only a dot the board did not already show counts; A2 code
          // order, item 10); without it, derived as before.
          litUp: r.litUp ?? Object.values(r.subElements ?? {}).some((v) => v === "present"),
        },
      ];
      const activeTargetSubId = r.nextTargetSubId ?? null;
      const stoppedThisGen = r.stopped
        ? [...new Set([...state.stoppedThisGen, r.pointId])]
        : state.stoppedThisGen;
      // A snapshot saved before fix round 2 has no stopRevise.
      const stopRevise =
        r.stopped && r.revisePrompt
          ? { ...(state.stopRevise ?? {}), [r.pointId]: r.revisePrompt }
          : state.stopRevise ?? {};

      if (r.status === "satisfied") {
        const statuses = {
          ...state.statuses,
          [r.pointId]: applyStatus(state.statuses[r.pointId], "satisfied"),
        };
        // J3②: remember where this ✅ was earned — the answer's sentence.
        const carryAnchors = r.carryAnchor
          ? { ...state.carryAnchors, [r.pointId]: r.carryAnchor }
          : state.carryAnchors;
        return {
          ...state,
          phase: "confirmed",
          lastAnswerFeedback: null,
          statuses,
          carryAnchors,
          views: state.views ? mapViews(state.views, applyAnswer) : null,
          confirmation: r.confirmation,
          questionHistory,
          answers,
          generationAttempts,
          boardSubElements: nextBoard,
          activeTargetSubId,
          stoppedThisGen,
          confirmedByAnswer: state.confirmedByAnswer.includes(r.pointId)
            ? state.confirmedByAnswer
            : [...state.confirmedByAnswer, r.pointId],
          // continuation computed server-side; applied on ACK
          activePointId: r.next.en.priority?.pointId ?? null,
          answerDraft: "",
          delta: null,
          answerInFlight: null,
        };
      }

      return {
        ...state,
        phase: "revise",
        revisePrompt: r.revisePrompt,
        lastAnswerFeedback: r.revisePrompt ? { pointId: r.pointId, seq: action.seq, message: r.revisePrompt } : null,
        reviseFollowUp: reviseFollowUpOf(r, questionId),
        questionHistory,
        answers,
        generationAttempts,
        boardSubElements: nextBoard,
        activeTargetSubId,
        stoppedThisGen,
        stopRevise,
        answersThisGen: {
          ...state.answersThisGen,
          [r.pointId]: [
            ...(state.answersThisGen[r.pointId] ?? []),
            {
              questionId,
              text: action.answerText,
            },
          ],
        },
        views: state.views ? mapViews(state.views, applyAnswer) : null,
        // the same point stays in focus with its next, sharper question
        activePointId: r.next.en.priority?.pointId ?? state.activePointId,
        answerDraft: "",
        delta: null,
        answerInFlight: null,
      };
    }

    case "ANSWER_FAIL":
      if (action.seq !== state.seq) return state;
      return { ...state, phase: "reviewing", error: "answer_failed", answerInFlight: null };

    case "ACK_CONFIRM":
      return { ...state, phase: "reviewing", confirmation: null };

    case "ACK_REVISE":
      return { ...state, phase: "reviewing", revisePrompt: null };

    case "CHOOSE_GAP": {
      // F9: the refusal comes FIRST and returns the state untouched — phase
      // and confirmation included. A completed checkpoint is not a target: the
      // map used to offer one, and a persona tester read being sent back to a
      // question they had answered as the tool undoing their work.
      const row = state.views?.[state.lang].rows.find((r) => r.pointId === action.pointId);
      if (!row) return state;
      if ((state.statuses[action.pointId] ?? row.status) === "satisfied") return state;
      return {
        ...state,
        // F10: leaving for another checkpoint takes the confirmation panel
        // down with it, instead of stranding a green panel above the question.
        ...(state.phase === "confirmed" ? { phase: "reviewing" as const, confirmation: null } : {}),
        activePointId: action.pointId,
        answerDraft: "",
      };
    }

    case "SKIP_POINT": {
      const current = state.statuses[action.pointId];
      if (current === "satisfied") return state;
      const statuses = { ...state.statuses, [action.pointId]: "skipped" as const };
      const views = state.views
        ? mapViews(state.views, (v) => ({
            ...v,
            rows: v.rows.map((row) =>
              row.pointId === action.pointId
                ? {
                    ...row,
                    status: "skipped" as const,
                    // each language labels it in its own words
                    statusLabel: v.statusLabels["skipped"] ?? row.statusLabel,
                  }
                : row
            ),
          }))
        : null;
      // Move the spotlight off the skipped point: highest-weight open row
      // (weightOrder ships in the VM; the server recomputes authoritatively
      // on the next round-trip).
      const currentView = views?.[state.lang];
      const order = currentView?.weightOrder ?? [];
      const openRows = currentView?.rows.filter(
        (r) => r.status !== "satisfied" && r.status !== "skipped"
      );
      const nextRow =
        openRows
          ?.slice()
          .sort((a, b) => order.indexOf(a.pointId) - order.indexOf(b.pointId))[0] ??
        openRows?.[0];
      return {
        ...state,
        statuses,
        views,
        activePointId: nextRow?.pointId ?? null,
      };
    }

    case "OPEN_SUBMIT":
      return { ...state, phase: "submitReport" };

    case "CLOSE_SUBMIT":
      // fix round 3: Back during a scan fired from the Summary abandons that
      // scan. Its reply is stale from here — no request carries this seq
      // (invariant 4) — so it can neither move the board nor pull the student
      // back into the Summary; and the teacher block, which only a scan's own
      // reply used to settle, is settled the way a failed scan settles it, so
      // it asks again for the board on screen instead of "checking" for good.
      if (state.phase === "scanning") {
        return {
          ...state,
          phase: "reviewing",
          seq: -1,
          teacher: {
            ...state.teacher,
            pendingText: null,
            ...(state.teacher.status === "pending" ? { status: "idle" as const } : {}),
          },
        };
      }
      return { ...state, phase: "reviewing" };

    // P2: the Summary's closing action — back to the prefilled input with the
    // weave-your-answers-in guidance up top.
    case "MARK_INSERTED":
      return state.insertedAnswers.includes(action.key)
        ? state
        : { ...state, insertedAnswers: [...state.insertedAnswers, action.key] };

    case "EDIT_DRAFT":
      // 修一 (persona test, 2026-08-10). This used to return to the paste
      // screen — the entry point S2-P2 abolished. The draft was in fact still
      // there and prefilled (measured), but sending a student back to the
      // screen they started on reads as "where did my work go", and one tester
      // said so in exactly those words. The workbench is the single editing
      // surface now: the draft is in the box, the answers are beside it, and
      // the scan happens in place. No student should reach an editing state by
      // a route that shows them less than that one does.
      return { ...state, phase: "submitReport", error: null };

    // ── round 4: the teacher layer ──────────────────────────────────────────
    // None of these touches an official field: statuses, views, answers,
    // priority, delta and the scan seq are the official judgment's alone.

    case "TEACHER_SET_TASK": {
      if (action.taskId === state.teacher.taskId) {
        // the same task: only its answers-only flag may need setting (a restored session)
        const flag = action.answersOnly === true;
        return (state.teacher.answersOnly ?? false) === flag ? state : { ...state, teacher: { ...state.teacher, answersOnly: flag } };
      }
      // 10.1: changing teacher re-sends only the teacher request — the
      // official result stays and nothing is re-scanned. Addendum 三.6: the
      // teacher answers belonged to the old task's items, so they go.
      return {
        ...state,
        teacher: {
          ...initialTeacher,
          taskId: action.taskId,
          answersOnly: action.answersOnly === true,
          scannedText: state.teacher.scannedText,
          pendingText: state.teacher.pendingText,
          seq: state.teacher.seq + 1,
          answerSeq: state.teacher.answerSeq + 1,
          // the three-try budget belongs to the scan generation, not the
          // selection: switching away and back must not reset it (item ids are
          // namespaced by task, so another task's items never collide)
          failedThisGen: state.teacher.failedThisGen,
          status: action.taskId && state.phase === "scanning" ? "pending" : "idle",
        },
      };
    }

    case "TEACHER_START":
      if (!state.teacher.taskId) return state;
      return { ...state, teacher: { ...state.teacher, seq: action.seq, status: "checking" } };

    case "TEACHER_OK": {
      if (action.seq !== state.teacher.seq || action.taskId !== state.teacher.taskId) return state;
      const items: Record<string, "met" | "not_met"> = {};
      for (const it of action.response.items) items[it.itemId] = it.status;
      return { ...state, teacher: { ...state.teacher, status: action.response.state, items } };
    }

    case "TEACHER_FAIL":
      if (action.seq !== state.teacher.seq) return state;
      return { ...state, teacher: { ...state.teacher, status: "unavailable", items: {} } };

    case "TEACHER_ANSWER_START":
      // one teacher answer at a time: a second start would make the first
      // reply stale and leave its item with no tick, no C31 and no C33
      if (state.teacher.answerPending !== null) return state;
      return {
        ...state,
        // F10 — the declared exception to "a teacher action moves no official
        // field": the confirmation panel is display, not judgment. Answering a
        // teacher question while a green panel sits at the top left that panel
        // stranded above the row being worked on. No status, view, priority or
        // answer log is touched.
        ...(state.phase === "confirmed" ? { phase: "reviewing" as const, confirmation: null } : {}),
        teacher: {
          ...state.teacher,
          answerSeq: action.seq,
          answerPending: action.itemId,
          answerFailed: null,
          answerNotConfirmed: null,
          answerHint: null,
        },
      };

    case "TEACHER_ANSWER_OK": {
      if (action.seq !== state.teacher.answerSeq) return state;
      const t = state.teacher;
      const r = action.response;
      const item = r.items.find((i) => i.itemId === action.itemId);
      // Anything but a judgment (unavailable, no_pack) is a failed request:
      // C33, and it does not use up one of the three tries (addendum 三.5).
      if ((r.state !== "judged" && r.state !== "mock") || !item) {
        return { ...state, teacher: { ...t, answerPending: null, answerFailed: action.itemId } };
      }
      const log = [
        ...(t.answers[action.itemId] ?? []),
        { text: action.text, status: item.status, evidence: item.evidence, at: new Date().toISOString() },
      ];
      if (item.status === "met") {
        // Lit until the next scan, which judges the draft again: an answer
        // shows it was said, inserting it puts it in the draft.
        return {
          ...state,
          teacher: {
            ...t,
            answerPending: null,
            answers: { ...t.answers, [action.itemId]: log },
            litByAnswer: { ...t.litByAnswer, [action.itemId]: item.evidence ?? action.text.trim() },
          },
        };
      }
      return {
        ...state,
        teacher: {
          ...t,
          answerPending: null,
          answerNotConfirmed: action.itemId,
          // T1: what the server says is still missing for this miss (the product
          // owner's own parts in a fixed frame, T1 addendum 4), if it named any
          answerHint: r.hint ? { itemId: action.itemId, text: r.hint, lang: action.lang ?? "en" } : null,
          answers: { ...t.answers, [action.itemId]: log },
          failedThisGen: { ...t.failedThisGen, [action.itemId]: (t.failedThisGen[action.itemId] ?? 0) + 1 },
        },
      };
    }

    case "TEACHER_ANSWER_FAIL":
      if (action.seq !== state.teacher.answerSeq) return state;
      return { ...state, teacher: { ...state.teacher, answerPending: null, answerFailed: action.itemId } };


    case "RESET":
      // F10: the language is the student's choice about the interface, not
      // part of the work. Starting over in Chinese used to throw them back to
      // English.
      return { ...initialState, lang: state.lang };

    case "RESTORE":
      return action.state;

    default:
      return state;
  }
}

/**
 * Checkpoints parked in this generation: stopped by the server and still not
 * satisfied. Derived, never a PointStatus.
 */
/**
 * What the student chose, for the next scan's request (A2 fix round 3, R52): the
 * rows they skipped. Read from the statuses, the one place SKIP_POINT writes, so
 * a skipped row stays skipped across a re-scan, as the skip dialog says.
 */
export function knownStatusesOf(statuses: Record<string, PointStatus>): Record<string, PointStatus> {
  return Object.fromEntries(Object.entries(statuses).filter(([, s]) => s === "skipped"));
}

export function parkedPointIds(state: QuickCheckState): Set<string> {
  return new Set(state.stoppedThisGen.filter((id) => state.statuses[id] !== "satisfied"));
}

export function lastAnswerFeedbackFor(state: QuickCheckState, pointId: string): Bilingual<string> | null {
  const feedback = state.lastAnswerFeedback;
  return !state.error && feedback?.seq === state.seq && feedback.pointId === pointId ? feedback.message : null;
}

/**
 * What the miss card says comes next (A2 code order, item 11):
 *   "ladder"         the reply has no sameQuestionNext (a question without
 *                    parts, every A1 one): the note and button as before;
 *   "same_question"  a hint was shown and the next card is this question again;
 *   "next_question"  no hint, and the next card is still this checkpoint, not
 *                    stopped, with a different question;
 *   "none"           no hint, and none of that holds: no note.
 */
export type ReviseFollowUp = "ladder" | "same_question" | "next_question" | "none";

export function reviseFollowUpOf(r: AnswerResponse, answeredQuestionId: string): ReviseFollowUp {
  if (r.sameQuestionNext === undefined) return "ladder";
  if (r.sameQuestionNext) return "same_question";
  // the question the card will show is the refreshed one when there is one (applyAnswer)
  const next = r.refreshedQuestions?.en?.[r.pointId] ?? r.next.en.question;
  const stillHere = r.next.en.priority?.pointId === r.pointId && !r.stopped;
  return stillHere && next != null && next.id !== answeredQuestionId ? "next_question" : "none";
}

/** The miss card's note and button for a follow-up, in the screen's language. */
export function reviseCardCopy(
  followUp: ReviseFollowUp,
  revise: { ladder_note: string; try_next: string; same_question_note: string; try_again: string; next_question_note: string }
): { note: string | null; button: string } {
  switch (followUp) {
    case "ladder":
      return { note: revise.ladder_note, button: revise.try_next };
    case "same_question":
      return { note: revise.same_question_note, button: revise.try_again };
    case "next_question":
      return { note: revise.next_question_note, button: revise.try_next };
    case "none":
      return { note: null, button: revise.try_next };
  }
}

/**
 * The official /api/answer body for the checkpoint now in focus — the exact
 * function submitAnswer sends. It reads official fields only and hands them to
 * buildOfficialAnswerBody, whose input type cannot carry the teacher block.
 */
/**
 * J3②: the satisfied checkpoints' sentence anchors, echoed to the server on a
 * scan as previousAssessments — the server decides carry. Exported so a test
 * can check carry through the request the page actually sends.
 */
export function previousAssessmentsOf(state: Pick<QuickCheckState, "carryAnchors" | "statuses">) {
  return Object.entries(state.carryAnchors)
    .filter(([id]) => state.statuses[id] === "satisfied")
    .map(([pointId, a]) => ({
      pointId,
      status: "satisfied" as const,
      evidenceQuote: a.evidenceQuote,
      evidenceSentence: a.evidenceSentence,
      contentVersion: a.contentVersion,
      ...(a.evidenceImageSha ? { evidenceImageSha: a.evidenceImageSha } : {}),
      ...(a.evidenceImageShas?.length ? { evidenceImageShas: a.evidenceImageShas } : {}),
    }));
}

export function officialAnswerBody(state: QuickCheckState, criterionId: string, mock: boolean, images?: AnswerImage[]) {
  const active = activeFrom(state.views?.[state.lang] ?? null, state.activePointId);
  const pointId = active.priority?.pointId ?? "";
  return buildOfficialAnswerBody({
    criterionId,
    pointId,
    questionId: active.question?.id ?? "",
    answer: state.answerDraft,
    draftText: state.draft,
    knownStatuses: state.statuses,
    targetLabels: state.targetLabels,
    boardCauses: state.boardCauses ?? null,
    projectFrame: state.projectFrame,
    priorAnswers: state.answersThisGen[pointId] ?? [],
    generationAttempts: state.generationAttempts,
    targetSubId: state.activeTargetSubId,
    boardSubElements: state.boardSubElements,
    questionHistory: state.questionHistory,
    lang: state.lang,
    mock,
    ...(images ? { images } : {}),
  });
}

// ---------------------------------------------------------------------------
// sessionStorage persistence (versioned; mismatch = start fresh)
// ---------------------------------------------------------------------------

// v4: W1 made the view bilingual and the active checkpoint an id — a v3
// snapshot restores into a shape this code no longer speaks, so it is dropped.
const STORAGE_KEY = "edubridge.quickcheck.v4";

/**
 * Each board keeps its own session (A2 code order, item 2): its draft, answers,
 * marks. The default board keeps the
 * key it always had, so an A1 tab open across the deploy restores as before;
 * every other board gets "<key>:<board>".
 */
export function sessionKeyFor(board: string, scope?: BrowserScope): string {
  return scopedKey(board === DEFAULT_BOARD ? STORAGE_KEY : `${STORAGE_KEY}:${board}`, scope);
}

// J3① client layer: same full request state → replay the same response
// without a network round-trip. This is the durable half of the same-text
// guarantee (the server's raw-verdict LRU is per-instance best-effort).
const SCAN_CACHE_KEY = "edubridge.scancache.v1";
const SCAN_CACHE_MAX = 6;

// Round 4: the teacher reply has its own cache key, and an "unavailable"
// reply is never stored, as a degraded scan is not (A2 fix round 3, R51).
// The selection has its own key too, in sessionStorage, never
// localStorage — the session stays in this browser's sessionStorage, which a
// reopened or duplicated tab brings back (A2 fix round 2, V6: the footer says
// it is kept in this browser).
const TEACHER_CACHE_KEY = "edubridge.teachercache.v1";
export const SELECTION_KEY = "edubridge.selection.v1";

function readScanCache(scope?: BrowserScope): { key: string; response: AnalyzeResponse }[] {
  try {
    const raw = sessionStorage.getItem(scopedKey(SCAN_CACHE_KEY, scope));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function cachedScan(key: string, scope?: BrowserScope): AnalyzeResponse | null {
  return readScanCache(scope).find((e) => e.key === key)?.response ?? null;
}

function storeScan(key: string, response: AnalyzeResponse, scope?: BrowserScope) {
  try {
    const entries = readScanCache(scope).filter((e) => e.key !== key);
    entries.push({ key, response });
    while (entries.length > SCAN_CACHE_MAX) entries.shift();
    sessionStorage.setItem(scopedKey(SCAN_CACHE_KEY, scope), JSON.stringify(entries));
  } catch {
    // quota exceeded or unavailable — caching is best-effort
  }
}

function readTeacherCache(scope?: BrowserScope): { key: string; response: TeacherResponse }[] {
  try {
    const raw = sessionStorage.getItem(scopedKey(TEACHER_CACHE_KEY, scope));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function cachedTeacher(key: string, scope?: BrowserScope): TeacherResponse | null {
  return readTeacherCache(scope).find((e) => e.key === key)?.response ?? null;
}

function storeTeacher(key: string, response: TeacherResponse, scope?: BrowserScope) {
  if (response.state === "unavailable") return;
  try {
    const entries = readTeacherCache(scope).filter((e) => e.key !== key);
    entries.push({ key, response });
    while (entries.length > SCAN_CACHE_MAX) entries.shift();
    sessionStorage.setItem(scopedKey(TEACHER_CACHE_KEY, scope), JSON.stringify(entries));
  } catch {
    // best-effort, like the scan cache
  }
}

// Clears invalidate outstanding reads even when there was no snapshot to remove.
let resetEpoch = 0;
const boardEpoch = new Map<string, number>();
export function sessionRevision(board: string): (() => boolean) | null {
  try {
    const key = sessionKeyFor(board);
    const snapshot = sessionStorage.getItem(key);
    if (snapshot !== null && !loadSession(board, "en", true)) return null;
    const epoch = resetEpoch;
    const revision = boardEpoch.get(board);
    return () => {
      try {
        return resetEpoch === epoch && boardEpoch.get(board) === revision && sessionStorage.getItem(key) === snapshot;
      } catch {
        return false;
      }
    };
  } catch {
    return null;
  }
}

/** The snapshot records its board, so a snapshot can never restore onto another one. */
export function saveSession(state: QuickCheckState, board: string, scope?: BrowserScope) {
  try {
    const key = sessionKeyFor(board, scope);
    const old = sessionStorage.getItem(key);
    const snapshot = { ...state, error: null, criterionId: board };
    sessionStorage.setItem(key, JSON.stringify(snapshot));
    // the home page's "pick up where you left off": the id of the board saved last, and only
    // once it holds a scan (a visit that has scanned nothing is not progress); never a draft
    try {
      if (state.views) sessionStorage.setItem(scopedKey(LAST_BOARD_KEY, scope), board);
    } catch {
      if (old === null) sessionStorage.removeItem(key);
      else sessionStorage.setItem(key, old);
      return false;
    }
    boardEpoch.set(board, (boardEpoch.get(board) ?? 0) + 1);
    return true;
  } catch {
    return false; // storage unavailable
  }
}

/**
 * This board's session, or null. A snapshot that names another board is not
 * this board's; one that names none can only sit under the default board's
 * key (written before boards). The language is the page's (its URL), not the
 * snapshot's: switching board is a whole-page navigation, switching language
 * keeps the URL in step (replaceState), so the URL always holds the language
 * the student last chose.
 */
export function loadSession(board: string, pageLang: Lang, recoverDraftOnly = false, scope?: BrowserScope): QuickCheckState | null {
  try {
    const raw = sessionStorage.getItem(sessionKeyFor(board, scope));
    if (!raw) return null;
    const { criterionId: savedBoard, ...parsed } = JSON.parse(raw) as QuickCheckState & { criterionId?: string };
    if (!parsed || typeof parsed !== "object") return null;
    if (savedBoard !== undefined && savedBoard !== board) return null;
    if (savedBoard === undefined && board !== DEFAULT_BOARD) return null;
    const phases: Phase[] = ["input", "scanning", "reviewing", "verifying", "confirmed", "revise", "submitReport"];
    if (!phases.includes(parsed.phase) || typeof parsed.draft !== "string" ||
        !parsed.statuses || typeof parsed.statuses !== "object" || Array.isArray(parsed.statuses) ||
        (parsed.answerDraft !== undefined && typeof parsed.answerDraft !== "string")) return null;
    if (parsed.answers !== undefined && (!parsed.answers || typeof parsed.answers !== "object" ||
        Array.isArray(parsed.answers) || Object.values(parsed.answers).some((entries) =>
          !Array.isArray(entries) || entries.some((entry) => !entry || typeof entry.text !== "string")))) return null;
    if (parsed.questionHistory !== undefined && (!Array.isArray(parsed.questionHistory?.askedIds) ||
        !parsed.questionHistory.timesTargeted || typeof parsed.questionHistory.timesTargeted !== "object")) return null;
    if ([parsed.generationAttempts, parsed.confirmedByAnswer, parsed.stoppedThisGen, parsed.insertedAnswers]
        .some(field => field !== undefined && !Array.isArray(field))) return null;
    if (parsed.views != null && (!Array.isArray(parsed.views.en?.rows) || !Array.isArray(parsed.views.zh?.rows))) {
      // A portfolio retry may salvage the draft and answers, but must replace both views.
      if (!recoverDraftOnly) return null;
      parsed.views = null;
      parsed.phase = "input";
    }
    // Never restore into a transient phase.
    const phase: Phase =
      parsed.phase === "scanning" || parsed.phase === "verifying"
        ? parsed.views
          ? "reviewing"
          : "input"
        : parsed.phase;
    // the teacher block: an in-flight state cannot survive a reload — "idle"
    // lets the hook ask again (usually a client-cache hit)
    const t = scope === "tutorial" ? initialTeacher : { ...initialTeacher, ...(parsed.teacher ?? {}) };
    const teacher: TeacherSlice = {
      ...t,
      status: t.status === "pending" || t.status === "checking" ? "idle" : t.status,
      pendingText: null,
      answerPending: null,
    };
    // an answer in flight cannot survive a reload either
    return { ...initialState, ...parsed, phase, error: null, answerInFlight: null, teacher, lang: pageLang };
  } catch {
    return null;
  }
}

/** Drops one board's entries from a cache whose entry keys are JSON naming the board. */
function dropBoardEntries(cacheKey: string, board: string, boardOf: (entryKey: unknown) => unknown) {
  const raw = sessionStorage.getItem(cacheKey);
  if (!raw) return;
  let entries: { key: string }[] = [];
  try {
    const parsed = JSON.parse(raw);
    entries = Array.isArray(parsed) ? parsed : [];
  } catch {
    entries = [];
  }
  const kept = entries.filter((e) => {
    try {
      return boardOf(JSON.parse(e.key)) !== board;
    } catch {
      return true;
    }
  });
  if (kept.length === 0) sessionStorage.removeItem(cacheKey);
  else sessionStorage.setItem(cacheKey, JSON.stringify(kept));
}

/**
 * F12 (product owner's ruling 6): "Start over" clears the draft and the
 * answers and keeps the school and teacher — re-picking them every time was
 * pure friction. Since the A2 code order it clears the current board only
 * (`board`): its session and its entries in the two caches (both cache keys
 * carry the request body, and the body names the board). The crash restart
 * (no `board`) still clears everything — every board's session, both caches
 * and, unless kept, the selection — because it is recovering from a state that
 * may itself be the problem.
 */
export function clearSession({ keepSelection = false, board, scope }: { keepSelection?: boolean; board?: string; scope?: BrowserScope } = {}) {
  if (scope === "tutorial") { clearTutorial(); return; }
  if (board === undefined) resetEpoch++;
  else boardEpoch.set(board, (boardEpoch.get(board) ?? 0) + 1);
  try {
    if (board !== undefined) {
      sessionStorage.removeItem(sessionKeyFor(board));
      // scan cache key: JSON { contentVersion, body }; teacher cache key: the body
      dropBoardEntries(SCAN_CACHE_KEY, board, (k) => (k as { body?: { criterionId?: unknown } })?.body?.criterionId);
      dropBoardEntries(TEACHER_CACHE_KEY, board, (k) => (k as { criterionId?: unknown })?.criterionId);
    } else {
      const sessions: string[] = [];
      for (let i = 0; i < sessionStorage.length; i++) {
        const k = sessionStorage.key(i);
        if (k !== null && (k === STORAGE_KEY || k.startsWith(`${STORAGE_KEY}:`))) sessions.push(k);
      }
      for (const k of sessions) sessionStorage.removeItem(k);
      sessionStorage.removeItem(SCAN_CACHE_KEY);
      sessionStorage.removeItem(TEACHER_CACHE_KEY);
      // every board's session is gone, so the home page's "last board" has nothing to point at
      sessionStorage.removeItem(LAST_BOARD_KEY);
    }
    if (!keepSelection) sessionStorage.removeItem(SELECTION_KEY);
  } catch {
    // ignore
  }
}

/**
 * F8: the scan body for a short draft's one answer: the ordinary scan body of the draft
 * with the answer at its end (lib/low-info.ts starterDraft). There is no answer request:
 * the words are judged as part of the draft.
 */
export function starterScanBody(
  state: Pick<QuickCheckState, "draft" | "answerDraft" | "statuses" | "carryAnchors" | "questionHistory">,
  criterionId: string,
  lang: Lang,
  mock: boolean
): AnalyzeRequest {
  return scanRequestBody({ ...state, draft: starterDraft(state.draft, state.answerDraft) }, criterionId, lang, mock);
}

/**
 * The /api/analyze body the scan sends for a state. One function for the single-board
 * hook and for the portfolio page (lib/portfolio-run.ts), so a scan started from the
 * portfolio is byte for byte the scan the student would have started by pasting the
 * same text on that board (test/portfolio-run.test.ts pins it). `lang` is the page's
 * initial language, as before; nothing about how the text arrived is ever added.
 */
export function scanRequestBody(
  state: Pick<QuickCheckState, "draft" | "statuses" | "carryAnchors" | "questionHistory">,
  criterionId: string,
  lang: Lang,
  mock: boolean
): AnalyzeRequest {
  // J3②: skipped rides knownStatuses (user choice); satisfied rides
  // previousAssessments with sentence anchors — the server decides carry.
  const knownStatuses = knownStatusesOf(state.statuses);
  const previousAssessments = previousAssessmentsOf({ carryAnchors: state.carryAnchors, statuses: state.statuses });
  return {
    criterionId,
    text: state.draft,
    knownStatuses,
    previousAssessments,
    questionHistory: state.questionHistory,
    lang,
    mock,
  };
}

/**
 * The cached-or-fetched scan for a body: the client cache layer, the network call under
 * SCAN_CLIENT_TIMEOUT_MS, and the cache write for a response that may be cached. Moved
 * out of `useQuickCheck.scan` unchanged so the portfolio page runs the same path.
 * Never throws: any failure is `{ ok: false }`.
 */
export async function requestScan(args: {
  body: AnalyzeRequest;
  contentVersion: string;
  charLimit?: number;
  signal?: AbortSignal;
  accept?: () => boolean;
  deferCache?: boolean;
  scope?: BrowserScope;
}): Promise<{ ok: true; response: AnalyzeResponse; scannedText: string; scanInput: NonNullable<QuickCheckState["scanInput"]>; persistCache?: () => void } | { ok: false }> {
  const { body, contentVersion, charLimit } = args;
  const controller = new AbortController();
  const signal = args.signal ? AbortSignal.any([controller.signal, args.signal]) : controller.signal;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    // J3① client layer: identical full request state replays the identical
    // response — same text, same judgment, zero latency, zero tokens —
    // under the same content version only (fix round 2, item 4), and the same
    // cap where the board declares one (A2 fix round 2, L).
    // F11: the pictures' bytes never become part of the key (their sha256 stands in);
    // a body with no pictures is its own key body, as before
    const cacheKey = scanCacheKey(contentVersion, cacheKeyBody(body), charLimit);
    const current = () => !signal.aborted && (args.accept?.() ?? true);
    if (!current()) return { ok: false };
    const hit = cachedScan(cacheKey, args.scope);
    // A2 fix round 2, V2: the text this scan reads, cut where the route cuts it:
    // the board's own cap, which the page passes (A2: 20,000), or the site-wide
    // 4,000 for a board that declares none, as app/api/analyze/route.ts does
    const scannedText = truncateInput(body.text, charLimit).text;
    const identity = (result: AnalyzeResponse["result"]) => ({
      board: body.criterionId,
      text: body.text,
      limit: charLimit ?? INPUT_CHAR_LIMIT,
      version: result.contentVersion,
      hasImages: !!body.images?.length,
      degraded: result.degraded,
    });
    if (hit) {
      if (!args.scope) track("scan_done", body.criterionId, hit.result.degraded ? 1 : 0);
      return { ok: true, response: hit, scannedText, scanInput: identity(hit.result) };
    }

    timer = setTimeout(() => controller.abort(), SCAN_CLIENT_TIMEOUT_MS);
    const res = await fetch("/api/analyze", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      signal,
    });
    if (!res.ok) throw new Error(`scan failed (${res.status})`);
    const response = (await res.json()) as AnalyzeResponse;
    if (!current()) return { ok: false };
    const persistCache = () => {
      if (mayCacheScan(response)) storeScan(cacheKey, response, args.scope);
    };
    if (!args.deferCache) persistCache();
    if (!args.scope) track("scan_done", body.criterionId, response.result.degraded ? 1 : 0);
    return { ok: true, response, scannedText, scanInput: identity(response.result),
      ...(args.deferCache ? { persistCache } : {}) };
  } catch {
    return { ok: false };
  } finally {
    clearTimeout(timer);
  }
}

// ---------------------------------------------------------------------------
// hook
// ---------------------------------------------------------------------------

export function useQuickCheck(
  criterionId: string,
  // `lang` is the page's initial language; after mount the reducer owns it
  // (W1). Error copy is not passed in: the reducer records which request
  // failed and the component words it in the current language.
  initial: { lang?: Lang; charLimit?: number; scope?: BrowserScope; draft?: string },
  // The pack's content_version as the page was rendered: part of the scan
  // cache key, so a deploy that changes it can never replay an old response.
  contentVersion: string
) {
  const [state, dispatch] = useReducer(reducer, {
    ...initialState,
    lang: initial.lang ?? "en",
    draft: initial.draft ?? "",
  });
  const seqRef = useRef(0);
  const task = useRef<{ seq: number; kind: "answer" | "scan"; controller: AbortController } | null>(null);
  const cancelTask = useCallback(() => {
    const previous = task.current;
    task.current = null;
    previous?.controller.abort();
  }, []);
  useEffect(() => cancelTask, [cancelTask]);
  const guardedDispatch = useCallback((action: Action) => {
    if (initial.scope === "tutorial" && action.type.startsWith("TEACHER_")) return;
    if (task.current?.kind === "answer" &&
        ["SET_ANSWER_DRAFT", "CHOOSE_GAP", "EDIT_DRAFT", "SKIP_POINT", "LOW_INFO_SEND"].includes(action.type)) return;
    if (action.type === "RESET" || (action.type === "CLOSE_SUBMIT" && task.current?.kind === "scan")) cancelTask();
    dispatch(action);
  }, [cancelTask, initial.scope]);
  const restored = useRef(false);
  // A2 fix round 1, U8: the restore check has run. A plain state outside the
  // reducer and never saved — the ref above cannot trigger a render.
  const [sessionChecked, setSessionChecked] = useState(false);

  useEffect(() => {
    if (restored.current) return;
    restored.current = true;
    const saved = loadSession(criterionId, initial.lang ?? "en", false, initial.scope);
    if (saved && (saved.draft || saved.views || saved.answerDraft || Object.values(saved.answers).some((entries) => entries.length))) dispatch({ type: "RESTORE", state: saved });
    setSessionChecked(true);
    // the page's board and language are fixed for its lifetime (a board switch
    // is a whole-page navigation), so this runs once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Saved only once the restore check has been rendered (sessionChecked), never in the effect
  // pass that starts the restore. Section 7 close-out, item 1: that pass still holds the empty
  // initial state, and saving it overwrote the stored snapshot before the restored state had
  // rendered; when that render then threw, the draft was gone while the crash screen said the
  // text was still in this browser. Now a restore that throws leaves the snapshot as it was.
  useEffect(() => {
    if (sessionChecked) saveSession(state, criterionId, initial.scope);
  }, [state, criterionId, sessionChecked, initial.scope]);

  // F8: the scan takes its text and question history explicitly, so the short draft's
  // answer can be scanned in the same turn it is put into the draft (no stale closure).
  const runScan = useCallback(
    async (draft: string, questionHistory: QuickCheckState["questionHistory"], images: readonly AnalyzeImage[] = []) => {
      if (task.current || (!draft.trim() && !images.length)) return;
      const seq = ++seqRef.current;
      const controller = new AbortController();
      task.current = { seq, kind: "scan", controller };
      dispatch({ type: "SCAN_START", seq, text: draft });
      const mock = initial.scope !== "tutorial" && new URLSearchParams(window.location.search).has("mock");
      const body = withImages(
        scanRequestBody(
          { draft, statuses: state.statuses, carryAnchors: state.carryAnchors, questionHistory },
          criterionId,
          // The language the page opened in, on purpose (section 7 close-out, item 13, diagnosed
          // 2026-12-04). The route judges once and returns both languages' views; the screen
          // renders views[state.lang], and nothing it shows is read from the reply's own
          // language-rendered strings. So a scan after the toggle looks the same either way.
          // Sending the current language instead would change the request, and with it the
          // scan cache key: the same text would be judged again after a toggle, which is what
          // the same-text guarantee (J3) forbids.
          initial.lang ?? "en",
          mock
        ),
        images
      );
      const result = await requestScan({ body, contentVersion, charLimit: initial.charLimit, signal: controller.signal, scope: initial.scope });
      if (task.current?.seq !== seq) return;
      task.current = null;
      if (result.ok) dispatch({ type: "SCAN_OK", seq, response: result.response, scannedText: result.scannedText, scanInput: result.scanInput });
      else dispatch({ type: "SCAN_FAIL", seq });
    },
    [criterionId, contentVersion, state.statuses, state.carryAnchors, initial.lang, initial.charLimit, initial.scope]
  );
  /** F11: `images` are the ticked pictures, on a board that takes them; none on every other board */
  const scan = useCallback(
    (images?: readonly AnalyzeImage[]) => runScan(state.draft, state.questionHistory, images ?? []),
    [runScan, state.draft, state.questionHistory]
  );

  /** F8: put the short draft's one answer at the end of the draft and scan the whole draft again. Never /api/answer. */
  const sendStarterAnswer = useCallback(async () => {
    const card = lowInfoCard(state.views?.[state.lang] ?? { mode: "full", priority: null, question: null }, state.lowInfoAsked);
    if (task.current || !card || card.variant !== "ask" || state.answerDraft.trim().length === 0) return;
    const combined = starterDraft(state.draft, state.answerDraft);
    const questionId = card.question.id;
    dispatch({ type: "LOW_INFO_SEND", draft: combined, truncated: overInputLimit(combined, initial.charLimit), questionId });
    const askedIds = state.questionHistory.askedIds.includes(questionId) ? state.questionHistory.askedIds : [...state.questionHistory.askedIds, questionId];
    await runScan(combined, { ...state.questionHistory, askedIds });
  }, [state.views, state.lang, state.lowInfoAsked, state.answerDraft, state.draft, state.questionHistory, initial.charLimit, runScan]);

  const submitAnswer = useCallback(async (images?: AnswerImage[]) => {
    const active = activeFrom(state.views?.[state.lang] ?? null, state.activePointId);
    if (task.current || !active.question || !active.priority || !state.answerDraft.trim()) return;
    const seq = ++seqRef.current;
    const controller = new AbortController();
    task.current = { seq, kind: "answer", controller };
    const timer = setTimeout(() => controller.abort(), ANSWER_CLIENT_TIMEOUT_MS);
    dispatch({ type: "ANSWER_START", seq });
    if (!initial.scope) track("answer_sent", criterionId);
    try {
      const res = await fetch("/api/answer", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(
          officialAnswerBody(state, criterionId, initial.scope !== "tutorial" && new URLSearchParams(window.location.search).has("mock"), images)
        ),
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(`answer failed (${res.status})`);
      const response = (await res.json()) as AnswerResponse;
      if (task.current?.seq !== seq) return;
      dispatch({
        type: "ANSWER_OK",
        seq,
        response,
        answerText: state.answerDraft,
      });
    } catch {
      if (task.current?.seq === seq) dispatch({ type: "ANSWER_FAIL", seq });
    } finally {
      clearTimeout(timer);
      if (task.current?.seq === seq) task.current = null;
    }
  }, [criterionId, state, initial.scope]);

  // ── round 4: the teacher request, sent after the official scan has landed ──
  // "idle" with a task, a landed scan and no scan running is the one signal:
  // SCAN_OK sets it (a cache-served scan too), a teacher switch sets it, and a
  // restore sets it. Its own seq drops a reply that a newer scan or switch has
  // made stale; the browser gives up at TEACHER_CHECK_CLIENT_TIMEOUT_MS
  // (lib/request-timing.ts); "unavailable" is never cached.
  const t = state.teacher;
  const scanLanded = state.views !== null && state.phase !== "scanning";
  useEffect(() => {
    if (initial.scope === "tutorial" || !t.taskId || t.status !== "idle" || t.scannedText === null || !scanLanded) return;
    const seq = t.seq + 1;
    const taskId = t.taskId;
    const body = {
      criterionId,
      teacherTaskId: taskId,
      text: t.scannedText,
      mock: new URLSearchParams(window.location.search).has("mock"),
    };
    dispatch({ type: "TEACHER_START", seq });
    const key = JSON.stringify(body);
    const hit = cachedTeacher(key);
    if (hit) {
      dispatch({ type: "TEACHER_OK", seq, taskId, response: hit });
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TEACHER_CHECK_CLIENT_TIMEOUT_MS);
    fetch("/api/teacher", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    })
      .then(async (res) => {
        if (!res.ok) throw new Error(`teacher failed (${res.status})`);
        const response = (await res.json()) as TeacherResponse;
        storeTeacher(key, response);
        dispatch({ type: "TEACHER_OK", seq, taskId, response });
      })
      .catch(() => dispatch({ type: "TEACHER_FAIL", seq }))
      .finally(() => clearTimeout(timer));
  }, [criterionId, t.taskId, t.status, t.scannedText, t.seq, scanLanded, initial.scope]);

  /** D5: one answer to one teacher item — judged by the teacher call only. */
  const submitTeacherAnswer = useCallback(
    async (itemId: string, answer: string) => {
      const teacher = state.teacher;
      // an empty answer is never sent (addendum 三.1); one answer at a time
      if (initial.scope === "tutorial" || !teacher.taskId || teacher.scannedText === null || answer.trim().length === 0 || teacher.answerPending !== null) return;
      const seq = teacher.answerSeq + 1;
      if (!initial.scope) track("answer_sent", criterionId);
      dispatch({ type: "TEACHER_ANSWER_START", seq, itemId });
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), TEACHER_ANSWER_CLIENT_TIMEOUT_MS); // T1 addendum 3: the server replies inside this (lib/teacher-timing.ts)
      try {
        const res = await fetch("/api/teacher", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            mode: "answer",
            criterionId,
            teacherTaskId: teacher.taskId,
            itemId,
            answer,
            scannedText: teacher.scannedText,
            mock: new URLSearchParams(window.location.search).has("mock"),
            // T1: picks the stem the hint call reads — never a judgment input
            lang: state.lang,
          }),
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`teacher answer failed (${res.status})`);
        const response = (await res.json()) as TeacherResponse;
        dispatch({ type: "TEACHER_ANSWER_OK", seq, itemId, text: answer, response, lang: state.lang });
      } catch {
        dispatch({ type: "TEACHER_ANSWER_FAIL", seq, itemId });
      } finally {
        clearTimeout(timer);
      }
    },
    [criterionId, state.teacher, state.lang, initial.scope]
  );

  const reset = useCallback(() => {
    cancelTask();
    clearSession({ keepSelection: true, board: criterionId, scope: initial.scope });
    dispatch({ type: "RESET" });
    if (initial.draft !== undefined) dispatch({ type: "SET_DRAFT", draft: initial.draft, truncated: overInputLimit(initial.draft, initial.charLimit) });
  }, [criterionId, cancelTask, initial.scope, initial.draft, initial.charLimit]);

  // W1: the rendered slice is DERIVED from (views, lang) — switching the
  // toggle re-renders from state that is already in the browser.
  const view = state.views?.[state.lang] ?? null;
  const active = activeFrom(view, state.activePointId);
  const confirmation = state.confirmation?.[state.lang] ?? null;
  const revisePrompt = state.revisePrompt?.[state.lang] ?? null;

  return { state, sessionChecked, view, active, confirmation, revisePrompt, dispatch: guardedDispatch, scan, sendStarterAnswer, submitAnswer, submitTeacherAnswer, reset };
}
