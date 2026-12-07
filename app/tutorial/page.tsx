import type { Metadata } from "next";
import { pageMetadata, entryDescription } from "@/lib/page-metadata";
import { refreshCopy } from "@/lib/ui-refresh-copy";
import { getContentPack } from "@/content/registry";
import { DEFAULT_BOARD } from "@/lib/boards";
import { buildChrome } from "@/lib/chrome";
import { QuickCheckScreen } from "@/components/QuickCheckScreen";
import mapping from "@/content/ui-refresh-map.json";

export default async function TutorialPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const lang = params.lang === "zh" ? "zh" : "en";
  const pack = getContentPack(DEFAULT_BOARD)!;
  return <QuickCheckScreen criterionId={DEFAULT_BOARD} contentVersion={pack.criterion.content_version} lang={lang}
    chrome={{ en: buildChrome(pack, "en"), zh: buildChrome(pack, "zh") }} charLimit={pack.criterion.input_char_limit} tutorial={{ evidencePoint: mapping.tutorial.evidencePoint, draft: refreshCopy(lang)["tutorial.draft"] }} />;
}

export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const p = await searchParams; const lang = p.lang === "zh" ? "zh" : "en";
  return pageMetadata(`EduBridge — ${refreshCopy(lang)["tutorial.entry"]}`, entryDescription("tutorial", lang), lang);
}
