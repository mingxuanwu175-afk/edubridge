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
| `by_cause.problem.elements_unlinked` | who it happens to |  |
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
| `justification.reason_codes.restates_cause` | what it costs |  |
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
