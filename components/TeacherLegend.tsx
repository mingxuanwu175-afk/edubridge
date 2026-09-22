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
    <ul className="space-y-1 rounded-lg border border-neutral-200 bg-white px-4 py-3 text-xs leading-relaxed text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400">
      <li className="flex items-start gap-2">
        <span
          aria-hidden
          className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-md bg-green-600 text-[10px] font-bold leading-none text-white"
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
