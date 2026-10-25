import { labelLine } from "@/lib/labelline";
import { ownQuoteMarks } from "@/lib/quotes";

/**
 * A caption, then the quote it introduces, built from a copy template
 * (A2 fix round 2, V8): the space between them used to be hard-coded in the
 * component, so Chinese read 「来自你的草稿： “…”」. The template is cut where
 * the quote goes (lib/labelline.ts), so the quote can still be marked. Used by
 * the checklist row and by the teacher layer's answer-lit item. No hooks.
 */
export function EvidenceLine({
  template,
  label,
  quote,
  markClassName,
}: {
  /** ui.checklist.evidence_line_template, "{label} {quote}" in English */
  template: string;
  label: string;
  quote: string;
  markClassName: string;
}) {
  const { head, tail } = labelLine(template, "quote", label);
  return (
    <>
      {head}
      <mark className={markClassName}>{ownQuoteMarks(quote) ? quote : `“${quote}”`}</mark>
      {tail}
    </>
  );
}
