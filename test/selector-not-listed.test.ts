import { describe, expect, it } from "vitest";
import { getUiCopy } from "@/content/registry";
import { buildTeacherCatalog } from "@/lib/chrome";
import { NOT_LISTED, activeTeacher, readStoredSelection, selectorRow } from "@/lib/teacher-view";

/**
 * A2 fix round 1, U10: three testers pressed "My school isn't listed"; the
 * panel just folded, the button still invited "Choose my school or teacher",
 * and on reopening both circles were empty. The choice is now kept with the
 * selection, in this tab only (nothing is sent), the folded row says so, the
 * button reads Change, and a school chosen afterwards overwrites it.
 */

const catalog = buildTeacherCatalog("A2", "en");
const copy = getUiCopy("en").selector;
const school = catalog.schools[0];

describe("U10 · the marker is kept with the selection and read back", () => {
  it("read back: not listed, and no selection, so the check stays on the official criteria", () => {
    const r = readStoredSelection(JSON.stringify(NOT_LISTED), catalog);
    expect(r).toEqual({ selection: null, notListed: true });
    expect(activeTeacher(r.selection, catalog)).toEqual({ taskId: null, noPack: false });
  });
  it("a school chosen afterwards overwrites it: no flag", () => {
    const r = readStoredSelection(JSON.stringify({ schoolId: school.id, taskId: null }), catalog);
    expect(r).toEqual({ selection: { schoolId: school.id, taskId: null }, notListed: false });
  });
  it("nothing stored, or something unreadable: no flag, no selection", () => {
    expect(readStoredSelection(null, catalog)).toEqual({ selection: null, notListed: false });
    expect(readStoredSelection("{", catalog)).toEqual({ selection: null, notListed: false });
  });
});

describe("U10 · the folded row", () => {
  for (const variant of ["input", "chip"] as const) {
    it(`${variant}: with the flag, the not-listed line and Change`, () => {
      expect(selectorRow(null, catalog, copy, variant, true)).toEqual({ line: null, chip: copy.chip_not_listed, button: copy.change });
    });
  }
  it("without it: as before", () => {
    expect(selectorRow(null, catalog, copy, "input")).toEqual({ line: copy.collapsed, chip: null, button: copy.expand });
    expect(selectorRow(null, catalog, copy, "chip")).toEqual({ line: null, chip: copy.chip_official, button: copy.expand });
  });
  it("a chosen school beside a stale flag: the choice wins", () => {
    expect(selectorRow({ schoolId: school.id, taskId: null }, catalog, copy, "chip", true).chip).not.toBe(copy.chip_not_listed);
  });
});
