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
import { KIT_C2 } from "./kits/c2";

/** C2 boundary battle: see test/helpers/bcd-battle.ts. Staged board, text part only; runs only with its RUN flag. */
registerBoundaryBattle(KIT_C2);
