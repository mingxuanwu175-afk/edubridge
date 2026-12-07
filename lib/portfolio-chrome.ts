import { getContentPack, getPortfolioStrands, getUiCopy } from "@/content/registry";
import { inputCharLimit } from "./limits";
import { imageCapability } from "./image-capability";
import { refreshCopy } from "./ui-refresh-copy";
import type { PortfolioChrome, PortfolioLangChrome, PortfolioStrandVM } from "./portfolio-view";

/**
 * SERVER ONLY, imported by app/portfolio/page.tsx: the one place the strand list and the
 * registered packs meet the portfolio page. The client receives plain data.
 *
 * A strand's heading words are the union of its registered board's own section_gate names
 * (so a change to a board's gate list changes the sort too, with no second list to keep)
 * and the extra names in content/portfolio.json (A1, strands not yet registered, and the
 * strands this tool never checks). A name shared by two strands is refused at test time
 * (test/portfolio-split.test.ts): the sort never guesses between strands.
 *
 * The four strands the packs name in their own labels keep their own wording; a strand
 * with no pack shows the label from portfolio.json.
 */
export function buildPortfolioStrands(): PortfolioStrandVM[] {
  return getPortfolioStrands().map((s) => {
    const pack = getContentPack(s.id);
    const own = pack?.criterion.judgment_rules.section_gate?.own_names ?? [];
    const names = [...new Set([...s.names, ...own].map((n) => n.toLowerCase()))];
    const live = pack !== null;
    return {
      id: s.id,
      names,
      label: pack
        ? { en: pack.criterion.display.label_en, zh: pack.criterion.display.label_zh }
        : { en: s.label_en, zh: s.label_zh },
      live,
      scanned: live && s.checked,
      charLimit: pack ? inputCharLimit(pack.criterion) : inputCharLimit({}),
      contentVersion: pack ? pack.criterion.content_version : null,
      imageCapability: { en: pack ? imageCapability(pack, "en") : null, zh: pack ? imageCapability(pack, "zh") : null },
    };
  });
}

function langChrome(lang: "en" | "zh"): PortfolioLangChrome {
  const ui = getUiCopy(lang);
  return {
    refresh: refreshCopy(lang),
    copy: ui.portfolio,
    pptx: ui.input.pptx,
    integrity: ui.integrity,
    progressTemplate: ui.checklist.progress_template,
    sessionNote: ui.footer.session_note,
    homeBackLink: ui.home.back_link,
  };
}

export function buildPortfolioChrome(): PortfolioChrome {
  return { strands: buildPortfolioStrands(), en: langChrome("en"), zh: langChrome("zh") };
}
