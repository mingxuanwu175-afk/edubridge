import { getUiCopy, type ContentPack } from "@/content/registry";

/**
 * A3, A4: the "still missing" frames, the board's own where it declares them.
 * The shared ones end on the research plan, which is false on another board.
 * A board that declares none (A1, A2) gets ui.revise unchanged.
 */
export function boardRevise(d: ContentPack["criterion"]["display"], lang: "en" | "zh") {
  const ui = getUiCopy(lang).revise;
  const own = (en?: string, zh?: string) => (lang === "zh" ? zh : en);
  const t = own(d.hint_template_en, d.hint_template_zh);
  const any = own(d.hint_template_any_en, d.hint_template_any_zh);
  const mixed = own(d.hint_template_mixed_en, d.hint_template_mixed_zh);
  return {
    ...ui,
    ...(t ? { hint_template: t } : {}),
    ...(any ? { hint_template_any: any } : {}),
    ...(mixed ? { hint_template_mixed: mixed } : {}),
  };
}
