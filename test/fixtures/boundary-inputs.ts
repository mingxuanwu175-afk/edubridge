/**
 * Seven synthetic boundary inputs (round 4, B0/B2): the edges of layer 1 and
 * of the word threshold. Shared by the B0 recording and the rules golden
 * snapshot, so both pin the same bytes. Invented text only.
 */
export const BOUNDARY_INPUTS: Array<{ id: string; text: string }> = [
  {
    id: "B-zh",
    text: "我想做一个台灯。我的同学晚上在宿舍的书桌上写作业，房间的灯太暗，她看不清课本上的字，所以经常眼睛很累。",
  },
  {
    id: "B-negation-only",
    text: Array.from({ length: 30 }, (_, i) => ["no", "not", "never", "without", "nothing"][i % 5]).join(" "),
  },
  {
    id: "B-nouns-only",
    text: Array.from({ length: 30 }, (_, i) => ["desk", "lamp", "bedroom", "student", "book", "light"][i % 6]).join(" "),
  },
  { id: "B-digits-only", text: Array.from({ length: 30 }, (_, i) => String((i * 7) % 100)).join(" ") },
  { id: "B-url-only", text: "https://example.com/lighting-survey-results" },
  { id: "B-empty", text: "" },
  {
    id: "B-24-words",
    text:
      "My sister studies at her desk every night and the ceiling light is too dim so she strains her eyes while reading her textbook pages.",
  },
];
