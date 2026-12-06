import { PeerReplySchema, PeerRequestSchema, type PeerReply, type PeerRequest } from "./types";
import { locate, normMap } from "./expression/locate";

/**
 * F18 peer review (the order v1, design §4): everything a link carries, and nothing else.
 * The payload goes only after `#`, which a browser never sends to a server, so nothing of it
 * reaches this site's logs; the query holds only `lang`. Pure; never throws: a link that
 * cannot be read is null. fflate is loaded only when a link is made or read.
 */

/** A link longer than this goes without the draft (the order: set by testing in WeChat; provisional until then). */
export const MAX_LINK_CHARS = 16_000;
/** a fragment longer than this is not read at all */
export const MAX_FRAGMENT_CHARS = 64 * 1024;
/** inflating stops past this many bytes (a compression bomb never finishes) */
export const MAX_INFLATED_BYTES = 100 * 1024;
export const MAX_QUOTE_CHARS = 200;

const REQ = "q1.z";
const REP = "r1.z";

function toB64url(bytes: Uint8Array): string {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function fromB64url(s: string): Uint8Array | null {
  if (!/^[A-Za-z0-9_-]*$/.test(s)) return null;
  try {
    const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4));
    return Uint8Array.from(bin, (c) => c.charCodeAt(0));
  } catch {
    return null;
  }
}

async function pack(prefix: string, value: unknown): Promise<string> {
  const { deflateSync } = await import("fflate");
  return prefix + toB64url(deflateSync(new TextEncoder().encode(JSON.stringify(value)), { level: 9 }));
}

async function unpack(fragment: string, prefix: string): Promise<unknown> {
  const f = fragment.replace(/^#/, "");
  if (!f.startsWith(prefix) || f.length > MAX_FRAGMENT_CHARS) return null;
  const bytes = fromB64url(f.slice(prefix.length));
  if (!bytes || bytes.length === 0) return null;
  try {
    const { Inflate } = await import("fflate");
    const parts: Uint8Array[] = [];
    let total = 0;
    let done = false;
    const inf = new Inflate((chunk, final) => {
      total += chunk.length;
      if (total > MAX_INFLATED_BYTES) throw new Error("too big");
      parts.push(chunk);
      if (final) done = true;
    });
    inf.push(bytes, true);
    if (!done) return null;
    const out = new Uint8Array(total);
    let at = 0;
    for (const p of parts) {
      out.set(p, at);
      at += p.length;
    }
    return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(out));
  } catch {
    return null;
  }
}

export interface PeerBoards {
  /** board id → its checkpoint ids, in order */
  checkpoints: Readonly<Record<string, readonly string[]>>;
  /** board id → the most draft its scan reads */
  limits: Readonly<Record<string, number>>;
}

/** The request, copied field by field from narrow inputs (as lib/progress-image.ts does). */
export function buildRequest(board: string, day: string, draft: string | null): PeerRequest {
  return { v: 1, board, day, draft };
}

export const encodeRequest = (r: PeerRequest) => pack(REQ, PeerRequestSchema.parse(r));
export const encodeReply = (r: PeerReply) => pack(REP, PeerReplySchema.parse(r));

function boardAcceptsDraft(boards: PeerBoards, board: string, draft: string | null) {
  return Object.hasOwn(boards.checkpoints, board) && (draft === null ||
    (Object.hasOwn(boards.limits, board) && draft.length <= boards.limits[board]));
}

export async function makePeerRequest(origin: string, lang: "en" | "zh", boards: PeerBoards, board: string, day: string, draft: string | null) {
  if (!boardAcceptsDraft(boards, board, null)) throw new Error("Unknown board");
  if (draft?.trim() && boardAcceptsDraft(boards, board, draft)) {
    const url = shareUrl(origin, lang, await encodeRequest(buildRequest(board, day, draft)));
    if (fitsLink(url)) return { url, tooLong: false };
  }
  return { url: shareUrl(origin, lang, await encodeRequest(buildRequest(board, day, null))), tooLong: !!draft?.trim() };
}

export async function decodeRequest(fragment: string, boards: PeerBoards): Promise<PeerRequest | null> {
  const parsed = PeerRequestSchema.safeParse(await unpack(fragment, REQ));
  if (!parsed.success) return null;
  const r = parsed.data;
  return boardAcceptsDraft(boards, r.board, r.draft) ? r : null;
}

/** A reply: an unknown board is not read; an unknown checkpoint is dropped; a second pick for one checkpoint is dropped. */
export async function decodeReply(fragment: string, boards: PeerBoards): Promise<PeerReply | null> {
  const parsed = PeerReplySchema.safeParse(await unpack(fragment, REP));
  if (!parsed.success) return null;
  const r = parsed.data;
  const known = boards.checkpoints[r.board];
  if (!known) return null;
  const seen = new Set<string>();
  const picks = r.picks.filter((p) => known.includes(p.cp) && !seen.has(p.cp) && seen.add(p.cp));
  return { ...r, picks };
}

export const fragmentKind = (fragment: string): "request" | "reply" | null => {
  const f = fragment.replace(/^#/, "");
  return f.startsWith(REQ) ? "request" : f.startsWith(REP) ? "reply" : null;
};

/** The link: `lang` is the only thing in the query; the payload is only in the hash. */
export function shareUrl(origin: string, lang: "en" | "zh", payload: string): string {
  return `${origin}/peer${lang === "zh" ? "?lang=zh" : ""}#${payload}`;
}

export const fitsLink = (url: string) => url.length <= MAX_LINK_CHARS;

/**
 * The words a classmate selected, as the draft has them: the first place the selection is
 * found in the draft (the scan's own normalising), cut from the draft itself. Null when the
 * selection is not in the draft; "too_long" past 200 characters.
 */
export function quoteFromSelection(draft: string, selected: string): string | null | "too_long" {
  if (!selected.trim()) return null;
  const at = locate(normMap(draft), selected).first;
  if (!at) return null;
  const quote = draft.slice(at.start, at.end);
  return quote.length > MAX_QUOTE_CHARS ? "too_long" : quote;
}

export interface CheckedPick {
  cp: string;
  pick: "found" | "not_found";
  /** the author's own words the quote was found as; null when no quote came, or it is not in the draft now */
  quote: string | null;
  /** a quote came but is not in the current draft */
  quoteMissing: boolean;
}

/**
 * The reply against the author's current draft. A quote is shown only as the author's own
 * words found in that draft; a quote that is not there (changed since, or never there,
 * however it got into the link) is never shown.
 */
export function verifiedQuotes(reply: PeerReply, draft: string | null): CheckedPick[] {
  const map = draft ? normMap(draft) : null;
  return reply.picks.map((p) => {
    if (p.quote === null) return { cp: p.cp, pick: p.pick, quote: null, quoteMissing: false };
    const at = map && draft ? locate(map, p.quote).first : null;
    return at && draft ? { cp: p.cp, pick: p.pick, quote: draft.slice(at.start, at.end), quoteMissing: false } : { cp: p.cp, pick: p.pick, quote: null, quoteMissing: true };
  });
}
