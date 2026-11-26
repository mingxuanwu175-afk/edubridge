import { prefixMap, tokens } from "../pptx";

/**
 * F15, the layout check (design §3): a small element tree over the tag scanner that
 * lib/pptx.ts already exports (tokens, prefixMap). The scanner is imported, not copied, so
 * there is one parser to fix and lib/pptx.ts itself stays byte for byte what it was: its
 * output is the scan's input. Names are canonical (p:, a:, r:) whatever prefixes the file
 * uses. Pure; text nodes are kept only under a:t, the one place the checks read words.
 */

export interface El {
  name: string;
  attrs: Record<string, string>;
  children: El[];
  /** the text inside an a:t element; "" elsewhere */
  text: string;
}

export function parseXml(xml: string): El {
  const q = prefixMap(xml);
  const root: El = { name: "#root", attrs: {}, children: [], text: "" };
  const stack: El[] = [root];
  for (const t of tokens(xml)) {
    const top = stack[stack.length - 1];
    if (t.kind === "open") {
      const attrs: Record<string, string> = {};
      for (const [k, v] of Object.entries(t.attrs)) attrs[q(k)] = v;
      const el: El = { name: q(t.name), attrs, children: [], text: "" };
      top.children.push(el);
      if (!t.selfClosing) stack.push(el);
    } else if (t.kind === "close") {
      const n = q(t.name);
      // close the nearest open element of that name; a stray close tag is ignored
      for (let i = stack.length - 1; i > 0; i--) {
        if (stack[i].name === n) {
          stack.length = i;
          break;
        }
      }
    } else if (top.name === "a:t") {
      top.text += t.text;
    }
  }
  return root;
}

export const child = (el: El | null | undefined, name: string): El | null => el?.children.find((c) => c.name === name) ?? null;
export const children = (el: El | null | undefined, name: string): El[] => el?.children.filter((c) => c.name === name) ?? [];

/** The first element of that name anywhere below `el`, depth first. */
export function find(el: El | null | undefined, name: string): El | null {
  if (!el) return null;
  for (const c of el.children) {
    if (c.name === name) return c;
    const deep = find(c, name);
    if (deep) return deep;
  }
  return null;
}

/** Walks a path of direct children: path(sld, "p:cSld", "p:bg"). */
export function path(el: El | null | undefined, ...names: string[]): El | null {
  let at: El | null = el ?? null;
  for (const n of names) at = child(at, n);
  return at;
}

export function num(v: string | undefined): number | null {
  if (v === undefined || v.trim() === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}
