"use client";

import { useCallback, useEffect, useReducer, useRef } from "react";
import type {
  AnalyzeResponse,
  AnswerResponse,
  ChecklistRowVM,
  PointStatus,
  QuestionHistory,
  ScanViewModel,
} from "@/lib/types";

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

export interface QuickCheckState {
  phase: Phase;
  seq: number;
  draft: string;
  truncated: boolean;
  view: ScanViewModel | null;
  statuses: Record<string, PointStatus>;
  confirmedByAnswer: string[];
  skipped: string[];
  /**
   * Every answer attempt this session, grouped by checkpoint. `text` is the
   * full verbatim answer; `span` is the server-verified excerpt that carried
   * the checkpoint (null for attempts that did not confirm it).
   */
  answers: Record<
    string,
    { questionId: string; text: string; span: string | null; at: string }[]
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
    }
  >;
  /**
   * J5: last failure label per open point (reason_code ?? cause from the
   * latest scan) — relayed to the answer route so the next question can
   * target the actual gap instead of just climbing the ladder.
   */
  targetLabels: Record<string, string>;
  /**
   * P5: FAILED attempts per point in the current generation (an explicit scan
   * starts a new generation and resets this). Separate from the ladder's
   * timesTargeted on purpose: parking must not reset question sharpness.
   * 3 failures → the point is parked (derived, never a PointStatus).
   */
  attemptsThisGen: Record<string, number>;
  questionHistory: QuestionHistory;
  active: {
    priority: ScanViewModel["priority"];
    question: ScanViewModel["question"];
  };
  answerDraft: string;
  confirmation: string | null;
  revisePrompt: string | null;
  error: string | null;
  /** P2: entered the input screen via "Final scan" — show the weave-in hint */
  finalScanHint: boolean;
  /** first full-scan satisfied count, kept for a later Before/After read */
  firstScanCount: number | null;
  /** visible re-scan feedback: what a fresh explicit scan changed */
  delta: { newlyComplete: string[]; downgraded: string[] } | null;
}

export const initialState: QuickCheckState = {
  phase: "input",
  seq: 0,
  draft: "",
  truncated: false,
  view: null,
  statuses: {},
  confirmedByAnswer: [],
  skipped: [],
  answers: {},
  carryAnchors: {},
  targetLabels: {},
  attemptsThisGen: {},
  questionHistory: { askedIds: [], timesTargeted: {} },
  active: { priority: null, question: null },
  answerDraft: "",
  confirmation: null,
  revisePrompt: null,
  error: null,
  finalScanHint: false,
  firstScanCount: null,
  delta: null,
};

export type Action =
  | { type: "SET_DRAFT"; draft: string; truncated: boolean }
  | { type: "SCAN_START"; seq: number }
  | { type: "SCAN_OK"; seq: number; response: AnalyzeResponse }
  | { type: "SCAN_FAIL"; seq: number; error: string }
  | { type: "SET_ANSWER_DRAFT"; text: string }
  | { type: "ANSWER_START"; seq: number }
  | { type: "ANSWER_OK"; seq: number; response: AnswerResponse; answerText: string }
  | { type: "ANSWER_FAIL"; seq: number; error: string }
  | { type: "ACK_CONFIRM" }
  | { type: "ACK_REVISE" }
  | { type: "CHOOSE_GAP"; pointId: string }
  | { type: "SKIP_POINT"; pointId: string }
  | { type: "OPEN_SUBMIT" }
  | { type: "CLOSE_SUBMIT" }
  | { type: "FINAL_SCAN" }
  | { type: "EDIT_DRAFT" }
  | { type: "RESET" }
  | { type: "RESTORE"; state: QuickCheckState };

/** Monotonic upgrade: satisfied never silently reverts. */
function applyStatus(current: PointStatus | undefined, next: PointStatus): PointStatus {
  if (current === "satisfied" && next !== "satisfied") return "satisfied";
  return next;
}

function rowFor(view: ScanViewModel | null, pointId: string): ChecklistRowVM | null {
  return view?.rows.find((r) => r.pointId === pointId) ?? null;
}

function activeFromRow(view: ScanViewModel | null, pointId: string): QuickCheckState["active"] {
  const row = rowFor(view, pointId);
  if (!row) return { priority: null, question: null };
  return {
    priority: {
      pointId: row.pointId,
      name: row.name,
      why: row.why,
      estimatedMinutes: row.estimatedMinutes,
    },
    question: row.question
      ? { id: row.question.id, pointId: row.pointId, text: row.question.text }
      : null,
  };
}

export function reducer(state: QuickCheckState, action: Action): QuickCheckState {
  switch (action.type) {
    case "SET_DRAFT":
      return { ...state, draft: action.draft, truncated: action.truncated };

    case "SCAN_START":
      return {
        ...state,
        phase: "scanning",
        seq: action.seq,
        error: null,
        confirmation: null,
        revisePrompt: null,
        finalScanHint: false,
      };

    case "SCAN_OK": {
      if (action.seq !== state.seq) return state; // stale response — dropped
      const { result, view } = action.response;

      // The server already applied skip + sentence-anchored carry (J3②) —
      // its statuses are authoritative. The client's job is the visible
      // delta: what this explicit scan changed, downgrades included.
      const isRescan = state.view !== null;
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
      for (const a of result.assessments) {
        if (a.status === "satisfied") {
          carryAnchors[a.pointId] = {
            evidenceQuote: a.evidenceQuote,
            evidenceSentence: a.evidenceSentence,
            contentVersion: result.contentVersion,
          };
        } else {
          const label = a.reasonCode ?? a.cause;
          if (label) targetLabels[a.pointId] = label;
        }
      }

      return {
        ...state,
        phase: "reviewing",
        view,
        statuses: nextStatuses,
        carryAnchors,
        targetLabels,
        // a fresh scan opens a new generation: parked points get 3 new tries
        attemptsThisGen: {},
        active: {
          priority: view.priority,
          question: view.question,
        },
        answerDraft: "",
        firstScanCount:
          state.firstScanCount === null && result.mode === "full"
            ? view.satisfiedCount
            : state.firstScanCount,
        delta:
          isRescan && (newlyComplete.length > 0 || downgraded.length > 0)
            ? { newlyComplete, downgraded }
            : null,
      };
    }

    case "SCAN_FAIL":
      if (action.seq !== state.seq) return state;
      return { ...state, phase: "input", error: action.error };

    case "SET_ANSWER_DRAFT":
      return { ...state, answerDraft: action.text };

    case "ANSWER_START":
      return { ...state, phase: "verifying", seq: action.seq, error: null };

    case "ANSWER_OK": {
      if (action.seq !== state.seq) return state;
      const r = action.response;
      const asked = new Set(state.questionHistory.askedIds);
      if (state.active.question) asked.add(state.active.question.id);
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
      const answers = {
        ...state.answers,
        [r.pointId]: [
          ...(state.answers[r.pointId] ?? []),
          {
            questionId: state.active.question?.id ?? "",
            text: action.answerText,
            span: r.updatedRow?.evidenceQuote ?? null,
            at: new Date().toISOString(),
          },
        ],
      };

      // Keep the per-row question fresh wherever the server just selected a
      // newer one (gap picker + re-targeting show the sharper question).
      const patchRowQuestion = (view: ScanViewModel): ScanViewModel => ({
        ...view,
        rows: view.rows.map((row) =>
          r.next.question && row.pointId === r.next.question.pointId
            ? {
                ...row,
                question: { id: r.next.question.id, text: r.next.question.text },
              }
            : row
        ),
      });

      if (r.status === "satisfied") {
        const statuses = {
          ...state.statuses,
          [r.pointId]: applyStatus(state.statuses[r.pointId], "satisfied"),
        };
        // J3②: remember where this ✅ was earned — the answer's sentence.
        const carryAnchors = r.carryAnchor
          ? { ...state.carryAnchors, [r.pointId]: r.carryAnchor }
          : state.carryAnchors;
        let view = state.view
          ? {
              ...state.view,
              rows: state.view.rows.map((row) =>
                row.pointId === r.pointId && r.updatedRow ? r.updatedRow : row
              ),
            }
          : null;
        if (view) view = patchRowQuestion(view);
        const satisfiedCount = view
          ? view.rows.filter((row) => row.status === "satisfied").length
          : 0;
        return {
          ...state,
          phase: "confirmed",
          statuses,
          carryAnchors,
          view: view ? { ...view, satisfiedCount } : null,
          confirmation: r.confirmation,
          questionHistory,
          answers,
          confirmedByAnswer: state.confirmedByAnswer.includes(r.pointId)
            ? state.confirmedByAnswer
            : [...state.confirmedByAnswer, r.pointId],
          // continuation computed server-side; applied on ACK
          active: {
            priority: r.next.priority,
            question: r.next.question,
          },
          answerDraft: "",
          delta: null,
        };
      }

      return {
        ...state,
        phase: "revise",
        revisePrompt: r.revisePrompt,
        questionHistory,
        answers,
        attemptsThisGen: {
          ...state.attemptsThisGen,
          [r.pointId]: (state.attemptsThisGen[r.pointId] ?? 0) + 1,
        },
        view: state.view ? patchRowQuestion(state.view) : null,
        // the same point stays in focus with its next, sharper question
        active: {
          priority: r.next.priority ?? state.active.priority,
          question: r.next.question ?? state.active.question,
        },
        answerDraft: "",
        delta: null,
      };
    }

    case "ANSWER_FAIL":
      if (action.seq !== state.seq) return state;
      return { ...state, phase: "reviewing", error: action.error };

    case "ACK_CONFIRM":
      return { ...state, phase: "reviewing", confirmation: null };

    case "ACK_REVISE":
      return { ...state, phase: "reviewing", revisePrompt: null };

    case "CHOOSE_GAP": {
      const active = activeFromRow(state.view, action.pointId);
      if (!active.priority) return state;
      return { ...state, active, answerDraft: "" };
    }

    case "SKIP_POINT": {
      const current = state.statuses[action.pointId];
      if (current === "satisfied") return state;
      const statuses = { ...state.statuses, [action.pointId]: "skipped" as const };
      const view = state.view
        ? {
            ...state.view,
            rows: state.view.rows.map((row) =>
              row.pointId === action.pointId
                ? {
                    ...row,
                    status: "skipped" as const,
                    statusLabel: state.view!.statusLabels["skipped"] ?? row.statusLabel,
                  }
                : row
            ),
          }
        : null;
      // Move the spotlight off the skipped point: highest-weight open row
      // (weightOrder ships in the VM; the server recomputes authoritatively
      // on the next round-trip).
      const order = view?.weightOrder ?? [];
      const openRows = view?.rows.filter(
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
        view,
        active: nextRow
          ? activeFromRow(view, nextRow.pointId)
          : { priority: null, question: null },
      };
    }

    case "OPEN_SUBMIT":
      return { ...state, phase: "submitReport" };

    case "CLOSE_SUBMIT":
      return { ...state, phase: "reviewing" };

    // P2: the Summary's closing action — back to the prefilled input with the
    // weave-your-answers-in guidance up top.
    case "FINAL_SCAN":
      return { ...state, phase: "input", error: null, finalScanHint: true };

    case "EDIT_DRAFT":
      return { ...state, phase: "input", error: null, finalScanHint: false };

    case "RESET":
      return { ...initialState };

    case "RESTORE":
      return action.state;

    default:
      return state;
  }
}

// ---------------------------------------------------------------------------
// sessionStorage persistence (versioned; mismatch = start fresh)
// ---------------------------------------------------------------------------

// v3: J3② added carryAnchors + server-authoritative scan merge — older
// snapshots would restore into a shape whose carry semantics no longer exist.
const STORAGE_KEY = "edubridge.quickcheck.v3";

// J3① client layer: same full request state → replay the same response
// without a network round-trip. This is the durable half of the same-text
// guarantee (the server's raw-verdict LRU is per-instance best-effort).
const SCAN_CACHE_KEY = "edubridge.scancache.v1";
const SCAN_CACHE_MAX = 6;

function readScanCache(): { key: string; response: AnalyzeResponse }[] {
  try {
    const raw = sessionStorage.getItem(SCAN_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function cachedScan(key: string): AnalyzeResponse | null {
  return readScanCache().find((e) => e.key === key)?.response ?? null;
}

function storeScan(key: string, response: AnalyzeResponse) {
  try {
    const entries = readScanCache().filter((e) => e.key !== key);
    entries.push({ key, response });
    while (entries.length > SCAN_CACHE_MAX) entries.shift();
    sessionStorage.setItem(SCAN_CACHE_KEY, JSON.stringify(entries));
  } catch {
    // quota exceeded or unavailable — caching is best-effort
  }
}

function saveSession(state: QuickCheckState) {
  try {
    const snapshot = { ...state, error: null };
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // storage full or unavailable — session persistence is best-effort
  }
}

function loadSession(): QuickCheckState | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as QuickCheckState;
    if (!parsed || typeof parsed !== "object") return null;
    if (!("phase" in parsed) || !("statuses" in parsed)) return null;
    // Never restore into a transient phase.
    const phase: Phase =
      parsed.phase === "scanning" || parsed.phase === "verifying"
        ? parsed.view
          ? "reviewing"
          : "input"
        : parsed.phase;
    return { ...initialState, ...parsed, phase, error: null };
  } catch {
    return null;
  }
}

export function clearSession() {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
    sessionStorage.removeItem(SCAN_CACHE_KEY);
  } catch {
    // ignore
  }
}

// ---------------------------------------------------------------------------
// hook
// ---------------------------------------------------------------------------

export function useQuickCheck(
  criterionId: string,
  // Error copy comes from content/ui.json via the component — user-facing
  // strings never live in this file (CLAUDE.md code style). lang rides every
  // request so the server assembles the view model in the page's language.
  errorCopy: { scanFailed: string; answerFailed: string; lang?: "en" | "zh" }
) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const seqRef = useRef(0);
  const restored = useRef(false);

  useEffect(() => {
    if (restored.current) return;
    restored.current = true;
    const saved = loadSession();
    if (saved && saved.draft) dispatch({ type: "RESTORE", state: saved });
  }, []);

  useEffect(() => {
    if (restored.current) saveSession(state);
  }, [state]);

  const scan = useCallback(async () => {
    const seq = ++seqRef.current;
    dispatch({ type: "SCAN_START", seq });
    try {
      // J3②: skipped rides knownStatuses (user choice); satisfied rides
      // previousAssessments with sentence anchors — the server decides carry.
      const knownStatuses: Record<string, PointStatus> = {};
      for (const id of state.skipped) knownStatuses[id] = "skipped";
      const previousAssessments = Object.entries(state.carryAnchors)
        .filter(([id]) => state.statuses[id] === "satisfied")
        .map(([pointId, a]) => ({
          pointId,
          status: "satisfied" as const,
          evidenceQuote: a.evidenceQuote,
          evidenceSentence: a.evidenceSentence,
          contentVersion: a.contentVersion,
        }));
      const mock = new URLSearchParams(window.location.search).has("mock");
      const body = {
        criterionId,
        text: state.draft,
        knownStatuses,
        previousAssessments,
        questionHistory: state.questionHistory,
        lang: errorCopy.lang ?? "en",
        mock,
      };

      // J3① client layer: identical full request state replays the identical
      // response — same text, same judgment, zero latency, zero tokens.
      const cacheKey = JSON.stringify(body);
      const hit = cachedScan(cacheKey);
      if (hit) {
        dispatch({ type: "SCAN_OK", seq, response: hit });
        return;
      }

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 20000);
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (!res.ok) throw new Error(`scan failed (${res.status})`);
      const response = (await res.json()) as AnalyzeResponse;
      storeScan(cacheKey, response);
      dispatch({ type: "SCAN_OK", seq, response });
    } catch {
      dispatch({ type: "SCAN_FAIL", seq, error: errorCopy.scanFailed });
    }
  }, [criterionId, state.draft, state.statuses, state.carryAnchors, state.skipped, state.questionHistory, errorCopy.scanFailed, errorCopy.lang]);

  const submitAnswer = useCallback(async () => {
    if (!state.active.question || !state.active.priority) return;
    const seq = ++seqRef.current;
    dispatch({ type: "ANSWER_START", seq });
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 20000);
      const res = await fetch("/api/answer", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          criterionId,
          pointId: state.active.priority.pointId,
          questionId: state.active.question.id,
          answer: state.answerDraft,
          draftText: state.draft,
          knownStatuses: state.statuses,
          targetLabels: state.targetLabels,
          attemptsThisGen: state.attemptsThisGen,
          questionHistory: state.questionHistory,
          lang: errorCopy.lang ?? "en",
          mock: new URLSearchParams(window.location.search).has("mock"),
        }),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (!res.ok) throw new Error(`answer failed (${res.status})`);
      const response = (await res.json()) as AnswerResponse;
      dispatch({
        type: "ANSWER_OK",
        seq,
        response,
        answerText: state.answerDraft,
      });
    } catch {
      dispatch({ type: "ANSWER_FAIL", seq, error: errorCopy.answerFailed });
    }
  }, [criterionId, state.active, state.answerDraft, state.draft, state.statuses, state.targetLabels, state.attemptsThisGen, state.questionHistory, errorCopy.answerFailed, errorCopy.lang]);

  const reset = useCallback(() => {
    clearSession();
    dispatch({ type: "RESET" });
  }, []);

  return { state, dispatch, scan, submitAnswer, reset };
}
