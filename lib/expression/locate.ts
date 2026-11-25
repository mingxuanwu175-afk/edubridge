import { normalizeText } from "../rules/normalize";

/**
 * F14 (design §4.4): where a model anchor sits in the draft. The draft is normalised the
 * way the scan's verbatim check normalises (lib/rules/normalize.ts: straight quotes, one
 * space for any run of white space, lower case), and every normalised character remembers
 * the original index it came from, so a match is turned back into original offsets.
 */

export interface NormMap {
  norm: string;
  /** original index of each normalised character */
  at: number[];
}

export function normMap(text: string): NormMap {
  let norm = "";
  const at: number[] = [];
  for (let i = 0; i < text.length; i++) {
    let c = text[i];
    if (c === "‘" || c === "’") c = "'";
    else if (c === "“" || c === "”") c = '"';
    if (/\s/.test(c)) {
      if (norm.length === 0 || norm.endsWith(" ")) continue;
      norm += " ";
      at.push(i);
      continue;
    }
    for (const lc of c.toLowerCase()) {
      norm += lc;
      at.push(i);
    }
  }
  if (norm.endsWith(" ")) {
    norm = norm.slice(0, -1);
    at.pop();
  }
  return { norm, at };
}

export interface Located {
  count: number;
  /** the first occurrence, in original offsets */
  first: { start: number; end: number } | null;
}

export function locate(map: NormMap, anchor: string): Located {
  const needle = normalizeText(anchor).norm;
  if (!needle) return { count: 0, first: null };
  let count = 0;
  let firstAt = -1;
  for (let i = map.norm.indexOf(needle); i !== -1; i = map.norm.indexOf(needle, i + 1)) {
    if (count === 0) firstAt = i;
    count++;
  }
  if (firstAt === -1) return { count: 0, first: null };
  return { count, first: { start: map.at[firstAt], end: map.at[firstAt + needle.length - 1] + 1 } };
}
