import { getContentPack, getUiCopy } from "@/content/registry";
import { QuickCheckScreen } from "@/components/QuickCheckScreen";

/**
 * Server component: the ONLY place criterion content meets the page. The
 * client receives rendering-ready strings and stays criterion-blind
 * (architecture invariant 1). A1 is preselected for the demo.
 *
 * P7: language rides the URL (?lang=zh); EN is the default. A full reload on
 * switch is deliberate — sessionStorage keeps the session, and the next scan
 * re-renders the view model in the new language (the J3① verdict cache makes
 * that re-render judgment-identical and cheap).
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
  const ui = getUiCopy(lang);

  const taskLayer = pack.criterion.task_layer as
    | { input_guidance_en?: string; input_guidance_zh?: string }
    | undefined;
  const placeholder =
    (lang === "zh" ? taskLayer?.input_guidance_zh : taskLayer?.input_guidance_en) ??
    ui.input.fallback_placeholder;

  return (
    <QuickCheckScreen
      criterionId={pack.criterion.criterion_id}
      lang={lang}
      title={
        lang === "zh" ? pack.criterion.display.label_zh : pack.criterion.display.label_en
      }
      subtitle={
        lang === "zh"
          ? pack.criterion.display.subtitle_zh
          : pack.criterion.display.subtitle_en
      }
      provenance={
        lang === "zh"
          ? pack.criterion.display.provenance_zh
          : pack.criterion.display.provenance_en
      }
      inputPlaceholder={placeholder}
      ui={ui}
    />
  );
}
