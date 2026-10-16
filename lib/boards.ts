/**
 * The board a page opens on when its URL names none (A2 code order, items 2
 * and 3), and the one board whose session key predates boards. Kept in its own
 * module with no content imports, so the page and the client hook can share it
 * (client code never imports criterion content, test/logic.test.ts). It is the
 * only quoted board id in lib/, app/, components/ and hooks/ — pinned in
 * test/boards.test.ts.
 */
export const DEFAULT_BOARD = "A1";

/**
 * The board a request is for: the `board` URL parameter when it names a
 * registered board, the default board otherwise (an unknown id is never an
 * error page). `known` is the registry's list, passed in so this stays pure.
 */
export function pickBoard(param: string | string[] | undefined, known: readonly string[]): string {
  return typeof param === "string" && known.includes(param) ? param : DEFAULT_BOARD;
}

/**
 * A board's own URL. Switching board is a whole-page navigation to this, never
 * a client-side swap that would keep the last board's state. The default board
 * keeps the URLs it always had: "/" and "/?lang=zh".
 */
export function boardHref(board: string, lang: "en" | "zh"): string {
  const params = new URLSearchParams();
  if (board !== DEFAULT_BOARD) params.set("board", board);
  if (lang === "zh") params.set("lang", "zh");
  const q = params.toString();
  return q ? `/?${q}` : "/";
}
