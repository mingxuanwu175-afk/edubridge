import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { getContentPack } from "@/content/registry";
import { getExplainPage } from "@/content/explain/loader";
import { buildPeerCatalog, peerFor } from "@/lib/peer-view";

/** F18 (design §4.5 item 2): the catalog, the explain-line mapping, and the client's isolation. */

describe("the peer catalog", () => {
  for (const lang of ["en", "zh"] as const) {
    it(`${lang}: every checked board; each explain item's title is its checkpoint's name, in order`, () => {
      const { boards, links } = buildPeerCatalog(lang);
      expect(boards.map((b) => b.id)).toEqual(["A1", "A2", "A3", "A4", "B1", "B2", "B3", "B4", "C1", "C4", "D1", "D2", "D3", "D4"]);
      for (const b of boards) {
        const items = getExplainPage(b.id)![lang].items;
        expect(items.map((i) => i.title), b.id).toEqual(b.checkpoints.map((c) => c.name));
        expect(b.checkpoints.map((c) => c.explain)).toEqual(items.map((i) => i.body));
        expect(links.checkpoints[b.id]).toEqual(b.checkpoints.map((c) => c.id));
        expect(links.limits[b.id]).toBeGreaterThan(0);
      }
    });
  }
  it("the board page gets its own names in both languages, and every board's ids", () => {
    const p = peerFor("B2")!;
    expect(p.checkpoints.en.map((c) => c.id)).toEqual(getContentPack("B2")!.criterion.checkpoints.slice().sort((a, b) => a.order - b.order).map((c) => c.id));
    expect(Object.keys(p.links.checkpoints)).toHaveLength(14);
    expect(peerFor("C2")).toBeUndefined();
  });
  it("no peer component imports content, calls a route, or writes the quick-check state", () => {
    const dir = join(process.cwd(), "components");
    const files = readdirSync(dir).filter((f) => f.startsWith("Peer"));
    expect(files.length).toBeGreaterThanOrEqual(5);
    for (const f of files) {
      const src = readFileSync(join(dir, f), "utf8");
      for (const banned of ["@/content/", "fetch(", "/api/", "sendBeacon", "sessionStorage", "localStorage", "dispatch(", "track("]) expect(src.includes(banned), `${f}: ${banned}`).toBe(false);
    }
    for (const f of ["peer-link.ts"]) {
      const src = readFileSync(join(process.cwd(), "lib", f), "utf8");
      for (const banned of ["fetch(", "/api/", "sessionStorage", "localStorage"]) expect(src.includes(banned), `${f}: ${banned}`).toBe(false);
    }
  });
});
