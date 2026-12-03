import { labelLine } from "@/lib/labelline";
import { quoted } from "@/lib/quotes";

/**
 * A caption, then the quote it introduces, built from a copy template
 * (A2 fix round 2, V8): the space between them used to be hard-coded in the
 * component, so Chinese read with a space after the colon. The template is cut where
 * the quote goes (lib/labelline.ts), so the quote can still be marked. Used by
 * the checklist row and by the teacher layer's answer-lit item. No hooks.
 */
export function EvidenceLine({
  template,
  label,
  quote,
  markClassName,
  quoteTemplate,
}: {
  /** ui.checklist.evidence_line_template, "{label} {quote}" in English */
  template: string;
  label: string;
  quote: string;
  markClassName: string;
  /** ui.checklist.quote_template: the marks around the quote */
  quoteTemplate?: string;
}) {
  const { head, tail } = labelLine(template, "quote", label);
  return (
    <>
      {head}
      <mark className={markClassName}>{quoted(quote, quoteTemplate)}</mark>
      {tail}
    </>
  );
}
