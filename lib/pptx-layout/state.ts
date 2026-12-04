import type { LayoutFinding, LayoutResult } from "../types";

/**
 * F15 design §2, §7 L10: the layout button's state, a pure reducer kept in the panel's own
 * component state. Never in the quick-check or portfolio reducer, so nothing of it can reach a
 * scan, an answer or a part's saved session.
 *
 * Persona fix round 2026-12-04b, item 3: a finished result may be handed back in (the portfolio
 * page keeps it for the visit under a key of its own), so it is still shown after the parts are
 * checked and the page is opened again, when the file itself is no longer in memory.
 */

export type LayoutState =
  | { kind: "idle"; seq: number }
  | { kind: "running"; seq: number }
  | { kind: "done"; seq: number; findings: LayoutFinding[]; contrastUnchecked: number[] }
  | { kind: "unreadable"; seq: number }
  /** a different file was chosen after a result: the old result is dropped */
  | { kind: "stale"; seq: number };

export type LayoutAction =
  | { type: "PRESS" }
  | { type: "RESULT"; seq: number; findings: LayoutFinding[] | null; contrastUnchecked?: number[] }
  | { type: "FILE_CHANGED" };

export const initialLayout: LayoutState = { kind: "idle", seq: 0 };
/** The state a panel starts in: a result kept from earlier in this visit is shown as it was. */
export const layoutFrom = (saved: LayoutResult | null | undefined): LayoutState =>
  saved ? { kind: "done", seq: 0, findings: saved.findings, contrastUnchecked: saved.contrastUnchecked } : initialLayout;

export function layoutReducer(state: LayoutState, action: LayoutAction): LayoutState {
  switch (action.type) {
    case "PRESS":
      // a run in progress cannot be started again
      if (state.kind === "running") return state;
      return { kind: "running", seq: state.seq + 1 };
    case "RESULT":
      // a result for an earlier press (or an earlier file) is dropped: invariant 4's rule, for this block
      if (state.kind !== "running" || action.seq !== state.seq) return state;
      return action.findings === null
        ? { kind: "unreadable", seq: state.seq }
        : { kind: "done", seq: state.seq, findings: action.findings, contrastUnchecked: action.contrastUnchecked ?? [] };
    case "FILE_CHANGED":
      if (state.kind === "idle") return { kind: "idle", seq: state.seq + 1 };
      return { kind: "stale", seq: state.seq + 1 };
  }
}

export const canPressLayout = (state: LayoutState) => state.kind !== "running";
