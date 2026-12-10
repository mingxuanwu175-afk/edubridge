import { prefixMap, relationships, tokens, type Unzip } from "./pptx";
import { iconOnSlide } from "./images";
import { unzipPptx, type PptxSource } from "./pptx-archive";

/**
 * F11 reading pictures (design §1.1): the pictures on the slides a student ticked, read
 * in this browser from the .pptx already in memory. lib/pptx.ts stays as it was (the
 * portfolio sort depends on its slide shape); this file only reuses its XML scanner.
 *
 * Only pictures placed on the slide (`<p:pic>` with an `a:blip r:embed`) are taken: never
 * the slide background, never the master's or layout's pictures (they are not in the
 * slide's own relationships), never an icon (shown in under MIN_SLIDE_AREA_SHARE of the
 * slide). A picture's crop (`a:srcRect`) travels with it, so it is sent as the student
 * sees it. Rotation is not applied in this version.
 */

export interface SlideImageRef {
  /** where in the zip the picture's bytes are */
  path: string;
  /** shown size on the slide, EMU; 0 when the slide does not say */
  cx: number;
  cy: number;
  /** a:srcRect, in thousandths of a percent of each side; null when uncropped */
  crop: { l: number; t: number; r: number; b: number } | null;
}

export interface SlideImage {
  /** the slide's position in the deck, from 1, as the picker lists it */
  slide: number;
  /** which picture on that slide, from 1 */
  index: number;
  path: string;
  bytes: Uint8Array;
  crop: SlideImageRef["crop"];
}

/** A relationship target ("../media/image3.png") as a zip path ("ppt/media/image3.png"). */
export function resolveTarget(slidePath: string, target: string): string {
  if (target.startsWith("/")) return target.slice(1);
  const parts = slidePath.split("/").slice(0, -1);
  for (const seg of target.split("/")) {
    if (seg === "..") parts.pop();
    else if (seg !== "." && seg !== "") parts.push(seg);
  }
  return parts.join("/");
}

/** The slide's size from presentation.xml (`p:sldSz`), EMU; null when absent. */
export function slideSize(presentationXml: string): { cx: number; cy: number } | null {
  const q = prefixMap(presentationXml);
  for (const t of tokens(presentationXml)) {
    if (t.kind === "open" && q(t.name) === "p:sldSz") {
      const cx = Number(t.attrs.cx);
      const cy = Number(t.attrs.cy);
      return cx > 0 && cy > 0 ? { cx, cy } : null;
    }
  }
  return null;
}

/** The pictures placed on one slide, in document order, one entry per picture placement. */
export function slideImageRefs(slidePath: string, slideXml: string, relsXml: string | undefined): SlideImageRef[] {
  const q = prefixMap(slideXml);
  const rels = new Map(
    relationships(relsXml, true)
      .filter((r) => /\/relationships\/image$/.test(r.type))
      .map((r) => [r.id, r.target])
  );
  const out: SlideImageRef[] = [];
  let depth = 0; // nesting inside a p:pic
  let cur: { rid: string | null; cx: number; cy: number; crop: SlideImageRef["crop"] } | null = null;
  for (const t of tokens(slideXml)) {
    if (t.kind === "text") continue;
    const name = q(t.name);
    if (t.kind === "open" && name === "p:pic" && !t.selfClosing) {
      if (depth === 0) cur = { rid: null, cx: 0, cy: 0, crop: null };
      depth++;
      continue;
    }
    if (t.kind === "close" && name === "p:pic") {
      depth--;
      if (depth === 0 && cur?.rid) {
        const target = rels.get(cur.rid);
        const path = target ? resolveTarget(slidePath, target) : null;
        if (path) out.push({ path, cx: cur.cx, cy: cur.cy, crop: cur.crop });
        cur = null;
      }
      continue;
    }
    if (depth === 0 || !cur || t.kind !== "open") continue;
    if (name === "a:blip") {
      const rid = Object.entries(t.attrs).find(([k]) => q(k) === "r:embed")?.[1];
      if (rid) cur.rid = rid;
    } else if (name === "a:ext" && cur.cx === 0) {
      cur.cx = Number(t.attrs.cx) || 0;
      cur.cy = Number(t.attrs.cy) || 0;
    } else if (name === "a:srcRect") {
      const n = (k: string) => Number(t.attrs[k] ?? 0) || 0;
      const crop = { l: n("l"), t: n("t"), r: n("r"), b: n("b") };
      cur.crop = crop.l || crop.t || crop.r || crop.b ? crop : null;
    }
  }
  return out;
}

const slideNumber = (path: string) => Number(/slide(\d+)\.xml$/.exec(path)?.[1] ?? Infinity);
const decoder = new TextDecoder("utf-8");

/** The deck's slide paths in the order the student sees (the same rule as readPptx). */
export function orderedSlidePaths(presentationXml: string, presentationRels: string | undefined, present: string[]): string[] {
  const rels = new Map(relationships(presentationRels).map((r) => [r.id, r.target]));
  const q = prefixMap(presentationXml);
  const ordered: string[] = [];
  for (const t of tokens(presentationXml)) {
    if (t.kind !== "open" || q(t.name) !== "p:sldId") continue;
    const rid = Object.entries(t.attrs).find(([k]) => q(k) === "r:id")?.[1];
    const target = rid ? rels.get(rid) : undefined;
    if (target) ordered.push(`ppt/${target.replace(/^\.?\/?/, "").replace(/^ppt\//, "")}`);
  }
  const have = new Set(present);
  return ordered.length ? ordered.filter((p) => have.has(p)) : [...present].sort((x, y) => slideNumber(x) - slideNumber(y));
}

/**
 * The pictures on the ticked slides. A second, narrow unzip: the slides' XML and only the
 * media those slides place. Never throws; an unreadable deck gives no pictures.
 */
export async function readSlideImages(bytes: PptxSource, unzip: Unzip, positions: ReadonlySet<number>): Promise<SlideImage[]> {
  try {
    const xml = await unzipPptx(bytes, unzip, {
      filter: (f) => f.name === "ppt/presentation.xml" || f.name === "ppt/_rels/presentation.xml.rels" || /^ppt\/slides\/(_rels\/)?slide\d+\.xml(\.rels)?$/.test(f.name),
    });
    const read = (name: string) => (xml[name] ? decoder.decode(xml[name]) : undefined);
    const presentation = read("ppt/presentation.xml");
    if (presentation === undefined) return [];
    const size = slideSize(presentation);
    const present = Object.keys(xml).filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n));
    const paths = orderedSlidePaths(presentation, read("ppt/_rels/presentation.xml.rels"), present);
    const wanted: Array<{ slide: number; index: number; ref: SlideImageRef }> = [];
    paths.forEach((path, i) => {
      if (!positions.has(i + 1)) return;
      const relPath = path.replace(/slides\/(slide\d+\.xml)$/, "slides/_rels/$1.rels");
      const refs = slideImageRefs(path, read(path) ?? "", read(relPath)).filter((r) => !(size && iconOnSlide(r.cx, r.cy, size.cx, size.cy)));
      refs.forEach((ref, j) => wanted.push({ slide: i + 1, index: j + 1, ref }));
    });
    if (!wanted.length) return [];
    const media = new Set(wanted.map((w) => w.ref.path));
    const files = await unzipPptx(bytes, unzip, { filter: (f) => media.has(f.name) });
    return wanted
      .filter((w) => files[w.ref.path])
      .map((w) => ({ slide: w.slide, index: w.index, path: w.ref.path, bytes: files[w.ref.path], crop: w.ref.crop }));
  } catch {
    return [];
  }
}
