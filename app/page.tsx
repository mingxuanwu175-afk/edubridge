import { getContentPack, getUiCopy } from "@/content/registry";
import { QuickCheckScreen, type ChromeCopy } from "@/components/QuickCheckScreen";
import { fillTemplate } from "@/lib/viewmodel";

/**
 * Server component: the ONLY place criterion content meets the page. The
 * client receives rendering-ready strings and stays criterion-blind
 * (architecture invariant 1). A1 is preselected for the demo.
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

  const taskLayer = pack.criterion.task_layer as
    | { input_guidance_en?: string; input_guidance_zh?: string }
    | undefined;

  const chromeFor = (l: "en" | "zh"): ChromeCopy => {
    const ui = getUiCopy(l);
    const d = pack.criterion.display;
    return {
      title: l === "zh" ? d.label_zh : d.label_en,
      subtitle: l === "zh" ? d.subtitle_zh : d.subtitle_en,
      provenance: l === "zh" ? d.provenance_zh : d.provenance_en,
      // Round 4: board copy that used to live in ui.json (it names or counts
      // the board), assembled here — the client stays criterion-blind.
      basedOn: l === "zh" ? d.based_on_zh : d.based_on_en,
      allClear: pack.feedback.all_clear?.[l] ?? null,
      inputPlaceholder:
        (l === "zh" ? taskLayer?.input_guidance_zh : taskLayer?.input_guidance_en) ??
        ui.input.fallback_placeholder,
      ui: {
        ...ui,
        scanning: {
          ...ui.scanning,
          stage_checking: fillTemplate(ui.scanning.stage_checking, {
            total: String(pack.criterion.checkpoints.length),
          }),
        },
      },
    };
  };

  return (
    <QuickCheckScreen
      criterionId={pack.criterion.criterion_id}
      lang={lang}
      chrome={{ en: chromeFor("en"), zh: chromeFor("zh") }}
    />
  );
}
