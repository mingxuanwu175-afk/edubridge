/**
 * The board a page opens on when its URL names none (A2 code order, items 2
 * and 3), and the one board whose session key predates boards. Kept in its own
 * module with no content imports, so the page and the client hook can share it
 * (client code never imports criterion content, test/logic.test.ts). It is the
 * only quoted board id in lib/, app/, components/ and hooks/ — pinned in
 * test/boards.test.ts.
 */
export const DEFAULT_BOARD = "A1";
