import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * The teacher layer's questions and answers never reach an official call
 * (round 4, D5; addendum 三.2; stop condition 10). Two pins:
 *
 *  - structural: the builder of the official body — and so of its "earlier
 *    answers" list — cannot even be handed the teacher block (a type error,
 *    not a filter);
 *  - route level: a session that holds teacher answers goes through the
 *    hook's own body function and the REAL /api/answer route, and the request
 *    that reaches the model carries no teacher stem, no `task:` id and no
 *    teacher answer. The Anthropic client is the only mock.
 */

const sent: Array<Record<string, unknown>> = [];
vi.mock("@/lib/ai/client", async (importOriginal) => {
  const orig = await importOriginal<typeof import("@/lib/ai/client")>();
  return {
    ...orig,
    getAnthropicClient: () => ({
      messages: {
        create: async (params: Record<string, unknown>) => {
          sent.push(params);
          // the request is what is under test; the route degrades honestly
          throw new Error("recorded, not answered");
        },
      },
    }),
  };
});

import { getContentPack, getUiCopy } from "@/content/registry";
import { getTeacherPack } from "@/content/tasks/loader";
import { runMockScan } from "@/lib/mock";
import { buildScanViewModel } from "@/lib/viewmodel";
import { buildOfficialAnswerBody } from "@/lib/answer-request";
import { AnswerRequestSchema, type AnalyzeResponse, type TeacherResponse } from "@/lib/types";
import { initialState, officialAnswerBody, reducer, type QuickCheckState } from "@/hooks/useQuickCheck";
import { POST } from "@/app/api/answer/route";

const pack = getContentPack("A1")!;
const teacherPack = getTeacherPack("xcl-g9-lighting", "A1")!;
const DRAFT =
  "Many students struggle to find a suitable desk lamp for studying, drawing and using screens, because most lamps are designed for looks rather than for the way students work at night.";

function scanned(): QuickCheckState {
  const result = runMockScan(pack, DRAFT, {}, "en");
  const response: AnalyzeResponse = {
    result,
    views: {
      en: buildScanViewModel(pack, getUiCopy("en"), result, "en"),
      zh: buildScanViewModel(pack, getUiCopy("zh"), result, "zh"),
    },
  };
  let s: QuickCheckState = { ...initialState, draft: DRAFT };
  s = reducer(s, { type: "SCAN_START", seq: 1, text: DRAFT });
  s = reducer(s, { type: "SCAN_OK", seq: 1, response });
  return s;
}

/** A session with a teacher in force and a teacher answer on every item, met and not. */
function sessionWithTeacherAnswers(): QuickCheckState {
  let s = scanned();
  s = reducer(s, { type: "TEACHER_SET_TASK", taskId: "xcl-g9-lighting" });
  s = reducer(s, { type: "TEACHER_START", seq: s.teacher.seq + 1 });
  const judged: TeacherResponse = {
    state: "judged",
    items: teacherPack.display.items.filter((i) => i.machine).map((i) => ({ itemId: i.id, status: "not_met" as const, evidence: null })),
  };
  s = reducer(s, { type: "TEACHER_OK", seq: s.teacher.seq, taskId: "xcl-g9-lighting", response: judged });
  teacherPack.display.items
    .filter((i) => i.machine)
    .forEach((item, n) => {
      const text = `TEACHER-ANSWER-${n} Mia is 13 and studies at the desk in her bedroom.`;
      const seq = s.teacher.answerSeq + 1;
      s = reducer(s, { type: "TEACHER_ANSWER_START", seq, itemId: item.id });
      const met = n % 2 === 0;
      s = reducer(s, {
        type: "TEACHER_ANSWER_OK",
        seq,
        itemId: item.id,
        text,
        response: { state: "judged", items: [{ itemId: item.id, status: met ? "met" : "not_met", evidence: met ? text : null }] },
      });
    });
  // and an OFFICIAL run on the checkpoint in focus, which must go through
  const pointId = s.activePointId!;
  const qid = s.views!.en.rows.find((r) => r.pointId === pointId)!.question!.id;
  return {
    ...s,
    answersThisGen: { [pointId]: [{ questionId: qid, text: "OFFICIAL-PRIOR answer" }] },
    answerDraft: "OFFICIAL-CURRENT answer",
  };
}

/** Everything of the teacher layer that must never appear in an official request. */
function teacherLeaks(serialised: string): string[] {
  const hits: string[] = [];
  if (serialised.includes("task:")) hits.push("a task: id");
  if (serialised.includes("TEACHER-ANSWER")) hits.push("a teacher answer");
  for (const item of teacherPack.display.items) {
    if (!item.question) continue;
    for (const s of [item.question.en, item.question.zh, item.question.in_answer_en, item.question.in_answer_zh]) {
      if (serialised.includes(JSON.stringify(s).slice(1, -1))) hits.push(`teacher question text: ${s.slice(0, 30)}`);
    }
  }
  for (const s of [teacherPack.judge.brief_en, ...Object.values(teacherPack.judge.criteria), ...teacherPack.judge.survey]) {
    if (serialised.includes(JSON.stringify(s).slice(1, -1))) hits.push(`judge text: ${s.slice(0, 30)}`);
  }
  return hits;
}

async function postOfficial(body: unknown) {
  const res = await POST(
    new Request("http://localhost/api/answer", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) })
  );
  return res.status;
}

beforeEach(() => {
  sent.length = 0;
  delete process.env.MOCK_MODE;
});

describe("structural: the official body cannot be handed the teacher block", () => {
  it("a whole session, or any input carrying `teacher`, does not type-check (npx tsc)", () => {
    const s = sessionWithTeacherAnswers();
    const inputs = {
      criterionId: "A1",
      pointId: "persona",
      questionId: "q",
      answer: "a",
      draftText: DRAFT,
      knownStatuses: {},
      targetLabels: {},
      projectFrame: null,
      attemptsThisGen: {},
      priorAnswers: [],
      generationAttempts: [],
      targetSubId: null,
      boardSubElements: {},
      questionHistory: { askedIds: [], timesTargeted: {} },
      lang: "en" as const,
      mock: false,
    };
    // @ts-expect-error — the teacher block is unreachable by type, not filtered out afterwards
    buildOfficialAnswerBody({ ...inputs, teacher: s.teacher });
    // @ts-expect-error — nor can the session be passed whole
    buildOfficialAnswerBody(s);
    expect(buildOfficialAnswerBody(inputs).criterionId).toBe("A1");
  });

  it("the body the hook sends has exactly the official request's fields", () => {
    const body = officialAnswerBody(sessionWithTeacherAnswers(), "A1", false);
    expect(AnswerRequestSchema.strict().safeParse(body).success).toBe(true);
    expect(Object.keys(body)).not.toContain("teacher");
  });
});

describe("route level: the real /api/answer, from a session holding teacher answers", () => {
  it("the official request carries the official run and nothing of the teacher layer", async () => {
    const s = sessionWithTeacherAnswers();
    // the session really does hold teacher answers, lit and unlit
    expect(Object.keys(s.teacher.answers)).toHaveLength(9);
    expect(Object.keys(s.teacher.litByAnswer).length).toBeGreaterThan(0);

    const body = officialAnswerBody(s, "A1", false);
    expect(await postOfficial(body)).toBe(200);
    // the route retries a failed call once — every request that left is checked
    expect(sent.length).toBeGreaterThan(0);
    const wire = JSON.stringify(sent);
    // positive control: the probe reaches the real request
    expect(wire).toContain("OFFICIAL-PRIOR answer");
    expect(wire).toContain("OFFICIAL-CURRENT answer");
    expect(teacherLeaks(JSON.stringify(body))).toEqual([]);
    expect(teacherLeaks(wire)).toEqual([]);
  });

  it("the check bites: a teacher answer planted in the official run is caught on the wire", async () => {
    const s = sessionWithTeacherAnswers();
    const pointId = s.activePointId!;
    const planted = {
      ...s,
      answersThisGen: {
        [pointId]: [{ questionId: "task:xcl-g9-lighting.name", text: s.teacher.answers["task:xcl-g9-lighting.name"][0].text }],
      },
    };
    await postOfficial(officialAnswerBody(planted, "A1", false));
    expect(teacherLeaks(JSON.stringify(sent))).toContain("a teacher answer");
  });
});
