import type { Metadata } from "next";
import { pageMetadata, entryDescription } from "@/lib/page-metadata";
import { PortfolioScreen } from "@/components/PortfolioScreen";
import { getUiCopy } from "@/content/registry";
import { buildPortfolioChrome } from "@/lib/portfolio-chrome";

/**
 * Server component, the whole-portfolio page's only meeting point with content: the strand
 * list, each registered board's name, heading words, cap and content version, and the
 * copy in both languages are assembled here and handed down as plain data (architecture
 * invariant 1). `?lang=zh` only picks which language shows first; the in-page toggle then
 * switches locally and cannot reach any request.
 */
export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const params = await searchParams;
  const lang = params.lang === "zh" ? "zh" : "en";
  return pageMetadata(`EduBridge — ${getUiCopy(lang).portfolio.title}`, entryDescription("portfolio", lang), lang);
}

export default async function PortfolioPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const lang: "en" | "zh" = params.lang === "zh" ? "zh" : "en";
  return <PortfolioScreen chrome={buildPortfolioChrome()} initialLang={lang} />;
}
