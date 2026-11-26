import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { getStagedTeacherPack, getTeacherPack } from "@/content/tasks/loader";
import { settleTeacherAnswer } from "@/lib/ai/teacher";
import { D1_TEACHER_ANSWER_CASES } from "./fixtures/g10-teacher-d1";

/**
 * F13 fix (the architect's ruling after the answer-only battle, 2026-11-26): on the ANSWER path,
 * one quote that lists several items with commas, semicolons or "and" counts as that many
 * instances; every listed item is part of the verbatim quote. The draft path is unchanged
 * (C1 and D1 judge no drafts). Replayed from the battle record where the host counted the
 * five-test sentence as one (g10-teacher-2026-11-26T05-51-46-771Z.json).
 */

const TASK = "xcl-g10-reverse-engineering";
const D1 = getTeacherPack(TASK, "D1") ?? getStagedTeacherPack(TASK, "D1")!;
const record = JSON.parse(readFileSync(join(process.cwd(), "test", "results", "g10-teacher", "g10-teacher-2026-11-26T05-51-46-771Z.json"), "utf8"));
const id = (slug: string) => `task:${TASK}.${slug}`;

describe("the answer path counts a listed quote by its items", () => {
  it("D1-TA-test_count-met, replayed: the five tests in one quote count as five (was one, count_short)", () => {
    const c = D1_TEACHER_ANSWER_CASES.find((x) => x.id === "D1-TA-test_count-met")!;
    const raw = record.D1.answerRuns[0][c.id].raw;
    expect(record.D1.answerRuns[0][c.id].item.status).toBe("not_met");
    expect(raw.status).toBe("met");
    expect(settleTeacherAnswer(D1, id("test_count"), c.answer, raw).item.status).toBe("met");
  });
  it("a quote with one item stays one; a listed quote not in the answer counts nothing; template wording still refused", () => {
    expect(settleTeacherAnswer(D1, id("test_count"), "I run an angle-hold test.", { status: "met", evidence_spans: ["an angle-hold test"] }).item.status).toBe("not_met");
    expect(settleTeacherAnswer(D1, id("test_count"), "I run two tests.", { status: "met", evidence_spans: ["a, b, c and d"] }).item.status).toBe("not_met");
  });
  it("a model 'not met' is never raised by counting", () => {
    expect(settleTeacherAnswer(D1, id("test_count"), "a grip test, a drop test, a fold test and a load test", { status: "not_met", evidence_spans: ["a grip test, a drop test, a fold test and a load test"] }).item.status).toBe("not_met");
  });
  it("Chinese lists count too (、，；和)", () => {
    const answer = "我做角度测试、尺寸检查、防滑测试和折叠测试。";
    expect(settleTeacherAnswer(D1, id("test_count"), answer, { status: "met", evidence_spans: ["角度测试、尺寸检查、防滑测试和折叠测试"] }).item.status).toBe("met");
  });
});
