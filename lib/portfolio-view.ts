import type { UiCopy } from "./types";
import type { StrandVocab } from "./portfolio-split";
import type { ImageCapabilityVM } from "./image-capability";
import type { RefreshCopy } from "./ui-refresh-copy";

/**
 * What the whole-portfolio page receives from the server (lib/portfolio-chrome.ts):
 * rendering-ready data only. The client never imports a content pack (architecture
 * invariant 1); a strand's name, its heading words, its cap and its content version all
 * arrive here as plain data.
 */
export interface PortfolioStrandVM extends StrandVocab {
  label: { en: string; zh: string };
  /** a content pack is registered under this id */
  live: boolean;
  /** live and not one of the strands this tool never checks */
  scanned: boolean;
  /** the board's own cap, or the site-wide one: what a scan of it reads up to */
  charLimit: number;
  /** the pack's content_version (part of the scan cache key); null for a strand with no pack */
  contentVersion: string | null;
  imageCapability?: { en: ImageCapabilityVM | null; zh: ImageCapabilityVM | null };
}

export interface PortfolioLangChrome {
  refresh: RefreshCopy;
  copy: UiCopy["portfolio"];
  pptx: UiCopy["input"]["pptx"];
  integrity: UiCopy["integrity"];
  progressTemplate: string;
  sessionNote: string;
  /** the link back to the home page (ui.home.back_link) */
  homeBackLink: string;
}

export interface PortfolioChrome {
  strands: PortfolioStrandVM[];
  en: PortfolioLangChrome;
  zh: PortfolioLangChrome;
}
