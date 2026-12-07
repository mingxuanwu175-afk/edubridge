import type { Metadata } from "next";
import { pageMetadata, entryDescription } from "@/lib/page-metadata";
import { getUiCopy } from "@/content/registry";
import { PeerScreen } from "@/components/PeerScreen";
import { buildPeerChrome } from "@/lib/peer-view";

/**
 * F18 /peer (design §4.3): a server component that hands the client plain data only (the
 * checked boards' names, checkpoint names and explain lines, and the copy); the link itself
 * is read in the browser from the `#` part, which never reaches this server. Not indexed.
 */
export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const p = await searchParams; const lang = p.lang === "zh" ? "zh" : "en";
  return pageMetadata(`EduBridge — ${getUiCopy(lang).peer.share_heading}`, entryDescription("peer", lang), lang, true);
}

export default async function PeerPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const lang: "en" | "zh" = params.lang === "zh" ? "zh" : "en";
  return <PeerScreen chrome={buildPeerChrome(lang)} />;
}
