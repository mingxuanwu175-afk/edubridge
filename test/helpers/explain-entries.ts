import { listExplainPages, listMisconceptions, listTemplateParts } from "@/content/explain/loader";
import resourcesJson from "@/content/explain/resources.json";
import { collect, type Entry } from "./pack-guards";

/**
 * Every student-visible string the explain-pages order lands, with a path that says which
 * part (or letter) it belongs to, for the red-line scan and the per-board blocklists.
 * Template `maps_to` is builder metadata and resource titles are other publishers' own
 * titles: neither is scanned. Resource lines are ours and are.
 */
export function explainEntries(): Entry[] {
  const out: Entry[] = [];
  for (const p of listExplainPages()) {
    collect({ top_en: p.top_en, zh: p.zh, en: p.en }, `explain.${p.id}`, out);
  }
  for (const m of listMisconceptions()) {
    collect({ title: m.title, why_wrong: m.why_wrong, how_it_works: m.how_it_works, counts: m.contrast.counts, does_not_count: m.contrast.does_not_count }, `misconceptions.${m.id}`, out);
  }
  for (const t of listTemplateParts()) {
    const { id, maps_to_ignored, ...rest } = { ...t, maps_to_ignored: null };
    void maps_to_ignored;
    collect(
      {
        title_zh: rest.title_zh,
        title_en: rest.title_en,
        notice_zh: rest.notice_zh,
        notice_en: rest.notice_en,
        fixed_notes_zh: rest.fixed_notes_zh,
        fixed_notes_en: rest.fixed_notes_en,
        tables: rest.tables.map((x) => ({ row_label_zh: x.row_label_zh, row_label_en: x.row_label_en, heading_zh: x.heading_zh ?? "", heading_en: x.heading_en ?? "" })),
        sections: rest.sections.map((x) => ({ heading_zh: x.heading_zh, heading_en: x.heading_en, hint_zh: x.hint_zh, hint_en: x.hint_en })),
      },
      `templates.${id}`,
      out
    );
  }
  for (const [letter, types] of Object.entries(resourcesJson.letters)) {
    for (const [type, items] of Object.entries(types)) {
      items.forEach((r, i) => collect({ line_zh: r.line_zh, line_en: r.line_en }, `resources.${letter}.${type}[${i}]`, out));
    }
  }
  return out.filter((e) => e.value.trim().length > 0);
}
