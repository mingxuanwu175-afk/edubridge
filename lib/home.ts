import type { UiCopy } from "./types";
import type { RefreshCopy } from "./ui-refresh-copy";

/**
 * The home page's data and arithmetic (spec: the home work order). Pure: the server
 * hands the client one `HomeBoardVM` per part (lib/chrome.ts buildHomeChrome), the
 * client reads each board's saved session in this browser and passes what it needs here.
 * Nothing in this file imports content, so the client stays criterion-blind
 * (architecture invariant 1).
 */

export interface HomeBoardVM {
  id: string;
  /** the first letter of the id: the criterion group the row sits under */
  letter: string;
  /** the board's name in each language, without its "A1 · " prefix (the id has its own column) */
  name: { en: string; zh: string };
  /** the official layer's checkpoint ids, in order; empty for a part this tool never checks */
  checkpoints: string[];
  /** the checkpoint names, in the same order and both languages, for the hover title */
  checkpointNames: { en: string; zh: string }[];
  /** a registered board this tool scans */
  checked: boolean;
}

export interface HomeLangChrome {
  refresh: RefreshCopy;
  copy: UiCopy["home"];
  /** a scanned row's count: the board page's own checklist.progress_template, the same sentence */
  progressTemplate: string;
  /** the explain-pages order: the rows' small link and the misconceptions link under the title */
  explain: { row_link: string; misconceptions_link: string };
  /** F10: saving every scanned part's progress as a picture */
  progressImage: { home_button: string; note: string; footer: string; failed: string };
  /** the whole-portfolio card's words: ui.portfolio title, subtitle and file note, reused as they are */
  portfolio: { title: string; subtitle: string; fileNote: string };
}

export interface HomeChrome {
  boards: HomeBoardVM[];
  en: HomeLangChrome;
  zh: HomeLangChrome;
}

/** What a square shows. "none" is a board nobody has scanned yet. */
export type CellState = "satisfied" | "uncertain" | "missing" | "none";

/** The part of a saved session the home page reads: the scan's views and each checkpoint's status. */
export interface SessionLite {
  views?: unknown;
  statuses?: Record<string, string> | null;
}

export interface BoardState {
  /** the board has a scan result in its session (not "has a draft"); see `short` for one that checked nothing */
  scanned: boolean;
  cells: CellState[];
  satisfied: number;
  total: number;
  /** F10: the last scan was a short draft's (mode low_information): nothing in it was checked */
  short?: boolean;
}

/** "A1 · Identify a Need" → "Identify a Need" (and "C ii · Technical Skills"): the id has its own column on a row. */
export function stripBoardPrefix(label: string): string {
  return label.replace(/^[A-D]\s?(?:[1-5]|iv|v|i{1,3})\s*[·.:：-]\s*/i, "");
}

/**
 * One board's squares. Only the official layer counts (the session's `statuses`, which
 * the teacher layer never writes to). A board whose session holds no scan result is
 * all "none", whatever its draft says; once it has one, a checkpoint with no recorded
 * status, or a skipped one, is "missing": the tool has nothing confirmed there.
 */
export function boardState(board: Pick<HomeBoardVM, "checkpoints">, session: SessionLite | null): BoardState {
  const total = board.checkpoints.length;
  const scanned = !!session && session.views != null && typeof session.views === "object";
  if (!scanned) return { scanned: false, cells: board.checkpoints.map(() => "none" as const), satisfied: 0, total };
  const statuses = session.statuses && typeof session.statuses === "object" ? session.statuses : {};
  const cells = board.checkpoints.map((id): CellState => {
    const s = statuses[id];
    return s === "satisfied" ? "satisfied" : s === "uncertain" ? "uncertain" : "missing";
  });
  const views = session.views as { en?: { mode?: string } };
  const short = views?.en?.mode === "low_information";
  // The architect (2026-11-26): a part whose last scan was a short draft's was not checked,
  // so its squares are grey ("not checked yet") and it shows no count, never empty boxes.
  if (short) return { scanned: true, short: true, cells: board.checkpoints.map(() => "none" as const), satisfied: 0, total };
  return { scanned: true, cells, satisfied: cells.filter((c) => c === "satisfied").length, total, ...(short ? { short: true } : {}) };
}

export type RowAction = "start" | "continue" | "results";

export function rowAction(state: BoardState): RowAction {
  if (!state.scanned) return "start";
  // a short draft is still there to write on
  if (state.short) return "continue";
  return state.satisfied === state.total ? "results" : "continue";
}

/**
 * The "pick up where you left off" card: the board last saved, when it is a checked
 * board, has a scan result and still has checkpoints not confirmed. Otherwise null.
 */
export function resumeTarget(
  lastBoard: string | null,
  boards: readonly HomeBoardVM[],
  states: Readonly<Record<string, BoardState>>
): { board: HomeBoardVM; left: number } | null {
  if (!lastBoard) return null;
  const board = boards.find((b) => b.id === lastBoard && b.checked);
  const state = board ? states[board.id] : undefined;
  if (!board || !state || !state.scanned || state.short) return null;
  const left = state.total - state.satisfied;
  return left > 0 ? { board, left } : null;
}

/** The sessionStorage key that holds the id of the board saved last; the id only, never a draft. */
export const LAST_BOARD_KEY = "edubridge.lastboard.v1";

/**
 * The home path's pick-up stop (restyle addendum 2): the board to resume when there is one;
 * otherwise the first checked board not yet all confirmed; null when every checked board is.
 */
export function pathStop(
  resume: { board: HomeBoardVM } | null,
  boards: readonly HomeBoardVM[],
  states: Readonly<Record<string, BoardState>>
): string | null {
  if (resume) return resume.board.id;
  const open = boards.find((b) => {
    const s = states[b.id];
    return b.checked && !(s && s.scanned && !s.short && s.total > 0 && s.satisfied === s.total);
  });
  return open ? open.id : null;
}
