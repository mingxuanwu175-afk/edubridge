import { child, find, num, path, type El } from "./xml";
import { normHex } from "./colour";

/**
 * F15 design §3.1: the inheritance chains. One rule throughout: a value counts only when the
 * file states it somewhere on the chain; when the chain breaks, or a step is something this
 * code does not work out (a colour with any transform, a theme fill, a picture), the value is
 * unknown, and an unknown value never enters a check. Saying less is allowed; saying something
 * false is not (invariant 8).
 */

export const UNKNOWN = Symbol("unknown");
export type Known<T> = T | typeof UNKNOWN;

export interface Theme {
  colours: Record<string, Known<string>>;
  major: { latin: string | null; ea: string | null };
  minor: { latin: string | null; ea: string | null };
  /**
   * a:bgFillStyleLst in order: true where the entry is a plain solid fill of the placeholder
   * colour with no transform, the one kind of theme background this code works out
   * (persona fix round 2026-12-04b, item 4).
   */
  bgFills: boolean[];
}

/** The parts one slide is drawn from. */
export interface Parts {
  slide: El;
  layout: El | null;
  master: El | null;
  theme: Theme | null;
  /** p:presentation */
  presentation: El | null;
}

export interface Placeholder {
  type: string;
  idx: string | null;
}

export function readTheme(root: El | null): Theme | null {
  const theme = root ? child(root, "a:theme") : null;
  if (!theme) return null;
  const scheme = path(theme, "a:themeElements", "a:clrScheme");
  const colours: Record<string, Known<string>> = {};
  for (const c of scheme?.children ?? []) {
    const key = c.name.replace(/^a:/, "");
    const v = c.children[0];
    if (v?.name === "a:srgbClr" && v.children.length === 0) colours[key] = normHex(v.attrs.val) ?? UNKNOWN;
    else if (v?.name === "a:sysClr" && v.children.length === 0) colours[key] = normHex(v.attrs.lastClr) ?? UNKNOWN;
    else colours[key] = UNKNOWN;
  }
  const font = (n: string) => {
    const f = path(theme, "a:themeElements", "a:fontScheme", n);
    const face = (k: string) => {
      const t = child(f, k)?.attrs.typeface;
      return t && t.trim() ? t.trim() : null;
    };
    return { latin: face("a:latin"), ea: face("a:ea") };
  };
  const bgFills = (path(theme, "a:themeElements", "a:fmtScheme", "a:bgFillStyleLst")?.children ?? []).map((f) => {
    const c = f.name === "a:solidFill" && f.children.length === 1 ? f.children[0] : null;
    return !!c && c.name === "a:schemeClr" && c.attrs.val === "phClr" && c.children.length === 0;
  });
  return { colours, major: font("a:majorFont"), minor: font("a:minorFont"), bgFills };
}

/** The shape's own non-visual properties, whatever kind of shape it is. */
function nvPr(shape: El): El | null {
  for (const n of ["p:nvSpPr", "p:nvPicPr", "p:nvGraphicFramePr", "p:nvGrpSpPr", "p:nvCxnSpPr"]) {
    const nv = child(shape, n);
    if (nv) return child(nv, "p:nvPr");
  }
  return null;
}

export function placeholderOf(shape: El): Placeholder | null {
  const ph = child(nvPr(shape), "p:ph");
  if (!ph) return null;
  return { type: ph.attrs.type ?? "obj", idx: ph.attrs.idx ?? null };
}

const isTitle = (t: string) => t === "title" || t === "ctrTitle";
/** the master placeholder a type falls back to: title, the three furniture types, or body */
const masterType = (t: string) => (isTitle(t) ? "title" : t === "dt" || t === "ftr" || t === "sldNum" ? t : "body");

function placeholders(part: El | null): Array<{ el: El; ph: Placeholder }> {
  const tree = part ? find(part, "p:spTree") : null;
  const out: Array<{ el: El; ph: Placeholder }> = [];
  for (const el of tree?.children ?? []) {
    const ph = placeholderOf(el);
    if (ph) out.push({ el, ph });
  }
  return out;
}

/** The layout placeholder a slide placeholder inherits from: same idx first, then same type. */
export function layoutPlaceholder(parts: Parts, ph: Placeholder): El | null {
  const all = placeholders(parts.layout);
  if (ph.idx !== null) {
    const byIdx = all.find((p) => p.ph.idx === ph.idx);
    if (byIdx) return byIdx.el;
  }
  return all.find((p) => p.ph.type === ph.type)?.el ?? null;
}

export function masterPlaceholder(parts: Parts, ph: Placeholder): El | null {
  const want = masterType(ph.type);
  return placeholders(parts.master).find((p) => masterType(p.ph.type) === want)?.el ?? null;
}

// ---------- text: the chain of level properties ----------

/** a:lvlNpPr inside a list style, N = indent level + 1 */
const level = (list: El | null, lvl: number): El | null => child(list, `a:lvl${lvl + 1}pPr`);

export interface TextContext {
  paragraphDefault?: El | null;
  parts: Parts;
  shape: El;
  ph: Placeholder | null;
}

/**
 * The level-property elements a paragraph at `lvl` inherits through, nearest first, then the
 * last stage. A non-placeholder's last stage is the master's otherStyle and the presentation's
 * defaultTextStyle together: where both state a value and they differ, the value is unknown
 * (which one PowerPoint draws with is not settled here, so neither is claimed).
 */
function levels(ctx: TextContext, lvl: number): { chain: Array<El | null>; last: Array<El | null> } {
  const { parts, shape, ph } = ctx;
  const own = level(path(shape, "p:txBody", "a:lstStyle"), lvl);
  const txStyles = path(parts.master, "p:sldMaster", "p:txStyles");
  const deflt = level(child(parts.presentation, "p:defaultTextStyle"), lvl);
  if (!ph) return { chain: [own], last: [level(child(txStyles, "p:otherStyle"), lvl), deflt] };
  const lay = layoutPlaceholder(parts, ph);
  const mas = masterPlaceholder(parts, ph);
  const style = level(child(txStyles, isTitle(ph.type) ? "p:titleStyle" : "p:bodyStyle"), lvl);
  return {
    chain: [own, level(path(lay, "p:txBody", "a:lstStyle"), lvl), level(path(mas, "p:txBody", "a:lstStyle"), lvl), style, deflt],
    last: [],
  };
}

/**
 * Walks run properties, then the level chain. `get` returns undefined for "not stated here,
 * go on", a value, or UNKNOWN for "stated, but not something worked out here: stop".
 */
function inherit<T>(ctx: TextContext, lvl: number, rPr: El | null, get: (props: El) => Known<T> | undefined, fallback?: T): Known<T> {
  for (const props of [rPr, ctx.paragraphDefault]) {
    if (!props) continue;
    const v = get(props);
    if (v !== undefined) return v;
  }
  const { chain, last } = levels(ctx, lvl);
  for (const l of chain) {
    const d = child(l, "a:defRPr");
    const v = d ? get(d) : undefined;
    if (v !== undefined) return v;
  }
  const ends = last.map((l) => {
    const d = child(l, "a:defRPr");
    return d ? get(d) : undefined;
  }).filter((v): v is Known<T> => v !== undefined);
  if (ends.length) {
    if (ends.some((v) => v === UNKNOWN)) return UNKNOWN;
    return ends.every((v) => v === ends[0]) ? ends[0] : UNKNOWN;
  }
  return fallback !== undefined ? fallback : UNKNOWN;
}

/** Font size in pt, before autofit. */
export function runSize(ctx: TextContext, lvl: number, rPr: El | null): Known<number> {
  return inherit<number>(ctx, lvl, rPr, (p) => {
    const sz = num(p.attrs.sz);
    return sz === null ? undefined : sz > 0 ? sz / 100 : UNKNOWN;
  });
}

/** Bold: OOXML's default is not bold, so a chain that never states it is "not bold". */
export function runBold(ctx: TextContext, lvl: number, rPr: El | null): Known<boolean> {
  return inherit<boolean>(
    ctx,
    lvl,
    rPr,
    (p) => (p.attrs.b === undefined ? undefined : p.attrs.b === "1" || p.attrs.b === "true"),
    false
  );
}

/** The typeface a run's Latin (or East Asian) letters are drawn in, theme fonts resolved. */
export function runFont(ctx: TextContext, lvl: number, rPr: El | null, script: "latin" | "ea"): Known<string> {
  const face = inherit<string>(ctx, lvl, rPr, (p) => {
    const f = child(p, `a:${script}`);
    if (!f) return undefined;
    const t = (f.attrs.typeface ?? "").trim();
    return t ? t : UNKNOWN;
  });
  if (face === UNKNOWN) return UNKNOWN;
  if (!face.startsWith("+")) return face;
  const theme = ctx.parts.theme;
  const m = /^\+(mj|mn)-(lt|ea)$/.exec(face);
  if (!theme || !m) return UNKNOWN;
  const set = m[1] === "mj" ? theme.major : theme.minor;
  return (m[2] === "lt" ? set.latin : set.ea) ?? UNKNOWN;
}

const OTHER_FILLS = ["a:noFill", "a:gradFill", "a:blipFill", "a:pattFill", "a:grpFill"];

/** A run's colour. A hyperlink is drawn in the theme's link colour, which is not followed here. */
export function runColour(ctx: TextContext, lvl: number, rPr: El | null): Known<string> {
  return inherit<string>(ctx, lvl, rPr, (p) => {
    if (child(p, "a:hlinkClick")) return UNKNOWN;
    const solid = child(p, "a:solidFill");
    if (solid) return solidColour(ctx.parts, solid);
    return OTHER_FILLS.some((n) => child(p, n)) ? UNKNOWN : undefined;
  });
}

/** Bullets for a paragraph at lvl: its own pPr, then the level chain. Unknown counts as no bullet. */
export function paraBullet(ctx: TextContext, lvl: number, pPr: El | null): boolean {
  const get = (p: El | null): boolean | undefined => {
    if (!p) return undefined;
    if (child(p, "a:buNone")) return false;
    if (child(p, "a:buChar") || child(p, "a:buAutoNum")) return true;
    return undefined;
  };
  const own = get(pPr);
  if (own !== undefined) return own;
  const { chain, last } = levels(ctx, lvl);
  for (const l of chain) {
    const v = get(l);
    if (v !== undefined) return v;
  }
  const ends = last.map(get).filter((v): v is boolean => v !== undefined);
  return ends.length > 0 && ends.every((v) => v);
}

/** normAutofit's fontScale as a factor: the shape's own body properties, then its placeholders'. */
export function fontScale(ctx: TextContext): number {
  const of = (shape: El | null): number | undefined => {
    const body = path(shape, "p:txBody", "a:bodyPr");
    if (!body) return undefined;
    const fit = child(body, "a:normAutofit");
    if (fit) return (num(fit.attrs.fontScale) ?? 100000) / 100000;
    if (child(body, "a:noAutofit") || child(body, "a:spAutoFit")) return 1;
    return undefined;
  };
  const own = of(ctx.shape);
  if (own !== undefined) return own;
  if (ctx.ph) {
    for (const s of [layoutPlaceholder(ctx.parts, ctx.ph), masterPlaceholder(ctx.parts, ctx.ph)]) {
      const v = of(s);
      if (v !== undefined) return v;
    }
  }
  return 1;
}

// ---------- colour ----------

const MAP_KEYS = ["bg1", "tx1", "bg2", "tx2", "accent1", "accent2", "accent3", "accent4", "accent5", "accent6", "hlink", "folHlink"];

/** The colour map in force on this slide: the slide's override, else the layout's, else the master's. */
function clrMap(parts: Parts): Record<string, string> {
  for (const el of [parts.slide, parts.layout]) {
    const root = el?.children[0];
    const over = child(child(root, "p:clrMapOvr"), "a:overrideClrMapping");
    if (over) return over.attrs;
  }
  return child(child(parts.master, "p:sldMaster"), "p:clrMap")?.attrs ?? {};
}

/** A solidFill's colour: srgbClr, sysClr, or a theme colour through the colour map; any transform is unknown. */
export function solidColour(parts: Parts, solid: El): Known<string> {
  const c = solid.children[0];
  if (!c || c.children.length > 0) return UNKNOWN;
  if (c.name === "a:srgbClr") return normHex(c.attrs.val) ?? UNKNOWN;
  if (c.name === "a:sysClr") return normHex(c.attrs.lastClr) ?? UNKNOWN;
  if (c.name === "a:schemeClr") {
    const val = c.attrs.val;
    if (!val || val === "phClr" || !parts.theme) return UNKNOWN;
    const key = MAP_KEYS.includes(val) ? clrMap(parts)[val] : val;
    return (key && parts.theme.colours[key]) || UNKNOWN;
  }
  return UNKNOWN;
}

/** What a shape is filled with: a colour, nothing, or unknown (a theme fill, a gradient, a picture). */
export function shapeFill(parts: Parts, shape: El, ph: Placeholder | null): Known<string> | null {
  const of = (s: El | null): Known<string> | null | undefined => {
    const spPr = child(s, "p:spPr");
    const solid = child(spPr, "a:solidFill");
    if (solid) return solidColour(parts, solid);
    if (child(spPr, "a:noFill")) return null;
    if (["a:gradFill", "a:blipFill", "a:pattFill", "a:grpFill"].some((n) => child(spPr, n))) return UNKNOWN;
    return undefined;
  };
  const own = of(shape);
  if (own !== undefined) return own;
  if (ph) {
    for (const s of [layoutPlaceholder(parts, ph), masterPlaceholder(parts, ph)]) {
      const v = of(s);
      if (v !== undefined) return v;
    }
    return null;
  }
  const ref = path(shape, "p:style", "a:fillRef");
  if (ref && ref.attrs.idx !== "0") return UNKNOWN;
  return null;
}

/**
 * The slide's background: the first of slide, layout, master that has one. A picture, a gradient
 * or no background stated anywhere is unknown.
 *
 * Persona fix round 2026-12-04b, item 4: a theme background (p:bgRef) was unknown too, and
 * PowerPoint's own blank template states its background that way (bgRef idx 1001, colour bg1),
 * so on most real decks contrast was never measured. A bgRef is now worked out in the one case
 * that is a plain colour: idx 1001 or above points at entry (idx - 1000) of the theme's
 * background fills, and when that entry is a solid fill of the placeholder colour with no
 * transform, the background is the bgRef's own colour through the colour map. Anything else
 * (idx 1 to 999, a tinted or gradient entry, a colour with a transform) stays unknown.
 */
export function background(parts: Parts): Known<string> {
  for (const el of [parts.slide, parts.layout, parts.master]) {
    const bg = path(el?.children[0], "p:cSld", "p:bg");
    if (!bg) continue;
    const solid = child(child(bg, "p:bgPr"), "a:solidFill");
    if (solid) return solidColour(parts, solid);
    const ref = child(bg, "p:bgRef");
    const idx = num(ref?.attrs.idx);
    if (ref && idx !== null && idx >= 1001 && parts.theme?.bgFills[idx - 1001] === true) return solidColour(parts, ref);
    return UNKNOWN;
  }
  return UNKNOWN;
}

// ---------- position ----------

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** A shape's own xfrm (a:xfrm in spPr, or p:xfrm on a graphic frame), with its rotation. */
export function ownXfrm(shape: El): { box: Box; rot: number } | null {
  const x = child(child(shape, "p:spPr"), "a:xfrm") ?? child(child(shape, "p:grpSpPr"), "a:xfrm") ?? child(shape, "p:xfrm");
  if (!x) return null;
  const off = child(x, "a:off");
  const ext = child(x, "a:ext");
  const v = [num(off?.attrs.x), num(off?.attrs.y), num(ext?.attrs.cx), num(ext?.attrs.cy)];
  if (v.some((n) => n === null)) return null;
  const [bx, by, w, h] = v as number[];
  return { box: { x: bx, y: by, w, h }, rot: num(x.attrs.rot) ?? 0 };
}

/** Position: the shape's own, then its layout placeholder's, then its master placeholder's. */
export function shapeXfrm(parts: Parts, shape: El, ph: Placeholder | null): { box: Box; rot: number } | null {
  const own = ownXfrm(shape);
  if (own || !ph) return own;
  for (const s of [layoutPlaceholder(parts, ph), masterPlaceholder(parts, ph)]) {
    const v = s ? ownXfrm(s) : null;
    if (v) return v;
  }
  return null;
}
