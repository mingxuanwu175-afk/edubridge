import { describe, expect, it } from "vitest";
import { getContentPack, getUiCopy } from "@/content/registry";
import { runMockScan } from "@/lib/mock";
import { buildScanViewModel } from "@/lib/viewmodel";
import { buildSubmitReport } from "@/lib/submit";
import { selectPriority } from "@/lib/priority";
import type { PointStatus } from "@/lib/types";

const pack = getContentPack("A1")!;
const ui = getUiCopy();

function viewFor(text: string) {
  const result = runMockScan(pack, text);
  return { result, view: buildScanViewModel(pack, ui, result, "en") };
}

describe("buildSubmitReport (pure client, zero AI)", () => {
  const partialText =
    "Many students are experiencing struggles to find a suitable desk lamp to do tasks on their desks like studying, drawing and using screens because most lamps are designed differently.";

  it("splits shown vs open and carries perception lines", () => {
    const { result, view } = viewFor(partialText);
    const statuses: Record<string, PointStatus> = {};
    for (const a of result.assessments) statuses[a.pointId] = a.status;

    const report = buildSubmitReport(view, ui, statuses, result.priorityPointId);
    expect(report.shown.map((r) => r.pointId)).toEqual(["persona", "problem"]);
    expect(report.open).toHaveLength(3);
    for (const r of report.open) {
      expect(r.perception, `${r.pointId} perception`).toBeTruthy();
    }
    expect(report.strongerLine).toContain("Justification");
    expect(report.allClear).toBeNull();
  });

  it("skipped rows carry the set-aside note and never a perception-free hole", () => {
    const { result, view } = viewFor(partialText);
    const statuses: Record<string, PointStatus> = {};
    for (const a of result.assessments) statuses[a.pointId] = a.status;
    statuses.justification = "skipped";

    const priority = selectPriority(pack.criterion, statuses);
    const report = buildSubmitReport(view, ui, statuses, priority);
    const skipped = report.open.find((r) => r.pointId === "justification")!;
    expect(skipped.skippedNote).toBe(ui.submit.skipped_note);
    expect(skipped.perception).toBeTruthy();
    // skipped points are never the recommended next gap
    expect(report.strongerLine).not.toContain("Justification");
  });

  it("all satisfied → all-clear copy, no stronger line", () => {
    const { view } = viewFor(partialText);
    const statuses: Record<string, PointStatus> = {
      persona: "satisfied",
      problem: "satisfied",
      context: "satisfied",
      justification: "satisfied",
      evidence: "satisfied",
    };
    const report = buildSubmitReport(view, ui, statuses, null, {}, { allClear: pack.feedback.all_clear!.en });
    // Round 4: all_clear moved into the A1 feedback pack, split so a teacher
    // line can sit before its closing sentence. With no teacher it must still
    // be the original sentence, word for word.
    // The English lead is copy batch 3 of fix round 2 (docs/copy_batches_en.md).
    expect(report.allClear).toBe(
      "All five checkpoints are confirmed, and each one has words in your draft behind it. Read your draft once more, then hand it in."
    );
    // The Chinese lead is copy batch 3 of fix round 2 (docs/copy_batches_zh.md).
    const zh = pack.feedback.all_clear!.zh;
    expect(zh.lead + zh.sep + zh.close).toBe("五个检查点都确认了，每一项在草稿里都有对应的话。自己再通读一遍，然后交上去。");
    // and a board that ships no all-clear line gets none, rather than a borrowed one
    expect(buildSubmitReport(view, ui, statuses, null).allClear).toBeNull();
    expect(report.open).toHaveLength(0);
    expect(report.strongerLine).toBeNull();
  });

  it("map root is the criterion display name; nodes are status-typed (S2-P3 / 增补 H)", () => {
    const { result, view } = viewFor(partialText);
    const statuses: Record<string, PointStatus> = {};
    for (const a of result.assessments) statuses[a.pointId] = a.status;
    const report = buildSubmitReport(view, ui, statuses, result.priorityPointId);
    // 增补 H: the root is the criterion, not a splice of two raw excerpts —
    // the old centre put two clipped quotes either side of a middle dot and
    // was measured unreadable.
    expect(report.map.root).toBe(view.title);
    expect(report.map.root).not.toContain("·  ");
    expect(report.map.nodes).toHaveLength(5);
    const persona = report.map.nodes.find((n) => n.pointId === "persona")!;
    expect(persona.status).toBe("satisfied");
    expect(persona.quote).toBeTruthy();
    const evidence = report.map.nodes.find((n) => n.pointId === "evidence")!;
    expect(evidence.quote).toBeNull();
  });

  it("map root does not depend on any span existing (增补 H supersedes ruling M)", () => {
    const { view } = viewFor(partialText);
    const statuses: Record<string, PointStatus> = {
      persona: "missing",
      problem: "missing",
      context: "missing",
      justification: "missing",
      evidence: "missing",
    };
    const rows = view.rows.map((r) => ({ ...r, evidenceQuote: null }));
    const report = buildSubmitReport({ ...view, rows }, ui, statuses, "persona");
    // no spans anywhere, and the root is still a readable, already-approved
    // string — that is the whole point of moving it off the student's text.
    expect(report.map.root).toBe(view.title);
    expect(report.map.root.length).toBeGreaterThan(0);
  });

  it("answer collection keeps confirming answers in FULL, span marked (P2 supersedes P12 span-only)", () => {
    const { result, view } = viewFor(partialText);
    const statuses: Record<string, PointStatus> = {};
    for (const a of result.assessments) statuses[a.pointId] = a.status;

    const report = buildSubmitReport(view, ui, statuses, result.priorityPointId, {
      justification: [
        // failed attempt: never collected
        { questionId: "q1", text: "My client is my grandmother, long paragraph...", span: null, at: "t1" },
        // passing attempt: FULL text kept; span records what carried it
        {
          questionId: "q2",
          text: "Persona stuff again plus: her eyes get tired sooner every evening.",
          span: "her eyes get tired sooner every evening",
          at: "t2",
        },
        // exact duplicate text from a re-attempt must not repeat
        {
          questionId: "q3",
          text: "Persona stuff again plus: her eyes get tired sooner every evening.",
          span: "her eyes get tired sooner every evening",
          at: "t3",
        },
      ],
      evidence: [
        { questionId: "q4", text: "no source at all", span: null, at: "t4" },
      ],
    });

    expect(report.answers).not.toBeNull();
    expect(report.answers!.groups).toHaveLength(1);
    expect(report.answers!.groups[0].pointId).toBe("justification");
    expect(report.answers!.groups[0].entries).toEqual([
      {
        text: "Persona stuff again plus: her eyes get tired sooner every evening.",
        span: "her eyes get tired sooner every evening",
      },
    ]);
    // failed-only groups (evidence) are dropped; plain text carries FULL answers
    expect(report.answers!.plainText).toContain(
      "Persona stuff again plus: her eyes get tired sooner every evening."
    );
    expect(report.answers!.plainText).not.toContain("grandmother");
    expect(report.answers!.plainText).not.toContain("no source at all");
  });

  it("emits no score language anywhere (red line 2, structural check)", () => {
    const { result, view } = viewFor(partialText);
    const statuses: Record<string, PointStatus> = {};
    for (const a of result.assessments) statuses[a.pointId] = a.status;
    const report = buildSubmitReport(view, ui, statuses, result.priorityPointId);
    const text = JSON.stringify(report).replace(/checkpoints?/gi, "");
    expect(/\b(scores?|marks?|grades?|levels?|bands?|points?)\b/i.test(text)).toBe(
      false
    );
    expect(/\b\d+\s*\/\s*\d+\b/.test(text)).toBe(false);
  });
});
