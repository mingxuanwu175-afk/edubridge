import type { ImageOrigin, Verdict } from "@/lib/types";

/**
 * The shape every board's picture exam shares (B2 first; B4 and D1 in the vision order's
 * supplement 1). A board's fixtures name its own checkpoints; the gates
 * (test/helpers/b2-image-gates.ts) read only this shape.
 *
 * An expectation is a verdict or a tolerance set (in the set = in expectation). A set widens
 * success, never failure. A sentence expectation may be a set too, written before the run.
 */

export type Cell = Verdict | Verdict[];
export interface PictureRef {
  key: string;
  origin: ImageOrigin;
}
export interface ImageFixtureLike {
  id: string;
  family: string;
  source: string;
  text: string;
  images: PictureRef[];
  expected: Record<string, Cell>;
  neverSatisfied?: string[];
  imageIds?: Partial<Record<string, string[]>>;
  mustCause?: Partial<Record<string, string>>;
  mustRationaleKey?: Partial<Record<string, string | string[]>>;
}

export const pasted = (index: number): ImageOrigin => ({ kind: "pasted", index });
export const slide = (n: number, heading: string | null, index = 1): ImageOrigin => ({ kind: "slide", slide: n, heading, index });
export const NOT_SAT: Verdict[] = ["missing", "uncertain"];
