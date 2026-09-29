# Fix round 2 · battle ledger

Same discipline as fix round 1 (`docs/fixround_battles.md`): the prediction and
the decision rules are committed before a battle fires; the gates are the
production ones in `test/helpers/gates.ts` and the FA runner, computed once; a
break stops the round and is never re-fired.

## Items 1 and 2 · one battle, on `bf5608d`

**What changed** (`docs/fixround2_order.md`):

- **Item 1** (`0b99d5c`), display only. On the scan board a row whose cause is
  `coherence_mismatch` no longer carries the all-lit sentence
  (`rationaleAllLit` is null for it), so with every dot lit it shows its own
  coherence sentence instead of "each part was found". On the answer path
  `selectAnswerRevise` puts a coherence cause's own sentence ahead of the
  all-lit one.
- **Item 2** (`bf5608d`). Every cause write in `lib/merge.ts` asks one rule,
  `mayOverwrite()` in `lib/cause-priority.ts`, derived from
  `DOWNGRADE_CAUSE_PRIORITY` and nothing else. The answer path's cause is
  picked by `pickAnswerCause()` over a typed table: a cause outside the table
  is a compile error, and at run time it throws (the route degrades) instead
  of silently becoming null. The false comment above the priority table is
  corrected.
- Neither item touches the prompt, the schema, the request body, the cache
  key, a lexicon or any status. `test/prompt-dump.test.ts` is green unchanged.

**Where item 2 changes behaviour** (the fix-round-1 audit's sites; line numbers
at `692da06`). No status changes anywhere; a cause changes, and with it the
recorded `rationale` and `rationaleKey`, in four reachable situations and one
latent one. Each needs the row to be neither carried nor skipped (assembly
nulls the cause there).

| site | situation | cause before → after | what the student sees change |
|---|---|---|---|
| L293 | evidence uncertain, both halves present, no reason code, evidence role disqualifying, no coherence finding on the row | `elements_unlinked` → `benefit_source_only` | the row sentence does not change (every dot is lit, so the row shows the all-lit sentence either way). The guiding question can: it becomes the first unasked of `A1.evidence.q04` / `q03` (the two that target `benefit_source_only`), where it used to be the first unasked of the whole set — `q01` → `q04` on a fresh board, `q05` → `q03` once `q01` and `q04` are asked, unchanged when `q04` is already next or both are asked. The same label now reaches the answer route |
| L289 | evidence missing from the model with reason code `artifact_reference`, evidence role disqualifying, no layer-1 reason code on evidence, no coherence finding | `benefit_source_only` → `artifact_reference` (status uncertain either way) | with the dots not all lit, the row sentence: "A source was detected, but it supports why solving this matters …" → "A reference to a photo or attachment was detected, but the item itself is not in the scanned text, so it cannot be checked here." With every dot lit, the all-lit sentence either way. The question does not change (it targets the reason code, the same before and after) |
| L289 with coherence | the same, plus a verified frame and evidence `frame_link: different` | `coherence_mismatch` → `artifact_reference` | the row stops saying the source concerns a different matter: it shows the artifact sentence, or with every dot lit the all-lit sentence (item 1 exempts only a coherence row from that). The question does not change |
| L251 | justification missing from the model, a consequence word present, both halves present, no reason code, no coherence finding | `model_uncertain` → `elements_unlinked` | nothing: the row shows the all-lit sentence either way, and no A1 question targets either cause |
| L233 | a pack whose justification may carry `artifact_reference` (A1's may not) | `model_uncertain` → `artifact_reference` | not reachable with A1 |

**The fourth row was not in the plan.** An adversarial review (three
independent readers and a referee, each running the real merge, view model and
row renderer on the old and the new code — the referee over 31 104 generated
A1 inputs, one reader over 1 070 400) found it; I had listed three transitions.
The old code reached `coherence_mismatch` there only because the unguarded
missing-branch write replaced `artifact_reference` with a cause coherence was
allowed to overwrite. The scan-path table ranks `artifact_reference` (a
factual gate) above `coherence_mismatch`, the uncertain sibling of the same
situation already ended at `artifact_reference`, and the order says every
override goes through the table — so the new behaviour is the table's. What it
costs on screen is written above: that row no longer says "a different
matter". It occurs in none of the 336 archived fixture-runs. **For the product
owner to note; not changed.**

**Invariant 8, site by site.** No sentence the student sees after this change
asserts something the pipeline did not detect that it did not already assert
before. Three weaknesses the review found are older than this change and are
registered, not fixed here:
- the all-lit sentence for justification says "a consequence and the problem
  were each detected"; the two halves it rests on are a consequence and its
  link to the problem, so on a draft where layer 1 has proved the problem
  absent it claims more than was found. It rendered in exactly the same cases
  before this change; what moved is only the recorded key in the J1.8-b case;
- the `evidence.benefit_source_only` sentence says the source "was not read here
  as showing that the problem itself is happening", which contradicts the
  L293 trigger's own "shows the problem" half. It never renders there (every
  dot is lit), but it is now the recorded rationale and steers the question;
- the `artifact_reference` sentence rests on the model's flag alone — merge
  checks only that the code is admissible for the checkpoint, not that the text
  mentions a photo. Same standard as before.

### Prediction

**1. The recording and the replay.** Computed in memory before either file was
regenerated for this commit: the four changed host-side functions were wrapped
so that every call the two instruments make ran through the pre-change modules
(verbatim copies of `lib/merge.ts`, `lib/viewmodel.ts`, `lib/answer-merge.ts`
and `lib/answer-copy.ts` at `ce7f3b8`) and the current ones on the identical
input. It ran on the item-2 code before the review's comment corrections and
the strengthened source pin went in; those changed no executable line, and the
full suite, including every behavioural pin, is green on `bf5608d`.

- `mergeVerdicts`: 140 calls (44 recording, 96 replay) — **no difference**.
- `applyAnswerGates`: 75 calls — no difference. `selectAnswerRevise`: 122 calls
  — no difference.
- `buildScanViewModel`: 156 calls, **10 differ, and in one field only**:
  `rationaleAllLit` goes to null on a row whose cause is `coherence_mismatch`.
  What the row renders (`checklistRowRationale`) differs in **none** of the
  156, because none of those rows has every dot lit.

So the cell comparison against the committed baseline
(`node scripts/recording-cells.mjs 83543d9 <path>`) must list exactly these and
nothing else:

| file | section | records | path | value |
|---|---|---|---|---|
| recording | `scan.viewmodels (buildScanViewModel)` | `input=F13_three_topic_platter`, en and zh | `.vm.rows.2.rationaleAllLit`, `.vm.rows.4.rationaleAllLit` | sentence → `null` (4 values) |
| replay | `scan (…)` | `run=1 fixture=F9_real_lowband_A`, en and zh | `.vm.rows.3.rationaleAllLit` | sentence → `null` (2 values) |
| replay | `scan (…)` | `run=1`, `2`, `3` `fixture=F13_three_topic_platter`, en and zh | `.vm.rows.4.rationaleAllLit` | sentence → `null` (6 values) |

Twelve values in all; every other byte of both files is unchanged, the answer
and route sections included. `scripts/recording-cells.mjs` is new with this
commit; it was shown to bite on a hand-altered copy of the replay (one
`rationaleAllLit` set to null → exactly that one value listed) before its output
is relied on.

The harness was shown to bite before its silence was believed: given battle
B run 2's F13 verdict it reports the context row's rendered sentence changing
from the all-lit sentence to the coherence sentence; given a coherence cause
with every half lit it reports the answer sentence changing; given the L293
situation through the real merge it reports evidence's cause changing from
`elements_unlinked` to `benefit_source_only` and no status changing.

**2. Every archived battle.** All seven scan battles that kept raw verdicts
(21 runs, 336 fixture-runs with a model verdict) and all four FA battles (108
observations) were put through the pre-change and the current host side. Scan
runs were scored with the production gate functions (`toRun`,
`hardGateFailures`, `globalCopyKeyFailures`, `fpSatisfiedFailures`); FA gates
read status, cause, sub-elements, the sentence's branch and `contradicts`, so
an observation whose inputs do not move cannot move its gate.

| | scan (336 fixture-runs) | FA (108 observations) |
|---|---|---|
| statuses changed | 0 | 0 |
| causes, reason codes, copy keys, sub-elements, priority changed | 0 | 0 |
| gate outcomes changed | 0 | 0 (no gate input moved) |
| guiding question changed | 0 | — |
| sentence the student sees changed | **2** — battle B run 2, F13 context, en and zh: "A place and an occasion were each detected, but this scan could not confirm they describe the same moment of use." → "A situation was detected, but it describes a different matter from the problem stated in your text." | 0 |
| `rationaleAllLit` field changed | 30 cells (F13 evidence 21, F7 evidence 5, F9 justification 3, F13 context 1), each en and zh; only the F13 context cell above has every dot lit | — |

None of the four item-2 situations occurs in any archived run. The harness
reproduces the record: the pre-change side matches 335 of the 336 recorded
fixture-runs field for field; the one exception is battle B run 2's F13, the
cell the coherence fix (`83543d9`) changed after that battle. On FA, the latest
battle reproduces exactly in every field; the three earlier ones differ only in
the text of the partial-credit sentences (FA-4, FA-6, FA-8), whose copy changed
at `cc27172`, after them.

**3. The battle.** Scan 17 × 3 and FA 9 × 3, `claude-sonnet-5`, effort `low`,
cache cleared per run, clean tree.

| what | prediction | why |
|---|---|---|
| the 17 fixtures | every standard gate holds in all three runs: ≥ 77/85, FP 0, F2/F8 5/5, priority (A) and (B), ★2 determinism, every per-fixture hard gate | neither item can move a status; item 2 moves a cause only in the four situations above, which no archived run contains |
| FE_R2 evidence (`mustCause benefit_source_only`) | holds | the L293 situation used to be able to break it (it would have kept `elements_unlinked`); now it cannot. The L289 situation could break it only if the model read a photo or attachment into the Ortiz article — 0 of 21 archived runs |
| F13 evidence (`mustCause coherence_mismatch`), F13 context (cause set) | hold | the "L289 with coherence" row would turn F13 evidence to `artifact_reference` — it needs the model to return it missing with a photo or attachment reading of the cafeteria survey and the benefit role, 0 of 21 archived runs |
| F14, F15 | zero coherence, as always | the coherence overwrite set is unchanged |
| FA 9 × 3 | every gate holds; each gated fixture matches status and cause | the answer path's verdicts and causes are unchanged for every input the gates can produce (exhaustive over all 64 subsets of its table, and 0 of 108 archived observations) |
| what renders differently | item 1: a coherence row or answer with every half lit — on the scan board, F13 context when the model returns it uncertain with both halves and `frame_link: different` (1 of 21 archived runs). Item 2: the sentences and questions in the table above, in situations no archived run contains | the two items |

**Decision rules, declared before firing**:
- any hard-gate failure, or any cell outside its declared set, stops the round
  and is reported — no re-firing, no editing the exam, the spec or a gate;
- sample size three, fixed in advance;
- the recording and the replay are regenerated after this commit and compared
  cell by cell with `83543d9`; any value other than the twelve above, or any of
  the twelve missing, stops the round.

Disclosure: both instruments regenerate their files whenever they run. They ran
once inside the prediction harness; the files were restored with `git checkout`
without being read. The cell-diff script's bite test wrote the committed replay
blob, with one value altered by hand, over the working file, and it was restored
the same way.

**Result (fired 2026-09-25 09:07 SGT, after the prediction commit `73520d9`) — EVERY GATE GREEN, every declared set held, and the recording prediction held.**

**The recording and the replay**, regenerated after the prediction commit and
compared cell by cell with `83543d9`: exactly the twelve predicted values moved
— recording 4 (F13 en/zh, `rows.2` and `rows.4`), replay 8 (run 1 F9 `rows.3`;
runs 1–3 F13 `rows.4`; en/zh), each from its sentence to `null` — and nothing
else. `recording-compare.mjs` names one differing section per file
(`scan.viewmodels` and `scan`); the prompts, requests, cache keys, layer 1,
scan results, answer sections and coverage are byte-identical. The files were
then restored for the battle; the re-baseline follows as its own commit.

`claude-sonnet-5`, effort `low`. Scan 434 s, FA 58 s. Results:
`test/results/regression-2026-09-25T01-14-40-246Z.json`,
`test/results/fa-battle-2026-09-25T01-07-28-463Z.json`. Transcribed, not
recomputed.

**Scan**: 80 / 81 / 82 (gate ≥ 77), zero false greens, F2 and F8 exact 5/5 in
all three runs, priority (A) clean 17/17 in all three and (B) 7/7, 7/7, 8/8 in
scope, **zero hard-gate failures**, zero gate-crossing flips (five legal set
flips). F13 evidence `coherence_mismatch` ×3; F13 context satisfied, then
`model_uncertain` ×2 — inside its set; FE_R2 evidence `benefit_source_only`
×3; F14 and F15 zero coherence.

**FA**: 27 / 27 pass, zero contradicting sentences, zero floor breaches. Every
status, cause and sentence branch is identical to fix-round battle A's; five
sub-element readings on record-only or partial fixtures moved between
`unclear`, `absent` and `present`.

**What this battle shows about each item.** The pre-change host side, run on
this battle's own raw verdicts, reproduces its record exactly (48 scan
fixture-runs, 27 FA observations) and differs from the current one in:
- **item 2: nothing.** None of its four situations occurred, so the new rule
  never fired live; the evidence that it works is the pins in
  `test/cause-override.test.ts`, each run against the old code first. What the
  battle shows is that it broke nothing.
- **item 1: one row.** Run 1, F7 evidence came back `coherence_mismatch` with
  both dots lit. Before, that row read "A source and the problem were each
  detected, but this scan could not confirm the source shows that problem
  occurring."; now it reads "A source was detected, but it concerns a different
  matter from the problem stated in your text." (zh likewise). Its question was
  already the coherence-targeted one and did not change.

**Disposition**: battle accepted. Items 1 and 2 close. Not pushed, not
deployed.

## Item 3 · the recording learns the pair battle B found (no battle)

Every merge rule fires at least once in the recording; the pair that broke
battle B — the model returning a row uncertain with every half present and no
code, which writes `elements_unlinked`, AND a different frame, which coherence
must then be allowed to replace — never met in it. F11's recipe now carries it
on context, with a verified frame (`user_span` and `problem_span` are its first
two sentences), and a new required coverage marker, `coherence over
elements_unlinked`, is derived from the outputs: the model's reply meets the
`elements_unlinked` trigger exactly, reports `frame_link: different`, and the
result says `coherence_mismatch`. F11 context was an incidental plain
`uncertain` before, so no existing case is lost; its other rows keep their
`frame_link: unclear` and are untouched. A recipe change is a change to the
instrument's input, not to judgment code, so no battle runs.

**Declared before regenerating** (cell comparison against `d9a2f30`, the
re-baseline):

| section | records | path | from → to |
|---|---|---|---|
| `scan.results` | F11 en, zh | `.aim` | the old aim → the new one |
| `scan.results` | F11 en, zh | `.result.projectFrame` | `null` → the verified frame (its two spans and the draft hash) |
| `scan.results` | F11 en, zh | `.result.assessments.2.cause` | `model_uncertain` → `coherence_mismatch` |
| `scan.results` | F11 en, zh | `.result.assessments.2.rationaleKey` | `by_cause.context.model_uncertain` → `by_cause.context.coherence_mismatch` |
| `scan.results` | F11 en, zh | `.result.assessments.2.rationale` | the model-uncertain sentence → the coherence sentence |
| `scan.results` | F11 en, zh | `.result.assessments.2.subElements.sub:context.place`, `.sub:context.occasion` | absent → `"present"` |
| `scan.viewmodels` | F11 en, zh | `.vm.rows.2.subElements.0`, `.1` | absent → the two lit halves |
| `scan.viewmodels` | F11 en, zh | `.vm.rows.2.rationale` | the model-uncertain sentence → the coherence sentence |
| `scan.viewmodels` | F11 en, zh | `.vm.rows.2.rationaleAllLit` | the all-lit sentence → `null` (item 1) |
| `scan.viewmodels` | F11 en, zh | `.vm.rows.2.question.id`, `.text`, `.inAnswer` | `A1.context.q01` → `A1.context.q02`, the question that targets `coherence_mismatch` |

Status, priority and the headline question do not move (F11's priority is
justification). The request sections, cache keys, layer 1 and every answer
section stay byte-identical: the reply does not enter the request, and no answer
scenario uses F11. The `coverage` section is not made of JSON records and is
declared by line: `cause:context.coherence_mismatch` gains
`F11_narrative_consequence.context` and, first covered at F11 now rather than
F13, moves up to F11's place in the order; `coherence over elements_unlinked
<-  F11_narrative_consequence.context` appears directly after it;
`cause:context.model_uncertain` loses F11. Nothing else.

The marker must bite: with the coherence guard reverted to fix round 1's
original hand-written list (null, `benefit_source_only`, `model_uncertain`),
the recording test must fail naming `coherence over elements_unlinked` as a
rule it failed to exercise.

**Result (regenerated after the declaration commit `0267332`).** The cell
comparison against `d9a2f30` lists 28 values, every one of them declared:
seven per record in `scan.results` (F11 en, zh — the aim, the frame, and
context's cause, key, sentence and two halves) and seven per record in
`scan.viewmodels` (context's two halves, sentence, `rationaleAllLit` and the
three question fields, `A1.context.q01` → `A1.context.q02`). The replay is
byte-identical, and so are the prompts, requests, cache keys, layer 1 and both
answer sections.

The coverage section changed in exactly the three declared lines — but my
declaration of their ORDER was wrong. I wrote that
`cause:context.coherence_mismatch` would move up and the new marker would
follow it; the recording sorts its coverage lines by rule name
(`test/recording.test.ts`, where `coverageLines` is built), which I had not
read, so nothing moved and the new line sits in its alphabetical place. The
content was predicted correctly; the order was an assumption about the world
that I did not go and look at.

That same section also exposed a hole in `scripts/recording-cells.mjs`: the
coverage body is not made of JSON records, so the script found none on either
side and printed nothing for a section that had changed. It now falls back to
listing the lines whenever a section differs and no record-level value was
listed, and it reported the coverage lines above that way.

**The marker bites**: with the coherence guard reverted to the original
hand-written list, the recording test fails with exactly one rule it failed to
exercise, `coherence over elements_unlinked`. Restored, and the recording
regenerated to the 28 declared values again.

**Disposition**: item 3 closes. The recording is re-baselined in this commit.

## Item 8 · approved copy restored (no battle)

Chinese is not a judgment input, so no battle runs; the checks are the red
lines, the recordings against their declared changes, and the prompt-dump pins.

**Questions** (`content/questions/A1.json`): all four text fields of all 34
questions were compared with `docs/sprint2_question_rewrite_master.md`. Exactly
17 Chinese fields differed, as the order said; the 16 pronoun replacements
(P2-1, P2-3, P2-4, P2-5 stem and should-include; B2-1, B2-3, C1-3, C2-2, J1-1
should-include; B2-2 stem; E2-1 stem and should-include) are restored to the
master. **The stop condition did not trigger**: for every one of the 16, the
text before the fix round (`cc27172^`) equals the master. E1-1's should-include
is left as it is, in both languages, as ordered. After the restore the bank
equals the master in every field of every question except those two.

**Feedback** (`content/feedback/A1.json`): step 2 changed eight Chinese
fields, all the same substitution of 他 / 他们 by 使用者 / 这个人. The fix
round's declared list names six of them — it lists only strings the recordings
carry. The two it does not name, `rationale.zh.context.uncertain.anchor_satisfied`
and `confirmation.zh.context`, are the same batch, so all eight are restored to
`cc27172^`; the six were checked against their declared originals and matched,
and the file is now identical to its pre-fix-round content. **Flagged for the
product owner**: if only the declared six were meant, the other two go back.

**Recordings**: regenerated and compared with `7fd10f6` through
`test/recording/declared-changes-fixround2.json` (24 entries, each registered as
a restore, each count checked against the base, and a field with no count
checked to occur nowhere): both files IDENTICAL once the declared restores are
applied. The prompt-dump pins pass unchanged.

**Two guards changed.** Fix round 1's guard "the Chinese persona is not a 他"
(`test/fixround-copy.test.ts`) is retired: it asserted one answer to the
question the order leaves open — whether 他 may stand for a persona who may be
a girl (persona test C5) — and could only fail against restored copy. In its
place, `test/question-master.test.ts` holds the question bank to the master word
for word, with E1-1's should-include as the one declared exception, keyed and
reasoned. Nothing checked this before, which is how sixteen approved fields
could change unnoticed; run against the pre-restore bank it names exactly those
sixteen.

## Item 9 · the server decides when questioning stops (no battle)

Product owner, 2026-09-25: every half has three questions, so every half gets
three tries. The client parked a checkpoint after three failed answers on it
(`attemptsThisGen`), which always fired before the server's per-half budget or
its fuse (three dead answers in a row) could, so the server's rule never ran.

- The client parks only on the server's `stopped` (`parkedPointIds`, derived
  from `stoppedThisGen`). `attemptsThisGen` is gone: its one other use was a
  request field the server never reads. (The route's request schema still
  accepts the optional field; the order says not to touch schemas, so it stays,
  unread.)
- `selectAnswerRevise` has no stop branch any more: it returned the stop
  sentence in place of the reason. The sentence is always this attempt's
  reason; the stopping attempt's sentence is kept per checkpoint
  (`stopRevise`), and the parked card shows it, then "This one may need to be
  worked out in your draft…". The fuse stays.
- `ui.revise.stopped` no longer renders anywhere. It is left in the content
  JSON (removing approved copy is the product owner's call) and flagged.
- Prompt, schema and cache key untouched; `test/prompt-dump.test.ts` passes
  unchanged.

`test/stop-by-server.test.ts` drives the client's own body builder, the real
`/api/answer` route (model replies queued per call) and the real reducer:
after a half lights up, the fourth question is asked; three dead answers still
stop it (fuse), and the card keeps that attempt's reason. Both halves were shown
to bite: with the client's three-strikes parking restored the first fails, with
the stop sentence substituted for the reason the second fails. In the browser
(mock mode, three short answers): the parked card shows the reason, then the
stop sentence; the stored session has no `attemptsThisGen`.

**Declared before regenerating the recording**: one reply in it is stopped,
`answer.replies` #20 (`X-stopped`: persona, cause null, both halves reported
absent). Exactly two values move — `.reply.revisePrompt.en`, from the stop
sentence to "Still open after this answer: who the user is and what the user
is like.", and `.reply.revisePrompt.zh`, to
"这条回答还没能确认：使用者是谁、使用者的特征。" (the partial-credit branch's
still-open form, computed from the templates and labels). The replay stays
byte-identical: every call in it is a first attempt, never stopped.

**Result (regenerated after the declaration commit `a9d6133`).** The cell
comparison against `d6c3811` lists exactly the two declared values, with the
declared text; the replay is byte-identical. Item 9 closes; the recording is
re-baselined in this commit.

## Item 10 · copy batches 2–5 (zh) and the English batches

Product owner, in the conversation, 2026-09-25: "你写完 所有写完上线后我统一看" is
his, so batches 2–5 land from `docs/copy_batches_zh.md` and the English from
`docs/copy_batches_en.md`, word for word; the teacher pack's seven English
stems are judgment input and go in their own commit with a prediction and the
teacher answer battle.

**Every line was checked against the code before landing** — the batches' own
stop rule is "a red-line hit or a string that contradicts what the code does".
Seven independent readers took one group of lines each and traced, with
file:line, every situation in which each string renders; a referee re-checked
every flagged line and tried to refute it. 206 lines were read. The referee
upheld 64 at "a student would be told something false" and 12 as imprecise but
never false; 18 flags were refuted.

Of the 64, **45 make a claim the string they replace already made** in the same
situation — the new wording neither adds nor removes the falsehood. They are
landed (landing them changes nothing about what is true), and the code-level
causes are registered below. **19 are new**: the old string was true where the
new one is not. Those are not landed and not edited; the old string stays until
the architect rewrites them. With one more line whose added "only" is new (the
English label-domain line, filed as pre-existing by its reader), 20 are held:

| lang | key | what the new string gets wrong |
|---|---|---|
| zh, en | `fixnext.all_done_answers_note` | says the answers are not in the draft; the flag behind it never reads the draft, so it stays after the student inserts them |
| zh, en | `submit.answers_pending_template` | the same, on the Summary, right under the box the answer was just inserted into |
| zh, en | `submit.draft_hint` | "if you haven't clicked the box" — the code's switch is any click, keystroke or arrow key; the old "worked in the box" was exact |
| zh | `display.provenance_zh` | says the checkpoints' wording is translated from strand i; only the criterion line is, the checkpoints are the tool's own breakdown |
| zh, en | `by_cause.evidence.model_uncertain` | names the solid "shows the problem happening" half as unconfirmed and drops the open one (checkability) |
| zh, en | `by_cause.problem.label_domain` | "only appears in the persona card's list" — the gate checks where the quoted span first occurs, inside any "Problem:" / "Frustrations:" field, card or not |
| zh, en | `by_cause.context.duplicate_span`, `by_cause.justification.duplicate_span` | "was not written separately" — the gate compares two quoted spans and never looks at the rest of the draft; the old "was not confirmed" was true |
| en | `teacher.all_clear_insert_answers` | "a few are only in your answers" — still said after they are inserted (see the note on its Chinese twin below) |
| en | `internal_states.display_label_en.missing` | "Not found yet" claims a search; in the short-draft mode no search runs. The old "Not yet" claimed nothing |
| en | `confirmation.en.justification` | "what your user pays" — an answer about the cost to someone else can satisfy the checkpoint |
| en | `by_cause.context.coherence_mismatch`, `by_cause.evidence.coherence_mismatch` | "it's about a different problem" — on the answer path the flag also fires for a different person or place with the same problem; the old "a different matter" held |

**Already live, and the same fault**: the Chinese twin of the held English
all-clear line, `teacher.all_clear_insert_answers` in batch 1 ("有几项只在你的回答里"),
landed and was deployed with batch 1, which the product owner approved word for
word. It is reported, not reverted: approved copy is his to change.

**What the 45 pre-existing lines have in common** — defects in the code, not in
the wording, registered for a later round:
- the short-draft (low_information) path forces every row to missing without
  any presence judgment, so every "not detected" sentence it resolves (cold
  start, `*.missing.*`) can deny what is on the page;
- the all-lit display swap checks only the halves that were reported, and on the
  answer path it says "this scan" where no scan ran;
- several layer-1 reason codes fire on words that do not mean what their
  sentence says (`attribute_wish` on "a modern apartment", `restates_cause` on
  "so dark that", `self_rating` without a digit, `unsourced_claim` on "a lot of
  time");
- the model can report a half present while ruling the row uncertain, and the
  cause sentences then name that solid half as unconfirmed.

**Batch 4 and two keys that shared one sentence.** In the Chinese pack,
`cold_start.persona.if_solution_as_problem` and `persona.missing.anchor_na`
carried the same old sentence; batch 4 gives them different new ones. A string
swap cannot tell their occurrences apart (the view-model rows carry no key), so
the string-level comparison stopped with a count of zero for the second one —
the first replacement had already taken both. `scripts/recording-cells.mjs`
gained a `--declared` mode: every changed value must be a declared replacement,
every count exact, and an entry may name the rationale key it belongs to, read
from the same scan's assessment for a row that does not carry it. Batch 4
passed it on both files (445 and 747 changed values, all declared); with the two
keys swapped it fails on exactly those two entries.

## The teacher answer battle · the seven English stems, on `6750481`

**What changed**: the teacher answer judge reads the item's English stem in its
user message (`lib/ai/teacher.ts`, `buildTeacherAnswerUserPrompt(item.question.en, …)`),
for every interface language. The seven stems were rewritten
(`docs/copy_batches_en.md`, teacher pack). They are shorter, and three no longer
carry a condition the old ones did: age and quote no longer mention the
survey, tasks no longer says "that need a light", majority no longer asks
whether the persona stands for most of the people in the survey. Those
conditions still stand in the judge block (`judge.criteria`, `judge.survey`),
which the system prompt carries and which did not move — the seven system
prompts are byte-identical. The pack version went 3 → 4 because the answer
cache key carries the version and not the stem. Labels and the what-to-include
clauses (`111dab2`) never reach the judge.

**What runs**: the answer family only, 15 answers × 3
(`RUN_TEACHER_BATTLE=1 npx vitest run test/teacher-regression.test.ts -t "answer battle"`),
`claude-sonnet-5`, effort `low`. The TF (draft) family does not run: its judge
reads only the judge block, whose prompts did not move; its cache keys moved
with the version, which serves nothing stale.

**Prediction**: every cell where the last run put it
(`teacher-answer-battle-2026-09-24T19-13-13-437Z.json`, every cell identical
across its three runs):

| cases | last run | prediction |
|---|---|---|
| the seven `*-met` (name, age, bio, tasks, characteristics, quote, majority) | M M M | met in all three |
| the seven `*-not` | · · · | never met |
| `TA-majority-one-detail` | · · · | never met |

Where the new stems could plausibly move a reading, named in advance so a move
there is recognised rather than explained afterwards — **no gate is widened for
them**: majority ("Which users does your main user stand for?" invites a
group answer, while the criterion counts at least two matching details; the
one-detail negative is the cell most exposed); tasks (the stem no longer
narrows to desk or light activities, the criterion still does); age and quote
(the stems no longer point at the survey, the criterion still measures against
it).

**Decision rules, declared before firing**: the runner's gates unchanged —
a should-not answer met in any run fails; a should-meet answer passes with at
least two of three (a single miss is reported); every met quotes the answer
verbatim; the mock state is deterministic. Any failure stops the round and is
reported: no re-firing, no editing an answer, a stem or a gate. Sample size
three.

**After the battle** (whatever its result, if it is green): the English hint
walkthrough is re-run, since the hint reads the new stems and clauses; the
Chinese one too, since batch 2 gave the quote item's clause the survey layer the
hint had been missing. Both are read by independent readers for the T1 rules.

**Result (fired 2026-09-25, after the prediction commit `81f59c1`) — EVERY GATE GREEN, exactly as predicted.**

`claude-sonnet-5`, effort `low`, 74 s. Result:
`test/results/teacher-answer-battle-2026-09-25T03-04-41-583Z.json` (and the
`.md` table beside it). Transcribed, not recomputed: zero failures, zero missed
should-meets, zero span downgrades.

| cases | runs 1-2-3 | prediction |
|---|---|---|
| the seven `*-met` | M M M, every one | held |
| the seven `*-not` | · · ·, every one | held |
| `TA-majority-one-detail` | · · · | held |

Every one of the 15 cells is identical to the last run, including the four
named in advance as exposed (majority, tasks, age, quote): the criteria in the
system prompt carry the conditions the old stems repeated. **Disposition**:
accepted. The stems stand.

## Item 10, continued · copy batch 6 (zh and en), on `1d286a8` and `7343f15`

Product owner, in the conversation, 2026-09-29: the architect rewrote the 20
held lines, at the end of `docs/copy_batches_zh.md` and `docs/copy_batches_en.md`
("第六批" / "Batch 6"), to be checked line by line as usual and then landed;
batch 1's `all_clear_insert_answers` is among them and he agrees to change it.

**Every line was checked against the code before landing**, the same way as
batches 2–5: two independent readers (one per language) traced, with
file:line, every situation in which each string renders; a referee re-checked
every flagged line and tried to refute it. The red-line check ran over all 26
rows through `lib/redlines.ts` in a throwaway test, with bait strings that it
caught. 26 lines were read: 13 clean, 7 landed with a note (below), **6 stopped**.

**Held (not landed, not edited; the old line stays)** — the three
`coherence_mismatch` lines in both languages:

| lang | key | what the new string gets wrong |
|---|---|---|
| zh, en | `by_cause.context.coherence_mismatch`, `by_cause.evidence.coherence_mismatch`, `by_cause.justification.coherence_mismatch` | "和文中其他部分对不上" / "doesn't match the rest of your text". On the scan path the flag compares the material only with the frame — the user and the FIRST problem (`lib/merge.ts` coherence gate; scan rule 10 keeps later problem statements from moving the frame). In a draft that also has a later paragraph on another problem (F13's shape; the scan prompt's own example is a cafeteria-queue survey against a desk problem), material that matches that later paragraph is flagged, and the student is told it matches nothing else in the text. The gate never read the rest of the draft. On the answer path, "the rest of your text" also places the answer's material inside the draft. |

What each side gets right: the rewrites fix the fault the architect found in
the live Chinese lines — on the answer path the flag also fires for a
different person or place with the same problem, where "它说的不是文中那个问题"
is false. The live English lines were ruled true on both paths in item 10
("a different matter"). So the live Chinese lines keep a known answer-path
fault until the architect rewrites them; nothing new is put on screen.

**Landed with a note** (true in every render, or a claim the old line already made):
- `fixnext.all_done_answers_note` (zh, en) — new and small: it quotes the button
  label 「插入草稿」 / "Insert into draft", but a button pressed earlier in the same
  scan generation reads 「已插入。」 / "Inserted." until the next scan, while the
  note stays up.
- `submit.answers_pending_template` (en) — the imperative "Insert those answers
  into your draft, then scan again" still shows after the student has inserted
  them, until a scan lands. A stale instruction, not a false statement.
- `submit.draft_hint` (zh, en) — the edge cases are the live string's: the
  "worked in the box" switch is per visit to the Summary, an answer already in
  the draft is only selected, "line" is a logical line, and the hint shows
  when no Insert button is on screen.
- `teacher.all_clear_insert_answers` (en) — "All your teacher's requirements are
  confirmed" is broader than the old "Everything this tool can check": the
  image item is never machine-confirmed, and only the closing "Dashed boxes are
  for you to check" qualifies it. Same shape as the approved sibling
  `all_clear_insert_confirmed` and the approved Chinese twin.
- `by_cause.problem.label_domain` (en) — the parenthetical (“Frustrations:” or
  “Problems:”) reads as a closed list; the gate also catches "Problem:",
  "Frustration:", "Common problems:" and a prose "The problem: …". The Chinese
  "这类" is open. The old line's "inside a list of persona details" was the
  larger false claim.

Registered, pre-existing on both old and new lines: on the answer path the
coherence gate does not check the verdict, so "检测到了一个场合／来源／后果" /
"A setting/source/consequence was detected" can render when the model returned
missing.

`display_label_en.missing` stays "Not yet", as the batch says. Tests that
pinned the old wording were re-pinned, each shown to fail on the old text:
`test/insert.test.ts` (both languages) and `test/teacher-ui.test.ts`
(provenance). Recordings re-baselined through the declared change:
zh 122 and 165 values, en 37 and 57, every one declared, every count exact.
The prompt-dump pins did not move (full suite green, 1509 tests).

## Item 10, continued · copy batch 7 (the coherence lines), on `0de7545`

Product owner, 2026-09-29: batch 7 (the end of both copy docs) lands after the
usual line-by-line check. It rewrites the three `coherence_mismatch` lines to
"它说的使用者或问题，和检测到的不是同一个" / "it's about a different user or problem
from the ones detected".

**The check.** Three independent readers, each over all six lines — the scan
path, the answer path, and a counterexample hunter — then a referee who
re-checked every flag and counterexample in the code (40 rulings). Counterexamples
were replayed through the real `mergeVerdicts` / `buildScanViewModel` and
`applyAnswerGates` / `selectAnswerRevise`, and against archived battle output.
Red lines: none (the throwaway check caught its bait).

**Why five lines are held.** What the pipeline detects for this cause is the
model's `frame_link: "different"`, and the prompt rules define that as a
different *matter* — wider than a different user or problem:
- on the scan, a setting or source about the same user doing another activity
  fires it: scan rule 9's own case ("a situation described about another
  activity is still a situation"). Replayed: "My grandpa can't read the tiny
  print on his medicine bottles. Every afternoon he plays chess with his friends
  in the park." — the Context row is told the setting is about a different user
  or problem; it is the same grandpa, and no problem;
- on the answer path, a different place or object with the same user fires it:
  answer rule 8's own example (desk, then "my mom's bed"), which rule 5 says is
  "not a new problem statement". Replayed on F13's archived frame;
- the English plural "from the ones detected" presumes a detected user, while
  the frame admits none: measured on F7 in two archived runs, where the Persona
  row two rows up reads "No specific user was detected".

The live lines ("a different matter" in English; "说的不是文中那个问题" in Chinese)
are true in those cases, so each of the five would put a new false sentence on
screen. Held, not edited: English context, evidence and justification; Chinese
context and evidence.

**Landed: the Chinese justification line.** A consequence of another matter is
itself a problem-like outcome, so "它说的…问题…不是同一个" holds wherever the
context and evidence lines fail; and it fixes the live line's fault on the
answer path, where another person's consequence of the same problem was told
"不是文中那个问题引出来的". What remains is minor or shared with the live line
(the headless "检测到的" read against an F7 no-user board is weak in Chinese; F9's
"useless product" sentence is loosely called a user-or-problem).

Recorded, shared with the live lines on every path (not new): "检测到了一个…" /
"…was detected" can render when the answer model returned missing (the answer
gate does not check the verdict); the Problem row can be missing while the
frame is verified.

For the architect: the rule's word is *matter*. A line that stays true on both
paths has to say no more than "different from the one detected", or name the
matter; "user or problem" is one of its cases, not its definition.
