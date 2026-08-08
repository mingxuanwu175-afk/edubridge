import { createHash } from "crypto";
import { normalizeForSpan } from "./rules/normalize";
import type { ProjectFrame } from "./types";

/**
 * The project frame, and the two questions the host must be able to answer
 * about it before any coherence claim is allowed (Sprint 2 增补 B/C).
 *
 * The frame is L2's extraction of who this project is for and the FIRST
 * problem attached to them. The scan path already server-verifies it before
 * capping anything (merge.ts). The answer path needs the same guarantee, plus
 * one the scan path gets for free: the scan judges the very text it extracted
 * the frame from, whereas an answer arrives later, against a draft the student
 * may have edited in between.
 */

/** Light normalization: newline style + outer whitespace, matching the verdict cache. */
function hashNormalize(text: string): string {
  return text.replace(/\r\n?/g, "\n").trim();
}

/** Identity of the draft a frame was extracted from. */
export function draftHash(draftText: string): string {
  return createHash("sha256").update(hashNormalize(draftText), "utf8").digest("hex");
}

/**
 * Is this frame safe to assert coherence with, against THIS draft?
 *
 * Three independent reasons to say no, each of which would otherwise let the
 * product tell a student something it cannot know:
 *
 * 1. No frame at all — a degraded (rules-only) scan produces none.
 * 2. No problem_span, or spans that are not verbatim in the draft. Same rule
 *    the scan path applies at merge.ts:309: "different from the problem stated
 *    in your text" may only be asserted when a problem span was actually
 *    located. Without one there is nothing to be different FROM.
 * 3. Staleness (增补 C). The frame carries the hash of the draft it came from.
 *    If the student edited the draft after that scan, judging their new answer
 *    against the old frame's context is the same class of error as rendering a
 *    stale response — the answer is being measured against a project
 *    description that no longer exists.
 */
export function frameIsUsable(
  frame: ProjectFrame | null | undefined,
  draftText: string
): frame is ProjectFrame {
  if (!frame) return false;
  if (frame.draftHash !== draftHash(draftText)) return false;
  if (frame.problemSpan === null) return false;

  const norm = normalizeForSpan(draftText);
  if (!norm.includes(normalizeForSpan(frame.problemSpan))) return false;
  if (
    frame.userSpan !== null &&
    !norm.includes(normalizeForSpan(frame.userSpan))
  ) {
    return false;
  }
  return true;
}
