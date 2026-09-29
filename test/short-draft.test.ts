import { describe, expect, it } from "vitest";
import { getContentPack, getUiCopy } from "@/content/registry";
import { runQuickScan } from "@/lib/pipeline";
import { runMockScan } from "@/lib/mock";
import { buildScanViewModel } from "@/lib/viewmodel";
import { checklistRowRationale } from "@/lib/rowtext";
import type { AnalysisResult } from "@/lib/types";

/**
 * Fix round 4, item 3. A draft under the word threshold (low_information) is
 * never judged: every row is set to missing without one detection. The rows
 * used to show the cold-start "not detected" lines anyway — "No specific user
 * was detected" beside a draft that names its user. Every such row now shows
 * the one line that is true there: the draft is too short, so this checkpoint
 * has not been checked. Status words and the top notice are unchanged.
 */

const pack = getContentPack("A1")!;
// under 25 words, and it names its user
const SHORT = "My user is Mia, a 14 year old student who studies at night.";

const rowsShown = (result: AnalysisResult, lang: "en" | "zh") =>
  buildScanViewModel(pack, getUiCopy(lang), result, lang).rows.map((r) => ({ id: r.pointId, status: r.status, text: checklistRowRationale(r) }));

describe("a short draft: every row says it was not checked, none says what was not detected", () => {
  for (const [name, scan] of [
    ["the real pipeline", () => runQuickScan({ pack, text: SHORT })],
    ["the mock", async () => runMockScan(pack, SHORT, {}, "en")],
  ] as const) {
    it(`${name}: the draft names its user, and no row claims no user was detected`, async () => {
      const result = await scan();
      expect(result.mode).toBe("low_information");
      for (const lang of ["en", "zh"] as const) {
        const line = pack.feedback.rationale[lang].low_information_row;
        const rows = rowsShown(result, lang);
        expect(rows).toHaveLength(5);
        for (const r of rows) {
          expect(r.status, r.id).toBe("missing");
          expect(r.text, `${lang} ${r.id}`).not.toMatch(/detected|检测到/i);
          expect(r.text, `${lang} ${r.id}`).toBe(line);
        }
      }
    });
  }

  it("the notice at the top stays, and the rows keep their status words", async () => {
    const result = await runQuickScan({ pack, text: SHORT });
    const view = buildScanViewModel(pack, getUiCopy("zh"), result, "zh");
    expect(view.mode).toBe("low_information");
    expect(view.rows.every((r) => r.statusLabel === view.statusLabels.missing)).toBe(true);
  });

  it("a row carried as satisfied from an earlier answer keeps being satisfied — only the unchecked rows change", async () => {
    const sentence = "My user is Mia, a 14 year old student who studies at night.";
    const result = await runQuickScan({
      pack,
      text: SHORT,
      previousAssessments: [{ pointId: "persona", status: "satisfied", evidenceQuote: "Mia, a 14 year old student", evidenceSentence: sentence, contentVersion: pack.criterion.content_version }],
    });
    const persona = result.assessments.find((a) => a.pointId === "persona")!;
    expect(persona.status).toBe("satisfied");
    expect(persona.rationaleKey).not.toBe("low_information_row");
    const others = result.assessments.filter((a) => a.pointId !== "persona");
    expect(others.every((a) => a.rationaleKey === "low_information_row")).toBe(true);
  });
});
