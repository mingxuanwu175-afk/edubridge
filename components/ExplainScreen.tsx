import { boardHref, explainHref, homeHref, misconceptionsHref } from "@/lib/boards";
import type { ExplainView } from "@/lib/explain-view";

const h2 = "text-base font-semibold text-neutral-900 dark:text-neutral-100";
const link = "text-blue-700 underline-offset-2 hover:underline dark:text-blue-400";

/**
 * One part explained in a student's words (the explain-pages order, 2026-11-26). Server
 * rendered from plain data (lib/explain-view.ts); the language link reloads the page in
 * the other language.
 */
export function ExplainScreen({ v }: { v: ExplainView }) {
  const c = v.copy;
  const other = v.lang === "zh" ? "en" : "zh";
  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6">
      <div className="flex items-center justify-between gap-4 text-sm">
        <a href={homeHref(v.lang)} className={link}>
          {c.home_link}
        </a>
        <a href={explainHref(v.id, other)} className="text-neutral-500 underline-offset-2 hover:underline">
          {v.lang === "zh" ? "English" : "中文"}
        </a>
      </div>

      <header className="mt-6">
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50">{v.name}</h1>
        <p lang="en" className="mt-2 text-sm italic leading-relaxed text-neutral-500">
          {v.topEn}
        </p>
        {!v.checked && (
          <p className="mt-3 inline-block rounded-md bg-neutral-100 px-2 py-1 text-xs font-medium text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
            {c.not_checked_tag}
          </p>
        )}
      </header>

      <main className="mt-8 flex flex-col gap-8 text-[15px] leading-relaxed text-neutral-800 dark:text-neutral-200">
        <section className="flex flex-col gap-2">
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
                  <dt className="font-medium text-neutral-900 dark:text-neutral-100">{t.term}</dt>
                  <dd className="text-neutral-700 dark:text-neutral-300">{t.def}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        <section className="flex flex-col gap-3">
          <h2 className={h2}>{v.checked ? c.items : c.items_unchecked}</h2>
          {v.body.items.map((it) => (
            <div key={it.title} className="rounded-lg border border-neutral-200 p-4 dark:border-neutral-800">
              <h3 className="font-medium text-neutral-900 dark:text-neutral-100">{it.title}</h3>
              <p className="mt-1 text-neutral-700 dark:text-neutral-300">{it.body}</p>
            </div>
          ))}
        </section>

        {v.body.pitfalls.length > 0 && (
          <section className="flex flex-col gap-3">
            <h2 className={h2}>{c.pitfalls}</h2>
            {v.body.pitfalls.map((it) => (
              <div key={it.title}>
                <h3 className="font-medium text-neutral-900 dark:text-neutral-100">{it.title}</h3>
                <p className="mt-1 text-neutral-700 dark:text-neutral-300">{it.body}</p>
              </div>
            ))}
          </section>
        )}

        <p className="text-neutral-700 dark:text-neutral-300">{v.body.closing}</p>

        {v.misconceptions.length > 0 && (
          <section className="flex flex-col gap-2 border-t border-neutral-200 pt-6 dark:border-neutral-800">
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
          <section className="flex flex-col gap-2 border-t border-neutral-200 pt-6 dark:border-neutral-800">
            <h2 className={h2}>{c.template}</h2>
            <a href={v.template.href} download className={link}>
              {v.template.label}
            </a>
          </section>
        )}

        {v.resources.length > 0 && (
          <section className="flex flex-col gap-3 border-t border-neutral-200 pt-6 dark:border-neutral-800">
            <h2 className={h2}>{c.resources}</h2>
            <ul className="flex flex-col gap-3">
              {v.resources.map((r) => (
                <li key={r.url}>
                  <a href={r.url} target="_blank" rel="noopener noreferrer" className={`${link} font-medium`}>
                    {r.title}
                  </a>
                  <span className="text-sm text-neutral-500"> · {r.publisher} · {r.checkedOn}</span>
                  <p className="text-sm text-neutral-700 dark:text-neutral-300">{r.line}</p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>

      <footer className="mt-10 flex flex-wrap gap-x-6 gap-y-2 border-t border-neutral-200 pt-4 text-sm dark:border-neutral-800">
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
