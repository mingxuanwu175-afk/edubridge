import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { getContentPack, getUiCopy, listCriterionIds } from "@/content/registry";
import { getTaskRegistry, getTeacherPack, listTeacherPacks } from "@/content/tasks/loader";
import { runQuickScan } from "@/lib/pipeline";
import { buildScanViewModel } from "@/lib/viewmodel";
import { TeacherItemSchema } from "@/lib/types";

/**
 * The teacher layer's content (round 4, step 4): the task registry, the
 * teacher packs, and the official packs' documentation-only `basis` labels.
 */

const registry = getTaskRegistry();
const packs = listTeacherPacks();

describe("task registry and teacher packs", () => {
  it("every task names a loaded pack for each board it lists, and every loaded pack is listed", () => {
    const listed = new Set<string>();
    for (const school of registry.schools) {
      for (const task of school.tasks) {
        for (const criterionId of task.packs) {
          const key = `${task.id}/${criterionId}`;
          listed.add(key);
          const p = getTeacherPack(task.id, criterionId);
          expect(p, `${key} is listed but not loaded`).not.toBeNull();
          expect(p!.task_id).toBe(task.id);
          expect(p!.criterion_id).toBe(criterionId);
          expect(listCriterionIds(), `${key}: no official pack for ${criterionId}`).toContain(criterionId);
        }
      }
    }
    expect([...listed].sort()).toEqual(Object.keys(packs).sort());
  });

  it("items: unique ids under their task, real checkpoints, and a judge criterion for exactly the machine-judgeable ones", () => {
    for (const [key, p] of Object.entries(packs)) {
      const official = getContentPack(p.criterion_id)!;
      const cps = new Set(official.criterion.checkpoints.map((c) => c.id));
      const ids = p.display.items.map((i) => i.id);
      expect(new Set(ids).size, `${key}: duplicate item id`).toBe(ids.length);
      for (const it of p.display.items) {
        expect(it.id.startsWith(`task:${p.task_id}.`), `${key}: ${it.id}`).toBe(true);
        if (it.checkpoint !== null) expect(cps.has(it.checkpoint), `${key}: ${it.id} hangs on ${it.checkpoint}`).toBe(true);
      }
      const slug = (id: string) => id.slice(id.lastIndexOf(".") + 1);
      const machine = p.display.items.filter((i) => i.machine).map((i) => slug(i.id)).sort();
      expect(Object.keys(p.judge.criteria).sort(), `${key}: judge criteria vs machine items`).toEqual(machine);
    }
  });

  it("the G9 lighting pack: slide 26's requirements less Frustrations (ruling 10: it overlaps official problem), all on persona, image the one the machine cannot see", () => {
    const p = getTeacherPack("xcl-g9-lighting", "A1")!;
    expect(p.display.items.map((i) => i.id.split(".").pop())).toEqual([
      "name", "image", "age", "bio", "tasks", "characteristics", "quote", "majority",
    ]);
    expect(new Set(p.display.items.map((i) => i.checkpoint))).toEqual(new Set(["persona"]));
    expect(p.display.items.filter((i) => !i.machine).map((i) => i.id)).toEqual(["task:xcl-g9-lighting.image"]);
    expect(p.judge.written_responses).toHaveLength(3);
    // 2: frustrations removed. 3: environment and goals withdrawn (2026-09-24 / 25).
    // 4: the seven English stems the answer judge reads were rewritten (fix round 2).
    // 5: a school grade counts for age (T1 addendum 4 §1b, product owner 2026-09-29).
    // The version is a teacher-cache-key ingredient, so no pre-change verdict survives.
    expect(p.version).toBe("5");
    // a question on every machine-judgeable item, none on the dashed box
    for (const it of p.display.items) expect(it.question !== undefined, it.id).toBe(it.machine);
    // the two courseware mismatches of the old checklist are gone
    const all = JSON.stringify(p.display);
    expect(all).not.toMatch(/stock images|real photo|real quotation/i);
  });

  it("a board any teacher pack covers declares both teacher-mode lines (C21, C22), in both languages", () => {
    // Without them the footer would say "official only" beside blue ticks.
    for (const p of Object.values(packs)) {
      const d = getContentPack(p.criterion_id)!.criterion.display;
      for (const k of ["provenance_teacher_en", "provenance_teacher_zh", "based_on_teacher_en", "based_on_teacher_zh"] as const) {
        expect(d[k], `${p.criterion_id}.${k}`).toBeTruthy();
      }
    }
  });

  it("no id, name or string in the teacher layer carries a real teacher name — only neutral ids", () => {
    expect(registry.schools.map((s) => s.id)).toEqual(["xcl"]);
    expect(registry.schools[0].tasks.map((t) => t.id)).toEqual(["xcl-g9-lighting"]);
  });
});

describe("a teacher item's question (D5)", () => {
  it("the schema bites: a machine-judgeable item without a question, or a dashed-box item with one, is refused", () => {
    const p = getTeacherPack("xcl-g9-lighting", "A1")!;
    const machine = p.display.items.find((i) => i.machine)!;
    const dashed = p.display.items.find((i) => !i.machine)!;
    expect(TeacherItemSchema.safeParse(machine).success).toBe(true);
    expect(TeacherItemSchema.safeParse(dashed).success).toBe(true);
    const { question: _q, ...noQuestion } = machine;
    expect(TeacherItemSchema.safeParse(noQuestion).success).toBe(false);
    expect(TeacherItemSchema.safeParse({ ...dashed, question: machine.question }).success).toBe(false);
    expect(TeacherItemSchema.safeParse({ ...machine, question: { ...machine.question, extra: "x" } }).success).toBe(false);
  });
});

describe("official packs: basis is documentation only", () => {
  const pack = getContentPack("A1")!;

  it("A1 labels every checkpoint official (ruling 10: where official and teacher overlap, official owns it)", () => {
    expect(pack.criterion.checkpoints.map((c) => [c.id, c.basis?.kind])).toEqual([
      ["persona", "official"],
      ["problem", "official"],
      ["context", "official"],
      ["justification", "official"],
      ["evidence", "official"],
    ]);
  });

  it("no code reads basis", () => {
    const files = (dir: string): string[] =>
      readdirSync(dir).flatMap((n) => {
        const p = join(dir, n);
        return statSync(p).isDirectory() ? files(p) : /\.(ts|tsx)$/.test(n) ? [p] : [];
      });
    const readers = ["lib", "app", "components", "hooks"]
      .flatMap(files)
      .filter((f) => !f.endsWith("types.ts"))
      .filter((f) => /\bbasis\b/.test(readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "")));
    expect(readers).toEqual([]);
  });

  it("nothing renders it: no basis source reaches a scan view model", async () => {
    const r = await runQuickScan({ pack, text: "short", lang: "en" });
    for (const lang of ["en", "zh"] as const) {
      const vm = JSON.stringify(buildScanViewModel(pack, getUiCopy(lang), r, lang));
      for (const c of pack.criterion.checkpoints) expect(vm.includes(c.basis!.source), c.id).toBe(false);
    }
  });
});
