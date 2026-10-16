import { teacherAllClearState, teacherCopyOn, type TeacherAllClearState, type TeacherItemVM, type TeacherSlice } from "./teacher-view";

/**
 * The all-green celebration (product owner, 2026-10-08: 「搞个弹窗……就是有成就感
 * 然后搞个奖杯或者撒花啥的」). Display only: nothing here reaches a verdict.
 *
 * WHEN. The page turns all-green exactly when the Summary's all-clear line
 * would show — `buildSubmitReport(...).allClear` is non-null, read off that
 * one function and never re-derived here — and, with a teacher pack in force,
 * when the teacher layer has finished and shows no blue ring. A title saying
 * everything is confirmed would claim too much over a ring; while the teacher
 * check has not finished (or failed), whether there is a ring cannot be known,
 * so the page is neither green nor not-green and nothing changes.
 *
 * ONCE. It pops on the step from not-green to green. Staying green through a
 * re-scan does not pop it again; dropping out and coming back does. The last
 * known state lives in the session (useQuickCheck `lastAllGreen`), so a reload
 * of a page already green does not pop it either.
 */

/** true, false, or null when it cannot be told yet (the teacher check is not done). */
export function pageAllGreen(input: {
  /** buildSubmitReport(...).allClear: non-null exactly when the all-clear line shows */
  officialAllClear: string | null;
  /** a teacher pack covers this board (selection made, and not the server's no_pack) */
  teacherInForce: boolean;
  teacher: TeacherAllClearState;
}): boolean | null {
  if (input.officialAllClear === null) return false;
  if (!input.teacherInForce) return true;
  if (input.teacher === "unjudged") return null;
  return input.teacher !== "ring";
}

/**
 * The page's own reading, assembled the one way the screen does it: the
 * teacher block counts while a pack covers this board (teacherCopyOn, the same
 * test as the teacher-mode footer), and its state comes off the marks the
 * Summary's teacher sentence is chosen from (teacherAllClearState).
 */
export function pageAllGreenFor(officialAllClear: string | null, items: TeacherItemVM[], t: TeacherSlice): boolean | null {
  return pageAllGreen({ officialAllClear, teacherInForce: teacherCopyOn(t), teacher: teacherAllClearState(items, t) });
}

/**
 * The dialog's body: the board's all-clear line, first sentence only (the
 * product owner, 2026-10-10: 「1①」). The Summary keeps both sentences.
 */
export function celebrationBody(allClear: { lead: string } | null): string | null {
  return allClear?.lead ?? null;
}

/** One step: does it pop now, and what is the last known state after this step. */
export function celebrationStep(lastAllGreen: boolean, now: boolean | null): { pop: boolean; lastAllGreen: boolean } {
  if (now === null) return { pop: false, lastAllGreen };
  return { pop: now && !lastAllGreen, lastAllGreen: now };
}
