import { fillTemplate } from "./viewmodel";

/**
 * The teacher layer on the client (round 4, D3/D4/D5) — pure functions, no
 * content imports. The server ships a rendering-ready catalog in the page
 * chrome (invariant 1); this file only picks from it. Nothing here is ever
 * counted: teacher items never reach the official progress, the "n of 5",
 * the all-green test, priority, the gap picker or the map.
 */

/** One teacher requirement as the client sees it, already in one language. */
export interface TeacherItemVM {
  id: string;
  /** the official row it renders on; null = "the whole piece" (C18) */
  checkpoint: string | null;
  /** false = the machine cannot see it: a dashed box, never a question */
  machine: boolean;
  label: string;
  question: { text: string; inAnswer: string } | null;
}

/** School -> task, in one language, for ONE board. `items` holds only tasks with a pack for it. */
export interface TeacherCatalogVM {
  schools: { id: string; name: string; tasks: { id: string; name: string }[] }[];
  items: Record<string, TeacherItemVM[]>;
}

/** What the student picked. Ids only, so it survives a language switch. */
export interface TeacherSelection {
  schoolId: string;
  /** null = the teacher column's first entry, "official criteria, no teacher notes" */
  taskId: string | null;
}

export type TeacherStatus =
  | "idle" // nothing requested (no teacher, or waiting for a scan to land)
  | "pending" // the official scan is running; the old teacher result is void
  | "checking" // the teacher request is in flight
  | "judged"
  | "mock"
  | "low_information"
  | "unavailable"
  | "no_pack";

export interface TeacherAnswerAttempt {
  text: string;
  status: "met" | "not_met";
  /** the verified quote from the answer; null when not confirmed */
  evidence: string | null;
  at: string;
}

/**
 * The reducer's teacher block. Kept OUTSIDE ChecklistRowVM on purpose: an
 * official answer replaces its whole row, and teacher data stored in the row
 * would be lost with it. Nothing in here ever feeds an official request.
 */
export interface TeacherSlice {
  /** the active teacher task for THIS board; null = official only (including the C12 fallback) */
  taskId: string | null;
  seq: number;
  /** the text the last landed scan judged — the only text a teacher request sends */
  scannedText: string | null;
  /** the text the running scan sent; becomes scannedText when that scan lands */
  pendingText: string | null;
  status: TeacherStatus;
  /** the draft judgment, by item id */
  items: Record<string, "met" | "not_met">;
  /** D5: every teacher answer this session, by item id — apart from the official answers */
  answers: Record<string, TeacherAnswerAttempt[]>;
  /** this scan generation: the quote an answer confirmed an item with */
  litByAnswer: Record<string, string>;
  /** this scan generation: unconfirmed answers per item (not_met; a failed request is not counted) */
  failedThisGen: Record<string, number>;
  answerSeq: number;
  answerPending: string | null;
  /** the item whose last answer request failed (C33) */
  answerFailed: string | null;
  /** the item whose last answer did not confirm it (C31) */
  answerNotConfirmed: string | null;
}

export const initialTeacher: TeacherSlice = {
  taskId: null,
  seq: 0,
  scannedText: null,
  pendingText: null,
  status: "idle",
  items: {},
  answers: {},
  litByAnswer: {},
  failedThisGen: {},
  answerSeq: 0,
  answerPending: null,
  answerFailed: null,
  answerNotConfirmed: null,
};

/** Unconfirmed answers allowed per item per scan generation (§9.6). */
export const TEACHER_ANSWER_BUDGET = 3;

/**
 * A stored selection, checked against the catalog. An unknown school or task,
 * or one no longer offered, falls back to official only (null).
 */
export function validateSelection(raw: unknown, catalog: TeacherCatalogVM): TeacherSelection | null {
  if (!raw || typeof raw !== "object") return null;
  const { schoolId, taskId } = raw as { schoolId?: unknown; taskId?: unknown };
  if (typeof schoolId !== "string") return null;
  const school = catalog.schools.find((s) => s.id === schoolId);
  if (!school) return null;
  if (taskId === null || taskId === undefined) return { schoolId, taskId: null };
  if (typeof taskId !== "string" || !school.tasks.some((t) => t.id === taskId)) return null;
  return { schoolId, taskId };
}

/**
 * Which teacher pack is in force for this board. A chosen task with no pack
 * for this board is the C12 case: the check runs on the official criteria
 * only, decided here from the catalog (the server's no_pack is the backstop).
 */
export function activeTeacher(
  selection: TeacherSelection | null,
  catalog: TeacherCatalogVM
): { taskId: string | null; noPack: boolean } {
  if (!selection?.taskId) return { taskId: null, noPack: false };
  if (!catalog.items[selection.taskId]) return { taskId: null, noPack: true };
  return { taskId: selection.taskId, noPack: false };
}

/** C10 / C11. The "Change" button is separate and never part of this text. */
export function chipText(
  selection: TeacherSelection | null,
  catalog: TeacherCatalogVM,
  copy: { chip_official: string; chip_template: string }
): string {
  const school = catalog.schools.find((s) => s.id === selection?.schoolId);
  const task = school?.tasks.find((t) => t.id === selection?.taskId);
  if (!school || !task) return copy.chip_official;
  return fillTemplate(copy.chip_template, { school: school.name, task: task.name });
}

/** Items by the official row they hang on; a null checkpoint goes to "the whole piece". */
export function groupTeacherItems(items: TeacherItemVM[], rowIds: string[]) {
  const byRow: Record<string, TeacherItemVM[]> = {};
  const wholePiece: TeacherItemVM[] = [];
  for (const it of items) {
    if (it.checkpoint !== null && rowIds.includes(it.checkpoint)) (byRow[it.checkpoint] ??= []).push(it);
    else wholePiece.push(it);
  }
  return { byRow, wholePiece };
}

export type TeacherMark = "tick" | "tick_answer" | "ring" | "dashed";

/**
 * One item's mark. Only meaningful in a judged (or mock) state — every other
 * state draws no box at all (invariant 8: nothing was checked, nothing is
 * marked). The dashed box is a static property: the machine never sees it.
 */
export function teacherMark(item: TeacherItemVM, t: TeacherSlice): TeacherMark {
  if (!item.machine) return "dashed";
  if (t.items[item.id] === "met") return "tick";
  if (t.litByAnswer[item.id] !== undefined) return "tick_answer";
  return "ring";
}

/**
 * Teacher-mode copy (C21, the teacher C22) only while a pack covers this board.
 * The server's no_pack reply is the C12 backstop: the block then says the check
 * is official only, so the footer must not claim teacher notes beside it.
 */
export function teacherCopyOn(t: TeacherSlice): boolean {
  return t.taskId !== null && t.status !== "no_pack";
}

/**
 * Choosing a school in the selector. Clicking the school already chosen changes
 * nothing — it must not drop the chosen teacher (and with it the teacher answers).
 */
export function selectSchool(current: TeacherSelection | null, schoolId: string): TeacherSelection {
  return current?.schoolId === schoolId ? current : { schoolId, taskId: null };
}

/** Boxes are drawn only for a finished judgment. */
export function teacherJudged(t: TeacherSlice): boolean {
  return t.taskId !== null && (t.status === "judged" || t.status === "mock");
}

/** How many unconfirmed answers this item has left in this scan generation. */
export function teacherAnswersLeft(t: TeacherSlice, itemId: string): number {
  return Math.max(0, TEACHER_ANSWER_BUDGET - (t.failedThisGen[itemId] ?? 0));
}

/**
 * Confirming teacher answers, full text, deduplicated — for the Summary's insert
 * and copy. `key` is the attempt's own time stamp, not its position: after a
 * teacher switch clears the answers, a new answer at the same position must not
 * inherit an old "Inserted."
 */
export function confirmedTeacherAnswers(t: TeacherSlice, itemId: string): { text: string; span: string | null; key: string }[] {
  const seen = new Set<string>();
  const out: { text: string; span: string | null; key: string }[] = [];
  for (const a of t.answers[itemId] ?? []) {
    const text = a.text.trim();
    if (a.status !== "met" || text.length === 0 || seen.has(text)) continue;
    seen.add(text);
    out.push({ text, span: a.evidence, key: a.at });
  }
  return out;
}

/**
 * What the teacher block shows. Boxes only for a finished judgment; every
 * other state is one sentence and no box (9.2, invariant 8): checking (C17),
 * failed (C15), too short (C16), no pack (C12). Nothing at all when no
 * teacher pack is in force, or when no scan has landed to judge.
 */
export function teacherBlockView(
  t: TeacherSlice,
  copy: { checking: string; failed: string; too_short: string; no_pack: string }
): { kind: "boxes" } | { kind: "line"; text: string } | { kind: "none" } {
  if (t.taskId === null) return { kind: "none" };
  switch (t.status) {
    case "judged":
    case "mock":
      return { kind: "boxes" };
    case "pending":
    case "checking":
      return { kind: "line", text: copy.checking };
    case "idle":
      return t.scannedText !== null ? { kind: "line", text: copy.checking } : { kind: "none" };
    case "unavailable":
      return { kind: "line", text: copy.failed };
    case "low_information":
      return { kind: "line", text: copy.too_short };
    case "no_pack":
      return { kind: "line", text: copy.no_pack };
  }
}

/** The Summary's teacher block (10.4), as data. */
export interface TeacherSummaryData {
  heading: string;
  /** a sentence instead of boxes (checking, failed, too short, no pack); null = boxes */
  line: string | null;
  checkYourself: string;
  items: {
    id: string;
    label: string;
    mark: TeacherMark;
    markLabel: string;
    /** confirming teacher answers, full text, for insert and copy; key = the attempt's own */
    answers: { text: string; span: string | null; key: string }[];
  }[];
}

export function teacherSummaryData(
  items: TeacherItemVM[],
  t: TeacherSlice,
  copy: {
    heading: string;
    check_yourself: string;
    checking: string;
    failed: string;
    too_short: string;
    no_pack: string;
    legend_blue_tick: string;
    legend_blue_ring: string;
    legend_dashed: string;
  }
): TeacherSummaryData | null {
  const view = teacherBlockView(t, copy);
  if (view.kind === "none" || items.length === 0) return null;
  const markLabel: Record<TeacherMark, string> = {
    tick: copy.legend_blue_tick,
    tick_answer: copy.legend_blue_tick,
    ring: copy.legend_blue_ring,
    dashed: copy.legend_dashed,
  };
  return {
    heading: copy.heading,
    line: view.kind === "line" ? view.text : null,
    checkYourself: copy.check_yourself,
    items: items.map((it) => {
      const mark = teacherMark(it, t);
      return { id: it.id, label: it.label, mark, markLabel: markLabel[mark], answers: confirmedTeacherAnswers(t, it.id) };
    }),
  };
}
