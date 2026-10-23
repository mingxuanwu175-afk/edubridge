import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

/**
 * scripts/land-copy-batch.mjs, dry run only (A2 fix round 1, T1): every row of
 * copy batch 11, Chinese and English, must resolve to the file and path below,
 * a wrong row must stop the script, and one old→new pair must be declared
 * once, however many keys share it. Nothing is written to the content files:
 * the script runs without --write. The batch lands one item at a time, so a
 * key the batch adds is expected to be created only while it is still absent
 * from its file (`has` below reads the file as it is now).
 */

const SCRIPT = "scripts/land-copy-batch.mjs";
const tmp = mkdtempSync(join(tmpdir(), "land-copy-batch-"));

function run(args: string[]): { ok: boolean; out: string } {
  try {
    return { ok: true, out: execFileSync("node", [SCRIPT, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }) };
  } catch (e) {
    const err = e as { stdout?: string; stderr?: string };
    return { ok: false, out: `${err.stdout ?? ""}${err.stderr ?? ""}` };
  }
}

type PlanRow = { file: string; key: string; path: string; created: boolean; skipped: boolean };
function plan(lang: "zh" | "en", heading: string, extra: string[] = []): PlanRow[] {
  const out = join(tmp, `plan-${lang}-${Math.random().toString(36).slice(2)}.json`);
  const r = run([lang, heading, "--plan-json", out, ...extra]);
  expect(r.ok, r.out).toBe(true);
  return JSON.parse(readFileSync(out, "utf8")).rows;
}

const UI_NEW = [
  "submit.entry_note_answers_only",
  "submit.entry_note_open_only",
  "submit.entry_note_map_only",
  "submit.draft_hint_no_answers",
  "submit.answer_lit_parts",
  "submit.answers_note_plain",
  "fixnext.why_line_template",
  "fixnext.in_answer_line_template",
  "selector.chip_not_listed",
  "selector.no_pack_tag",
];
const DISPLAY_NEW = ["truncation_notice", "scanned_up_to", "draft_too_long", "pointer_notice", "parts_note", "zh_in_draft"];
const SUB = "checkpoints[primary].sub_elements[sub:primary.method]";
const ECHO = ["questions", "primary", "secondary", "purpose", "priority"].map((c) => `${c}.reason_codes.template_echo`);

/** Is this new key already in its file? Only the three shapes the batch adds. */
function has(file: string, path: string): boolean {
  const json = JSON.parse(readFileSync(file, "utf8"));
  if (file.startsWith("content/ui")) {
    const [block, key] = path.split(".");
    return json[block]?.[key] !== undefined;
  }
  if (path.startsWith("display.")) return json.display?.[path.slice("display.".length)] !== undefined;
  const primary = json.checkpoints.find((c: { id: string }) => c.id === "primary");
  const method = primary.sub_elements.find((s: { id: string }) => s.id === "sub:primary.method");
  return method[path.split(".").pop()!] !== undefined;
}

function expected(lang: "zh" | "en"): Array<[string, string, boolean]> {
  const ui = lang === "zh" ? "content/ui.zh.json" : "content/ui.json";
  const C = "content/criteria/A2.json";
  const F = "content/feedback/A2.json";
  const Q = "content/questions/A2.json";
  const q = (set: string, n: string, field: string): [string, string, boolean] => [Q, `sets.${set}[A2.${set}.${n}].${field}`, false];
  return [
    ...UI_NEW.map((k): [string, string, boolean] => [ui, k, !has(ui, k)]),
    ...DISPLAY_NEW.map((k): [string, string, boolean] => [C, `display.${k}_${lang}`, !has(C, `display.${k}_${lang}`)]),
    [C, `display.limits_note_${lang}`, false],
    [C, `display.provenance_${lang}`, false],
    [C, `task_layer.input_guidance_${lang}`, false],
    [C, `${SUB}.student_open_note_${lang}`, !has(C, `${SUB}.student_open_note_${lang}`)],
    ...(lang === "en" ? [[C, "checkpoints[purpose].student_description_en", false] as [string, string, boolean]] : []),
    [F, `confirmation.${lang}.secondary`, false],
    ...ECHO.map((k): [string, string, boolean] => [F, `rationale.${lang}.${k}`, false]),
    [F, `rationale.${lang}.by_cause[*.span_verification_failed]`, false],
    [F, `all_clear.${lang}.close`, false],
    ...(lang === "zh"
      ? [
          ...["q01", "q02", "q03"].flatMap((n) => [q("secondary", n, "in_answer_zh"), q("secondary", n, "in_answer_parts_zh[0]")]),
          q("secondary", "q04", "in_answer_zh"),
          q("purpose", "q01", "in_answer_zh"),
          q("purpose", "q01", "in_answer_parts_zh[0]"),
          q("purpose", "q03", "in_answer_zh"),
          q("purpose", "q03", "in_answer_parts_zh[0]"),
        ]
      : [
          q("secondary", "q04", "in_answer_en"),
          q("purpose", "q01", "in_answer_en"),
          q("purpose", "q01", "in_answer_parts_en[0]"),
          q("purpose", "q01", "in_answer_parts_en[1]"),
          q("purpose", "q02", "en"),
          q("purpose", "q02", "in_answer_en"),
          q("purpose", "q02", "in_answer_parts_en[0]"),
          q("purpose", "q03", "in_answer_en"),
          q("purpose", "q03", "in_answer_parts_en[0]"),
        ]),
  ];
}

const NEW = (lang: "zh" | "en") =>
  [...UI_NEW.map((k) => `ui.${k}`), ...DISPLAY_NEW.map((k) => `${k}_${lang}`), `student_open_note_${lang}`].join(",");
const HEADING = { zh: "第十一批", en: "Batch 11" } as const;

describe("land-copy-batch: copy batch 11 resolves row by row (dry run)", () => {
  for (const lang of ["zh", "en"] as const) {
    it(`${lang}: every row lands on the file and path the order names`, () => {
      const rows = plan(lang, HEADING[lang], ["--new", NEW(lang)]);
      expect(rows.map((r) => [r.file, r.path, r.created])).toEqual(expected(lang));
    });
  }

  it("--only lands the named rows and holds every other row unresolved", () => {
    const rows = plan("zh", HEADING.zh, ["--only", "limits_note_zh,A2.secondary.q04.in_answer_zh"]);
    expect(rows.filter((r) => !r.skipped).map((r) => r.path)).toEqual(["display.limits_note_zh", "sets.secondary[A2.secondary.q04].in_answer_zh"]);
    expect(rows.filter((r) => r.skipped)).toHaveLength(expected("zh").length - 2);
  });

  it("a table cell's escaped pipe lands as a plain pipe", () => {
    const rows = plan("en", HEADING.en, ["--new", NEW("en")]) as Array<PlanRow & { new: string }>;
    expect(rows.find((r) => r.path === "selector.chip_not_listed")?.new).toBe("Official criteria | My school isn't listed");
  });
});

describe("land-copy-batch: a wrong row stops the script", () => {
  const doc = (body: string) => {
    const p = join(tmp, `doc-${Math.random().toString(36).slice(2)}.md`);
    writeFileSync(p, `# test\n\n## T1 probe\n\n${body}\n`);
    return p;
  };
  it("a key that does not exist, not named in --new", () => {
    const r = run(["en", "T1 probe", "--doc", doc("`content/criteria/A2.json` › `display`\n\n| key | text | why |\n|---|---|---|\n| `no_such_field_en` | Some words. | probe |")]);
    expect(r.ok).toBe(false);
    expect(r.out).toMatch(/key does not exist/);
  });
  it("a note naming a file the key does not resolve to", () => {
    const r = run(["en", "T1 probe", "--doc", doc("| key | text | why |\n|---|---|---|\n| `ui.submit.entry_note` (`content/ui.zh.json`) | Some words. | probe |")]);
    expect(r.ok).toBe(false);
    expect(r.out).toMatch(/note names content\/ui\.zh\.json/);
  });
  it("a rationale prefix under an A2 feedback context resolves in A2's pack", () => {
    const p = join(tmp, "plan-prefix.json");
    const r = run(["zh", "T1 probe", "--doc", doc("`content/feedback/A2.json` › `confirmation.zh`\n\n| 键 | 新文案 | 为什么 |\n|---|---|---|\n| `rationale.zh.questions.reason_codes.template_echo` | 一句话。 | probe |"), "--plan-json", p]);
    expect(r.ok, r.out).toBe(true);
    const rows: PlanRow[] = JSON.parse(readFileSync(p, "utf8")).rows;
    expect(rows.map((x) => [x.file, x.path])).toEqual([["content/feedback/A2.json", "rationale.zh.questions.reason_codes.template_echo"]]);
  });
});

describe("land-copy-batch: one declaration per old→new pair", () => {
  // A1's three all-lit lines share one sentence, and A1's content does not
  // change in A2 fix round 1, so this probe holds however far batch 11 has
  // landed (it used batch 11's own shared pair until W1 landed it).
  const SHARED = "Both parts were confirmed from what you have written, but the checkpoint as a whole isn't confirmed yet.";
  const CELLS = ["problem", "justification", "evidence"];

  it("three keys sharing one old line and one new line: one entry, counted once against the base", () => {
    const doc = join(tmp, "doc-shared.md");
    const rows = CELLS.map((c) => `| \`by_cause.${c}.elements_unlinked\` | Probe words for a shared line. | probe |`);
    writeFileSync(
      doc,
      ["# test", "", "## T1 probe", "", "`content/feedback/A1.json` › `rationale.en`", "", "| key | text | why |", "|---|---|---|", ...rows, ""].join("\n")
    );
    const out = join(tmp, "declared-shared.json");
    const r = run(["en", "T1 probe", "--doc", doc, "--base", "18e069e", "--declared", out]);
    expect(r.ok, r.out).toBe(true);
    const { changes } = JSON.parse(readFileSync(out, "utf8")) as { changes: Array<{ why: string; from: string; to: string; count: Record<string, number> }> };
    expect(changes).toHaveLength(1);
    expect(changes[0].from).toBe(JSON.stringify(SHARED));
    for (const c of CELLS) expect(changes[0].why).toContain(`${c}.elements_unlinked`);
    // the counts are the base's own totals, and the line is really in the base recordings. The closing review
    // (A2 fix round 1) found the old "counted only A1's two recordings" defect unpinned: the line is in all
    // four at the base, so every one of them must be counted
    expect(changes[0].count).toEqual({
      "test/recording/a1-recording.txt": 84,
      "test/recording/a1-replay.txt": 167,
      "test/recording/a2-recording.txt": 46,
      "test/recording/a2-replay.txt": 430,
    });
    for (const [f, n] of Object.entries(changes[0].count)) {
      const base = execFileSync("git", ["show", `18e069e:${f}`], { maxBuffer: 1 << 27 }).toString("utf8");
      expect(base.split(changes[0].from).length - 1).toBe(n);
    }
  });
});
