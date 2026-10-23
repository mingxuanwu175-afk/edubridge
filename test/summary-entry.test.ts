import { describe, expect, it } from "vitest";
import { entryNoteKey, summaryHolds } from "@/lib/summary-entry";
import type { SubmitReport } from "@/lib/submit";
import type { TeacherSummaryData } from "@/lib/teacher-view";

/**
 * A2 fix round 1, U3: Sophie answered nothing, yet the line under the Summary
 * button promised "Your answers, your draft as a map, and what is still open."
 * and the hint under the draft box explained "Insert into draft". The two lines
 * now follow what the Summary will actually hold.
 */

const answers = { heading: "", note: "", copyLabel: "", groups: [], plainText: "" } as unknown as NonNullable<SubmitReport["answers"]>;
const openRow = {} as SubmitReport["open"][number];
const report = (withAnswers: boolean, withOpen: boolean) => ({
  answers: withAnswers ? answers : null,
  open: withOpen ? [openRow] : [],
});
const teacher = (line: string | null, withAnswers: boolean): TeacherSummaryData => ({
  heading: "",
  line,
  checkYourself: "",
  items: [
    {
      id: "t1",
      label: "",
      mark: withAnswers ? "tick_answer" : "ring",
      markLabel: "",
      answers: withAnswers ? [{ text: "an answer", span: "an answer", key: "k" }] : [],
    },
  ],
});

describe("U3 · the line under the Summary button", () => {
  it("answers and open checkpoints: the line as it is now", () => {
    expect(entryNoteKey(summaryHolds(report(true, true), null))).toBe("entry_note");
  });
  it("answers, nothing open", () => {
    expect(entryNoteKey(summaryHolds(report(true, false), null))).toBe("entry_note_answers_only");
  });
  it("nothing to insert, something open", () => {
    expect(entryNoteKey(summaryHolds(report(false, true), null))).toBe("entry_note_open_only");
  });
  it("nothing to insert, nothing open: the map only (the strong draft)", () => {
    expect(entryNoteKey(summaryHolds(report(false, false), null))).toBe("entry_note_map_only");
  });
  it("only a teacher answer can be inserted", () => {
    expect(entryNoteKey(summaryHolds(report(false, false), teacher(null, true)))).toBe("entry_note_answers_only");
    expect(entryNoteKey(summaryHolds(report(false, true), teacher(null, true)))).toBe("entry_note");
  });
  it("teacher answers on record but the block shows a sentence: nothing to insert there", () => {
    expect(summaryHolds(report(false, false), teacher("checking…", true)).answers).toBe(false);
    expect(summaryHolds(report(false, false), teacher(null, false)).answers).toBe(false);
  });
});
