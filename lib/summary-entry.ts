import type { SubmitReport } from "./submit";
import type { TeacherSummaryData } from "./teacher-view";

/**
 * A2 fix round 1, U3: what the Summary will hold, read off the same data its
 * render uses. The line under the Summary button and the hint under the draft
 * box named answers and open checkpoints whether or not the page had any: a
 * student who answered nothing was told about "Insert into draft".
 *
 * An answer counts only where an Insert button renders: every listed official
 * answer has one; the teacher block shows its answers, each with one, only
 * when it is not showing a single sentence instead (checking, failed, too
 * short, no pack).
 */
export function summaryHolds(
  report: Pick<SubmitReport, "answers" | "open">,
  teacher: TeacherSummaryData | null
): { answers: boolean; open: boolean } {
  const teacherAnswers =
    teacher !== null && teacher.line === null && teacher.items.some((i) => i.answers.length > 0);
  return { answers: report.answers !== null || teacherAnswers, open: report.open.length > 0 };
}

/** Which of the four lines goes under the Summary button. */
export function entryNoteKey(holds: {
  answers: boolean;
  open: boolean;
}): "entry_note" | "entry_note_answers_only" | "entry_note_open_only" | "entry_note_map_only" {
  if (holds.answers) return holds.open ? "entry_note" : "entry_note_answers_only";
  return holds.open ? "entry_note_open_only" : "entry_note_map_only";
}
