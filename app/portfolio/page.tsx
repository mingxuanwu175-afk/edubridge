import { buildHomeChrome } from "@/lib/home-chrome";
import type { Metadata } from "next";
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
  return { title: getUiCopy(params.lang === "zh" ? "zh" : "en").portfolio.title };
}

export default async function PortfolioPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const lang: "en" | "zh" = params.lang === "zh" ? "zh" : "en";
  return <PortfolioScreen navigation={buildHomeChrome()} chrome={buildPortfolioChrome()} initialLang={lang} />;
}
