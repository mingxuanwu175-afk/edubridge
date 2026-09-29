# Fix round 4 · ledger

Order: `docs/fixround4_order.md` (architect, 2026-09-29). Product owner, 2026-09-29: 「这段发给执行者（你转发就等于同意第 4 条改判定规则）：做修复轮四 docs/fixround4_order.md：第七批之三（用的是你核过的写法）和第八批照常核查落地；短稿、全亮句、站得住的子点这三处显示按单子改；第 6 项四个原因码收窄是判定改动，我同意，预测先交、跑扫描加 FA 战役。都过了就上线。」

The scan path's partial sentence (item 5) needed a template the answer path's did not cover. Product owner, 2026-09-29, choosing among drafts: 「跟圆点图例同一套词」, which is 「已从你写下的内容中确认：{landed}。还没能确认：{open}。」 / "Confirmed from what you have written: {landed}. Not yet confirmed: {open}.", landed word for word as `ui.checklist.sub_element_partial`.

## Items 1–2 · copy batches 7c and 8 — all thirty lines landed (`932b79b` zh, `307bb1e` en)

Three readers and a referee checked each line against every situation it renders in, replayed through the real merge, view model, row choice and answer selection. Red lines were clean, and the throwaway check caught its bait. **No line was stopped**: each one is at least as true as the live line it replaces. Removing "this scan / 这次扫描" makes eleven lines true on the answer path and after answers. 7c's "the problem that was detected" points at a problem span the host verified word for word in this draft, which 7b's "the first problem you wrote" did not.

Faults the readers found that already exist in the live lines. None is new, so none stops a landing. They are registered here for the architect:
- **`problem` / `justification` / `evidence.elements_unlinked` deny a half that is lit in every render** (the second clause of each is the negation of `attached_to_user` / `linked_to_problem` / `supports_problem`). This conflicts with items 4–5: those items send every fully lit row to exactly this sentence. See items 4–5 below. **This needs architect copy.**
- `justification` / `evidence.elements_unlinked` say "the problem" was detected, and nothing checks the Problem row. On a board where layer 1 locked Problem missing, the two rows disagree. This is reachable by construction and unmeasured under the current prompt.
- `problem.label_domain` says the difficulty "sits in a labelled field". That is false when the prose follows the last label, because the field runs to the end of the text.
- `justification.reason_codes.restates_cause` fired on degree, discourse and time uses of "so" / "since". Item 6 narrows these. A "because" that explains something other than the problem ("I chose Tom because he is my neighbour") still fires; see item 6.
- `*.coherence_mismatch` on the answer path: "A setting / source / consequence was detected" can caption an off-frame answer that names none, because the answer gate reads only `frame_link`.
- The Problem row can be missing (layer-1 lock) while the frame's problem span is verified.
- The short-draft banner "下面是它找到的第一个缺口 / It found the first gap below" asserts a finding on a path that checked nothing. It was already false, and it now visibly disagrees with the rows item 3 changed.

## Item 3 · a short draft's rows say they were not checked (`023ef26`)

Every row of a low-information draft now shows `low_information_row`. Before, it showed a cold-start "not detected" line. A row carried in as satisfied keeps its own line. Status words and the top notice are unchanged. `test/short-draft.test.ts` failed on the old code.

**A declaration miss.** My first declaration for the recording re-cut gave the replay the recording's counts. It was wrong: the replay re-merges only F1's three battle runs, and has neither B-url-only nor B-empty nor a coverage section. `recording-cells --declared` caught it before commit, and the corrected declaration is the one committed. The design was right and the count model was wrong. The declaration is written before comparing so that exactly this kind of error gets caught.

## Items 4–5 · the row sentence and the answer card may not deny a lit half

**Mechanism.**
- The view model row now carries three new fields:
  - every half the checkpoint defines (`subElementsDefined`);
  - the halves its sentence denies (`rationaleDenies`), from `feedback.rationale_denies`, the table below;
  - the approved partial template (`rationalePartial`).
- `lib/rowtext.ts` chooses the row sentence in this order:
  1. The all-lit sentence, only when every **defined** half is lit (item 4).
  2. Otherwise, if the sentence denies a lit half, the partial sentence over the defined halves (item 5).
  3. Otherwise, the row's own sentence.
- The answer card (`selectAnswerRevise`) handles a cause or per-checkpoint sentence that denies a half lit on the board:
  - it falls through to the existing partial branch;
  - when that branch has nothing open to name, it falls through to "not yet confirmed: {the halves the board has not lit}".
- The answer path's all-lit test already measured every defined half, so there was nothing to change there. A test pins it.

**Not over a coherence_mismatch.** The table records that the three coherence lines deny halves: a setting that is "a different matter from the problem" is not where THIS problem happens. However, fix round 2 item 1 (product owner, 2026-09-24) ruled that the coherence line wins as the sharper truth, and the answer path already puts it first. So the scan row applies the same exemption, `rationaleDenies = []` for a coherence row, as it already did for `rationaleAllLit`. Routing a coherence row to the partial sentence would call "confirmed" the very half the coherence gate refuted. **For the architect:** a coherence row whose model also lit the refuted half still shows a mark that its own sentence contradicts. This tension already exists and was not introduced here.

**Not fixed, and the order cannot fix it as worded:** item 5 says "全部亮了则按第 4 项走全亮句". For `problem`, `justification` and `evidence`, that all-lit sentence itself denies a lit half (items 1–2 above). The rule is implemented as ordered. Rewording those three lines needs architect copy.

**The denial table.** Two readers classified every sentence that can sit beside marks without seeing each other's work, and a reconciler settled the rows where they split. A sentence denies a half when what it says was not found or confirmed is that half's definition, in so many words or by clear implication. Result:
- The reconciled table is exactly the union of the two readers.
- English and Chinese deny the same halves in every row.
- `test/fixround4-halves.test.ts` requires an entry for every sentence key (an empty entry counts), so a new sentence cannot ship unclassified.

| sentence key | denies (EN = ZH in every row) | |
|---|---|---|
| `by_cause.justification.anchor_missing` | how the cost comes from this problem |  |
| `by_cause.justification.anchor_unconfirmed` | — |  |
| `by_cause.persona.model_uncertain` | who the user is |  |
| `by_cause.problem.model_uncertain` | what is going wrong; who it happens to |  |
| `by_cause.context.model_uncertain` | where; when |  |
| `by_cause.evidence.model_uncertain` | a checkable source; shows the problem happening |  |
| `by_cause.justification.model_uncertain` | what it costs |  |
| `by_cause.*.span_verification_failed` | — |  |
| `by_cause.problem.label_domain` | — |  |
| `by_cause.evidence.benefit_source_only` | shows the problem happening |  |
| `by_cause.evidence.artifact_reference` | a checkable source |  |
| `by_cause.context.artifact_reference` | where; when |  |
| `by_cause.context.coherence_mismatch` | where; when | readers split; reconciled |
| `by_cause.evidence.coherence_mismatch` | shows the problem happening | readers split; reconciled |
| `by_cause.justification.coherence_mismatch` | how the cost comes from this problem | readers split; reconciled |
| `by_cause.context.duplicate_span` | when | readers split; reconciled |
| `by_cause.justification.duplicate_span` | what it costs |  |
| `by_cause.answer.evidence.artifact_reference` | a checkable source |  |
| `by_cause.answer.context.artifact_reference` | where; when |  |
| `by_cause.answer.shared.span_verification_failed` | — |  |
| `by_cause.persona.elements_unlinked` | — |  |
| `by_cause.problem.elements_unlinked` | — (copy batch 9; before it: who it happens to) |  |
| `by_cause.context.elements_unlinked` | — |  |
| `by_cause.justification.elements_unlinked` | how the cost comes from this problem |  |
| `by_cause.evidence.elements_unlinked` | shows the problem happening |  |
| `low_information_row` | — |  |
| `cold_start.persona.default` | who the user is |  |
| `cold_start.persona.if_solution_as_problem` | who the user is |  |
| `cold_start.problem` | what is going wrong; who it happens to |  |
| `cold_start.context` | where; when |  |
| `cold_start.justification` | what it costs; how the cost comes from this problem |  |
| `cold_start.evidence` | a checkable source; shows the problem happening |  |
| `persona.missing.anchor_na` | who the user is |  |
| `persona.uncertain.anchor_na` | what the user is like |  |
| `problem.missing.anchor_satisfied` | what is going wrong; who it happens to | readers split; reconciled |
| `problem.missing.anchor_unsatisfied` | what is going wrong; who it happens to |  |
| `problem.uncertain.anchor_satisfied` | what is going wrong |  |
| `problem.uncertain.anchor_unsatisfied` | who it happens to |  |
| `problem.reason_codes.solution_as_problem` | what is going wrong; who it happens to | readers split; reconciled |
| `problem.reason_codes.attribute_wish` | what is going wrong; who it happens to | readers split; reconciled |
| `context.missing.anchor_satisfied` | where; when |  |
| `context.missing.anchor_unsatisfied` | where; when |  |
| `context.uncertain.anchor_satisfied` | when |  |
| `context.uncertain.anchor_unsatisfied` | — |  |
| `context.reason_codes.context_is_persona_attribute` | when |  |
| `justification.missing.anchor_satisfied` | what it costs; how the cost comes from this problem | readers split; reconciled |
| `justification.missing.anchor_unsatisfied` | what it costs; how the cost comes from this problem |  |
| `justification.uncertain.anchor_satisfied` | what it costs; how the cost comes from this problem | readers split; reconciled |
| `justification.uncertain.anchor_unsatisfied` | how the cost comes from this problem |  |
| `justification.reason_codes.restates_cause` | what it costs (unchanged by copy batch 9) |  |
| `justification.reason_codes.restates_problem` | what it costs; how the cost comes from this problem | readers split; reconciled |
| `evidence.missing.anchor_satisfied` | a checkable source; shows the problem happening |  |
| `evidence.missing.anchor_unsatisfied` | a checkable source; shows the problem happening |  |
| `evidence.uncertain.anchor_satisfied` | a checkable source | readers split; reconciled |
| `evidence.uncertain.anchor_unsatisfied` | shows the problem happening |  |
| `evidence.reason_codes.self_rating` | shows the problem happening | readers split; reconciled |
| `evidence.reason_codes.unsourced_claim.default` | a checkable source |  |
| `evidence.reason_codes.unsourced_claim.quantified` | a checkable source |  |
| `revise.persona` | who the user is; what the user is like |  |
| `revise.problem` | what is going wrong; who it happens to |  |
| `revise.context` | where; when |  |
| `revise.justification` | what it costs |  |
| `revise.evidence` | a checkable source |  |

**Tests, red on the old code.** Each case below goes through the real merge, view model, row choice and answer selection. With only `lib/rowtext.ts` and `lib/answer-copy.ts` put back to HEAD, 9 cases fail, and each fails on the displayed sentence itself:
- Item 4: two halves, one reported and lit, the other never reported. The old code showed the all-lit sentence (en and zh).
- Item 5, scan path, one case per class:
  - a cause line (`persona.model_uncertain` beside a lit "who the user is", en and zh);
  - a reason-code line (F2's `unsourced_claim`, once an answer lit "a source others can check");
  - a cold-start line (once an answer lit a half).
- Item 5, answer card:
  - a cause line (`artifact_reference` with a checkable source lit on the board);
  - the per-checkpoint line (an answer that reported nothing, beside a lit half).
- A row restored from a session snapshot saved before the deploy has none of the new fields. It shows its own sentence instead of crashing: the snapshot is restored without the schema's defaults.

A defect found on the way: `test/subdisplay.test.ts` checked the row choice through a hand-copied reimplementation labelled "exactly as ChecklistRow applies it". That copy would have stayed green through any change to the real function. It now calls the real one.

**Recordings.**
- A new instrument went in first. Commit `27d2326`, on the unchanged display code, gives every scan view-model record a `shown` column: the sentence each row actually displays. Items 4–5 change which of its strings a row shows, not what the view model carries, so without this column the recording could not see them.
- The items 4–5 re-cut was predicted by a separate generator (`declared-changes-fr4-items4-5.json`). It applies the order's rule to every row of the base recordings and was written from the order, not from `lib/rowtext.ts`. The prediction matches the real re-cut value for value:
  - 852 changed values in the recording, 1624 in the replay;
  - every scan row gains the three fields;
  - 12 distinct sentence changes, all of the same kind: a `model_uncertain` row with exactly one half lit now shows the partial sentence.
- The answer card's recorded sentences do not move.

**What the battles would show** (replaying the two 2026-09-29 control battles' raw verdicts through the old and new display code):
- Scan: 56 and 40 of 480 row sentences change. Every one is a `model_uncertain` row with one of two halves lit, now showing the partial sentence.
- No case of item 4's shape occurs: in the controls the model always reported both halves.
- FA: 0 of 54 answer sentences change each time. FA-6's partial sentence is unaffected.

## Item 6 · four layer-1 reason codes fire only on what their sentence says

**The change** (`lib/rules/signals.ts`, `lib/rules/engine.ts`). Each code keeps its lexicon and gains only the condition its sentence asserts:
- `attribute_wish` fires when a want/need/make verb comes within six words before the attribute word: a wished-for product feature. "Lives in a modern apartment" describes something else.
- `restates_cause` fires on a connective that gives the problem's cause:
  - "so" counts only as a clause conjunction (after a comma, a semicolon, "and", or at the start of a sentence). It does not count in "so that", "so dark that", a discourse "So," or "so far / on / much / many";
  - "since" counts unless a time follows within three words ("since 2020", "since last year").
- `self_rating` fires on a self-rating word only when a number is in the same sentence.
- `unsourced_claim` fires on "many / most / a lot of / lots of" only when a person-noun follows within three words, or on "everyone knows"; in Chinese, on 很多／大多数 with a person-noun within four characters. "A lot of time", "the most important thing" and 很多时间 no longer fire.

The pack's rule descriptions are updated to match (documentation only, never interpreted). `content_version` moves to 2026-09-29 in the same change, following the precedent that a lexicon change bumps the version the same day, so no cache can serve a verdict merged under the old rules.

**Tests** (`test/rules-narrowing.test.ts`):
- The four instances the order names, plus six other non-causal and non-claim uses, must not fire. All ten fired on the old rules.
- Twelve true firings still fire, English and Chinese, and all twelve also fire on the old rules.
- Every scan fixture's layer-1 codes are pinned to what the old engine gave:
  - F1 `solution_as_problem`;
  - F2 `restates_cause` and `unsourced_claim`;
  - F3 `self_rating`;
  - F5 and FE_R1 `restates_cause`;
  - nothing else.

The recordings move only by the version stamp (60 and 111 values) and the pinned cache key (`declared-changes-fr4-item6.json`, exact). No reason code, rationale or shown sentence moves in any recorded scenario.

**Not narrowed, registered:** a "because" that explains something other than the problem ("I chose Tom because he is my neighbour") still fires `restates_cause`, and so does "X, so Y" where Y is an effect rather than a cause. Neither can be separated from a true firing lexically: F2, F5 and FE_R1 are true firings of the same shapes. Narrowing further would mean changing a rule to turn cells green.

### Prediction (written before firing)

**What cannot move.** Three things fix this before any call is made:
1. The request the model receives is byte-for-byte what it was:
   - reason codes are not in the prompt;
   - the priors come from scores, which did not change;
   - the prompt dump and every recorded request are unchanged.
2. Layer 1's output on all 17 fixture texts is identical (pinned).
3. The two 2026-09-29 control battles' raw verdicts were re-merged under the new rules: 480 cells, and every status, cause, reason code, rationale key and priority equals what each battle recorded. **0 differ.**

The answer path never runs layer 1. **So no cell moves because of item 6, on either path.**

**The run.** Scan ×3 (`test/regression.test.ts`) then FA ×3 (`test/answer-regression.test.ts`), each once:
- production configuration: `claude-sonnet-5`, effort low, `ANALYSIS_MODEL` unset;
- through `scripts/bench/anthropic.vitest.config.ts`, which meters every call;
- on this commit, with a clean judgment tree;
- outputs under `test/results/fixround4/`;
- read by `scripts/bench/fixround4-check.mjs`.

**Predictions.**
1. **Zero degraded.** Both runners complete.
2. **FA: every observation inside the control column.** The column is the union of `fa-battle-2026-09-29T07-59-15-444Z.json` and `…T09-01-46-538Z.json`; all nine fixtures are single-valued in it. Every FA gate is green, and FA-6 still renders the partial-credit sentence. Replaying both controls through the new answer copy changed 0 of 108 sentences.
3. **Scan: every cell inside the control column**, the union of `regression-2026-09-29T07-50-48-851Z.json` and `…T09-01-44-799Z.json` (per-cell sets in `test/results/fixround4/prediction-sets.json`).
   - **Estimate: 0 to 3 of 255 cell-runs outside it, from sampling variance.** Against the union of the two battles before it, each of the last eight September Sonnet 5 battles landed 3, 1, 1, 0, 0, 3, 3 and 1 outside.
   - **Attribution, declared now:** an out-of-set cell counts against item 6 only if the battle's own record shows a layer-1 reason code departing from the pinned table (`layer1Departures`, computed from the record). That check finds 0 on both controls, and it catches a wrong pin when one is planted.
   - The battle's own gates are expected green: ≥77/85, FP 0, F2/F8, hard gates, priority, ★2 flips. **If a gate breaks, the run stops and is reported, never re-run.**
4. **Display (not gated):** the rows this battle shows move as items 4–5 predict. Against the controls, 40–56 of 480 row sentences took the partial sentence, all on `model_uncertain` rows with one half lit.

### Result (fired 2026-09-29 on `9a2f123`, after the prediction commit), transcribed from `test/results/fixround4/check.json`

The configuration was as declared:
- `claude-sonnet-5`, effort low;
- both columns on a clean judgment tree;
- API host `api.anthropic.com`, key from `.env.local`.

Records:
- `test/results/regression-2026-09-29T10-26-56-608Z.json`;
- `test/results/fa-battle-2026-09-29T10-27-09-217Z.json`;
- meters and logs in `test/results/fixround4/`.

| prediction | result |
|---|---|
| 1 · zero degraded | **held.** 0 degraded fixtures. The FA runner's six persisted gates are all empty. Scan: 48 calls; FA: 27. 0 failed, one attempt each, none answered by another model. Slowest call: scan 16.8 s, answer 6.4 s. |
| 2 · FA inside the control column | **held.** 27/27 observations are inside the column, and every FA gate is green. FA-6 rendered the partial-credit sentence in all three runs. |
| 3 · scan inside the control column | **1 of 255 cell-runs outside, inside the 0–3 estimate.** `FE_R2_role2_only.justification` came back `uncertain` in run 2; the two controls had only `satisfied`. `layer1Departures`: 0, so under the declared rule **nothing is attributable to item 6.** That fixture has no layer-1 code on justification before or after the change. |
| 4 · display (not gated) | **as predicted.** 50 of 480 row sentences take the partial sentence, all on `model_uncertain` rows with one of two halves lit (persona 14, problem 12, context 16, justification 8). No row shows the all-lit sentence it would not have shown before. |

The scan gates are all green:
- verdict points 84/85, 83/85, 82/85;
- FP 0; hard gates 0; F2 and F8 5/5;
- priority (A) clean, 17/17 in every run; (B) no failure;
- ★2 disallowed flips: 0.

**Disposition: accepted.**

## Item 7 · go-live: `2bc8cf3`, deployed 2026-09-29, verified on the live site

Pushed with the architect's docs as their own commit (`fdcbd11`). Vercel reported success. Only drafts from the exam set were used.
- **Short draft (F1, 8 words):** every row shows 「草稿还太短，这一格还没检查。」 / "Your draft is still too short, so this checkpoint hasn't been checked yet." No row says "not detected". The status words and the "Not much to read yet" notice are unchanged.
- **Batch 7c and batch 8, and item 5 (F13, not degraded), in both languages:**
  - Evidence (coherence_mismatch, a checkable source lit) reads 7c's 「检测到了一个来源，但它和检测到的那个问题不是一回事。」 / "A source was detected, but it's a different matter from the problem that was detected."
  - Context (model_uncertain, "where it happens" lit, "when it happens" dark) now reads the partial sentence 「已从你写下的内容中确认：在哪儿发生。还没能确认：什么时候发生。」 / "Confirmed from what you have written: where it happens. Not yet confirmed: when it happens." Before, the sentence denied the lit half.
- **A two-half row with only one half reported:** the real model reports both halves, so this state was produced in the browser. The live scan's reply was rewritten before the page read it: the Context row kept only "where it happens" (lit) and had its denial list emptied, which isolates item 4 from item 5. Its all-lit sentence was still in the reply. The row showed its own sentence, batch 8's 「检测到了一个场合，但没能确认它就是问题发生的场合。」 / "A setting was detected, but it wasn't confirmed as the setting where the problem happens." It did not show "A place and a time were each detected…", which the old client would have shown. The page's own fetch was restored afterwards.

## Copy batch 9 · the all-lit lines, restates_cause, the short-draft banner

Product owner, 2026-09-29: 「第九批（copy_batches_zh.md、copy_batches_en.md 末尾）照常逐句核查后落地：全亮句五句、restates_cause、短稿提示。短稿那句的"25 个字"照第一批 too_short 的做法加钉子，要是短稿还有别的触发条件，就删掉数字那半句再落。落完更新否认表，过了就上线。」

**The check.** A workflow ran ten agents, each reproducing its findings through the real code:
- four readers: the all-lit lines on the scan row, the all-lit lines on the answer card, restates_cause, and the banner in both versions;
- two blind classifiers for the denial table;
- two skeptics told to refute the banner's second-trigger finding;
- a referee and a reconciler.

Red lines were clean, and the bait was caught. The results, line by line:

| lines (zh and en) | ruling |
|---|---|
| `persona`, `problem` `.elements_unlinked` | **landed.** "两部分都已从你写下的内容中确认 / Both parts were confirmed from what you have written" is true every time it shows. It appears only when both halves the checkpoint defines are lit, and they are lit only from the draft or the student's answers, which is the legend's own standard. The problem line no longer denies the lit "who it happens to", so the live fault is fixed. |
| `context`, `justification`, `evidence` `.elements_unlinked` | **held: new, reproduced.** See below. |
| `justification.reason_codes.restates_cause` | **landed.** The new first clause is strictly weaker than the live one ("a sentence giving a reason" against "an explanation of why the problem happens"), and the second clause is the live one. It is still false on two lexical misfires the readers found, which make the live line false too: a temporal "Since she moved to a smaller bedroom, …" and a scheduling "due to be handed in". Registered. |
| `low_information.body` | **landed without the number**; see the banner item below. |

**Why three all-lit lines are held.** On the answer card, a checkpoint whose SCAN verdict was `coherence_mismatch`, with both halves lit, goes down the all-lit branch when the student's answer is a plain miss: cause null, not satisfied. `selectAnswerRevise` exempts only a coherence finding on THIS answer. The row above still shows the coherence line, "…it's a different matter from the problem that was detected." The new card line would then say that both parts were confirmed, including "where it happens" / "how the cost comes from this problem" / "one that shows the problem happening". That contradicts the row on the same screen, and it contradicts the denial table's entries for the coherence lines. The live lines say only "each detected", so they do not contradict the row.
- Reproduced with recorded real verdicts: F13 context (`regression-2026-09-22T19-56-17-735Z`, run 2) and F7 evidence (`regression-2026-09-25T01-14-40-246Z`, run 1). Justification was reproduced by construction.
- The route already receives the scan's cause for the checkpoint (`targetLabels`) but does not read it.
- **To the architect:** the fix is code, namely what the answer card should say over a scan-level coherence board. The three new lines can land with it.
- Until then, the justification and evidence live lines keep denying a half that is lit in every render. That fault predates batch 9.

**The banner: a second trigger exists, so the number is dropped.** `?mock` in the page URL, which production honours and `docs/DEPLOY.md` documents as the parachute, and `MOCK_MODE=1` both route the scan through `lib/mock.ts`. That path counts whitespace tokens only. A Chinese draft with no spaces is one "word" there, so it is flagged short however long it is.
- Both skeptics failed to refute this. Under `NODE_ENV=production` with `MOCK_MODE=0`, 88-, 122- and 135-character Chinese drafts came back `low_information` through the real route, and both views rendered the banner.
- A reload after `?mock` is removed restores that view from the session.
- The teacher check counts with the scan's own counter before its mock branch, so batch 1's `teacher.too_short` is not affected.

Landed, cut from the doc line by exact string replacement: 「扫描还给不出有用的判断。先回答下面的问题，草稿写多了再贴进来重新扫描。」 / "The scan can't say anything useful yet. Answer the question below, then paste a longer draft and scan again." The capital T is the only change beyond the removed half-sentence.

`test/copy-batch9.test.ts` pins the reason instead of the number:
- `B-zh` (the exam set's Chinese boundary input), long by the scan's count, is short on the mock path. The day the mock counts the way the scan does, this goes red, and only then may a number come back, pinned the way batch 1 is.
- The banner carries no digit in either language. The full batch-9 line fails this, so the pin bites.

"Answer the question below" is false where no question sits below: the Summary workbench, and the all-done and parked panels. That was already true of the live line and is registered.

**The all-lit claim is pinned too** (`test/copy-batch9.test.ts`):
- every checkpoint with an all-lit line defines exactly two halves;
- on the scan row, over two battles' raw verdicts and every variant with one reported half dropped, the line shows only when every defined half is lit;
- on the answer card, over every combination of states and board, the same holds.

The scan-row case fails on the choice code from before fix round 4 item 4, in both languages.

**Denial table.** The two classifiers agreed that none of the five new all-lit lines denies a half, and that restates_cause still denies "what it costs"; EN = ZH. Only landed lines change the table: `by_cause.problem.elements_unlinked` becomes empty. The held lines keep their live entries.

**Recordings** (`declared-changes-copy-batch9.json`, exact): 128 and 280 values. They are the six sentence swaps, plus the problem all-lit rows' one dropped denial (2 and 4 rows). The banner is not in either recording.

**An instrument slip, checked.** While the workflow was reading the tree, I swapped `lib/rowtext.ts` for its pre-item-4 version for about eight seconds (11:42:50–11:42:58 UTC) to prove the pin bites. I went through every agent's tool calls: none read that file or ran a test in the window. The workflow's findings stand. Rule kept: nothing in the working tree changes while a read-only workflow is running.

**Go-live: `2ba8634`, deployed 2026-09-29, verified on the live site.** Vercel reported success. Only drafts from the exam set were used.
- **Banner (F1):** 「扫描还给不出有用的判断。先回答下面的问题，草稿写多了再贴进来重新扫描。」 / "The scan can't say anything useful yet. Answer the question below, then paste a longer draft and scan again." No number appears.
- **restates_cause (F2, real scan, not degraded):** the Justification row reads 「检测到了一段讲原因的话，但没能确认不解决会怎样。」 / "A sentence giving a reason was detected, but what happens if the problem stays unsolved wasn't confirmed."
- **All-lit lines in the served view model:** persona and problem carry the batch-9 lines. Context, justification and evidence still carry the live lines, so the held three did not ship.
- **The two new all-lit lines rendered.** Before the page read the F2 reply, its Persona and Problem rows were rewritten to "not complete, both halves lit". Both rows then showed the batch-9 line in both languages, e.g. 「两部分都已从你写下的内容中确认，但这一格整体还没能确认。」. The page's own fetch was restored and the session cleared afterwards.
