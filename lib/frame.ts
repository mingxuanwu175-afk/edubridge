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

type FrameSpans = Pick<ProjectFrame, "userSpan" | "problemSpan">;

function normalizedFrameSpans(frame: FrameSpans) {
  const user = frame.userSpan === null ? null : normalizeForSpan(frame.userSpan);
  const problem = frame.problemSpan === null ? null : normalizeForSpan(frame.problemSpan);
  return { user, problem, hasBlank: user === "" || problem === "" };
}

/** Only blank strings are removed from model context; other old cases keep their prompt. */
export function frameHasBlankSpan(frame: FrameSpans): boolean {
  return normalizedFrameSpans(frame).hasBlank;
}

/** Scan and answer coherence must stand on nonempty pieces of the original draft. */
export function frameSpansAreUsable(frame: FrameSpans, draftText: string): boolean {
  const spans = normalizedFrameSpans(frame);
  if (spans.hasBlank || spans.problem === null) return false;
  const normalizedDraft = normalizeForSpan(draftText);
  return normalizedDraft.includes(spans.problem) &&
    (spans.user === null || normalizedDraft.includes(spans.user));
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
  return frameSpansAreUsable(frame, draftText);
}
