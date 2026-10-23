import { describe, expect, it } from "vitest";
import { getUiCopy } from "@/content/registry";
import { buildTeacherCatalog } from "@/lib/chrome";
import { activeTeacher, noPackTag } from "@/lib/teacher-view";

/**
 * A2 fix round 1, U12: three testers chose their own teacher on A2 and only
 * then read that, for this part, the check uses the official criteria only.
 * A teacher whose notes do not cover the board now carries a small line under
 * the name before it is chosen; a teacher whose notes do (A1's) carries none.
 */

const tag = getUiCopy("en").selector.no_pack_tag;

describe("U12 · the tag under a teacher with no notes for this part", () => {
  it("A2: every listed teacher is tagged, and choosing one runs the official criteria only", () => {
    const catalog = buildTeacherCatalog("A2", "en");
    const tasks = catalog.schools.flatMap((s) => s.tasks);
    expect(tasks.length).toBeGreaterThan(0);
    for (const t of tasks) {
      expect(noPackTag(catalog, t.id, tag)).toBe(tag);
      expect(activeTeacher({ schoolId: catalog.schools[0].id, taskId: t.id }, catalog).noPack).toBe(true);
    }
  });
  it("A1: a teacher whose notes cover the board carries no tag", () => {
    const catalog = buildTeacherCatalog("A1", "en");
    const covered = catalog.schools.flatMap((s) => s.tasks).filter((t) => catalog.items[t.id]);
    expect(covered.length).toBeGreaterThan(0);
    for (const t of covered) expect(noPackTag(catalog, t.id, tag)).toBeNull();
  });
});
