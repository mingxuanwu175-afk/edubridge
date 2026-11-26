import { describe, expect, it } from "vitest";
import { getUiCopy } from "@/content/registry";
import { buildScanViewModel } from "@/lib/viewmodel";
import { buildSubmitReport } from "@/lib/submit";
import { runMockScan } from "@/lib/mock";
import { guardedPack, guardedPackIds } from "./helpers/all-packs";

/**
 * The summary page's teacher view (PRD 4.6; the architect's order, 2026-11-26): one
 * conditional line under each part not complete yet. Every checkpoint of every board
 * has it in both languages; it never shows on a complete row or on a degraded scan.
 */

describe("the teacher line on the summary page", () => {
  it("every checkpoint of every registered board has the line in both languages, starting the agreed way", () => {
    let n = 0;
    for (const id of guardedPackIds()) {
      const pack = guardedPack(id);
      for (const cp of pack.criterion.checkpoints) {
        const en = pack.feedback.submit_reader?.en[cp.id];
        const zh = pack.feedback.submit_reader?.zh[cp.id];
        expect(en, `${id}.${cp.id} en`).toMatch(/^A teacher reading this/);
        expect(en, `${id}.${cp.id} en`).toMatch(/\bmay\b/);
        expect(zh, `${id}.${cp.id} zh`).toMatch(/^老师读的时候，/);
        expect(zh, `${id}.${cp.id} zh`).toContain("可能");
        n++;
      }
      expect(Object.keys(pack.feedback.submit_reader!.en).sort(), id).toEqual(pack.criterion.checkpoints.map((c) => c.id).sort());
    }
    expect(n).toBe(46);
  });

  const reportFor = (id: string, degraded: boolean) => {
    const pack = guardedPack(id);
    const result = structuredClone(runMockScan(pack, "a draft", {}, "en"));
    result.degraded = degraded;
    const first = pack.criterion.checkpoints[0].id;
    for (const a of result.assessments) a.status = a.pointId === first ? "satisfied" : "missing";
    const view = buildScanViewModel(pack, getUiCopy("en"), result, "en");
    const statuses = Object.fromEntries(result.assessments.map((a) => [a.pointId, a.status]));
    return { pack, first, report: buildSubmitReport(view, getUiCopy("en"), statuses, null) };
  };

  it("an open row of a scan that ran carries its line; a complete row does not", () => {
    for (const id of ["A1", "B3", "D4"]) {
      const { pack, first, report } = reportFor(id, false);
      for (const r of report.open) expect(r.readerLine, `${id}.${r.pointId}`).toBe(pack.feedback.submit_reader!.en[r.pointId]);
      const done = [...report.shown].find((r) => r.pointId === first)!;
      expect(done.readerLine).toBeNull();
    }
  });

  it("a degraded scan shows no teacher line on any row (it did not check, so 'if it isn't there' would mislead)", () => {
    const { report } = reportFor("A1", true);
    for (const r of [...report.open, ...report.shown]) expect(r.readerLine, r.pointId).toBeNull();
  });
});
