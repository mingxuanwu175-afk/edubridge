import { describe, expect, it } from "vitest";
import { getUiCopy } from "@/content/registry";
import { allDoneCopy } from "@/lib/alldone";

/**
 * A2 fix round 1, U4 (a bug shared by both boards): whenever the "nothing left
 * to answer" card tells the student to open the Summary
 * (`fixnext.all_done_answers_note`), the card carries a button that opens it.
 * Before, the line pointed at a button the card did not have, and on a phone
 * the Summary link sat below the whole checklist. Three kinds of card (plain,
 * set aside, the teacher's) × with and without that line.
 */

describe("U4 · the all-done card offers the Summary whenever it points there", () => {
  for (const lang of ["en", "zh"] as const) {
    const ui = getUiCopy(lang);
    const scan = ui.submit.final_scan_button;
    const kinds = [
      { name: "plain", setAside: false, teacherOpen: false },
      { name: "set aside", setAside: true, teacherOpen: false },
      { name: "teacher", setAside: false, teacherOpen: true },
    ];
    for (const k of kinds) {
      it(`${lang} · ${k.name}: the note and the button come together`, () => {
        const withNote = allDoneCopy(ui.fixnext, scan, { setAside: k.setAside, teacherOpen: k.teacherOpen, answersPending: true });
        expect(withNote.lines.at(-1)).toContain(scan);
        expect(withNote.summaryButton).toBe(true);
        const without = allDoneCopy(ui.fixnext, scan, { setAside: k.setAside, teacherOpen: k.teacherOpen, answersPending: false });
        expect(without.lines.some((l) => l.includes(scan))).toBe(false);
        expect(without.summaryButton).toBe(false);
      });
    }
  }
});
