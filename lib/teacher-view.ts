import { fillTemplate } from "./viewmodel";

/**
 * The teacher layer on the client (round 4, D3/D4/D5) — pure functions, no
 * content imports. The server ships a rendering-ready catalog in the page
 * chrome (invariant 1); this file only picks from it. Teacher items are
 * counted ONLY in the teacher layer's own blue bar (fix round F5, product
 * owner's ruling 3): they never reach the official progress, the "n of 5",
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
  /**
   * Persona fix round 2026-11-27, item 1: the tasks whose pack for this board is judged from
   * answers only (judge.draft_call "off"). A yes/no about the pack, never its judge block.
   */
  answersOnly: string[];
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
  /**
   * T1: the server's line for that not-confirmed answer — since T1 addendum 4,
   * the missing parts in the product owner's own words, in a fixed frame — with
   * the language it is in. null when the server sent none.
   */
  answerHint: { itemId: string; text: string; lang: "en" | "zh" } | null;
  /**
   * Persona fix round 2026-11-27, item 1: this task's pack is judged from answers only, so a
   * scan (whose draft check confirms nothing) must not end the answered ticks. Optional: a
   * session saved before it reads as false until the page sets the task again.
   */
  answersOnly?: boolean;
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
  answerHint: null,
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
 * A2 fix round 1, U10: "My school isn't listed" is kept under the selection's
 * own key, in this tab only, as this marker. Nothing is sent anywhere: the
 * check runs on the official criteria, as with no selection at all. Choosing
 * a school afterwards overwrites it.
 */
export const NOT_LISTED = { notListed: true } as const;

/** The stored value read back: a validated choice, the marker, or nothing. */
export function readStoredSelection(
  raw: string | null,
  catalog: TeacherCatalogVM
): { selection: TeacherSelection | null; notListed: boolean } {
  if (!raw) return { selection: null, notListed: false };
  try {
    const value: unknown = JSON.parse(raw);
    if (value && typeof value === "object" && (value as { notListed?: unknown }).notListed === true) {
      return { selection: null, notListed: true };
    }
    return { selection: validateSelection(value, catalog), notListed: false };
  } catch {
    return { selection: null, notListed: false };
  }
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

/**
 * A2 fix round 1, U12: the small line under a teacher whose notes do not
 * cover this board, shown before it is chosen. Three testers chose their own
 * teacher on A2 and only then read that the check stays on the official
 * criteria. Same test as activeTeacher's no-pack case: no catalog items.
 */
export function noPackTag(catalog: TeacherCatalogVM, taskId: string, tag: string): string | null {
  return catalog.items[taskId] ? null : tag;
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
  /** item 1 (persona fix round 2026-11-27): the answers-only line, only for such a pack */
  answersOnlyNote?: string | null;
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
    /** item 1: absent in callers that predate it */
    answers_only_note?: string;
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
    answersOnlyNote: t.answersOnly && copy.answers_only_note ? copy.answers_only_note : null,
    line: view.kind === "line" ? view.text : null,
    checkYourself: copy.check_yourself,
    items: items.map((it) => {
      const mark = teacherMark(it, t);
      return { id: it.id, label: it.label, mark, markLabel: markLabel[mark], answers: confirmedTeacherAnswers(t, it.id) };
    }),
  };
}

// ── fix round: three readers of teacherMark, and one label helper ──────────
//
// F3, F4 and F5 all take their input from `teacherMark` above and nowhere
// else. None of them may write a second set of mark rules, and none may infer
// "can this be answered" or "where did it come from" from the counts.

/** F3: this item can be answered right now — judged, still a ring, has a question, has tries left. */
export function teacherAskable(item: TeacherItemVM, t: TeacherSlice): boolean {
  return (
    teacherJudged(t) &&
    teacherMark(item, t) === "ring" &&
    item.question !== null &&
    teacherAnswersLeft(t, item.id) > 0
  );
}

/**
 * F4: where the teacher layer stands for the all-clear moment. A ring outranks
 * an answer-lit tick, which outranks all-confirmed; "unjudged" until the
 * judgment finished. Read by the Summary's teacher sentence below.
 */
export type TeacherAllClearState = "unjudged" | "ring" | "answers" | "confirmed";

export function teacherAllClearState(items: TeacherItemVM[], t: TeacherSlice): TeacherAllClearState {
  if (!teacherJudged(t)) return "unjudged";
  const marks = items.map((i) => teacherMark(i, t));
  if (marks.includes("ring")) return "ring";
  // an answers-only pack: a tick from an answer is all the confirmation there is, so the
  // Summary must not ask for the answer to be inserted and scanned (item 1)
  if (marks.includes("tick_answer") && !t.answersOnly) return "answers";
  return "confirmed";
}

/**
 * Persona fix round 2026-11-27, item 1: the teacher copy as an answers-only pack reads it.
 * The two lines that send the student to the draft are replaced by ones that don't; every
 * other pack gets the copy unchanged.
 */
export function teacherCopyFor<T extends { answer_not_confirmed: string; answer_exhausted: string; answer_not_confirmed_answers_only: string; answer_exhausted_answers_only: string }>(
  copy: T,
  t: Pick<TeacherSlice, "answersOnly">
): T {
  return t.answersOnly
    ? { ...copy, answer_not_confirmed: copy.answer_not_confirmed_answers_only, answer_exhausted: copy.answer_exhausted_answers_only }
    : copy;
}

/** F4: the Summary's teacher sentence, read off teacherAllClearState. */
export function teacherAllClearInsert(
  items: TeacherItemVM[],
  t: TeacherSlice,
  copy: { all_clear_insert: string; all_clear_insert_answers: string; all_clear_insert_confirmed: string }
): string | null {
  switch (teacherAllClearState(items, t)) {
    case "unjudged":
      return null;
    case "ring":
      return copy.all_clear_insert;
    case "answers":
      return copy.all_clear_insert_answers;
    case "confirmed":
      return copy.all_clear_insert_confirmed;
  }
}

/**
 * F5: the teacher layer's own progress (product owner's ruling 3, 2026-09-23).
 * Counted the way the official bar counts — what the screen shows — and never
 * merged into it: teacher items stay out of the official progress, the
 * all-clear test, priority and the map. Only machine-judgeable items count;
 * a dashed box is not something this tool can confirm. Null until judged.
 */
export function teacherProgress(items: TeacherItemVM[], t: TeacherSlice): { met: number; total: number } | null {
  if (!teacherJudged(t)) return null;
  const machine = items.filter((i) => i.machine);
  const met = machine.filter((i) => {
    const mark = teacherMark(i, t);
    return mark === "tick" || mark === "tick_answer";
  }).length;
  return { met, total: machine.length };
}

/**
 * F7: what the selector's one line shows. Until a teacher is chosen the button
 * always invites — on the paste screen, the checklist and the Summary alike;
 * only a chosen teacher turns it into "Change".
 */
export function selectorRow(
  selection: TeacherSelection | null,
  catalog: TeacherCatalogVM,
  copy: { collapsed: string; expand: string; change: string; chip_official: string; chip_template: string; chip_not_listed: string },
  variant: "input" | "chip",
  notListed = false
): { line: string | null; chip: string | null; button: string } {
  // A2 fix round 1, U10: after "My school isn't listed" the folded row says
  // so, and the button reads Change, as it does once a teacher is chosen.
  if (notListed && !selection) return { line: null, chip: copy.chip_not_listed, button: copy.change };
  const hasTeacher = Boolean(selection?.taskId);
  const showLine = variant === "input" && !hasTeacher;
  return {
    line: showLine ? copy.collapsed : null,
    chip: showLine ? null : chipText(selection, catalog, copy),
    button: hasTeacher ? copy.change : copy.expand,
  };
}

/**
 * T1 step 4 — the sentence under a teacher question after the last try:
 *   a failed request     → the fixed "could not be checked" sentence (C33)
 *   not confirmed + hint → the hint, if it was written in the language on screen
 *   not confirmed        → the fixed "not confirmed" sentence (C31)
 *   anything else        → nothing
 * A hint in the other language is not shown: after a language switch the fixed
 * sentence speaks the student's language, and the hint would not.
 */
export function teacherAnswerNotice(
  teacher: Pick<TeacherSlice, "answerFailed" | "answerNotConfirmed" | "answerHint">,
  itemId: string,
  lang: "en" | "zh",
  copy: { answer_failed: string; answer_not_confirmed: string }
): string | null {
  if (teacher.answerFailed === itemId) return copy.answer_failed;
  if (teacher.answerNotConfirmed !== itemId) return null;
  const h = teacher.answerHint;
  return h && h.itemId === itemId && h.lang === lang ? h.text : copy.answer_not_confirmed;
}
