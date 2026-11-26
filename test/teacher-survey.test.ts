import { describe, expect, it } from "vitest";
import { getTeacherPack } from "@/content/tasks/loader";
import { buildTeacherAnswerSystemPrompt, buildTeacherSystemPrompt } from "@/lib/ai/teacher";
import { TeacherPackSchema } from "@/lib/types";

/**
 * G10 teacher order, code change: the survey section comes from the pack, and a pack with no
 * survey builds no survey section at all. G9's prompts are pinned byte for byte in
 * test/prompt-dump.test.ts (both modes); this file covers the other side.
 */

const g9 = getTeacherPack("xcl-g9-lighting", "A1")!;
const machineId = g9.display.items.find((i) => i.machine && i.question)!.id;

function withoutSurvey() {
  const { survey: _s, written_responses: _w, survey_intro_en: _si, written_responses_intro_en: _wi, ...judge } = g9.judge;
  return TeacherPackSchema.parse({ ...g9, judge });
}

describe("a teacher pack with no survey", () => {
  it("parses, and its two lists are empty", () => {
    const p = withoutSurvey();
    expect(p.judge.survey).toEqual([]);
    expect(p.judge.written_responses).toEqual([]);
  });
  it("builds both prompts with no survey section, no persona, no n=50, no triple blank line, every criterion kept", () => {
    const p = withoutSurvey();
    const draft = buildTeacherSystemPrompt(p);
    const answer = buildTeacherAnswerSystemPrompt(p, machineId);
    for (const text of [draft, answer]) {
      expect(text).not.toContain("## THE SURVEY");
      expect(text).not.toContain("n=50");
      expect(text).not.toMatch(/\n\n\n/);
      expect(text).toContain("## OUTPUT");
    }
    expect(draft).not.toMatch(/persona should be built/);
    for (const c of Object.values(p.judge.criteria)) expect(draft).toContain(c);
    expect(draft).toMatch(/\n\n## OUTPUT/);
    expect(answer).toMatch(/## ITEM\n\n[\s\S]*\n\n## OUTPUT/);
  });
});

describe("the survey's introducing lines come from the pack", () => {
  it("one word changed in the pack is one word changed in the prompt", () => {
    const edited = TeacherPackSchema.parse({ ...g9, judge: { ...g9.judge, survey_intro_en: "The year survey the persona should be built from (n=50):" } });
    const draft = buildTeacherSystemPrompt(edited);
    expect(draft).toContain("The year survey the persona");
    expect(draft).not.toContain("The class survey the persona");
  });
});

describe("the schema keeps each list with its line (bites)", () => {
  const j = g9.judge;
  const parse = (judge: Record<string, unknown>) => TeacherPackSchema.safeParse({ ...g9, judge }).success;
  it("a survey without its line, or a line without a survey, does not load", () => {
    const { survey_intro_en: _a, ...noSurveyLine } = j;
    expect(parse(noSurveyLine)).toBe(false);
    expect(parse({ ...j, survey: [] })).toBe(false);
  });
  it("the same for the written responses", () => {
    const { written_responses_intro_en: _a, ...noLine } = j;
    expect(parse(noLine)).toBe(false);
    expect(parse({ ...j, written_responses: [] })).toBe(false);
  });
  it("the G9 pack as it is loads", () => {
    expect(parse(j)).toBe(true);
  });
});
