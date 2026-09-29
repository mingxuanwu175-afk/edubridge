import { describe, expect, it, vi } from "vitest";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { POST } from "@/app/api/teacher/route";
import { clearTeacherCache } from "@/lib/ai/teacher";
import { getTeacherPack } from "@/content/tasks/loader";
import { analysisModel } from "@/lib/ai/client";
import { analysisEffort } from "@/lib/ai/effort";
import { isMockForced } from "@/lib/env";
import { ANSWER_BACKGROUND } from "./fixtures/teacher-answer-samples";
import { loadEnvLocal } from "./helpers/env";

/**
 * T1 step 5 — the hint walkthrough. Paid, so gated:
 *
 *   RUN_HINT_WALKTHROUGH=1 HINT_LANG=en npx vitest run test/teacher-hint-walkthrough.test.ts
 *   RUN_HINT_WALKTHROUGH=1 HINT_LANG=zh npx vitest run test/teacher-hint-walkthrough.test.ts
 *
 * Every machine-judgeable teacher item, at least two answers each — one that
 * says nothing the item asks for, one that gives part of it — through the REAL
 * /api/teacher route and the real model. Records the verdict, the hint the
 * student would see (or none) and, since T1 addendum 4, which of the product
 * owner's parts the call named (ids from the route's own log, words from the
 * pack), how many returned ids named nothing, and every reply that named
 * nothing it was given. The file is kept whole: it is how the product owner
 * reads what students will see.
 *
 * The answers are constructed; no person in them is real.
 */

loadEnvLocal();
const enabled = process.env.RUN_HINT_WALKTHROUGH === "1";
const LANG = process.env.HINT_LANG === "zh" ? "zh" : "en";

const ANSWERS: Record<"en" | "zh", Array<[string, string, string]>> = {
  // [item slug, what the answer is, the answer]
  en: [
    ["name", "says nothing the item asks for", "I don't know."],
    ["name", "a role instead of a name", "A Grade 9 student."],
    ["age", "says nothing the item asks for", "I don't know."],
    ["age", "an age, nothing about the survey", "She is 16."],
    ["bio", "says nothing the item asks for", "I don't know."],
    ["bio", "background with no link to the task", "She grew up by the sea and has two cats."],
    ["tasks", "says nothing the item asks for", "I don't know."],
    ["tasks", "one thing, not two", "She does homework."],
    ["characteristics", "says nothing the item asks for", "I don't know."],
    ["characteristics", "who they are, no traits", "She is a student at our school."],
    ["quote", "says nothing the item asks for", "I don't know."],
    ["quote", "a quote with no link to the survey's written answers", "'I love pizza on Fridays.'"],
    ["majority", "says nothing the item asks for", "I don't know."],
    ["majority", "one detail, not two", "She is 13."],
  ],
  zh: [
    ["name", "says nothing the item asks for", "我不知道。"],
    ["name", "a role instead of a name", "一个九年级学生。"],
    ["age", "says nothing the item asks for", "我不知道。"],
    ["age", "an age, nothing about the survey", "她 16 岁。"],
    ["bio", "says nothing the item asks for", "我不知道。"],
    ["bio", "background with no link to the task", "她在海边长大，养了两只猫。"],
    ["tasks", "says nothing the item asks for", "我不知道。"],
    ["tasks", "one thing, not two", "她写作业。"],
    ["characteristics", "says nothing the item asks for", "我不知道。"],
    ["characteristics", "who they are, no traits", "她是我们学校的学生。"],
    ["quote", "says nothing the item asks for", "我不知道。"],
    ["quote", "a quote with no link to the survey's written answers", "“我最喜欢星期五吃披萨。”"],
    ["majority", "says nothing the item asks for", "我不知道。"],
    ["majority", "one detail, not two", "她 13 岁。"],
  ],
};

/** T1 addendum 4: which parts the call named (ids from the route's own log line), and their words from the pack. */
function named(logged: string[], slug: string): { parts: string[]; partWords: string[]; dropped: number | null } {
  // the call's own result line: "[teacher] hint <tag> parts=…", "… hint none …" or "… hint unusable …"
  const line = logged.find((l) => /^\[teacher\] hint (none |unusable )?[^ ]+@/.test(l));
  const m = line?.match(/parts=(\S+)/);
  const ids = m && m[1] !== "-" ? m[1].split(",") : [];
  const d = line?.match(/dropped=(\d+)/);
  const q = getTeacherPack("xcl-g9-lighting", "A1")!.display.items.find((i) => i.id === `task:xcl-g9-lighting.${slug}`)!.question!;
  const parts = LANG === "zh" ? q.in_answer_parts_zh : q.in_answer_parts_en;
  return { parts: ids, partWords: ids.map((id) => parts[Number(id.slice(1)) - 1]), dropped: d ? Number(d[1]) : null };
}

function timing(logged: string[]): { untilVerdictMs: number | null; hintCall: string | null } {
  const line = logged.find((l) => l.startsWith("[teacher] answer timing"));
  if (!line) return { untilVerdictMs: null, hintCall: null };
  const v = line.match(/until-verdict=(\d+)ms/);
  const h = line.match(/hint=(\S+)/);
  return { untilVerdictMs: v ? Number(v[1]) : null, hintCall: h ? h[1] : null };
}

describe.runIf(enabled)(`teacher hint walkthrough (${LANG})`, () => {
  it("records every hint, kept and thrown away", { timeout: 20 * 60 * 1000 }, async () => {
    if (isMockForced()) throw new Error("MOCK_MODE=1 is set — the walkthrough needs the real model");
    clearTeacherCache();
    const rows: unknown[] = [];
    for (const [slug, kind, answer] of ANSWERS[LANG]) {
      const logged: string[] = [];
      const spies = (["info", "warn"] as const).map((m) =>
        vi.spyOn(console, m).mockImplementation((...args: unknown[]) => void logged.push(args.map(String).join(" ")))
      );
      let reply: { state: string; items: Array<{ status: string }>; hint?: string | null };
      try {
        const res = await POST(
          new Request("http://localhost/api/teacher", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              mode: "answer",
              criterionId: "A1",
              teacherTaskId: "xcl-g9-lighting",
              itemId: `task:xcl-g9-lighting.${slug}`,
              answer,
              scannedText: ANSWER_BACKGROUND,
              lang: LANG,
            }),
          })
        );
        reply = await res.json();
      } finally {
        for (const s of spies) s.mockRestore();
      }
      rows.push({
        item: slug,
        kind,
        answer,
        verdict: reply.items[0]?.status ?? reply.state,
        hint: reply.hint ?? null,
        rejected: logged.filter((l) => l.startsWith("[teacher] hint rejected")),
        failed: logged.filter((l) => l.startsWith("[teacher] hint call failed") || l.startsWith("[teacher] hint: no text")),
        // The model's own empty list — "I can't name a part" — the fixed
        // sentence shows. T1 addendum 4: more than half of these stops the
        // round. A reply naming nothing it was given is not one of them.
        noGap: logged.some((l) => l.startsWith("[teacher] hint none")),
        unusable: logged.some((l) => l.startsWith("[teacher] hint unusable")),
        // T1 addendum 4: which parts it named, their words, ids it dropped
        ...named(logged, slug),
        // T1 addendum 3: both calls' times, from the route's own timing line —
        // "until-verdict" from request entry to verdict; the hint as
        // "<took>/<budget>", "skipped" (too little time left) or "none" (no call due)
        ...timing(logged),
      });
    }
    const noGapCount = (rows as Array<{ noGap: boolean }>).filter((r) => r.noGap).length;
    const unusableCount = (rows as Array<{ unusable: boolean }>).filter((r) => r.unusable).length;
    const dir = join(process.cwd(), "test", "results");
    mkdirSync(dir, { recursive: true });
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    writeFileSync(
      join(dir, `teacher-hint-walkthrough-${LANG}-${stamp}.json`),
      JSON.stringify({ lang: LANG, model: analysisModel(), effort: analysisEffort(), noGapCount, unusableCount, rows }, null, 2)
    );
    expect(rows.length).toBe(ANSWERS[LANG].length);
  });
});

describe.runIf(!enabled)("teacher hint walkthrough (skipped)", () => {
  it("set RUN_HINT_WALKTHROUGH=1 (and HINT_LANG=en|zh) to run the paid walkthrough", () => {
    expect(true).toBe(true);
  });
});
