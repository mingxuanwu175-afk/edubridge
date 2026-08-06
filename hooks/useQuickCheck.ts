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
 *   2. applyStatus is monotonic — once a row is satisfied it never silently
 *      reverts. Only an explicit re-scan of edited text may downgrade
 *      scan-derived marks, and answer-confirmed marks survive even that
 *      (carried as knownStatuses).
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
  questionHistory: QuestionHistory;
  active: {
    priority: ScanViewModel["priority"];
    question: ScanViewModel["question"];
  };
  answerDraft: string;
  confirmation: string | null;
  revisePrompt: string | null;
  error: string | null;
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
  questionHistory: { askedIds: [], timesTargeted: {} },
  active: { priority: null, question: null },
  answerDraft: "",
  confirmation: null,
  revisePrompt: null,
  error: null,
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
      };

    case "SCAN_OK": {
      if (action.seq !== state.seq) return state; // stale response — dropped
      const { result, view } = action.response;

      // Merge scan verdicts into authoritative statuses. An explicit re-scan
      // may downgrade scan-derived marks (visibly), but answer-confirmed and
      // skipped marks survive.
      const isRescan = state.view !== null;
      const nextStatuses: Record<string, PointStatus> = {};
      const downgraded: string[] = [];
      const newlyComplete: string[] = [];
      for (const row of view.rows) {
        const prev = state.statuses[row.pointId];
        let next = row.status;
        if (state.confirmedByAnswer.includes(row.pointId)) {
          next = applyStatus(prev, next);
        } else if (state.skipped.includes(row.pointId) && next !== "satisfied") {
          next = "skipped";
        }
        if (prev === "satisfied" && next !== "satisfied") downgraded.push(row.pointId);
        if (prev !== "satisfied" && next === "satisfied") newlyComplete.push(row.pointId);
        nextStatuses[row.pointId] = next;
      }

      const mergedRows = view.rows.map((row) => {
        const status = nextStatuses[row.pointId];
        // Carryover keeps its quote: a re-scan cannot re-derive the span an
        // answer earned, but the row should not lose its green evidence.
        const prevRow = state.view?.rows.find((p) => p.pointId === row.pointId);
        const keptFromPrev =
          status === "satisfied" && !row.evidenceQuote && !!prevRow?.evidenceQuote;
        const keepQuote = keptFromPrev ? prevRow!.evidenceQuote : row.evidenceQuote;
        if (status === row.status && keepQuote === row.evidenceQuote) return row;
        return {
          ...row,
          status,
          statusLabel: view.statusLabels[status] ?? row.statusLabel,
          evidenceQuote: keepQuote,
          // A kept quote keeps its provenance too — an answer-earned span must
          // not silently become "From your text:" on the next scan.
          evidenceSource: keptFromPrev
            ? prevRow!.evidenceSource ?? "answer"
            : row.evidenceSource,
        };
      });
      const satisfiedCount = mergedRows.filter((r) => r.status === "satisfied").length;
      const mergedView = { ...view, rows: mergedRows, satisfiedCount };

      return {
        ...state,
        phase: "reviewing",
        view: mergedView,
        statuses: nextStatuses,
        active: {
          priority: view.priority,
          question: view.question,
        },
        answerDraft: "",
        firstScanCount:
          state.firstScanCount === null && result.mode === "full"
            ? satisfiedCount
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

    case "EDIT_DRAFT":
      return { ...state, phase: "input", error: null };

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

// v2: ScanViewModel gained submitPerception — older snapshots miss it, so
// they are dropped rather than restored into a shape the code no longer fits.
const STORAGE_KEY = "edubridge.quickcheck.v2";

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
  // strings never live in this file (CLAUDE.md code style).
  errorCopy: { scanFailed: string; answerFailed: string }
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
      const knownStatuses: Record<string, PointStatus> = {};
      for (const id of state.confirmedByAnswer) knownStatuses[id] = "satisfied";
      for (const id of state.skipped) {
        if (!(id in knownStatuses)) knownStatuses[id] = "skipped";
      }
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 20000);
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          criterionId,
          text: state.draft,
          knownStatuses,
          questionHistory: state.questionHistory,
          mock: new URLSearchParams(window.location.search).has("mock"),
        }),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (!res.ok) throw new Error(`scan failed (${res.status})`);
      const response = (await res.json()) as AnalyzeResponse;
      dispatch({ type: "SCAN_OK", seq, response });
    } catch {
      dispatch({ type: "SCAN_FAIL", seq, error: errorCopy.scanFailed });
    }
  }, [criterionId, state.draft, state.confirmedByAnswer, state.skipped, state.questionHistory, errorCopy.scanFailed]);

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
          questionHistory: state.questionHistory,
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
  }, [criterionId, state.active, state.answerDraft, state.draft, state.statuses, state.questionHistory, errorCopy.answerFailed]);

  const reset = useCallback(() => {
    clearSession();
    dispatch({ type: "RESET" });
  }, []);

  return { state, dispatch, scan, submitAnswer, reset };
}
