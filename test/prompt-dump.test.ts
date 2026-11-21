import { describe, expect, it } from "vitest";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { getContentPack } from "@/content/registry";
import { buildSystemPrompt } from "@/lib/ai/prompt";
import { buildVerdictJsonSchema } from "@/lib/ai/schema";
import { buildAnswerSubBlock, buildAnswerSystemPrompt } from "@/lib/ai/answer";
import { buildAnswerJsonSchema } from "@/lib/ai/answer-schema";
import { createHash } from "node:crypto";
import { getTeacherPack } from "@/content/tasks/loader";
import { buildTeacherAnswerSystemPrompt, buildTeacherAnswerUserPrompt, teacherAnswerCacheKey } from "@/lib/ai/teacher";
import { buildTeacherAnswerJsonSchema } from "@/lib/ai/teacher-schema";
import { buildAnswerHintJsonSchema, buildAnswerHintSystemPrompt, buildAnswerHintUserPrompt } from "@/lib/ai/answer-hint";

/**
 * What actually reaches the model — dumped from the REAL builders, never
 * reconstructed here.
 *
 * Two jobs, and the second is why this file is permanent:
 *
 * 1. A byte-level artifact to diff between commits. A revert that is "the same
 *    as far as I can tell" is not a revert; twice this sprint a hand-reasoned
 *    mixed state produced a run that looked like evidence about a change that
 *    had not been made.
 * 2. The standing pin on the closed road (CLAUDE.md): sub-element DEFINITIONS
 *    are not a judgment input. On the scan path that is measured — shipping the
 *    pack's label/note text collapsed evidence toward "missing" because the
 *    model read the definitions as criteria. On the answer path it is
 *    precautionary and untested. Either way the guard is the same: the ids may
 *    go, the prose may not.
 *
 * If a future ruling reopens that road, this test is what has to be edited
 * first — which is the point.
 */

const pack = getContentPack("A1")!;
const subElements = pack.criterion.checkpoints.flatMap((c) => c.sub_elements ?? []);

const scanPrompt = buildSystemPrompt(pack.criterion);
// The answer path splits: a criterion-wide system prompt (cacheable) plus a
// per-checkpoint block in the user prompt. Both halves, or the guard has a
// hole exactly where the ids live.
const answerPrompt =
  buildAnswerSystemPrompt(pack.criterion) +
  "\n" +
  pack.criterion.checkpoints.map((c) => buildAnswerSubBlock(c)).join("\n");

describe("what reaches the model", () => {
  it("writes both prompts and both schemas to disk", () => {
    const dir = join(process.cwd(), "test", "results");
    mkdirSync(dir, { recursive: true });
    writeFileSync(
      join(dir, "model-inputs.txt"),
      [
        "===== SCAN SYSTEM PROMPT =====",
        scanPrompt,
        "",
        "===== SCAN JSON SCHEMA =====",
        JSON.stringify(buildVerdictJsonSchema(pack.criterion), null, 2),
        "",
        "===== ANSWER SYSTEM PROMPT + PER-CHECKPOINT SUB BLOCKS =====",
        answerPrompt,
        "",
        // One schema per checkpoint, the shape production sends: each answer
        // call carries only the target checkpoint's own sub-element ids. The
        // dump used to show one map of all ten, a request never made.
        ...pack.criterion.checkpoints.flatMap((c) => [
          `===== ANSWER JSON SCHEMA — ${c.id} =====`,
          JSON.stringify(buildAnswerJsonSchema((c.sub_elements ?? []).map((s) => s.id)), null, 2),
          "",
        ]),
      ].join("\n"),
      "utf8"
    );
    expect(scanPrompt.length).toBeGreaterThan(0);
  });

  it("sends sub-element IDS to both paths", () => {
    // The ids are the reporting contract and must be there, or rule 11 / rule
    // 10 name fields the model cannot fill.
    for (const se of subElements) {
      expect(scanPrompt).toContain(se.id);
      expect(answerPrompt).toContain(se.id);
    }
  });

  it("sends the question bank's answer clauses to neither path", () => {
    // Closed road (2026-08-09 ruling). The clause reaches the model only
    // through the student's fuller answer — never as prompt text, where it
    // would read as a threshold. Same channel as the sub-element definitions
    // below, and that road has the measured collapse.
    const pack2 = getContentPack("A1")!;
    const clauses = Object.values(pack2.questions.sets)
      .flat()
      .flatMap((q) => [q.in_answer_en, q.in_answer_zh]);
    expect(clauses.length).toBe(68);
    const leaked = clauses.filter(
      (c) => scanPrompt.includes(c) || answerPrompt.includes(c)
    );
    expect(leaked, "an answer clause leaked into a prompt").toEqual([]);
  });

  it("sends sub-element DEFINITIONS to neither path", () => {
    // Closed road. label_en is the student-facing name of a half; note is its
    // rubric definition. Both read as thresholds when they land in a prompt.
    const leaked: string[] = [];
    for (const se of subElements) {
      for (const prose of [se.label_en, se.note].filter(Boolean) as string[]) {
        if (scanPrompt.includes(prose)) leaked.push(`scan: ${se.id} — ${prose}`);
        if (answerPrompt.includes(prose)) leaked.push(`answer: ${se.id} — ${prose}`);
      }
    }
    expect(leaked, "sub-element definitions leaked into a prompt").toEqual([]);
  });
});

/**
 * T1 acceptance 1: the teacher ANSWER judgment does not move when the hint is
 * added. The hint is a second call made after the verdict, and the order rests
 * "no battle for the hint" on this: the judge's system prompt, its user prompt,
 * its schema and its cache key are byte-identical before and after T1 steps
 * 1–4. Pinned at 1b4c48c (step 0 landed, steps 1–4 not yet written), from the
 * real builders. Item 6 of step 0 (the Chinese question text) cannot move any
 * of these: the judge reads the English stem only and the key does not carry
 * display text.
 *
 * Re-pinned in fix round 2 (item 10): the seven English stems were rewritten
 * (docs/copy_batches_en.md, teacher pack) and the pack version went 3 -> 4 so
 * that no verdict cached under the old stems is served. The system prompts did
 * not move (the stem is in the user message); every cache key did (the key
 * carries the version, not the stem). The stems themselves are now pinned too.
 * Evidence: the teacher answer battle in docs/fixround2_battles.md.
 *
 * Re-pinned again for T1 addendum 4 §1b (a school grade counts for age): the
 * age and majority criteria changed, so those two system prompts moved; the
 * version went 4 -> 5, so every cache key moved; no stem moved. Evidence: the
 * teacher battles (both families) in docs/t1_battles.md.
 */
describe("T1 pin: the teacher answer judgment, byte for byte", () => {
  const PINS: Record<string, { system: string; key: string }> = {
    "task:xcl-g9-lighting.name": { system: "c808409e7141cd5b05fcb9d7d0732d1641021e342e7481c16998079c095609dd", key: "13100fb33ad215c31c63b1aab725a25e1a78374f4f5cf0ab4b453db675379914" },
    "task:xcl-g9-lighting.age": { system: "fccd1e6c4c2ae6805f409eaeea45a1ea6a5915a3631ff8474d99b6d2137436bf", key: "79bfd85de3969adbd333834f1d924063e2a27c0a4794a41e574892ca949d479d" },
    "task:xcl-g9-lighting.bio": { system: "e219ceb64450cf9eb4a7565a257f89b103e7e6e7f9df743685189f3436d38f64", key: "125ec3d27f8cccd48f185712e6ac28d383cb7a0633128a33cb336b5f5b46f908" },
    "task:xcl-g9-lighting.tasks": { system: "9aa5bab08a43f306776fd048fe39177a6355f9f82f589ebb76a0644bcfc40843", key: "706773b92594abdaa7d7d174faafe5707a40b6cf48d5f4533d6b7acbeb56d1e4" },
    "task:xcl-g9-lighting.characteristics": { system: "0e81ded3c07b25da04c3a19dcee2b04d17292c104b8f35d4a9388a755dcb3e23", key: "abc48cfcf6868c6fb13ffbe2b2a7c4dbae570aafcab5ddb35520e1be978ac2de" },
    "task:xcl-g9-lighting.quote": { system: "f372592f9fe5b2928b236e2f8a6f9c5806b3c9d8477c6c3929d13c94f31de12c", key: "fa7dcb2e7cbeb42e33a83c423fdd143c9724e733a639dc6dcb2a7a911758c1df" },
    "task:xcl-g9-lighting.majority": { system: "bfce33bcae7ef0def6ef09e3c0ca38e268875f6b4c2ff878337cbd52e307eac5", key: "57393e9febb1de02459a070f2ab4397d43e5cae9fb28eb3bec8364fac4013b4c" },
  };
  // The stem each item's judge reads (buildTeacherAnswerUserPrompt(item.question.en, …)).
  // The pins above cannot see it (the user-prompt pin uses a placeholder stem),
  // and in fix round 2 a stem rewrite was nearly filed as display copy. A stem
  // change is a judgment change and needs the teacher answer battle.
  const STEMS: Record<string, string> = {
    "task:xcl-g9-lighting.name": "72f724ac97f005601a29596fd91704dbaf3c668f7a65956db23154285d276a98",
    "task:xcl-g9-lighting.age": "95bf9087520f1b72d089bb1937871d50a912acec30308e72756aa6e30b31c99a",
    "task:xcl-g9-lighting.bio": "44dc9d8b1325366e92616da50ed605b10c535c6f1ec413919da52e05dfaddc53",
    "task:xcl-g9-lighting.tasks": "460211992ba502e8ce4dc6bc771623fbb70c1a19d5f5d339293b2dfa29497d69",
    "task:xcl-g9-lighting.characteristics": "d34fc84793d2db136504dbb133073ff53d540774b2f433c6c51fedfff1c1c529",
    "task:xcl-g9-lighting.quote": "d15b3d9f4c6f7e8665ed669c80c699a1ea0917c9c5771c5be0124160709af0c3",
    "task:xcl-g9-lighting.majority": "cd5ba0f1ad2f206bb4abfd19d8f4e09c26f64812274fc16162ac20073ec799c3",
  };
  const USER = "2deebb0fe34d03561fc9e4e1832e15a6ec2a692223d2fcccc71274897c4fdd12";
  const SCHEMA = "8636f58cb74b72721fb348fbe06a75df442e60680a5d358854ea111c3af4d126";

  const sha = (s: string) => createHash("sha256").update(s, "utf8").digest("hex");
  const teacher = getTeacherPack("xcl-g9-lighting", "A1")!;
  const pinEnv = () => {
    process.env.ANALYSIS_MODEL = "claude-sonnet-5";
    delete process.env.ANALYSIS_EFFORT;
  };

  it("every machine item's system prompt and cache key, the user prompt and the schema", () => {
    pinEnv();
    const ids = teacher.display.items.filter((i) => i.machine).map((i) => i.id);
    expect(ids).toEqual(Object.keys(PINS));
    for (const id of ids) {
      expect(sha(buildTeacherAnswerSystemPrompt(teacher, id)), `${id} system prompt`).toBe(PINS[id].system);
      expect(teacherAnswerCacheKey(teacher, id, "PIN ANSWER", "PIN DRAFT"), `${id} cache key`).toBe(PINS[id].key);
    }
    for (const id of ids) {
      const item = teacher.display.items.find((i) => i.id === id)!;
      expect(sha(item.question!.en), `${id} stem the judge reads`).toBe(STEMS[id]);
    }
    expect(sha(buildTeacherAnswerUserPrompt("PIN STEM", "PIN ANSWER", "PIN DRAFT"))).toBe(USER);
    expect(sha(JSON.stringify(buildTeacherAnswerJsonSchema()))).toBe(SCHEMA);
  });

  it("the pin bites: a one-word change to a criterion, or another model, moves it", () => {
    pinEnv();
    const id = "task:xcl-g9-lighting.tasks";
    const edited = { ...teacher, judge: { ...teacher.judge, criteria: { ...teacher.judge.criteria, tasks: teacher.judge.criteria.tasks + " " } } };
    expect(sha(buildTeacherAnswerSystemPrompt(edited, id))).not.toBe(PINS[id].system);
    expect(teacherAnswerCacheKey(edited, id, "PIN ANSWER", "PIN DRAFT")).not.toBe(PINS[id].key);
    process.env.ANALYSIS_MODEL = "another-model";
    expect(teacherAnswerCacheKey(teacher, id, "PIN ANSWER", "PIN DRAFT")).not.toBe(PINS[id].key);
    pinEnv();
  });
});

/**
 * A2 code order, item 11: the official hint call (lib/ai/answer-hint.ts). Its
 * system prompt is the judge's reading surface — the order gave it word for
 * word, and a change to one word is a rerun of the A2 answer family. Pinned
 * from the real builders: the system prompt, the user prompt for one fixed
 * synthetic question with an earlier answer, and the schema for two parts.
 * The A1 judgment's prompts and schemas above do not move.
 */
describe("item 11 pin: the official hint call, byte for byte", () => {
  const SYSTEM = "08f71643ef30b89e89f1bed1a6bd098f0d1a10bff761fc989180a7277e8cbce5";
  const USER = "aa425305e725c9c3c4c3b87252da2c7c32a1a914987cadddb1088422668fbc60";
  const SCHEMA = "5822417670e1d9621b0b5403a9d8da1d5aa45971c0c6234b937e7c605f03af6d";
  const sha = (s: string) => createHash("sha256").update(s, "utf8").digest("hex");
  const user = (stem = "PIN STEM") =>
    buildAnswerHintUserPrompt(stem, "PIN CLAUSE: PIN PART ONE, PIN PART TWO.", ["PIN PART ONE", "PIN PART TWO"],
      [{ question: "PIN EARLIER STEM", text: "PIN EARLIER ANSWER" }, { question: stem, text: "PIN ANSWER" }], "PIN DRAFT");

  it("the system prompt, a fixed user prompt and the schema", () => {
    expect(sha(buildAnswerHintSystemPrompt())).toBe(SYSTEM);
    expect(sha(user())).toBe(USER);
    expect(sha(JSON.stringify(buildAnswerHintJsonSchema(2)))).toBe(SCHEMA);
  });

  it("the user prompt pin bites: another stem moves it", () => {
    expect(sha(user("PIN STEM."))).not.toBe(USER);
  });
});

/**
 * A2 content order, section 3.3: what reaches the model on A2, from the real
 * builders. The seven sub-element ids are there (the answer path carries them
 * in each checkpoint's sub block, never in its system prompt); no sub-element
 * label or note and none of the 21 questions' clauses are. The two system
 * prompts and the scan schema are pinned byte for byte at the values the
 * order gives (landing/registry_patch.md section 4): a change to any judgment
 * input on A2 moves them, and is a rerun of the A2 families.
 */
describe("A2: what reaches the model", () => {
  const SCAN_SYSTEM = "043a7bc3beebbd0f21fc18dd4259b10bfc2c66242fd60d4d07058367293c81c7";
  const ANSWER_SYSTEM = "c833e78c75ab5a027a7285803fa8e45be6f153c0051b4b58750567e1a8957339";
  const SCAN_SCHEMA = "e8de832cb377278aa67d66a49d786b7f9e88a9aa5e2e50ca1a7ba401e10c6c69";
  const sha = (x: string) => createHash("sha256").update(x, "utf8").digest("hex");
  const a2 = getContentPack("A2")!;
  const scanA2 = buildSystemPrompt(a2.criterion);
  const answerSystemA2 = buildAnswerSystemPrompt(a2.criterion);
  const subBlocksA2 = a2.criterion.checkpoints.map((c) => buildAnswerSubBlock(c)).join("\n");
  const subsA2 = a2.criterion.checkpoints.flatMap((c) => c.sub_elements ?? []);

  it("sends the seven sub-element ids to both paths, the answer path only in its sub blocks", () => {
    expect(subsA2.length).toBe(7);
    for (const se of subsA2) {
      expect(scanA2).toContain(se.id);
      expect(subBlocksA2).toContain(se.id);
      expect(answerSystemA2).not.toContain(se.id);
    }
  });

  it("sends no sub-element label or note to either path", () => {
    const leaked: string[] = [];
    for (const se of subsA2) {
      for (const prose of [se.label_en, se.label_zh, se.note].filter(Boolean) as string[]) {
        if (scanA2.includes(prose)) leaked.push(`scan: ${se.id} — ${prose}`);
        if (answerSystemA2.includes(prose) || subBlocksA2.includes(prose)) leaked.push(`answer: ${se.id} — ${prose}`);
      }
    }
    expect(leaked).toEqual([]);
  });

  it("sends none of the 21 questions' clauses to either path", () => {
    const clauses = Object.values(a2.questions.sets).flat().flatMap((q) => [q.in_answer_en, q.in_answer_zh]);
    expect(clauses.length).toBe(42);
    const leaked = clauses.filter((c) => scanA2.includes(c) || answerSystemA2.includes(c) || subBlocksA2.includes(c));
    expect(leaked).toEqual([]);
  });

  it("the scan and answer system prompts and the scan schema, byte for byte", () => {
    expect(sha(scanA2)).toBe(SCAN_SYSTEM);
    expect(sha(answerSystemA2)).toBe(ANSWER_SYSTEM);
    expect(sha(JSON.stringify(buildVerdictJsonSchema(a2.criterion)))).toBe(SCAN_SCHEMA);
  });

  it("the pin bites: one character of the English subtitle moves both system prompts", () => {
    const edited = structuredClone(a2.criterion);
    edited.display.subtitle_en = edited.display.subtitle_en + " ";
    expect(sha(buildSystemPrompt(edited))).not.toBe(SCAN_SYSTEM);
    expect(sha(buildAnswerSystemPrompt(edited))).not.toBe(ANSWER_SYSTEM);
  });
});

describe("A3: what reaches the model", () => {
  const SCAN_SYSTEM = "24aa4b0797db267290fd38838f16c33f1bc2fa7e3ef4776efe7f8293d0463547";
  const ANSWER_SYSTEM = "68f480293b44304dcdacd5b1326b3146fcf2f65d4d7e8f7a6136b2d09cf5c58a";
  const SCAN_SCHEMA = "ec3c21e8950574d30a95e326eb9df88aa947db32447737285fd23a1dcd4f64d2";
  const sha = (x: string) => createHash("sha256").update(x, "utf8").digest("hex");
  const a3 = getContentPack("A3")!;
  const scanA3 = buildSystemPrompt(a3.criterion);
  const answerSystemA3 = buildAnswerSystemPrompt(a3.criterion);
  const subBlocksA3 = a3.criterion.checkpoints.map((c) => buildAnswerSubBlock(c)).join("\n");
  const subsA3 = a3.criterion.checkpoints.flatMap((c) => c.sub_elements ?? []);

  it("sends the five sub-element ids to both paths, the answer path only in its sub blocks", () => {
    expect(subsA3.length).toBe(5);
    for (const se of subsA3) {
      expect(scanA3).toContain(se.id);
      expect(subBlocksA3).toContain(se.id);
      expect(answerSystemA3).not.toContain(se.id);
    }
  });

  it("sends no sub-element label or note to either path", () => {
    // Byte-level, not substring: "two existing products" is both the products
    // dot's label and a phrase of that row's definition, so a substring test
    // cannot tell a leak from a coincidence. Every label and note replaced by a
    // sentinel must leave both paths' prompts byte for byte the same.
    const blind = structuredClone(a3.criterion);
    for (const c of blind.checkpoints) {
      for (const se of c.sub_elements ?? []) {
        se.label_en = "§LABEL_EN§";
        se.label_zh = "§LABEL_ZH§";
        if (se.note) se.note = "§NOTE§";
      }
    }
    expect(buildSystemPrompt(blind)).toBe(scanA3);
    expect(buildAnswerSystemPrompt(blind)).toBe(answerSystemA3);
    expect(blind.checkpoints.map((c) => buildAnswerSubBlock(c)).join("\n")).toBe(subBlocksA3);
  });

  it("sends none of the 15 questions' clauses to either path", () => {
    const clauses = Object.values(a3.questions.sets).flat().flatMap((q) => [q.in_answer_en, q.in_answer_zh]);
    expect(clauses.length).toBe(30);
    const leaked = clauses.filter((c) => scanA3.includes(c) || answerSystemA3.includes(c) || subBlocksA3.includes(c));
    expect(leaked).toEqual([]);
  });

  it("the scan and answer system prompts and the scan schema, byte for byte", () => {
    expect(sha(scanA3)).toBe(SCAN_SYSTEM);
    expect(sha(answerSystemA3)).toBe(ANSWER_SYSTEM);
    expect(sha(JSON.stringify(buildVerdictJsonSchema(a3.criterion)))).toBe(SCAN_SCHEMA);
  });

  it("the pin bites: one character of the English subtitle moves both system prompts", () => {
    const edited = structuredClone(a3.criterion);
    edited.display.subtitle_en = edited.display.subtitle_en + " ";
    expect(sha(buildSystemPrompt(edited))).not.toBe(SCAN_SYSTEM);
    expect(sha(buildAnswerSystemPrompt(edited))).not.toBe(ANSWER_SYSTEM);
  });
});

describe("A4: what reaches the model", () => {
  const SCAN_SYSTEM = "b6ade6c39ddb6ada6fd2546b6e2f33c03368e55c2a24dadc825e475728408050";
  const ANSWER_SYSTEM = "636392897e4ac6879d839d5a8a38ba85fe2efbe087a7c915c06132adbd76ea37";
  const SCAN_SCHEMA = "b3979d101beff27f1d6d75c94bfa7d5e9ee96af9bd24f037c7ad0eb1d147ebdf";
  const sha = (x: string) => createHash("sha256").update(x, "utf8").digest("hex");
  const a4 = getContentPack("A4")!;
  const scanA4 = buildSystemPrompt(a4.criterion);
  const answerSystemA4 = buildAnswerSystemPrompt(a4.criterion);
  const subBlocksA4 = a4.criterion.checkpoints.map((c) => buildAnswerSubBlock(c)).join("\n");
  const subsA4 = a4.criterion.checkpoints.flatMap((c) => c.sub_elements ?? []);

  it("sends the four sub-element ids to both paths, the answer path only in its sub blocks", () => {
    expect(subsA4.length).toBe(4);
    for (const se of subsA4) {
      expect(scanA4).toContain(se.id);
      expect(subBlocksA4).toContain(se.id);
      expect(answerSystemA4).not.toContain(se.id);
    }
  });

  it("sends no sub-element label or note to either path", () => {
    // Byte-level, not substring: a label can also be a phrase of its row's
    // definition (A3 found one), so a substring test cannot tell a leak from a
    // coincidence. Every label and note replaced by a
    // sentinel must leave both paths' prompts byte for byte the same.
    const blind = structuredClone(a4.criterion);
    for (const c of blind.checkpoints) {
      for (const se of c.sub_elements ?? []) {
        se.label_en = "§LABEL_EN§";
        se.label_zh = "§LABEL_ZH§";
        if (se.note) se.note = "§NOTE§";
      }
    }
    expect(buildSystemPrompt(blind)).toBe(scanA4);
    expect(buildAnswerSystemPrompt(blind)).toBe(answerSystemA4);
    expect(blind.checkpoints.map((c) => buildAnswerSubBlock(c)).join("\n")).toBe(subBlocksA4);
  });

  it("sends none of the 12 questions' clauses to either path", () => {
    const clauses = Object.values(a4.questions.sets).flat().flatMap((q) => [q.in_answer_en, q.in_answer_zh]);
    expect(clauses.length).toBe(24);
    const leaked = clauses.filter((c) => scanA4.includes(c) || answerSystemA4.includes(c) || subBlocksA4.includes(c));
    expect(leaked).toEqual([]);
  });

  it("the scan and answer system prompts and the scan schema, byte for byte", () => {
    expect(sha(scanA4)).toBe(SCAN_SYSTEM);
    expect(sha(answerSystemA4)).toBe(ANSWER_SYSTEM);
    expect(sha(JSON.stringify(buildVerdictJsonSchema(a4.criterion)))).toBe(SCAN_SCHEMA);
  });

  it("the pin bites: one character of the English subtitle moves both system prompts", () => {
    const edited = structuredClone(a4.criterion);
    edited.display.subtitle_en = edited.display.subtitle_en + " ";
    expect(sha(buildSystemPrompt(edited))).not.toBe(SCAN_SYSTEM);
    expect(sha(buildAnswerSystemPrompt(edited))).not.toBe(ANSWER_SYSTEM);
  });
});

describe("B1: what reaches the model", () => {
  const SCAN_SYSTEM = "5b1cd9600b13c9747406b6e87aeb632fa454cdc6f0b5aaae5f8dc1641042a4d5";
  const ANSWER_SYSTEM = "fc4b0f26ea46a5a65845650275a8ffb0e8021355dcf0c70fdbbd8340f842e6ba";
  const SCAN_SCHEMA = "0c0d6ce4116c1ee499001038a522ff022ea02a08159473b26116af871e7288ec";
  const sha = (x: string) => createHash("sha256").update(x, "utf8").digest("hex");
  const b1 = getContentPack("B1")!;
  const scanB1 = buildSystemPrompt(b1.criterion);
  const answerSystemB1 = buildAnswerSystemPrompt(b1.criterion);
  const subBlocksB1 = b1.criterion.checkpoints.map((c) => buildAnswerSubBlock(c)).join("\n");
  const subsB1 = b1.criterion.checkpoints.flatMap((c) => c.sub_elements ?? []);

  it("sends the three sub-element ids to both paths, the answer path only in its sub blocks", () => {
    expect(subsB1.length).toBe(3);
    for (const se of subsB1) {
      expect(scanB1).toContain(se.id);
      expect(subBlocksB1).toContain(se.id);
      expect(answerSystemB1).not.toContain(se.id);
    }
  });

  it("sends no sub-element label or note to either path", () => {
    // Byte-level, not substring: a label can also be a phrase of its row's
    // definition (A3 found one), so a substring test cannot tell a leak from a
    // coincidence. Every label and note replaced by a
    // sentinel must leave both paths' prompts byte for byte the same.
    const blind = structuredClone(b1.criterion);
    for (const c of blind.checkpoints) {
      for (const se of c.sub_elements ?? []) {
        se.label_en = "§LABEL_EN§";
        se.label_zh = "§LABEL_ZH§";
        if (se.note) se.note = "§NOTE§";
      }
    }
    expect(buildSystemPrompt(blind)).toBe(scanB1);
    expect(buildAnswerSystemPrompt(blind)).toBe(answerSystemB1);
    expect(blind.checkpoints.map((c) => buildAnswerSubBlock(c)).join("\n")).toBe(subBlocksB1);
  });

  it("sends none of the 9 questions' clauses to either path", () => {
    const clauses = Object.values(b1.questions.sets).flat().flatMap((q) => [q.in_answer_en, q.in_answer_zh]);
    expect(clauses.length).toBe(18);
    const leaked = clauses.filter((c) => scanB1.includes(c) || answerSystemB1.includes(c) || subBlocksB1.includes(c));
    expect(leaked).toEqual([]);
  });

  it("the scan and answer system prompts and the scan schema, byte for byte", () => {
    expect(sha(scanB1)).toBe(SCAN_SYSTEM);
    expect(sha(answerSystemB1)).toBe(ANSWER_SYSTEM);
    expect(sha(JSON.stringify(buildVerdictJsonSchema(b1.criterion)))).toBe(SCAN_SCHEMA);
  });

  it("the pin bites: one character of the English subtitle moves both system prompts", () => {
    const edited = structuredClone(b1.criterion);
    edited.display.subtitle_en = edited.display.subtitle_en + " ";
    expect(sha(buildSystemPrompt(edited))).not.toBe(SCAN_SYSTEM);
    expect(sha(buildAnswerSystemPrompt(edited))).not.toBe(ANSWER_SYSTEM);
  });
});

describe("B2: what reaches the model", () => {
  const SCAN_SYSTEM = "ae99784d4ba81e9192b7833de752ebd0533f1d28b82e0886c253e9cffc8c5c32";
  const ANSWER_SYSTEM = "6ed8078772eef0dc63bcde84bb1ed57e75529d518c62b8addfd16f669c4c6ef4";
  const SCAN_SCHEMA = "db2884bb1c548c1962f69d9753bc32011619c1c87035e872e785a8b52e761749";
  const sha = (x: string) => createHash("sha256").update(x, "utf8").digest("hex");
  const b2 = getContentPack("B2")!;
  const scanB2 = buildSystemPrompt(b2.criterion);
  const answerSystemB2 = buildAnswerSystemPrompt(b2.criterion);
  const subBlocksB2 = b2.criterion.checkpoints.map((c) => buildAnswerSubBlock(c)).join("\n");
  const subsB2 = b2.criterion.checkpoints.flatMap((c) => c.sub_elements ?? []);

  it("sends the three sub-element ids to both paths, the answer path only in its sub blocks", () => {
    expect(subsB2.length).toBe(3);
    for (const se of subsB2) {
      expect(scanB2).toContain(se.id);
      expect(subBlocksB2).toContain(se.id);
      expect(answerSystemB2).not.toContain(se.id);
    }
  });

  it("sends no sub-element label or note to either path", () => {
    // Byte-level, not substring: a label can also be a phrase of its row's
    // definition (A3 found one), so a substring test cannot tell a leak from a
    // coincidence. Every label and note replaced by a
    // sentinel must leave both paths' prompts byte for byte the same.
    const blind = structuredClone(b2.criterion);
    for (const c of blind.checkpoints) {
      for (const se of c.sub_elements ?? []) {
        se.label_en = "§LABEL_EN§";
        se.label_zh = "§LABEL_ZH§";
        if (se.note) se.note = "§NOTE§";
      }
    }
    expect(buildSystemPrompt(blind)).toBe(scanB2);
    expect(buildAnswerSystemPrompt(blind)).toBe(answerSystemB2);
    expect(blind.checkpoints.map((c) => buildAnswerSubBlock(c)).join("\n")).toBe(subBlocksB2);
  });

  it("sends none of the 9 questions' clauses to either path", () => {
    const clauses = Object.values(b2.questions.sets).flat().flatMap((q) => [q.in_answer_en, q.in_answer_zh]);
    expect(clauses.length).toBe(18);
    const leaked = clauses.filter((c) => scanB2.includes(c) || answerSystemB2.includes(c) || subBlocksB2.includes(c));
    expect(leaked).toEqual([]);
  });

  it("the scan and answer system prompts and the scan schema, byte for byte", () => {
    expect(sha(scanB2)).toBe(SCAN_SYSTEM);
    expect(sha(answerSystemB2)).toBe(ANSWER_SYSTEM);
    expect(sha(JSON.stringify(buildVerdictJsonSchema(b2.criterion)))).toBe(SCAN_SCHEMA);
  });

  it("the pin bites: one character of the English subtitle moves both system prompts", () => {
    const edited = structuredClone(b2.criterion);
    edited.display.subtitle_en = edited.display.subtitle_en + " ";
    expect(sha(buildSystemPrompt(edited))).not.toBe(SCAN_SYSTEM);
    expect(sha(buildAnswerSystemPrompt(edited))).not.toBe(ANSWER_SYSTEM);
  });
});

describe("B3: what reaches the model", () => {
  const SCAN_SYSTEM = "2f1417b21eb6e005e160fd9ee00118b92e4a84c511fbbde89f9c7e51daca15f8";
  const ANSWER_SYSTEM = "7821f6feb63d52b7d6269aee6eca98d3174cdd36b0e985f363b570bf21d09ee8";
  const SCAN_SCHEMA = "19a6b14d2842ed87e6f3ba5894c9b2a970af44b1a0288e05eff02a58a1cd5987";
  const sha = (x: string) => createHash("sha256").update(x, "utf8").digest("hex");
  const b3 = getContentPack("B3")!;
  const scanB3 = buildSystemPrompt(b3.criterion);
  const answerSystemB3 = buildAnswerSystemPrompt(b3.criterion);
  const subBlocksB3 = b3.criterion.checkpoints.map((c) => buildAnswerSubBlock(c)).join("\n");
  const subsB3 = b3.criterion.checkpoints.flatMap((c) => c.sub_elements ?? []);

  it("sends the four sub-element ids to both paths, the answer path only in its sub blocks", () => {
    expect(subsB3.length).toBe(4);
    for (const se of subsB3) {
      expect(scanB3).toContain(se.id);
      expect(subBlocksB3).toContain(se.id);
      expect(answerSystemB3).not.toContain(se.id);
    }
  });

  it("sends no sub-element label or note to either path", () => {
    // Byte-level, not substring: a label can also be a phrase of its row's
    // definition (A3 found one), so a substring test cannot tell a leak from a
    // coincidence. Every label and note replaced by a
    // sentinel must leave both paths' prompts byte for byte the same.
    const blind = structuredClone(b3.criterion);
    for (const c of blind.checkpoints) {
      for (const se of c.sub_elements ?? []) {
        se.label_en = "§LABEL_EN§";
        se.label_zh = "§LABEL_ZH§";
        if (se.note) se.note = "§NOTE§";
      }
    }
    expect(buildSystemPrompt(blind)).toBe(scanB3);
    expect(buildAnswerSystemPrompt(blind)).toBe(answerSystemB3);
    expect(blind.checkpoints.map((c) => buildAnswerSubBlock(c)).join("\n")).toBe(subBlocksB3);
  });

  it("sends none of the 12 questions' clauses to either path", () => {
    const clauses = Object.values(b3.questions.sets).flat().flatMap((q) => [q.in_answer_en, q.in_answer_zh]);
    expect(clauses.length).toBe(24);
    const leaked = clauses.filter((c) => scanB3.includes(c) || answerSystemB3.includes(c) || subBlocksB3.includes(c));
    expect(leaked).toEqual([]);
  });

  it("the scan and answer system prompts and the scan schema, byte for byte", () => {
    expect(sha(scanB3)).toBe(SCAN_SYSTEM);
    expect(sha(answerSystemB3)).toBe(ANSWER_SYSTEM);
    expect(sha(JSON.stringify(buildVerdictJsonSchema(b3.criterion)))).toBe(SCAN_SCHEMA);
  });

  it("the pin bites: one character of the English subtitle moves both system prompts", () => {
    const edited = structuredClone(b3.criterion);
    edited.display.subtitle_en = edited.display.subtitle_en + " ";
    expect(sha(buildSystemPrompt(edited))).not.toBe(SCAN_SYSTEM);
    expect(sha(buildAnswerSystemPrompt(edited))).not.toBe(ANSWER_SYSTEM);
  });
});

describe("B4: what reaches the model", () => {
  const SCAN_SYSTEM = "57169b563ccdc3ccefbf21f37fc0728b6e70a1b32ff197fd55566450e1a705d1";
  const ANSWER_SYSTEM = "0405c362020dfc4b972b15b4dd28b8b32dec4b59ee7a6df5c661c81f9d47b163";
  const SCAN_SCHEMA = "050758c34b86511f0b3ea976ee3b84fc72f7cd45813fcaa4bbc8809c71b7210e";
  const sha = (x: string) => createHash("sha256").update(x, "utf8").digest("hex");
  const b4 = getContentPack("B4")!;
  const scanB4 = buildSystemPrompt(b4.criterion);
  const answerSystemB4 = buildAnswerSystemPrompt(b4.criterion);
  const subBlocksB4 = b4.criterion.checkpoints.map((c) => buildAnswerSubBlock(c)).join("\n");
  const subsB4 = b4.criterion.checkpoints.flatMap((c) => c.sub_elements ?? []);

  it("sends the two sub-element ids to both paths, the answer path only in its sub blocks", () => {
    expect(subsB4.length).toBe(2);
    for (const se of subsB4) {
      expect(scanB4).toContain(se.id);
      expect(subBlocksB4).toContain(se.id);
      expect(answerSystemB4).not.toContain(se.id);
    }
  });

  it("sends no sub-element label or note to either path", () => {
    // Byte-level, not substring: a label can also be a phrase of its row's
    // definition (A3 found one), so a substring test cannot tell a leak from a
    // coincidence. Every label and note replaced by a
    // sentinel must leave both paths' prompts byte for byte the same.
    const blind = structuredClone(b4.criterion);
    for (const c of blind.checkpoints) {
      for (const se of c.sub_elements ?? []) {
        se.label_en = "§LABEL_EN§";
        se.label_zh = "§LABEL_ZH§";
        if (se.note) se.note = "§NOTE§";
      }
    }
    expect(buildSystemPrompt(blind)).toBe(scanB4);
    expect(buildAnswerSystemPrompt(blind)).toBe(answerSystemB4);
    expect(blind.checkpoints.map((c) => buildAnswerSubBlock(c)).join("\n")).toBe(subBlocksB4);
  });

  it("sends none of the 6 questions' clauses to either path", () => {
    const clauses = Object.values(b4.questions.sets).flat().flatMap((q) => [q.in_answer_en, q.in_answer_zh]);
    expect(clauses.length).toBe(12);
    const leaked = clauses.filter((c) => scanB4.includes(c) || answerSystemB4.includes(c) || subBlocksB4.includes(c));
    expect(leaked).toEqual([]);
  });

  it("the scan and answer system prompts and the scan schema, byte for byte", () => {
    expect(sha(scanB4)).toBe(SCAN_SYSTEM);
    expect(sha(answerSystemB4)).toBe(ANSWER_SYSTEM);
    expect(sha(JSON.stringify(buildVerdictJsonSchema(b4.criterion)))).toBe(SCAN_SCHEMA);
  });

  it("the pin bites: one character of the English subtitle moves both system prompts", () => {
    const edited = structuredClone(b4.criterion);
    edited.display.subtitle_en = edited.display.subtitle_en + " ";
    expect(sha(buildSystemPrompt(edited))).not.toBe(SCAN_SYSTEM);
    expect(sha(buildAnswerSystemPrompt(edited))).not.toBe(ANSWER_SYSTEM);
  });
});

describe("C1: what reaches the model", () => {
  const SCAN_SYSTEM = "4f9758f635955e14b9d9d2e5b1ed7e66dc0a7e66fad2c6587ba06e752fc949bf";
  const ANSWER_SYSTEM = "ac7869c012fe089667d7470f80ed62837d8a4d07af75148b8c79cdcafecadbfb";
  const SCAN_SCHEMA = "b4d93dbdac8dd6c651890cddc21afab1c87c6ca15ccecc0cdc4088c32edb2c5c";
  const sha = (x: string) => createHash("sha256").update(x, "utf8").digest("hex");
  const c1 = getContentPack("C1")!;
  const scanC1 = buildSystemPrompt(c1.criterion);
  const answerSystemC1 = buildAnswerSystemPrompt(c1.criterion);
  const subBlocksC1 = c1.criterion.checkpoints.map((c) => buildAnswerSubBlock(c)).join("\n");
  const subsC1 = c1.criterion.checkpoints.flatMap((c) => c.sub_elements ?? []);

  it("sends the five sub-element ids to both paths, the answer path only in its sub blocks", () => {
    expect(subsC1.length).toBe(5);
    for (const se of subsC1) {
      expect(scanC1).toContain(se.id);
      expect(subBlocksC1).toContain(se.id);
      expect(answerSystemC1).not.toContain(se.id);
    }
  });

  it("sends no sub-element label or note to either path", () => {
    // Byte-level, not substring: a label can also be a phrase of its row's
    // definition (A3 found one), so a substring test cannot tell a leak from a
    // coincidence. Every label and note replaced by a
    // sentinel must leave both paths' prompts byte for byte the same.
    const blind = structuredClone(c1.criterion);
    for (const c of blind.checkpoints) {
      for (const se of c.sub_elements ?? []) {
        se.label_en = "§LABEL_EN§";
        se.label_zh = "§LABEL_ZH§";
        if (se.note) se.note = "§NOTE§";
      }
    }
    expect(buildSystemPrompt(blind)).toBe(scanC1);
    expect(buildAnswerSystemPrompt(blind)).toBe(answerSystemC1);
    expect(blind.checkpoints.map((c) => buildAnswerSubBlock(c)).join("\n")).toBe(subBlocksC1);
  });

  it("sends none of the 15 questions' clauses to either path", () => {
    const clauses = Object.values(c1.questions.sets).flat().flatMap((q) => [q.in_answer_en, q.in_answer_zh]);
    expect(clauses.length).toBe(30);
    const leaked = clauses.filter((c) => scanC1.includes(c) || answerSystemC1.includes(c) || subBlocksC1.includes(c));
    expect(leaked).toEqual([]);
  });

  it("the scan and answer system prompts and the scan schema, byte for byte", () => {
    expect(sha(scanC1)).toBe(SCAN_SYSTEM);
    expect(sha(answerSystemC1)).toBe(ANSWER_SYSTEM);
    expect(sha(JSON.stringify(buildVerdictJsonSchema(c1.criterion)))).toBe(SCAN_SCHEMA);
  });

  it("the pin bites: one character of the English subtitle moves both system prompts", () => {
    const edited = structuredClone(c1.criterion);
    edited.display.subtitle_en = edited.display.subtitle_en + " ";
    expect(sha(buildSystemPrompt(edited))).not.toBe(SCAN_SYSTEM);
    expect(sha(buildAnswerSystemPrompt(edited))).not.toBe(ANSWER_SYSTEM);
  });
});

describe("C4: what reaches the model", () => {
  const SCAN_SYSTEM = "7646ccfe147a9a0fc55118ed98c22158f2e103b2d02ad702a60357c82fb2e766";
  const ANSWER_SYSTEM = "4b822e608b964532499e5cc9fe8c58983d8cdfc62e67bd878f30b1205eaaf03a";
  const SCAN_SCHEMA = "7422b28f370b76e41b01b9e7dbc794d2154ffe429c5a74bf1e045be8e91fb660";
  const sha = (x: string) => createHash("sha256").update(x, "utf8").digest("hex");
  const c4 = getContentPack("C4")!;
  const scanC4 = buildSystemPrompt(c4.criterion);
  const answerSystemC4 = buildAnswerSystemPrompt(c4.criterion);
  const subBlocksC4 = c4.criterion.checkpoints.map((c) => buildAnswerSubBlock(c)).join("\n");
  const subsC4 = c4.criterion.checkpoints.flatMap((c) => c.sub_elements ?? []);

  it("sends the four sub-element ids to both paths, the answer path only in its sub blocks", () => {
    expect(subsC4.length).toBe(4);
    for (const se of subsC4) {
      expect(scanC4).toContain(se.id);
      expect(subBlocksC4).toContain(se.id);
      expect(answerSystemC4).not.toContain(se.id);
    }
  });

  it("sends no sub-element label or note to either path", () => {
    // Byte-level, not substring: a label can also be a phrase of its row's
    // definition (A3 found one), so a substring test cannot tell a leak from a
    // coincidence. Every label and note replaced by a
    // sentinel must leave both paths' prompts byte for byte the same.
    const blind = structuredClone(c4.criterion);
    for (const c of blind.checkpoints) {
      for (const se of c.sub_elements ?? []) {
        se.label_en = "§LABEL_EN§";
        se.label_zh = "§LABEL_ZH§";
        if (se.note) se.note = "§NOTE§";
      }
    }
    expect(buildSystemPrompt(blind)).toBe(scanC4);
    expect(buildAnswerSystemPrompt(blind)).toBe(answerSystemC4);
    expect(blind.checkpoints.map((c) => buildAnswerSubBlock(c)).join("\n")).toBe(subBlocksC4);
  });

  it("sends none of the 12 questions' clauses to either path", () => {
    const clauses = Object.values(c4.questions.sets).flat().flatMap((q) => [q.in_answer_en, q.in_answer_zh]);
    expect(clauses.length).toBe(24);
    const leaked = clauses.filter((c) => scanC4.includes(c) || answerSystemC4.includes(c) || subBlocksC4.includes(c));
    expect(leaked).toEqual([]);
  });

  it("the scan and answer system prompts and the scan schema, byte for byte", () => {
    expect(sha(scanC4)).toBe(SCAN_SYSTEM);
    expect(sha(answerSystemC4)).toBe(ANSWER_SYSTEM);
    expect(sha(JSON.stringify(buildVerdictJsonSchema(c4.criterion)))).toBe(SCAN_SCHEMA);
  });

  it("the pin bites: one character of the English subtitle moves both system prompts", () => {
    const edited = structuredClone(c4.criterion);
    edited.display.subtitle_en = edited.display.subtitle_en + " ";
    expect(sha(buildSystemPrompt(edited))).not.toBe(SCAN_SYSTEM);
    expect(sha(buildAnswerSystemPrompt(edited))).not.toBe(ANSWER_SYSTEM);
  });
});

describe("D1: what reaches the model", () => {
  const SCAN_SYSTEM = "c5cbd93365adeb3d4a93e90fc60006f21e840e1d36e3916823c4239d2d86ceef";
  const ANSWER_SYSTEM = "311f7cf8bd9fde26723a78b33644c21afc7f61cfde5d9a7d76ee11d4fa59a399";
  const SCAN_SCHEMA = "6f3958a547c56a50203e8ecb4e2e94cd0896dff18cc90c3d57ed4509f3091470";
  const sha = (x: string) => createHash("sha256").update(x, "utf8").digest("hex");
  const d1 = getContentPack("D1")!;
  const scanD1 = buildSystemPrompt(d1.criterion);
  const answerSystemD1 = buildAnswerSystemPrompt(d1.criterion);
  const subBlocksD1 = d1.criterion.checkpoints.map((c) => buildAnswerSubBlock(c)).join("\n");
  const subsD1 = d1.criterion.checkpoints.flatMap((c) => c.sub_elements ?? []);

  it("sends the three sub-element ids to both paths, the answer path only in its sub blocks", () => {
    expect(subsD1.length).toBe(3);
    for (const se of subsD1) {
      expect(scanD1).toContain(se.id);
      expect(subBlocksD1).toContain(se.id);
      expect(answerSystemD1).not.toContain(se.id);
    }
  });

  it("sends no sub-element label or note to either path", () => {
    // Byte-level, not substring: a label can also be a phrase of its row's
    // definition (A3 found one), so a substring test cannot tell a leak from a
    // coincidence. Every label and note replaced by a
    // sentinel must leave both paths' prompts byte for byte the same.
    const blind = structuredClone(d1.criterion);
    for (const c of blind.checkpoints) {
      for (const se of c.sub_elements ?? []) {
        se.label_en = "§LABEL_EN§";
        se.label_zh = "§LABEL_ZH§";
        if (se.note) se.note = "§NOTE§";
      }
    }
    expect(buildSystemPrompt(blind)).toBe(scanD1);
    expect(buildAnswerSystemPrompt(blind)).toBe(answerSystemD1);
    expect(blind.checkpoints.map((c) => buildAnswerSubBlock(c)).join("\n")).toBe(subBlocksD1);
  });

  it("sends none of the 9 questions' clauses to either path", () => {
    const clauses = Object.values(d1.questions.sets).flat().flatMap((q) => [q.in_answer_en, q.in_answer_zh]);
    expect(clauses.length).toBe(18);
    const leaked = clauses.filter((c) => scanD1.includes(c) || answerSystemD1.includes(c) || subBlocksD1.includes(c));
    expect(leaked).toEqual([]);
  });

  it("the scan and answer system prompts and the scan schema, byte for byte", () => {
    expect(sha(scanD1)).toBe(SCAN_SYSTEM);
    expect(sha(answerSystemD1)).toBe(ANSWER_SYSTEM);
    expect(sha(JSON.stringify(buildVerdictJsonSchema(d1.criterion)))).toBe(SCAN_SCHEMA);
  });

  it("the pin bites: one character of the English subtitle moves both system prompts", () => {
    const edited = structuredClone(d1.criterion);
    edited.display.subtitle_en = edited.display.subtitle_en + " ";
    expect(sha(buildSystemPrompt(edited))).not.toBe(SCAN_SYSTEM);
    expect(sha(buildAnswerSystemPrompt(edited))).not.toBe(ANSWER_SYSTEM);
  });
});

describe("D2: what reaches the model", () => {
  const SCAN_SYSTEM = "0930d1fde5e7ba7fce38e709357b96f26ed9d7b7bb5bfcaf4adb6ac7ea8d80d8";
  const ANSWER_SYSTEM = "dc9f6d1f7faeafd1e3e9b4b3fbc8a44fbd7664ac77822645b4731d89bfc8de18";
  const SCAN_SCHEMA = "b5eac0735272c7d00f802a6bf9558afc51689688ad97202d95d325b3d2073eb4";
  const sha = (x: string) => createHash("sha256").update(x, "utf8").digest("hex");
  const d2 = getContentPack("D2")!;
  const scanD2 = buildSystemPrompt(d2.criterion);
  const answerSystemD2 = buildAnswerSystemPrompt(d2.criterion);
  const subBlocksD2 = d2.criterion.checkpoints.map((c) => buildAnswerSubBlock(c)).join("\n");
  const subsD2 = d2.criterion.checkpoints.flatMap((c) => c.sub_elements ?? []);

  it("sends the three sub-element ids to both paths, the answer path only in its sub blocks", () => {
    expect(subsD2.length).toBe(3);
    for (const se of subsD2) {
      expect(scanD2).toContain(se.id);
      expect(subBlocksD2).toContain(se.id);
      expect(answerSystemD2).not.toContain(se.id);
    }
  });

  it("sends no sub-element label or note to either path", () => {
    // Byte-level, not substring: a label can also be a phrase of its row's
    // definition (A3 found one), so a substring test cannot tell a leak from a
    // coincidence. Every label and note replaced by a
    // sentinel must leave both paths' prompts byte for byte the same.
    const blind = structuredClone(d2.criterion);
    for (const c of blind.checkpoints) {
      for (const se of c.sub_elements ?? []) {
        se.label_en = "§LABEL_EN§";
        se.label_zh = "§LABEL_ZH§";
        if (se.note) se.note = "§NOTE§";
      }
    }
    expect(buildSystemPrompt(blind)).toBe(scanD2);
    expect(buildAnswerSystemPrompt(blind)).toBe(answerSystemD2);
    expect(blind.checkpoints.map((c) => buildAnswerSubBlock(c)).join("\n")).toBe(subBlocksD2);
  });

  it("sends none of the 9 questions' clauses to either path", () => {
    const clauses = Object.values(d2.questions.sets).flat().flatMap((q) => [q.in_answer_en, q.in_answer_zh]);
    expect(clauses.length).toBe(18);
    const leaked = clauses.filter((c) => scanD2.includes(c) || answerSystemD2.includes(c) || subBlocksD2.includes(c));
    expect(leaked).toEqual([]);
  });

  it("the scan and answer system prompts and the scan schema, byte for byte", () => {
    expect(sha(scanD2)).toBe(SCAN_SYSTEM);
    expect(sha(answerSystemD2)).toBe(ANSWER_SYSTEM);
    expect(sha(JSON.stringify(buildVerdictJsonSchema(d2.criterion)))).toBe(SCAN_SCHEMA);
  });

  it("the pin bites: one character of the English subtitle moves both system prompts", () => {
    const edited = structuredClone(d2.criterion);
    edited.display.subtitle_en = edited.display.subtitle_en + " ";
    expect(sha(buildSystemPrompt(edited))).not.toBe(SCAN_SYSTEM);
    expect(sha(buildAnswerSystemPrompt(edited))).not.toBe(ANSWER_SYSTEM);
  });
});

describe("D3: what reaches the model", () => {
  const SCAN_SYSTEM = "327cd20a598dfb3837f73ae5d0cc60d6b1f7acbe7a7b435a544cab5fa8ae340d";
  const ANSWER_SYSTEM = "3c116604806d58224e693a752b0230b831205ec5943e2b8a3fa65a60615b7320";
  const SCAN_SCHEMA = "23af9a6bae631e163cc5e4ae99e20953dd4706d608fa4a93e41e10678468629f";
  const sha = (x: string) => createHash("sha256").update(x, "utf8").digest("hex");
  const d3 = getContentPack("D3")!;
  const scanD3 = buildSystemPrompt(d3.criterion);
  const answerSystemD3 = buildAnswerSystemPrompt(d3.criterion);
  const subBlocksD3 = d3.criterion.checkpoints.map((c) => buildAnswerSubBlock(c)).join("\n");
  const subsD3 = d3.criterion.checkpoints.flatMap((c) => c.sub_elements ?? []);

  it("sends the two sub-element ids to both paths, the answer path only in its sub blocks", () => {
    expect(subsD3.length).toBe(2);
    for (const se of subsD3) {
      expect(scanD3).toContain(se.id);
      expect(subBlocksD3).toContain(se.id);
      expect(answerSystemD3).not.toContain(se.id);
    }
  });

  it("sends no sub-element label or note to either path", () => {
    // Byte-level, not substring: a label can also be a phrase of its row's
    // definition (A3 found one), so a substring test cannot tell a leak from a
    // coincidence. Every label and note replaced by a
    // sentinel must leave both paths' prompts byte for byte the same.
    const blind = structuredClone(d3.criterion);
    for (const c of blind.checkpoints) {
      for (const se of c.sub_elements ?? []) {
        se.label_en = "§LABEL_EN§";
        se.label_zh = "§LABEL_ZH§";
        if (se.note) se.note = "§NOTE§";
      }
    }
    expect(buildSystemPrompt(blind)).toBe(scanD3);
    expect(buildAnswerSystemPrompt(blind)).toBe(answerSystemD3);
    expect(blind.checkpoints.map((c) => buildAnswerSubBlock(c)).join("\n")).toBe(subBlocksD3);
  });

  it("sends none of the 6 questions' clauses to either path", () => {
    const clauses = Object.values(d3.questions.sets).flat().flatMap((q) => [q.in_answer_en, q.in_answer_zh]);
    expect(clauses.length).toBe(12);
    const leaked = clauses.filter((c) => scanD3.includes(c) || answerSystemD3.includes(c) || subBlocksD3.includes(c));
    expect(leaked).toEqual([]);
  });

  it("the scan and answer system prompts and the scan schema, byte for byte", () => {
    expect(sha(scanD3)).toBe(SCAN_SYSTEM);
    expect(sha(answerSystemD3)).toBe(ANSWER_SYSTEM);
    expect(sha(JSON.stringify(buildVerdictJsonSchema(d3.criterion)))).toBe(SCAN_SCHEMA);
  });

  it("the pin bites: one character of the English subtitle moves both system prompts", () => {
    const edited = structuredClone(d3.criterion);
    edited.display.subtitle_en = edited.display.subtitle_en + " ";
    expect(sha(buildSystemPrompt(edited))).not.toBe(SCAN_SYSTEM);
    expect(sha(buildAnswerSystemPrompt(edited))).not.toBe(ANSWER_SYSTEM);
  });
});

describe("D4: what reaches the model", () => {
  const SCAN_SYSTEM = "0613ccfb5cb564c8edf6a29d04e14cc784c4d6a7751e6a5aa393ca69a7d31862";
  const ANSWER_SYSTEM = "25a567abf4f5f54a2d5614e3bc812bce2924341c508bff1876deb63c1d1e1f4a";
  const SCAN_SCHEMA = "2cb32b5521f9581bdd18b0da3b719cc3aa46c84707f4d2737d1200b75bdb75d2";
  const sha = (x: string) => createHash("sha256").update(x, "utf8").digest("hex");
  const d4 = getContentPack("D4")!;
  const scanD4 = buildSystemPrompt(d4.criterion);
  const answerSystemD4 = buildAnswerSystemPrompt(d4.criterion);
  const subBlocksD4 = d4.criterion.checkpoints.map((c) => buildAnswerSubBlock(c)).join("\n");
  const subsD4 = d4.criterion.checkpoints.flatMap((c) => c.sub_elements ?? []);

  it("sends the three sub-element ids to both paths, the answer path only in its sub blocks", () => {
    expect(subsD4.length).toBe(3);
    for (const se of subsD4) {
      expect(scanD4).toContain(se.id);
      expect(subBlocksD4).toContain(se.id);
      expect(answerSystemD4).not.toContain(se.id);
    }
  });

  it("sends no sub-element label or note to either path", () => {
    // Byte-level, not substring: a label can also be a phrase of its row's
    // definition (A3 found one), so a substring test cannot tell a leak from a
    // coincidence. Every label and note replaced by a
    // sentinel must leave both paths' prompts byte for byte the same.
    const blind = structuredClone(d4.criterion);
    for (const c of blind.checkpoints) {
      for (const se of c.sub_elements ?? []) {
        se.label_en = "§LABEL_EN§";
        se.label_zh = "§LABEL_ZH§";
        if (se.note) se.note = "§NOTE§";
      }
    }
    expect(buildSystemPrompt(blind)).toBe(scanD4);
    expect(buildAnswerSystemPrompt(blind)).toBe(answerSystemD4);
    expect(blind.checkpoints.map((c) => buildAnswerSubBlock(c)).join("\n")).toBe(subBlocksD4);
  });

  it("sends none of the 9 questions' clauses to either path", () => {
    const clauses = Object.values(d4.questions.sets).flat().flatMap((q) => [q.in_answer_en, q.in_answer_zh]);
    expect(clauses.length).toBe(18);
    const leaked = clauses.filter((c) => scanD4.includes(c) || answerSystemD4.includes(c) || subBlocksD4.includes(c));
    expect(leaked).toEqual([]);
  });

  it("the scan and answer system prompts and the scan schema, byte for byte", () => {
    expect(sha(scanD4)).toBe(SCAN_SYSTEM);
    expect(sha(answerSystemD4)).toBe(ANSWER_SYSTEM);
    expect(sha(JSON.stringify(buildVerdictJsonSchema(d4.criterion)))).toBe(SCAN_SCHEMA);
  });

  it("the pin bites: one character of the English subtitle moves both system prompts", () => {
    const edited = structuredClone(d4.criterion);
    edited.display.subtitle_en = edited.display.subtitle_en + " ";
    expect(sha(buildSystemPrompt(edited))).not.toBe(SCAN_SYSTEM);
    expect(sha(buildAnswerSystemPrompt(edited))).not.toBe(ANSWER_SYSTEM);
  });
});
