import { getContentPack, getUiCopy } from "@/content/registry";
import { QuickCheckScreen } from "@/components/QuickCheckScreen";

/**
 * Server component: the ONLY place criterion content meets the page. The
 * client receives rendering-ready strings and stays criterion-blind
 * (architecture invariant 1). A1 is preselected for the demo.
 */
export default function Home() {
  const pack = getContentPack("A1");
  if (!pack) throw new Error("A1 content pack missing from registry");
  const ui = getUiCopy();

  const taskLayer = pack.criterion.task_layer as
    | { input_guidance_en?: string }
    | undefined;

  return (
    <QuickCheckScreen
      criterionId={pack.criterion.criterion_id}
      title={pack.criterion.display.label_en}
      subtitle={pack.criterion.display.subtitle_en}
      provenance={pack.criterion.display.provenance_en}
      inputPlaceholder={taskLayer?.input_guidance_en ?? ui.input.fallback_placeholder}
      ui={ui}
    />
  );
}
