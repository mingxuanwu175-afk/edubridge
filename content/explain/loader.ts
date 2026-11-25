import { ExplainPageSchema, MisconceptionsSchema, ResourcesSchema, TemplatesSchema, type ExplainPage, type Misconception, type Resource, type TemplatePart } from "@/lib/types";
import A1 from "./A1.json";
import A2 from "./A2.json";
import A3 from "./A3.json";
import A4 from "./A4.json";
import B1 from "./B1.json";
import B2 from "./B2.json";
import B3 from "./B3.json";
import B4 from "./B4.json";
import C1 from "./C1.json";
import C2 from "./C2.json";
import C3 from "./C3.json";
import C4 from "./C4.json";
import C5 from "./C5.json";
import D1 from "./D1.json";
import D2 from "./D2.json";
import D3 from "./D3.json";
import D4 from "./D4.json";
import misconceptionsJson from "./misconceptions.json";
import resourcesJson from "./resources.json";
import templatesJson from "./templates.json";

/**
 * SERVER ONLY: the explain pages, the misconceptions, the resources and the template
 * structures, zod-parsed at module load, so a malformed file fails the build. None of
 * this is a judgment input: the scan and answer paths never import it.
 */
const pages: ExplainPage[] = [A1, A2, A3, A4, B1, B2, B3, B4, C1, C2, C3, C4, C5, D1, D2, D3, D4].map((p) => ExplainPageSchema.parse(p));
const misconceptions: Misconception[] = MisconceptionsSchema.parse(misconceptionsJson).items;
const resources = ResourcesSchema.parse(resourcesJson);
const templates: TemplatePart[] = TemplatesSchema.parse(templatesJson).parts;

export const listExplainPages = (): readonly ExplainPage[] => pages;
export const getExplainPage = (id: string): ExplainPage | null => pages.find((p) => p.id === id) ?? null;
export const listMisconceptions = (): readonly Misconception[] => misconceptions;
export const misconceptionsFor = (board: string): Misconception[] => misconceptions.filter((m) => m.boards.includes(board));
/** this letter's resources, in the order understand, method, tool */
export const resourcesFor = (board: string): Resource[] => {
  const l = resources.letters[board.charAt(0) as "A" | "B" | "C" | "D"];
  return l ? [...l.understand, ...l.method, ...l.tool] : [];
};
export const resourcesCheckedOn = (): string => resources.checked_on;
export const getTemplatePart = (id: string): TemplatePart | null => templates.find((t) => t.id === id) ?? null;
export const listTemplateParts = (): readonly TemplatePart[] => templates;
