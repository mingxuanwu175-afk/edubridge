import type { Metadata } from "next";
import { pageMetadata, entryDescription } from "@/lib/page-metadata";
import { getUiCopy } from "@/content/registry";
import { PeerScreen } from "@/components/PeerScreen";
import { buildPeerChrome } from "@/lib/peer-view";

/**
 * Both display languages are assembled on the server. The private fragment is read only
 * by PeerScreen in the browser and is never part of this server's props or metadata.
 */
export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const p = await searchParams; const lang = p.lang === "zh" ? "zh" : "en";
  return pageMetadata(`EduBridge — ${getUiCopy(lang).peer.share_heading}`, entryDescription("peer", lang), lang, true);
}

export default async function PeerPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const lang: "en" | "zh" = params.lang === "zh" ? "zh" : "en";
  return <PeerScreen
    chrome={{ en: buildPeerChrome("en"), zh: buildPeerChrome("zh") }}
    initialLang={lang}
    homeLabel={{ en: getUiCopy("en").explain.home_link, zh: getUiCopy("zh").explain.home_link }}
    descriptions={{ en: entryDescription("peer", "en"), zh: entryDescription("peer", "zh") }}
  />;
}
