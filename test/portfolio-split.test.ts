import { describe, expect, it } from "vitest";
import { buildPortfolioStrands } from "@/lib/portfolio-chrome";
import { applySort, MAX_UNITS, pageRanges, partTexts, sortPayload, splitPaste, splitSlides, strandOfLine, type PageIn } from "@/lib/portfolio-split";

/**
 * The deterministic sort of a whole portfolio (lib/portfolio-split.ts), against the real
 * strand list and the real registered boards' heading names.
 */
const vocab = buildPortfolioStrands();
const page = (position: number, text: string, extra: Partial<PageIn> = {}): PageIn => ({ position, text, title: null, images: 0, hidden: false, ...extra });
const body = (n = 60) => "x".repeat(n);
const strandOf = (line: string) => {
  const h = strandOfLine(line, vocab);
  return h?.kind === "strand" ? h.id : h?.kind === "major" ? `major:${h.letter}` : null;
};

describe("which strand a line names", () => {
  it("reads labels in the forms students write them", () => {
    expect(strandOf("A iii")).toBe("A3");
    expect(strandOf("Aiii:")).toBe("A3");
    expect(strandOf("Criterion B (ii)")).toBe("B2");
    expect(strandOf("标准 C v")).toBe("C5");
    expect(strandOf("D4 Impact")).toBe("D4");
    expect(strandOf("C iv - Changes")).toBe("C4");
  });
  it("A4 paper is a material, and table rows, sentences and long lines are not headings", () => {
    expect(strandOf("A4 paper")).toBeNull();
    expect(strandOf("A2\tResearch plan")).toBeNull();
    expect(strandOf("The research plan, which I wrote last term")).toBeNull();
    expect(strandOf("Research plan.")).toBeNull();
    expect(strandOf("a".repeat(71))).toBeNull();
  });
  it("a bare criterion names no strand but is remembered as the criterion", () => {
    expect(strandOf("Criterion B")).toBe("major:B");
    expect(strandOf("标准 B：")).toBe("major:B");
    expect(strandOf("准则C")).toBe("major:C");
  });
  it("reads a strand from its name; the longest name wins; design briefly is not design brief", () => {
    expect(strandOf("Research plan")).toBe("A2");
    expect(strandOf("Design Specification")).toBe("B1");
    expect(strandOf("Design briefly")).toBeNull();
    expect(strandOf("Plan")).toBe("C1");
    expect(strandOf("Research plan for the hinge")).toBe("A2");
  });
  it("a label alone decides even when the line after it is the name of the same strand", () => {
    expect(strandOf("B1 Design specification")).toBe("B1");
  });
  it("no two strands share a heading name", () => {
    const seen = new Map<string, string>();
    for (const s of vocab) {
      for (const n of s.names) {
        if (seen.has(n) && seen.get(n) !== s.id) throw new Error(`"${n}" names both ${seen.get(n)} and ${s.id}`);
        seen.set(n, s.id);
      }
    }
    expect(seen.size).toBeGreaterThan(100);
  });
});

describe("pages into units", () => {
  it("a heading decides its page and the pages after it; before the first heading is left for the model", () => {
    const { units } = splitSlides([page(1, "My portfolio\nName"), page(2, `A iii Analysis of existing products\n${body()}`), page(3, body()), page(4, body())], vocab);
    expect(units.map((u) => [u.id, u.selected, u.decidedBy, u.needsAi])).toEqual([
      ["p1", [], "none", true],
      ["p2", ["A3"], "heading", false],
      ["p3", ["A3"], "carry", false],
      ["p4", ["A3"], "carry", false],
    ]);
  });
  it("a bare criterion heading clears the carry, so the pages under it go to the model with the criterion as a hint", () => {
    const { units } = splitSlides([page(1, `A iv Design brief\n${body()}`), page(2, `Criterion B\n${body()}`), page(3, body())], vocab);
    expect(units[1]).toMatchObject({ selected: [], needsAi: true, hint: "B" });
    expect(units[2]).toMatchObject({ selected: [], needsAi: true, hint: "B" });
  });
  it("a title placeholder that sits after the body is still the heading", () => {
    const text = `${body()}\nResearch plan`;
    const { units } = splitSlides([page(1, text, { title: "Research plan" })], vocab);
    expect(units[0]).toMatchObject({ selected: ["A2"], decidedBy: "heading" });
  });
  it("a page with two headings and a body under each is cut in two, same page number", () => {
    const { units } = splitSlides([page(5, `A iv Design brief\n${body()}\nB i Design specification\n${body()}`)], vocab);
    expect(units.map((u) => [u.id, u.page, u.segment, u.selected])).toEqual([
      ["p5.1", 5, 1, ["A4"]],
      ["p5.2", 5, 2, ["B1"]],
    ]);
  });
  it("a contents page is in no part and does not change the carry; a divider sets the carry and has no text to check", () => {
    const contents = "A i Identifying the need\nA ii Research plan\nA iii Analysis of existing products";
    const { units } = splitSlides([page(1, `A ii Research plan\n${body()}`), page(2, contents), page(3, body()), page(4, "A iii Analysis of existing products"), page(5, body())], vocab);
    expect(units[1]).toMatchObject({ kind: "contents", selected: [] });
    expect(units[2]).toMatchObject({ selected: ["A2"], decidedBy: "carry" });
    expect(units[3]).toMatchObject({ kind: "divider", selected: [] });
    expect(units[4]).toMatchObject({ selected: ["A3"], decidedBy: "carry" });
  });
  it("a picture-only page is greyed and leaves the carry alone; a blank page is not in the table", () => {
    const r = splitSlides([page(1, `A ii Research plan\n${body()}`), page(2, "", { images: 2 }), page(3, ""), page(4, body())], vocab);
    expect(r.units.map((u) => u.kind)).toEqual(["content", "image_only", "content"]);
    expect(r.units[2].selected).toEqual(["A2"]);
    expect(r.blank).toBe(1);
    expect(r.images).toBe(2);
  });
  it("a hidden page is read for its heading and carry but preselected into nothing", () => {
    const { units } = splitSlides([page(1, `A ii Research plan\n${body()}`, { hidden: true }), page(2, body())], vocab);
    expect(units[0]).toMatchObject({ selected: [], hidden: true, needsAi: false });
    expect(units[1]).toMatchObject({ selected: ["A2"], decidedBy: "carry" });
  });
});

describe("pasted text", () => {
  it("is cut at every heading it recognises, text before the first heading kept as its own section", () => {
    const { units } = splitPaste(`Cover words\n\nA ii Research plan\n${body()}\n\nA iii Analysis of existing products\n${body()}`, vocab);
    expect(units.map((u) => u.selected)).toEqual([[], ["A2"], ["A3"]]);
  });
  it("without headings it is cut at blank lines, a short section joining the next", () => {
    const long = body(60);
    const { units } = splitPaste(`short\n\n${long}\n\n${long}`, vocab);
    expect(units).toHaveLength(2);
    expect(units[0].text.startsWith("short")).toBe(true);
  });
  it("never more than 120 sections", () => {
    const text = Array.from({ length: 200 }, (_, i) => `A ii Research plan\n${body()}${i}`).join("\n\n");
    expect(splitPaste(text, vocab).units.length).toBe(MAX_UNITS);
  });
});

describe("the model's part and the text of each part", () => {
  const { units } = splitSlides([page(1, "Cover"), page(2, `A ii Research plan\n${body()}`), page(3, `${body()}A`)], vocab);
  it("sends only the unplaced units, their first five lines, each cut", () => {
    const long = Array.from({ length: 8 }, (_, i) => `line ${i} ${"y".repeat(200)}`).join("\n");
    const sent = sortPayload(splitSlides([page(1, long)], vocab).units);
    expect(sent).toHaveLength(1);
    expect(sent[0].text.split("\n")).toHaveLength(5);
    expect(sent[0].text.length).toBeLessThanOrEqual(500);
    expect(sortPayload(units).map((s) => s.id)).toEqual(["p1"]);
  });
  it("places the model's answers; uncertain, none, and silence leave the page in no part", () => {
    expect(applySort(units, { p1: "B2" })[0]).toMatchObject({ selected: ["B2"], decidedBy: "ai" });
    expect(applySort(units, { p1: "none" })[0]).toMatchObject({ selected: [], decidedBy: "ai" });
    expect(applySort(units, { p1: "uncertain" })[0]).toMatchObject({ selected: [], decidedBy: "none" });
    expect(applySort(units, null)[0]).toMatchObject({ selected: [], decidedBy: "none", needsAi: false });
  });
  it("joins a part's pages in order with a blank line and adds nothing; a page chosen for two parts goes into both", () => {
    const sel = { p1: [], p2: ["A2"], p3: ["A2", "A3"] };
    const t = partTexts(units, sel);
    expect(t.A2).toBe(`${units[1].text}\n\n${units[2].text}`);
    expect(t.A3).toBe(units[2].text);
    expect(Object.keys(t)).toEqual(["A2", "A3"]);
  });
  it("writes runs of pages as ranges", () => {
    expect(pageRanges([4, 5, 6, 8, 9, 12])).toBe("4–6, 8–9, 12");
    expect(pageRanges([3])).toBe("3");
  });
});
