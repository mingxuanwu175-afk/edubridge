import { getContentPack, getPortfolioStrands, getUiCopy } from "@/content/registry";
import { getExplainPage } from "@/content/explain/loader";
import { inputCharLimit } from "./limits";
import type { PeerBoards } from "./peer-link";
import type { UiCopy } from "./types";

/**
 * SERVER ONLY (design §4.3): what the peer page and the board page's reply panel need, as
 * plain data, so a client component never imports a content pack (architecture invariant 1).
 * Each checkpoint carries its name and the explain page's line for it: the explain items are
 * in checkpoint order and their titles are the checkpoint names (pinned by
 * test/peer-view.test.ts). The three parts the tool does not check are not in it.
 */

export interface PeerCheckpoint {
  id: string;
  name: string;
  /** the explain page's line for this checkpoint, in the student's words */
  explain: string;
}
export interface PeerBoardVM {
  id: string;
  name: string;
  checkpoints: PeerCheckpoint[];
}
export interface PeerCatalog {
  boards: PeerBoardVM[];
  links: PeerBoards;
}

export function buildPeerCatalog(lang: "en" | "zh"): PeerCatalog {
  const boards: PeerBoardVM[] = [];
  const checkpoints: Record<string, string[]> = {};
  const limits: Record<string, number> = {};
  for (const s of getPortfolioStrands()) {
    const pack = getContentPack(s.id);
    if (!s.checked || !pack) continue;
    const cps = [...pack.criterion.checkpoints].sort((a, b) => a.order - b.order);
    const items = getExplainPage(s.id)?.[lang].items ?? [];
    boards.push({
      id: s.id,
      name: lang === "zh" ? pack.criterion.display.label_zh : pack.criterion.display.label_en,
      checkpoints: cps.map((c, i) => ({ id: c.id, name: lang === "zh" ? c.name_zh : c.name_en, explain: items[i]?.body ?? "" })),
    });
    checkpoints[s.id] = cps.map((c) => c.id);
    limits[s.id] = inputCharLimit(pack.criterion);
  }
  return { boards, links: { checkpoints, limits } };
}

export interface PeerChrome {
  lang: "en" | "zh";
  catalog: PeerCatalog;
  peer: UiCopy["peer"];
  integrity: UiCopy["integrity"];
}

export function buildPeerChrome(lang: "en" | "zh"): PeerChrome {
  const ui = getUiCopy(lang);
  return { lang, catalog: buildPeerCatalog(lang), peer: ui.peer, integrity: ui.integrity };
}

/** The board page's share: every board's ids (to read a reply) and this board's checkpoint names in both languages. */
export function peerFor(boardId: string): { links: PeerBoards; checkpoints: Record<"en" | "zh", Array<{ id: string; name: string }>> } | undefined {
  const en = buildPeerCatalog("en");
  const zh = buildPeerCatalog("zh");
  const be = en.boards.find((b) => b.id === boardId);
  const bz = zh.boards.find((b) => b.id === boardId);
  if (!be || !bz) return undefined;
  return { links: en.links, checkpoints: { en: be.checkpoints.map(({ id, name }) => ({ id, name })), zh: bz.checkpoints.map(({ id, name }) => ({ id, name })) } };
}
