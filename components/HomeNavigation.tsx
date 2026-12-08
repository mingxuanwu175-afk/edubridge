"use client";

import { useSearchParams } from "next/navigation";
import { homeHref } from "@/lib/boards";
import styles from "./HomeNavigation.module.css";

export type HomeNavigationCopy = Record<"en" | "zh", { label: string; ariaLabel: string }>;

/** A real link only: navigation never resets a board or reads its private fragment. */
export function HomeMark({ lang, copy }: { lang: "en" | "zh"; copy: HomeNavigationCopy["en"] }) {
  return <div className={styles.bar} data-home-navigation>
    <a className={styles.link} href={homeHref(lang)} aria-label={copy.ariaLabel} lang={lang}>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z" />
      </svg>
      <span className={styles.brand}>EduBridge</span><span>{copy.label}</span>
    </a>
    <div data-tour-resume className="ml-auto" />
  </div>;
}

export function HomeNavigation({ copy }: { copy: HomeNavigationCopy }) {
  const search = useSearchParams();
  const lang = search?.get("lang") === "zh" ? "zh" : "en";
  return <HomeMark lang={lang} copy={copy[lang]} />;
}
