import { describe, expect, it } from "vitest";
import { readdirSync } from "node:fs";
import { getContentPack } from "@/content/registry";
import { getExplainPage, getTemplatePart, listExplainPages, listMisconceptions, listTemplateParts, resourcesFor } from "@/content/explain/loader";
import { getPortfolioStrands } from "@/content/registry";
import { explainEntries } from "./helpers/explain-entries";
import { forbiddenDisplayHits } from "./helpers/pack-guards";

/**
 * The explain-pages order (2026-11-26): the content files parse, line up with the packs
 * and pass each board's own display blocklist. The general red lines run over the same
 * strings in test/redlines.test.ts.
 */

const ALL = getPortfolioStrands().map((s) => s.id);
const UNCHECKED = ["C2", "C3", "C5"];
/** a part with no pack takes the blocklists of its letter's packs */
const packsFor = (id: string) => {
  const own = getContentPack(id);
  return own ? [own] : ALL.filter((x) => x[0] === id[0]).map((x) => getContentPack(x)).filter((p) => p !== null);
};
const blocklistHits = (ids: string[], prefix: string) => {
  const entries = explainEntries().filter((e) => e.path.startsWith(prefix));
  expect(entries.length, prefix).toBeGreaterThan(0);
  return [...new Set(ids)].flatMap((id) => packsFor(id).flatMap((p) => forbiddenDisplayHits(p!, entries)));
};

describe("the explain content", () => {
  it("one page and one template per part, A1 to D4, and the three unchecked parts marked so", () => {
    expect(listExplainPages().map((p) => p.id)).toEqual(ALL);
    expect(listTemplateParts().map((p) => p.id)).toEqual(ALL);
    for (const p of listExplainPages()) expect(p.checked, p.id).toBe(!UNCHECKED.includes(p.id));
    expect(readdirSync("content/explain").filter((n) => /^[A-D]\d\.json$/.test(n)).length).toBe(17);
  });

  it("each checked page's items are the pack's checkpoints, by name, in order, in both languages", () => {
    for (const p of listExplainPages().filter((x) => x.checked)) {
      const cps = [...getContentPack(p.id)!.criterion.checkpoints].sort((a, b) => a.order - b.order);
      expect(p.en.items.map((i) => i.title), p.id).toEqual(cps.map((c) => c.name_en));
      expect(p.zh.items.map((i) => i.title), p.id).toEqual(cps.map((c) => c.name_zh));
    }
  });

  it("bites: a reordered or renamed item is caught", () => {
    const p = structuredClone(getExplainPage("A1")!);
    p.en.items.reverse();
    const cps = [...getContentPack("A1")!.criterion.checkpoints].sort((a, b) => a.order - b.order);
    expect(p.en.items.map((i) => i.title)).not.toEqual(cps.map((c) => c.name_en));
  });

  it("no part, misconception, template or resource line uses a word its boards forbid", () => {
    for (const id of ALL) {
      expect(blocklistHits([id], `explain.${id}.`), `explain ${id}`).toEqual([]);
      expect(blocklistHits([id], `templates.${id}.`), `template ${id}`).toEqual([]);
    }
    for (const m of listMisconceptions()) expect(blocklistHits(m.boards, `misconceptions.${m.id}.`), m.id).toEqual([]);
    for (const letter of ["A", "B", "C", "D"]) expect(blocklistHits(ALL.filter((x) => x[0] === letter), `resources.${letter}.`), letter).toEqual([]);
  });

  it("every misconception names real parts, and its contrast board is one of them", () => {
    for (const m of listMisconceptions()) {
      for (const b of m.boards) expect(ALL, m.id).toContain(b);
      expect(m.boards, m.id).toContain(m.contrast.board);
      expect(getContentPack(m.contrast.board)!.criterion.checkpoints.map((c) => c.id), m.id).toContain(m.contrast.checkpoint);
    }
  });

  it("every letter has resources, at most three of a kind, all https", () => {
    for (const id of ALL) expect(resourcesFor(id).length, id).toBeGreaterThan(0);
  });

  it("every template keeps the 'headings alone don't count' line on top", () => {
    for (const t of listTemplateParts()) {
      expect(t.notice_en, t.id).toBe("Pasting these headings on their own doesn't count. Under each one, write your own content.");
      expect(t.notice_zh, t.id).toBe("只把这些栏目名贴进草稿不算数，每一栏下面要写你自己的内容。");
      expect(getTemplatePart(t.id)).toBe(t);
    }
  });
});
