/**
 * Which screen the student is on (fix round F8, F11).
 *
 * The entry screen is the paste screen, and a scan fired from it. A scan fired
 * from the Summary keeps the workbench on screen, so it is NOT the entry
 * screen. Two things read this: where the scanning stages are scrolled into
 * view, and whether the integrity notice renders in full or as one line
 * (product owner's ruling 5, 2026-09-23 — it is never removed, only folded).
 */
export function isEntryScreen(phase: string, scanOrigin: string): boolean {
  if (phase === "input") return true;
  return phase === "scanning" && scanOrigin === "input";
}

/**
 * A2 fix round 1, U8: which main panel to draw. Until the mount-time restore
 * check has run, the reducer still holds its empty initial state: drawing from
 * it flashed an empty paste screen before a saved session replaced it
 * (switching boards is a whole-page load). Until then the panel is an empty
 * placeholder; after it, the entry screen or the workbench as before.
 */
export function mainPanel(
  restoreChecked: boolean,
  phase: string,
  scanOrigin: string
): "placeholder" | "entry" | "workbench" {
  if (!restoreChecked) return "placeholder";
  return isEntryScreen(phase, scanOrigin) ? "entry" : "workbench";
}
