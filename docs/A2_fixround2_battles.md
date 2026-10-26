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
