# A2 fix round 1 · ledger

Order: `docs/A2_fixround1_order.md` (architect, 2026-10-23, third version); design notes `docs/A2_fixround1_design_notes.md`. Line numbers in the order are against `18e069e`, this round's opening base for the recordings and replays of both boards.

## Release (the product owner, in the builder's chat)

On 2026-10-23 at about 09:12 Singapore time, the product owner typed this in the builder's chat. It is the order's section 12 sentence, word for word:

> A2 修复轮 1 第 3 版（你上面复述的那份；暂存区四份文件以工单第二节 0.4 的 sha256 为准）：开始。判定改动 J1、J3、J5 我同意（都只在 A2 开，A1 的判定不变、只跑回归；J3 让判完成时引用的那句回答插在草稿任何位置都算数，包括 4,000 以后、研究计划以外，只要原样、只出现一次）；整段粘贴那条（§7「9. 1」）按架构师提议的做：A2 加三处"判断到哪里"的提示；第〇节第 3 条列的 zod 和数据形状改动我同意；第十一批的字先落地、上线后我统一看，包括 A1 页面上会出现的几句新字（总结页说明的几种说法、"发出这条回答时确认了"、"我的学校不在列表里"那一行、中文冒号的改法）和改写的几处 A2 已上线的字（查资料的确认语、五格"模板原字"那句、本工具看不出那句、标准出处、粘贴提示、引文没找到那句、全部确认后的收尾句、"为什么需要这个答案"的说明、题库里那几处"回答里说清"和 W1-2 的英文题干）；这一轮例外于我 10-09「3 同意」②，可以不等字批完就上线：按工单第十一节的口径都过了，就可以上线；要靠我裁定才算过的，等我说「可以上线」；上线那一刻正在用的会话，重扫时那几格会按草稿重新判，我知道；以后的补充令要是改判定、改学生看得到的字、改 zod 或数据形状、改 A1 的行为（本单写明的那几处以外）、或改上线条件，我另外再打字同意。

It covers the order's release (「开始」) and its five consents:
1. the judgment changes J1, J3 and J5;
2. D12 (U14's three "where the scan stopped" notices);
3. the zod and data-shape changes of section 0 item 3;
4. batch 11 landing first, reviewed after launch, A1's new lines included;
5. go-live under the conditional authorization of section 11.

## Addendum 1 (the product owner, in the builder's chat)

The batch 11 truth check held five lines, and J3 conflicted with a live line on A2's Summary; the builder stopped and reported. The architect answered with addendum 1 (`docs/A2_fixround1_addendum1.md`, committed `373e549`): J3 withdrawn this round (JB is not fired), U14 reduced to the paste-screen line, U11 not done, U2 split into U2a (now) and U2b (with batch 11b), the judgment work reordered to JA then JC, R19–R24 registered. Batch 11b's truth check then held its all-clear closing line as well (R25).

On 2026-10-23 at 11:49 Singapore time, the product owner typed this in the builder's chat, word for word the sentence the architect proposed after that second hold:

> 补充令 1 我同意：J3 这一轮先不做；第十一批之二里"发出这条回答时确认了"那一行先落地、上线后我统一看，收尾句照旧；按补充令第 6 条的口径都过了，就可以上线。

It covers:
1. J3 not done this round (JB withdrawn, not fired);
2. batch 11b's `submit.answer_lit_parts` landing first, reviewed after launch (with U2b), and the all-clear closing line staying as it is live;
3. go-live under addendum 1 item 6: section 11's "every batch passed" with JB counted as withdrawn, not fired.

## Opening (section 2)

- **0.1** (`b479164`): the architect's four documents in one commit. Privacy scan of the added lines: names 0, user paths 0, user name 0, e-mail 0, key-like 0. The three words of the standing rules appear once, in the order's own copy of that block, which is exempt.
- **0.2**: the untracked `AGENTS.md` at the repository root was deleted (the product owner, 2026-10-08:「15. 删」).
  - **What it was.** A copy of `CLAUDE.md` with its title and two mentions of "Claude" replaced by "Codex", written on 2026-10-18 at 11:18. It held nothing of its own.
  - **Not `next dev`.** `node_modules/next/dist/server/lib/generate-agent-files.js` writes an agent file only when neither `AGENTS.md` nor `CLAUDE.md` carries its managed block, and `CLAUDE.md` does.
  - **Checked.** After the deletion, `next dev` served a page, and the full suite passed (2666 passed, 10 skipped). `AGENTS.md` did not come back.
- **0.3**: the local go-live record `18e069e` goes out with this round's first push.
- **0.4**: the four staging files match the order's sha256 byte for byte (all four are CRLF):
  - `copy_batch11_zh.md`;
  - `copy_batch11_en.md`;
  - `A2_question_master.v2a.md`;
  - `A2_question_master.v2b.md`.
- **0.5** (`11e027c`): batch 11, Chinese and English, appended byte for byte to the end of `docs/copy_batches_zh.md` and `docs/copy_batches_en.md`, in its own commit, after the release above. The batch headings and text are unchanged. The question-bank masters are swapped later: v2a with W1, v2b with JC.

## J2, recounted at the opening (section 6)

The order's count, made the same way over every JSON file under `test/results/a2/` (the PARTIAL one included), counting the cells whose `runs[].causes` value is `span_verification_failed`. The count matches.

**Six cells, all of them What Comes First, all in battle 3's broken or interrupted fires:**

| record | run | exam |
|---|---|---|
| `battle3-broken-2/a2-scan-2026-10-16T13-39-43-659Z.json` | 1 | `A2-F27` |
| `battle3-broken-2/a2-scan-2026-10-16T13-39-43-659Z.json` | 2 | `A2-F37` |
| `battle3-broken-4/a2-scan-2026-10-16T19-06-19-998Z.json` | 1 | `A2-F37` |
| `battle3-fire5/a2-scan-2026-10-17T08-44-26-778Z.json` | 2 | `A2-F14` |
| `battle3-fire5/a2-scan-2026-10-17T08-44-26-778Z.json` | 3 | `A2-F5` |
| `partial-20261017/a2-scan-PARTIAL-2026-10-17T05-07-10-137Z.json` | 2 | `A2-F14` |

**The string `span_verification_failed`** appears 12 times in these 4 files: once as the cause and once as the rationale key of each cell.

**The quotes.** Each failed quote joins rank words from the last cell of neighbouring table rows: "High", "Medium", "Low", separated by tabs, and in one case by a newline and a tab. None contains `|`, `¦` or `│`.

## The content version (the architect, 2026-10-23, after addendum 1)

The order's section 1 item 6 bumped A2's content version once, in JB's commit. With JB withdrawn, the architect ruled: **not bumped this round.**
- The scan cache key carries the system prompt's hash (`lib/ai/cache.ts`, promptRev), and J1 and J5 do not change the scan system prompt.
- The hint call's cache key carries its whole user prompt's hash, so J5's new parts and stem change that key by themselves.
- The answer judge has no verdict cache.

Carry anchors keep their version, so a session in use at go-live keeps its ticks. The one leftover: a scan reply that a tab cached before go-live replays its old view for the same unchanged draft, until the draft changes or the session restarts. So what the release sentence warns of, 「上线那一刻正在用的会话，重扫时那几格会按草稿重新判」, will not happen.

## Batch JA (J1 + B2) · prediction (written before firing)

**What changed for the judge: nothing it reads.**
- J1 (`bff4a32`) is copy selection after the merge: which sentence a template_echo row shows, and a second sentence after it. The verdict, the cause, the reason code and every model input are unchanged; the prompt pins in `test/prompt-dump.test.ts` hold on `5bc8987`.
- W1 and the U items changed no prompt either.
- So the 59 fixtures of the accepted A2 scan battle send the same requests as then; B2 (`A2-F44_interview_maybe_under_secondary`, `5bc8987`) is the one new request.
- A1 sends the same requests as in every A1 battle this year: its recording and replay have been byte-identical on every commit of this round.

### A2 scan family ×3 (`test/a2-regression.test.ts`, 60 fixtures, three record-only)

1. Zero degraded; the runner completes; **174 scan calls** (60 × 3, minus the six of the two low-information fixtures); every call `claude-sonnet-5`, effort `low`.
2. **Every gate on every run**, as the runner computes them (`test/helpers/a2-scan-gates.ts`, `test/fixtures/a2-gate-table.ts`):
   - the score line, 257 of 285;
   - the FP gate;
   - the hard gates;
   - exact (`A2-F3c`);
   - the tripwires;
   - low information;
   - priority (A);
   - no disallowed flip.

   **Score 276–279 a run.** The accepted battle, re-read under the product owner's ruling, scored 278, 277 and 278.
3. **The risk, named now.** Three cells have changed value on byte-identical requests before, two of them gated:
   - `A2-F27_justification_only_important.purpose` (hard: never satisfied, never missing): missing on 1 of the 18 runs since the first fire. A missing here breaks a hard gate.
   - `A2-F30_questionnaire_who_only.primary` (satisfied or uncertain; hard: never missing): satisfied 7 of 18, never missing. Either value holds.
   - `A2-F43_questionnaire_items_only.questions` (ungated): missing on 5 of its last 6 runs; recorded, not gated.
4. **B2, recorded only** (J6): every cell recorded; primary's three runs go to the closing report. No gate depends on it.
5. **J1's host count, recorded only** (the order: counted and reported, not a gate). Per run, every row that shows the template line after its own sentence must be a template_echo row that is not satisfied, has no cause, is not a cold start and comes from a full scan. Expect about 9–10 such rows a run in English (battle 3's raw replies gave 9, 10, 10).
6. **Attribution, declared now.** The requests are the accepted battle's, bar B2's, so a cell outside its expectation comes from the model's sampling or drift, not from J1, W1 or a U item. A broken gate stops the battle all the same (the order's section 9 item 1): no re-run, and the facts, the sentence a student would see, the options and their consequences go to the architect.

### A1 scan family ×3 (`test/regression.test.ts`; J1 is in shared `lib/copy.ts`)

1. Zero degraded; **48 scan calls** (17 × 3, minus the three of the low-information path).
2. **Every gate on every run**, as `docs/TESTING.md` and the runner set them:
   - verdict points ≥ 77/85;
   - no false-positive satisfied on `FP_GATE`;
   - F2 and F8 exact 5/5;
   - the hard gates;
   - priority (A) and (B);
   - no disallowed ★2 flip.

   Mean about 82–84, transcribed only: the A2 build's mean gate does not apply in this round.
3. **Control column, recorded only:** the union of fix round 4's scan sets and `regression-2026-09-29T10-26-56-608Z.json`. **0–3 of 255 cell-runs outside it.** Base: September's eight battles had 3, 1, 1, 0, 0, 3, 3 and 1 outside; the A2 build's A1 battle on 2026-10-16 had 0.
4. **Attribution.** A1's recording is byte-identical before firing, so a cell outside the control column is sampling variance. A broken gate stops the battle all the same.

### Order and commands

Firing conditions: one writer, a clean tree, no `MOCK_MODE`, and each meter file absent before firing. The A2 family fires first.

After each battle, the runner's new result files move, bytes unchanged, to `test/results/a2/fixround1/ja/`, with a manifest. Then `node scripts/bench/a2-check.mjs dir=test/results/a2/fixround1/ja …` transcribes them.
- `BENCH_COLUMN=fr1-ja-a2-scan BENCH_METER_OUT=test/results/a2/fixround1/ja/a2-scan.meter.jsonl RUN_A2_REGRESSION=1 npx vitest run --config scripts/bench/anthropic.vitest.config.ts test/a2-regression.test.ts`
- `BENCH_COLUMN=fr1-ja-a1-scan BENCH_METER_OUT=test/results/a2/fixround1/ja/a1-scan.meter.jsonl RUN_REGRESSION=1 npx vitest run --config scripts/bench/anthropic.vitest.config.ts test/regression.test.ts`

## Batch JA · A2 scan family, fired 2026-10-23 on `ee259a6`: A GATE BROKE, STOPPED

Fired at 04:04 UTC (12:04 Singapore time) on `ee259a6`, the commit that holds the prediction above, with the command above. The firing conditions held: one writer, a clean tree, no `MOCK_MODE`, the meter file absent before firing. It ran to the end in 1,227 s.
- The runner's record moved from `test/results/a2/` to `test/results/a2/fixround1/ja/a2-scan-2026-10-23T04-04-37-752Z.json`, bytes unchanged (sha256 `c1cf949b…`, the same before and after the move).
- The meter was written in place: `test/results/a2/fixround1/ja/a2-scan.meter.jsonl`.
- `node scripts/bench/a2-check.mjs dir=test/results/a2/fixround1/ja a2-scan=test/results/a2/fixround1/ja/a2-scan-2026-10-23T04-04-37-752Z.json` wrote `check.json` beside them.
- The folder's manifest: `test/results/a2/fixround1/ja/MANIFEST.md`.

Every gate below is transcribed from the gates the runner computed at firing and persisted with the record.

| prediction | result |
|---|---|
| 1 · zero degraded; 174 scan calls, all `claude-sonnet-5`, effort `low` | **Held.** 174 scan calls, 0 failed, one attempt each, none answered by another model; on the wire `claude-sonnet-5`, effort `low`. Slowest 17.5 s, median 6.7 s. The meter's header: head `ee259a6`, judgment tree clean, host `api.anthropic.com`, key from `.env.local`. |
| 2 · every gate on every run | **BROKEN on one gate.** ★2: one disallowed flip, `A2-F43_questionnaire_items_only.questions` missing/satisfied/missing. Held on all three runs: the score line (257), the FP gate (0), the hard gates (0), exact (`A2-F3c`), the tripwires, low information, priority (A). |
| score 276–279 a run | 278, 276, 277. |
| 3 · the named risks | `A2-F27.purpose`: uncertain ×3 (held). `A2-F30.primary`: uncertain ×3 (held). `A2-F43.questions`: missing, satisfied, missing. **The prediction called this cell ungated; it is not** (see "Where my prediction went wrong"). |
| 4 · B2, recorded only | Every cell inside its declared set: questions satisfied ×3, primary uncertain ×3, secondary satisfied ×3, purpose missing ×3, priority satisfied ×3. |
| 5 · J1's host count, recorded only | 8, 8 and 9 rows a run, the same in English and in Chinese: below the 9–10 expected on runs 1 and 2. Every one of the 25 English rows is a template_echo row that is not satisfied, has no cause, is not a cold start and comes from a full scan; 0 exceptions. |
| 6 · attribution | Measured, not only argued: see "The requests, measured". |

**How the host-side figures were read.** The J1 count, the sentences below and B2's rows were read by replaying the record's raw replies through the host side, as `test/a2-replay.test.ts` does: `mergeVerdicts` on each recorded raw reply (`runQuickScan` on the no-call path), then `buildScanViewModel` and the sentence each row shows, in English and in Chinese. Every replayed status equals the status the record holds. The test was temporary: copied into `test/` only to run, then deleted.

**Recorded, not predicted.** Against the accepted battle 3 record, run by run, 13 of 885 cell-runs differ, on 10 cells, all inside the gates except the broken one:
- `A2-F4.questions`: U U U → S U U;
- `A2-F7b.purpose`: U M U → U U U;
- `A2-F14.priority`: S S S → S S U. Run 3 came back with the cause `span_verification_failed`: its failed quote joins the rank words "High", "Medium" and "Low" with tabs, J2's shape, with no bar (the closing report, section 4; R16);
- `A2-F23.questions`: M U M → M M U;
- `A2-F26.primary`: M M M → M U M;
- `A2-F28.questions`: M U U → U U U;
- `A2-F28.secondary`: U U U → M U U;
- `A2-F30m.questions`: S S S → U U S;
- `A2-F35.priority`: U S S → S S U;
- `A2-F43.questions`: M M M → M S M.

### The requests, measured

A temporary test captured the verbatim `messages.create` params that `runQuickScan` builds for every A2 exam, with the client mocked, and hashed them per exam. Like the replay test, it was copied into `test/` only to run, then deleted. It ran at four commits:
- `d9fdc0c`, where battle 3's first fire was fired;
- `a795489`, where the confirmation battle (battle 3's accepted record) was fired. The PARTIAL and the restarted fifth fire ran on `6b87608`'s product code, which battle 3's ledger records as unchanged up to `a795489`;
- `ee259a6`, this fire;
- `fe235e5`, the live commit.

The other three commits were checked out in a temporary worktree, removed afterwards. Results:
- The 59 exams of the accepted battle send byte-identical requests at all four commits.
- `A2-F44` is the one new request.
- `package.json` and `package-lock.json` are unchanged since `d9fdc0c`.

So the flip comes from the model's answers to unchanged requests, and the live commit builds these same requests.

### The broken cell: `A2-F43_questionnaire_items_only.questions`

- **The exam.** A questionnaire's title over three numbered tick-box items, and nothing else. Its own guard is on primary (hard: never satisfied), and that held: uncertain ×3.
- **Its declared set, written before any run:** questions satisfied or uncertain. Missing is outside it.
- **The gate that broke.** The cell has no hard gate and no FP gate. ★2 covers it, as it covers every cell of every scored exam (`a2DisallowedFlips`, `test/helpers/a2-scan-gates.ts`): across the three runs, the values must stay inside the declared set or one step apart. Missing ↔ satisfied is two steps, and missing is outside the set.
- **The raw verdicts.**
  - Run 1: missing, no span, no reason code, the dot absent.
  - Run 2: satisfied, quoting "Where do you usually read at night?", the dot present.
  - Run 3: missing, reason code `not_research`, the dot absent.
- **Its values on byte-identical requests.** Fourteen runs: missing 9, satisfied 2, uncertain 3. Since 2026-10-17, eleven runs: missing 9, satisfied 2.

  | fire | values |
  |---|---|
  | first fire, 2026-10-16 | U U U |
  | PARTIAL, 2026-10-17 | M M |
  | restarted fifth fire | S M M: **the same disallowed flip**, listed then among that fire's breaks |
  | confirmation battle | M M M |
  | this fire | M S M |
- **A rough figure, from eleven runs only.** At the rates since 2026-10-17, a three-run battle holds both a missing and a satisfied on this cell close to half the time: 1 − (2/11)³ − (9/11)³ ≈ 0.45.

**What a student would be told**, rendered through the real host side (above), in English and Chinese:
- **Run 1:** "Not yet" · "Nothing to find out through research was detected." 「还没完成」·「没检测到要通过研究去弄清楚的事。」 Start here: Research Questions.
- **Run 2:** "Complete", the dot "two things to find out" lit, "From your text: “Where do you usually read at night?”". 「已完成」, the dot 「两件要弄清的事」 lit, 「来自你的草稿： “Where do you usually read at night?”」. Start here: Secondary Research.
- **Run 3:** "Not yet" · "A design requirement, or a choice that's yours to make, was detected; neither counts as something to find out through research." 「还没完成」·「检测到了设计要求，或者自己就能决定的选择，这些不是要通过研究去弄清楚的事。」 Start here: Research Questions. The exam holds no design requirement and no choice; it is a questionnaire's items.

So the same plan, scanned in two sessions, can be told "Complete" or "Not yet" on this checkpoint, with a different place to start.

### B2's primary, three runs, as a student would see it (for the closing report's section 5)

- **Runs 1 and 3.** "Partly complete" · "Confirmed from what you have written: what you will do yourself. Not yet confirmed: what it will find out or who it will ask." 「完成了一部分」·「已从你写下的内容中确认：自己去做的研究。还没能确认：会得到什么或问谁。」 The method dot is lit.
- **Run 2.** "Partly complete" · "Something that might be first-hand research was mentioned, but a piece of research you plan to do, saying what it will find out or who it will ask, wasn't confirmed." 「完成了一部分」·「提到了可能算自己动手的研究，但没能确认有一项你打算去做、也写出了会得到什么或问谁的研究。」 No dot is lit.
- **The what-or-who dot** came back unclear on all three runs, so it is not lit.
- **The record's own `rationales` field** holds the second sentence on all three runs. Where a dot is lit, the row shows the composed sentence first.

### Where my prediction went wrong

**What the prediction said.** Its risk list called this cell "ungated", "recorded, not gated". It is gated: ★2 checks every cell of every scored exam, and skips only the record-only exams.

**Where the mistake came from.** I took "the cell is ungated" from battle 3's ledger, where it meant no hard gate and no FP gate. I did not check it against the flip rule, though the restarted fifth fire had already listed this very flip among its breaks.

**What it should have said.** One satisfied beside a missing breaks the battle, and the eleven runs since 2026-10-17 had already shown both values.

The prediction file and the prediction section above stay as written.

### Options (not mine to rule; none taken)

Re-firing JA is not one of them (the order's section 9 item 1).

1. **Count JA as passed by ruling, with the cell recorded as a model-side finding**, as addendum 6 did for battle 3.
   - Then JA's A1 scan battle fires, then JC.
   - Go-live waits for the product owner's 「可以上线」: section 11's "every batch passed" no longer holds by itself (「有一样要靠他裁定才算过……就不算"都过了"」).
   - For students: nothing changes from this round. The flip is live today and stays live.
2. **Correct the cell's expectation after seeing results**, with the product owner's typed consent: add missing to the declared set, and re-read the record the way `test/a2-battle3-ruling.test.ts` re-reads battle 3.
   - Later A2 scan battles stop breaking on this cell.
   - The exam then accepts "Nothing to find out through research was detected" on a plan whose items name three things to find out: the reading its authors ruled out.
   - For students: nothing changes.
3. **A judgment change aimed at this text**, for example in how the questions definition reads survey items.
   - Not in this round: it needs its own order, the product owner's consent and a full battle.
   - The discipline's record: a general rule written for one cell fires elsewhere (0 wins, 4 losses).
   - This round waits for it, or ships without it. The live flip stays until then.
4. **Hold this round's go-live** until one of the above.
   - The live site keeps the same flip, because it builds the same requests.
   - It also goes without this round's fixes.

### Disposition

Stopped.
- JA's A1 scan battle is not fired, and JC is not fired.
- Nothing is pushed or deployed.
- Reported to the architect in the builder's chat. The product owner has been told in the same chat that go-live now waits for a ruling and his 「可以上线」.

## Batch JA's A2 scan battle, counted as passed by the product owner's ruling

On 2026-10-23 at about 13:34 Singapore time (05:34 UTC), the product owner typed this in the builder's chat. It is word for word the sentence the architect proposed:

> JA 按裁定算过：F43 那一格的摇摆记成模型侧发现，下一轮处理；接着打 A1 扫描和 JC，这两场按工单第十一节的口径都过了，就可以上线。

It covers three things:
1. **JA's A2 scan battle counts as passed by his ruling.**
   - It is not fired again.
   - No exam file, expectation or gate changes.
   - Its record and `check.json` keep the gates computed at firing.
2. **`A2-F43_questionnaire_items_only.questions` is recorded as a model-side finding** (below) and handled next round: R27.
3. **JA's A1 scan battle fires, then JC.** If both pass as the order's section 11 counts them, go-live follows without another word from him.

### Model-side finding: `A2-F43_questionnaire_items_only.questions`

- **The values on byte-identical requests** (measured at `d9fdc0c`, `a795489`, `ee259a6` and `fe235e5`):

  | fire | values |
  |---|---|
  | first fire | U U U |
  | PARTIAL | M M |
  | restarted fifth fire | S M M |
  | confirmation battle | M M M |
  | JA | M S M |

  Fourteen runs: missing 9, satisfied 2, uncertain 3. Since 2026-10-17: missing 9 of 11, satisfied 2.
- **Breaks.** Of the four complete fires on these requests, two broke ★2 on this cell: the restarted fifth fire and JA.
- **What a student is told** (live today too, since the live commit builds the same requests). On one scan: "Complete", with a quote. On another: "Not yet", with either "Nothing to find out through research was detected." or the `not_research` sentence. See the break record above.
- **What the record cannot say.** The record cannot separate sampling variance from the model changing over time; the model alias names no fixed snapshot.
- **Registered: R27** (architect, 2026-10-23). Next round either changes this cell's declared set or changes the judgment; the product owner decides.

## Batch JA · A1 scan family, fired 2026-10-23 on `927a846`: EVERY GATE HELD

Fired at 05:43 UTC (13:43 Singapore time) on `927a846`, the commit that records the ruling above. Its product code and prediction are those of `ee259a6`: only the ledger changed in between. The firing conditions held: one writer, a clean tree, no `MOCK_MODE`, the meter file absent before firing. It ran to the end in 442 s.
- The runner's record moved from `test/results/` to `test/results/a2/fixround1/ja/regression-2026-10-23T05-43-11-967Z.json`, bytes unchanged (sha256 `91b98006…`).
- The meter was written in place: `test/results/a2/fixround1/ja/a1-scan.meter.jsonl`.
- `node scripts/bench/a2-check.mjs dir=test/results/a2/fixround1/ja a1-scan=… a2-scan=…` rewrote `check.json` over both of this batch's battles; the A2 scan battle's transcription is unchanged.

The manifest lists every file.

| prediction | result |
|---|---|
| 1 · zero degraded; 48 scan calls | **Held.** 48 scan calls, 0 failed, one attempt each, none answered by another model; on the wire `claude-sonnet-5`, effort `low`. 0 of 51 fixture-runs degraded. Slowest 17.6 s, median 8.8 s. The meter's header: head `927a846`, judgment tree clean, host `api.anthropic.com`, key from `.env.local`. |
| 2 · every gate on every run | **Held on all three runs:** verdict points 83, 83 and 83 of 85 (gate 77); no false-positive satisfied on `FP_GATE`; F2 and F8 5/5; no hard-gate failure; priority (A) clean, 17 of 17; priority (B) no failure; no disallowed ★2 flip. |
| mean about 82–84, transcribed only | 83. The A2 build's mean gate (81) is transcribed only in this round. |
| 3 · control column, 0–3 of 255 cell-runs outside, recorded only | **1:** run 2, `F11_narrative_consequence.justification` satisfied. |
| 4 · attribution | A1's recording and replay were byte-identical on every commit of this round, so the one cell outside the control column is sampling variance. |

**Batch JA is done.** The A2 scan battle counts as passed by the product owner's ruling, and the A1 scan battle held every gate. JC is next.

## Batch JC (J5) · prediction (written before firing; also `test/results/a2/fixround1/jc/prediction-a2-answer.json`)

**What changed for the judge and the hint.** J5 (`6b9ee4a`) lands batch 11's nine English rows word for word: the clause and parts of `A2.secondary.q04`, `A2.purpose.q01`, `q02` and `q03`, and the stem of `A2.purpose.q02`, where "choose or rule out" becomes "choose or drop". The question-bank master is now v2b (sha256 `23563a04…`, checked against the staging file before the swap).
- **The part numbering is unchanged.** `test/j5-part-mapping.test.ts` pins three things: the counts as at `18e069e`, the rules, and what each position means in both languages. It was red on the bank before J5 and is green after; it was also shown to catch a dropped part, a changed rule and two swapped parts.
- **The judge reads only the stem** (`test/route-stem-only.test.ts`), and its system prompt is pinned and unchanged (`test/prompt-dump.test.ts`).
- **The requests, measured.** A temporary test captured the verbatim judge and hint requests that the real `/api/answer` route sends for all 96 exams. The model was mocked so that every judgment is a plain miss, which makes the route send the hint call wherever it sends one after a miss. Compared with `01f06f7`, the commit battle 4's accepted re-fire was fired on:
  - before J5 (`927a846`): every request byte-identical;
  - after J5 (`6b9ee4a`), judge requests: only `A2-FA64_w1-2_rule_out` and `A2-FA65_w1-2_method_reason` differ, the two exams that ask `A2.purpose.q02`;
  - after J5, hint requests: 17 exams ask one of the four questions. The 16 of them that make a hint call differ (`A2-FA50`, `-FA53`, `-FA60` to `-FA71`, `-FA115`); `A2-FA93`, a re-answer, makes none;
  - no other exam's request moved.

**Gates, every observation on every run.** The runner computes them with `test/helpers/a2-answer-gates.ts`, unchanged, and persists them before anything is asserted:
- status AND cause for the 93 exams whose `expect` is not null; a changed value is a break (the order's section 9 item 1);
- the sub-element sets and floors;
- the hint floor (`hint.never`: a part the answers already give is never listed) and the host's hint rules;
- no sentence contradicting its cause;
- false greens and tripwire breaks, named on their own.

Recorded only: `hint.expect` (`a2HintAsExpected`), the empty-list rate, and the three record-only exams (`A2-FA47`, `A2-FA67`, `A2-FA92`).

**The exams J5 reaches**, with what battle 4's accepted re-fire returned:
- **The judge's request changes.**
  - `A2-FA64` → satisfied (S S S there). Its answer says "rule out a clamp base"; the stem now says "choose or drop".
  - `A2-FA65` → missing, hint part 1 (M M M there, part 1 on every run).
- **Only the hint's request changes**, and it is sent only after a miss:
  - `A2-FA53` (M ×3, part 1); `A2-FA63` (M ×3, parts 1–3); `A2-FA67b` (M ×3, part 1); `A2-FA68` (M ×3, parts 2 and 3); `A2-FA69` (M ×3, parts 1–3); `A2-FA71` (M ×3, parts 2 and 3);
  - the exams expected satisfied make no hint call: `A2-FA50`, `-FA60`, `-FA61`, `-FA62`, `-FA66`, `-FA70`, `-FA93`, `-FA115`. Their hint floors can break only if their verdict breaks first.
- **`A2-FA67_w1-3_first_blank_only`** (record only, W1-3).
  - Its judge request is unchanged: W1-3's stem is not reworded.
  - Predicted: satisfied on most runs, as in battle 4 (5 of 6).
  - On a miss, the hint call reads the new clause; whatever it lists is recorded.

**Predictions.**
1. Zero failed calls and no `no_time`; 288 judge calls (96 × 3).
2. Hint calls: battle 4's re-fire made 132 on these judge requests (94 of 96 identical). Six exams can move the count while every gate holds:
   - four moved it there: `A2-FA25` (1 call of 3), `A2-FA28` (2 of 3), `A2-FA47` (2 of 3), `A2-FA67` (1 of 3);
   - two made no call there and make one whenever their own dot does not come back present: `A2-FA26`, `A2-FA46`.

   Every other exam made the same calls on every run, 126 in all. So **126 to 144**; outside that range is outside this prediction. This count is recorded, not a gate.
3. Every gate green on every run: no false green and no tripwire break.
4. Recorded only. The bands are declared from battle 4's re-fire, where 92 of 129 observations and 28 of 132 calls fell this way:
   - `a2HintAsExpected` true on between 3 in 5 and 4 in 5 of the observations that expect a hint and reach the call;
   - an empty list on between 1 in 6 and 1 in 3 of the calls.
5. Three runs, fixed. No re-run; no change to an exam set, an expectation, a definition or a gate.

**Attribution, declared now.**
- 94 exams send the judge battle 4's requests byte for byte, so a verdict outside its expectation there is the model's sampling or drift, not J5.
- On `A2-FA64` and `A2-FA65`, J5's stem is the only change.
- A hint pick that differs is recorded, not gated. A hint floor that breaks is a break, whatever its cause.
- Any broken gate stops the batch (the order's section 9 item 1): no re-run. The facts, the sentence a student would see, the options and their consequences go to the architect.

**Families.** Only the A2 answer family fires. J5 does not touch the scan path, because the scan prompt reads no question. It does not touch A1 either: A1's code and content are unchanged and A1's recordings are byte-identical, so no A1 answer battle (the order).

**Command.** Firing conditions: one writer, a clean tree, no `MOCK_MODE`, the meter absent before firing. A one-exam smoke (`A2-FA65`) goes first, with its own column and meter, outside the repository.

`BENCH_COLUMN=fr1-jc-a2-answer BENCH_METER_OUT=test/results/a2/fixround1/jc/a2-answer.meter.jsonl RUN_A2_ANSWER_BATTLE=1 npx vitest run --config scripts/bench/anthropic.vitest.config.ts test/a2-answer-regression.test.ts`

### Result of the first fire (fired 2026-10-23 on `df54fe4`): PARTIAL, not a judgment; the whole battle restarts under the same prediction

**The smoke first.** `A2-FA65_w1-2_method_reason`, with its own column and meter, outside the repository.
- Both calls went out as `claude-sonnet-5`, effort `low`, and came back 200.
- The judge returned missing with no cause; the hint call listed part 1, shown as "which option the answer will help you choose or drop"; no gate failed.

**The fire.** It started at 05:47 UTC with the command above. The firing conditions held: one writer, a clean tree, no `MOCK_MODE`, the meter absent before firing. After 795 s the runner aborted on a failed call and wrote a PARTIAL file instead of a judgment: "A2-FA88_f1-1_ranking_instruction run 3: the hint call failed (timeout, 8005 ms)".
- **The failed call.** From the meter: a hint call sent with the production timeout of 8,000 ms and no retry (`ANSWER_HINT_TIMEOUT_MS`, `lib/request-timing.ts:82`; `maxRetries` 0). It ended at 8,004 ms with "Request timed out." Every other call of the 391 on the wire came back 200: 266 judge calls and 124 hint calls. Hint calls took a median of 1.39 s; two took longer than 5 s.
- **What the runner had done.** Runs 1 and 2 complete (96 observations each), and 73 observations of run 3.
- **Not a judgment, but recorded.** Among those 265 observations: no gate failure, no false green, no tripwire break.
  - `A2-FA64`: satisfied ×3.
  - `A2-FA65`: missing ×3, with part 1 hinted ×3.
  - `A2-FA67`: satisfied ×3.

**The rule.** The order's section 1 item 4: a failed call that aborts before the gates is a PARTIAL. Record why, then restart the whole battle under the same prediction; it is not a break.

**Files.** The PARTIAL record and its meter moved, bytes unchanged, to `test/results/a2/fixround1/jc/partial-1/`, with a manifest. The restart's meter starts absent.

### Result of the restart (fired 2026-10-23 on `6fba988`; product code and prediction those of `df54fe4`): PARTIAL again, not a judgment

The restart began at 06:02 UTC, about a minute and a half after the first fire stopped. After 18 s it aborted the same way: "A2-FA04_q1-1_one_thing run 1: the hint call failed (timeout, 8017 ms)".
- **The calls.** Four judge calls, all 200 in 1.8–2.9 s; then the first hint call, sent with the 8,000 ms timeout and no retry, timed out at 8,014 ms.
- **The pattern.** In the first fire the slow hint calls came at the end: 2.7 s at 05:59:28, 4.1 s at 06:00:02, 5.3 s at 06:00:18, then the timeout at 06:00:27. Judge calls stayed at their usual speed throughout.
- **Not J5.** Neither exam whose hint timed out (`A2-FA88`, priority; `A2-FA04`, research questions) asks a question J5 rewords.
- **Recorded.** Three observations, no gate failure.
- **Files.** The record and meter moved, bytes unchanged, to `test/results/a2/fixround1/jc/partial-2/`, with a manifest.

**Next.** The same prediction, the whole battle again, as the rule says. First a one-exam smoke (`A2-FA04`, the exam whose hint just timed out), with its own column and meter outside the repository, to see that hint calls are back to their usual speed (median 1.39 s in the first fire).

### Waiting for the hint calls to recover, then the smoke

**The first smoke.** At 06:03 UTC the smoke on `A2-FA04` timed out on its hint call as well (8,014 ms); its judge call took 2.3 s. The status page of the API reported no incident that day.

**A diagnostic, not a battle.** The real route built `A2-FA04`'s hint request (the judge mocked to a plain miss), and that exact request was sent once with a 60 s ceiling. It came back in 5.1 s, with 14 output tokens, no thinking, and a valid pick. So the call was slow, not hung.

**The latency watch.** The same request was then probed every two minutes, until three probes in a row came back under 3 s:

| time (UTC) | ms |
|---|---|
| 06:05 | 4,925 |
| 06:07 | 4,717 |
| 06:09 | 1,924 |
| 06:11 | 1,791 |
| 06:14 | 1,439 |

**The second smoke.** Run on `A2-FA04` again, it passed. The judge call took 6.3 s and the hint call 1.2 s. The verdict was missing with no cause, the hint picked part 2, and no gate failed.

### Result of the third fire (fired 2026-10-23 on `000f4b5`; product code and prediction those of `df54fe4`), transcribed from `test/results/a2/fixround1/jc/check.json`: EVERY GATE HELD

The fire began at 06:14 UTC and ran to the end in 697 s; not PARTIAL. The firing conditions held: one writer, a clean judgment tree, no `MOCK_MODE`, the meter absent before firing.
- The runner's record and its report moved, bytes unchanged, from `test/results/a2/` to `test/results/a2/fixround1/jc/` (record sha256 `8850a4a4…`).
- The meter was written in place.
- `node scripts/bench/a2-check.mjs dir=test/results/a2/fixround1/jc a2-answer=…` wrote `check.json`.
- The folder's manifest lists every file.

| prediction | result |
|---|---|
| 1 · zero failed calls, no `no_time`; 288 judge calls | **Held.** 419 calls: 288 judge, 131 hint. 0 failed, one attempt each, none answered by another model; on the wire `claude-sonnet-5`, effort `low`. Slowest 7.8 s, median 1.6 s. The meter's header: head `000f4b5`, judgment tree clean, host `api.anthropic.com`, key from `.env.local`. |
| 2 · hint calls 126 to 144 | **Held: 131.** Not made: 134 not a plain miss, 8 own dot lit, 6 re-answer, 9 a cause. |
| 3 · every gate green on every run | **Held.** No failing observation on any of the 288; no false green; no tripwire break. |
| 4 · recorded only: `a2HintAsExpected` between 3 in 5 and 4 in 5; an empty list between 1 in 6 and 1 in 3 | **Both inside:** 95 of the 130 hint-expecting observations that reached the call (0.73); an empty list on 29 of the 131 calls (0.22). |
| the host gates, transcribed | Gate 6 (column names only): `A2-FA89`, all three runs. Gate 7 cleared a dot on 9 observations: `A2-FA05`, `A2-FA11` and `A2-FA89` on every run. |

**The exams J5 reaches.**
- **The judge's request changed.**
  - `A2-FA64`: satisfied ×3, as before.
  - `A2-FA65`: missing ×3; the hint picked part 1 on every run, now shown as "which option the answer will help you choose or drop".
- **Only the hint's request changed.** Every verdict is as before.
  - Picks as in battle 4's re-fire: `A2-FA53` part 1; `A2-FA63` and `A2-FA69` parts 1–3; `A2-FA67b` part 1; `A2-FA71` parts 2 and 3 (its expectation lists 1–3; recorded only, as there).
  - One pick moved: `A2-FA68` now picks parts 1–3 on every run (parts 2 and 3 in battle 4's re-fire), which is what its expectation lists.
- **`A2-FA67`** (record only): satisfied ×3, as predicted.

**Against battle 4's re-fire.** Of the 288 verdicts, 2 differ, both on record-only exams: `A2-FA47` run 1 and `A2-FA67` run 1, each missing then and satisfied now. Every gated exam returned the verdict it returned there.

**Batch JC is done.** Every batch fired this round now counts as passed:
- JA's A2 scan battle, by the product owner's ruling;
- JA's A1 scan battle and JC's A2 answer battle, on every gate.

## Go-live (order section 11)

**The conditions, checked before the push.** Section 11 makes a batch that passed by ruling wait for the product owner's 「可以上线」. His words of about 13:34 (above) settled that for this round: JA's A2 scan battle counts as passed, and go-live follows once JA's A1 scan battle and JC pass as section 11 counts them.
- **Batches.**
  - JA's A2 scan battle passed by his ruling.
  - JA's A1 scan battle and JC held every gate.
  - JB was withdrawn by addendum 1 and never fired; addendum 1 item 6 counts it as withdrawn, not as failed.
- **Checks.**
  - Full suite: 2,814 passed, 10 skipped.
  - `tsc`: no errors.
  - Lint: no errors. Its 8 warnings are all on lines last changed before this round, in August and September.
  - `next build`: built.
- **Held lines.** Handled as section 9 item 3 says; the closing report lists them first.
- **The closing report's adversarial fact check.** Done: 57 proposed, 42 confirmed and changed, 15 refuted.

**The push.**
- On 2026-10-23 at 15:35 Singapore time, `main` was pushed as a plain fast-forward: `fe235e5..8da84c6`, 47 commits. `origin/main` was an ancestor of `HEAD`, and nothing was forced.
- Before it, each of the 47 commits was scanned on its own. Its added lines were checked against the privacy name list and the three money words.
  - No name hit.
  - One money-word line, in `b479164`: the order's own rules block, quoting the rule that bans those words.
- After it, the four checks above ran again on `8da84c6` and gave the same results.

**The live check** (https://edubridge-weld.vercel.app). It used exam drafts and test text written for this check, nothing else. Every item on section 11's list that landed was checked, in English and in Chinese:
1. **The walkthrough's states, replayed on the live site** (15:36–15:41).
   - It ran the same 25 scenes in the same four runs: English desktop light, English phone dark, Chinese desktop dark, Chinese phone light. Each scene was reached as the walkthrough reached it: a reducer-state snapshot injected into sessionStorage, then the student's clicks, in headless Chrome.
   - All 100 page probes are identical to the walkthrough's. The walkthrough ran on the production build of `432c931`; from `432c931` to `8da84c6`, only docs and screenshots changed.
   - Covered: U1, U2 (both answers listed), U3, U4, U5, U6, U7, U9, U10, U12, U13, U14 (the shared paste line), U15, U16, U17, J1 and J5, plus A1's question card and Summary.
2. **"Insert into draft", pressed** (U2; the same four runs, no model call).
   - On U2b's Summary, both answers went into the draft once each, as their own paragraphs at the end. Both buttons then read "Inserted." / 「已插入。」.
   - On U2a's Summary, the one answer listed, the one holding the quote, went in once.
3. **Flows with real model calls** (15:43–15:45; English desktop light, Chinese phone dark). All 12 calls returned 200: 8 to `/api/analyze`, 4 to `/api/answer`.
   - **A1, exam `F4_full_pass`.**
     - The first screen opens at the top (U9).
     - The scan confirms all five. The card reads "Nothing left to answer" and has no answers note, so it has no button, as U4 specifies.
     - The Summary shows the all-confirmed line. Under the draft box is the no-answers hint, "Edit your draft here, then scan again." (U3).
   - **A1, test text leaving two checkpoints open.**
     - One test answer to Justification's question came back "Not confirmed yet", with the line saying what is still open.
     - That answer confirmed nothing, so the Summary shows the no-answers hint (U3) and says to start with Justification. Its Chinese line still has the space registered as R29.
   - **A2, exam `A2-F1_ceiling_full_plan`.** All five confirmed, with every dot named beside it (U16). The two limit lines show, and the A2 all-confirmed Summary carries the no-answers hint (U3).
   - **A2, test text with one research question.**
     - The low-information banner shows.
     - Primary Research was chosen out of turn and answered "Look it up online." / 「上网查一查。」. It came back "Not confirmed yet", with the definition line (U17).
     - Why You Need the Answer's card shows J5's clause (J5).
   - **In Chinese**, the cards have no space after 「回答里说清：」 (U6), and the A2 tab title is 「EduBridge — A2 快速检查」 (U7).
   - **A long paste** (constructed text past 4,000 characters) shows the shared paste line, since U14's own line was withdrawn.
   - **The part picker** shows U13's note.
   - **"My school isn't listed"**: the selector row reads "Official criteria | My school isn't listed" / 「官方标准｜我的学校不在列表里」 (U10).
   - **A1 works as before** in both languages: first screen, scan, answer, Summary.
4. **The served HTML** (U7, U8).
   - `/`, `/?board=A2` and `/?board=A2&lang=zh` each serve the placeholder, with no paste box, in the first frame.
   - Their titles are "EduBridge — A1 Quick Check", "EduBridge — A2 Quick Check" and 「EduBridge — A2 快速检查」.

**Not checked, because nothing landed:**
- J3 (addendum 1; R19);
- U11 (addendum 1; R20);
- U14's own line (withdrawn, `24af3ce`; R19).

The live screenshots are kept outside the repository; U12's show a teacher's name.

This record is a commit of its own. It goes out with the next push, as `18e069e` did.
