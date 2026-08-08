import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { getContentPack } from "@/content/registry";
import { matchAny } from "@/lib/rules/signals";
import { normalizeText } from "@/lib/rules/normalize";
import { FIXTURES } from "./fixtures/student-samples";

/**
 * J1.8-b boundary survey. The boundary pin's premise — that F5 and F10 carry
 * no CONSEQUENCE token, so the reconciliation cannot reach them — must be
 * checked, not assumed. This lists every fixture the lexicon can reach.
 * Asserts nothing; the report reads its output.
 */
describe("CONSEQUENCE lexicon survey (J1.8-b reach)", () => {
  const pack = getContentPack("A1")!;
  const lex = pack.criterion.lexicons.CONSEQUENCE ?? [];
  const hits = (text: string) => matchAny(normalizeText(text), lex);

  it("records which fixtures J1.8-b can reach", () => {
    const out: string[] = [`lexicon terms: ${lex.length}`];
    for (const f of FIXTURES) {
      const e = f.expected.justification;
      const exp = Array.isArray(e) ? e.join("|") : e;
      out.push(`${hits(f.text) ? "HIT " : " .  "} ${f.id.padEnd(28)} expected=${exp}`);
    }
    writeFileSync("test/results/lexicon-survey.txt", out.join("\n"), "utf8");
  });

  it("no fixture that must stay missing carries a CONSEQUENCE token", () => {
    // The boundary pin's PREMISE, checked rather than assumed. J1.8-b lifts a
    // bare missing to uncertain wherever the lexicon matches, so any fixture
    // whose only legal justification verdict is "missing" must not match — or
    // the reconciliation would quietly make its expectation unreachable.
    // A future lexicon widening that broke this would fail here instead of
    // surfacing as an unexplained battle regression.
    const violations = FIXTURES.filter((f) => {
      const e = f.expected.justification;
      const only = Array.isArray(e) ? e : [e];
      return only.length === 1 && only[0] === "missing" && hits(f.text);
    }).map((f) => f.id);
    expect(violations).toEqual([]);
  });
});
