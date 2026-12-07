import { boardHref, explainHref, homeHref, misconceptionsHref } from "@/lib/boards";
import type { ExplainView } from "@/lib/explain-view";
import { ExplainPlayer } from "./ExplainPlayer";
import styles from "./Workspace.module.css";

const h2 = "text-base font-extrabold text-ink";
const link = "text-link underline-offset-2 hover:underline";

/**
 * One part explained in a student's words (the explain-pages order, 2026-11-26). Server
 * rendered from plain data (lib/explain-view.ts); the language link reloads the page in
 * the other language.
 */
export function ExplainScreen({ v }: { v: ExplainView }) {
  const c = v.copy;
  const other = v.lang === "zh" ? "en" : "zh";
  return (
    <div lang={v.lang} className={`${styles.workspace} reading-workspace`}>
      <div className="flex items-center justify-between gap-4 text-sm">
        <a href={homeHref(v.lang)} className="btn btn-secondary">
          {c.home_link}
        </a>
        <a href={explainHref(v.id, other)} className="btn btn-secondary">
          {v.lang === "zh" ? "English" : "中文"}
        </a>
      </div>

      <header className="mt-6">
        <h1 className="text-[28px] font-black leading-tight text-ink sm:text-3xl">{v.name}</h1>
        <p lang="en" className="mt-2 text-sm italic leading-relaxed text-muted">
          {v.topEn}
        </p>
        {!v.checked && (
          <p className="mt-3 inline-block rounded-md bg-field px-2 py-1 text-sm font-bold text-muted">
            {c.not_checked_tag}
          </p>
        )}
      </header>

      {v.checked && (
        <a href={boardHref(v.id, v.lang)} className="btn btn-primary mt-4" data-explain-start="top">
          {v.startLabel}
        </a>
      )}

      <nav className="my-6 flex flex-wrap gap-x-6 gap-y-2 border-y border-line py-2 text-sm">
        <a className="inline-flex min-h-11 items-center text-link" href="#explain-intro">{c.what_asks}</a>
        <a className="inline-flex min-h-11 items-center text-link" href="#explain-items">{v.checked ? c.items : c.items_unchecked}</a>
        {v.template && <a className="inline-flex min-h-11 items-center text-link" href="#explain-template">{c.template}</a>}
        {v.resources.length > 0 && <a className="inline-flex min-h-11 items-center text-link" href="#explain-resources">{c.resources}</a>}
      </nav>

      {/* F20: closed until pressed; above main, so "the full text is below" stays true */}
      <ExplainPlayer copy={c} script={v.script} />

      <main className="mt-8 flex max-w-[75ch] flex-col gap-8 text-base leading-relaxed text-ink">
        <section id="explain-intro" className="flex scroll-mt-4 flex-col gap-2">
          <h2 className={h2}>{c.what_asks}</h2>
          {v.body.intro.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </section>

        {v.body.terms.length > 0 && (
          <section className="flex flex-col gap-2">
            <h2 className={h2}>{c.terms}</h2>
            <dl className="flex flex-col gap-2">
              {v.body.terms.map((t) => (
                <div key={t.term}>
                  <dt className="font-bold text-ink">{t.term}</dt>
                  <dd className="text-muted">{t.def}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        <section id="explain-items" className="flex scroll-mt-4 flex-col gap-3">
          <h2 className={h2}>{v.checked ? c.items : c.items_unchecked}</h2>
          {v.body.items.map((it) => (
            <div key={it.title} className="border-b border-line py-4">
              <h3 className="font-bold text-ink">{it.title}</h3>
              <p className="mt-1 text-muted">{it.body}</p>
            </div>
          ))}
        </section>

        {v.body.pitfalls.length > 0 && (
          <section className="flex flex-col gap-3">
            <h2 className={h2}>{c.pitfalls}</h2>
            {v.body.pitfalls.map((it) => (
              <div key={it.title}>
                <h3 className="font-bold text-ink">{it.title}</h3>
                <p className="mt-1 text-muted">{it.body}</p>
              </div>
            ))}
          </section>
        )}

        <p className="text-muted">{v.body.closing}</p>

        {v.misconceptions.length > 0 && (
          <section className="flex flex-col gap-2 border-t border-line pt-6">
            <h2 className={h2}>{c.misconceptions_link}</h2>
            <ul className="flex list-disc flex-col gap-1 pl-5">
              {v.misconceptions.map((m) => (
                <li key={m.id}>
                  <a href={misconceptionsHref(v.lang, m.id)} className={link}>
                    {m.title}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        {v.template && (
          <section id="explain-template" className="flex scroll-mt-4 flex-col gap-2 border-t border-line pt-6">
            <h2 className={h2}>{c.template}</h2>
            <a href={v.template.href} download className={link}>
              {v.template.label}
            </a>
          </section>
        )}

        {v.resources.length > 0 && (
          <section id="explain-resources" className="flex scroll-mt-4 flex-col gap-3 border-t border-line pt-6">
            <h2 className={h2}>{c.resources}</h2>
            <ul className="flex flex-col gap-3">
              {v.resources.map((r) => (
                <li key={r.url}>
                  <a href={r.url} target="_blank" rel="noopener noreferrer" className={`${link} font-bold`}>
                    {r.title}
                  </a>
                  <span className="text-sm text-muted"> · {r.publisher} · {r.checkedOn}</span>
                  <p className="text-sm text-muted">{r.line}</p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>

      {/* persona fix round 2026-11-27, item 7: a reader who reaches the foot can start the check from here */}
      {v.checked && (
        <div className="mt-8">
          <a href={boardHref(v.id, v.lang)} className="btn btn-primary" data-explain-start>
            {v.startLabel}
          </a>
        </div>
      )}

      <footer className="mt-10 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-4 text-sm">
        {v.checked && (
          <a href={boardHref(v.id, v.lang)} className={link}>
            {c.check_link}
          </a>
        )}
        <a href={homeHref(v.lang)} className={link}>
          {c.home_link}
        </a>
      </footer>
    </div>
  );
}
