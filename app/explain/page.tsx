import { UI16Shell } from "@/components/UI16Shell";
import { buildHomeChrome } from "@/lib/home-chrome";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ExplainScreen } from "@/components/ExplainScreen";
import { buildExplainView } from "@/lib/explain-view";
import { homeHref } from "@/lib/boards";

type Params = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const pick = async ({ searchParams }: Params) => {
  const p = await searchParams;
  const lang: "en" | "zh" = p.lang === "zh" ? "zh" : "en";
  const board = typeof p.board === "string" ? p.board : "";
  return { lang, view: buildExplainView(board, lang) };
};

/** The explain-pages order: the tab reads "EduBridge — <id>". */
export async function generateMetadata(params: Params): Promise<Metadata> {
  const { view } = await pick(params);
  return view ? { title: `EduBridge — ${view.id}` } : {};
}

/** One part's explain page; a board the parts list does not know goes to the home page. */
export default async function ExplainPage(params: Params) {
  const { lang, view } = await pick(params);
  if (!view) redirect(homeHref(lang));
  return <UI16Shell home={buildHomeChrome()} lang={lang} current={view.id}><ExplainScreen v={view} /></UI16Shell>;
}
