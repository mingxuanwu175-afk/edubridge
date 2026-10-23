import { fillTemplate } from "./viewmodel";

/**
 * A2 fix round 1, U6: a "label, then text" line built from a copy template, so
 * the punctuation between the two is the language's own — a full-width colon
 * in Chinese, no space after 「回答里说清：」 — instead of a colon and a space
 * hard-coded in the component. The template is cut where the text goes
 * (`{why}`, `{items}`), so the label part can still be drawn bold.
 */
export function labelLine(
  template: string,
  slot: string,
  label: string
): { head: string; tail: string } {
  const mark = `{${slot}}`;
  const at = template.indexOf(mark);
  if (at < 0) return { head: fillTemplate(template, { label }), tail: "" };
  return {
    head: fillTemplate(template.slice(0, at), { label }),
    tail: fillTemplate(template.slice(at + mark.length), { label }),
  };
}
