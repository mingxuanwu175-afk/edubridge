import type { Metadata } from "next";
import { pageMetadata, entryDescription } from "@/lib/page-metadata";
import styles from "@/components/ReadingStudio.module.css";
import { buildMisconceptionsView } from "@/lib/explain-view";
import { explainHref, homeHref } from "@/lib/boards";

type Params = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Params): Promise<Metadata> {
  const p = await searchParams;
  const lang = p.lang === "zh" ? "zh" : "en";
  return pageMetadata(`EduBridge — ${buildMisconceptionsView(lang).copy.misconceptions_link}`, entryDescription("misconceptions", lang), lang);
}

/** Each belief keeps its original fragment target and its full evidence contrast. */
export default async function MisconceptionsPage({ searchParams }: Params) {
  const p = await searchParams;
  const lang: "en" | "zh" = p.lang === "zh" ? "zh" : "en";
  const v = buildMisconceptionsView(lang);
  const c = v.copy;
  return (
    <div lang={lang} className={styles.page}>
      <div className={styles.knowledgeGrid}>
        <aside className={`${styles.sidebar} ${styles.misconceptionSidebar}`}>
          <nav className={styles.contents} aria-label={c.misconceptions_link}>
            {v.items.map((m) => <a key={m.id} href={`#m-${m.id}`}>{m.title}</a>)}
          </nav>
        </aside>
        <div className={styles.readingColumn}>
          <header className={styles.pageHeader}>
            <h1>{c.misconceptions_link}</h1>
            <p className={styles.pageIntro}>{c.misconceptions_intro}</p>
          </header>
          <main className={styles.readingFlow}>
            {v.items.map((m) => (
              <article key={m.id} id={`m-${m.id}`} className={styles.contentCard}>
                <h2>{m.title}</h2>
                <div className={styles.prose}>
                  <p>{m.whyWrong}</p>
                  <p>{m.howItWorks}</p>
                </div>
                <dl className={styles.evidenceGrid}>
                  <div className={`${styles.evidence} ${styles.evidenceCounts}`}>
                    <dt>
                      <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m4 10 4 4 8-8" /></svg>
                      {c.counts}
                    </dt>
                    <dd>{m.counts}</dd>
                  </div>
                  <div className={`${styles.evidence} ${styles.evidenceNotCounted}`}>
                    <dt>
                      <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="m5 5 10 10M15 5 5 15" /></svg>
                      {c.doesnt_count}
                    </dt>
                    <dd lang={m.doesNotCountLang}>{m.doesNotCount}</dd>
                  </div>
                </dl>
                <div className={styles.relatedBoards}>
                  {m.boards.map((b) => <a key={b} href={explainHref(b, lang)}>{b}</a>)}
                </div>
              </article>
            ))}
          </main>
          <footer className={styles.pageFooter}>
            <a href={homeHref(lang)} className={styles.textLink}>{c.home_link}</a>
          </footer>
        </div>
      </div>
    </div>
  );
}
