export interface TipRect { top: number; bottom: number; left: number; right: number; width: number; height: number }
export type TipPosition = { side: "right" | "left" | "below" | "above"; top: number; left: number; arrow: number } | { side: "inline" };

/** Keep the prompt out of the real control and the persistent home bar. */
export function tipPlacement(anchor: TipRect, viewport: { width: number; height: number; safeTop: number; headerTarget?: boolean }, card: { width: number; height: number }): TipPosition {
  const gap = 12, edge = 12;
  const { width: w, height: h, safeTop } = viewport;
  if (anchor.bottom <= (viewport.headerTarget ? 0 : safeTop) || anchor.top >= h) return { side: "inline" };
  const top = Math.min(Math.max(safeTop, anchor.top), h - card.height - edge);
  const arrowY = Math.max(16, Math.min(card.height - 16, anchor.top + anchor.height / 2 - top));
  if (top >= safeTop && anchor.right + gap + card.width <= w - edge) return { side: "right", left: anchor.right + gap, top, arrow: arrowY };
  if (top >= safeTop && anchor.left - gap - card.width >= edge) return { side: "left", left: anchor.left - gap - card.width, top, arrow: arrowY };
  const left = Math.max(edge, Math.min(w - card.width - edge, anchor.left + (anchor.width - card.width) / 2));
  const arrowX = Math.max(16, Math.min(card.width - 16, anchor.left + anchor.width / 2 - left));
  if (Math.max(safeTop, anchor.bottom + gap) + card.height <= h - edge) return { side: "below", top: Math.max(safeTop, anchor.bottom + gap), left, arrow: arrowX };
  if (anchor.top - gap - card.height >= safeTop) return { side: "above", top: anchor.top - gap - card.height, left, arrow: arrowX };
  return { side: "inline" };
}
