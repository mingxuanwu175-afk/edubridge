# A2 fix round 2 · ledger

Order: `docs/A2_fixround2_order.md` (architect, 2026-10-26, version 2; version 1 was never sent). Line numbers in the order are against `5772411`, this round's opening base for the recordings and replays of both boards.

## Release (the product owner, in the builder's chat)

On 2026-10-26 at about 02:07 Singapore time (2026-10-25 18:07 UTC), the product owner typed this in the builder's chat. It is the order's section 11 sentence, word for word:

> A2 修复轮 2 第 2 版（你上面复述的那份；暂存区两份文件以工单第二节 0.4 的 sha256 为准）：开始。判定改动 L（A2 扫描上限 4,000 改 20,000，A1 不变）我同意；第〇节第 3 条列的 zod 和数据形状改动我同意；第十二批的字先落地、上线后我统一看，包括 A1 页面上也会出现的几句（演示模式那两句、答错卡片"发出这条回答时确认了"、页脚那句、引文和增量条前面不再多空格），和 U17 那句定义也显示在扫描结果"自己动手的研究"那一行；门的改动我同意：新加的 12 道考题和它们的门、F43 的 questions 格声明集合加上 missing、计分格和及格线按算法重算（第 3 场裁定的重读冻结在当时的 285／257）、20,001 字那道边界考题；这一轮可以不等字批完就上线：按工单第九节的口径都过了，就可以上线；要靠我裁定才算过的，等我说「可以上线」；以后的补充令要是改判定、改学生看得到的字、改 zod 或数据形状、改 A1 的行为（本单写明的那几处以外）、改门或上线条件，我另外再打字同意。

It covers the order's release (「开始」) and its five consents:
1. the judgment change L: A2's scan cap from 4,000 to 20,000 characters, A1 unchanged;
2. the zod and data-shape changes of section 0 item 3;
3. batch 12 landing first, reviewed after launch, A1's new lines included, and the U17 definition shown on the scan row too;
4. the gate changes: the 12 new scan exams and their gates, `A2-F43`'s questions set adding missing, scored cells and pass line recomputed (the battle 3 ruling's re-read frozen at 285/257), and the 20,001-character boundary exam;
5. go-live under the conditional authorization of section 9.

## Opening (section 2)

- **0.1** The order, committed on its own: `93f42e8`. Privacy scan of its added lines: no name hit; one money-word line, the rules block quoting the rule that bans those words.
- **0.2** The untracked `AGENTS.md` deleted, `/AGENTS.md` ignored, and `CHANGELOG.md`'s line on it corrected: `e7c29dd`. `next dev` does not recreate it while `CLAUDE.md` exists (`writeAgentFiles` in `node_modules/next/dist/server/lib/generate-agent-files.js`); the Codex agent in the ChatGPT desktop app copied `CLAUDE.md` there when it started.
- **0.3** `5772411`, round 1's go-live record, goes out with this round's first push.
- **0.4** Both staging files match the order's sha256 (zh `05a57175…`, en `dd5d31a7…`), checked before the release and again before 0.5.
- **0.5** Batch 12 appended byte for byte to `docs/copy_batches_zh.md` and `docs/copy_batches_en.md`: `d8250d1`.

## M1 (section 3), measured 2026-10-26 02:20–02:28 Singapore time: ONE SCAN CROSSED THE LINE, STOPPED

**How.**
- A script and a vitest config kept outside the repository (root and the `@` alias point at the repository). Nothing in the repository changed.
- `MODEL_ATTEMPT_TIMEOUT_MS` raised to 180 s and `SERVER_DEADLINE_MS` to 600 s by a mock, so a slow call is timed instead of cut off. The self-check before the first paid call confirmed the raised values, the client's timeout, `claude-sonnet-5` and effort `low`.
- The scan: `runQuickScan` called directly with the whole text, which is the route's scan without its truncation. `clearVerdictCache` before every scan.
- The answer: the real `/api/answer` route, its hint cache and the verdict cache cleared before every turn. The hint's 8 s cap lives inside `answerHintBudgetMs()`, which the mock cannot reach, so the hint ran with its real 8 s; this is recorded as sent.
- Every model call recorded: time to the parsed body, every HTTP attempt (fetch wrapped before the client was built), tokens (uncached input, cache reads and writes, output, thinking), stop reason, the model that answered.

**Texts** (exam set and constructed text only; 20,000 characters each).
- **English:** every A2 exam draft, then every A1 exam draft, joined, first 20,000 characters (as in the pre-measurement).
- **Chinese, repeated:** the exam set has three Chinese drafts (`A2-F9_zh_twin_of_F1`, `A2-F21_zh_whole_assignment_sentence_outside_plan`, `A2-F21b_zh_same_sentence_inside_plan`; 1,141 characters in all), repeated in order to 20,000. The token load is right; the content repeats about 17 times.
- **Chinese, constructed** (the architect added it to the order): a whole Criterion A written for this measurement (A1, the A2 research plan with a table, A3, A4; people and product fictional). It has 20,027 characters, and the first 20,000 were used.
  - Checked before use against the four persona drafts and the library's full texts. The unit was runs of 4 Latin-script words, or 8 Han characters.
  - No shared run of prose. The only matches are numerals that the check reads as consecutive words, and the official name "MYP Design Criterion A".
  - The text stays outside the repository until it is cut into an exam.
- **Answer turns:** `A2-FA111_zh_q1-1_one_thing`'s Chinese answer, on each Chinese draft, five turns each, interleaved.

**Results.** 36 scans and 10 answer turns. Every call returned 200 from `claude-sonnet-5`, and nothing failed or degraded.

| group | runs | median | slowest | uncached input tokens | output (median / max) | thinking (median / max) |
|---|---|---|---|---|---|---|
| scan, English | 12 | 11.4 s | **91.4 s** | 7,633 | 1,150 / 8,000 | 439 / 8,000 |
| scan, Chinese repeated | 12 | 7.0 s | 7.6 s | 22,328 | 767 / 847 | 0 / 0 |
| scan, Chinese constructed | 12 | 7.0 s | 8.7 s | 21,984 | 764 / 768 | 0 / 0 |
| answer, Chinese repeated (judge) | 5 | 2.4 s | 6.8 s | 22,460 | 80 / 535 | 0 / 454 |
| answer, Chinese constructed (judge) | 5 | 12.0 s | 16.3 s | 22,116 | 886 / 1,317 | 805 / 1,253 |
| answer, Chinese constructed (hint) | 2 | 1.5 s | 1.6 s | 22,630 | 14 / 14 | 0 / 0 |

- The system prompt is cached: 9,341 tokens read from the cache on the scan, 4,540 on the answer judge.
- Scans over 25 s: 1; over 27 s: 1; over 30 s: 1. Answer judge over 25 s: 0. Hint over 8 s: 0. The hint ran only when the answer was not confirmed: twice on the constructed draft, never on the repeated one, where all five turns were satisfied.
- Every scan returned five of five satisfied.

**The scan that crossed:** English, run 6, 91.4 s in all, over two calls.
- The first call spent all 8,000 output tokens on thinking (stop reason `max_tokens`, 85.7 s) and returned nothing usable.
- The pipeline's repair call then answered in 5.6 s.
- In production, the first attempt is cut at 25 s. The transport retry would get at most 2 s before the 27 s deadline, less than the scan path's shortest attempt (`MIN_SCAN_ATTEMPT_MS`, 5 s), so no retry is sent and the scan ends as the rules-only degraded result.

**Against what came before.** The repository's metered battle records hold 1,479 scans by `claude-sonnet-5`, all at 4,000 characters or fewer: none stopped at `max_tokens`, none took over 25 s, and the slowest took 22.0 s. At 20,000 English characters, one of the 15 scans so far ran away: the 12 here and 3 in the pre-measurement. In Chinese at 20,000, none of 24 did.

### Disposition

Stopped under section 8 item 9.
- Section 4 and section 5 are not started; nothing in the product has changed.
- Reported to the architect, who decides next. The product owner has been told in the builder's chat.
