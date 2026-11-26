import {
  TaskRegistrySchema,
  TeacherPackSchema,
  type TaskRegistry,
  type TeacherPack,
} from "@/lib/types";
import registryJson from "./registry.json";
import xclG9LightingA1 from "./xcl/g9-lighting/A1.json";
import xclG10ReverseA3 from "./xcl/g10-reverse-engineering/A3.json";
import xclG10ReverseC1 from "./xcl/g10-reverse-engineering/C1.json";
import xclG10ReverseD1 from "./xcl/g10-reverse-engineering/D1.json";

/**
 * The teacher layer (round 4): the task registry and every teacher pack.
 *
 * SERVER-SIDE ONLY — imported by app/page.tsx and app/api/teacher/route.ts.
 * It lives under content/ so the "client never imports content" guard
 * (test/logic.test.ts, which follows import chains) covers it: a teacher's
 * `judge` block must never be bundled into the browser. Static JSON imports,
 * not path reads, so the Vercel build carries them.
 */

const registry: TaskRegistry = TaskRegistrySchema.parse(registryJson);

/** "<task id>/<criterion id>" → pack. One line per pack, as content/registry.ts does. */
const packs: Record<string, TeacherPack> = {
  "xcl-g9-lighting/A1": TeacherPackSchema.parse(xclG9LightingA1),
  "xcl-g10-reverse-engineering/A3": TeacherPackSchema.parse(xclG10ReverseA3),
  "xcl-g10-reverse-engineering/C1": TeacherPackSchema.parse(xclG10ReverseC1),
  "xcl-g10-reverse-engineering/D1": TeacherPackSchema.parse(xclG10ReverseD1),
};

export function getTaskRegistry(): TaskRegistry {
  return registry;
}

export function getTeacherPack(taskId: string, criterionId: string): TeacherPack | null {
  return packs[`${taskId}/${criterionId}`] ?? null;
}

/** Every loaded pack, keyed as above — for the content tests. */
export function listTeacherPacks(): Record<string, TeacherPack> {
  return packs;
}
