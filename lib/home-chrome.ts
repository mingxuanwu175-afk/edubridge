import { refreshCopy } from "./ui-refresh-copy";
import { getContentPack, getPortfolioStrands, getUiCopy } from "@/content/registry";
import { stripBoardPrefix, type HomeBoardVM, type HomeChrome, type HomeLangChrome } from "./home";

/**
 * SERVER ONLY, imported by app/page.tsx: the one place the home page meets the
 * registered packs. A row for every strand of the four criteria in order (the
 * parts list of content/portfolio.json), each registered board's own name (the one
 * the board picker shows), its checkpoint ids and names in order; a strand the tool
 * never checks (C ii, C iii, C v) is a row with no checkpoints. The client receives
 * plain data and never imports a pack (architecture invariant 1).
 */
export function buildHomeBoards(): HomeBoardVM[] {
  return getPortfolioStrands().map((s) => {
    const pack = getContentPack(s.id);
    if (!pack || !s.checked) {
      return {
        id: s.id,
        letter: s.id.charAt(0),
        name: { en: stripBoardPrefix(s.label_en), zh: stripBoardPrefix(s.label_zh) },
        checkpoints: [],
        checkpointNames: [],
        checked: false,
      };
    }
    const cps = [...pack.criterion.checkpoints].sort((a, b) => a.order - b.order);
    return {
      id: s.id,
      letter: s.id.charAt(0),
      name: { en: stripBoardPrefix(pack.criterion.display.label_en), zh: stripBoardPrefix(pack.criterion.display.label_zh) },
      checkpoints: cps.map((c) => c.id),
      checkpointNames: cps.map((c) => ({ en: c.name_en, zh: c.name_zh })),
      checked: true,
    };
  });
}

function langChrome(lang: "en" | "zh"): HomeLangChrome {
  const ui = getUiCopy(lang);
  return { refresh: refreshCopy(lang), copy: ui.home, progressTemplate: ui.checklist.progress_template, explain: { row_link: ui.explain.row_link, misconceptions_link: ui.explain.misconceptions_link }, progressImage: { home_button: ui.progress_image.home_button, note: ui.progress_image.note, footer: ui.progress_image.footer, failed: ui.progress_image.failed }, portfolio: { title: ui.portfolio.title, subtitle: ui.portfolio.subtitle, fileNote: ui.portfolio.file_note } };
}

export function buildHomeChrome(): HomeChrome {
  return { boards: buildHomeBoards(), en: langChrome("en"), zh: langChrome("zh") };
}
