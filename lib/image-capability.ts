import type { ContentPack } from "@/content/registry";
import { refreshCopy } from "./ui-refresh-copy";
import { fillTemplate } from "./viewmodel";
import mapping from "@/content/ui-refresh-map.json";
import type { RefreshCopy } from "./ui-refresh-copy";

export interface ImageCapabilityVM {
  board: string;
  imagePoints: string[];
  textPoints: string[];
  lines: string[];
}

/** Server only: the same whitelist that the scan uses, rendered as display names. */
export function imageCapability(pack: ContentPack, lang: "en" | "zh"): ImageCapabilityVM | null {
  const settings = pack.criterion.input_images;
  if (!settings?.enabled) return null;
  const allowed = new Set(settings.image_evidence_checkpoints ?? []);
  const name = (point: ContentPack["criterion"]["checkpoints"][number]) => lang === "zh" ? point.name_zh : point.name_en;
  const imagePoints = pack.criterion.checkpoints.filter(point => allowed.has(point.id)).map(name);
  const textPoints = pack.criterion.checkpoints.filter(point => !allowed.has(point.id)).map(name);
  const copy = refreshCopy(lang);
  const join = lang === "zh" ? "、" : ", ";
  const limitKey = (mapping.imageLimits as Record<string, keyof RefreshCopy>)[pack.criterion.criterion_id];
  return {
    board: pack.criterion.criterion_id, imagePoints, textPoints,
    lines: [
      fillTemplate(copy["images.confirmable"], { imagePoints: imagePoints.join(join) }),
      ...(textPoints.length ? [fillTemplate(copy["images.textOnly"], { textPoints: textPoints.join(join) })] : []),
      copy["images.selectedOnly"],
      ...(limitKey ? [copy[limitKey]] : []),
    ],
  };
}
