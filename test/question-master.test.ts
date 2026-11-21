import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { getContentPack } from "@/content/registry";

/**
 * The question bank is the master, word for word (fix round 2, item 8).
 *
 * docs/sprint2_question_rewrite_master.md is the only source of question text,
 * and its head note says the builder may not rewrite a single word. Nothing
 * checked that, so fix round 1's pronoun pass changed sixteen approved Chinese
 * fields and no test noticed; item 8 restored them. This compares all four
 * text fields of every question with its master entry.
 *
 * One declared exception: E1-1's "should include", in both languages. It was
 * changed because the judge does not honour "a count you made" (persona test
 * C3); changing it back would reissue that promise, so it waits for the
 * product owner in the copy list (group 10). An exception is a key with a
 * reason, never a pattern.
 */

const EXCEPTIONS: Record<string, string> = {
  "E1-1.in_answer_zh": "awaiting the product owner (copy list group 10)",
  "E1-1.in_answer_en": "awaiting the product owner (copy list group 10)",
};

interface MasterEntry { label: string; zh: string; in_answer_zh: string; en: string; in_answer_en: string }

function parseMaster(text: string): MasterEntry[] {
  const re = /\*\*([A-Z]\d-\d)【[^】]*】\*\*[^\n]*\n- ZH：(.*)\n {2}- 回答里说清：(.*)\n- EN：(.*)\n {2}- Your answer should include: (.*)/g;
  return [...text.replace(/\r\n/g, "\n").matchAll(re)].map((m) => ({
    label: m[1], zh: m[2].trim(), in_answer_zh: m[3].trim(), en: m[4].trim(), in_answer_en: m[5].trim(),
  }));
}

type Q = { id: string; zh: string; en: string; in_answer_zh: string; in_answer_en: string };
const FIELDS = ["zh", "in_answer_zh", "en", "in_answer_en"] as const;

/** Every field that differs from its master entry, minus the declared exceptions. */
function departures(bank: Q[], master: MasterEntry[], exceptions: Record<string, string> = EXCEPTIONS): string[] {
  const out: string[] = [];
  for (const q of bank) {
    // match on either stem, so a question whose one stem was edited still finds its entry
    const m = master.find((e) => e.zh === q.zh) ?? master.find((e) => e.en === q.en);
    if (!m) { out.push(`${q.id}: no master entry`); continue; }
    for (const f of FIELDS) {
      if (q[f] !== m[f] && !(`${m.label}.${f}` in exceptions)) out.push(`${m.label} ${q.id}.${f}`);
    }
  }
  return out;
}

const master = parseMaster(readFileSync("docs/sprint2_question_rewrite_master.md", "utf8"));
const bank = Object.values(getContentPack("A1")!.questions.sets).flat() as Q[];

describe("the question bank is the master", () => {
  it("the master parses to its declared 34 questions, and the bank has the same 34", () => {
    expect(master.length).toBe(34);
    expect(new Set(master.map((e) => e.label)).size).toBe(34);
    expect(bank.length).toBe(34);
  });

  it("every text field of every question equals its master entry, except the declared ones", () => {
    expect(departures(bank, master)).toEqual([]);
  });

  it("each declared exception still departs — an exception that no longer applies is removed, not kept", () => {
    for (const key of Object.keys(EXCEPTIONS)) {
      const [label, field] = key.split(".") as [string, (typeof FIELDS)[number]];
      const m = master.find((e) => e.label === label)!;
      const q = bank.find((x) => x.zh === m.zh || x.en === m.en)!;
      expect(q[field], key).not.toBe(m[field]);
    }
  });

  it("it bites: one changed character anywhere is named", () => {
    const tampered = bank.map((q) => (q.id === bank[5].id ? { ...q, in_answer_zh: `${q.in_answer_zh}。` } : q));
    expect(departures(tampered, master)).toHaveLength(departures(bank, master).length + 1);
  });
});

/**
 * A2 content order, section 3.2: A2's bank is its master (docs/A2_question_master.md)
 * word for word, all four fields of all 21 questions, read with the same parser
 * and with no exceptions.
 */
describe("A2: the question bank is the master", () => {
  const masterA2 = parseMaster(readFileSync("docs/A2_question_master.md", "utf8"));
  const bankA2 = Object.values(getContentPack("A2")!.questions.sets).flat() as Q[];

  it("the master parses to 21 questions with distinct labels, and the bank has the same 21", () => {
    expect(masterA2.length).toBe(21);
    expect(new Set(masterA2.map((e) => e.label)).size).toBe(21);
    expect(bankA2.length).toBe(21);
  });

  it("every text field of every question equals its master entry, with no exceptions", () => {
    expect(departures(bankA2, masterA2, {})).toEqual([]);
  });
});

describe("A3: the question bank is the master", () => {
  const masterA3 = parseMaster(readFileSync("docs/A3_question_master.md", "utf8"));
  const bankA3 = Object.values(getContentPack("A3")!.questions.sets).flat() as Q[];

  it("the master parses to 15 questions with distinct labels, and the bank has the same 15", () => {
    expect(masterA3.length).toBe(15);
    expect(new Set(masterA3.map((e) => e.label)).size).toBe(15);
    expect(bankA3.length).toBe(15);
  });

  it("every text field of every question equals its master entry, with no exceptions", () => {
    expect(departures(bankA3, masterA3, {})).toEqual([]);
  });
});

describe("A4: the question bank is the master", () => {
  const masterA4 = parseMaster(readFileSync("docs/A4_question_master.md", "utf8"));
  const bankA4 = Object.values(getContentPack("A4")!.questions.sets).flat() as Q[];

  it("the master parses to 12 questions with distinct labels, and the bank has the same 12", () => {
    expect(masterA4.length).toBe(12);
    expect(new Set(masterA4.map((e) => e.label)).size).toBe(12);
    expect(bankA4.length).toBe(12);
  });

  it("every text field of every question equals its master entry, with no exceptions", () => {
    expect(departures(bankA4, masterA4, {})).toEqual([]);
  });
});

describe("B1: the question bank is the master", () => {
  const masterB1 = parseMaster(readFileSync("docs/B1_question_master.md", "utf8"));
  const bankB1 = Object.values(getContentPack("B1")!.questions.sets).flat() as Q[];

  it("the master parses to 9 questions with distinct labels, and the bank has the same 9", () => {
    expect(masterB1.length).toBe(9);
    expect(new Set(masterB1.map((e) => e.label)).size).toBe(9);
    expect(bankB1.length).toBe(9);
  });

  it("every text field of every question equals its master entry, with no exceptions", () => {
    expect(departures(bankB1, masterB1, {})).toEqual([]);
  });
});

describe("B2: the question bank is the master", () => {
  const masterB2 = parseMaster(readFileSync("docs/B2_question_master.md", "utf8"));
  const bankB2 = Object.values(getContentPack("B2")!.questions.sets).flat() as Q[];

  it("the master parses to 9 questions with distinct labels, and the bank has the same 9", () => {
    expect(masterB2.length).toBe(9);
    expect(new Set(masterB2.map((e) => e.label)).size).toBe(9);
    expect(bankB2.length).toBe(9);
  });

  it("every text field of every question equals its master entry, with no exceptions", () => {
    expect(departures(bankB2, masterB2, {})).toEqual([]);
  });
});

describe("B3: the question bank is the master", () => {
  const masterB3 = parseMaster(readFileSync("docs/B3_question_master.md", "utf8"));
  const bankB3 = Object.values(getContentPack("B3")!.questions.sets).flat() as Q[];

  it("the master parses to 12 questions with distinct labels, and the bank has the same 12", () => {
    expect(masterB3.length).toBe(12);
    expect(new Set(masterB3.map((e) => e.label)).size).toBe(12);
    expect(bankB3.length).toBe(12);
  });

  it("every text field of every question equals its master entry, with no exceptions", () => {
    expect(departures(bankB3, masterB3, {})).toEqual([]);
  });
});

describe("B4: the question bank is the master", () => {
  const masterB4 = parseMaster(readFileSync("docs/B4_question_master.md", "utf8"));
  const bankB4 = Object.values(getContentPack("B4")!.questions.sets).flat() as Q[];

  it("the master parses to 6 questions with distinct labels, and the bank has the same 6", () => {
    expect(masterB4.length).toBe(6);
    expect(new Set(masterB4.map((e) => e.label)).size).toBe(6);
    expect(bankB4.length).toBe(6);
  });

  it("every text field of every question equals its master entry, with no exceptions", () => {
    expect(departures(bankB4, masterB4, {})).toEqual([]);
  });
});

describe("C1: the question bank is the master", () => {
  const masterC1 = parseMaster(readFileSync("docs/C1_question_master.md", "utf8"));
  const bankC1 = Object.values(getContentPack("C1")!.questions.sets).flat() as Q[];

  it("the master parses to 15 questions with distinct labels, and the bank has the same 15", () => {
    expect(masterC1.length).toBe(15);
    expect(new Set(masterC1.map((e) => e.label)).size).toBe(15);
    expect(bankC1.length).toBe(15);
  });

  it("every text field of every question equals its master entry, with no exceptions", () => {
    expect(departures(bankC1, masterC1, {})).toEqual([]);
  });
});

describe("C4: the question bank is the master", () => {
  const masterC4 = parseMaster(readFileSync("docs/C4_question_master.md", "utf8"));
  const bankC4 = Object.values(getContentPack("C4")!.questions.sets).flat() as Q[];

  it("the master parses to 12 questions with distinct labels, and the bank has the same 12", () => {
    expect(masterC4.length).toBe(12);
    expect(new Set(masterC4.map((e) => e.label)).size).toBe(12);
    expect(bankC4.length).toBe(12);
  });

  it("every text field of every question equals its master entry, with no exceptions", () => {
    expect(departures(bankC4, masterC4, {})).toEqual([]);
  });
});

describe("D1: the question bank is the master", () => {
  const masterD1 = parseMaster(readFileSync("docs/D1_question_master.md", "utf8"));
  const bankD1 = Object.values(getContentPack("D1")!.questions.sets).flat() as Q[];

  it("the master parses to 9 questions with distinct labels, and the bank has the same 9", () => {
    expect(masterD1.length).toBe(9);
    expect(new Set(masterD1.map((e) => e.label)).size).toBe(9);
    expect(bankD1.length).toBe(9);
  });

  it("every text field of every question equals its master entry, with no exceptions", () => {
    expect(departures(bankD1, masterD1, {})).toEqual([]);
  });
});

describe("D2: the question bank is the master", () => {
  const masterD2 = parseMaster(readFileSync("docs/D2_question_master.md", "utf8"));
  const bankD2 = Object.values(getContentPack("D2")!.questions.sets).flat() as Q[];

  it("the master parses to 9 questions with distinct labels, and the bank has the same 9", () => {
    expect(masterD2.length).toBe(9);
    expect(new Set(masterD2.map((e) => e.label)).size).toBe(9);
    expect(bankD2.length).toBe(9);
  });

  it("every text field of every question equals its master entry, with no exceptions", () => {
    expect(departures(bankD2, masterD2, {})).toEqual([]);
  });
});

describe("D3: the question bank is the master", () => {
  const masterD3 = parseMaster(readFileSync("docs/D3_question_master.md", "utf8"));
  const bankD3 = Object.values(getContentPack("D3")!.questions.sets).flat() as Q[];

  it("the master parses to 6 questions with distinct labels, and the bank has the same 6", () => {
    expect(masterD3.length).toBe(6);
    expect(new Set(masterD3.map((e) => e.label)).size).toBe(6);
    expect(bankD3.length).toBe(6);
  });

  it("every text field of every question equals its master entry, with no exceptions", () => {
    expect(departures(bankD3, masterD3, {})).toEqual([]);
  });
});

describe("D4: the question bank is the master", () => {
  const masterD4 = parseMaster(readFileSync("docs/D4_question_master.md", "utf8"));
  const bankD4 = Object.values(getContentPack("D4")!.questions.sets).flat() as Q[];

  it("the master parses to 9 questions with distinct labels, and the bank has the same 9", () => {
    expect(masterD4.length).toBe(9);
    expect(new Set(masterD4.map((e) => e.label)).size).toBe(9);
    expect(bankD4.length).toBe(9);
  });

  it("every text field of every question equals its master entry, with no exceptions", () => {
    expect(departures(bankD4, masterD4, {})).toEqual([]);
  });
});
