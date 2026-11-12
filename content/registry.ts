/**
 * SERVER-ONLY content registry — the single extension surface.
 *
 * Adding a criterion = adding three JSON files + one entry here. Nothing else
 * changes: client components never import criterion JSON (architecture
 * invariant 1); the server assembles a rendering-ready view model.
 *
 * Content is zod-parsed at module load so a bad paste fails the build, not a
 * student's scan.
 */
import criterionA1 from "./criteria/A1.json";
import questionsA1 from "./questions/A1.json";
import feedbackA1 from "./feedback/A1.json";
import criterionA2 from "./criteria/A2.json";
import questionsA2 from "./questions/A2.json";
import feedbackA2 from "./feedback/A2.json";
import criterionA3 from "./criteria/A3.json";
import questionsA3 from "./questions/A3.json";
import feedbackA3 from "./feedback/A3.json";
import criterionA4 from "./criteria/A4.json";
import questionsA4 from "./questions/A4.json";
import feedbackA4 from "./feedback/A4.json";
import uiCopyJson from "./ui.json";
import uiCopyZhJson from "./ui.zh.json";
import {
  CriterionSchema,
  QuestionBankSchema,
  FeedbackPackSchema,
  UiCopySchema,
  type Criterion,
  type QuestionBank,
  type FeedbackPack,
  type UiCopy,
} from "@/lib/types";

export interface ContentPack {
  criterion: Criterion;
  questions: QuestionBank;
  feedback: FeedbackPack;
}

const registry: Record<string, ContentPack> = {
  A1: {
    criterion: CriterionSchema.parse(criterionA1),
    questions: QuestionBankSchema.parse(questionsA1),
    feedback: FeedbackPackSchema.parse(feedbackA1),
  },
  A2: {
    criterion: CriterionSchema.parse(criterionA2),
    questions: QuestionBankSchema.parse(questionsA2),
    feedback: FeedbackPackSchema.parse(feedbackA2),
  },
  A3: {
    criterion: CriterionSchema.parse(criterionA3),
    questions: QuestionBankSchema.parse(questionsA3),
    feedback: FeedbackPackSchema.parse(feedbackA3),
  },
  A4: {
    criterion: CriterionSchema.parse(criterionA4),
    questions: QuestionBankSchema.parse(questionsA4),
    feedback: FeedbackPackSchema.parse(feedbackA4),
  },
};

export function getContentPack(criterionId: string): ContentPack | null {
  return registry[criterionId] ?? null;
}

// P7: EN is the default; ZH is a complete parallel chrome file sharing the
// same schema, so a missing key fails the build in either language.
const uiByLang: Record<"en" | "zh", UiCopy> = {
  en: UiCopySchema.parse(uiCopyJson),
  zh: UiCopySchema.parse(uiCopyZhJson),
};

export function getUiCopy(lang: "en" | "zh" = "en"): UiCopy {
  return uiByLang[lang] ?? uiByLang.en;
}

export function listCriterionIds(): string[] {
  return Object.keys(registry);
}
