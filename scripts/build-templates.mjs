// Builds the downloadable one-slide structure templates (the explain-pages order, supplement 2):
// content/explain/templates.json → public/templates/<id>-<lang>.pptx, Chinese and English.
// Run by hand after the template content changes:  node scripts/build-templates.mjs
// pptxgenjs is a devDependency only: the site serves the built files and adds nothing at runtime.
// Headings and hints only, as the content gives them: no example content is ever added here.
import { readFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import PptxGenJS from "pptxgenjs";

const ROOT = join(import.meta.dirname, "..");
const { parts } = JSON.parse(readFileSync(join(ROOT, "content/explain/templates.json"), "utf8"));
const OUT = join(ROOT, "public/templates");
mkdirSync(OUT, { recursive: true });

const W = 13.333;
const MARGIN = 0.45;
const INNER = W - 2 * MARGIN;
const INK = "171717";
const MUTED = "737373";
const LINE = "A3A3A3";
const FONT = { en: "Arial", zh: "Microsoft YaHei" };

function build(part, lang) {
  const t = (k) => part[`${k}_${lang}`];
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE";
  pptx.author = "EduBridge";
  pptx.title = t("title");
  const slide = pptx.addSlide();
  const font = FONT[lang];
  let y = 0.3;

  slide.addText(t("title"), { x: MARGIN, y, w: INNER, h: 0.5, fontFace: font, fontSize: 22, bold: true, color: INK });
  y += 0.55;
  slide.addText(t("notice"), { x: MARGIN, y, w: INNER, h: 0.32, fontFace: font, fontSize: 12, color: INK, bold: true });
  y += 0.32;
  for (const note of part[`fixed_notes_${lang}`]) {
    slide.addText(note, { x: MARGIN, y, w: INNER, h: 0.26, fontFace: font, fontSize: 9, color: MUTED });
    y += 0.26;
  }
  y += 0.1;

  const boxes = part.sections.filter((s) => s.kind === "box");
  const tableHeight = (tb) => 0.75 + tb.rows * 0.42;
  const tablesHeight = part.tables.reduce((n, tb) => n + tableHeight(tb) + (tb[`heading_${lang}`] ? 0.3 : 0) + 0.15, 0);

  for (const tb of part.tables) {
    const cols = part.sections.filter((s) => s.kind === "column" && s.table === tb.id);
    if (tb[`heading_${lang}`]) {
      slide.addText(tb[`heading_${lang}`], { x: MARGIN, y, w: INNER, h: 0.3, fontFace: font, fontSize: 12, bold: true, color: INK });
      y += 0.3;
    }
    const head = [
      { text: "", options: { fill: { color: "F5F5F5" } } },
      ...cols.map((c) => ({
        text: [
          { text: c[`heading_${lang}`], options: { bold: true, fontSize: 11, color: INK, breakLine: true } },
          { text: c[`hint_${lang}`], options: { fontSize: 8, color: MUTED } },
        ],
        options: { fill: { color: "F5F5F5" }, valign: "top" },
      })),
    ];
    const rows = Array.from({ length: tb.rows }, (_, i) => [
      { text: tb[`row_label_${lang}`].replace("{n}", String(i + 1)), options: { fontSize: 10, color: MUTED } },
      ...cols.map(() => ({ text: "" })),
    ]);
    const labelW = 1.3;
    const colW = (INNER - labelW) / Math.max(cols.length, 1);
    slide.addTable([head, ...rows], {
      x: MARGIN,
      y,
      w: INNER,
      colW: [labelW, ...cols.map(() => colW)],
      rowH: [0.75, ...rows.map(() => 0.42)],
      fontFace: font,
      border: { type: "solid", pt: 0.75, color: LINE },
      valign: "top",
    });
    y += tableHeight(tb) + 0.15;
  }

  if (boxes.length) {
    const left = 7.5 - 0.3 - y;
    const perRow = boxes.length === 1 ? 1 : 2;
    const rowsNeeded = Math.ceil(boxes.length / perRow);
    const gap = 0.2;
    const bw = (INNER - gap * (perRow - 1)) / perRow;
    const bh = Math.max(0.9, (left - gap * (rowsNeeded - 1)) / rowsNeeded);
    boxes.forEach((b, i) => {
      const bx = MARGIN + (i % perRow) * (bw + gap);
      const by = y + Math.floor(i / perRow) * (bh + gap);
      const outside = b.outside_checkpoints === true;
      slide.addShape(pptx.ShapeType.rect, {
        x: bx,
        y: by,
        w: bw,
        h: bh,
        fill: { color: outside ? "FAFAFA" : "FFFFFF" },
        line: { color: LINE, width: 0.75, dashType: outside ? "dash" : "solid" },
      });
      slide.addText(
        [
          { text: b[`heading_${lang}`], options: { bold: true, fontSize: 12, color: INK, breakLine: true } },
          { text: b[`hint_${lang}`], options: { fontSize: 9, color: MUTED } },
        ],
        { x: bx + 0.1, y: by + 0.05, w: bw - 0.2, h: 0.7, fontFace: font, valign: "top" }
      );
    });
  }
  if (tablesHeight > 7) console.warn(`${part.id}: tables may overflow the slide`);
  return pptx.writeFile({ fileName: join(OUT, `${part.id}-${lang}.pptx`) });
}

for (const part of parts) for (const lang of ["zh", "en"]) await build(part, lang);
console.log(`wrote ${parts.length * 2} templates to public/templates`);
