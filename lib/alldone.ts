import { fillTemplate } from "./viewmodel";
import type { UiCopy } from "./types";

/**
 * What the "nothing left to answer" panel says (fix round F3).
 *
 * Two persona testers read it while their teacher's requirements still had
 * unanswered questions on the page, and one read "every checkpoint is
 * confirmed" as "you are done" although two checkpoints were confirmed only
 * from answers that were never inserted. The panel now says only what is
 * guaranteed, and names the teacher's open questions when there are any.
 */
export function allDoneCopy(
  fixnext: UiCopy["fixnext"],
  scanLabel: string,
  state: { setAside: boolean; teacherOpen: boolean; answersPending: boolean }
): { title: string; lines: string[]; summaryButton: boolean } {
  const title = state.teacherOpen
    ? fixnext.all_done_teacher_title
    : state.setAside
      ? fixnext.all_done_set_aside_title
      : fixnext.all_done_title;
  const lines = [state.setAside ? fixnext.all_done_set_aside_body : fixnext.all_done_body];
  if (state.answersPending) {
    lines.push(fillTemplate(fixnext.all_done_answers_note, { scan: scanLabel }));
  }
  // A2 fix round 1, U4: that line tells the student to open the Summary, so
  // the card carries the button that does (the parked card's own label).
  return { title, lines, summaryButton: state.answersPending };
}
