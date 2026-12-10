/**
 * Reads the text and tables of a .pptx in the browser (A3; the product owner's
 * 「1」, 2026-11-05). The file never leaves the page: what the student ticks is
 * put in the draft box, and from there it is scanned like pasted text. A pure
 * function that never throws; every failure is one of five named errors.
 *
 * The unzip function is passed in (the picker imports fflate only when a file
 * is chosen), so no board's page carries the library until it is used. The XML
 * is read by a small tag scanner instead of DOMParser, so the tests run the same
 * code the browser does.
 */

import { pptxSignature, pptxSourceSize, unzipPptx, type PptxSource } from "./pptx-archive";

export interface PptxSlide {
  /** where the slide sits in the deck, from 1 */
  position: number;
  text: string;
  /** the first non-empty line, cut to 80 characters; null when the slide has no text */
  preview: string | null;
  /**
   * The text of the slide's title placeholder (a shape whose placeholder type is
   * title or ctrTitle), lines joined by a newline; null when there is none or it
   * is empty. Added for the portfolio sort (lib/portfolio-split.ts); the .pptx
   * picker for a single board never reads it, so those pages are unchanged. A
   * title placeholder need not come first in the shape tree, so this is what a
   * slide's heading is, not "the first line".
   */
  title: string | null;
  images: number;
  hidden: boolean;
}
export type PptxError = "not_pptx" | "old_or_locked" | "unreadable" | "too_big" | "no_text";
export type PptxResult = { ok: true; slides: PptxSlide[]; images: number } | { ok: false; error: PptxError };
export type Unzip = (data: Uint8Array, opts: { filter: (file: { name: string }) => boolean }) => Promise<Record<string, Uint8Array>>;

export const PPTX_MAX_BYTES = 1024 * 1024 * 1024;

const NS = {
  p: "http://schemas.openxmlformats.org/presentationml/2006/main",
  a: "http://schemas.openxmlformats.org/drawingml/2006/main",
  r: "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
};
const OLE = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1];
const ZIP = [0x50, 0x4b, 0x03, 0x04];
const startsWith = (b: Uint8Array, sig: number[]) => sig.every((v, i) => b[i] === v);

type Token =
  | { kind: "open"; name: string; attrs: Record<string, string>; selfClosing: boolean }
  | { kind: "close"; name: string }
  | { kind: "text"; text: string };

function decode(s: string): string {
  return s.replace(/&(lt|gt|amp|quot|apos|#x[0-9a-fA-F]+|#\d+);/g, (_, e: string) => {
    if (e === "lt") return "<";
    if (e === "gt") return ">";
    if (e === "amp") return "&";
    if (e === "quot") return '"';
    if (e === "apos") return "'";
    const code = e.startsWith("#x") ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
    return Number.isFinite(code) ? String.fromCodePoint(code) : "";
  });
}

/** Start, end and self-closing tags with their attributes, and text, in document order. */
export function* tokens(xml: string): Generator<Token> {
  let i = 0;
  while (i < xml.length) {
    const lt = xml.indexOf("<", i);
    if (lt === -1) {
      if (i < xml.length) yield { kind: "text", text: decode(xml.slice(i)) };
      return;
    }
    if (lt > i) yield { kind: "text", text: decode(xml.slice(i, lt)) };
    if (xml.startsWith("<?", lt) || xml.startsWith("<!--", lt) || xml.startsWith("<!", lt)) {
      const end = xml.startsWith("<!--", lt) ? xml.indexOf("-->", lt) + 3 : xml.indexOf(">", lt) + 1;
      i = end > 0 ? end : xml.length;
      continue;
    }
    const gt = xml.indexOf(">", lt);
    if (gt === -1) return;
    const raw = xml.slice(lt + 1, gt);
    i = gt + 1;
    if (raw.startsWith("/")) {
      yield { kind: "close", name: raw.slice(1).trim() };
      continue;
    }
    const selfClosing = raw.endsWith("/");
    const body = selfClosing ? raw.slice(0, -1) : raw;
    const m = /^([^\s/]+)/.exec(body);
    if (!m) continue;
    const attrs: Record<string, string> = {};
    for (const a of body.slice(m[1].length).matchAll(/([^\s=]+)\s*=\s*("([^"]*)"|'([^']*)')/g)) attrs[a[1]] = decode(a[3] ?? a[4] ?? "");
    yield { kind: "open", name: m[1], attrs, selfClosing };
  }
}

/** Maps a document's own prefixes to p:, a:, r: by namespace URI, so a file written with other prefixes still reads. */
export function prefixMap(xml: string): (name: string) => string {
  const map = new Map<string, string>();
  const root = /<([^\s?!/>]+)([^>]*)>/.exec(xml.replace(/<\?[^>]*\?>/, ""));
  for (const a of (root?.[2] ?? "").matchAll(/xmlns:([^\s=]+)\s*=\s*"([^"]*)"/g)) {
    const canonical = (Object.keys(NS) as Array<keyof typeof NS>).find((k) => NS[k] === a[2]);
    if (canonical) map.set(a[1], canonical);
  }
  return (name) => {
    const c = name.indexOf(":");
    if (c === -1) return name;
    const own = map.get(name.slice(0, c));
    return own ? `${own}:${name.slice(c + 1)}` : name;
  };
}

export function relationships(xml: string | undefined, localOnly = false): Array<{ id: string; type: string; target: string }> {
  if (!xml) return [];
  const out: Array<{ id: string; type: string; target: string }> = [];
  for (const t of tokens(xml)) {
    if (t.kind === "open" && t.name.replace(/^.*:/, "") === "Relationship" && (!localOnly || t.attrs.TargetMode !== "External")) out.push({ id: t.attrs.Id ?? "", type: t.attrs.Type ?? "", target: t.attrs.Target ?? "" });
  }
  return out;
}

/** The slide's lines: paragraphs as lines, tables as tab-separated rows, in document order. */
function slideText(xml: string): { text: string; hidden: boolean; title: string | null } {
  const q = prefixMap(xml);
  const lines: string[] = [];
  let hidden = false;
  let inTree = 0;
  let tableDepth = 0;
  let para: string[] | null = null;
  let inText = false;
  let row: string[] | null = null;
  let cell: string[] | null = null;
  let cellPara: string[] | null = null;
  let tableRows: string[] = [];
  // the title placeholder: the paragraphs of a shape whose <p:ph> is a title
  let shape: { title: boolean; lines: string[] } | null = null;
  let title: string | null = null;
  for (const t of tokens(xml)) {
    if (t.kind === "open") {
      const n = q(t.name);
      if (n === "p:sld" && t.attrs.show === "0") hidden = true;
      if (n === "p:sp") shape = { title: false, lines: [] };
      if (n === "p:ph" && shape && (t.attrs.type === "title" || t.attrs.type === "ctrTitle")) shape.title = true;
      if (n === "p:spTree") inTree++;
      if (!inTree) continue;
      if (n === "a:tbl") {
        tableDepth++;
        if (tableDepth === 1) tableRows = [];
      } else if (tableDepth > 0) {
        if (n === "a:tr") row = [];
        else if (n === "a:tc") {
          cell = [];
          if (t.selfClosing && row) row.push("");
        } else if (n === "a:p" && cell) cellPara = [];
        else if (n === "a:br" && cellPara) cellPara.push(" ");
        else if (n === "a:t" && !t.selfClosing) inText = true;
      } else if (n === "a:p") para = [];
      else if (n === "a:br" && para) para.push("\n");
      else if (n === "a:t" && !t.selfClosing) inText = true;
    } else if (t.kind === "close") {
      const n = q(t.name);
      if (n === "p:spTree") inTree = Math.max(0, inTree - 1);
      if (n === "p:sp") {
        if (shape?.title && title === null && shape.lines.length) title = shape.lines.join("\n");
        shape = null;
      }
      if (n === "a:t") inText = false;
      if (tableDepth > 0) {
        if (n === "a:p" && cell && cellPara) {
          const s = cellPara.join("").trim();
          if (s) cell.push(s);
          cellPara = null;
        } else if (n === "a:tc" && row && cell) {
          row.push(cell.join(" "));
          cell = null;
        } else if (n === "a:tr" && row) {
          tableRows.push(row.join("\t"));
          row = null;
        } else if (n === "a:tbl") {
          tableDepth--;
          if (tableDepth === 0 && tableRows.length) lines.push("", ...tableRows, "");
        }
      } else if (n === "a:p" && para) {
        const s = para.join("").trim();
        if (s) {
          lines.push(s);
          shape?.lines.push(s);
        }
        para = null;
      }
    } else if (inText) {
      if (tableDepth > 0 && cellPara) cellPara.push(t.text);
      else if (para) para.push(t.text);
    }
  }
  const text = lines.join("\n").replace(/^\n+|\n+$/g, "").replace(/\n{3,}/g, "\n\n");
  return { text, hidden, title };
}

const slideNumber = (path: string) => Number(/slide(\d+)\.xml$/.exec(path)?.[1] ?? Infinity);
const decoder = new TextDecoder("utf-8");

export async function readPptx(bytes: PptxSource, unzip: Unzip, allowImages = false): Promise<PptxResult> {
  try {
    if (pptxSourceSize(bytes) > PPTX_MAX_BYTES) return { ok: false, error: "too_big" };
    const signature = await pptxSignature(bytes);
    if (startsWith(signature, OLE)) return { ok: false, error: "old_or_locked" };
    if (!startsWith(signature, ZIP)) return { ok: false, error: "not_pptx" };
    const media = new Set<string>();
    const files = await unzipPptx(bytes, unzip, {
      filter: (f) => {
        if (allowImages && f.name.startsWith("ppt/media/")) media.add(f.name);
        return f.name === "ppt/presentation.xml" || f.name === "ppt/_rels/presentation.xml.rels" || /^ppt\/slides\/(_rels\/)?slide\d+\.xml(\.rels)?$/.test(f.name);
      },
    });
    const read = (name: string) => (files[name] ? decoder.decode(files[name]) : undefined);
    const presentation = read("ppt/presentation.xml");
    if (presentation === undefined) return { ok: false, error: "not_pptx" };

    // the order the student sees: sldIdLst, through the presentation's relationships
    const rels = new Map(relationships(read("ppt/_rels/presentation.xml.rels")).map((r) => [r.id, r.target]));
    const q = prefixMap(presentation);
    const ordered: string[] = [];
    for (const t of tokens(presentation)) {
      if (t.kind !== "open" || q(t.name) !== "p:sldId") continue;
      const rid = Object.entries(t.attrs).find(([k]) => q(k) === "r:id")?.[1];
      const target = rid ? rels.get(rid) : undefined;
      if (target) ordered.push(`ppt/${target.replace(/^\.?\/?/, "").replace(/^ppt\//, "")}`);
    }
    const present = Object.keys(files).filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n));
    const paths = (ordered.length ? ordered.filter((p) => files[p]) : present.sort((x, y) => slideNumber(x) - slideNumber(y)));

    let totalImages = 0;
    const slides: PptxSlide[] = paths.map((path, i) => {
      const { text, hidden, title } = slideText(read(path) ?? "");
      const relPath = path.replace(/slides\/(slide\d+\.xml)$/, "slides/_rels/$1.rels");
      const images = new Set(relationships(read(relPath)).filter((r) => /\/relationships\/image$/.test(r.type)).map((r) => r.target)).size;
      totalImages += images;
      const first = text.split("\n").map((l) => l.trim()).find(Boolean) ?? null;
      const preview = first === null ? null : first.length > 80 ? `${first.slice(0, 80)}…` : first;
      return { position: i + 1, text, preview, title, images, hidden };
    });
    if (!slides.some((s) => s.text.trim())) {
      if (!allowImages || !media.size) return { ok: false, error: "no_text" };
      const { slideImageRefs, slideSize } = await import("./pptx-images");
      const { iconOnSlide } = await import("./images");
      const size = slideSize(presentation);
      const placed = paths.some((path) => {
        const rel = path.replace(/slides\/(slide\d+\.xml)$/, "slides/_rels/$1.rels");
        return slideImageRefs(path, read(path) ?? "", read(rel)).some(ref =>
          media.has(ref.path) && !(size && iconOnSlide(ref.cx, ref.cy, size.cx, size.cy)));
      });
      if (!placed) return { ok: false, error: "no_text" };
    }
    return { ok: true, slides, images: totalImages };
  } catch {
    return { ok: false, error: "unreadable" };
  }
}

/** The ticked slides' text, in slide order, a blank line between them; nothing of ours added. */
export function tickedText(slides: PptxSlide[], ticked: ReadonlySet<number>): string {
  return slides
    .filter((s) => ticked.has(s.position) && s.text.trim())
    .map((s) => s.text)
    .join("\n\n");
}
