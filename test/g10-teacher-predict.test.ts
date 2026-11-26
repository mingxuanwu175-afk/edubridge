import { describe, expect, it } from "vitest";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { getStagedTeacherPack, getTeacherPack } from "@/content/tasks/loader";
import { settleTeacherAnswer, settleTeacherVerdict } from "@/lib/ai/teacher";
import type { TeacherVerdict } from "@/lib/ai/teacher-schema";
import { C1_TEACHER_ANSWER_CASES, C1_TEACHER_CASES } from "./fixtures/g10-teacher-c1";
import { D1_TEACHER_ANSWER_CASES, D1_TEACHER_CASES } from "./fixtures/g10-teacher-d1";

/**
 * The G10 fix round's prediction (the architect's ruling, 2026-11-26: predict from the archived
 * verdicts, with the variance base, and commit before firing). Offline, no model: every archived
 * C1 and D1 reply of the first battle goes back through the new host rules, each quote sent both
 * ways. Written once:
 *
 *   RUN_G10_PREDICT=1 npx vitest run test/g10-teacher-predict.test.ts
 *
 * Limit, stated in the file it writes: the archived replies quote ONE instance per item, so the
 * count rule sees one instance on every counted item. The archive can show which counted cells
 * would fall if the model kept quoting one instance; it cannot show what the new output shape
 * (one quote per instance) will draw from the model. That is the battle's to measure.
 */

const TASK = "xcl-g10-reverse-engineering";
const ARCHIVE = "test/results/g10-teacher/g10-teacher-2026-11-26T00-45-55-049Z.json";
const enabled = process.env.RUN_G10_PREDICT === "1";

describe.runIf(enabled)("G10 fix-round prediction from the archive", () => {
  it("writes the prediction", () => {
    const record = JSON.parse(readFileSync(join(process.cwd(), ARCHIVE), "utf8"));
    const out: string[] = [
      "# G10 fix round: prediction from the archived first battle (offline, before any fix-round run)",
      "",
      `Archive: \`${ARCHIVE}\` (tier 乙, one run: the variance base is ONE run per cell, so a cell that moves here may not move on the night, and the reverse).`,
      "Every archived reply goes through the new host rules (template wording, counted items); each archived single quote is sent both as `evidence_span` and as a one-entry `evidence_spans`.",
      "The C1 split into two calls cannot be replayed (it changes what the model sees); its three target cells are battle-only.",
      "",
    ];
    const totals = { fixedForbidden: 0, mustLostTemplate: 0, mustLostCount: 0, otherMoves: 0 };
    for (const b of ["C1", "D1"] as const) {
      const pack = (getTeacherPack(TASK, b) ?? getStagedTeacherPack(TASK, b))!;
      const drafts = b === "C1" ? C1_TEACHER_CASES : D1_TEACHER_CASES;
      const answers = b === "C1" ? C1_TEACHER_ANSWER_CASES : D1_TEACHER_ANSWER_CASES;
      out.push(`## ${b}`, "", "| card / answer | item | archived | now | cause | expectation |", "|---|---|---|---|---|---|");
      for (const c of drafts.filter((x) => x.state === "judged")) {
        const arch = record[b].draftRuns[0][c.id];
        if (!arch?.raw) continue;
        const raw = Object.fromEntries(Object.entries(arch.raw as Record<string, { status: string; evidence_span: string | null }>).map(([k, v]) => [k, { ...v, evidence_spans: v.evidence_span ? [v.evidence_span] : [] }])) as TeacherVerdict;
        const now = settleTeacherVerdict(pack, c.text, raw);
        for (const item of now.items) {
          const was = arch.items.find((i: { itemId: string }) => i.itemId === item.itemId).status;
          if (was === item.status) continue;
          const slug = item.itemId.slice(item.itemId.lastIndexOf(".") + 1);
          const tag = c.must.includes(slug as never) ? "must" : c.forbidden.includes(slug as never) ? "FORBIDDEN" : "either";
          const cause = now.causes?.[item.itemId] ?? "?";
          if (tag === "FORBIDDEN") totals.fixedForbidden++;
          else if (tag === "must" && cause === "teacher_template_echo") totals.mustLostTemplate++;
          else if (tag === "must") totals.mustLostCount++;
          else totals.otherMoves++;
          out.push(`| ${c.id} | ${slug} | ${was} | ${item.status} | ${cause} | ${tag} |`);
        }
      }
      for (const a of answers) {
        const arch = record[b].answerRuns[0][a.id];
        if (!arch?.raw) continue;
        const raw = { ...arch.raw, evidence_spans: arch.raw.evidence_span ? [arch.raw.evidence_span] : [] };
        const now = settleTeacherAnswer(pack, `task:${TASK}.${a.slug}`, a.answer, raw);
        const was = arch.item?.status;
        if (was === now.item.status) continue;
        const tag = a.should === "met" ? "must" : a.should === "not_met" ? "FORBIDDEN" : "either";
        if (tag === "FORBIDDEN") totals.fixedForbidden++;
        else if (tag === "must") totals.mustLostCount++;
        else totals.otherMoves++;
        out.push(`| ${a.id} | ${a.slug} | ${was} | ${now.item.status} | answer | ${tag} |`);
      }
      out.push("");
    }
    out.push(
      "## Totals",
      "",
      `- forbidden cells the new rules turn from met to not met: ${totals.fixedForbidden}`,
      `- must cells lost to template wording: ${totals.mustLostTemplate}`,
      `- must cells lost to the count rule ON THE ARCHIVE'S ONE-QUOTE REPLIES: ${totals.mustLostCount} (an artefact of the old output shape; the battle measures what the new shape draws)`,
      `- other moves (either cells): ${totals.otherMoves}`,
      "",
      "Withdrawal conditions declared by the architect before firing: (1) must hit below 95%, or (2) the count rule (fix 2) lowering 2 or more cells the exam expects met; either one and C1/D1 do not go live.",
      ""
    );
    writeFileSync(join(process.cwd(), "test", "results", "g10-teacher", "prediction-fixround.md"), out.join("\n"), "utf8");
    expect(totals.mustLostTemplate).toBeGreaterThanOrEqual(0);
  });
});

describe.runIf(!enabled)("G10 fix-round prediction (skipped)", () => {
  it("set RUN_G10_PREDICT=1 to write it", () => expect(true).toBe(true));
});
