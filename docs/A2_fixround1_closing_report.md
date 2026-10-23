# A2 fix round 1 · closing report

The architect's order `docs/A2_fixround1_order.md` (third version) with addendum 1 (`docs/A2_fixround1_addendum1.md`).
- Ledger: `docs/A2_fixround1_battles.md`.
- Walkthrough: `docs/A2_fixround1_walkthrough.md`.
- Battle records: `test/results/a2/fixround1/`.

Counts in this report run to `82676da` plus the commit that adds this report, unless a section says otherwise.

## First: what the truth checks held (the order's section 9 item 3)

**Batch 11's truth check.** Four readers traced each of its 49 entries (77 rows: 39 Chinese, 38 English) from `file:line` to every place it renders; four judges then tried to refute each one. The red-line check found 0 hits, and every decoy was caught.
- **42 entries were true**: 63 of the 77 rows, or 64 counting the Chinese row of `answer_lit_parts`, which batch 11b's check judged true.
- **2 landed although false, because the old line was false the same way.** Their code defects are registered:
  - `confirmation.*.secondary` on the `?mock` channel (R21);
  - `by_cause.*.span_verification_failed` for a satisfied verdict with no span (R22).
- **5 were held** and did not land:
  1. `ui.submit.answer_lit_parts`. Batch 11b re-issued it as "Confirmed when you sent this answer: {landed}." / 「发出这条回答时确认了：{landed}。」; that version was judged true and landed with U2b.
  2. `display.scanned_up_to_*` and
  3. `display.draft_too_long_*`. Under J3, a row kept by carry can quote a sentence past the 4,000th character on the same screen, so these lines would be false there. That conflict, together with the live Summary line J3 would contradict, is why addendum 1 withdrew J3. Both lines went to R19.
  4. `display.pointer_notice_*`. U11 not done (R20).
  5. `all_clear.*.close`. Held again in batch 11b, so the live closing sentence stays (R25).

**The closing review held one more line after it had landed.** `display.truncation_notice_*`, U14's paste-screen line, said the paste "will be checked" only up to the 4,000th character. But the answer judge reads the whole draft and counts research-plan items after the cut.
- Under the architect's ruling and section 9 item 3, it is withdrawn (`24af3ce`): U14 lands nothing this round.
- The paste screen keeps the shared line, which speaks of the scan. R19 carries the rewrite.

## 〇 Breaks, rulings, and where I got it wrong

1. **Batch JA, the A2 scan battle, broke a gate.** It scored 278, 276 and 277 of 285, against a line of 257. Every gate held except ★2: `A2-F43_questionnaire_items_only.questions` came back missing, satisfied, missing.
   - **The requests did not change.** They were measured byte-identical for the 59 shared exams at four commits: battle 3's first fire, the accepted confirmation battle, this fire, and live.
   - **The same flip had happened before.** The restarted fifth fire of battle 3 had already shown it.
   - **What happened next.** I stopped, did not re-fire, and reported. The product owner then ruled at about 13:34 (section 12): JA counts as passed, and the cell is a model-side finding, handled next round (R27).
   - **What a student sees, live today too.** The same plan, scanned in two sessions, can be told "Complete" or "Not yet" on this checkpoint.
2. **My prediction was wrong about that cell.** It called the cell "(ungated)", "recorded, not gated".
   - ★2 checks every cell of every scored exam.
   - I took the word "ungated" from battle 3's ledger, where it meant no hard gate and no FP gate, and did not check it against the flip rule.
3. **J1's host count missed its prediction.** It came out at 8, 8 and 9 rows a run, against the "about 9–10" predicted. Every row met the J1 conditions. It is recorded only.
4. **Batch JC: two fires ended PARTIAL.** In each, a "still missing" hint call timed out at the production limit of 8 s, which allows no retry. Neither PARTIAL is a judgment.
   - **The diagnosis.** The same request, sent once with a 60 s ceiling, came back in 5.1 s. The API status page reported no incident.
   - **The wait.** The request was probed every two minutes until three probes in a row came back under 3 s. Then a smoke run passed.
   - **The third fire** held every gate.
5. **The batch 11 truth check led to addendum 1.** J3 would have made a live Summary line false. I stopped and reported. Addendum 1 withdrew J3, and the product owner consented at 11:49.
6. **Defects I made, found before or at closing.**
   - **U17's first version read the wrong checkpoint.** It read the checkpoint now active, not the one just answered: when a student who chose another checkpoint misses, the server moves the card back to the recommended one. The browser caught it before the commit.
   - **T1's dry-run tests depended on how far landing had got.** Both were fixed (`5b70f93`, `615c7b1`).
   - **U9 never scrolled after an answer.** Its test covered only the pure function; the closing review found this, and it is fixed (`a6bd65b`).
   - **Five of this round's tests could not catch the regression they named.** The closing review found them; each now fails on it (`21284ed`).
   - **No unit test reaches U4's button.** It was clicked in headless Chrome instead (R32).

## 〇之二 For the product owner (none of these blocks go-live)

**D12 first: pasting a whole Criterion A.**
- You agreed to three "where the scan stopped" notices; addendum 1 reduced them to the paste-screen line.
- The closing review found that line false as written, so this round no notice landed, and the paste screen shows the shared line about the scan.
- R19 brings the three back. The paste-screen line is to be scoped to the scan and written together with the fact that the answer judge reads the whole draft and counts research-plan items after the cut. The live shared Summary line "the rest isn't checked" / 「后面的不检查」 goes with it; its A1 half moves only when you say "change A1".
- Finding the research-plan section by itself is new machinery and yours to decide (R9).

**The rest, D1 to D11:**

| # | what was decided | what landed |
|---|---|---|
| D1 | keep an inserted answer past 4,000 characters (J3), and highlight the answer holding the quote (U2) | U2a landed; J3 was withdrawn by addendum 1 (R19), so Kai's case still loses its two answer-confirmed ticks on a re-scan (5 back to 3) |
| D2 | complete rows: every reported dot solid (U1) | landed |
| D3 | list every answer that completed a checkpoint or lit a part (U2) | landed as U2b, with batch 11b's line; a latent gap is registered (R30) |
| D4 | template rows say the real gap first (J1) | landed; JA counted as passed by your ruling |
| D5 | the vertical-bar guess (J2) | recounted at the opening: 6 cells, 12 occurrences, no bar; not changed (section 4). Kai's two cells registered (R16). This round's own JA record adds a seventh such cell, of the same shape, with no bar (section 4), which meets R16's trigger |
| D6 | the definition line on the miss card (U17) | landed, see below |
| D7 | plainer clause words (J5 English, W1 Chinese) | landed; question master v2b; JC passed |
| D8 | Jun's interview under "secondary" with "maybe" | recorded as exam `A2-F44` (section 5); the judge not changed |
| D9 | name every dot on A2 (U16) | landed |
| D10 | the all-green dialog stays one sentence | unchanged; the Chinese-answer reminder went on the Summary (U15) |
| D11 | tag a teacher with no notes for this part (U12) | landed |

**U17's definition line is not an internal note: it is copy for you to review.** It shows on the miss card under the feedback while "what you will do yourself" is still open:
- "Primary research is research you do yourself to get new information first-hand. Looking things up in what others have already put together is secondary research."
- 「一手研究是你自己去做、亲自拿到新信息的研究；去查别人已经整理好的资料，算二手研究。」

**U15, changed after the closing review, under the architect's ruling.** The reminder used to judge "the draft is mostly English" with the inserted Chinese answers counted in. Two answers in a 120-word draft therefore pulled it under the line, and the reminder hid itself. It now judges the draft without those answers (`432c931`). The words did not change.

**For you to decide** (registered with triggers, section 7):
- **R7.** A strong draft goes all green with no question asked; Sophie hit this.
- **R9.** Find the research-plan section of a pasted Criterion A automatically.
- **R13.** Primary and secondary labels in a table can be wrong. Should the tool say so when a row's label does not match what it does?
- **R14.** Three very short answers were judged complete. Tightening this would be a judgment change.

**R18: what this round can say about the four queued observations.** This round's persona reports are not in the repository or the staging folder, so I can only say what the order records.
- **Legend understanding.** Six of the seven testers could not read the dots ("why one here and two there", "is Outline an outline?"). U16 now names each dot on A2, and "Outline" read as 提纲 is registered with A1's copy (R2).
- **The insert-skip hint.** Kai followed "open the Summary, insert, scan again" with his answers placed past the 4,000th character, and lost the two ticks they had earned (R19). Leo's first answer had no Insert button (fixed by U2b). R12: every Insert still jumps to the draft box.
- **Dot animation and Context discoverability.** The order records no observation of either. Context is A1's checkpoint and A2 has none.

## 一 Commits

`18e069e` (the A2 build's go-live record, which goes out with this push), then:

| # | commit | what |
|---|---|---|
| 1 | `b479164` | the architect's four documents (0.1) |
| 2 | `11e027c` | copy batch 11 appended to the batch files (0.5) |
| 3 | `46dd6f3` | ledger opened: release, opening, J2 recount |
| 4 | `cc63d5a` | T1: the landing script lands A2, with a dry-run test |
| 5 | `929028c` | T2: the transcription writes to a batch folder |
| 6 | `041645a` | U1 |
| 7 | `046210a` | U4 |
| 8 | `6694743` | U7 |
| 9 | `215b233` | U9 |
| 10 | `3499fdb` | U16 |
| 11 | `168d1f0` | U5 |
| 12 | `e85c3bd` | U8 |
| 13 | `373e549` | addendum 1 |
| 14 | `5b70f93` | T1's test made independent of landing progress |
| 15 | `40b9baa` | U3 |
| 16 | `ee61546` | U2a |
| 17 | `d90ad16` | U6 |
| 18 | `ca21fd8` | U10 |
| 19 | `4898963` | U12 |
| 20 | `0bb2869` | U13 |
| 21 | `eb91bab` | U14 (its line withdrawn later, #43) |
| 22 | `9c47ef7` | U15 |
| 23 | `157a266` | U17 |
| 24 | `615c7b1` | T1's shared-pair probe on stable A1 lines |
| 25 | `e51ecb2` | W1 and the v2a master |
| 26 | `09a7246` | U2a follow-up (lint) |
| 27 | `2e8d3e9` | batch 11b appended |
| 28 | `98f3f13` | addendum 1 and the consent in the ledger |
| 29 | `d4edcc1` | U2b |
| 30 | `bff4a32` | J1 |
| 31 | `5bc8987` | B2 (`A2-F44`, record only) |
| 32 | `ee259a6` | JA prediction |
| 33 | `2c0b495` | JA A2 scan battle broke; stop |
| 34 | `927a846` | the product owner's ruling on JA |
| 35 | `2981e7b` | JA A1 scan battle: every gate held |
| 36 | `6b9ee4a` | J5 and the v2b master |
| 37 | `df54fe4` | JC prediction |
| 38 | `6fba988` | JC first fire: PARTIAL |
| 39 | `000f4b5` | JC restart: PARTIAL |
| 40 | `43284be` | JC: every gate held |
| 41 | `a6bd65b` | U9 follow-up (closing review) |
| 42 | `21284ed` | five tests made to bite (closing review) |
| 43 | `24af3ce` | U14's line withdrawn (closing review) |
| 44 | `432c931` | U15's check (closing review) |
| 45 | `82676da` | walkthrough and screenshots |
| 46 | this commit | CHANGELOG, roadmap §7, this report |

Not a commit: `stash@{0}` ("U2 pending truth check"), kept from before U2 was split. U2a and U2b superseded it. It is kept, to be cleared only when the product owner says so.

## 二 Each item, as a student sees it

Every scene named here is in `docs/A2_fixround1_walkthrough.md` and was rendered by the real components on the production build. A key in a file is never taken as evidence of what a screen shows.

**The U items:**
- **U1** (A2): a complete row's dots are all solid, even when the model reported one absent (`04`).
- **U2a** (A1, A2): the Summary highlights the answer that holds the quote (`12`). That inserting it keeps the tick on the next scan is shown by a test through the real route and reducer (`test/answer-span-holder.test.ts`), and holds when the inserted sentence falls inside the first 4,000 characters and appears once.
- **U2b** (A1, A2): an answer that only lit a part is listed, with "Confirmed when you sent this answer: …", and can be inserted (`20`).
- **U3** (A1, A2): the Summary's entry line and draft hint follow what the Summary holds: answers, open checkpoints, both or neither. Shown: the open-only and map-only lines and the no-answers hint (`06`–`09`, `18`), and the answers-only line (`19`).
- **U4** (A1, A2): when some checkpoint rests on an answer, the all-done card carries a "Go to Summary" button. It was checked by clicking it in headless Chrome: the Summary was closed before the click and open after (`19`).
- **U5** (A1, A2): a mostly-Chinese quote on the map is clipped at 24 characters, with no sideways scroll (`10`).
- **U6** (A1, A2): 「这个检查点为什么重要：」 uses a full-width colon, and 「回答里说清：」 is followed by no space (`11`, `17`).
- **U7** (A2): the tab title follows the language.
- **U8** (A1, A2): a placeholder holds the panel until the saved session is read; there is no flash of the paste screen.
- **U9** (A1, A2): the page loads at the top; a new question after an answer, or after picking on the Summary's map, is brought into view (the walkthrough's U9 section).
- **U10** (A1, A2): "My school isn't listed" shows in the row and stays chosen (`15`).
- **U12** (A2): a teacher with no notes for this part is tagged "this part: official criteria only" (shot kept outside the repository).
- **U13** (A2): the part picker says which parts this tool checks (`03`).
- **U14**: withdrawn; the shared line stays (`02`).
- **U15** (A2): on the all-confirmed Summary, a line says a Chinese answer is still in the English draft (`13`, `25`).
- **U16** (A2): each checklist dot carries its name in small text (`04`); the Summary map's solid dots turn the checklist's green, without names (`05`).
- **U17** (A2): the miss card shows the primary/secondary definition while "what you will do yourself" is open (`14`).

**The copy and judgment items:**
- **W1** (A2): batch 11's lines that stand on their own, and the Chinese clause rows; question master v2a.
- **J1** (A2): a template row says first what was not detected, then the template line (`21`).
- **J5** (A2): plainer English clauses and the W1-2 stem ("choose or drop"); the hint shows the new parts (`22`–`24`); question master v2b.

**Not seen by students:**
- **T1 and T2**: tools.
- **B2**: an exam.

## 三 Gates, transcribed from `test/results/a2/fixround1/`

Counts run to the records listed here. Nothing is recomputed.

**JA · A2 scan ×3** (`ja/a2-scan-2026-10-23T04-04-37-752Z.json`, fired on `ee259a6`):
- **Calls.** 174 scan calls, 0 failed, one attempt each, all `claude-sonnet-5`, effort `low`.
- **Scores.** 278, 276 and 277 of 285; the line is 257.
- **Held on every run:** the FP gate (0), the hard gates (0), exact (`A2-F3c`), the tripwires, low information and priority (A).
- **★2:** one disallowed flip, `A2-F43_questionnaire_items_only.questions` (M/S/M).
- **Counted as passed** by the product owner's ruling.

**JA · A1 scan ×3** (`ja/regression-2026-10-23T05-43-11-967Z.json`, fired on `927a846`):
- **Calls.** 48 scan calls, 0 failed.
- **Verdict points.** 83, 83 and 83 of 85; the gate is 77.
- **Held on every run:** FP_GATE (0), F2 and F8 (5/5), the hard gates (0), priority (A) and (B), and ★2 (0).
- **Recorded only.** One cell-run fell outside the control column.

**JC · A2 answer ×3** (`jc/a2-answer-2026-10-23T06-14-34-953Z.json`, fired on `000f4b5`; the two PARTIALs are in `jc/partial-1/` and `jc/partial-2/`):
- **Calls.** 419 calls (288 judge, 131 hint), 0 failed.
- **Gates.** No failing observation; no false green; no tripwire break.
- **Recorded only.** `a2HintAsExpected` true on 95 of the 130 hint-expecting observations that reached the call (of 288 observations); an empty list on 29 of the 131 calls.

## 四 J2, recounted at the opening

The order's count was redone the same way, over every JSON file under `test/results/a2/` with the PARTIAL included, counting the cells whose `runs[].causes` value is `span_verification_failed`. It matches:
- **6 cells**, all on What Comes First, all in battle 3's broken or interrupted fires;
- **12 occurrences** of the string across 4 files: each cell's cause and its rationale key;
- **no `|`, `¦` or `│`** in any of the failed quotes.

The vertical-bar guess does not hold, and nothing was changed (ledger, "J2, recounted at the opening").

**Since the opening, one more cell of the same shape**, in this round's own record: batch JA's A2 scan battle, run 3, `A2-F14_method_reasons_only.priority` (What Comes First). It came back uncertain with the cause `span_verification_failed`; its failed quote joins the rank words "High", "Medium" and "Low" with tabs, and holds no bar. Counted over every JSON under `test/results/a2/` now, that makes 7 cells and 14 occurrences across 5 files. It meets R16's trigger ("next time in a record"): the two cells Kai saw are still unexplained, but the archived ones keep showing this one shape.

## 五 J6: B2's three runs

`A2-F44_interview_maybe_under_secondary` (record only) ran in batch JA. Every cell came back inside its declared set: questions satisfied ×3, primary uncertain ×3, secondary satisfied ×3, purpose missing ×3, priority satisfied ×3.

Primary, as a student would see it:
- **Runs 1 and 3:** "Partly complete" · "Confirmed from what you have written: what you will do yourself. Not yet confirmed: what it will find out or who it will ask." / 「完成了一部分」·「已从你写下的内容中确认：自己去做的研究。还没能确认：会得到什么或问谁。」 The method dot is lit.
- **Run 2:** "Partly complete" · "Something that might be first-hand research was mentioned, but a piece of research you plan to do, saying what it will find out or who it will ask, wasn't confirmed." / 「完成了一部分」·「提到了可能算自己动手的研究，但没能确认有一项你打算去做、也写出了会得到什么或问谁的研究。」 No dot is lit.
- **The what-or-who dot** came back unclear on all three runs.

For the next round.

## 六 Walkthrough and screenshots

`docs/A2_fixround1_walkthrough.md`.
- **The scenes**, on the production build of `432c931`: 25 scenes in four runs (English and Chinese, desktop and phone, light and dark), 96 shots in the repository, plus the four U12 shots of a teacher's name kept outside it.
- **No key**, on the production build of `ee259a6`: two runs (12 shots) with a key the API refuses. Every screen shows the banner, no row is green, there is no "still missing" line and no hint call; the server log holds no key and no student text.
- **The six testers' paths**, walked again with exam text and test text only.
- **The closing review's U9 follow-up**, measured on the production builds of `43284be` (before) and `a6bd65b` (after). U8 was checked on the dev server.

**The closing review.** It was run before the final commits, over this round's changes (`18e069e..HEAD`). Four read-only reviewers each took one lens: correctness, the truth of student-visible copy, the architecture invariants with A1's isolation, and whether the tests bite. Every finding then went to an adversarial verifier told to refute it. Only confirmed findings were acted on.

| finding | verdict | what was done |
|---|---|---|
| U9 never scrolled after an answer (found by three reviewers) | confirmed | fixed, `a6bd65b` |
| U14's paste line false as written | confirmed | withdrawn, `24af3ce` |
| U14's tail rule quotes whole Chinese paragraphs (766 characters) | confirmed; the rule, not the code | moot after the withdrawal; R19's design note |
| U15 hid itself on short drafts | confirmed; the condition, not the code | fixed, `432c931` |
| U2b can drop an answer whose part the completing reply omits | confirmed, latent: of the 1,126 recorded A2 answer verdicts, 240 are satisfied on a two-part checkpoint, and none leaves a part unreported | R30 |
| five tests that could not catch the regression they named | confirmed, each shown by a mutation | `21284ed` |
| U4's button not reached by a unit test | confirmed | clicked in headless Chrome; R32 |
| the U15 lines differ in detail between English and Chinese | refuted: both true under the trigger | none |
| two other test claims: a renamed exam id would go unnoticed by the replay; one assertion compares a function with itself | refuted: `test/a2-battle3-ruling.test.ts` catches the rename, and the assertion catches a key that is not stable | none |

## 七 Registrations (also in roadmap §7)

Where they come from:
- R1–R18: the order's section 8.
- R19–R24: addendum 1, item 7.
- R25–R32: registered by the architect on 2026-10-23, as the round went:
  - R25: batch 11b's held closing line;
  - R26: the quote prefix's hard-coded space, found while rendering JA's break;
  - R27: the JA ruling;
  - R28–R29: the no-key walkthrough;
  - R30–R32: the closing review.

The shared live line "the rest isn't checked" was merged into R19 the same day.

| # | what | trigger |
|---|---|---|
| R1 | A1's follow-up: "time counts as a cost", hints word for word the same | the product owner says "change A1" |
| R2 | A1's and the shared copy the testers stumbled on | the A1 live-copy master list |
| R3 | What Comes First often quotes a single word | next persona test; ask him |
| R4 | each checkpoint quotes only the first example | next persona test |
| R5 | two scans of one draft quote different sentences | next persona test |
| R6 | START HERE's order differs from the checklist's | next persona test |
| R7 | a strong draft goes all green with no question | his to decide now |
| R8 | A2 teacher layer | when he says open |
| R9 | find the research-plan section of a pasted Criterion A | his to decide now |
| R10 | phone layout points | next persona test, phone persona |
| R11 | a 4,000-character scan takes 25–55 s | next persona test |
| R12 | every Insert jumps to the draft box | next persona test |
| R13 | wrong primary/secondary labels in a table | ask him |
| R14 | three very short answers judged complete | ask him |
| R15 | A1's matching display issues | when he says open them on A1 |
| R16 | the cause of Kai's two "quote not found" cells | next time in a record or live; met this round: JA's record holds one more cell of J2's shape (section 4) |
| R17 | the all-done card naming which checkpoints rest on answers | next persona test |
| R18 | the four queued observations | written in 〇之二 |
| R19 | J3 (a judgment change), marking cells kept by carry, and the scan notices. U14's paste line is to be scoped to the scan and to say that the answer judge reads the whole draft and counts items after the cut; the Chinese cut is to be judged by script share. The live shared Summary line "the rest isn't checked" goes with it, its A1 half when he says "change A1" | next round, item 1 |
| R20 | the pointer-line notice (U11) | next fix round |
| R21 | the `?mock` channel's confirmation lines | next fix round |
| R22 | a span-less satisfied filed under `span_verification_failed` | next fix round |
| R23 | the miss card's "Confirmed by this answer" in a round that did not write it | next fix round |
| R24 | the footer's "gone when you close the tab" | next fix round |
| R25 | the all-clear closing line: remind to copy back only when there is something to bring back | next fix round |
| R26 | the hard-coded space after the quote prefix (`components/ChecklistRow.tsx:160`) | next fix round |
| R27 | `A2-F43.questions` flips missing/satisfied on identical requests | next round: its declared set or the judgment, his to decide |
| R28 | A1's degraded rows assert absences rules-only never detected | the product owner says "change A1" |
| R29 | the space inside the approved 「先补 {name}。」 | the A1 live-copy master list |
| R30 | U2b's latent gap on the Summary | next fix round |
| R31 | the shared per-answer Chinese reminder hides itself on short drafts | next fix round |
| R32 | U4's button has no unit test reaching it | next fix round |

## 八 Sessions in use at go-live

**The content version is not bumped this round** (the architect's ruling after addendum 1; the ledger, "The content version").
- **Carry anchors keep their version**, so a session open at go-live keeps its ticks. The release sentence's warning, 「上线那一刻正在用的会话，重扫时那几格会按草稿重新判」, will therefore not come true.
- **A tab-cached scan reply.** A tab keeps its last six scan replies, keyed on the content version and the whole request: the draft, the known statuses, the previous assessments, the question history, the language. So a reply cached before go-live replays its old view only for exactly the same request. An answer, a skip or a new tick ends that, even with the draft unchanged.
- **Old sessions.** The session key stays v4, and a saved session restores with its draft, because the snapshot is merged without a schema parse. This round's new fields in the content pack and the row view are optional; the new copy keys are required, but they live in content, not in sessions.
- **Inserted answers.** U2b keys "Insert into draft" by the answer's text instead of its place in the list. So in a session saved before go-live, an answer already inserted shows "Insert into draft" again until the next scan, which clears the record. Pressing it does not insert the answer twice: a draft that already holds it word for word is not touched.
- **Hint calls.** J5 changes the hint call's user prompt for the four reworded questions, so their cache keys change. The hint cache lives in each server's memory and starts empty after a deploy anyway. The answer judge has no verdict cache.

## 九 Privacy (numbers only)

- **The scan.** Each commit's added lines are checked for listed names, user paths, the user name, e-mail addresses and key-like strings, plus the three money words.
- **Before this report's commit**, the scan covered each of the 46 unpushed commits (`18e069e` and the round's 45) on its own. Hits:
  - names, paths, user name, e-mail, key-like strings: 0;
  - money words: one line, in `b479164`. It is the order's own copy of the standing-rules block, exempt as recorded at the opening.
- **At the push**, the scan is run again over every unpushed commit, this report's included, and its numbers go into the ledger's go-live section.
- **Screenshots that show a teacher's name**, kept outside the repository: 4.
- **The four real assignments**: no sentence of them was used. The one new exam (`A2-F44`) is the architect's, from the order's attachment B. The walkthrough used exam text and test text only.

## 十 What changed on A1's screens

Only the shared fixes the order lists. A1's content files and A1's judgment are unchanged, and A1's recording and replay are byte-identical to `18e069e`.
- **U2:**
  - The Summary lists answers that only lit a part, with "Confirmed when you sent this answer: …", and highlights the answer that holds the quote.
  - When no listed answer is highlighted, the note above them is batch 11's plain one, "Your own words from this session, exactly as you typed them."
  - "Insert into draft" is keyed by the answer's text (section 8).
- **U3:** the Summary's entry line and draft hint follow what it holds.
- **U4:** the all-done card's "Go to Summary" button.
- **U5:** a mostly-Chinese map quote is clipped at 24 characters.
- **U6:** the Chinese colon and the space after 「回答里说清：」.
- **U8:** the placeholder before the saved session is read.
- **U9:** the page loads at the top; after an answer, the new question comes into view.
- **U10:** "My school isn't listed" shows and stays chosen.

## 十一 Why Omar's two answers got no "still missing" hint (U17; investigated, not changed)

**What he saw.**
- Answer 1: "Confirmed by this answer: what it will find out or who it will ask. Still open: what you will do yourself."
- Answer 2: "Still open after this answer: what you will do yourself."

Both are the lines the card falls back to when no hint came back (the order of selection in `lib/answer-copy.ts`).

**When a hint comes back** (`lib/answer-continuation.ts`), every one of these must hold:
- the call is made: a plain miss, no cause, not degraded, not mock, the first answer to that question in this generation, the checkpoint not fused, still the next card, its primary target not lit, and time left;
- and the hint model names at least one part.

**Why the branch cannot be read off a record.** His session's server logs were not available to me, and his report is not in the repository or the staging folder. Three branches fit:
1. **The call was made and named nothing.**
   - The hint call never reads the judge's definitions, so "look it up on the company's website" or "search, watch videos" can read to it as a thing he will do.
   - In battle 4's accepted record, 28 of 132 calls named nothing. In 11 exams a call came back empty. In three of them, all on Primary Research, the judge had reported half of the checkpoint absent: `A2-FA25`, `A2-FA29_h1-1_survey_items_only` (all three runs) and `A2-FA112`.
2. **The call was made and showed nothing.** A call can fail (it times out at 8 s with no retry, errors, or comes back unreadable), or the host's group rules can drop every part it named. Either way the route shows no hint. In battle 4, 36 calls showed no hint, of which 28 were empty lists.
3. **The call was skipped**, for example `next_is_other_checkpoint`: he reached Primary Research through "Work on a different checkpoint" while a higher-ranked checkpoint was still open. His second answer went to a new question, since after a miss without a hint the next card is a question not yet asked, so a re-answer skip does not apply.

Not changed, as the order says. U17's definition line now shows under the feedback in all of these cases.

## 十二 The product owner's words, and when (typed in the builder's chat, Singapore time)

- **2026-10-23, about 09:12.** The order's section 12 sentence, word for word: the release (「开始」) and consents ① to ⑤ (ledger, "Release").
- **2026-10-23, 11:49.** 「补充令 1 我同意：J3 这一轮先不做；第十一批之二里"发出这条回答时确认了"那一行先落地、上线后我统一看，收尾句照旧；按补充令第 6 条的口径都过了，就可以上线。」
- **2026-10-23, about 13:34.** 「JA 按裁定算过：F43 那一格的摇摆记成模型侧发现，下一轮处理；接着打 A1 扫描和 JC，这两场按工单第十一节的口径都过了，就可以上线。」

**The adversarial fact check of this report** (the order's section 10). Four checkers each took a group of sections, this report's companion edits included (the CHANGELOG entry and the roadmap §7 block), and tried to show each claim false or unsupported. A judge then re-checked every finding against the sources.
- **Proposed:** 57.
- **Confirmed:** 42, all changed before sending.
- **Refuted:** 15. Most were the builder's own first-hand records (how the review and truth checks were run, a measured tail length), which nothing contradicts.

已按条件式授权上线
