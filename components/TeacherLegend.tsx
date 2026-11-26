import { TeacherGlyph } from "./TeacherGlyph";

/**
 * C19 — shown above the checklist only while a teacher pack covers this board
 * AND its judgment has finished (10.3). One line per mark, each beside the mark
 * it explains. No count anywhere.
 */
export function TeacherLegend({
  green,
  blueTick,
  blueRing,
  dashed,
}: {
  green: string;
  blueTick: string;
  blueRing: string;
  dashed: string;
}) {
  return (
    <ul className="space-y-1 rounded-2xl border-2 border-b-4 border-line bg-card px-4 py-3 text-sm leading-relaxed text-muted">
      <li className="flex items-start gap-2">
        <span
          aria-hidden
          className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-md bg-ok text-[10px] font-bold leading-none text-on-primary"
        >
          ✓
        </span>
        <span>{green}</span>
      </li>
      <li className="flex items-start gap-2">
        <TeacherGlyph mark="tick" label={blueTick} />
        <span>{blueTick}</span>
      </li>
      <li className="flex items-start gap-2">
        <TeacherGlyph mark="ring" label={blueRing} />
        <span>{blueRing}</span>
      </li>
      <li className="flex items-start gap-2">
        <TeacherGlyph mark="dashed" label={dashed} />
        <span>{dashed}</span>
      </li>
    </ul>
  );
}
