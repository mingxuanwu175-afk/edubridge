import { vi } from "vitest";

/**
 * Staged board: the analyze route only knows live packs, and one boundary input goes through the
 * route (its 20,000-character cut). In this runner only, the registry also resolves the staged
 * pack, so the route's own code runs unchanged; nothing here is served.
 */
vi.mock("@/content/registry", async (orig) => {
  const m = await orig<typeof import("@/content/registry")>();
  return { ...m, getContentPack: (id: string) => m.getContentPack(id) ?? m.getStagedContentPack(id) };
});
import { registerBoundaryBattle } from "./helpers/bcd-battle";
import { KIT_C5 } from "./kits/c5";

/** C5 boundary battle (text part only; draft): see test/helpers/bcd-battle.ts. */
registerBoundaryBattle(KIT_C5);
