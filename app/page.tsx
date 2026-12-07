import type { Metadata } from "next";
import { pageMetadata, entryDescription } from "@/lib/page-metadata";
import { getContentPack, listCriterionIds } from "@/content/registry";
import { pickBoard } from "@/lib/boards";
import { QuickCheckScreen } from "@/components/QuickCheckScreen";
import { boardMetadata, buildChrome } from "@/lib/chrome";
import { HomeScreen } from "@/components/HomeScreen";
import { buildHomeChrome } from "@/lib/home-chrome";
import { peerFor } from "@/lib/peer-view";

/**
 * Server component: with lib/chrome.ts, the ONLY place criterion content (and
 * the teacher layer's display block) meets the page. The client receives
 * rendering-ready strings and stays criterion-blind (architecture invariant 1).
 * The board comes from `?board=` (A2 code order, item 3); none, or one the
 * registry does not know, opens the home page (every part on one page) — never
 * an error page. A1's own URL is `/?board=A1`.
 *
 * W1: chrome ships in BOTH languages. `?lang=zh` only picks which one renders
 * first — the in-page toggle then switches locally, so changing language can
 * never reach the judgment layer.
 */
/** A2 code order, item 5: the tab title and description follow the board (lib/chrome.ts boardMetadata). */
export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const params = await searchParams;
  const lang = params.lang === "zh" ? "zh" : "en";
  const board = pickBoard(params.board, listCriterionIds());
  const pack = board ? getContentPack(board) : null;
  if (pack) { const meta = boardMetadata(pack, lang); return pageMetadata(meta.title ?? `EduBridge — ${lang === "zh" ? pack.criterion.display.label_zh : pack.criterion.display.label_en}`, meta.description ?? entryDescription("home", lang), lang); }
  return pageMetadata("EduBridge", entryDescription("home", lang), lang);
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const lang: "en" | "zh" = params.lang === "zh" ? "zh" : "en";

  const board = pickBoard(params.board, listCriterionIds());
  if (!board) return <HomeScreen chrome={buildHomeChrome()} initialLang={lang} />;
  const pack = getContentPack(board);
  if (!pack) throw new Error(`content pack ${board} missing from registry`);

  return (
    <QuickCheckScreen
      criterionId={pack.criterion.criterion_id}
      contentVersion={pack.criterion.content_version}
      lang={lang}
      chrome={{ en: buildChrome(pack, "en"), zh: buildChrome(pack, "zh") }}
      charLimit={pack.criterion.input_char_limit}
      peer={peerFor(board)}
    />
  );
}
