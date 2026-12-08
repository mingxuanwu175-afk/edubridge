import { getContentPack, getUiCopy, listCriterionIds, type ContentPack } from "@/content/registry";
import { getTaskRegistry, getTeacherPack } from "@/content/tasks/loader";
import type { ChromeCopy } from "@/components/QuickCheckScreen";
import { fillTemplate } from "./viewmodel";
import type { TeacherCatalogVM } from "./teacher-view";
import { refreshCopy } from "./ui-refresh-copy";
import { imageCapability } from "./image-capability";

/**
 * SERVER ONLY — imported by app/page.tsx. The one place a board's content and
 * the teacher layer meet the page: the client receives rendering-ready strings
 * and stays criterion-blind (architecture invariant 1).
 *
 * From a teacher pack only the `display` block crosses: ids, labels, the row an
 * item hangs on, whether the machine can see it, and its question. The `judge`
 * block (brief, criteria, survey, written responses) and `notes` never do.
 */
export function buildTeacherCatalog(criterionId: string, lang: "en" | "zh"): TeacherCatalogVM {
  const items: TeacherCatalogVM["items"] = {};
  const answersOnly: string[] = [];
  const schools = getTaskRegistry().schools.map((school) => ({
    id: school.id,
    name: lang === "zh" ? school.name_zh : school.name_en,
    tasks: school.tasks.map((task) => {
      const pack = task.packs.includes(criterionId) ? getTeacherPack(task.id, criterionId) : null;
      if (pack) {
        if (pack.judge.draft_call === "off") answersOnly.push(task.id);
        items[task.id] = pack.display.items.map((it) => ({
          id: it.id,
          checkpoint: it.checkpoint,
          machine: it.machine,
          label: lang === "zh" ? it.label_zh : it.label_en,
          question: it.question
            ? {
                text: lang === "zh" ? it.question.zh : it.question.en,
                inAnswer: lang === "zh" ? it.question.in_answer_zh : it.question.in_answer_en,
              }
            : null,
        }));
      }
      return { id: task.id, name: lang === "zh" ? task.name_zh : task.name_en };
    }),
  }));
  return { schools, items, answersOnly };
}

/**
 * A2 fix round 1, U13: Criterion A has four parts. While fewer are registered,
 * a board that declares the note names the parts this tool checks, from the
 * registry, so a student does not wonder whether the others are checked
 * somewhere else. A count, never a board id (test/boards.test.ts).
 *
 * B/C/D build (the architect's order, the product owner's consent 2026-11-21):
 * each criterion is counted on its own. The parts a board's note names, and the
 * number it is held against, are those of its own criterion (the ids sharing its
 * first letter), so a batch of B boards going live does not put A1-A4 in a
 * sentence about Criterion B. Criterion C has five parts and A, B, D four.
 */
const CRITERION_PARTS: Record<string, number> = { A: 4, B: 4, C: 5, D: 4 };
export function partsNote(template: string | undefined, ids: readonly string[], join: string, boardId?: string): string | null {
  if (!template) return null;
  const letter = (boardId ?? ids[0] ?? "")[0];
  const own = ids.filter((id) => id[0] === letter);
  if (own.length >= (CRITERION_PARTS[letter] ?? 4)) return null;
  return fillTemplate(template, { parts: own.join(join) });
}

/**
 * The page's metadata for this board (A2 code order, item 5): its tab title and
 * description in the URL's language, when the board declares them. A board
 * that does not (A1) gets nothing, so app/layout.tsx's title and description
 * stay in force for it in both languages.
 */
export function boardMetadata(pack: ContentPack, lang: "en" | "zh"): { title?: string; description?: string } {
  const d = pack.criterion.display;
  const title = lang === "zh" ? d.tab_title_zh : d.tab_title_en;
  const description = lang === "zh" ? d.page_description_zh : d.page_description_en;
  return { ...(title ? { title } : {}), ...(description ? { description } : {}) };
}

export function buildChrome(pack: ContentPack, lang: "en" | "zh"): ChromeCopy {
  const ui = getUiCopy(lang);
  const d = pack.criterion.display;
  const taskLayer = pack.criterion.task_layer;
  const zh = lang === "zh";
  // A2 fix round 1, U7: the title the tab takes on an in-page language switch
  const tabTitle = zh ? d.tab_title_zh : d.tab_title_en;
  // A2 fix round 1, U13: absent where the board declares none (A1)
  const parts = partsNote(zh ? d.parts_note_zh : d.parts_note_en, listCriterionIds(), ui.submit.names_join, pack.criterion.criterion_id);
  // A2 fix round 1, U14: the paste screen's line over the limit, absent on A1
  const truncationTemplate = zh ? d.truncation_notice_zh : d.truncation_notice_en;
  // A2 fix round 1, U15: absent on A1
  const zhInDraft = zh ? d.zh_in_draft_zh : d.zh_in_draft_en;
  // A2 fix round 2, V2: absent on A1
  const pointerTemplate = zh ? d.pointer_notice_zh : d.pointer_notice_en;
  // A3: the picker's words travel once, as chrome.pptx, and only to a board that accepts a .pptx
  // F11: the picture tray's words likewise, as chrome.images, only to a board that takes pictures
  const { pptx: _pptx, images: _images, ...inputWithoutPptx } = ui.input;
  void _pptx;
  void _images;
  return {
    previewCheckpoints: pack.criterion.checkpoints.map(point => ({ id: point.id, name: lang === "zh" ? point.name_zh : point.name_en })),
    refresh: refreshCopy(lang),
    metadata: { title: boardMetadata(pack, lang).title ?? `EduBridge — ${zh ? d.label_zh : d.label_en}`, description: boardMetadata(pack, lang).description ?? refreshCopy(lang)["meta.home"] },
    imageCapability: imageCapability(pack, lang),
    ...(tabTitle ? { tabTitle } : {}),
    // A2 fix round 1, U16: the board's switch, absent where it is not set (A1)
    ...(d.dot_names_inline ? { dotNames: true as const } : {}),
    ...(parts ? { partsNote: parts } : {}),
    ...(truncationTemplate ? { truncationTemplate } : {}),
    ...(zhInDraft ? { zhInDraft } : {}),
    // A2 fix round 2, L1: the board's own cap, absent where it declares none (A1)
    ...(pack.criterion.input_char_limit ? { charLimit: pack.criterion.input_char_limit } : {}),
    ...(pointerTemplate ? { pointerTemplate } : {}),
    // A3: the .pptx picker, only where the board accepts one (A1, A2 get nothing more)
    ...(pack.criterion.input_pptx ? { pptx: ui.input.pptx } : {}),
    // F11: only where the board takes pictures (none does before B2 is switched on)
    ...(pack.criterion.input_images?.enabled ? {
          images: {
            copy: ui.input.images,
            max: pack.criterion.input_images.max_images,
            // C photo addendum 1: the "attach a picture" entry, only where the board allows it
            ...(pack.criterion.input_images.answer_images === true && pack.criterion.input_images.image_evidence === "multi" ? { answer: true as const } : {}),
          },
        } : {}),
    oneProductNote: (zh ? d.one_product_note_zh : d.one_product_note_en) ?? null,
    title: zh ? d.label_zh : d.label_en,
    subtitle: zh ? d.subtitle_zh : d.subtitle_en,
    provenance: zh ? d.provenance_zh : d.provenance_en,
    // Round 4 (C21, C22, C23). The teacher-mode lines are used only while a
    // teacher pack covers this board; the evidence note shows in both modes.
    provenanceTeacher: (zh ? d.provenance_teacher_zh : d.provenance_teacher_en) ?? null,
    // Round 4: board copy that used to live in ui.json (it names or counts
    // the board), assembled here — the client stays criterion-blind.
    basedOn: zh ? d.based_on_zh : d.based_on_en,
    basedOnTeacher: (zh ? d.based_on_teacher_zh : d.based_on_teacher_en) ?? null,
    evidenceNote: (zh ? d.evidence_note_zh : d.evidence_note_en) ?? null,
    // A2 code order, item 7
    coverageNote: (zh ? d.coverage_note_zh : d.coverage_note_en) ?? null,
    limitsNote: (zh ? d.limits_note_zh : d.limits_note_en) ?? null,
    allClear: pack.feedback.all_clear?.[lang] ?? null,
    inputPlaceholder: (zh ? taskLayer?.input_guidance_zh : taskLayer?.input_guidance_en) ?? ui.input.fallback_placeholder,
    teacherCatalog: buildTeacherCatalog(pack.criterion.criterion_id, lang),
    // A2 code order, item 3: the picker's list comes from the registry, assembled
    // here so the client never reads another board's pack
    board: pack.criterion.criterion_id,
    boards: listCriterionIds().map((id) => {
      const other = getContentPack(id)!.criterion.display;
      return { id, label: zh ? other.label_zh : other.label_en };
    }),
    ui: {
      ...ui,
      // A2 code order, item 6: the board's own line, where it has one, in place
      // of the site-wide one (A1 declares none, so its page is unchanged)
      input: {
        ...inputWithoutPptx,
        genre_note: (zh ? d.genre_note_zh : d.genre_note_en) ?? ui.input.genre_note,
        // A2 fix round 2, L1: the board's own cap line (A1 keeps the shared one)
        char_limit_note: (zh ? d.char_limit_note_zh : d.char_limit_note_en) ?? ui.input.char_limit_note,
      },
      // Persona fix round 2026-12-04b, item 2: on a board that takes pictures a mark can stand
      // on a ticked picture, so "confirmed from what you have written" alone would be false there
      checklist: {
        ...ui.checklist,
        sub_element_legend: pack.criterion.input_images?.enabled ? ui.checklist.sub_element_legend_images : ui.checklist.sub_element_legend,
      },
      submit: { ...ui.submit, draft_too_long: (zh ? d.draft_too_long_zh : d.draft_too_long_en) ?? ui.submit.draft_too_long },
      selector: { ...ui.selector, no_pack: (zh ? d.no_pack_zh : d.no_pack_en) ?? ui.selector.no_pack },
      degraded: { ...ui.degraded, banner_body: (zh ? d.degraded_note_zh : d.degraded_note_en) ?? ui.degraded.banner_body },
      scanning: {
        ...ui.scanning,
        stage_checking: fillTemplate(ui.scanning.stage_checking, {
          total: String(pack.criterion.checkpoints.length),
        }),
      },
    },
  };
}
