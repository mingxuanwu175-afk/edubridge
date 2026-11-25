import { normalizeText } from "../rules/normalize";
import { EXPRESSION_MIN_WORDS } from "../request-timing";
import type { ExpressionResponse } from "../types";

/**
 * F14 (design §2, §5.1): the expression button's state, a pure reducer kept in the block's
 * own component state. Never in the quick-check reducer or the saved session, so it cannot
 * reach a scan or an answer request (test/expression-isolation.test.ts).
 */

export type ExpressionState =
  | { kind: "idle"; seq: number }
  | { kind: "running"; seq: number; snapshot: string }
  | { kind: "done"; seq: number; snapshot: string; response: ExpressionResponse };

export type ExpressionAction =
  | { type: "PRESS"; snapshot: string }
  | { type: "REPLY"; seq: number; response: ExpressionResponse }
  | { type: "SCAN_STARTED" };

export const initialExpression: ExpressionState = { kind: "idle", seq: 0 };

export function expressionReducer(state: ExpressionState, action: ExpressionAction): ExpressionState {
  switch (action.type) {
    case "PRESS":
      return { kind: "running", seq: state.seq + 1, snapshot: action.snapshot };
    case "REPLY":
      // a reply to an earlier press is dropped (invariant 4's rule, for this block)
      if (state.kind !== "running" || action.seq !== state.seq) return state;
      return { kind: "done", seq: state.seq, snapshot: state.snapshot, response: action.response };
    case "SCAN_STARTED":
      // a scan takes over: the block goes back to its first look, nothing is kept
      return { kind: "idle", seq: state.seq + 1 };
  }
}

/** Under the minimum the button cannot be pressed and no call is made. */
export function tooShortForExpression(draft: string): boolean {
  return normalizeText(draft).wordCount < EXPRESSION_MIN_WORDS;
}

export type ExpressionPhase = "idle" | "running" | "stale" | "result";

/** What the block shows: a result only while the box still holds the text it was made from. */
export function expressionView(state: ExpressionState, draft: string): ExpressionPhase {
  if (state.kind === "idle") return "idle";
  if (state.kind === "running") return "running";
  return state.snapshot === draft ? "result" : "stale";
}

/** The button: never during a scan or a check, never on an empty or short draft. */
export function canPress(state: ExpressionState, draft: string, scanning: boolean): boolean {
  return !scanning && state.kind !== "running" && draft.trim().length > 0 && !tooShortForExpression(draft);
}
