import styles from "./IntegrityNotice.module.css";

interface Props { title: string; body: string; positioning: string; compact?: boolean; showPositioning?: boolean }
function Shield() { return <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3Z" /><path d="m8 12 3 3 5-6" /></svg>; }

/** The positioning promise is directly visible; expansion retains the full original notice. */
export function IntegrityNotice({ title, body, positioning, compact = false, showPositioning = false }: Props) {
  if (compact) return <aside className={styles.notice}>
    <Shield />{showPositioning && <p className={styles.positioning}>{positioning}</p>}
    <details><summary>{title}</summary><div className={styles.body}><p>{body}</p>{!showPositioning && <p>{positioning}</p>}</div></details>
  </aside>;
  return <aside className={`${styles.notice} ${styles.full}`}><h2><Shield />{title}</h2><p>{body}</p><p>{positioning}</p></aside>;
}
