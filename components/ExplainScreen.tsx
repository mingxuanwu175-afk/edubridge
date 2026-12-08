import { boardHref, homeHref, misconceptionsHref } from "@/lib/boards";
import type { ExplainView } from "@/lib/explain-view";
import { ExplainPlayer } from "./ExplainPlayer";
import styles from "./ReadingStudio.module.css";

/** A server-rendered reading view; the global header owns language navigation. */
export function ExplainScreen({ v }: { v: ExplainView }) {
  const c = v.copy;
  return (
    <div lang={v.lang} className={`${styles.page} reading-workspace`}>
      <div className={styles.knowledgeGrid}>
        <aside className={styles.sidebar}>
          <span className={styles.boardBadge}>{v.id}</span>
          <nav className={styles.contents} aria-label={v.name}>
            <a href="#explain-intro">{c.what_asks}</a>
            {v.body.terms.length > 0 && <a href="#explain-terms">{c.terms}</a>}
            <a href="#explain-items">{v.checked ? c.items : c.items_unchecked}</a>
            {v.body.pitfalls.length > 0 && <a href="#explain-pitfalls">{c.pitfalls}</a>}
            {v.misconceptions.length > 0 && <a href="#explain-misconceptions">{c.misconceptions_link}</a>}
            {v.template && <a href="#explain-template">{c.template}</a>}
            {v.resources.length > 0 && <a href="#explain-resources">{c.resources}</a>}
          </nav>
          {v.checked ? (
            <a href={boardHref(v.id, v.lang)} className={`btn btn-primary ${styles.sidebarAction}`} data-explain-start="top">
              {v.startLabel}
            </a>
          ) : (
            <p className={styles.uncheckedNote}>{c.not_checked_tag}</p>
          )}
        </aside>

        <div className={styles.readingColumn}>
          <header className={styles.pageHeader}>
            <h1>{v.name}</h1>
            <blockquote lang="en" className={styles.officialQuote}>
              {v.topEn}
            </blockquote>
            {!v.checked && <p className={styles.uncheckedBadge}>{c.not_checked_tag}</p>}
          </header>

          {/* Kept above the complete text: the player's closing note still points below. */}
          <ExplainPlayer copy={c} script={v.script} />

          <main className={styles.readingFlow}>
            <section id="explain-intro" className={styles.contentCard}>
              <h2>{c.what_asks}</h2>
              <div className={styles.prose}>
                {v.body.intro.map((p, i) => <p key={i}>{p}</p>)}
              </div>
            </section>

            {v.body.terms.length > 0 && (
              <section id="explain-terms" className={styles.contentCard}>
                <h2>{c.terms}</h2>
                <dl className={styles.termGrid}>
                  {v.body.terms.map((t) => (
                    <div key={t.term} className={styles.term}>
                      <dt>{t.term}</dt>
                      <dd>{t.def}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}

            <section id="explain-items" className={styles.contentCard}>
              <h2>{v.checked ? c.items : c.items_unchecked}</h2>
              <div className={styles.itemList}>
                {v.body.items.map((it) => (
                  <div key={it.title} className={styles.readingItem}>
                    <h3>{it.title}</h3>
                    <p>{it.body}</p>
                  </div>
                ))}
              </div>
            </section>

            {v.body.pitfalls.length > 0 && (
              <section id="explain-pitfalls" className={`${styles.contentCard} ${styles.pitfallCard}`}>
                <h2>{c.pitfalls}</h2>
                <div className={styles.itemList}>
                  {v.body.pitfalls.map((it) => (
                    <div key={it.title} className={styles.readingItem}>
                      <h3>{it.title}</h3>
                      <p>{it.body}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <p className={styles.closing}>{v.body.closing}</p>

            {v.misconceptions.length > 0 && (
              <section id="explain-misconceptions" className={styles.contentCard}>
                <h2>{c.misconceptions_link}</h2>
                <ul className={styles.relatedList}>
                  {v.misconceptions.map((m) => (
                    <li key={m.id}>
                      <a href={misconceptionsHref(v.lang, m.id)} className={styles.textLink}>{m.title}</a>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {v.template && (
              <section id="explain-template" className={styles.contentCard}>
                <h2>{c.template}</h2>
                <a href={v.template.href} download className={styles.downloadCard}>
                  <span className={styles.resourceIcon} aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z" /><path d="M14 3v6h6M8 14h8M8 17h5" /></svg>
                  </span>
                  <span className={styles.resourceTitle}>{v.template.label}</span>
                  <svg className={styles.downloadIcon} aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12m-4-4 4 4 4-4M5 16v4h14v-4" /></svg>
                </a>
              </section>
            )}

            {v.resources.length > 0 && (
              <section id="explain-resources" className={styles.contentCard}>
                <h2>{c.resources}</h2>
                <ul className={styles.resourceList}>
                  {v.resources.map((r) => (
                    <li key={r.url}>
                      <a href={r.url} target="_blank" rel="noopener noreferrer" className={styles.resourceLink}>
                        <span className={styles.resourceTitle}>{r.title}</span>
                        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M14 4h6v6M20 4 10 14M10 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-5" /></svg>
                      </a>
                      <p className={styles.resourceMeta}>{r.publisher}<span aria-hidden="true"> · </span>{r.checkedOn}</p>
                      <p className={styles.resourceDescription}>{r.line}</p>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </main>

          {v.checked && (
            <div className={styles.endAction}>
              <a href={boardHref(v.id, v.lang)} className="btn btn-secondary" data-explain-start>{v.startLabel}</a>
            </div>
          )}
          <footer className={styles.pageFooter}>
            {v.checked && <a href={boardHref(v.id, v.lang)} className={styles.textLink}>{c.check_link}</a>}
            <a href={homeHref(v.lang)} className={styles.textLink}>{c.home_link}</a>
          </footer>
        </div>
      </div>
    </div>
  );
}
