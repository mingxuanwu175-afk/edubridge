import { UI16Shell } from "@/components/UI16Shell";
import { buildHomeChrome } from "@/lib/home-chrome";
import type { Metadata } from "next";
import { PeerScreen } from "@/components/PeerScreen";
import { buildPeerChrome } from "@/lib/peer-view";

/**
 * F18 /peer (design §4.3): a server component that hands the client plain data only (the
 * checked boards' names, checkpoint names and explain lines, and the copy); the link itself
 * is read in the browser from the `#` part, which never reaches this server. Not indexed.
 */
export const metadata: Metadata = { title: "EduBridge", robots: { index: false, follow: false } };

export default async function PeerPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const lang: "en" | "zh" = params.lang === "zh" ? "zh" : "en";
  return <UI16Shell home={buildHomeChrome()} lang={lang}><PeerScreen chrome={buildPeerChrome(lang)} /></UI16Shell>;
}
