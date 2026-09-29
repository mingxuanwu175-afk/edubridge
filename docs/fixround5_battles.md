# Fix round 5 · ledger

Order: `docs/fixround5_order.md` (architect, 2026-09-29); the verified design is `docs/fixround5_design_notes.md`. Product owner, 2026-09-29: 「做修复轮五 docs/fixround5_order.md，核查记录在 docs/fixround5_design_notes.md。第十批 4 句字我看过，同意（包括老师层"太短"那句改成"扫描的那份草稿"）；接口加 boardCauses、回答自判 coherence 时降级那个点，我同意。第 3 项预测先交、跑 FA 战役。都过了就上线。」

## The truth check · batch 10 and the three held lines, on the round's final tree

A workflow of ten agents checked every line against the working tree with items 1–4 in place. Each reproduced its findings through the real code: the reducer, the body builder, the POST handler with the model mocked, and the row choice.
- **Four readers:** the new card line and the banner; restates_cause and the teacher too-short line; the three held lines on the scan row; the same lines on the answer card.
- **Two blind classifiers** for the denial table.
- **Two skeptics**, told to find any same-screen contradiction left after items 2 and 3.
- **A referee and a reconciler.**

Red lines were clean, and the bait was caught. The results:

| lines (zh and en) | ruling |
|---|---|
| `ui.revise.whole_unconfirmed` | **lands.** It shows only on a missed answer over an all-lit board flagged coherence, which is a scan-level coherence cause or an old client. An exhaustive sweep found 4,606 inputs that reach it, every one of that kind. It confirms no half and denies none. |
| `ui.low_information.body` | **lands.** It is conditional ("if any questions are left"), so it is true on every screen the banner reaches, including parked, all-done and the Summary, where the live "Answer the question below" is false. |
| `restates_cause` | **lands.** It is true on every trigger, including the temporal "since" and "due to be" misfires, and it still swaps away beside a lit consequence dot. |
| `ui.teacher.too_short` | **lands.** "The draft you scanned" is the counted text in every state: after an Insert, a restore or a failed rescan. |
| `justification` / `evidence` `.elements_unlinked` | **land.** Each line is true in every render. The skeptics' pairs (row "both parts were confirmed", card "a different matter") have different referents: the half linking the material to the problem comes from the draft or an earlier on-frame answer, and item 3 stops an off-frame answer from supplying it. The half an off-frame answer can still light is not one the coherence line denies. |
| `context.elements_unlinked` | **held: new, reproduced.** See below. |

**Why the context line is held.** The order exempts context from item 3's demotion, because demoting it would move the fuse. So an off-frame context answer can light "where it happens" and "when it happens" itself. It can light both (F2, `regression-2026-09-29T09-01-44-799Z` run 1), or one on top of a draft-lit one (F13, `regression-2026-09-22T06-47-37-820Z` run 1).
- The row then swaps to "Both parts were confirmed from what you have written, but not that they're the same moment of use." The card says "A setting was detected, but it's a different matter from the problem that was detected."
- The halves the row calls confirmed are exactly the setting the card calls a different matter.
- The live line ("A place and a time were each detected…") claims detection only, so it does not clash.
- **To the architect:** the context line needs either the demotion extended to context (which moves the fuse, and the order rejected it) or wording that holds over an off-frame setting.

**Denial table.** The two classifiers agreed on every key, and EN = ZH:
- `whole_unconfirmed` denies nothing;
- the three all-lit lines deny nothing;
- restates_cause still denies "what it costs".

## Item 1 · copy batch 10 (`1bcb8e1`)

All four lines landed word for word, in both languages. `scripts/land-copy-batch.mjs` learned the batch's three-column tables, prefixed keys and `--new`, and every earlier batch parses exactly as before. The recordings changed only where restates_cause appears (12 and 54 values), declared and exact.

## Item 2 · the card over a scan-level coherence row (`587889f`)

- `boardCauses` records each checkpoint's own scan cause and is set by SCAN_OK only. The route derives `boardCoherence` from it; a request without the field is treated as coherence wherever the scan can record one.
- `selectAnswerRevise` withholds the all-lit line over such a board. When a denying line has nothing open to name, it says `whole_unconfirmed`, not `generic_body`.

`test/fixround5-card.test.ts`: six of its cases were red on the old code, including T-S4 (the architect's dominant path: F7 evidence, where the answer lights the other half). The completeness pin now covers the new line, and removing its table entry turns the pin red.

The recording gained three scenarios over a coherence board: a plain miss, S4 and a span failure. X-all-lit now sends `boardCauses {}`. The declaration was written from the design before comparing, and it matched exactly: 13 values in the recording, 0 in the replay.

## Item 3 · an off-frame answer cannot light "linked to this problem"

**The change.** `demoteOnCoherence` runs at the exit of `applyAnswerGates`, the one function the route, the FA runner and the replay share. When the answer's own cause is `coherence_mismatch`, a listed half reported present becomes unclear. The pack lists evidence "shows the problem happening" and justification "how the cost comes from this problem" in `judgment_rules.answer_coherence_demotes`. Context is not listed, per the order. A half the draft lit stays lit, because the board merge never lowers a state.

`test/fixround5-demote.test.ts` covers the pure function, the gates for both checkpoints, the M2 shape end to end, and the never-lower property. All but the last were red on the old code; that property holds on both old and new code by design.

### Prediction (written before firing)

- **What cannot move.** The prompt, the schema and every request are unchanged, because the change is in the host's merge only. The demotion acts only on an answer whose own cause is coherence_mismatch AND whose model reported a listed half present.
- **Replayed controls.** The three 2026-09-29 FA controls' raw verdicts went through the new gates: 81 observations, and status, cause and sub-elements **differ in 0**. Nine carry the answer's own coherence cause, all FA-3, and each reports both evidence halves absent. The demotion cannot touch them.
- **The run.** FA ×3 (`test/answer-regression.test.ts`) on this commit with a clean judgment tree, in production configuration (`claude-sonnet-5`, effort low, `ANALYSIS_MODEL` unset), metered through `scripts/bench/anthropic.vitest.config.ts`. Output goes to `test/results/fixround5/`, read by `scripts/bench/fixround5-check.mjs`.

**Predictions.**
1. **Zero failed calls, every FA gate green**, including FA-6's partial-credit sentence in all three runs.
2. **Every observation inside the control column**: the union of the three 09-29 FA columns, all nine fixtures single-valued (`test/results/fixround5/prediction-sets.json`). Base rate: no September Sonnet 5 FA battle has left the previous column.
3. **Attribution, declared now.** An out-of-set observation counts against item 3 only if its own record shows the demotion's shape: the answer's own coherence cause, and a listed half reported present in the raw verdict (`demotionFired`). That check finds 0 on all three controls, and it catches the shape when one is planted. Any other departure is sampling variance.

If a gate breaks, the run stops and is reported; it is never re-run.

### Result (fired 2026-09-29 on `e2170ff`, after the prediction commit), transcribed from `test/results/fixround5/check.json`

The configuration was as declared:
- `claude-sonnet-5`, effort low;
- a clean judgment tree;
- API host `api.anthropic.com`, key from `.env.local`.

Records: `test/results/fa-battle-2026-09-29T14-54-04-400Z.json`, with the meter and log in `test/results/fixround5/`.

| prediction | result |
|---|---|
| 1 · no failed call, every FA gate green | **held.** 27 calls, 0 failed, one attempt each, none answered by another model, slowest 3.3 s. The six persisted gates are all empty. FA-6 rendered the partial-credit sentence in all three runs. |
| 2 · every observation inside the control column | **held.** 27/27 observations are inside it. |
| 3 · attribution | nothing to attribute: `demotionFired` 0, `attributableToItem3` 0. |

**Disposition: accepted.**

## Item 4 · batch 9's held lines: two land, context held again

After items 2 and 3 passed, the justification and evidence all-lit lines landed word for word in both languages, and their denial-table entries became `[]`. The context line stays the live one ("A place and a time were each detected…"), for the reason given under the truth check above. Its entry was already `[]`.

Recordings: declared and exact, 108 values in the recording and 224 in the replay. They are the four sentence swaps, plus the evidence rows' one dropped denial (4 rows in the replay).

## The architect withdrew the context line

After the check, the architect withdrew batch 9's context all-lit line for good (`docs/copy_batches_zh.md` / `_en.md`, 撤回 / Withdrawn): the live line stays. It denies no half, it does not clash with the coherence line, and the new wording was only ever for uniformity. Nothing further is open on it.

## Commit ids changed before the push (product owner approved)

The architect's design notes, committed as the round's first commit, named the product owner four times. The product owner chose to rewrite the round's commits before pushing, since none had been pushed, so the name never enters the published history. Each rewritten commit's tree differs from its old one only in those four words of `docs/fixround5_design_notes.md`; the last commit's tree is identical.

| before | after |
|---|---|
| `8f341e0` | `21eb86a` |
| `1bcb8e1` | `1e85109` |
| `587889f` | `e00fd78` |
| `e2170ff` | `fa848b8` |
| `1d2dec2` | `ee7de4a` |
| `17813d0` | `d3d61ce` |
| `af2d49d` | `abc6a2b` |

The ids earlier in this ledger and in the commit messages are the ones before the rewrite. The FA battle's records (`test/results/fixround5/fa.meter.jsonl`, `check.json`) name `e2170ff` as the head they ran on, because that was true when they ran. Its twin `fa848b8` differs only in those words of the design notes; the judgment files are identical.

## Go-live · `9f4ca9b`, deployed 2026-09-29, verified on the live site

Vercel reported success. Only exam-set drafts and answers were used. The teacher pack was selected for the teacher lines; its name is not recorded here.
- **Short-draft banner (F1):** "The scan can't say anything useful yet. If any questions are left, answer them first, then write more in your draft and scan again." / 「扫描还给不出有用的判断。还有题的话先答题，草稿写多了再扫描一次。」
- **The teacher too-short line, still true after an Insert:**
  - The F1 scan showed "The draft you scanned was under 25 words, so your teacher's requirements weren't checked yet. Write more, then scan again."
  - Persona was then answered with FA-9's answer, which it confirmed. On the Summary, "Insert into draft" put the answer into the box, and more exam-set text (F6) was typed on, bringing the box to 46 words.
  - The line still read the same, and it is true: the scanned draft was 8 words.
  - In Chinese: 「扫描的那份草稿不够 25 个字（英文 25 个词），还没检查老师的要求。写够了再扫描一次。」
- **restates_cause (F2):** the Justification row reads 「还没能确认：不解决会怎样。」 / "Not yet confirmed: what happens if the problem stays unsolved."
- **The card over a coherence row (F7, the T-S4 path):**
  - The live scan gave evidence uncertain / coherence_mismatch, with the source lit and "shows the problem happening" unclear.
  - The Evidence question was answered with FA-4's "3". The browser sent the scan's real `boardCauses` (evidence: coherence_mismatch). One field of the outgoing request was edited so the evidence board had both halves lit, standing in for an earlier answer that lit the other half; no exam-set answer does this reliably.
  - The live route and model returned missing with no cause, and the card read "Your answer was read, and the checkpoint as a whole isn't confirmed yet." / 「已读取你的回答，这一格整体还没能确认。」 The row above kept "A source was detected, but it's a different matter from the problem that was detected."
  - The page's own fetch was restored and the session cleared afterwards.
