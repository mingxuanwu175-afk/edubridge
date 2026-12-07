import type { Metadata } from "next";
import { pageMetadata, entryDescription } from "@/lib/page-metadata";
import { LanguageLink } from "@/components/LanguageLink";
import styles from "@/components/Workspace.module.css";
import { buildMisconceptionsView } from "@/lib/explain-view";
import { explainHref, homeHref, misconceptionsHref } from "@/lib/boards";

type Params = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Params): Promise<Metadata> {
  const p = await searchParams;
  const lang = p.lang === "zh" ? "zh" : "en";
  return pageMetadata(`EduBridge — ${buildMisconceptionsView(lang).copy.misconceptions_link}`, entryDescription("misconceptions", lang), lang);
}

const link = "text-blue-700 underline-offset-2 hover:underline dark:text-blue-400";

/** The misconceptions page (explain-pages order, supplement 1): one card per belief, each with an anchor. */
export default async function MisconceptionsPage({ searchParams }: Params) {
  const p = await searchParams;
  const lang: "en" | "zh" = p.lang === "zh" ? "zh" : "en";
  const v = buildMisconceptionsView(lang);
  const c = v.copy;
  return (
    <div lang={lang} className={styles.workspace}>
      <div className="flex items-center justify-between gap-4 text-sm">
        <a href={homeHref(lang)} className={link}>
          {c.home_link}
        </a>
        <LanguageLink href={misconceptionsHref(lang === "zh" ? "en" : "zh")} className="text-neutral-500 underline-offset-2 hover:underline">
          {lang === "zh" ? "English" : "中文"}
        </LanguageLink>
      </div>
      <header className="mt-6">
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50">{c.misconceptions_link}</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-neutral-600 dark:text-neutral-400">{c.misconceptions_intro}</p>
      </header>
      <main className="mt-8 flex flex-col gap-5 text-[15px] leading-relaxed text-neutral-800 dark:text-neutral-200">
        {v.items.map((m) => (
          <article key={m.id} id={`m-${m.id}`} className="scroll-mt-6 rounded-xl border border-neutral-200 p-5 dark:border-neutral-800">
            <h2 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">{m.title}</h2>
            <p className="mt-2">{m.whyWrong}</p>
            <p className="mt-2">{m.howItWorks}</p>
            <dl className="mt-3 flex flex-col gap-2 text-sm">
              <div className="rounded-md bg-green-50 px-3 py-2 dark:bg-green-950/40">
                <dt className="font-medium text-green-800 dark:text-green-300">{c.counts}</dt>
                <dd className="text-neutral-800 dark:text-neutral-200">{m.counts}</dd>
              </div>
              <div className="rounded-md bg-neutral-100 px-3 py-2 dark:bg-neutral-800">
                <dt className="font-medium text-neutral-700 dark:text-neutral-300">{c.doesnt_count}</dt>
                <dd lang={m.doesNotCountLang} className="text-neutral-800 dark:text-neutral-200">{m.doesNotCount}</dd>
              </div>
            </dl>
            <p className="mt-3 flex flex-wrap gap-x-3 text-sm">
              {m.boards.map((b) => (
                <a key={b} href={explainHref(b, lang)} className={link}>
                  {b}
                </a>
              ))}
            </p>
          </article>
        ))}
      </main>
    </div>
  );
}
