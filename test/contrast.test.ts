import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { contrast } from "@/lib/pptx-layout/colour";

/**
 * The restyle order v1, section 2: every text colour against every background it is drawn
 * on, in light and in dark, at least 4.5:1 (3:1 only where the text is large: 24 px, or 19 px
 * bold). The values are read from app/globals.css itself, so the test checks the tokens the
 * site ships, not a copy of them.
 */

const css = readFileSync(join(process.cwd(), "app", "globals.css"), "utf8");

function block(src: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of src.matchAll(/--([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)) out[m[1]] = m[2].toUpperCase();
  return out;
}
const lightSrc = /:root\s*\{([^}]*)\}/.exec(css)![1];
const darkSrc = /@media \(prefers-color-scheme: dark\)\s*\{\s*:root\s*\{([^}]*)\}/.exec(css)![1];
export const THEMES = { light: block(lightSrc), dark: block(darkSrc) };

/** [text token, background token, minimum]: every pair the components draw */
export const PAIRS: Array<[string, string, number]> = [
  ...["page", "card", "field"].flatMap((bg) => [
    ["ink", bg, 4.5] as [string, string, number],
    ["muted", bg, 4.5] as [string, string, number],
    ["link", bg, 4.5] as [string, string, number],
  ]),
  ["secondary-ink", "card", 4.5],
  ["on-primary", "primary", 4.5],
  ["on-primary", "part-a", 4.5],
  ["on-primary", "part-b", 4.5],
  ["on-primary", "part-c", 4.5],
  ["on-primary", "part-d", 4.5],
  // the home path: a grey node's board number (19 px, weight 900, so large text), the grey pop-up's words
  ["node-off-ink", "node-off", 3],
  ["ink", "node-off", 4.5],
  ["link", "card", 4.5],
  ["ok-ink", "card", 4.5],
  ["ok-ink", "ok-tint", 4.5],
  ["ink", "ok-tint", 4.5],
  ["unc-ink", "card", 4.5],
  ["unc-ink", "unc-tint", 4.5],
  ["ink", "unc-tint", 4.5],
  ["danger-ink", "card", 4.5],
  ["danger-ink", "danger-tint", 4.5],
  ["ink", "danger-tint", 4.5],
  ["mark-ink", "card", 4.5],
  ["info-ink", "card", 4.5],
  ["info-ink", "info-tint", 4.5],
  ["ink", "info-tint", 4.5],
  ["muted", "info-tint", 4.5],
  ["muted", "ok-tint", 4.5],
  ["muted", "unc-tint", 4.5],
  ["card", "ink", 4.5],
  ...["card", "field", "page"].map(bg => ["focus", bg, 3] as [string, string, number]),
];

/** every pair below its minimum, as "theme text/bg ratio" */
export function failures(themes: Record<string, Record<string, string>>, pairs = PAIRS): string[] {
  const out: string[] = [];
  for (const [theme, t] of Object.entries(themes))
    for (const [fg, bg, min] of pairs) {
      if (!t[fg] || !t[bg]) {
        out.push(`${theme} ${fg}/${bg} missing`);
        continue;
      }
      const r = contrast(t[fg], t[bg]);
      if (r < min) out.push(`${theme} ${fg}/${bg} ${r.toFixed(2)}`);
    }
  return out;
}

describe("contrast of the design tokens", () => {
  it("every token has a light and a dark value", () => {
    expect(Object.keys(THEMES.dark).sort()).toEqual(Object.keys(THEMES.light).sort());
    expect(Object.keys(THEMES.light).length).toBeGreaterThan(30);
  });
  it("every text and background pair passes, light and dark", () => {
    expect(failures(THEMES)).toEqual([]);
  });
  it("the check bites: a pale grey text fails", () => {
    const f = failures({ light: { ...THEMES.light, muted: "#B0B4BD" } });
    expect(f.some((x) => x.startsWith("light muted/card "))).toBe(true);
    expect(failures({ dark: { ...THEMES.dark, link: "#1769C2" } }).some((x) => x.startsWith("dark link/card "))).toBe(true);
  });
  it("the actual placeholder selector uses readable muted text, never the pale status token", () => {
    expect(css).toMatch(/input::placeholder, textarea::placeholder\s*\{\s*color:\s*var\(--muted\)/);
    for (const theme of Object.values(THEMES)) for (const bg of ["card", "field", "page"]) {
      expect(contrast(theme.muted, theme[bg])).toBeGreaterThanOrEqual(4.5);
    }
    // Both pale status colours must fail; the check would catch copying the example literally.
    for (const theme of Object.values(THEMES)) expect(contrast(theme.miss, theme.card)).toBeLessThan(4.5);
  });
});
