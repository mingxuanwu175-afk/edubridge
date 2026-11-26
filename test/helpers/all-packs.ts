import { getContentPack, getStagedContentPack, listCriterionIds, listStagedCriterionIds, type ContentPack } from "@/content/registry";

/**
 * F12: every pack a content guard must hold, registered or staged. A staged board is never
 * served (content/registry.ts), but its words and structure pass the same guards before it
 * is, so moving it into the registry cannot be the first time they are checked.
 */
export function guardedPackIds(): string[] {
  return [...listCriterionIds(), ...listStagedCriterionIds()];
}

export function guardedPack(id: string): ContentPack {
  const pack = getContentPack(id) ?? getStagedContentPack(id);
  if (!pack) throw new Error(`no pack ${id}`);
  return pack;
}
