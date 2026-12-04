import { strToU8, unzipSync, zipSync } from "fflate";
import type { Unzip } from "@/lib/pptx";
import { readDeckLayout, type DeckModel } from "@/lib/pptx-layout/read";

/**
 * F15 design §7.1: layout fixtures written by hand as XML strings and zipped here with
 * fflate.zipSync (as test/pptx.test.ts does), so no binary file is committed. Sizes are in
 * hundredths of a point (sz="1400" = 14 pt); positions in EMU.
 */

export const unzip: Unzip = async (data, opts) => unzipSync(data, opts);
const P =
  'xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
const A = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"';
const REL_NS = 'xmlns="http://schemas.openxmlformats.org/package/2006/relationships"';
const RT = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";

/** 16:9 */
export const CX = 12192000;
export const CY = 6858000;

export interface RunOpts {
  sz?: number;
  b?: boolean;
  latin?: string;
  ea?: string;
  /** "#RRGGBB", or raw fill XML inside rPr */
  colour?: string;
  raw?: string;
}
const fillXml = (c: string) => (c.startsWith("#") ? `<a:solidFill><a:srgbClr val="${c.slice(1)}"/></a:solidFill>` : c);
export function run(text: string, o: RunOpts = {}): string {
  const attrs = `${o.sz !== undefined ? ` sz="${o.sz}"` : ""}${o.b !== undefined ? ` b="${o.b ? 1 : 0}"` : ""}`;
  const inner = `${o.colour ? fillXml(o.colour) : ""}${o.latin !== undefined ? `<a:latin typeface="${o.latin}"/>` : ""}${o.ea !== undefined ? `<a:ea typeface="${o.ea}"/>` : ""}${o.raw ?? ""}`;
  return `<a:r><a:rPr lang="en-US"${attrs}>${inner}</a:rPr><a:t>${text}</a:t></a:r>`;
}
export function para(runs: string | string[], o: { lvl?: number; pPr?: string } = {}): string {
  const r = Array.isArray(runs) ? runs.join("") : runs.startsWith("<a:r>") ? runs : run(runs);
  const lvl = o.lvl !== undefined ? ` lvl="${o.lvl}"` : "";
  return `<a:p>${lvl || o.pPr ? `<a:pPr${lvl}>${o.pPr ?? ""}</a:pPr>` : ""}${r}</a:p>`;
}
export const bullets = (n: number, o: { lvl?: number; pPr?: string } = {}) => Array.from({ length: n }, (_, i) => para(run(`item ${i + 1}`, { sz: 2000 }), o));

export interface ShapeOpts {
  ph?: { type?: string; idx?: string };
  /** x, y, w, h in EMU */
  at?: [number, number, number, number];
  rot?: number;
  /** "#RRGGBB", "none", or raw fill XML for spPr */
  fill?: string;
  lstStyle?: string;
  bodyPr?: string;
  style?: string;
}
let id = 10;
export function sp(paras: string[], o: ShapeOpts = {}): string {
  const ph = o.ph ? `<p:ph${o.ph.type ? ` type="${o.ph.type}"` : ""}${o.ph.idx ? ` idx="${o.ph.idx}"` : ""}/>` : "";
  const xfrm = o.at ? `<a:xfrm${o.rot ? ` rot="${o.rot}"` : ""}><a:off x="${o.at[0]}" y="${o.at[1]}"/><a:ext cx="${o.at[2]}" cy="${o.at[3]}"/></a:xfrm>` : "";
  const fill = o.fill === undefined ? "" : o.fill === "none" ? "<a:noFill/>" : fillXml(o.fill);
  return `<p:sp><p:nvSpPr><p:cNvPr id="${id++}" name="s"/><p:cNvSpPr/><p:nvPr>${ph}</p:nvPr></p:nvSpPr><p:spPr>${xfrm}${fill}</p:spPr>${o.style ?? ""}<p:txBody><a:bodyPr>${o.bodyPr ?? ""}</a:bodyPr><a:lstStyle>${o.lstStyle ?? ""}</a:lstStyle>${paras.join("")}</p:txBody></p:sp>`;
}
export function pic(at?: [number, number, number, number]): string {
  const xfrm = at ? `<a:xfrm><a:off x="${at[0]}" y="${at[1]}"/><a:ext cx="${at[2]}" cy="${at[3]}"/></a:xfrm>` : "";
  return `<p:pic><p:nvPicPr><p:cNvPr id="${id++}" name="p"/><p:cNvPicPr/><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="rIdImg"/></p:blipFill><p:spPr>${xfrm}</p:spPr></p:pic>`;
}
/** a group: off/ext and chOff/chExt, children in child coordinates */
export function grp(shapes: string[], g: { off: [number, number]; ext: [number, number]; chOff: [number, number]; chExt: [number, number]; rot?: number }): string {
  return `<p:grpSp><p:nvGrpSpPr><p:cNvPr id="${id++}" name="g"/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm${g.rot ? ` rot="${g.rot}"` : ""}><a:off x="${g.off[0]}" y="${g.off[1]}"/><a:ext cx="${g.ext[0]}" cy="${g.ext[1]}"/><a:chOff x="${g.chOff[0]}" y="${g.chOff[1]}"/><a:chExt cx="${g.chExt[0]}" cy="${g.chExt[1]}"/></a:xfrm></p:grpSpPr>${shapes.join("")}</p:grpSp>`;
}
export const lvl1 = (inner: string, attrs = "") => `<a:lvl1pPr${attrs}>${inner}</a:lvl1pPr>`;
export const defRPr = (o: { sz?: number; b?: boolean; latin?: string; ea?: string; colour?: string }) =>
  `<a:defRPr${o.sz !== undefined ? ` sz="${o.sz}"` : ""}${o.b !== undefined ? ` b="${o.b ? 1 : 0}"` : ""}>${o.colour ? fillXml(o.colour) : ""}${o.latin !== undefined ? `<a:latin typeface="${o.latin}"/>` : ""}${o.ea !== undefined ? `<a:ea typeface="${o.ea}"/>` : ""}</a:defRPr>`;

export interface SlideOpts {
  hidden?: boolean;
  /** "#RRGGBB" for a solid background, or raw p:bg XML */
  bg?: string;
  clrMapOvr?: string;
  images?: number;
}
export interface SlideDef {
  shapes: string[];
  o?: SlideOpts;
}
export const slide = (shapes: string[], o: SlideOpts = {}): SlideDef => ({ shapes, o });
const bgXml = (bg?: string) => (!bg ? "" : bg.startsWith("#") ? `<p:bg><p:bgPr>${fillXml(bg)}<a:effectLst/></p:bgPr></p:bg>` : bg);

export interface DeckOpts {
  size?: [number, number] | null;
  /** layout shapes (placeholders the slides inherit from) */
  layoutShapes?: string[];
  layoutBg?: string;
  masterShapes?: string[];
  masterBg?: string;
  /** inner XML of p:txStyles (titleStyle, bodyStyle, otherStyle) */
  txStyles?: string;
  defaultTextStyle?: string;
  clrMap?: string;
  /** theme colour scheme entries, raw (dk1, lt1, accent1 …) */
  clrScheme?: string;
  majorFont?: { latin: string; ea: string };
  minorFont?: { latin: string; ea: string };
  /** slide file numbers in sldIdLst order; default 1..n */
  order?: number[];
  /** inner XML of the theme's a:bgFillStyleLst; absent = the theme has no format scheme */
  bgFills?: string;
}

/** a:bgFillStyleLst as PowerPoint 16's own blank template writes it (copied from a file it saved) */
export const POWERPOINT_BG_FILLS =
  '<a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"><a:tint val="95000"/><a:satMod val="170000"/></a:schemeClr></a:solidFill><a:gradFill rotWithShape="1"><a:gsLst><a:gs pos="0"><a:schemeClr val="phClr"><a:tint val="93000"/></a:schemeClr></a:gs><a:gs pos="100000"><a:schemeClr val="phClr"><a:shade val="63000"/></a:schemeClr></a:gs></a:gsLst><a:lin ang="5400000" scaled="0"/></a:gradFill>';
/** the master background of that template */
export const POWERPOINT_MASTER_BG = '<p:bg><p:bgRef idx="1001"><a:schemeClr val="bg1"/></p:bgRef></p:bg>';

const DEFAULT_SCHEME =
  '<a:dk1><a:sysClr val="windowText" lastClr="000000"/></a:dk1><a:lt1><a:sysClr val="window" lastClr="FFFFFF"/></a:lt1><a:dk2><a:srgbClr val="44546A"/></a:dk2><a:lt2><a:srgbClr val="E7E6E6"/></a:lt2><a:accent1><a:srgbClr val="4472C4"/></a:accent1><a:accent2><a:srgbClr val="ED7D31"/></a:accent2><a:accent3><a:srgbClr val="A5A5A5"/></a:accent3><a:accent4><a:srgbClr val="FFC000"/></a:accent4><a:accent5><a:srgbClr val="5B9BD5"/></a:accent5><a:accent6><a:srgbClr val="70AD47"/></a:accent6><a:hlink><a:srgbClr val="0563C1"/></a:hlink><a:folHlink><a:srgbClr val="954F72"/></a:folHlink>';
const DEFAULT_MAP = 'bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"';

const rels = (items: Array<[string, string, string]>) =>
  `<?xml version="1.0"?><Relationships ${REL_NS}>${items.map(([rid, type, target]) => `<Relationship Id="${rid}" Type="${RT}/${type}" Target="${target}"/>`).join("")}</Relationships>`;
const tree = (shapes: string[]) =>
  `<p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>${shapes.join("")}</p:spTree>`;

export function deck(slides: SlideDef[], o: DeckOpts = {}): Uint8Array {
  const size = o.size === undefined ? [CX, CY] : o.size;
  const order = o.order ?? slides.map((_, i) => i + 1);
  const files: Record<string, Uint8Array> = {
    "[Content_Types].xml": strToU8("<Types/>"),
    "ppt/presentation.xml": strToU8(
      `<?xml version="1.0"?><p:presentation ${P}><p:sldIdLst>${order.map((k, i) => `<p:sldId id="${256 + i}" r:id="rId${k}"/>`).join("")}</p:sldIdLst>${size ? `<p:sldSz cx="${size[0]}" cy="${size[1]}"/>` : ""}${o.defaultTextStyle ? `<p:defaultTextStyle>${o.defaultTextStyle}</p:defaultTextStyle>` : ""}</p:presentation>`
    ),
    "ppt/_rels/presentation.xml.rels": strToU8(rels(slides.map((_, i) => [`rId${i + 1}`, "slide", `slides/slide${i + 1}.xml`]))),
    "ppt/slideLayouts/slideLayout1.xml": strToU8(
      `<?xml version="1.0"?><p:sldLayout ${P}><p:cSld>${bgXml(o.layoutBg)}${tree(o.layoutShapes ?? [])}</p:cSld></p:sldLayout>`
    ),
    "ppt/slideLayouts/_rels/slideLayout1.xml.rels": strToU8(rels([["rId1", "slideMaster", "../slideMasters/slideMaster1.xml"]])),
    "ppt/slideMasters/slideMaster1.xml": strToU8(
      `<?xml version="1.0"?><p:sldMaster ${P}><p:cSld>${bgXml(o.masterBg)}${tree(o.masterShapes ?? [])}</p:cSld><p:clrMap ${o.clrMap ?? DEFAULT_MAP}/><p:txStyles>${o.txStyles ?? ""}</p:txStyles></p:sldMaster>`
    ),
    "ppt/slideMasters/_rels/slideMaster1.xml.rels": strToU8(rels([["rId1", "theme", "../theme/theme1.xml"]])),
    "ppt/theme/theme1.xml": strToU8(
      `<?xml version="1.0"?><a:theme ${A} name="T"><a:themeElements><a:clrScheme name="c">${o.clrScheme ?? DEFAULT_SCHEME}</a:clrScheme><a:fontScheme name="f"><a:majorFont><a:latin typeface="${o.majorFont?.latin ?? "Calibri Light"}"/><a:ea typeface="${o.majorFont?.ea ?? ""}"/></a:majorFont><a:minorFont><a:latin typeface="${o.minorFont?.latin ?? "Calibri"}"/><a:ea typeface="${o.minorFont?.ea ?? ""}"/></a:minorFont></a:fontScheme>${o.bgFills !== undefined ? `<a:fmtScheme name="m"><a:fillStyleLst/><a:lnStyleLst/><a:effectStyleLst/><a:bgFillStyleLst>${o.bgFills}</a:bgFillStyleLst></a:fmtScheme>` : ""}</a:themeElements></a:theme>`
    ),
  };
  slides.forEach((s, i) => {
    const n = i + 1;
    const so = s.o ?? {};
    files[`ppt/slides/slide${n}.xml`] = strToU8(
      `<?xml version="1.0"?><p:sld ${P}${so.hidden ? ' show="0"' : ""}><p:cSld>${bgXml(so.bg)}${tree(s.shapes)}</p:cSld>${so.clrMapOvr ?? ""}</p:sld>`
    );
    const items: Array<[string, string, string]> = [["rId1", "slideLayout", "../slideLayouts/slideLayout1.xml"]];
    for (let k = 0; k < (so.images ?? 0); k++) items.push([`rIdImg${k || ""}`, "image", `../media/image${n}_${k}.png`]);
    files[`ppt/slides/_rels/slide${n}.xml.rels`] = strToU8(rels(items));
  });
  return zipSync(files);
}

const noPause = async () => {};
export async function model(slides: SlideDef[], o: DeckOpts = {}): Promise<DeckModel> {
  const r = await readDeckLayout(deck(slides, o), unzip, noPause);
  if (!r.ok) throw new Error("deck did not read");
  return r.deck;
}

/** a plain white page, the default for contrast fixtures */
export const WHITE = "#FFFFFF";
/** a text box at a position, one run */
export const box = (text: string, at: [number, number, number, number], r: RunOpts = { sz: 2000 }, o: ShapeOpts = {}) => sp([para(run(text, r))], { at, ...o });
