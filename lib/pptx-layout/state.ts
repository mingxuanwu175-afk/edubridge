import type { LayoutFinding } from "../types";

/**
 * F15 design §2, §7 L10: the layout button's state, a pure reducer kept in the panel's own
 * component state. Never in the quick-check or portfolio reducer, never in browser storage, so
 * nothing of it can reach a scan, an answer or a saved session.
 */

export type LayoutState =
  | { kind: "idle"; seq: number }
  | { kind: "running"; seq: number }
  | { kind: "done"; seq: number; findings: LayoutFinding[] }
  | { kind: "unreadable"; seq: number }
  /** a different file was chosen after a result: the old result is dropped */
  | { kind: "stale"; seq: number };

export type LayoutAction =
  | { type: "PRESS" }
  | { type: "RESULT"; seq: number; findings: LayoutFinding[] | null }
  | { type: "FILE_CHANGED" };

export const initialLayout: LayoutState = { kind: "idle", seq: 0 };

export function layoutReducer(state: LayoutState, action: LayoutAction): LayoutState {
  switch (action.type) {
    case "PRESS":
      // a run in progress cannot be started again
      if (state.kind === "running") return state;
      return { kind: "running", seq: state.seq + 1 };
    case "RESULT":
      // a result for an earlier press (or an earlier file) is dropped: invariant 4's rule, for this block
      if (state.kind !== "running" || action.seq !== state.seq) return state;
      return action.findings === null ? { kind: "unreadable", seq: state.seq } : { kind: "done", seq: state.seq, findings: action.findings };
    case "FILE_CHANGED":
      if (state.kind === "idle") return { kind: "idle", seq: state.seq + 1 };
      return { kind: "stale", seq: state.seq + 1 };
  }
}

export const canPressLayout = (state: LayoutState) => state.kind !== "running";
