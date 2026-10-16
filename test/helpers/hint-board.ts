import type { ContentPack } from "@/content/registry";
import type { Question } from "@/lib/types";

/**
 * A synthetic board for the official hint (A2 code order, item 11): A1's pack
 * with orchestration.fuse_newly_lit_only on and the persona questions replaced
 * by ones with parts — musts only, a must plus one any_of group, two groups,
 * and one whose parts would render a red-line phrase — plus one A1 question
 * without parts. Built from a pack passed in, so a vi.mock factory can use it
 * without importing the registry it is mocking.
 */

export const HINT_BOARD = "H1";
const NAMED = "sub:persona.named_user";
const ATTR = "sub:persona.distinguishing_attribute";
const must = { rule: "must" as const, group: null };
const any = (group: string) => ({ rule: "any_of" as const, group });

export const HQ = {
  musts: {
    id: "H1.persona.h01",
    en: "Who is your user?",
    zh: "你的使用者是谁？",
    in_answer_en: "① their name ② their age ③ what they do every day.",
    in_answer_zh: "① 名字 ② 年龄 ③ 每天做什么。",
    in_answer_parts_en: ["their name", "their age", "what they do every day"],
    in_answer_parts_zh: ["名字", "年龄", "每天做什么"],
    in_answer_parts_rules: [must, must, must],
    primary_target: NAMED,
    targets: [NAMED],
  },
  group: {
    id: "H1.persona.h02",
    en: "What is your user like?",
    zh: "你的使用者是什么样的？",
    in_answer_en: "① their age ② a habit, a hobby or a job.",
    in_answer_zh: "① 年龄 ② 一个习惯、一个爱好或者一份工作。",
    in_answer_parts_en: ["their age", "a habit", "a hobby", "a job"],
    in_answer_parts_zh: ["年龄", "一个习惯", "一个爱好", "一份工作"],
    in_answer_parts_rules: [must, any("g"), any("g"), any("g")],
    primary_target: ATTR,
    targets: [ATTR],
  },
  twoGroups: {
    id: "H1.persona.h03",
    en: "When does your user run into it?",
    zh: "你的使用者什么时候会碰到？",
    in_answer_en: "① a place or a time ② a habit or a hobby.",
    in_answer_zh: "① 一个地点或者一个时间 ② 一个习惯或者一个爱好。",
    in_answer_parts_en: ["a place", "a time", "a habit", "a hobby"],
    in_answer_parts_zh: ["一个地点", "一个时间", "一个习惯", "一个爱好"],
    in_answer_parts_rules: [any("a"), any("a"), any("b"), any("b")],
    primary_target: ATTR,
    targets: [ATTR],
  },
  redline: {
    id: "H1.persona.h04",
    en: "Tell me about your user.",
    zh: "介绍一下你的使用者。",
    in_answer_en: "① their name ② a story, for example a day in their life.",
    in_answer_zh: "① 名字 ② 一段经历，例如一天的生活。",
    in_answer_parts_en: ["their name", "for example a day in their life"],
    in_answer_parts_zh: ["名字", "例如一天的生活"],
    in_answer_parts_rules: [must, must],
    primary_target: NAMED,
    targets: [NAMED],
  },
} satisfies Record<string, Question>;

export function makeHintBoard(a1: ContentPack): ContentPack {
  const p = structuredClone(a1);
  p.criterion.criterion_id = HINT_BOARD;
  p.criterion.orchestration = { fuse_newly_lit_only: true };
  const persona = p.criterion.checkpoints.find((c) => c.id === "persona")!;
  const plain = a1.questions.sets[persona.question_set]![0];
  p.questions.sets[persona.question_set] = [HQ.musts, HQ.group, HQ.twoGroups, HQ.redline, structuredClone(plain)];
  return p;
}
