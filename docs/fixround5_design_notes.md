# 修复轮五设计核查记录（架构师工作流，2026-09-29，只读）

每项：一名调查者对照代码提出方案，一名反驳者逐条对照代码去驳，下面是**反驳者核过后的修正方案**原文（英文，带 file:line）。工单 `docs/fixround5_order.md` 以此为准；两者不一致时以工单为准。


## A. 答题卡碰上 coherence 行

### 反驳者裁定：holds = false

- **[blocking]** S4 says the card shows generic_body and that this is true. It is not reliably true, and S4 is the most common real way a coherence board becomes all-lit. The proposal's terminal tells the student their answer 'did not yet show what this checkpoint needs' / 「其中还没有显示出这个检查点需要的内容」 right after that same answer lit a dot. None of the proposal's must-fail tests covers this path.
  - 证据：Data: all 12 coherence rows in the two 09-29 control battles have at most one half lit. Ten of them are F7/F13 evidence with checkable_source present and supports_problem unclear or absent (test/results/regression-2026-09-29T09-01-44-799Z.json, regression-2026-09-29T10-26-56-608Z.json). Across 42 regression records, 65 of 132 coherence cells have exactly one half lit and only 1 has both. Mechanism: the orchestrator aims the next question at the unlit half (lib/orchestration.ts:123-138). An answer reports halves whatever its verdict (lib/answer-merge.ts:270-272). The route merges the board with this answer, so allLitOnBoard becomes true (app/api/answer/route.ts:150-159). Under the proposal, partial and open-only then have nothing to name (lib/answer-copy.ts:96-99, 253-262), and the card falls to generic_body (content/ui.json:68, content/ui.zh.json:68) beside a dot this answer just lit (legend: 'Solid = confirmed from what you have written'). Why this is wrong: - The copy standard says that with two halves you never call the one that stands unconfirmed; if unsure, say the two together are not confirmed (~/.claude/skills/edubridge-copy-zh/SKILL.md:53, :58). - The answer path may only say 'not yet confirmed' (SKILL.md:204; content/feedback/A1.json:237 revise._shape). 「没有显示出…内容」 is a content claim that the pipeline's own detection (the half reported present) contradicts. - This is the 'told nothing was found right after supplying a count' shape the product owner already hit (lib/answer-copy.ts:202-205, 104-117). - It breaks DESIGN_LAWS.md:189 「全亮未成必须开口解释（不许沉默）」. Test coverage: T1-T5, T8 and T9 all use states {} (nothing landed).
- **[minor]** The proposal presents the 2026-09-24 ruling as settled at the answer level. The ruling text itself says 「原因是 coherence_mismatch 时，扫描面板那一行与答题反馈都改说一致性那一句」. Read at the checkpoint level, as this task's own summary reads it, the proposal's card (neither the coherence line nor the all-lit line over a scan-coherence row) departs from it. This case was never put to the product owner.
  - 证据：- docs/fixround_closing_report.md:183: the ruling's reason includes 「并与已换上的 A1.context.q02 说同一件事」, and q02 is chosen by the SCAN-level cause. - The answer-level reading is supported by docs/fixround_closing_report.md:29 and by the accepted implementation (docs/fixround2_battles.md:12-17; lib/answer-copy.ts:219-224). - The invariant-8 objections to showing the coherence line on the card (S1, S4, S6: the answer named nothing, brought same-matter material, or the frame is stale) are sound. So the reading is defensible, but it should be confirmed, not asserted.
- **[minor]** T7's expected value contradicts the proposal's own reducer code. A model_uncertain row would record 'model_uncertain', not undefined, so T7 as written stays red after the fix.
  - 证据：- Proposal (B): `for (const a of result.assessments) if (a.cause) boardCauses[a.pointId] = a.cause;` records every cause that is present. - T7: 'A second SCAN_OK where evidence is model_uncertain leaves boardCauses.evidence undefined'. - Correct the assertion to `=== 'model_uncertain'` (or `!== 'coherence_mismatch'`).
- **[minor]** Section (E) says the three lines 'can land at' the card and the row's own sentence but 'cannot land yet' at the row's all-lit swap. A content key cannot land at some render sites and not others: each line lands everywhere or nowhere.
  - 证据：The same `by_cause.<cp>.elements_unlinked` string feeds three places: - the row's own-cause sentence (lib/viewmodel.ts:127 via rationaleKey); - the swap (lib/viewmodel.ts:142-145; lib/rowtext.ts:43-44); - the card (lib/answer-copy.ts:226). So until M2 is closed or accepted, the three lines cannot land at all. Also, batch 9's instruction 「落完更新否认表」 (docs/copy_batches_zh.md, batch 9 last line) means justification and evidence elements_unlinked must become [] in content/feedback/A1.json:411-416 on landing. The proposal omits this.
- **[minor]** If generic_body is kept even as a fallback, it is not 'approved copy' in its live Chinese form, and it breaks two zh copy rules on this card.
  - 证据：- The approved text was 「…这个 checkpoint 需要的内容…」 (docs/sprint1_pause3_copy_tables.md:79). The live 「这个检查点」 comes from a mechanical sweep, fd1f16b (2026-08-12). The copy skill forbids counting such an edit as approved (SKILL.md:131, :268). - On the same card it names the object twice (「这个检查点」 and 「这一格」, the second also used by the ladder note), against SKILL.md:157. - 「保持打开」 is a translation of 'stays open'. revise.* uses 「该检查点保持未完成」.
- **[minor]** The M2 closure rests on the denial table's claim that coherence lines deny halves. The 2026-09-24 ruling's stated reason, which the code follows, says the opposite. For context the helper also removes both halves from every off-frame answer, which changes when the fuse stops questioning.
  - 证据：- The ruling: 「一致性那句不断言缺失，与亮着的圆点不冲突」 (docs/fixround_closing_report.md:183). The row drops its deny check under coherence for that reason (lib/viewmodel.ts:153-159). - by_cause.context.coherence_mismatch denies place and occasion (content/feedback/A1.json:384-387). So any off-frame context answer lights nothing: litUp is false, and the fuse counts it as a dead attempt (lib/orchestration.ts:72-90). - Both points must be put to the product owner alongside 'demote or accept'.
- **[minor]** The proposal's own standards disagree. It accepts M1 ('different referents, not a falsehood'). Yet its rule also suppresses the batch-9 all-lit line in S4-evidence and S4-justification, where the half the row's coherence line denies was lit by the answer, not the draft. By the M1 standard that line would be true and not contradictory there. Separately, over a coherence row the partial sentence already affirms, in words, answer-lit halves that the coherence line denies; this is pre-existing.
  - 证据：- evidence.coherence_mismatch denies only supports_problem; justification.coherence_mismatch denies only linked_to_problem (content/feedback/A1.json:388-393). - Example: a context row with a coherence cause and nothing lit; the answer lights place. The card reads 'Confirmed by this answer: where it happens. Still open: when it happens.' (content/ui.json revise.sub_element_partial) under the row's 'A setting was detected, but it's a different matter…'. - This does not affect truth under the corrected terminal. The proposal should say which standard governs.
- **[minor]** Two cited facts are imprecise: - Fact 7: a satisfied answer does replace the row's rationale fields. - Fact 19: generic_body also has a client-side fallback.
  - 证据：- app/api/answer/route.ts:286-326 (updatedRow: rationale '', rationaleAllLit null) and hooks/useQuickCheck.ts:523-524. The row is then satisfied and cannot be answered, so this is harmless here. - components/QuickCheckScreen.tsx:417: `{revisePrompt ?? ui.revise.generic_body}`.

### 修正方案

VERDICT. Take the architect's rule and reject the alternative, as the proposal does, but replace its terminal. On an all-lit coherence board, generic_body is not true in the dominant path (S4).

1. CONTRACT (ask-first).
- AnswerRequestSchema gains `boardCauses: z.record(z.string(), z.string()).nullable().optional()`. It holds the scan assessment's own `cause` per checkpoint, never reasonCode ?? cause.
- Reducer:
  - SCAN_OK sets it from result.assessments (`if (a.cause) boardCauses[a.pointId] = a.cause`).
  - SCAN_FAIL, CLOSE_SUBMIT, ANSWER_OK, SKIP_POINT and CHOOSE_GAP keep it.
  - initialState and RESET set it to null.
  - officialAnswerBody passes `state.boardCauses ?? null` through lib/answer-request.ts.

2. ROUTE.
`boardCoherence = bc != null ? bc[pointId] === 'coherence_mismatch' : (judgment_rules.coherence_scope_scan ?? []).includes(pointId)`
The null case is conservative, for an older client or a snapshot saved before deploy.

3. selectAnswerRevise.
(a) The all-lit branch runs only when `!boardCoherence`. This mirrors lib/viewmodel.ts:142-145.
(b) In the `keyed.text && keyedDenies` block, when `boardOpen.length === 0`, return a NEW whole-checkpoint sentence `ui.revise.whole_unconfirmed`, NOT generic_body:
- en: "Your answer was read, and the checkpoint as a whole isn't confirmed yet."
- zh: 「已读取你的回答，这一格整体还没能确认。」
Why this sentence:
- It confirms no half, so it cannot clash with the row's coherence line.
- It denies no half, so it cannot deny the dot this answer just lit.
- It uses the answer-path verb and the 「两个合起来没确认」 form (SKILL.md:53, :204).
- It reads consistently beside the batch-9 all-lit row line in the null or wrong-flag case.
This is new copy plus a UiCopy zod change, so it needs the product owner's word-for-word approval before it ships. Until then the change is held; generic_body does not go out in its place. If the owner prefers generic_body anyway, they must accept the S4 reading explicitly and re-approve its live zh, which is not the 2026-08-07 approved text.

4. RESULT.
Over a coherence board with every half lit, the card shows one of three things:
- the answer's own coherence line;
- the span line;
- whole_unconfirmed.
Every other state is unchanged: the all-lit line over non-coherence boards, and the partial and open-only sentences.

5. TESTS (red on ba961d3, and T2 and T-S4 also red on the proposal as written).
- T1-T5, T8 and T9 expect whole_unconfirmed where they said generic_body.
- T7 expects boardCauses.evidence === 'model_uncertain'.
- Add T-S4, the dominant path:
  - Input: regression-2026-09-29T09-01-44-799Z run 0, F7 evidence, through mergeVerdicts and buildScanViewModel. Precondition: coherence_mismatch, checkable_source present, supports_problem unclear.
  - Answer, through the real route with the model mocked: {verdict: missing, frame_link: same, reason_code: null, evidence_role: unclear, sub_elements: {supports_problem: present, checkable_source: absent}}.
  - Assert: revisePrompt.en and .zh === whole_unconfirmed, and ≠ generic_body, revise.evidence or by_cause.evidence.elements_unlinked. checklistRowRationale(row) === by_cause.evidence.coherence_mismatch. Both dots are lit.
- Classify whole_unconfirmed as denying nothing (two readers) and extend the completeness pin to this key.
- Recording:
  - X-all-lit sends `boardCauses: {}`.
  - Add X-all-lit-over-coherence as a plain miss, an answer-lit S4 variant, and a span variant.
  - Add a coverage label for the new branch.
  - Re-baseline with a declared-changes file.
- FA and replay outputs do not move (checked: fa-battle-2026-09-22T06-48-21-337Z has no unsatisfied all-present observation for context, evidence or justification).

6. THE THREE HELD LINES.
Each is one key rendered in three places: the row's own sentence, the row's all-lit swap and the card. So each lands everywhere at once or not at all. They land only with (1)-(5) plus a product-owner decision on M2: either the demotion helper or an explicit acceptance of M2. Put two points to him:
- The helper uses the denial table's classification of the coherence lines, which the 2026-09-24 ruling's reason (「一致性那句不断言缺失，与亮着的圆点不冲突」) contradicts.
- For context it demotes both halves, which moves the fuse.
On landing, set rationale_denies for justification and evidence elements_unlinked to [], as batch 9 requires.

7. RULING.
Put 'scan-level coherence row + an answer that is not off-frame + every half lit' to the product owner as an open case. Do not cite the 2026-09-24 ruling as settling it.

8. OPTIONAL (specificity, not truth).
In S4-evidence and S4-justification the half the coherence line denies was lit by the answer, not the scan. There the batch-9 all-lit line is true by the proposal's own M1 'different referents' standard. Keeping it requires the scan-time sub-element states per checkpoint and a ruling on which standard governs.

### 修正文案

- `ui.revise.whole_unconfirmed (NEW, the terminal when every half is lit over a coherence or unknown board; needs product-owner verbatim approval + UiCopy zod field)`
  - zh：已读取你的回答，这一格整体还没能确认。
  - en：Your answer was read, and the checkpoint as a whole isn't confirmed yet.
- `feedback rationale by_cause.context.elements_unlinked (batch 9, held; wording unchanged; lands only with the rule + M2 decision)`
  - zh：两部分都已从你写下的内容中确认，但还没能确认是同一个使用的时刻。
  - en：Both parts were confirmed from what you have written, but not that they're the same moment of use.
- `feedback rationale by_cause.justification.elements_unlinked (batch 9, held; on landing its rationale_denies entry becomes [])`
  - zh：两部分都已从你写下的内容中确认，但这一格整体还没能确认。
  - en：Both parts were confirmed from what you have written, but the checkpoint as a whole isn't confirmed yet.
- `feedback rationale by_cause.evidence.elements_unlinked (batch 9, held; on landing its rationale_denies entry becomes [])`
  - zh：两部分都已从你写下的内容中确认，但这一格整体还没能确认。
  - en：Both parts were confirmed from what you have written, but the checkpoint as a whole isn't confirmed yet.


## B. mock 计数与短稿提示里的数字

### 反驳者裁定：holds = false

- **[blocking]** Putting the number back makes the banner false in the product's own editing flow, on the same screen as the draft. The banner is drawn from the landed view's mode, above the Summary workbench, and after a scan the Summary is the only place a student edits the draft. Editing or 'Insert into draft' changes only state.draft, so 「草稿不够 25 个字（英文 25 个词）」 stays above a textarea that now holds more. HEAD's numberless body makes no length claim, so this false sentence is new. The proposal leaves it OPEN. Its option 'hide the banner in the Summary' is not enough, because Back returns to the checklist with the edited draft and the banner is drawn again.
  - 证据：components/QuickCheckScreen.tsx:289-298: the banner depends only on view.mode, inside !inScan and above SubmitReadiness (:302-352). FixNextCard onEditDraft (:474) and the revise panel (:437) dispatch EDIT_DRAFT, which sets phase submitReport, 'the single editing surface' (hooks/useQuickCheck.ts:752-761). ui.zh.json:70 「改草稿，然后重新扫描」 and :99 「在这里改草稿，改完重新扫描」. SET_DRAFT changes only the draft (hooks/useQuickCheck.ts:311-312). Insert calls onDraftChange (components/SubmitReadiness.tsx:146-164). CLOSE_SUBMIT returns to reviewing (hooks/useQuickCheck.ts:743). Scenario: scan F1 (8 words) or ZH24, click 改草稿, type 40 more characters, and the banner still says 草稿不够 25 个字 above 「你的草稿」. Paste past 4,000 characters and the live note 「草稿超过 4,000 个字符了」 (QuickCheckScreen.tsx:325, ui.zh.json:115) sits under a banner saying the draft is under 25. The copy standard's 发现四 rule (edubridge-copy-zh/SKILL.md:49) calls this false. The live teacher.too_short line has the same defect (QuickCheckScreen.tsx:328-331, lib/teacher-view.ts:243-244), so the batch-1 precedent does not make it true.
- **[blocking]** D2 fails either way it can be taken. Skipping it (the offered cheaper alternative) leaves the proposal's own 'false unless D2' case: a reloaded pre-deploy ?mock snapshot shows the numbered banner over a long Chinese draft. Building it as written breaks invariant 3. With views:null, the next SCAN_OK sees isRescan=false and sets no delta. So an answer-earned ✅ whose anchor sentence is not in the draft is dropped, and no downgrade strip appears. 'Reset teacher to idle keeping taskId' also throws away the student's typed teacher answers, which SCAN_OK deliberately keeps.
  - 证据：hooks/useQuickCheck.ts:350 (isRescan = state.views !== null) and :407-410 (delta only when isRescan). The strip at components/QuickCheckScreen.tsx:535-563 is the only visible downgrade. ANSWER_OK sets satisfied plus a carryAnchor from the answer's sentence (hooks/useQuickCheck.ts:590-603), and carry needs that sentence in the text (lib/mock.ts:82-94, lib/pipeline.ts:140-158). The old mock passes answers of 8 or more whitespace words (app/api/answer/route.ts:92-93), so an English answer in a B-zh ?mock session earns a ✅. The language toggle also drops ?mock (QuickCheckScreen.tsx:208-212). The teacher answer log is kept by SCAN_OK (hooks/useQuickCheck.ts:415-434, 'the answer log stays').
- **[minor]** After A, ?mock with B-zh shows a different false sentence, not none. B-zh counts 51 and lands in the mid tier. Context is uncertain with cause null and persona satisfied, so it resolves context.uncertain.anchor_satisfied: 「你描述了使用者是谁以及事情发生在哪里，未描述困难出现的那一刻他们正在做什么，也未说明这种情况出现的频率。」. B-zh says 写作业 and 经常. Persona and problem get canned ✅ that quote the whole draft. HEAD's lines there (「草稿还太短」 on all five rows) are false too, so truth does not get worse, and the proposal registers G. But F's '?mock + B-zh' live check must record these lines rather than certify the path as honest.
  - 证据：lib/mock.ts:72-77 and :112. content/criteria/A1.json:510-516 (mid tier: context uncertain). lib/copy.ts:115-131 (anchor resolution when cause is null). content/feedback/A1.json:192. test/fixtures/boundary-inputs.ts:9. pickQuote falls back to the whole text when no English pattern matches (lib/mock.ts:33-37).
- **[minor]** E would make ?mock less honest for Chinese answers. Today they always miss and show the per-checkpoint 「已读取你的回答，其中还没能确认…」 line, which stays true. With E they would pass and get canned confirmations that assert content. E should not be built before G is decided.
  - 证据：app/api/answer/route.ts:89-95; lib/answer-copy.ts:269-271; content/feedback/A1.json:236 (revise block)
- **[minor]** Two situations_checked claims are too strong. First, 'truncation cannot manufacture a false short': truncateInput slices the raw text before counting. A draft whose first 4,000 code units hold under 25 tokens (leading blank lines, a pasted URL or data string, a run of characters outside U+4E00–U+9FFF) is judged short while the whole draft is longer. Second, 'true under any reading': a run of full-width punctuation (……, ——, 。" after quote folding) counts as one token, so a 字数-style count can reach 25 while the scan counts under 25. An English word fused by a missing space ('lamp.My') also counts once. Both are edge cases. The banner stays true under the product's own counter and under the plain 汉字 and whitespace-word readings, and teacher.too_short has the same edges.
  - 证据：lib/limits.ts:14-19; app/api/analyze/route.ts:40; lib/rules/normalize.ts:22, :28-31
- **[minor]** Smaller gaps in the pins and the text. (a) The pins tie the number to A1's threshold, but the UI copy is global. A second criterion with another threshold would pass them while the banner is false for it. (b) A1's docstring says the real scan calls isShortInput, which is false if A4 is skipped. (c) C3's 'fails exactly at B-zh, ZH25 and ZH20P5' depends on MIXED, whose text and counts are not given.
  - 证据：content/registry.ts:33-39, :47-58; test/copy-batch1.test.ts:12; proposal C2/C3
- **[minor]** D1 also throws away real-path cached replies, so each open tab's next identical re-scan makes a model call. ✅ rows are protected by carry, and other rows may come back different. Acceptable; it could be narrowed to entries whose body has mock:true.
  - 证据：hooks/useQuickCheck.ts:1101-1120; lib/scan-cache.ts:11-23

### 修正方案

A. Parity, as proposed. Add one predicate, isShortInput(criterion, text), to lib/rules/normalize.ts with a type-only import.
- lib/mock.ts uses it for the mode, and uses normalizeText(text).wordCount for the 80-word tier. Delete the private counter (:27-29) and WORD_TIERS.partial (:25).
- lib/ai/teacher.ts:208 uses it.
- lib/pipeline.ts:70-73 uses it (A4). If A4 is skipped, the docstring must not say the real scan calls it.

B. Copy. Restore the batch-9 line word for word, in both languages, but only together with B′. Put the second landing and B′ to the owner first: his 9/29 instruction was one conditional landing, and the builder took its drop branch.

B′. Render guard (no new copy).
- Show the low_information banner only while view.mode is low_information AND the draft on screen equals the text that scan judged. Record that text at SCAN_OK in an official field; it equals teacher.scannedText, which comes from pendingText.
- Apply the same guard to teacher.too_short in teacherBlockView and teacherSummaryData: show nothing once the draft has changed.
- Recommended, but a change to the fix-round-4 order that the notice stays as it was (so ask): also hide the banner while the Summary is open. This removes the registered 「先回答下面的问题」-with-no-question case there (fixround4_battles.md:269).
- Put the condition in a pure lib function and pin it:
  - a short scan shows the banner;
  - SET_DRAFT or Insert hides it;
  - Back (CLOSE_SUBMIT) with the edited draft keeps it hidden;
  - SCAN_FAIL from the Summary keeps it hidden;
  - the next SCAN_OK decides afresh.
- Register as the same class, already live: the 「草稿还太短，这一格还没检查。」 rows after an edit and Back.
- Alternatives the owner can choose instead: accept this exposure explicitly, or approve a clause worded about the scanned draft.

C. Pins, as proposed (C1 replaces copy-batch9.test.ts:119-146, C2 is the parity test), plus:
- loop over listCriterionIds() in C1 and in copy-batch1, so a criterion with another threshold turns them red;
- give MIXED's text and both counts, and record its expected result on HEAD;
- add the B′ pins.

D1. Required, as proposed: SCAN_CACHE_KEY becomes v2, clearSession also removes v1, and fixround.test.ts F12 is updated.

D2. Required whenever B lands. Applies to an unmarked snapshot whose views.en.mode is low_information. Optionally narrow it to snapshots whose judged text contains U+4E00–U+9FFF; treat a null judged text as affected.
- Keep views. Set phase to "input"; the entry screen draws no banner and no rows.
- Clear activePointId, confirmation, revisePrompt and delta.
- Reset the teacher slice the way SCAN_OK does: status idle; items, litByAnswer and failedThisGen cleared; the answer log kept; scannedText null so no request fires.
- Never set views to null. The next SCAN_OK would then see isRescan=false, and a lost answer-earned ✅ would disappear without the downgrade strip (invariant 3).
- Pin: an unmarked low_information snapshot holding an answer-earned ✅ restores to phase input with views kept, and a following SCAN_OK that drops the ✅ lists it in delta.downgraded.

E. Do not build before G.

F. As proposed: no judgment change, prediction of zero recording delta, redlines test, CHANGELOG and ledger. On the live '?mock + B-zh' check, also record the row lines; they are canned (G), including the false context line. Do not record ?mock as honest for Chinese drafts.

G. Register as proposed: canned mock rows, and the degraded real path, resolve uncertain.anchor_* lines that assert what was never detected.

### 修正文案

- `low_information.body`
  - zh：草稿不够 25 个字（英文 25 个词），扫描还给不出有用的判断。先回答下面的问题，草稿写多了再贴进来重新扫描。
  - en：Your draft is under 25 words, so the scan can't say anything useful yet. Answer the question below, then paste a longer draft and scan again.


## C. 短稿提示在每个画面都要成立

### 反驳者裁定：holds = false

- **[blocking]** The post-parity numbered body (「草稿不够 25 个字（英文 25 个词），…」 / "Your draft is under 25 words, …") is false on the Summary once the student inserts an answer or types, and they have not rescanned yet. The banner follows the last landed scan, but the sentence describes the draft that is now in the box. The banner's own advice (answer, insert, scan again) leads the student straight into this state. The proposal's situations_checked says the sentence is "true of the scanned draft", but the words say "your draft" / 草稿.
  - 证据：The banner renders on view.mode alone (components/QuickCheckScreen.tsx:289-298). On the Summary the same render shows the editable box labelled ui.input.label, 你的草稿 / Your draft (QuickCheckScreen.tsx:302, :343-352; content/ui.zh.json:10; content/ui.json:10; components/SubmitReadiness.tsx:203-214). Insert and typing call onDraftChange, which dispatches SET_DRAFT (SubmitReadiness.tsx:147-156, :214). SET_DRAFT changes only the draft (hooks/useQuickCheck.ts:311-312); views and mode change only on SCAN_OK (:384-388). Concrete case: scan SHORT (13 words, test/short-draft.test.ts:20). Answer persona with a 14-word answer, which confirms it. Open the Summary and press 插入草稿. The box now holds about 27 words, and the banner still says 草稿不够 25 个字 / Your draft is under 25 words. all_done_answers_note tells the student to take exactly these steps (content/ui.zh.json:55, content/ui.json:55). The same false line also shows while a longer draft is being scanned from the Summary (hooks :322; QCS :169-171). This breaks edubridge-copy-zh SKILL.md:49 (发现四), which names 'after insert, before rescan' as the case where a claim about the current draft is false. teacher.too_short (ui.zh.json:161, ui.json:161) already has the same exposure on the Summary (lib/teacher-view.ts:243-244 feeding :280-297). That is a batch-1 defect to register for the product owner, not a reason to repeat it. The title 内容还不够读 / Not much to read yet has a weaker, vaguer version of the same ambiguity.
- **[minor]** The English ship-now clause "Answer any questions that are left" appears directly above the all-done title "Nothing left to answer". The two are logically compatible, since the clause is empty when nothing is left, but read one after the other they look contradictory. The Chinese side avoids this with an explicit condition (还有题的话…).
  - 证据：The banner at QuickCheckScreen.tsx:289-298 sits above the all-done panel at :476-519, whose titles are ui.json:50 and :53. edubridge-copy-en SKILL.md:92 says that when two English versions both work, take the one aligned with the Chinese structure. Suggested English: "If any questions are left, answer them first, then write more in your draft and scan again." It passes the red lines (checked in memory with the lib/redlines.ts lists).
- **[minor]** The new guidance does not say where the draft can be edited. On the checklist screen, the only control whose note mentions the draft screen is Start over. So the proposal's point (ii), that the change stops steering students toward Start over, is only partly achieved. Nothing false is said.
  - 证据：The Summary entry note does not mention editing (ui.zh.json:112 / ui.json:112 "Your answers, your draft as a map, and what is still open."). start_over_note says 回到粘贴草稿的那一屏 / returns to the paste screen (ui.zh.json:38 / ui.json:38). FixNextCard has no edit-draft control while it shows a question (components/FixNextCard.tsx:75-122). edubridge-copy-zh SKILL.md:230 says 学生的东西还在的话，告诉他在哪 (if the student's work is still there, tell them where). Optional variant that needs its own check, following the all_done_answers_note pattern: zh 「扫描还给不出有用的判断。还有题的话先答题；草稿在总结里，写多了再扫描一次。」 / en "The scan can't say anything useful yet. If any questions are left, answer them first, then write more in your draft (it's in the Summary) and scan again."
- **[minor]** Uncertain. The unchanged first sentence 扫描还给不出有用的判断 / "The scan can't say anything useful yet" sits above a tick that the same scan carried. The banner's recommended flow reaches this state: answer, insert, then rescan while the draft is still under the threshold. The combination is arguably contradictory. It predates this change, the batch-9 check passed it, and the proposal already lists it as a risk.
  - 证据：Carried rows stay satisfied and keep their quote in low_information mode (lib/pipeline.ts:155-157, :194). test/short-draft.test.ts:53-65 pins a row 'carried as satisfied from an earlier answer'. Answer anchors come from hooks/useQuickCheck.ts:596-598 and are sent back at :1092-1100.
- **[minor]** After mock parity there is a leftover path: an old mock low_information view of a long Chinese draft can come back after the deploy. The numbered banner would then say 不够 25 个字 over a long draft.
  - 证据：The session is restored without a version check (hooks/useQuickCheck.ts:928, :1005-1033, :1077). fixround4_battles.md:260: 'A reload after ?mock is removed restores that view'. The scan cache survives code and copy deploys because content_version is not bumped (lib/scan-cache.ts:11-16; hooks :933, :1115-1119). This needs ?mock plus a tab left open across the deploy, so it is rare. In the parity commit, either bump STORAGE_KEY and SCAN_CACHE_KEY or document the risk.
- **[minor]** Test 3 and two facts overstate. (a) Right after the stopping answer (phase 'revise', persona parked), the screen shows the parked card, not the revise card, so test 3 never reaches the revise card. A single miss that does not stop reaches it. (b) 'Only SCAN_OK replaces the views': RESTORE does too, with the same mode. (c) 'A short official board always has teacher status low_information': it can also be unavailable or checking. The conclusion (no teacher item can be answered) still holds. None of these changes the copy.
  - 证据：The parked branch comes before the revise branch (QuickCheckScreen.tsx:374 before :411; activeParked :179-181; parkedPointIds hooks :891-893). The harness forces activePointId to 'persona' (test/stop-by-server.test.ts:89), and the first two dead answers leave r.stopped false (:117-119). RESTORE is at hooks :879-880. TEACHER_FAIL sets 'unavailable' (hooks :801-803), which shows teacher.failed (teacher-view.ts:241-242).
- **[minor]** Uncertain: the approval scope. The proposal lands new wording under the 'land now, review after launch' exception. The copy standard limits that exception to 'this round', and the roadmap calls batch 9 the round's closing item. If the round has closed, this wording goes back to the three-step process (the product owner reviews the Chinese first) before it lands.
  - 证据：edubridge-copy-zh SKILL.md:267 (这个例外只管这一轮，以后新写的文案回到三步). docs/ROADMAP_V2.md:8 (收尾：文案第九批). The HEAD commit ba961d3 records batch 9's live verification.

### 修正方案

I re-checked every fact against the code. All hold, apart from the immaterial overstatements in refutation 6. The ship-now body is true on every screen where the banner can render: question card, confirmation, revise, parked, all-done (all confirmed, set aside, or only teacher questions open), Summary, a scan running from the Summary, and a failed Summary scan. It never renders on the entry screen (QCS:271, :174). It passes the red lines and the round-4 rules, carries no digit, and appears in no recording (grep count 0). The post-parity body is not true everywhere, so it is corrected below.

OPTION (a), copy-only, with these changes:

1) SHIP NOW. Keep the proposal's Chinese; align the English with it.
- content/ui.zh.json:80: 「扫描还给不出有用的判断。还有题的话先答题，草稿写多了再扫描一次。」
- content/ui.json:80: "The scan can't say anything useful yet. If any questions are left, answer them first, then write more in your draft and scan again."
- The proposal's English is acceptable if preferred. The aligned version removes the clash with 'Nothing left to answer' (ui.json:50).
- Titles unchanged. The pin at test/copy-batch9.test.ts:141-145 stays green.
- Optional, needs its own check: say where the draft is, the way all_done_answers_note does. zh 「…还有题的话先答题；草稿在总结里，写多了再扫描一次。」 / en "…then write more in your draft (it's in the Summary) and scan again."

2) AFTER MOCK PARITY. The number must describe the draft that was scanned, not the draft in the Summary box (edubridge-copy-zh 发现四).
- zh: 「你扫描的那份草稿不够 25 个字（英文 25 个词），扫描还给不出有用的判断。还有题的话先答题，写够了再扫描一次。」
- en: "The draft you scanned was under 25 words, so the scan can't say anything useful yet. If any questions are left, answer them first, then write more and scan again."
- Pin it the way test/copy-batch1.test.ts:14-26 does: zh digits [threshold, threshold] and contains '25 个字' and '25 个词'; en digits [threshold] and contains '25 words' (both checked).
- Add a guard that the body makes no claim about the current draft: zh must not match /(^|[，。])草稿不够/ and en must not match /\byour draft is\b/i. Prove it bites on the batch-9 line (copy_batches_zh.md:336, copy_batches_en.md:349).
- Retire test/copy-batch9.test.ts:141-145 only when the inverse of :136-139 passes.
- In the same commit, bump STORAGE_KEY and SCAN_CACHE_KEY (hooks :928, :933), or record the leftover path from refutation 5.
- Register teacher.too_short's identical Summary exposure (ui.zh.json:161 / ui.json:161) for the product owner. It is batch-1 approved copy, so do not change it unasked.
- While a longer draft is being scanned from the Summary, the numbered line is stale for a few seconds. That is accepted, as for the ship-now version.

3) TESTS. Keep the proposal's location and paste guards and their sanity checks. Fix test 3:
- the revise card: after the first dead answer in the stop-by-server harness (r.stopped false, phase 'revise');
- the parked card: after the third dead answer. At that point the parked card renders even though phase is 'revise' (QCS:374 before :411).
- These guards only check that the location and paste words are gone. They do not prove the new text is true. Its truth rests on the situations analysis.

4) APPROVAL. The wording is inferred; never mark it 已批. Before landing, confirm with the product owner whether the 2026-09-25 exception still covers wording written after batch 9 (SKILL.md:267). If it does not, send him the Chinese first. Log his reaction in both copy skills' additions.md.

5) Option (b) stays not recommended. It changes the zod schema (lib/types.ts:832, ask-first), and its no-question variant would be the (a) text anyway.

Still open and not caused by this change:
- The first sentence sits above a carried tick (pipeline.ts:155-157).
- Issue B's mock second trigger also falsifies the row line, the title and the 'write more' advice.

### 修正文案

- `ui.low_information.body (ship now, before mock parity; content/ui.zh.json:80, content/ui.json:80)`
  - zh：扫描还给不出有用的判断。还有题的话先答题，草稿写多了再扫描一次。
  - en：The scan can't say anything useful yet. If any questions are left, answer them first, then write more in your draft and scan again.
- `ui.low_information.body (after mock parity / Issue B; pinned like teacher.too_short, plus a guard against claims about the current draft)`
  - zh：你扫描的那份草稿不够 25 个字（英文 25 个词），扫描还给不出有用的判断。还有题的话先答题，写够了再扫描一次。
  - en：The draft you scanned was under 25 words, so the scan can't say anything useful yet. If any questions are left, answer them first, then write more and scan again.


## D. restates_cause 剩下的误触发

### 反驳者裁定：holds = false

- **[blocking]** BLOCKING. Sentence 2 of the new line ('Just explaining how the problem started doesn't count.' / 「光讲问题当初怎么来的，不算。」) is not true for every trigger. It sits where a student reads the row's reason for its verdict, so it presupposes that their text explains how the problem came about. Batch 9 removed exactly that claim because the trigger cannot guarantee it. As a result, Part 1 as drafted does not close the Invariant-8 defect. It swaps the temporal-since and schedule falsehood for a new one. It also regresses on the two registered misfire shapes and on consequences the lexicon misses, where the live batch-9 line is literally true.
  - 证据：All runs go through the real route, in memory from HEAD source: runQuickScan with a seeded verdict cache (lib/ai/cache.ts:49-72, pipeline.ts:85-90), then buildScanViewModel, then checklistRowRationale. Drafts are at least 25 words and the model returns persona satisfied (scratchpad v/t3_copy.cjs, v/t4_consequence.cjs). (1) '…The lamp is too dim, so she gets headaches after half an hour of reading.' CAUSAL_SO fires (signals.ts:138-139). 'headaches' matches no CONSEQUENCE entry (content/criteria/A1.json:242-305), so layer 1 locks the row, with key justification.reason_codes.restates_cause. The row then tells a student who named a consequence that explaining how the problem started doesn't count. test/fixtures/px-samples.ts:88-92 names this exact defect: 'tells a student who named a consequence that they named only a cause'. (2) 'I chose Mia because she is my neighbour.' This is the registered misfire at docs/fixround4_battles.md:167. The student gave no origin at all. (3) The same happens on 'Her design folder is due to be handed in on Friday.', ', and so does her brother' and 'Since she moved to a smaller bedroom…'. (4) The mock path (lib/mock.ts:72-76; production honours ?mock, docs/fixround4_battles.md) produces the same line on a draft that says 'her eyes hurt and she gets headaches' (v/t10_mock.cjs). Rules broken: - docs/copy_batches_zh.md:318 and docs/copy_batches_en.md:331, plus edubridge-copy-zh SKILL.md:57 (2026-09-29): restates_cause may not say it explains why the problem happens. - zh SKILL.md:235-236 and edubridge-copy-en SKILL.md:107: a rationale line must not presuppose what the student wrote. Even on true triggers, 'started' misdescribes a standing cause, such as FE_R1's 'The desks have no lamps' (test/fixtures/student-samples.ts:341).
- **[minor]** On the CJK or mixed path, sentence 2 pulls against the row's own status label. The row reads 'Partly complete' / 「完成了一部分」 with two hollow dots, and then 'Just explaining how the problem started doesn't count.' When the reason is the only reason-like content, that reads as a contradiction: what counted? Sentence 1 alone has no such tension.
  - 证据：v/t7_cjk.cjs: a Chinese draft of at least 25 characters containing 因为, with the model returning justification uncertain + restates_cause and both halves unclear. - merge.ts:168-169 keeps layer 1's code. - merge.ts:249 and :259 set no cause, because reasonCode is non-null. - copy.ts:104-107 therefore picks the reason-code line. - The status label comes from content/criteria/A1.json:75 and :80 (uncertain → 'Partly complete' / 完成了一部分). The same holds on a CJK draft with no connective, where the model returns the code on its own.
- **[minor]** The proposed Part-1 pins would not run the real code path. Their three English drafts are under the 25-word threshold. In production, runQuickScan routes them to low_information, every row shows the short-draft line, and the restates_cause line can never render for those inputs. A pin built as runRules → mergeVerdicts skips that gate.
  - 证据：normalizeText word counts (lib/rules/normalize.ts:27-37) are 22, 16 and 19 for the three drafts. The threshold is token_threshold 25 (content/criteria/A1.json:63). pipeline.ts:70-75 sends such drafts to rulesOnlyResult low_information, and copy.ts:62-64 then shows low_information_row. CLAUDE.md requires verification instruments to 'run the REAL code path'. Seeding the cache and calling runQuickScan on 25+-word drafts does reach the line; this is shown in v/t3_copy.cjs.
- **[minor]** Part 2's TEMPORAL_BEFORE_SINCE does not only skip forms that the words mark as temporal. 'long' and the auxiliary/contraction branch also drop causal 'since'. So answer (3)'s claim is false, and the '0 new false negatives' holds only for the five existing test sentences. The direction is safe (no false copy, since the anchor-keyed line that then shows is true), but pins should expose it.
  - 证据：v/t5_probes.cjs: each of these gives restates_cause on HEAD and null under the proposal: - 'Homework takes long since the lamp keeps flickering.' - 'It takes so long since the lamp has to warm up first.' - 'It's since the lamp is fixed that her hand blocks the light.' - 'That's since the lamp is fixed in one place.' - 'This is the trouble students have since the lamp cannot move.' The fallback lines are content/feedback/A1.json:88-89 and :202-203. A narrower rule keeps every causal probe firing and drops the same temporal probes except 'so long since': ever since; clause-final since; a perfect auxiliary only when the next token is a past participle; plus due-to-be. It also gives 0 layer-1 differences over 2,722 fixture and test/scripts strings (v/t8_narrow.cjs, v/t9_narrow_all.cjs).
- **[minor]** 'The answer and teacher routes never run layer 1' is literally true, but the scan's layer-1 reason code does reach the answer route as a question-selection signal. So Part 2 is not inert there by construction. The FA battle cannot move, but production answer-path question choice could in deep states. Uncertain: the state where the relayed code decides may be rare or unreachable.
  - 证据：hooks/useQuickCheck.ts:379-380 relays a.reasonCode ?? a.cause as targetLabels. app/api/answer/route.ts:225-227 and :270-271 push it as a reason_code signal into selectQuestion (lib/questions.ts), where restates_cause targets q01 and q04 (content/questions/A1.json:263, :287). It decides only when the answer-side sub-element signal has no unasked question. FA fixtures carry no targetLabels: the only use in test/ is teacher-isolation.test.ts:136, and it is empty. The Part-2 prediction should declare this.
- **[minor]** Prediction (i) cites the wrong mechanism. No code reads the anti_signals rule strings. merge.ts:44 reads only anti_signals[].reason_code. The conclusion still holds, because the system prompt never includes anti_signals.
  - 证据：merge.ts:44-46 maps a.reason_code. engine.ts:84-86 states that the rule strings are documentation only, and a grep for '.rule' over lib/, app/, test/ and scripts/ finds no reader. buildSystemPrompt (lib/ai/prompt.ts:40-157) uses prompts.scan.*, the checkpoint definitions and the examples only. The recordings do not contain CONSEQUENCE_DECOYS_EXCLUDED (grep count 0).

### 修正方案

Re-checked against HEAD ba961d3 (the tree was unchanged throughout; every check ran from a scratchpad in memory). The following claims are verified:
- The trigger, lock and veto (engine.ts:170-171, 187-189; merge.ts:117-128, 166-175, 186-192).
- The lexicon (content/criteria/A1.json:306-315).
- 'due to' going through entryToRegex (signals.ts:24-42, 159).
- The copy order (copy.ts:56-113) and the row choice and denial table (rowtext.ts:43-54; feedback A1.json:498-500).
- The answer card never resolves reason_codes (answer-copy.ts:125-144, 219-271).
- The only production caller of runRules is pipeline.ts:68 and :110.
- The live lines at :98 and :212, and the legend and partial template at ui.json:36-37 and ui.zh.json:36-37.
- The recording counts: 6 and 27 per language; 60 and 111 version stamps.
- The replays: 18 of 480 row sentences change per control battle (T07-50, T09-01 and T10-26), all on F2, F5 and FE_R1 justification.
- Part 2 gives 0 layer-1 differences over every fixture and test string.
What fails is sentence 2 of the new line, plus details of the pins and of Part 2.

PART 1 (required; copy only; no code change; no content_version bump; ROADMAP_V2.md:207 and scan-cache.ts:11-16 accept stale copy in open tabs).
Replace content/feedback/A1.json:98 and :212 (rationale.{en|zh}.justification.reason_codes.restates_cause) with sentence 1 only:
- en: "Not yet confirmed: what happens if the problem stays unsolved."
- zh: 「还没能确认：不解决会怎样。」
Why sentence 1 alone:
- It is the legend's own wording (ui.json:36-37, ui.zh.json:36-37) plus the live, owner-authorised object.
- It says nothing about what the student wrote, only that the consequence is not confirmed.
- So it is true on every trigger: true connectives; temporal since; schedule due-to; 'and so does', 'and so forth' and bare 'So'; 'because' about something else; consequences the lexicon misses ('so she gets headaches'); model-only codes on CJK or mixed drafts; the degraded path; the mock.
- It never sits beside a lit consequence dot: keep rationale_denies['justification.reason_codes.restates_cause'] = ['sub:justification.consequence'], so rowtext swaps in the partial or all-lit sentence.
- It never shows on the answer card.
- It does not sit oddly beside 'Partly complete'.
The cause-versus-consequence pointer stays where the owner already approved it: q01's what-to-include note (content/questions/A1.json:257-258). q01 is the question the row serves first, because the scan-time sub-element signal is always consequence (weight 2).
Drop sentence 2. In the rationale slot it presupposes an origin explanation, which breaks copy_batches_zh.md:318, copy SKILL.md:57 and :235-236, en SKILL.md:107, and the px-samples.ts:88-92 principle.
Landing:
- A new batch section in docs/copy_batches_zh.md and docs/copy_batches_en.md, with context line `content/feedback/A1.json` › `rationale.zh` (and `rationale.en`), row key `justification.reason_codes.restates_cause`, landed by scripts/land-copy-batch.mjs.
- The product owner must OK the exact words first. The 2026-09-25 'land now, review after launch' exception covered that round only.
Verification:
- V1: test/redlines.test.ts. redlineHits is already [] for both lines.
- V2: blind classifiers confirm the line denies only 'what it costs'.
- V3 real-route pins, en and zh:
  - Call runQuickScan after cache.setCachedVerdict(verdictCacheKey(criterion, text), ai), on drafts of 25 or more words with no CONSEQUENCE word. For example, prefix 'My user Mia is a Grade 9 student who does her homework at the desk in her bedroom every evening after dinner.' to each of: 'Since she moved to a smaller bedroom, her desk is next to the window.' / 'Her design folder is due to be handed in on Friday.' / 'Her project is due to start next week.' / 'She studies at the kitchen table, and so does her brother.' / 'I chose Mia because she is my neighbour.' / 'The lamp is too dim, so she gets headaches after half an hour of reading.'
  - Add a 25+-character CJK draft where the model returns uncertain + restates_cause.
  - Assert rationaleKey = justification.reason_codes.restates_cause and that the shown sentence equals the new line.
  - Add a property pin: the line matches neither /reason|cause|why|start|origin|detected/i nor /原因|为什么|怎么来|检测到/. It fails on HEAD's line and on the draft's sentence 2, so it bites.
- V4: land with --base HEAD --declared, expecting 6 values in a1-recording and 27 in a1-replay per language. Regenerate test/recording.test.ts and test/replay.test.ts. recording-cells.mjs exits 0.
- V5: replay T09-01-44-799Z and T10-26-56-608Z. Expect 18 of 480 row sentences per battle, all on F2, F5 and FE_R1 justification, and 0 of the FA sentences.
- V6: no battle, because copy is not a judgment input (lib/ai never reads feedback). After deploy, run a live F2 scan in both languages.

PART 2 (optional; a judgment change; low value once Part 1 lands, so the recommendation is to register the residuals and not run it). If it is done anyway:
- Keep CAUSAL_DUE_TO = /\bdue to\b(?!\s+be\b)/, applied before the generic fallback.
- In the since loop, skip a 'since' only when:
  - it ends its clause (i === tokens.length-1, or /since[.!?;:]/.test(tokens[i])); or
  - tokens[i-1] === 'ever'; or
  - tokens[i-1] matches /^(?:has|have|had|[a-z]+'(?:s|ve|d))$/ AND the next token, stripped, is a past participle (/^(?:[a-z]+ed|[a-z]+en|been|gone|got|grown|become|come|done|made|left|lost|kept|found|held|run|won|sold|bought|brought|built|sent|spent|taught|told|thought|put|set|shut|cut|let|begun|stopped)$/).
- Do not skip after 'long', and do not skip after a bare auxiliary or contraction.
- Pins:
  - Must-not-fire: 'The design folder is due to be handed in on Friday.', 'Ever since she moved to a smaller bedroom, she has studied at the kitchen table.', 'She has studied at the kitchen table ever since.', 'The school has since replaced the lamps in the library.', "She's since moved her desk next to the window.", 'The lamp has not worked since.' All six fire on HEAD.
  - Must-still-fire: the existing rules-narrowing.test.ts:46-50, plus 'The page is dark due to the fixed angle of the lamp.', 'Her desk is dark due to being next to a wall.', 'Since, as the survey shows, the lamp is fixed, the page is dark.', 'She has, since the lamp is fixed, to lean forward over the page.', 'Homework takes long since the lamp keeps flickering.', "It's since the lamp is fixed that her hand blocks the light." and 'This is the trouble students have since the lamp cannot move.' The last three fail under the originally proposed rule.
  - Residual pin: the registered temporal 'Since she moved…' still fires.
- The fixture pin (rules-narrowing.test.ts:62-75) and test/rules-golden.test.ts stay green without regenerating anything. The narrow rule shows 0 layer-1 differences over all fixture and test strings.
- In the same commit: the comment at signals.ts:130-137, the rule string at A1.json:872 (read by no code), and content_version (A1.json:4) set to a new date, not '1999-01-01', which carry.test.ts:72 uses.
- Commit the prediction before firing:
  - (i) The prompt bytes are unchanged: buildSystemPrompt never includes anti_signals, and priors come from scores (engine.ts:263-268).
  - (ii) Layer-1 output is identical on 17 fixtures plus 7 boundary inputs.
  - (iii) Re-merging the controls gives 0 of 480 cells differing.
  - (iv) The recordings move only by the version stamps (60 and 111) and the cache key at a1-recording.txt:1050.
  - (v) Declared: the scan's reason code is relayed to the answer route through targetLabels (useQuickCheck.ts:379-380; answer/route.ts:225-227, 270-271). That affects question choice only. FA fixtures carry no targetLabels, so FA cells cannot move.
- Then run one scan battle ×3 under the fix round 4 item 6 configuration and gates: at least 77/85 ×3, FP 0, F2 and F8 5/5, hard gates 0, priority A 17/17, ★2 flips 0, layer1Departures 0, and 0–3 of 255 cell-runs outside the T09-01 ∪ T10-26 column. A broken gate stops the round; never re-run.

### 修正文案

- `content/feedback/A1.json › rationale.{en|zh}.justification.reason_codes.restates_cause`
  - zh：还没能确认：不解决会怎样。
  - en：Not yet confirmed: what happens if the problem stays unsolved.
