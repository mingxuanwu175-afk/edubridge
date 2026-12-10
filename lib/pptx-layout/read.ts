import { PPTX_MAX_BYTES, relationships, type Unzip } from "../pptx";
import { pptxSignature, pptxSourceSize, unzipPptx, type PptxSource } from "../pptx-archive";
import { child, find, num, parseXml, path, type El } from "./xml";
import {
  UNKNOWN,
  background,
  fontScale,
  ownXfrm,
  paraBullet,
  placeholderOf,
  readTheme,
  runBold,
  runColour,
  runFont,
  runSize,
  shapeFill,
  shapeXfrm,
  type Box,
  type Known,
  type Parts,
  type TextContext,
  type Theme,
} from "./resolve";

/**
 * F15 design §3: reads the layout-related parts of a .pptx into plain data (no string of it is
 * ever shown, except a font name, a colour hex and the start of a small-text paragraph). It unzips the file itself with its own
 * filter, so lib/pptx.ts, whose output is the scan's input, is not touched. Media files are
 * never unzipped. Never throws: any failure is { ok: false }.
 */

export interface RunModel {
  text: string;
  /** pt after autofit; null = not stated anywhere on the chain */
  size: number | null;
  bold: boolean | null;
  latin: string | null;
  ea: string | null;
  colour: string | null;
}
export interface ParaModel {
  lvl: number;
  bullet: boolean;
  runs: RunModel[];
}
/** "none" = no fill; null = a fill not worked out here */
export type Fill = string | "none" | null;
export interface ShapeModel {
  kind: "sp" | "pic" | "frame" | "other";
  /** a footer, date or slide-number placeholder: in no check */
  furniture: boolean;
  /** on the page, in EMU; null = position not stated, or rotated (itself or in a rotated group) */
  box: Box | null;
  fill: Fill;
  paras: ParaModel[];
  /** graphic frames: a table, and whether anything in it has words */
  table: boolean;
  hasWords: boolean;
}
export interface SlideModel {
  /** from 1, in the order the student sees (sldIdLst), hidden slides counted */
  position: number;
  hidden: boolean;
  /** in drawing order: later shapes sit on top */
  shapes: ShapeModel[];
  /** shapes of the layout and master that could sit behind text: their boxes, null = anywhere */
  underlays: Array<Box | null>;
  /** null = not worked out */
  background: string | null;
  /** pictures through the slide's relationships */
  imageRels: number;
}
export interface DeckModel {
  /** sldSz in EMU; null = not stated, so nothing is measured against the slide's edge */
  size: { cx: number; cy: number } | null;
  slides: SlideModel[];
}
export type DeckResult = { ok: true; deck: DeckModel } | { ok: false };

const ZIP = [0x50, 0x4b, 0x03, 0x04];
const decoder = new TextDecoder("utf-8");
const FILES = /^ppt\/(presentation\.xml|_rels\/presentation\.xml\.rels|(slides|slideLayouts|slideMasters)\/(_rels\/)?(slide|slideLayout|slideMaster)\d+\.xml(\.rels)?|theme\/theme\d+\.xml)$/;
const FURNITURE = new Set(["dt", "ftr", "sldNum"]);

/** "../slideLayouts/slideLayout2.xml" from ppt/slides/ → ppt/slideLayouts/slideLayout2.xml */
function resolveTarget(from: string, target: string): string {
  if (target.startsWith("/")) return target.slice(1);
  const parts = from.split("/").slice(0, -1);
  for (const seg of target.split("/")) {
    if (seg === "..") parts.pop();
    else if (seg && seg !== ".") parts.push(seg);
  }
  return parts.join("/");
}
const relsOf = (p: string) => p.replace(/([^/]+)$/, "_rels/$1.rels");
const unknownToNull = <T>(v: Known<T>): T | null => (v === UNKNOWN ? null : v);
const yieldToPage = () => new Promise<void>((r) => setTimeout(r, 0));

interface Affine {
  /** page = off + (child - chOff) * scale */
  ox: number;
  oy: number;
  cx: number;
  cy: number;
  sx: number;
  sy: number;
}
const IDENTITY: Affine = { ox: 0, oy: 0, cx: 0, cy: 0, sx: 1, sy: 1 };
const apply = (t: Affine, b: Box): Box => ({ x: t.ox + (b.x - t.cx) * t.sx, y: t.oy + (b.y - t.cy) * t.sy, w: b.w * t.sx, h: b.h * t.sy });

/** A group's transform for its children; null when the group is rotated, flipped or its xfrm incomplete. */
function groupAffine(parent: Affine, grp: El): Affine | null {
  const x = child(child(grp, "p:grpSpPr"), "a:xfrm");
  if (!x || (num(x.attrs.rot) ?? 0) !== 0 || x.attrs.flipH === "1" || x.attrs.flipV === "1") return null;
  const v = ["a:off", "a:ext", "a:chOff", "a:chExt"].map((n) => child(x, n));
  if (v.some((e) => !e)) return null;
  const [off, ext, chOff, chExt] = v as El[];
  const n = [num(off.attrs.x), num(off.attrs.y), num(ext.attrs.cx), num(ext.attrs.cy), num(chOff.attrs.x), num(chOff.attrs.y), num(chExt.attrs.cx), num(chExt.attrs.cy)];
  if (n.some((a) => a === null)) return null;
  const [ox, oy, ecx, ecy, cx, cy, ccx, ccy] = n as number[];
  if (ccx <= 0 || ccy <= 0) return null;
  // the group's own offset, in its parent's frame, mapped to the page
  const page = apply(parent, { x: ox, y: oy, w: ecx, h: ecy });
  return { ox: page.x, oy: page.y, cx, cy, sx: page.w / ccx, sy: page.h / ccy };
}

function textOf(parts: Parts, shape: El, ph: ReturnType<typeof placeholderOf>): ParaModel[] {
  const body = child(shape, "p:txBody");
  if (!body) return [];
  const ctx: TextContext = { parts, shape, ph };
  const scale = fontScale(ctx);
  return body.children
    .filter((p) => p.name === "a:p")
    .map((p) => {
      const pPr = child(p, "a:pPr");
      const paragraph = { ...ctx, paragraphDefault: child(pPr, "a:defRPr") };
      const lvl = Math.max(0, Math.min(8, num(pPr?.attrs.lvl) ?? 0));
      const runs = p.children
        .filter((r) => r.name === "a:r" || r.name === "a:fld")
        .map((r): RunModel => {
          const rPr = child(r, "a:rPr");
          const size = runSize(paragraph, lvl, rPr);
          return {
            text: child(r, "a:t")?.text ?? "",
            size: size === UNKNOWN ? null : size * scale,
            bold: unknownToNull(runBold(paragraph, lvl, rPr)),
            latin: unknownToNull(runFont(paragraph, lvl, rPr, "latin")),
            ea: unknownToNull(runFont(paragraph, lvl, rPr, "ea")),
            colour: unknownToNull(runColour(paragraph, lvl, rPr)),
          };
        });
      return { lvl, bullet: paraBullet(ctx, lvl, pPr), runs };
    });
}

/** The slide's shapes in drawing order, groups opened; geometry in page coordinates. */
function walk(parts: Parts, tree: El, t: Affine | null, out: ShapeModel[]): void {
  for (const el of tree.children) {
    if (el.name === "p:grpSp") {
      walk(parts, el, t ? groupAffine(t, el) : null, out);
      continue;
    }
    const kind: ShapeModel["kind"] | null =
      el.name === "p:sp" ? "sp" : el.name === "p:pic" ? "pic" : el.name === "p:graphicFrame" ? "frame" : el.name === "p:cxnSp" ? "other" : el.name === "mc:AlternateContent" ? "frame" : null;
    if (!kind) continue;
    const ph = kind === "sp" || kind === "pic" ? placeholderOf(el) : null;
    const xf = kind === "frame" && el.name !== "p:graphicFrame" ? null : shapeXfrm(parts, el, ph);
    const box = xf && t && xf.rot === 0 ? apply(t, xf.box) : null;
    const table = kind === "frame" && find(el, "a:tbl") !== null;
    out.push({
      kind,
      furniture: !!ph && FURNITURE.has(ph.type),
      box,
      fill: kind === "sp" ? (() => {
        const f = shapeFill(parts, el, ph);
        return f === UNKNOWN ? null : f === null ? "none" : f;
      })() : kind === "pic" ? null : "none",
      paras: kind === "sp" ? textOf(parts, el, ph) : [],
      table,
      hasWords: kind === "frame" ? hasText(el) : false,
    });
  }
}

function hasText(el: El): boolean {
  if (el.name === "a:t" && el.text.trim()) return true;
  return el.children.some(hasText);
}

/** Layout and master shapes that could sit behind slide text (placeholders are not drawn unless used). */
function underlays(parts: Parts, part: El | null): Array<Box | null> {
  const tree = part ? find(part, "p:spTree") : null;
  const out: Array<Box | null> = [];
  for (const el of tree?.children ?? []) {
    if (!["p:sp", "p:pic", "p:graphicFrame", "p:grpSp", "p:cxnSp", "mc:AlternateContent"].includes(el.name)) continue;
    if (placeholderOf(el)) continue;
    if (el.name === "p:sp") {
      const f = shapeFill(parts, el, null);
      if (f === null) continue;
    }
    const xf = el.name === "mc:AlternateContent" ? null : ownXfrm(el);
    out.push(xf && xf.rot === 0 ? xf.box : null);
  }
  return out;
}

export async function readDeckLayout(bytes: PptxSource, unzip: Unzip, pause: () => Promise<void> = yieldToPage): Promise<DeckResult> {
  try {
    if (pptxSourceSize(bytes) > PPTX_MAX_BYTES) return { ok: false };
    const signature = await pptxSignature(bytes);
    if (!ZIP.every((v, i) => signature[i] === v)) return { ok: false };
    const files = await unzipPptx(bytes, unzip, { filter: (f) => FILES.test(f.name) });
    const cache = new Map<string, El | null>();
    const xml = (name: string): El | null => {
      if (!cache.has(name)) cache.set(name, files[name] ? parseXml(decoder.decode(files[name])) : null);
      return cache.get(name)!;
    };
    const raw = (name: string) => (files[name] ? decoder.decode(files[name]) : undefined);
    const relTarget = (from: string, type: string): string | null => {
      const r = relationships(raw(relsOf(from))).find((x) => x.type.endsWith(`/${type}`));
      return r ? resolveTarget(from, r.target) : null;
    };

    const presRoot = xml("ppt/presentation.xml");
    const presentation = child(presRoot, "p:presentation");
    if (!presentation) return { ok: false };
    const sz = child(presentation, "p:sldSz");
    const cx = num(sz?.attrs.cx);
    const cy = num(sz?.attrs.cy);
    const size = cx && cy && cx > 0 && cy > 0 ? { cx, cy } : null;

    // the order the student sees, as lib/pptx.ts reads it
    const rels = new Map(relationships(raw("ppt/_rels/presentation.xml.rels")).map((r) => [r.id, r.target]));
    const ordered = children(path(presentation, "p:sldIdLst"), "p:sldId")
      .map((s) => rels.get(s.attrs["r:id"] ?? ""))
      .filter((t): t is string => !!t)
      .map((t) => resolveTarget("ppt/presentation.xml", t))
      .filter((p) => files[p]);
    const present = Object.keys(files)
      .filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n))
      .sort((a, b) => Number(/(\d+)\.xml$/.exec(a)![1]) - Number(/(\d+)\.xml$/.exec(b)![1]));
    const paths = ordered.length ? ordered : present;

    const themes = new Map<string, Theme | null>();
    const slides: SlideModel[] = [];
    for (let i = 0; i < paths.length; i++) {
      const slidePath = paths[i];
      const slide = xml(slidePath);
      const sld = child(slide, "p:sld");
      const position = i + 1;
      if (!slide || !sld) {
        // unreadable slide: it keeps its number (as in lib/pptx.ts) and is in no check
        slides.push({ position, hidden: false, shapes: [], underlays: [], background: null, imageRels: 0 });
        continue;
      }
      if (sld.attrs.show === "0") {
        slides.push({ position, hidden: true, shapes: [], underlays: [], background: null, imageRels: 0 });
        continue;
      }
      const layoutPath = relTarget(slidePath, "slideLayout");
      const masterPath = layoutPath ? relTarget(layoutPath, "slideMaster") : null;
      const themePath = masterPath ? relTarget(masterPath, "theme") : null;
      if (themePath && !themes.has(themePath)) themes.set(themePath, readTheme(xml(themePath)));
      const parts: Parts = {
        slide,
        layout: layoutPath ? xml(layoutPath) : null,
        master: masterPath ? xml(masterPath) : null,
        theme: themePath ? (themes.get(themePath) ?? null) : null,
        presentation,
      };
      const shapes: ShapeModel[] = [];
      const tree = path(sld, "p:cSld", "p:spTree");
      if (tree) walk(parts, tree, IDENTITY, shapes);
      const bg = background(parts);
      const imageRels = new Set(relationships(raw(relsOf(slidePath))).filter((r) => /\/relationships\/image$/.test(r.type)).map((r) => r.target)).size;
      slides.push({
        position,
        hidden: false,
        shapes,
        underlays: [...underlays(parts, parts.master), ...underlays(parts, parts.layout)],
        background: bg === UNKNOWN ? null : bg,
        imageRels,
      });
      await pause();
    }
    return { ok: true, deck: { size, slides } };
  } catch {
    return { ok: false };
  }
}

function children(el: El | null, name: string): El[] {
  return el?.children.filter((c) => c.name === name) ?? [];
}
