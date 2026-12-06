import { describe, expect, it, vi, afterEach } from "vitest";
import { deflateSync } from "fflate";
import {
  MAX_FRAGMENT_CHARS,
  buildRequest,
  decodeReply,
  decodeRequest,
  encodeReply,
  encodeRequest,
  fitsLink,
  makePeerRequest,
  quoteFromSelection,
  shareUrl,
  verifiedQuotes,
} from "@/lib/peer-link";
import { buildPeerCatalog } from "@/lib/peer-view";
import { PeerReplySchema } from "@/lib/types";

/** F18 (design §4.5): the links, what they may carry, and the quote guard. */

const { links } = buildPeerCatalog("en");
const A1 = links.checkpoints.A1;
const b64url = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const raw = (prefix: string, value: unknown) => prefix + b64url(deflateSync(new TextEncoder().encode(JSON.stringify(value))));

afterEach(() => vi.unstubAllGlobals());

describe("round trips", () => {
  it("a 4,000-character Chinese draft on A1, a 20,000-character English draft on A2, and no draft", async () => {
    const zh = "我的使用者是一位九年级学生，晚上在书桌前写作业。".repeat(170).slice(0, 4000);
    const en = "My user is a Grade 9 student who works at a small desk every evening. ".repeat(300).slice(0, 20000);
    for (const [board, draft] of [["A1", zh], ["A2", en], ["A1", null]] as const) {
      const r = buildRequest(board, "2026-11-26", draft);
      expect(await decodeRequest(await encodeRequest(r), links)).toEqual(r);
    }
    const reply = { v: 1 as const, board: "A1", picks: [{ cp: A1[0], pick: "found" as const, quote: "九年级学生" }, { cp: A1[1], pick: "not_found" as const, quote: null }] };
    expect(await decodeReply(await encodeReply(reply), links)).toEqual(reply);
  });
  it("the share link holds only lang in its query; the payload is only after #", async () => {
    const url = new URL(shareUrl("https://example.test", "zh", await encodeRequest(buildRequest("A1", "2026-11-26", "draft"))));
    expect([...url.searchParams.keys()]).toEqual(["lang"]);
    expect(url.pathname).toBe("/peer");
    expect(url.hash.startsWith("#q1.z")).toBe(true);
    expect(new URL(shareUrl("https://example.test", "en", "q1.zx")).search).toBe("");
  });
  it("a short link fits; one past the cap does not", () => {
    expect(fitsLink("x".repeat(100))).toBe(true);
    expect(fitsLink("x".repeat(100_000))).toBe(false);
  });
});

describe("what a link may carry", () => {
  it("a request with a status field, or a reply with a note or comment, is not read at all", async () => {
    expect(await decodeRequest(raw("q1.z", { v: 1, board: "A1", day: "2026-11-26", draft: null, status: { [A1[0]]: "satisfied" } }), links)).toBeNull();
    for (const extra of [{ note: "you should add more" }, { comment: "nice" }])
      expect(await decodeReply(raw("r1.z", { v: 1, board: "A1", picks: [], ...extra }), links)).toBeNull();
    expect(await decodeReply(raw("r1.z", { v: 1, board: "A1", picks: [{ cp: A1[0], pick: "found", quote: null, comment: "x" }] }), links)).toBeNull();
  });
  it("every string field of a reply is an enum, the quote, or an id: no other free text", () => {
    const pick = PeerReplySchema.shape.picks.element.shape;
    expect(Object.keys(PeerReplySchema.shape).sort()).toEqual(["board", "picks", "v"]);
    expect(Object.keys(pick).sort()).toEqual(["cp", "pick", "quote"]);
    expect(pick.pick.options).toEqual(["found", "not_found"]);
  });
  it("an unknown board is not read; an unknown checkpoint is dropped; any other pick value is not read (never defaulted)", async () => {
    expect(await decodeRequest(raw("q1.z", { v: 1, board: "Z9", day: "2026-11-26", draft: null }), links)).toBeNull();
    expect(await decodeReply(raw("r1.z", { v: 1, board: "Z9", picks: [] }), links)).toBeNull();
    const r = await decodeReply(raw("r1.z", { v: 1, board: "A1", picks: [{ cp: "A1.nope", pick: "found", quote: null }, { cp: A1[0], pick: "not_found", quote: null }] }), links);
    expect(r?.picks.map((p) => p.cp)).toEqual([A1[0]]);
    expect(await decodeReply(raw("r1.z", { v: 1, board: "A1", picks: [{ cp: A1[0], pick: "maybe", quote: null }] }), links)).toBeNull();
  });
  it("a draft longer than the board's own cap is not read", async () => {
    expect(await decodeRequest(raw("q1.z", { v: 1, board: "A1", day: "2026-11-26", draft: "x".repeat(4001) }), links)).toBeNull();
  });
  it("garbage, half a link, an oversized fragment and a compression bomb are null, never a throw or a hang", async () => {
    const good = await encodeRequest(buildRequest("A1", "2026-11-26", "a draft of some length ".repeat(20)));
    for (const bad of ["", "#", "q1.z", "q1.z!!!", "q1.zAAAA", good.slice(0, Math.floor(good.length / 2)), "r1.znotbase64$", `q1.z${"A".repeat(MAX_FRAGMENT_CHARS)}`])
      expect(await decodeRequest(bad, links)).toBeNull();
    const bomb = "q1.z" + b64url(deflateSync(new Uint8Array(5_000_000).fill(32)));
    expect(bomb.length).toBeLessThan(MAX_FRAGMENT_CHARS);
    const t = Date.now();
    expect(await decodeRequest(bomb, links)).toBeNull();
    expect(Date.now() - t).toBeLessThan(2000);
  });
});

describe("the sender uses the same board limit as the receiver", () => {
  it.each([["A1", 3999], ["A1", 4000], ["A1", 4001], ["A1", 5000], ["A2", 20000], ["A2", 20001]] as const)(
    "%s, %s UTF-16 units", async (board, size) => {
      const draft = "字😀e\u0301\n".repeat(Math.ceil(size / 6)).slice(0, size - 1) + "x";
      const link = await makePeerRequest("http://localhost", "zh", links, board, "2026-12-06", draft);
      const decoded = await decodeRequest(new URL(link.url).hash, links);
      expect(link.tooLong).toBe(size > links.limits[board]);
      expect(decoded).toEqual(buildRequest(board, "2026-12-06", link.tooLong ? null : draft));
    }
  );
  it("falls back for a long URL even when the board accepts the draft length", async () => {
    let seed = 43;
    const draft = Array.from({ length: 19990 }, () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return String.fromCharCode(33 + ((seed >>> 8) % 90));
    }).join("");
    const link = await makePeerRequest("http://localhost", "en", links, "A2", "2026-12-06", draft);
    expect(link.tooLong).toBe(true);
    expect((await decodeRequest(new URL(link.url).hash, links))?.draft).toBeNull();
  });
  it("blank or unchecked drafts do not claim an overflow", async () => {
    for (const draft of [null, "", " \n "]) {
      const link = await makePeerRequest("http://localhost", "en", links, "A1", "2026-12-06", draft);
      expect(link.tooLong).toBe(false);
      expect((await decodeRequest(new URL(link.url).hash, links))?.draft).toBeNull();
    }
  });
});

describe("quotes: only the author's own words, as they stand now", () => {
  const draft = "My user is Mei, a Grade 9 student.\nShe does her homework at a small desk, and the ceiling light is behind her.";
  const reply = (quote: string) => ({ v: 1 as const, board: "A1", picks: [{ cp: A1[0], pick: "found" as const, quote }] });
  it("the guard bites: a sentence that is not in the draft (an insult, or content written for the author) is never shown", () => {
    for (const q of ["you are stupid", "My user is a 14-year-old who studies late at a desk lamp"]) {
      const [p] = verifiedQuotes(reply(q), draft);
      expect(p.quote).toBeNull();
      expect(p.quoteMissing).toBe(true);
    }
  });
  it("and lets through words that are there, across curly quotes and a line break, shown as the draft has them", () => {
    const [p] = verifiedQuotes(reply("Grade 9 student. She does her homework"), draft);
    expect(p.quote).toBe("Grade 9 student.\nShe does her homework");
    const curly = verifiedQuotes(reply("“the ceiling light”"), 'and "the ceiling light" is behind')[0];
    expect(curly.quote).toBe('"the ceiling light"');
  });
  it("with no draft to check against (a reply opened on /peer), no quote is shown", () => {
    expect(verifiedQuotes(reply("Grade 9 student"), null)[0]).toMatchObject({ quote: null, quoteMissing: true });
  });
  it("a selection is cut from the draft itself; one not in the draft is refused; past 200 characters is too long", () => {
    expect(quoteFromSelection(draft, "small  desk")).toBe("small desk");
    expect(quoteFromSelection(draft, "not here")).toBeNull();
    expect(quoteFromSelection("a".repeat(300), "a".repeat(250))).toBe("too_long");
  });
});

describe("no network", () => {
  it("making and reading links calls no fetch and no beacon", async () => {
    const fetch = vi.fn();
    const beacon = vi.fn();
    vi.stubGlobal("fetch", fetch);
    vi.stubGlobal("navigator", { sendBeacon: beacon });
    const link = await encodeRequest(buildRequest("A1", "2026-11-26", "a draft"));
    await decodeRequest(link, links);
    await decodeReply(await encodeReply({ v: 1, board: "A1", picks: [] }), links);
    expect(fetch).not.toHaveBeenCalled();
    expect(beacon).not.toHaveBeenCalled();
  });
});
