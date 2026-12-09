/**
 * The board whose session key predates boards (hooks/useQuickCheck.ts
 * sessionKeyFor): the one place its id is quoted, so an A1 tab open across the
 * deploy restores its draft. Since the home page it is no longer where a bare
 * "/" opens; it only keeps that old key. Kept in its own module with no content
 * imports, so the client hook can read it (client code never imports criterion
 * content, test/logic.test.ts). It is the only quoted board id in lib/, app/,
 * components/ and hooks/ — pinned in test/boards.test.ts.
 */
export const DEFAULT_BOARD = "A1";

/**
 * The board a request is for: the `board` URL parameter when it names a
 * registered board, otherwise null, which the page answers with the home page
 * (an unknown id is never an error page). `known` is the registry's list,
 * passed in so this stays pure.
 */
export function pickBoard(param: string | string[] | undefined, known: readonly string[]): string | null {
  return typeof param === "string" && known.includes(param) ? param : null;
}

/**
 * A board's own URL. Switching board is a whole-page navigation to this, never
 * a client-side swap that would keep the last board's state. Every board,
 * A1 included, names itself in the URL; "/" is the home page.
 */
export function boardHref(board: string, lang: "en" | "zh", focus?: "images"): string {
  const params = new URLSearchParams();
  params.set("board", board);
  if (lang === "zh") params.set("lang", "zh");
  if (focus === "images") params.set("focus", "images");
  return `/?${params.toString()}`;
}

/** The product overview; the bare root now introduces the product. */
export function homeHref(lang: "en" | "zh"): string {
  return lang === "zh" ? "/app?lang=zh" : "/app";
}

/**
 * The URL after a language switch (A2 code order, item 4): the board stays when
 * the current URL names one; lang=zh is added for Chinese and dropped for
 * English. Other parameters are dropped, as before (?mock included). With no
 * board named the URL is the home page's, "/" or "/?lang=zh".
 */
export function languageHref(currentSearch: string, next: "en" | "zh"): string {
  const board = new URLSearchParams(currentSearch).get("board");
  const params = new URLSearchParams();
  if (board) params.set("board", board);
  if (next === "zh") params.set("lang", "zh");
  const q = params.toString();
  return q ? `/?${q}` : "/";
}

/** The whole-portfolio page's URL: "/portfolio", and "/portfolio?lang=zh" in Chinese. */
export function portfolioHref(lang: "en" | "zh"): string {
  return lang === "zh" ? "/portfolio?lang=zh" : "/portfolio";
}

/** A part's explain page (the explain-pages order): "/explain?board=A1", with "&lang=zh" in Chinese. */
export function explainHref(board: string, lang: "en" | "zh"): string {
  return lang === "zh" ? `/explain?board=${board}&lang=zh` : `/explain?board=${board}`;
}

/** The misconceptions page, optionally at one card ("#m-<id>"). */
export function misconceptionsHref(lang: "en" | "zh", anchor?: string): string {
  return `/explain/misconceptions${lang === "zh" ? "?lang=zh" : ""}${anchor ? `#m-${anchor}` : ""}`;
}
