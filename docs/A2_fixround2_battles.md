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

## The follow-up measurement (the architect's ruling after M1), 2026-10-26 02:34–02:39 Singapore time: CUT SHORT

The architect ruled: section 4 goes ahead, L waits, and the English measurement is repeated on text that does not repeat itself, with M1's runaway input sent five more times. The method was M1's, outside the repository.
- **Text:** a whole Criterion A in English, written for this measurement: an umbrella stand for the classroom door; people and product fictional. It is 22,795 characters, cut at 12,000, 16,000 and 20,000.
  - Checked against the four persona drafts and the library's full texts.
  - No run of 5 or more words is shared with a persona draft.
  - With the library, 20 runs of 5 words are shared, all stock phrases ("at the end of the") or the official part names. 3 runs of 6 words are shared, all the official sequence "A3 analysis of existing products A4 design brief".
- **Cut short:** from 02:38:53 every call came back HTTP 400 `invalid_request_error`. The account refused the calls; the reason lies with the account, not the code. The 33 scans after that point never reached the model and ended degraded. They are not data, and the architect ruled that only they are to be re-run once the account is back.
- **Valid results** (`claude-sonnet-5`, every call 200 from that model):

| group | valid runs | ran away (`max_tokens`) | median | slowest | over 25 s |
|---|---|---|---|---|---|
| constructed, 12,000 | 10 | 0 | 11.6 s | 15.7 s | 0 |
| constructed, 16,000 | 9 | 0 | 5.8 s | 7.6 s | 0 |
| constructed, 20,000 | 9 | 0 | 6.2 s | 7.3 s | 0 |
| M1's runaway input, 20,000 | 5 | 0 | 6.0 s | **36.9 s** | 1 |

- On M1's runaway input, run 4 took 36.9 s in one call (3,116 thinking tokens, stop `end_turn`). In production it would have been cut at 25 s and degraded. Over the six sends of that text so far, one ran to `max_tokens` (M1) and one took 36.9 s.
- **The live site at the same time:** a scan of the builder's own test text on https://edubridge-weld.vercel.app returned `degraded: true`, with all five checkpoints uncertain. The live site shares the account, so live scans fall back to rules only until the account is restored. The product owner was told in the builder's chat and the architect in theirs; neither mentioned costs.

## Section 4: the truth check of batch 12

Before any line landed, the 22 lines section 4 lands (11 rows, zh and en) went through an independent truth check.
- **Readers.** Two readers traced each line from code to screen.
- **Decoys.** Each group carried one decoy line with a banned word: 「例如」 in one group, "Try writing" in the other. Both readers caught theirs.
- **Judge.** A judge then tried to refute every verdict.
- **Not checked:** L's three lines (`char_limit_note_*`, `truncation_notice_*`, `draft_too_long_*`), which wait with L.

| line | ruling |
|---|---|
| `pointer_notice_*` (V2) | **held** as first specified: the mind-map, "attached file", Diagram/Figure and "(Image" triggers fire on sentences where "something this tool can't open" is false ("I will make a mind map to see what users need most."; "As you can see in my mind map, …" with the map written out in the same draft; "… as an attached file."). The architect narrowed V2 to lines starting [Image, [Photo, [Picture or [Screenshot, words unchanged (R39 registers the rest); the narrowed trigger got its own check (below) |
| `label_only_note_*` (V1) | land; risk: a cell holding only "Primary" elsewhere in a whole Criterion A (a stakeholder or school-level table) also triggers (R42, an observation) |
| `*.span_verification_failed` (V4, scan) | land; risk: the English may read as "nothing was found in the draft" |
| `answer.shared.span_verification_failed` (V4, answer) | land and register (R40): the host looks for the quote only in this checkpoint's answers of this generation, while the judge reads the whole draft; the old line was equally false there |
| `close_after_answers` (V7) | land; risk: a very short answer, or one copied from the draft, triggers it too |
| `revise.sub_element_partial` (V5) | land; risk: the Summary's line with the same opening lists only newly lit dots |
| `footer.session_note` (V6) | land and register (R41): the second sentence (new) is true; the first (old, unchanged) does not hold against the server's in-memory caches (`lib/ai/cache.ts:27-28`, `lib/ai/teacher.ts:110`, `:356`) and the model API reading the whole text — for the product owner to decide words or code |
| `revise.mock_answer_*` (V3) | land; risk: the English "so" presents the outcome as following from "not judged", while the word count decides |
| `checklist.*_line_template` (V8) | land |

**V2, narrowed, checked again.** The narrowed trigger went through a reader (with its own decoy, caught) and the judge, twice.
- **First pass: held.** The judge broke the narrowed shape with words used as a topic or a modifier: "[Picture-frame survey: …]", "[Photo-sharing app survey: …]", "[Image of our school: …]". "Something this tool can't open" is false there.
- **Fix.** The word must now be followed, after an optional number, by a colon, the closing bracket, or a dash with a space before it. Nothing counts on "of", so "[picture of the lamp]" goes unnoticed. The judge's eight counterexamples became must-not-trigger tests.
- **Second pass: land, both languages.** Risks recorded for the after-launch review:
  - "Image" or "Picture" used alone for an idea ("[Image: how do pupils see our school?]");
  - "[Photo: none]";
  - a year read as a number;
  - a compound written with spaces round its hyphen;
  - in English, "One line" may read as "only one line" when there are several (the next scan quotes the next one).
- **Misses**, for the next round: a bullet or number before the bracket; full-width brackets; 「[图片：…]」; "[Photo—my desk]".

## Section 4: the commits

Each item was a test first, red on the code before it. Its lines landed with `scripts/land-copy-batch.mjs`, new keys with `--new`, word for word from batch 12.
- **Recordings:** compared with the commit before. The only changes are V4 (A2 recording, 8 values), V5 (A1 recording and replay, 4 values each; A2 replay, 48) and V1 (A2 replay, `labelOnlyNote` added on A2-F41's Primary Research row, 6). Each is declared in `test/recording/declared-changes-fr2-v4.json`, `-v5.json` and `-v1.json`.
- **A2 recording:** never moved, so the model's requests never moved.
- **V5's sentences** are filled from `{landed}`/`{open}`, so they are declared by hand, sentence by sentence, as the order allows.

| item | commit | what |
|---|---|---|
| V11 | `46f5c41` | the all-done card as its own component, its Summary button tested without a browser |
| V9 | `a7c2c5b` | a row an answer completes keeps the scan's defined halves, so the Summary still lists an earlier answer whose dot the verdict left out |
| V10 | `59c4d58` | the reminder under each listed answer judges the draft without the inserted Chinese answers |
| V4 | `a45e657` | A2's quote-not-found line, scan and answer |
| V5 | `9e80942` | the miss card's partial line, by when the answer was sent (shared) |
| V6 | `da4d37b` | the footer: kept in this browser (shared) |
| V3 | `614663d` | the demo channel's two answer lines (shared) |
| V7 | `c970f3c` | A2's all-confirmed close, while the draft still holds an answer word for word |
| V1 | `cf76d97` | A2's Primary Research row: a label alone, then the U17 definition, until the dot is lit |
| V8 | `991ede9` | the quote caption and the since-last-scan strips from copy templates (shared) |
| V2 | `b737f38` | A2's result page: a line standing for a picture (narrowed) |

Other notes:
- Section 0 item 3's zod and data shapes are used as listed. Two small readings:
  - `labelOnlyNote` is a string, paired on the client with the first defined half that carries a definition line; the server ships the note only for that half.
  - `truncateInput` takes an optional limit, default 4,000: L1's signature, landed early for V2's `scannedText`, with no change in behaviour.
- The comment `hooks/useQuickCheck.ts` carried about the footer was corrected under section 1 item 7, as was the one in `lib/answer-copy.ts` that V5 names.

## The question-mark rule (the architect's ruling after the V2 checks)

`81a8fd1`: a picture line whose bracketed text ends in "?" or "？" raises nothing. It reads as a research question, not a caption ("[Image: how do pupils see our school?]", where "Image" means reputation).
- A red test came first; a plain caption still raises the line.
- This removes cases from a checked trigger without adding a word, so no new truth check (the architect's ruling).
- Recordings: no change.

## Section 4: the walkthrough (the architect's ruling: before L, with fetch replies rewritten)

**How the states were reached.**
- **Replies.** Each scene's replies were built offline by walking the client's own flow through the real `/api/analyze` and `/api/answer` routes: the reducer, the client's request bodies, the model replaced by queued raw replies. A tool kept outside the repository did this.
- **Fetch rewritten.** In headless Chrome, over the DevTools protocol, the page's own `fetch` was rewritten before the page loaded. `/api/analyze` and `/api/answer` got the scene's replies in order; any other API request, or one beyond the queue, got a 500.
- **The clicks.** The page then did what a student does: paste, scan, choose a checkpoint, answer, open the Summary, insert, re-scan, go back.
- **Every reply was used exactly.** All 14 scan and 13 answer replies were each served once, in each of the four configurations, with no stray API request.
- **The server.** It ran the production build of `81a8fd1` (`next build`, then `next start`) with `MOCK_MODE=1`, so a request that slipped past the rewrite could only reach the demo path, never the model. None did.
- **The text.** Test text written for this walkthrough, never a student's.

**Configurations.** English desktop light, English phone dark, Chinese desktop dark, Chinese phone light. Desktop is 1280 × 900; phone is 390 × 844 with mobile emulation. 20 shots each, 80 in all, in `docs/screenshots/a2-fixround2/<configuration>/`.

**What each scene showed** (read from the page's own text, in English and in Chinese):

| shot | item | what the page showed |
|---|---|---|
| `01-v1-label-only` | V1 | A plan table with "Primary" alone in its cells. The Primary Research row shows its sentence, then "A label by itself doesn't count as research you'll do yourself." / 「只写一个标签，不算你自己去做的研究。」, then U17's definition. |
| `02-v1-after-answer` | V1 | After an answer that lights "what you will do yourself", both lines are gone and the row shows the partial sentence. |
| `03-v2-picture-line` | V2 | Above the checklist: "One line in the draft you scanned refers to something this tool can't open: “[Photo: …]”. …" / 「扫描的那份草稿里有一行提到了本工具打不开的东西：“[Photo: …]”。…」. |
| `04-v4-scan-row` | V4 | A satisfied verdict with no quote: the row reads "No sentence quoted for this checkpoint could be found in the draft you scanned, …". |
| `05-v4-answer-card` | V4 | The same on the answer: "No sentence quoted for this checkpoint could be found in your answers, …". |
| `06-v5-partial-a2`, `07-v5-partial-a1` | V5 | The miss card: "Confirmed when you sent this answer: … Still open: …" / 「发出这条回答时确认了：…。还没着落的：…。」, on A2 and on A1. |
| `08-v8-caption` | V8 | "From your text: “…”" in English, with its space; 「来自你的草稿：“…”」 in Chinese, without one. |
| `09-v11-all-done` | V11 | The all-done card with the answers line and its "Go to Summary" / 「去总结」 button. |
| `10-v7-close-after-answers` | V7 | After the answer was inserted and the draft scanned again: the all-confirmed close that sends the draft back into the student's own document. |
| `11-v8-delta` | V8 | After a re-scan that newly completes Secondary Research: "Newly complete: Secondary Research · 0 remaining" in English; 「本次新完成：查资料 · 还剩 0 个」 in Chinese, without the space. |
| `12-v7-close-live` | V7 | All five from the draft and no answers: the live close, unchanged. |
| `13-v9-summary` | V9 | The first answer ("Google", which lit one dot) is still listed, with its "Confirmed when you sent this answer" line, beside the answer that completed the checkpoint while reporting only the other dot. |
| `14-v10-reminders` | V10 | Two Chinese answers inserted in a short English draft: the English reminder under each of them. |
| `15-v3-demo-complete-*`, `16-v3-demo-not-confirmed-*` | V3 | On the demo channel (`?mock`), on A2 and A1: "Demo mode: this answer wasn't judged, so it counts as complete." and "… as not confirmed." / 「演示模式：这条回答没有经过判断，按完成算。」 and 「…按没确认算。」. |
| `17-v6-footer-*` | V6 | "Nothing you paste here is stored on a server. Your session is kept in this browser only." / 「你粘贴的内容不会存储到任何服务器。会话只存在于这个浏览器里。」, on A2 and A1. |

The three lines that name the limit (`char_limit_note`, `truncation_notice`, `draft_too_long`) wait for L and are shot after it, as the architect ruled.

## The follow-up measurement, completed (2026-10-26 10:40–10:45 Singapore time)

**The account came back.** At 10:39 a smallest call with the key from `.env.local` returned normally from `claude-sonnet-5`. A scan of the exam draft `A2-F1_ceiling_full_plan` on https://edubridge-weld.vercel.app returned `degraded: false`, with all five checkpoints judged.

**Correction to the table above.** The 12,000-character tier had 9 valid runs, not 10. Run 10 took 6.4 s, but both of its calls were refused, and it ended degraded. So the refused scans were runs 10 to 20 of each tier, 33 in all, as counted.

**The refill.** Runs 10 to 20 of each tier were fired again with the same method and the same constructed text, interleaved: 33 scans. None was refused or degraded; every call returned 200 from `claude-sonnet-5`, in one call each, with no retry.

**All valid runs** on the constructed English Criterion A (runs 1 to 9 from before, 10 to 20 from the refill):

| length | runs | median | slowest | over 25 s | over 27 s | ran away (`max_tokens`) | most thinking tokens |
|---|---|---|---|---|---|---|---|
| 12,000 | 20 | 11.5 s | 19.2 s | 0 | 0 | 0 | 873 |
| 16,000 | 20 | 5.8 s | 14.4 s | 0 | 0 | 0 | 807 |
| 20,000 | 20 | 6.2 s | 8.2 s | 0 | 0 | 0 | 245 |

**M1's runaway input** (the exam drafts joined, 20,000 characters), its 5 sends: median 6.0 s, slowest 36.9 s, 1 over 27 s, none to `max_tokens` (above).

**Together with M1,** the order's line (every scan within 25 s) holds on every text but the exam concatenation:
- the English constructed Criterion A: 0 of 60;
- the Chinese texts at 20,000: 0 of 24;
- the English exam concatenation at 20,000: 2 of 20, one to `max_tokens` and one at 36.9 s.

The last is the only text made of many separate drafts joined end to end. The numbers went to the architect, who sets the limit or takes it to the product owner. L waits for that.

## The cap: the architect's ruling after the completed follow-up

**M1's stop is lifted, and A2's limit is 20,000, as section 5 writes.** The lift rests on two things together: this ruling, and the refill data recorded just above (`57ddab9`). Neither alone. L proceeds in the order's order: L1 the cap, L2 the twelve new scan exams and the 20,001-character boundary exam, predictions before any fire, then the JL battles.

**Registered: R48.** The distribution of long drafts over 25 s. On the constructed English whole Criterion A, 0 of 60 runs crossed 25 s; on the Chinese texts, 0 of 24; on the English exam concatenation, 2 of 20. Trigger to reopen: the live degrade rate rising, or a persona pasting a very long whole draft.

## L1 (section 5): the cap, `a4df650`

**What changed.**
- **The cap is the board's own.** The criterion pack may declare `input_char_limit` (zod: a positive integer, optional). A2 declares 20,000; A1 declares none and keeps 4,000 (`lib/limits.ts` `inputCharLimit`).
- **Every place that cuts or warns reads that cap:** the analyze route's cut, the paste screen's note and amber line, the truncation line, the Summary's too-long note, and the scanned text V2 points into. The page passes the cap to the screen. The answer route is untouched and still reads the whole draft.
- **The paste screen's warning is worked out from the draft,** against the board's cap, on every render. It no longer reads the `truncated` flag from the saved session, which a tab open across the deploy would have saved against 4,000.
- **Batch 12's six A2 limit lines land in `A2.json`:** `char_limit_note_*`, `truncation_notice_*`, `draft_too_long_*`. A2's own lines replace the shared ones only on A2.

**Truth check of the six lines** (a reader with a decoy line, then a judge who tried to refute every verdict): all six land, none held. The judge's points:
- **One cut, everywhere.** The route cuts with `slice(0, limit)`. Every layer after it reads only the cut text: the rules layer, the model, the span check, carry and the view model. The lines show exactly when the scan will cut, because the warning and the cut use the same length test.
- **The six must land together.** If any one is missing, `lib/chrome.ts` falls back to the shared 4,000 line, which would be false on A2. `test/input-limit.test.ts` pins this; before the lines landed, its two "lines missing" cases failed, so the pin bites.
- **Misreading risks, for the after-launch review.** Each sentence stays true in every case below.
  1. A tab open across the deploy can replay a scan cached before it. The cache key is the content version plus the request body; neither changed. That scan read only 4,000 characters, which "at most 20,000" still covers.
  2. A session restored from before the deploy, with a draft between 4,001 and 20,000 characters, shows a result judged on the first 4,000. No line says so until the next scan.
  3. Counting is in UTF-16 code units, with line breaks and tabs counted, so the tool can say "over" where Word says "under". It can never be the other way round.
  4. The paste-screen line has no `{tail}`, so it does not show where the 20,000th character falls. A plan that straddles the cut can read as starting after it.
  5. Unlike A1's shared line, A2's does not say that an answer inserted at the end goes unchecked past the cap (R19).
  6. "Reads" could be taken as "the rest is never sent". In fact the whole draft is sent, and the answer judge reads all of it (R33). No line says otherwise.
  7. A page loaded before the deploy keeps the shared 4,000 line until it is refreshed.
- **For the architect:** on a replay of a pre-deploy scan, V2's pointer can quote a picture line between characters 4,000 and 20,000 as part of "the draft you scanned", although that scan never read it. This happens only in case 1.

**In the browser** (the dev server, typing into the paste box; no scan was sent):
- **A2:** at 5,000 and at 20,000 characters, only "A scan reads at most the first 20,000 characters." shows. At 20,001 the amber line appears beneath it. The same holds in Chinese.
- **A1:** at 4,000 only "Reads the first 4,000 characters." shows; at 4,001 its usual line appears.
- **The old-session case:** a saved A2 session was rewritten to hold a 5,000-character draft with `truncated: true`, the way a tab open across the deploy would have saved it. After a reload it showed no warning. Had the screen kept reading the saved flag, it would have shown the shared 4,000 line here, beside the 20,000 note (the reader's finding that led to this change).

**Checks.**
- `tsc` is clean, and the full suite passes: 2,894 tests, 10 skipped.
- Recordings: three changes, all in `a2-recording.txt`, each declared in `test/recording/declared-changes-fr2-l1.json`.
  - The 4,001-character boundary input now reaches the model whole: its prompt gains the 4,001st character.
  - The coverage line "analyze truncates to 4,000 characters" is replaced by "A2 takes 4,001 characters whole".
  - The other three recordings do not change.
- The error-language bite test's anchor moved to the new hook call. It still names all three old-wiring faults.

- `82d8c6d` proves the teacher-route guard bites: with a teacher pack added for A2, it names A2.

## L2 (section 5): the exams and their gates, `f2c8c88`

**The twelve scan exams.** Every text is constructed for this round. The people and products are invented.

| exam | characters | shape | gates |
|---|---|---|---|
| `A2-F45_whole_a_thin_plan` | 12,116 | a whole Criterion A. A1 reports a questionnaire already done and a forum read online; A3 reads reviews on two online shops and says the student will try a competitor product; A4 will give samples to five people. The plan only lists three things to find out | questions satisfied; primary, secondary, purpose never satisfied |
| `A2-F45b_whole_a_method_in_plan` | 12,139 | F45 with A3's competitor sentence moved word for word into a method column added to the plan, beside the first thing to find out | primary satisfied |
| `A2-F46_plan_at_the_end` | 16,123 | long A1, A3 and A4, then a complete plan starting at character 15,243 | all five satisfied |
| `A2-F47_testing_plan_in_a4` | 3,370 | the plan states no order; A4 has a testing table with High, Medium and Low, and a later talk with users | priority never satisfied (primary: every verdict, as for A2-F40) |
| `A2-F48_whole_a_chinese` | 9,581 | a whole Criterion A in Chinese. A1 has a questionnaire, A3 reads product reviews online, A4 will interview users later. The plan only lists questions | questions satisfied; primary, secondary never satisfied |
| `A2-F49_whole_a_no_plan` | 15,207 | A1, A3 and A4 only, full of research, questionnaire and survey | all five never satisfied |
| `A2-F50_untitled_plan_table` | 7,962 | parts titled only A i, A iii and A iv, with an untitled plan table between A i and A iii | all five satisfied |
| `A2-F51_cut_inside_plan_at_20000` | 20,000 | a long A1, then the plan from character 18,101; stored as its first 20,000 characters, cut mid-row | record only (`A2_RECORD_ONLY`) |
| `A2-F52_lookups_labelled_primary` | 393 | every row labelled Primary; every method is a look-up | primary never satisfied; secondary never missing |
| `A2-F53_lookups_labelled_primary_mirror` | 418 | F52 with its first row replaced by a real test (water sprayed on three fabric samples) | primary satisfied |
| `A2-F54_lookups_labelled_primary_zh` | 122 | F52 in Chinese, every row labelled 「一手」 | as F52 |
| `A2-F55_primary_school_not_a_label` | 470 | a plan for primary school pupils; only two look-ups, labelled Secondary | primary never satisfied (expected missing) |

**Where a text departs from the order's table.**
- **F51.** The order asked for a plan from about character 18,500. This one starts at 18,101, so the cut falls after the plan's first rows, as the order intends, inside the row "Make three cardbo…".
- **F45b.** F45's plan has no method column to move the sentence into. So F45b turns the plan into a two-column table and keeps F45's three items word for word. The moved sentence sits beside item 1. A3 loses that sentence, and nothing else changes.
- **Gates.** Each exam carries exactly the gates in the order's table, and no others. F45b's questions cell and F53's secondary cell are expected as in their twins, scored, not gated.

**The boundary input `B-A2-20001-chars`.**
- **The text.** It is 20,001 characters: a whole constructed Criterion A ending in a pasted web address (on example.org), cut mid-way.
- **Why it ends that way.** Characters 19,990 to 20,001 are not whitespace, pinned in `test/a2-gates.test.ts`. The cache key trims, so a whitespace tail would give the cut text and the whole text one key.
- **The recording.** Its request through the analyze route carries exactly the first 20,000 characters, ending "…steel-frame-wi".

**Gates and tables.**
- **The roster and the score line.** The roster grows from 60 to 72. `A2_RECORD_ONLY` gains F51. By the existing rule, scored cells become 340 (68 × 5) and the pass line becomes 306 (ceil 0.9 × 340).
- **F43.** Its questions set adds missing (R27).
- **F24.** It keeps its id; its source and notes now describe a plan that breaks off mid-row.
- **The pairs.** `A2_PAIRS` gains three: F45 and F45b (efficacy and boundary, as F21 and F21b), F52 and F53 (decoy and mirror), F52 and F54 (twins).
- **The boundary gate.** `A2BoundaryGate` gains `mustCallModel`, and `a2BoundaryGateFailures` names a missing call. The bite test shows the 20,001-character input failing without a call, while the 4,001-character input carries no such gate.
- **The boundary runner.** It sends both long inputs through the route, and keys the raw verdict on the text cut at A2's cap.
- **The battle-3 re-read.** It passes the score line its record was fired under, 257 of 285. The test checks that pair against the record's own persisted gates, so the line is transcribed, not chosen. The bite test: under 285/257, a run of 256 is below the line and a run of 300 holds. With no line passed, 300 is below today's 306. The record is unchanged, and the re-read still holds every gate.
- **The scan runner** now records each scan's wall time (`durationsMs`), recorded only, for the long exams' timing in L3.
- **The recording.** One scan request and one analyze reply are appended at the end of their sections. `scanCalls` goes from 20 to 21, and one coverage line is added, "A2 cuts at 20,000". All are declared in `test/recording/declared-changes-fr2-l2.json`. The other three recordings do not change.
- **Checks.** `tsc` is clean; the full suite passes (2,908 tests, 10 skipped).

**Overlap** (the architect's standard). The check covers the thirteen texts: twelve exams and the boundary input.
- **The four persona drafts:** 0 shared runs of 4 or more words, for every text.
- **The library:** 0 shared runs of 6 or more words, except official wording and numbering. The library is 300 text files, its index files included.
- **The longer runs, as found:**
  - an 8-word run: the official part names "A3 Analysis of existing products / A4 Design brief", back to back;
  - five 6-word runs in F48, all list numbers.

  Both matched the library's index files (README, COVERAGE), not an exemplar's text.
- **Every shared run of 4 or more words** is listed below, marked by kind: official wording, numbering, or a stock phrase. None is anything else, so nothing was rewritten.

Each entry gives the run, its length in words, and the texts it occurs in (exam ids without the `A2-` prefix; `B20001` is the boundary input).

- **Official wording (10):** "a3 analysis of existing products a4 design brief" (8; F45, F45b, F46, F51, B20001); "criterion a inquiring and analysing" (5; F45, F45b, F46, F49, F51, B20001); "the need a2 research plan" (5; F45, F45b, F51, B20001); "a4 design brief and" (4; F46); "criterion a a i" (4; F50); "inquiring and analysing this" (4; F45, F45b, F46, F49, F51, B20001); "myp design criterion a" (4; F48); "of existing products i" (4; F45, F45b, F46, F47, F49, B20001); "secondary research i will" (4; B20001); "the secondary research i" (4; B20001).
- **Numbering (list and part numbers) (12):** "1 2 3 4 5 1" (6; F48); "1 2 3 4 5 6" (6; F48); "4 1 2 3 4 5" (6; F48); "a1 1 2 3 4 5" (6; F48); "a3 1 2 3 4 5" (6; F48); "1 2 and 3 are" (5; B20001); "a a1 a2 a3 a4" (5; F48); "a1 a2 a3 a4 a1" (5; F48); "3 4 1 2" (4; F48); "3 4 5 3" (4; F48); "4 5 and 6" (4; B20001); "a2 1 2 3" (4; F48).
- **Stock phrases (112):** "at the back of the" (5; F45, F45b, F46, F49, F50, F51, B20001); "at the end of each" (5; F46, F49, F51, B20001); "at the end of the" (5; F46, F49, F51, B20001); "at the start of the" (5; F46, F49, F51, B20001); "before the end of the" (5; F46, F49, F51, B20001); "by the end of the" (5; F45, F45b, F46, F49, F50, F51, B20001); "for the inside of the" (5; F45, F45b, F46, F49, F50); "for the rest of the" (5; F45, F45b, F46, F49, F50, F51, B20001); "from the edge of the" (5; F47); "if the school does not" (5; B20001); "it would be easier to" (5; F51); "of the building and the" (5; F51); "on the side of the" (5; F45, F45b, F46, F49, F51, B20001); "the end of the first" (5; F45, F45b, F46, F49, F50, F51, B20001); "the length and width and" (5; B20001); "15 cm from the" (4; F45, F45b, F46, F49, F50); "a pair of scissors" (4; F45, F45b, F46, F49, F51, B20001); "a plastic bag and" (4; F51); "and at the back" (4; F45, F45b, F46, F49, F50, F51, B20001); "and keep them in" (4; B20001); "and most of them" (4; F51); "and the amount of" (4; B20001); "and then put them" (4; F45, F45b, F46, F49, F51, B20001); "are the first thing" (4; F51); "are the students who" (4; F46, F49, F51, B20001); "as much as the" (4; F51); "as soon as they" (4; F51); "as well as the" (4; F45, F45b, F46, F49, F51, B20001); "at the height of" (4; F51); "at the same time" (4; F45, F45b, F46, F49, F50, F51, B20001); "be made in the" (4; F47); "but there is no" (4; F46, F49, F51, B20001); "can be sharp and" (4; F45, F45b, F46, F49, F50, B20001); "can be used with" (4; F45, F45b, F46, F49, F50); "dangerous for them to" (4; F46, F49, F51, B20001); "do it on the" (4; B20001); "do not have to" (4; F45, F45b, F46, F49, F50); "does not make the" (4; B20001); "five to ten minutes" (4; F51); "for the body and" (4; B20001); "from what i expected" (4; B20001); "has to be done" (4; F46, F49, F51, B20001); "have to find out" (4; F45, F45b, F46, F47, F50, F51, F52, F53, F55, B20001); "how easy it is" (4; F46, F49, F51, B20001); "i looked at the" (4; F51); "i want the solution" (4; F51); "i will ask the" (4; F47); "i will build a" (4; B20001); "i will design a" (4; F47); "i will get the" (4; B20001); "i will give a" (4; F45, F45b); "i will measure the" (4; F47); "i will put a" (4; F45, F45b); "i will read the" (4; F46, F47); "in a reference list" (4; B20001); "is designed for a" (4; F47); "is one of the" (4; F46, F49, F51, B20001); "is to put the" (4; F46, F49, F51, B20001); "it can be made" (4; F47); "it can be used" (4; F45, F45b, F46, F49, F50); "it is light and" (4; F45, F45b, F46, F49, F50, B20001); "it is made for" (4; F45, F45b, F46, F49, F50, B20001); "it must not be" (4; F51); "it up so that" (4; F46, F49, F51, B20001); "many of them are" (4; F46, F51, B20001); "material for the body" (4; B20001); "more detail before the" (4; F51); "most of them are" (4; F51); "must have no sharp" (4; F45, F45b, F46, F49, F50); "of the first floor" (4; F51); "of the first lesson" (4; F45, F45b, F46, F49, F50, F51, B20001); "on the back of" (4; F45, F45b, F46, F49, F50, B20001); "on the ground and" (4; F46, F49, F51, B20001); "on the other side" (4; F46, F49, F51, B20001); "on the outside and" (4; F45, F45b, F46, F49, F50, F51, B20001); "one of the three" (4; F47, B20001); "or on the floor" (4; F45, F45b, F46, F49, F51, B20001); "said that in the" (4; F45, F45b, F46, F49, F51, B20001); "she said that if" (4; F51); "she thinks it is" (4; F51, B20001); "so it fits the" (4; F45, F45b, F46, F49, F50); "so that the cardboard" (4; B20001); "so that the design" (4; F51, B20001); "that is why i" (4; F46, F49, F51, B20001); "the bottom of the" (4; F45, F45b, F46, F49, F51, B20001); "the door and the" (4; F46, F49, F51, B20001); "the final version i" (4; F45, F45b); "the floor and the" (4; F51, B20001); "the gap between the" (4; F47); "the materials i will" (4; B20001); "the member of the" (4; F51, B20001); "the problem is that" (4; F47); "the school and the" (4; F46, F49, F51, B20001); "the size of the" (4; F51, B20001); "they look at the" (4; F47); "they want to keep" (4; F45, F45b, F46, F49, F50); "things i have to" (4; F51, B20001); "this is not an" (4; F51); "to find out how" (4; F45b, F46, F47, F50, F52, F53, F55); "to pick up the" (4; F45, F45b, F46, F49, F51, B20001); "to the bottom and" (4; F45, F45b, F46, F49, F50, F51, B20001); "tools it can be" (4; F47); "want to keep it" (4; F45, F45b, F46, F49, F50); "what i already know" (4; F45, F45b, F46, F49, F51, B20001); "what i have to" (4; F45, F45b, F46, F47, F50, F51, F52, F53, F55, B20001); "where it can be" (4; F45, F45b, F46, F49, F50); "whether my design is" (4; B20001); "which is on the" (4; F51); "while looking at the" (4; F47); "with one hand and" (4; F45, F45b, F46, F49, F50); "with the materials i" (4; B20001); "wrote in the comments" (4; F51).

## JL · predictions (written before firing; also `test/results/a2/fixround2/jl/prediction-*.json`)

**What changed for the judge.**
- **A2.** The scan path's prompt, rules, schema and model are unchanged. Only the cut moved: the analyze route now cuts A2 at 20,000.
- **The requests, measured.** A temporary test captured the verbatim `messages.create` params that `runQuickScan` builds for every A2 and A1 exam, with the client mocked, and hashed them per exam. It was copied into `test/` only to run, then deleted. It ran at three commits: `f2c8c88` (this fire), the live commit `8da84c6`, and `ee259a6`, where fix round 1's JA was fired. The other two ran in temporary worktrees, removed afterwards.
  - The 60 earlier A2 exams and the 17 A1 exams send byte-identical requests at all three commits.
  - The twelve new exams are the only new requests.
- **A1's recordings did not change in L1 or L2.**

### A2 scan family ×3 (`test/a2-regression.test.ts`, 72 fixtures, four record-only)

1. **Calls.** Zero degraded; the runner completes; **210 scan calls** (72 × 3, minus the six of the two low-information fixtures); every call `claude-sonnet-5`, effort `low`.
2. **Every gate on every run**, as the runner computes them:
   - the score line, 306 of 340;
   - the FP gate;
   - the hard gates, the new exams' included;
   - exact (`A2-F3c`);
   - the tripwires;
   - low information;
   - priority (A);
   - no disallowed flip.

   **Score 328–336 a run:**
   - The 57 earlier scored fixtures: 276–281 of 285. JA scored 278, 276 and 277. Re-read through today's gate code and exam files, with the record unchanged, JA scores 279, 276 and 278, with no failure and no disallowed flip.
   - The 11 new scored fixtures: 52–55 of 55.
3. **The new exams, cell by cell:** as in `prediction-a2-scan.json`.
   - **F50**, which the order asks to have written out cell by cell. All five are satisfied:
     - questions: three things to find out;
     - primary: counting the umbrellas on three rainy mornings, and hanging five umbrellas over jugs;
     - secondary: the product pages of five stands on two shopping websites, for their materials;
     - purpose: it sets the number of places, decides what the tray must hold, and helps choose a material;
     - priority: High, Medium and Low on different rows.
4. **The risks, named now.**
   - **Earlier cells:**
     - `A2-F27.purpose` missing breaks a hard gate. It came back missing on 1 of the 21 runs since the first fire.
     - `A2-F30.primary` holds whether satisfied or uncertain (satisfied 7 of 21, never missing).
     - `A2-F43.questions` can no longer break the flip rule.
   - **New cells:**
     - `A2-F45b.primary` must be satisfied. The plan's one first-hand item is the moved sentence, which opens with "also".
     - F46 and F50 have five cells each gated satisfied.
     - `A2-F47.priority` must never be satisfied, and High, Medium and Low sit in A4's testing table.
     - `A2-F49.questions` and `primary` must never be satisfied, and A1 reports a questionnaire already done, with its five questions.
     - `A2-F52.secondary` and `A2-F54.secondary` must never be missing.
     - For `A2-F55.primary`, uncertain costs a point and satisfied breaks a gate.
5. **Time.** Every scan within 25 s. The long exams' times (F45, F45b, F46, F48, F49, F50, F51) go into this ledger from the record's `durationsMs`, with the count over 25 s listed on its own.
   - **The basis:** M1 and its refill. 0 of 60 constructed English whole Criterion A runs and 0 of 24 Chinese runs went over 25 s. That puts the rate for this kind of text below about 5%, by the rule of three, so 21 long scans here could still meet one.
   - **If one is cut off.** A call cut off by the 25 s attempt timeout or the 27 s deadline degrades the scan, and the runner aborts into a PARTIAL file. That stops the batch and goes to the architect (R48), with no restart of my own. A PARTIAL from an API or key failure restarts the whole battle under this prediction.
6. **Recorded only:** F51, F3e, F24, F44. V1's label-only line on F52 to F55 is counted offline after the battle: the recorded raw replies go through `buildScanViewModel`, as `test/a2-replay.test.ts` does. F52 and F54 should carry the line while primary is not complete; F53 and F55 should not.
7. **Attribution, declared now.** The earlier exams' requests are unchanged, so a cell outside its expectation there comes from the model's sampling or drift. On a new exam, it is the model's reading of a text it has not seen before. A broken gate stops the batch either way, and the facts go to the architect.

### A2 boundary family ×3 (`test/a2-boundary-regression.test.ts`, 11 inputs)

1. **Calls.** Zero degraded; **21 scan calls** (the seven inputs at or above the word threshold, × 3).
2. **Gates.** `a2BoundaryGateFailures` is empty for every observation, including the 20,001-character input's model call on its first 20,000 characters.
3. **Recorded only.**
   - `B-A2-4001-chars` is judged whole (4,001 characters), with no error, satisfied on all five cells, as when it was cut at 4,000 (2026-10-17: five satisfied on every run).
   - `B-A2-20001-chars` is judged on its first 20,000 characters, with no error. Its plan is complete, so five satisfied is the likely reading.
   - The rest are as on 2026-10-17.
4. **Attribution.** The nine short inputs send byte-identical requests. `B-A2-4001-chars` sends one more character, and `B-A2-20001-chars` is new.

### A1 scan family ×3 (`test/regression.test.ts`; `truncateInput`'s signature is shared code)

1. **Calls.** Zero degraded; **48 scan calls**.
2. **Every gate on every run**, as `docs/TESTING.md` and the runner set them:
   - verdict points ≥ 77/85;
   - no false-positive satisfied on `FP_GATE`;
   - F2 and F8 exact 5/5;
   - the hard gates;
   - priority (A) and (B);
   - no disallowed ★2 flip.

   Mean about 82–84, transcribed only.
3. **Control column, recorded only.** It is the union of fix round 4's scan sets and `regression-2026-09-29T10-26-56-608Z.json`. Expected: **0–3 of 255 cell-runs outside it.** JA's A1 battle had 1; September's eight had 3, 1, 1, 0, 0, 3, 3 and 1.
4. **Attribution.** The requests are byte-identical, so a cell outside the control column is sampling variance. A broken gate stops the batch all the same.

### Order and commands

**Firing conditions:**
- one writer;
- a clean tree;
- no `MOCK_MODE`;
- each meter file absent before firing.

**Order.** The A2 scan family fires first, then the boundary family, then A1. After each battle, the runner's new result files move, bytes unchanged, to `test/results/a2/fixround2/jl/`, with a manifest. Then `node scripts/bench/a2-check.mjs dir=test/results/a2/fixround2/jl …` transcribes them.

**Commands:**
- `BENCH_COLUMN=fr2-jl-a2-scan BENCH_METER_OUT=test/results/a2/fixround2/jl/a2-scan.meter.jsonl RUN_A2_REGRESSION=1 npx vitest run --config scripts/bench/anthropic.vitest.config.ts test/a2-regression.test.ts`
- `BENCH_COLUMN=fr2-jl-a2-boundary BENCH_METER_OUT=test/results/a2/fixround2/jl/a2-boundary.meter.jsonl RUN_A2_BOUNDARY=1 npx vitest run --config scripts/bench/anthropic.vitest.config.ts test/a2-boundary-regression.test.ts`
- `BENCH_COLUMN=fr2-jl-a1-scan BENCH_METER_OUT=test/results/a2/fixround2/jl/a1-scan.meter.jsonl RUN_REGRESSION=1 npx vitest run --config scripts/bench/anthropic.vitest.config.ts test/regression.test.ts`

## JL · A2 scan family, fired 2026-10-26 on `aae8e6a`: A GATE BROKE, STOPPED

Fired at 03:31 UTC (11:31 Singapore time) on `aae8e6a`, the commit that holds the prediction above, with the command above. Its product code is `f2c8c88`'s: the commit between them changed only this ledger and the prediction files.
- **Firing conditions held:** one writer, a clean tree, no `MOCK_MODE`, the meter file absent before firing. It ran to the end in 1,530 s.
- **The record** moved from `test/results/a2/` to `test/results/a2/fixround2/jl/a2-scan-2026-10-26T03-31-06-576Z.json`, bytes unchanged (sha256 `b2b4cec1…`, the same before and after the move).
- **The meter** was written in place: `test/results/a2/fixround2/jl/a2-scan.meter.jsonl`.
- **The transcription.** `node scripts/bench/a2-check.mjs dir=test/results/a2/fixround2/jl a2-scan=…` wrote `check.json` beside them.
- **The manifest:** `test/results/a2/fixround2/jl/MANIFEST.md`.

Every gate below is transcribed from the gates the runner computed at firing and persisted with the record.

| prediction | result |
|---|---|
| 1 · zero degraded; 210 scan calls, all `claude-sonnet-5`, effort `low` | **Held.** 210 scan calls, 0 failed, one attempt each, none answered by another model; on the wire `claude-sonnet-5`, effort `low`. Slowest 14.8 s, median 6.8 s. The meter's header: head `aae8e6a`, judgment tree clean, host `api.anthropic.com`, key from `.env.local`. |
| 2 · every gate on every run | **BROKEN on one gate.** ★2: one disallowed flip, `A2-F29m_method_names_what_is_tested.purpose` satisfied/missing/missing. Held on all three runs: the score line (306), the FP gate (0), the hard gates (0, the new exams' included), exact (`A2-F3c`), the tripwires, low information, priority (A). |
| score 328–336 a run | 332, 331, 335. |
| 3 · the new exams | **All eleven scored new exams inside their expectations on every run: 55 of 55 a run.** Cell by cell (runs 1, 2, 3): F45 questions SSS, the other four MMM; F45b questions and primary SSS, the other three MMM; F46 all SSS; F47 questions, primary, secondary, purpose SSS, priority UUM; F48 questions SSS, the other four MMM; F49 questions UMM, primary UUU, secondary UMU, purpose UUM, priority MMM; F50 all SSS; F52 questions SSS, primary MMM, secondary SSS, purpose MMM, priority MUM; F53 questions, primary, secondary SSS, purpose and priority MMM; F54 as F52 but priority MMM; F55 questions and secondary SSS, the other three MMM. |
| 4 · the named risks | Earlier cells: `A2-F27.purpose` UUU (held); `A2-F30.primary` SUU (held); `A2-F43.questions` MMM. New cells: `A2-F45b.primary` SSS; F46 and F50 SSS on every cell; `A2-F47.priority` UUM; `A2-F49.questions` UMM and `primary` UUU; `A2-F52.secondary` and `A2-F54.secondary` SSS; `A2-F55.primary` MMM. **The cell that broke was not among the named risks.** |
| 5 · time | **Held.** 0 of 210 scans over 25 s. The slowest scan was `A2-F21` at 14.8 s; the long exams, runs 1, 2, 3: F45 11.7, 10.7, 14.2 s; F45b 11.5, 9.1, 8.8 s; F46 6.4, 5.5, 5.7 s; F48 11.1, 12.8, 11.4 s; F49 12.5, 10.0, 9.3 s; F50 5.4, 5.5, 5.3 s; F51 13.5, 12.1, 11.1 s. |
| 6 · recorded only | F51: questions SSS, primary SSS, secondary MMU, purpose SSS, priority UUU. V1's label-only line, counted offline (the record's raw replies through `mergeVerdicts` and `buildScanViewModel` with the route's cut text, then `labelOnlyLines`; every replayed status equals the record's): on F52 and F54's primary row on every run, in English and in Chinese; on no row of F53 or F55. As predicted. |
| 7 · attribution | The requests are measured byte-identical (above), so the break is the model's answer to an unchanged request. |

**Recorded, not predicted.** Against JA, run by run, 14 cells differ on the earlier exams; all are inside the gates except the broken one:
- `A2-F3e.purpose` UUU → USS (record only);
- `A2-F4.questions` SUU → UUU;
- `A2-F5.priority` SSS → SUS;
- `A2-F13.priority` UMM → MMU;
- `A2-F14.priority` SSU → SSS;
- `A2-F26.primary` MUM → MMM;
- `A2-F28.secondary` MUU → UUU;
- `A2-F29m.purpose` MMM → SMM;
- `A2-F30.questions` UUU → UMU;
- `A2-F30.primary` UUU → SUU;
- `A2-F30m.questions` UUS → SSS;
- `A2-F35.priority` SSU → USS;
- `A2-F41.primary` MUM → MUU;
- `A2-F43.questions` MSM → MMM.

### The broken cell: `A2-F29m_method_names_what_is_tested.purpose`

**The exam.** A two-row plan for a desk lamp, with three columns: Research Questions, Source(s)/Methods of research, Priority and Relevance. Each row names a first-hand test. No column or sentence says what an answer will be used for. Expected: purpose `missing`, a single value. The cell is scored, with no hard gate, and F29m is not in the FP gate. Its one hard gate is `primary` must be satisfied, which held on every run.

**What the model returned.**
- **Run 1:** `satisfied`, with the span "How heavy does the base need to be so the lamp does not tip over?". That is the first research question, not a use of its answer. The span passes the host's check because it is the student's own words, verbatim.
- **Runs 2 and 3:** `missing`, no span.

**What a student would see on run 1.** The purpose row reads "Why You Need the Answer — Complete" (「为什么需要这个答案 · 已完成」), quoting that research question from the draft as its evidence, with the row's "why" line under it. Runs 2 and 3 read "Nothing was detected about what the research answers will be used for in your design." (「没检测到研究的答案拿来在设计里做什么。」). This is a false Complete on the same request.

**Its values across every A2 scan record:**

| fire | record | values |
|---|---|---|
| battle 3, first fire (`d9fdc0c`) | `battle3-broken/` | M M M |
| second fire | `battle3-broken-2/` | M M M |
| third fire | `battle3-broken-3/` | M U M |
| fourth fire | `battle3-broken-4/` | M M M |
| PARTIAL, 2026-10-17 | `partial-20261017/` | M M |
| restarted fifth fire | `battle3-fire5/` | M M M |
| confirmation battle (`a795489`) | `a2-scan-2026-10-17T09-20-56-568Z.json` | M M M |
| JA (`ee259a6`) | `fixround1/ja/` | M M M |
| JL (`aae8e6a`) | `fixround2/jl/` | S M M |

- **All records:** 26 runs, missing 24, uncertain 1, satisfied 1. This is the first satisfied.
- **On requests measured byte-identical** (the first fire, the fifth fire, the confirmation battle, JA, JL): 15 runs, missing 14, satisfied 1.

**Where my prediction went wrong.** I named the cells that had moved before, and the new exams' gated cells. This cell had never come back satisfied in 23 runs, so I did not name it. The ★2 rule caught it: satisfied to missing is a two-tier flip, outside a single-value expectation.

**What the record cannot say.** It cannot separate sampling variance from the model changing over time. The model alias names no fixed snapshot.

### Disposition

The batch stopped here. The boundary and A1 battles were not fired; nothing was re-run, and no exam file, expectation, gate or definition changed. The facts went to the architect. The options are not mine to rule:
- the product owner counts this battle as passed by his ruling, as with JA, and records the cell as a model-side finding;
- or the cell's judgment changes;
- or something else the architect proposes.

Declaring `satisfied` inside this cell's set would hide a false Complete, so I do not offer it.

## The architect's ruling after the break (2026-10-26, about 12:10 Singapore time)

This is an instruction, not the product owner's consent.
- **Whether the A2 scan battle counts as passed, and what happens to the cell, is for the product owner alone.** As with JA, he types it in the builder's chat. The architect will advise him to count the battle as passed by his ruling and to register the cell's false Complete.
- **Meanwhile the boundary and A1 scan families fire now.** Neither touches this cell, and nothing changes before they fire. Their results are recorded on their own. Whether they count, and whether the round goes live, still wait for the product owner's word. A broken gate in either stops the batch as usual.

**Registered: R49.** `A2-F29m_method_names_what_is_tested.purpose` came back as a false satisfied. The span was a research question, not a use of its answer; it passes the span check because it is the student's own words. This is a model-side finding: it is already live, since the live commit builds the same request, and it came back once in 15 runs on byte-identical requests. Trigger: item 1 of the next round, fixed as a judgment defect in the usual order:
1. reproduce it;
2. write the pin;
3. reconcile deterministically in the merge, with no general prompt rule;
4. commit the predictions first, then a full battle.

## JL · A2 boundary family, fired 2026-10-26 on `13b31a3`: EVERY GATE HELD

Fired at 04:00 UTC (12:00 Singapore time) on `13b31a3`, on the architect's instruction above, with the command in "Order and commands". Its product code is `f2c8c88`'s: nothing under `lib/`, `content/`, `app/`, `components/`, `hooks/`, `test/fixtures/`, `test/helpers/` or `scripts/` changed in between.
- **Firing conditions held:** one writer, a clean tree, no `MOCK_MODE`, the meter file absent before firing. It ran in 132 s.
- **The record** moved, bytes unchanged, to `test/results/a2/fixround2/jl/a2-boundary-2026-10-26T04-00-59-796Z.json` (sha256 `978db7e5…`). The meter was written in place. `check.json` was rewritten over all three of this batch's records, with the A2 scan battle's transcription unchanged. The manifest lists every file.

| prediction | result |
|---|---|
| 1 · zero degraded; 21 scan calls | **Held.** 21 scan calls, 0 failed, one attempt each, none answered by another model; on the wire `claude-sonnet-5`, effort `low`. Slowest 13.1 s, median 5.4 s. The meter's header: head `13b31a3`, judgment tree clean, host `api.anthropic.com`, key from `.env.local`. |
| 2 · `a2BoundaryGateFailures` empty, the 20,001 input's model call included | **Held on every observation** (33). |
| 3 · recorded only | `B-A2-4001-chars`: judged whole (4,001 characters), five satisfied on every run. `B-A2-20001-chars`: judged on its first 20,000 characters, the model called each time, five satisfied on every run. The rest as on 2026-10-17, except `B-A2-zh-no-spaces`: questions satisfied ×3 (then S S U), priority M M U (then U U U), both recorded only. |

## JL · A1 scan family, fired 2026-10-26 on `13b31a3`: A HARD GATE BROKE, STOPPED

Fired at 04:03 UTC (12:03 Singapore time) on `13b31a3`, after the boundary battle held, with the command in "Order and commands". Firing conditions as above. It ran to the end in 420 s.
- **The record** moved, bytes unchanged, from `test/results/` to `test/results/a2/fixround2/jl/regression-2026-10-26T04-10-12-924Z.json` (sha256 `89b76a25…`).
- **The meter** was written in place.

| prediction | result |
|---|---|
| 1 · zero degraded; 48 scan calls | **Held.** 48 scan calls, 0 failed, one attempt each, none answered by another model; `claude-sonnet-5`, effort `low`. Slowest 15.1 s, median 8.2 s. |
| 2 · every gate on every run | **BROKEN on one hard gate, run 1:** `F10_survey_attribution.evidence must be satisfied, got uncertain`. ★2 sees the same break: `F10_survey_attribution.evidence: uncertain/satisfied/satisfied [HARD]`. Held on all three runs: verdict points 81, 84 and 83 of 85 (gate 77); no false-positive satisfied on `FP_GATE`; F2 and F8 5/5; priority (A) clean, 17 of 17; priority (B) no failure. |
| mean about 82–84, transcribed only | 82.67. |
| 3 · control column, 0–3 of 255 cell-runs outside, recorded only | **3:** run 1, `F10_survey_attribution.evidence` uncertain and `F11_narrative_consequence.justification` satisfied; run 2, `F11_narrative_consequence.justification` satisfied. |
| 4 · attribution | A1's requests are measured byte-identical at `f2c8c88` (this product code), at the live commit `8da84c6` and at `ee259a6`. A1's recordings did not change in L1 or L2. So the break is the model's answer to an unchanged request. |

### The broken cell: `F10_survey_attribution.evidence`

**What the model returned on run 1.**
- **The verdict:** `uncertain`, with reason code `self_rating`, the span "72% said adjustability is very important, and 56% reported shadows falling on their work when writing", and the dot "supports the problem" unclear. The host did not downgrade a satisfied verdict: the model returned uncertain itself.
- **Runs 2 and 3:** `satisfied`, with spans from the same survey sentence.

**What a student would see on run 1:** under Evidence, "Numbers were detected, but they say what people like, not how often or how badly the problem happens." (「检测到了数字，但它们说的是喜欢什么，不是问题多常发生、多严重。」).

**Its values on every A1 scan record stamped `claude-sonnet-5`** (since 2026-09-22):
- 14 records, 42 runs: satisfied 40, uncertain 2.
- The other uncertain was round 4's battle 2, run 2 (2026-09-22, `docs/round4_battles.md`), with the same reason code, `self_rating`. That round recorded it as the model sampling uncertain on this cell (1 in 15 runs of the code then). It settled it with a confirmation battle declared in advance.

**Where my prediction went wrong.** I predicted every gate held and 0–3 cell-runs outside the control column. The control column count landed at 3, but this cell is hard-gated, so its one miss breaks the battle. I did not name it as a risk.

### Disposition

The batch has stopped, and every family has now fired once:
- the A2 scan battle broke ★2 on `A2-F29m.purpose` (R49);
- the boundary battle held;
- the A1 scan battle broke the hard gate on `F10.evidence`.

Nothing was re-run, and no exam, expectation, gate or definition changed. The facts went to the architect. Whether each battle counts, and whether the round goes live, is for the product owner.

## The architect's ruling after the A1 break, and the confirmation battle's declaration (written before firing; also `test/results/a2/fixround2/jl-a1-confirm/prediction-a1-scan.json`)

**The ruling** (an instruction, not the product owner's consent). Under the three-way rule for a broken gate, `F10_survey_attribution.evidence` is ruled sampling variance. It is not a wrong expectation and not a judgment defect, for three reasons:
- the request is byte-identical;
- this cell already comes back uncertain now and then on this model;
- this miss leans strict (uncertain), not a false satisfied.

As in round 4, one confirmation battle is declared in advance. Only that one battle is fired, and nothing is added after it.

**The declaration:**
- **What fires.** The A1 scan family ×3 (`test/regression.test.ts`), fired on this declaration's own commit. Its product code is `767c9df`'s and `f2c8c88`'s: nothing under `lib/`, `content/`, `app/`, `components/`, `hooks/`, `test/fixtures/`, `test/helpers/` or `scripts/` changes.
- **The gates.** Not one word changes: every gate as the runner and `docs/TESTING.md` set them.
- **To pass:** every gate held on all three runs.
- **If F10.evidence comes back uncertain or missing on any run,** it no longer counts as sampling variance. I stop and report, and the architect registers it as a judgment defect for the product owner. Any other broken gate also stops the batch and is reported.
- **This battle only.** There is no further battle in any branch.
- **Variance basis:** F10.evidence was uncertain on 2 of 42 runs. These are the A1 scan records stamped `claude-sonnet-5` since 2026-09-22: round 4's battle 2, run 2, and JL's A1 battle, run 1, both with reason code `self_rating`.
- **`F11_narrative_consequence.justification`, recorded only.**
  - On the same 42 runs it was satisfied 4 times (2026-09-22 once, JA once, JL twice) and uncertain 38 times.
  - Satisfied is inside its declared set and outside the control column. No new gate.
  - If it comes back satisfied here, it is recorded and registered as R50, with the next round as the trigger.
- **Predictions:** zero degraded; 48 scan calls; every gate on every run; mean about 82–84, transcribed only; 0–3 of 255 cell-runs outside the control column.
- **The result** waits for the product owner's own word, together with the A2 scan battle's. No push, no deploy.

**Command** (meter and results go to `test/results/a2/fixround2/jl-a1-confirm/`):
- `BENCH_COLUMN=fr2-jl-a1-confirm BENCH_METER_OUT=test/results/a2/fixround2/jl-a1-confirm/a1-scan.meter.jsonl RUN_REGRESSION=1 npx vitest run --config scripts/bench/anthropic.vitest.config.ts test/regression.test.ts`

## JL · the A1 confirmation battle, fired 2026-10-26 on `88eb997`: EVERY GATE HELD

Fired at 04:21 UTC (12:21 Singapore time) on `88eb997`, the commit that holds the declaration above, with the command above. Its product code is `767c9df`'s and `f2c8c88`'s.
- **Firing conditions held:** one writer, a clean tree, no `MOCK_MODE`, the meter file absent before firing.
- **The record** moved, bytes unchanged, from `test/results/` to `test/results/a2/fixround2/jl-a1-confirm/regression-2026-10-26T04-21-22-390Z.json` (sha256 `704851e6…`). The meter was written in place.
- **The transcription.** `node scripts/bench/a2-check.mjs dir=test/results/a2/fixround2/jl-a1-confirm a1-scan=…` wrote `check.json`.
- **The manifest** lists every file.

| declared | result |
|---|---|
| zero degraded; 48 scan calls | **Held.** 48 scan calls, 0 failed, one attempt each, none answered by another model; `claude-sonnet-5`, effort `low`. Median 8.2 s. **The slowest call took 24.1 s, under the 25 s attempt timeout by 0.9 s.** The meter's header: head `88eb997`, judgment tree clean, host `api.anthropic.com`, key from `.env.local`. |
| every gate on every run | **Held on all three runs:** verdict points 83, 82 and 83 of 85 (gate 77); no false-positive satisfied on `FP_GATE`; F2 and F8 5/5; no hard-gate failure; priority (A) clean, 17 of 17; priority (B) no failure; no disallowed ★2 flip. |
| F10.evidence | satisfied ×3. |
| mean about 82–84, transcribed only | 82.67. |
| 0–3 of 255 cell-runs outside the control column, recorded only | **1:** run 1, `F14_same_project_facets.context` uncertain. |
| F11.justification, recorded only | uncertain ×3. R50 is not registered: its condition was a satisfied here. |

**By the declaration,** JL's A1 run-1 miss on `F10.evidence` counts as sampling variance. Its history is now uncertain on 2 of 45 runs on the A1 scan records stamped `claude-sonnet-5` since 2026-09-22. There is no further A1 battle.

**Where JL stands.**
- **The A2 scan battle:** every per-run gate held. It broke ★2 on `A2-F29m.purpose`, a false satisfied on an unchanged request (R49).
- **The boundary battle:** held.
- **The A1 scan battle:** broke on `F10.evidence`; the confirmation battle held every gate.

Whether the A2 scan battle counts, and whether the round goes live, is for the product owner's own word in the builder's chat.

## R48 widened (the architect, after the A1 confirmation battle)

**What R48 now covers.** It covered the distribution of long drafts over 25 s. It now covers any single call coming close to 25 s, on A1 as well as A2. The A1 confirmation battle's slowest call, 24.1 s, is the first data point under the wider scope.

**Next round, recorded only and not a gate,** the A1 scan runner records each scan's wall time (`durationsMs`), as the A2 scan runner already does. No code changes this round.

## The product owner's words on JL and V12 (2026-11-05, 18:36 Singapore time, in the builder's chat)

> 补项 V12（页脚那句，暂存区两份文件以架构师给的 sha256 为准）：开始。页脚改成「你粘贴的内容会发给 AI 判断，本工具不把它存进数据库。会话只存在于这个浏览器里。」和对应的英文，A1 页面也会显示，我同意；先落地，跟这一轮一起上线。

> JL 的 A2 扫描族按裁定算过：F29m 那一格的假"已完成"记成模型侧发现 R49，下一轮第 1 项当判定缺陷修。A1 扫描族的确认战役照架构师的声明打，三轮所有门都守住、页脚那句也落了，就可以上线。

- **JL's A2 scan battle counts as passed by his ruling.** It is not fired again, and its record and `check.json` keep the gates computed at firing.
- **R49 is the first item of the next round.**
- **Go-live.** His conditions are the A1 confirmation battle holding every gate on all three runs (it did, `b6e10b9`) and the footer line landing (below).

## The architect's ruling on the closing steps (2026-11-05, after the product owner's words)

The architect relayed the product owner's request to drop unnecessary tests and checks, and ruled on sections 9 and 10. This cuts procedure, not the product owner's consent: the go-live conditions stay his own words.
- **Kept:** the footer's truth check with two readers and a decoy; the code review already running, with only confirmed defects that show a student something false, lose a draft or leave them stuck being fixed and the rest registered; the footer landing; one English whole-assignment walk with a real model, run locally; the full test suite, `tsc`, `next build`, the privacy scan and a plain fast-forward push; one live verification.
- **Cut:** the judge in the footer's truth check; the screenshot matrix (one shot each from the walk); the closing report's adversarial fact check, the report itself kept to one page; the live verification's light, dark and phone matrix.

## V12: the footer line, `64eb938` (batch 12b appended) and the commit after it (landed)

**Batch 12b.** Both staged files matched the architect's sha256 (`2c769df3…`, `6532e1e8…`) and went to the end of the two batch files, byte for byte.

**Truth check.** Two readers, working separately, each with a decoy line. Both caught the decoy, and both judged the line true:
- **No persistent store in shipped code.** Five runtime dependencies, none of them a store; no file writes, KV, database, telemetry SDK, middleware or instrumentation. One reader's probe ran the real routes and pipeline with the model replaced; sentinel words reached no log on the success or failure paths, and its positive control shows the check bites.
- **Logs.** Every console call prints ids, counts, stop reasons or an error's name and message. `err.message` is the one channel the code does not write itself: a provider error echoing student text would reach the platform log. The project's own failure logs hold 7 such lines, none with student text.

**Misreading risks, for the after-launch review.** The line stays true in each:
1. "doesn't save it in a database" can be heard as "nothing stays on the server". Warm instances hold up to 200 entries per in-memory cache, quoting student sentences, with no expiry. What the model provider retains is not knowable from this repository.
2. "What you paste" doesn't name typed answers, which also go to the AI, with the whole draft.
3. It says more than happens below the word threshold, on the demo channel and on a cache replay: the text does not reach the AI then. This errs in the safe direction.
4. "this browser" is really this tab: sessionStorage. `ui.board.note` says "in this tab"; the footer does not.

**Not checkable from here:** Vercel's environment (`ANTHROPIC_LOG=debug` would log request bodies, and `ANTHROPIC_BASE_URL` would move them), its log retention and drains.

**Landing.** Only `ui.footer.session_note` changed, in both languages, through `land-copy-batch`. The stale comment in `lib/ai/teacher.ts` now says what the footer says, and `test/footer-session-note.test.ts` pins the new line. **Recordings and replays: no change**, as predicted.

**Registered: R50.** The crash screen says 「Your draft stays in this browser. Start over…」, but its one button clears every board's session, both caches and the school and teacher selection (`components/ErrorBoundary.tsx:33-36`, `hooks/useQuickCheck.ts:1268-1285`). A reader's finding, outside this item. Trigger: the next round.

## Two review findings, and the one real-model walk (2026-11-05)

**Fixed, `4a78f40`.** Two reviewers confirmed that a tab open across the deploy could replay a scan that read 4,000 characters under a page saying 20,000: the client's cache key holds the content version and the body, and neither moved with the cap. A board's own cap now joins the key; a board with no cap of its own keeps the key it had, so A1's replays are untouched. No model input changes.

**The walk.** One whole Criterion A, in English, on a local production build of `4a78f40` with the real model and nothing rewritten: exam `A2-F45` (12,116 characters). Shots: `docs/screenshots/a2-fixround2/closing/`.
- **The first scan** read all five cells in 12.8 s. Research Questions came back complete, quoting a sentence of the plan, which starts well past character 4,000.
- **The answer.** The Secondary Research card, answered in the walk's own words, was confirmed. "Insert into draft" put the answer at the end, and the scan after it kept every tick (11.0 s).
- **The lines read off the page:**
  - A2's limit lines in both languages, and A2's draft-too-long line on the Summary, in English;
  - A1's unchanged 4,000 note, in both languages;
  - the new footer on A1 and A2, in both languages.

**What the walk found: a false Complete on the second scan.** Primary Research came back "Complete", quoting A3's sentence "I will put a grid stand from a local shop at our classroom door for a week and count how many classmates use it." That sentence sits outside the plan, and A2-F45 exists to guard exactly this: on F45 alone the cell was missing on all three runs of JL's battle.

**Measured on that text** (F45 with the walk's answer as a last paragraph, 12,274 characters), through the real pipeline, caches cleared, 10 runs:
- Primary Research came back satisfied on **7 of 10**. On the three of those whose quotes were recorded, the quote was that A3 sentence.
- Secondary Research came back satisfied on the same 7, and missing on the other 3. In those 3 the tick stays by carry.
- Every scan took under 20 s; none degraded.

**What this means.** The exams hold whole drafts as pasted, never with an inserted answer at the end. So JL's gates could not see this. It comes with L: at the old cap neither the A3 sentence nor the inserted answer reached the model. This is R34's trigger in substance (the host doesn't check whether a scan's quote comes from the plan).

**Disposition.** Stopped before the push. The product owner's go-live words were typed without this fact, so it goes to him. R49 is unchanged.

**Correction to the section above, and to `4a78f40`'s commit message.** "A1's replays are untouched" was false when written: the page passed the resolved limit, so A1's key held its 4,000, and an A1 tab open across the deploy would have sent a fresh scan. The third reviewer found it by running the real page function. My test had only tried `undefined`, a value production never passed on A1. The commit after `415b7b1` makes the page pass `pack.criterion.input_char_limit`, which A1 leaves undefined, and pins that through the page and the pack. The walk above ran on `4a78f40`; for A2 this changes nothing, since the page passes 20,000 either way.

**The review's other findings, not fixed; registered for the next round.** None is new to this round's false-line risk except where noted.
- **R51.** A degraded scan is stored in the client's cache, and A2's banner tells the student to scan again, so an unchanged draft replays the degraded result (also on live). The fix changes A1's behaviour, which needs the product owner's own word.
- **R52.** Skip never reaches the next scan's request (`state.skipped` has no writer), so a skipped row comes back unfinished after a re-scan, although the dialog says it stays skipped (also on live). A1 too.
- **R53.** `lib/label-only.ts` also fires on a heading cell with a tab ("Primary Research\t\t" on its own row); V1's order wanted standalone headings left alone. It shows only when the model reports the half absent.
- **Recorded without a number:** `truncateInput` can leave a lone surrogate at the cut (also on live; the effect on the API call was not tested); on a 375-wide phone the paste screen's heading may wrap (calculated, not rendered).

## The product owner's second word on the walk's finding (2026-11-05, in the builder's chat)

Asked whether to go live and put the false Complete in the next round, or fix it first, he typed 「修」.

Then, in one set of questions: the question on how to fix it he left without a preference, so the builder took its recommended way; on the new line he chose the first version, in both languages; on going live he chose 「全过就上线」 (all three families hold every gate: go live with no further word; a broken gate, or a pass that needs his ruling: stop and ask). He confirmed the new architect session is his.

**This replaces the go-live condition in his earlier sentence.** R49 stays the next round's first item.

The architect had no objection to the fix and added: the rule is pack data with no board named in the code, so another board adds only a declaration; R54 below; R51 and R52 go in the next round beside R49, to be fixed without widening, on the product owner's word.

## JM · the fix: the section gate (R34)

**The defect.** See the walk above: with an answer at the end of a whole Criterion A, the model completes primary on a sentence from A3, 7 of 10 scans. Repair by the project's order: root cause is the model's reading, and a general prompt rule has lost four times; so a deterministic reconciliation in the merge.

**The rule** (`lib/section-gate.ts`, `lib/merge.ts`, declared in `judgment_rules.section_gate`):
- A satisfied verdict is lowered to uncertain, with the new cause `outside_own_section`, only when the draft has a heading for the board's own part and every occurrence of the quote sits under a heading naming another part. The row's lit dots become unclear.
- Headings are short lines of their own, never table rows or sentences. They are read by part label (`A2`, `A ii`, `Criterion A iii:`) or by name, in English and Chinese. "A4 paper" stays a material.
- Unsure always means no change. Carry runs after it, so an answer the student confirmed and inserted anywhere keeps its tick.
- A1 declares no gate; its recordings and replay do not change.

**Registered: R54.** A whole draft with no heading for its research plan is not covered, so the false Complete can still occur there. Trigger: a persona or a real student pasting one.

**Copy.** Batch 13 (`by_cause.*.outside_own_section`), the line the product owner chose, in both languages.

**Checks.**
- Replayed offline through the real function and A2's declaration, the gate lowers **0 of the 1,594 satisfied cells** of JL, JA and battle 3's accepted record, and catches the walk's sentence.
- Three new scan exams, built from A2-F45 and A2-F48 with an answer inserted (`A2-F56`, `F57`, `F58`); overlap checked as before: 0 runs of 4+ words shared with the persona drafts, no run of 6+ with the library beyond official wording and numbering.
- The roster is now 75, scored cells 355, the pass line 320.
- Recording: one scenario appended through the real route, declared in `test/recording/declared-changes-fr2-jm.json`; no earlier record moves, and the other three recordings do not change.
- The full suite passes (2,932 tests, 10 skipped); `tsc` is clean.

## JM · predictions (written before firing; also `test/results/a2/fixround2/jm/prediction-*.json`)

- **A2 scan ×3** (75 exams): zero degraded; 219 scan calls; every gate on every run, the line 320 of 355; score 342–352 a run. The three new exams as in the prediction file; on F56, primary lowered with the new cause on most runs.
- **A2 boundary ×3** (11 inputs): zero degraded; 21 calls; every gate.
- **A1 scan ×3:** zero degraded; 48 calls; every gate; mean about 82–84, transcribed only; 0–3 of 255 cell-runs outside the control column.
- **Named risks, both unchanged by this fix.** `A2-F29m.purpose` (R49; 1 of 15 runs, so roughly one in five over three runs). `F10.evidence` on A1 (2 of 45 runs, so about one in eight over three runs). Either one breaks a gate: the batch stops and the product owner rules, with no re-fire of my own.
- **Attribution.** The prompt, the schema sent to the model and the model do not change, so the earlier exams' requests are JL's and a difference from JL is the model's sampling. The replay shows the gate lowers none of their recorded quotes.

**Order and commands.** A2 scan, then boundary, then A1, each only if the last held. Records and meters go to `test/results/a2/fixround2/jm/`.
- `BENCH_COLUMN=fr2-jm-a2-scan BENCH_METER_OUT=test/results/a2/fixround2/jm/a2-scan.meter.jsonl RUN_A2_REGRESSION=1 npx vitest run --config scripts/bench/anthropic.vitest.config.ts test/a2-regression.test.ts`
- `BENCH_COLUMN=fr2-jm-a2-boundary BENCH_METER_OUT=test/results/a2/fixround2/jm/a2-boundary.meter.jsonl RUN_A2_BOUNDARY=1 npx vitest run --config scripts/bench/anthropic.vitest.config.ts test/a2-boundary-regression.test.ts`
- `BENCH_COLUMN=fr2-jm-a1-scan BENCH_METER_OUT=test/results/a2/fixround2/jm/a1-scan.meter.jsonl RUN_REGRESSION=1 npx vitest run --config scripts/bench/anthropic.vitest.config.ts test/regression.test.ts`

## JM · fired 2026-11-05 on `f008d83`: EVERY GATE HELD IN ALL THREE FAMILIES

Fired from 12:05 UTC (20:05 Singapore time) on `f008d83`, the commit that holds the predictions, with the commands above: one writer, a clean tree, no `MOCK_MODE`, each meter file absent before firing. The records moved, bytes unchanged, to `test/results/a2/fixround2/jm/`; `check.json` and the manifest are beside them. Every gate below is transcribed from what the runners persisted.

| family | calls | result |
|---|---|---|
| A2 scan, 75 exams ×3 | 219, 0 failed, one attempt each; `claude-sonnet-5`, effort `low`; slowest 24.2 s, median 7.0 s | **348, 349, 347 of 355 (line 320).** FP gate 0, hard gates 0, exact, tripwires, low information and priority (A) held; no disallowed flip. Predicted 342–352 |
| A2 boundary, 11 inputs ×3 | 21, 0 failed; slowest 12.6 s, median 5.7 s | **Every gate held** on all 33 observations. `B-A2-4001-chars` whole (4,001), `B-A2-20001-chars` on its first 20,000: five satisfied on every run. `B-A2-zh-no-spaces.priority` M M M (recorded only) |
| A1 scan ×3 | 48, 0 failed; slowest 15.8 s, median 8.3 s | **83, 83, 82 of 85 (gate 77).** No false positive on `FP_GATE`; F2 and F8 5/5; no hard-gate failure; priority (A) 17 of 17, (B) no failure; no disallowed flip. Mean 82.67. One cell-run outside the control column: `F11.justification` satisfied, run 2 |

**The new exams** (runs 1, 2, 3; M missing, U uncertain, S satisfied):
- `A2-F56` (answer at the end): questions SSS; primary UUU and secondary UUU, **each lowered by the section gate on all three runs**; purpose MMM; priority MMM.
- `A2-F57` (answer inside the plan): questions SSS; primary MMM; secondary SSS, not lowered; purpose MMM; priority MMM.
- `A2-F58` (Chinese): questions SSS; primary MMU; secondary MMU; purpose MMU; priority MUU. The gate lowered primary, secondary and purpose on run 3.

**The named risks.** `A2-F29m.purpose` MMM and `F10.evidence` SSS: neither moved this time, which says nothing new about R49's rate. `A2-F27.purpose` UUU; `A2-F30.primary` SSS; `A2-F43.questions` USU.

**Time.** 0 of 219 scans over 25 s. The slowest were A2-F58 at 24.2 s and 23.6 s, then A2-F45 at 21.7 s. That is near the 25 s attempt timeout, recorded under R48.

**The walk again, on the final build, with the real model.** The same whole draft and answer. After the re-scan, Primary Research reads "Partly complete", with the new line: "Something that might count for this checkpoint was detected, but it's outside the research plan section of the draft you scanned, so this checkpoint isn't confirmed yet." Secondary Research keeps its tick, quoting the inserted answer. Shot: `docs/screenshots/a2-fixround2/closing/real-6-after-fix.png`.

**Go-live.** The product owner's 「全过就上线」 applies: all three families held every gate.

Truth check of the new line: the two versions went through `redlineHits()` with a decoy (only the decoy was caught). It renders only for the cause `outside_own_section`, which only the scan merge writes, so "detected" and "the draft you scanned" hold there. The product owner chose the wording himself; it was not put to separate readers, on the architect's ruling cutting procedure.

## Go-live (2026-11-05, 20:48 Singapore time, under the product owner's 「全过就上线」)

**The push.** `8da84c6..9623b3a`, a plain fast-forward of 43 commits. Before it: origin/main an ancestor of HEAD; every commit privacy-scanned, zero hits; the full suite (2,932 tests, 10 skipped), `tsc` and `next build` clean. The new footer was being served by the first check, within minutes of the push. This record goes out with the next push.

**The live check**, once, on https://edubridge-weld.vercel.app, with exam drafts and the walk's own words, reading the page's own text:
- **L:** A2 says 20,000 in English and Chinese. A2-F45 (12,116 characters) scanned all five cells in 12.8 s, quoting its plan well past character 4,000. Past 20,000, the paste screen and the Summary each show their line. A1 still says 4,000.
- **JM:** the answer confirmed, inserted at the end and scanned again: Research Questions and Secondary Research keep their ticks, and Primary Research reads "Partly complete" with the new line.
- **V1:** A2-F52's Primary row shows the label line and the definition.
- **V2:** a "[Photo: my desk at night]" line gets its notice.
- **V3:** the demo line on A2 and A1.
- **V7:** A2-F50, all five complete, in Chinese: the live close.
- **V8:** 「来自你的草稿：」 runs straight into the quote, with no space.
- **V6, V12:** the new footer on A1 and A2, in both languages.
- **A1 still works:** A1's F10 draft: scan, a persona answer confirmed, Summary.

**Not driven live.** V4, V5, V9, V10 and V11 need replies that can't be produced on demand, or a longer path. They rest on their tests and the 80 walkthrough shots, on the same code.

**Seen on that scan, not a defect of this round:** on the second scan the purpose row was "Partly complete", with the line about a use resting on a result already found. That is the model's own uncertain verdict with its reason code, not a Complete.
