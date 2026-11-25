import terms from "@/content/expression-known-terms.json";

/**
 * F14 (design §3, note 1): course words a design teacher knows. Never flagged as "not
 * explained" (flagging them would be noise). Not copy: nothing here is shown. Compared
 * after the scan's normalisation (lower case, one space). The list lives in content/, not
 * here, because several of its words are also A1 checkpoint ids, and no checkpoint id is
 * written as a literal in lib/ (test/x1-board.test.ts).
 */
export const KNOWN_TERMS: readonly string[] = terms.terms;
