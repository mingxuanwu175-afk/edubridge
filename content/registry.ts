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
import criterionB1 from "./criteria/B1.json";
import questionsB1 from "./questions/B1.json";
import feedbackB1 from "./feedback/B1.json";
import criterionB2 from "./criteria/B2.json";
import questionsB2 from "./questions/B2.json";
import feedbackB2 from "./feedback/B2.json";
import criterionB3 from "./criteria/B3.json";
import questionsB3 from "./questions/B3.json";
import feedbackB3 from "./feedback/B3.json";
import criterionB4 from "./criteria/B4.json";
import questionsB4 from "./questions/B4.json";
import feedbackB4 from "./feedback/B4.json";
import criterionC1 from "./criteria/C1.json";
import questionsC1 from "./questions/C1.json";
import feedbackC1 from "./feedback/C1.json";
import criterionC4 from "./criteria/C4.json";
import questionsC4 from "./questions/C4.json";
import feedbackC4 from "./feedback/C4.json";
// F12: staged, never served (stagedRegistry below)
import criterionC2 from "./criteria/C2.json";
import questionsC2 from "./questions/C2.json";
import feedbackC2 from "./feedback/C2.json";
import criterionC3 from "./criteria/C3.json";
import questionsC3 from "./questions/C3.json";
import feedbackC3 from "./feedback/C3.json";
import criterionC5 from "./criteria/C5.json";
import questionsC5 from "./questions/C5.json";
import feedbackC5 from "./feedback/C5.json";
import criterionD1 from "./criteria/D1.json";
import questionsD1 from "./questions/D1.json";
import feedbackD1 from "./feedback/D1.json";
import criterionD2 from "./criteria/D2.json";
import questionsD2 from "./questions/D2.json";
import feedbackD2 from "./feedback/D2.json";
import criterionD3 from "./criteria/D3.json";
import questionsD3 from "./questions/D3.json";
import feedbackD3 from "./feedback/D3.json";
import criterionD4 from "./criteria/D4.json";
import questionsD4 from "./questions/D4.json";
import feedbackD4 from "./feedback/D4.json";
import portfolioJson from "./portfolio.json";
import uiCopyJson from "./ui.json";
import uiCopyZhJson from "./ui.zh.json";
import {
  CriterionSchema,
  QuestionBankSchema,
  FeedbackPackSchema,
  UiCopySchema,
  PortfolioFileSchema,
  type PortfolioStrand,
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
  B1: {
    criterion: CriterionSchema.parse(criterionB1),
    questions: QuestionBankSchema.parse(questionsB1),
    feedback: FeedbackPackSchema.parse(feedbackB1),
  },
  B2: {
    criterion: CriterionSchema.parse(criterionB2),
    questions: QuestionBankSchema.parse(questionsB2),
    feedback: FeedbackPackSchema.parse(feedbackB2),
  },
  B3: {
    criterion: CriterionSchema.parse(criterionB3),
    questions: QuestionBankSchema.parse(questionsB3),
    feedback: FeedbackPackSchema.parse(feedbackB3),
  },
  B4: {
    criterion: CriterionSchema.parse(criterionB4),
    questions: QuestionBankSchema.parse(questionsB4),
    feedback: FeedbackPackSchema.parse(feedbackB4),
  },
  C1: {
    criterion: CriterionSchema.parse(criterionC1),
    questions: QuestionBankSchema.parse(questionsC1),
    feedback: FeedbackPackSchema.parse(feedbackC1),
  },
  C4: {
    criterion: CriterionSchema.parse(criterionC4),
    questions: QuestionBankSchema.parse(questionsC4),
    feedback: FeedbackPackSchema.parse(feedbackC4),
  },
  D1: {
    criterion: CriterionSchema.parse(criterionD1),
    questions: QuestionBankSchema.parse(questionsD1),
    feedback: FeedbackPackSchema.parse(feedbackD1),
  },
  D2: {
    criterion: CriterionSchema.parse(criterionD2),
    questions: QuestionBankSchema.parse(questionsD2),
    feedback: FeedbackPackSchema.parse(feedbackD2),
  },
  D3: {
    criterion: CriterionSchema.parse(criterionD3),
    questions: QuestionBankSchema.parse(questionsD3),
    feedback: FeedbackPackSchema.parse(feedbackD3),
  },
  D4: {
    criterion: CriterionSchema.parse(criterionD4),
    questions: QuestionBankSchema.parse(questionsD4),
    feedback: FeedbackPackSchema.parse(feedbackD4),
  },
};

export function getContentPack(criterionId: string): ContentPack | null {
  return registry[criterionId] ?? null;
}

/**
 * F12 (C photo boards): packs that are written, zod-parsed and held to every content guard,
 * but NOT served. Nothing on the page, in a route or on the portfolio reads this table:
 * getContentPack and listCriterionIds never see a staged board, so it cannot reach a student
 * until it is moved into the registry above (the architect's release, after its battles).
 */
const stagedRegistry: Record<string, ContentPack> = {
  C2: {
    criterion: CriterionSchema.parse(criterionC2),
    questions: QuestionBankSchema.parse(questionsC2),
    feedback: FeedbackPackSchema.parse(feedbackC2),
  },
  C3: {
    criterion: CriterionSchema.parse(criterionC3),
    questions: QuestionBankSchema.parse(questionsC3),
    feedback: FeedbackPackSchema.parse(feedbackC3),
  },
  C5: {
    criterion: CriterionSchema.parse(criterionC5),
    questions: QuestionBankSchema.parse(questionsC5),
    feedback: FeedbackPackSchema.parse(feedbackC5),
  },
};

export function getStagedContentPack(criterionId: string): ContentPack | null {
  return stagedRegistry[criterionId] ?? null;
}

export function listStagedCriterionIds(): string[] {
  return Object.keys(stagedRegistry);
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

/**
 * The strands of the whole-portfolio page (content/portfolio.json), zod-parsed at module
 * load. A strand is "live" when a content pack is registered under its id; the page
 * sorts into every strand but only scans the live ones (lib/portfolio-chrome.ts).
 */
const portfolioStrands: PortfolioStrand[] = PortfolioFileSchema.parse(portfolioJson).strands;
export function getPortfolioStrands(): PortfolioStrand[] {
  return portfolioStrands;
}
