import { describe, expect, it } from "vitest";
import { POST } from "@/app/api/portfolio-sort/route";
import { allUncertain, buildSortJsonSchema, buildSortSystemPrompt, buildSortUserPrompt, reconcileSort } from "@/lib/ai/portfolio-sort";
import { getPortfolioStrands } from "@/content/registry";

/**
 * The portfolio page's one model call, offline: what the host accepts of the model's
 * answer (an enum is not enforced on the wire), the request's limits, mock mode, and that
 * the prompt carries the strands' official wording and nothing of any board's judgment.
 */
const units = [
  { id: "p1", text: "cover", hint: null },
  { id: "p2", text: "some page", hint: "B" },
  { id: "p3", text: "another", hint: null },
];

describe("reconcileSort", () => {
  it("drops an id the request did not carry, takes the first of a repeated id", () => {
    const out = reconcileSort(units, [
      { id: "zzz", strand: "A1" },
      { id: "p1", strand: "A2" },
      { id: "p1", strand: "A3" },
    ]);
    expect(out.zzz).toBeUndefined();
    expect(out.p1).toBe("A2");
  });
  it("a strand that does not exist is uncertain; none and uncertain pass as given", () => {
    const out = reconcileSort(units, [
      { id: "p1", strand: "Z9" },
      { id: "p2", strand: "none" },
      { id: "p3", strand: "uncertain" },
    ]);
    expect(out).toEqual({ p1: "uncertain", p2: "none", p3: "uncertain" });
  });
  it("a strand outside the criterion the hint named is uncertain; inside it is kept", () => {
    expect(reconcileSort(units, [{ id: "p2", strand: "A3" }]).p2).toBe("uncertain");
    expect(reconcileSort(units, [{ id: "p2", strand: "B3" }]).p2).toBe("B3");
  });
  it("a page the model left out is uncertain", () => {
    expect(reconcileSort(units, [{ id: "p1", strand: "A1" }])).toEqual({ p1: "A1", p2: "uncertain", p3: "uncertain" });
  });
});

describe("what the model is shown", () => {
  it("every strand's official wording, the pages as data, and no board's prompt, checkpoint or sub-element", () => {
    const sys = buildSortSystemPrompt();
    for (const s of getPortfolioStrands()) expect(sys).toContain(s.official_en);
    expect(sys).not.toMatch(/checkpoint|sub:|satisfied|evidence_span/i);
    expect(buildSortUserPrompt(units)).toContain('<page id="p2" hint="B">');
  });
  it("the schema's strand enum is the real strands plus none and uncertain", () => {
    const e = buildSortJsonSchema().properties.results.items.properties.strand.enum;
    expect(e).toHaveLength(getPortfolioStrands().length + 2);
    expect(e).toContain("C5");
  });
});

const post = (body: unknown) => POST(new Request("http://x/api/portfolio-sort", { method: "POST", body: JSON.stringify(body), headers: { "content-type": "application/json" } }));

describe("the route", () => {
  it("answers 400 for more than 120 units, a unit over 600 characters, wrong fields and bad JSON", async () => {
    const many = Array.from({ length: 121 }, (_, i) => ({ id: `u${i}`, text: "t", hint: null }));
    expect((await post({ units: many })).status).toBe(400);
    expect((await post({ units: [{ id: "a", text: "x".repeat(601), hint: null }] })).status).toBe(400);
    expect((await post({ pages: [] })).status).toBe(400);
    expect((await post({ units: [{ id: "a", text: "t", hint: "Q" }] })).status).toBe(400);
    const bad = await POST(new Request("http://x/api/portfolio-sort", { method: "POST", body: "{" }));
    expect(bad.status).toBe(400);
  });
  it("mock mode makes no call and answers uncertain for every unit", async () => {
    const res = await post({ units, mock: true });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ state: "ok", results: allUncertain(units) });
  });
});
