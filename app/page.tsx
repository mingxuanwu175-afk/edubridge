import { getContentPack } from "@/content/registry";
import { QuickCheckScreen } from "@/components/QuickCheckScreen";
import { buildChrome } from "@/lib/chrome";

/**
 * Server component: with lib/chrome.ts, the ONLY place criterion content (and
 * the teacher layer's display block) meets the page. The client receives
 * rendering-ready strings and stays criterion-blind (architecture invariant 1).
 * A1 is preselected for the demo.
 *
 * W1: chrome ships in BOTH languages. `?lang=zh` only picks which one renders
 * first — the in-page toggle then switches locally, so changing language can
 * never reach the judgment layer.
 */
export default async function Home({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const lang: "en" | "zh" = params.lang === "zh" ? "zh" : "en";

  const pack = getContentPack("A1");
  if (!pack) throw new Error("A1 content pack missing from registry");

  return (
    <QuickCheckScreen
      criterionId={pack.criterion.criterion_id}
      contentVersion={pack.criterion.content_version}
      lang={lang}
      chrome={{ en: buildChrome(pack, "en"), zh: buildChrome(pack, "zh") }}
    />
  );
}
