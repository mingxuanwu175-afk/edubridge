# English copy batches (the builder's single source; land verbatim)

Status: **authorised to land, reviewed after launch** — the product owner's 2026-09-25 ruling covers English too ("如果有语言需要就去蒸馏我的中文和之前的英文"; "你写完 所有写完上线后我统一看"). Written by the architect against `edubridge-copy-en` (the product owner's own English from 2026-08-11: contractions, common words, one idea per sentence, "your user" / "your product", *Focus on…, not…*). Every string below passed `lib/redlines.ts` `redlineHits()` (architect's temporary instrument; a bait line with `such as` and `quotation marks` was caught, then the instrument was deleted). Land Chinese first, then this; each batch one commit, `declared-changes` registered; prompt-dump pins must not move — **except** the 7 teacher-pack `question.en` stems, which ARE teacher-answer judgment input (see the correction under the teacher-pack table: own commit, prediction first, teacher answer battle). Stop and report on any red-line hit or any string that contradicts what the code does.

Terms: 使用者 → **your user** (the official questions' own term; the teacher labels drop "persona"); 这个工具 → **this tool**; 老师的要求 → **your teacher's requirements**; 老师提供的学生调查结果 → **the survey results from your teacher**; 已完成 → **Complete**; 确认 → **confirmed**.

---

## Teacher pack (`content/tasks/xcl/g9-lighting/A1.json`) — mirrors the Chinese finals in `t1_addendum.md` §一 and the quote clause in `copy_batches_zh.md` batch 2

| item | `label_en` | `question.en` | `question.in_answer_en` |
|---|---|---|---|
| name | Your user's name (make one up) | What's your user's name? | your user's name (make one up). |
| image | A picture of your user | — | — |
| age | Your user's age, based on the age most students gave in the survey results from your teacher | How old is your user? | your user's age, based on the age most students gave in the survey results from your teacher. |
| bio | Your user's background (Bio: background, interests, history related to the task), which has to connect to your product. | What's your user's background? | your user's background (Bio: background, interests, history related to the task), which has to connect to your product. |
| tasks | Things your user often does where they'd use your product (at least two different ones) | What things does your user often do? | things your user often does where they'd use your product (at least two different ones). |
| characteristics | Your user's personality traits (can be based on the IB learner profile) | What kind of person is your user? | your user's personality traits (can be based on the IB learner profile). |
| quote | One or two sentences your user would say (in quotes, or clearly your user's words), with the meaning taken from the answers people wrote in their own words in the survey results from your teacher. | What would your user say? | one or two sentences your user would say (in quotes, or clearly your user's words), with the meaning taken from the answers people wrote in their own words in the survey results from your teacher. |
| majority | Your main user has to stand for most users, not one unusual case. | Which users does your main user stand for? | your main user has to stand for most users, not one unusual case. |

**Judgment input — correction 2026-09-25 (the builder caught it; the architect had written "not judgment input").** The teacher answer judge reads `question.en` for every UI language (`lib/ai/teacher.ts:454`, `buildTeacherAnswerUserPrompt(item.question!.en, …)`). So the 7 new stems are a **teacher-answer judgment change**:
- land the 7 `question.en` stems in their own commit, bump the pack version so no verdict cached under the old stems is served;
- the teacher-answer pins in `test/prompt-dump.test.ts` move for those 7 items — expected; re-pin them in that commit, with the battle as the evidence;
- commit the prediction first (every cell lands where the last teacher battle put it; any declared tolerance set written down **before** firing), then run the teacher **answer** family ×3. The scan family reads only `judge.criteria`, so it does not move and is not rerun;
- breach → stop and report.

Not judgment inputs: `label_en` (renders only through `lib/chrome.ts`) and `in_answer_en` (read only by the hint call). After landing, re-run the English hint walkthrough, since the hint reads the stem too.

---

## Batch 1 · `content/ui.json` › `teacher`

Unchanged: `heading`, `check_yourself`, `checking`, `whole_piece`, `answer_button`, `answer_submit`.

| key | new text (verbatim) |
|---|---|
| `failed` | Your teacher's requirements couldn't be checked this time; the green ticks aren't affected. Scan again. |
| `too_short` | Your draft is under 25 words, so your teacher's requirements weren't checked yet. Write more, then scan again. |
| `legend_green` | Green tick: an official-criteria requirement, confirmed (this tool's judgment, not your teacher's). |
| `legend_blue_tick` | Blue tick: a teacher requirement, confirmed. |
| `legend_blue_ring` | Blue ring: a teacher requirement, not confirmed yet. |
| `legend_dashed` | Dashed box: this tool can't see this kind of requirement (pictures), so check it yourself. |
| `all_clear_insert` | Some of your teacher's requirements aren't confirmed yet: blue rings aren't confirmed, and dashed boxes are for you to check. |
| `answer_not_confirmed` | This one isn't confirmed yet. Answer again, or put it in your draft. |
| `answer_exhausted` | No more questions on this one this round. Put it in your draft and scan again — it still counts. |
| `answer_failed` | The check didn't go through. Send it again. |
| `progress_template` | {met} of {total} teacher requirements confirmed (dashed boxes not counted) |
| `all_clear_insert_confirmed` | All your teacher's requirements are confirmed. Dashed boxes are for you to check. |
| `all_clear_insert_answers` | All your teacher's requirements are confirmed; a few are only in your answers, so insert those into your draft. Dashed boxes are for you to check. |

`too_short`: 25 must track `criteria.detection_policy.short_input_bypass.token_threshold` (same pin as the Chinese).

---

## Batch 2 · selector, after-answers, Summary, provenance

`content/ui.json`:

| key | new text (verbatim) |
|---|---|
| `selector.official_item` | MYP Design assessment criteria (always on, nothing to choose) |
| `selector.choose_school_first` | Choose a school first, then a teacher |
| `selector.teacher_none` | No teacher — official criteria only |
| `selector.no_pack` | This teacher has no extra requirements for this part, so this check uses the official criteria only. |
| `fixnext.all_done_answers_note` | A few were confirmed from your answers, and those answers aren't in your draft yet. Open the Summary, press “Insert into draft”, then press “{scan}”. |
| `fixnext.all_done_teacher_title` | The official questions are done; your teacher's requirements still have questions |
| `submit.draft_hint` | Edit your draft here, then scan again. “Insert into draft” adds your answer word for word as its own paragraph, below the line your cursor is in; if you haven't clicked in the box, it goes at the end. |
| `submit.answers_pending_template` | {names}: confirmed from your answers, not in your draft yet. Insert those answers into your draft, then scan again. |
| `submit.draft_too_long` | Your draft is over 4,000 characters. Only the first 4,000 are scanned; the rest isn't checked, and neither are answers inserted at the end. |
| `submit.copy_failed` | Copying doesn't work in this browser. Select the text and copy it yourself. |
| `submit.stronger_template` | If you want to change anything before handing it in, start with {name}. |
| `checklist.delta_downgraded_prefix` | Confirmed last time, not confirmed by this scan: |

Unchanged: `fixnext.all_done_body` (already "Every checkpoint is confirmed."), the other `selector` keys, `fixnext.all_done_title`, `all_done_set_aside_*`, `fix_button_template`, `submit.english_reminder`, `checklist.start_over_note`.

`content/criteria/A1.json` › `display`:

| key | new text (verbatim) |
|---|---|
| `provenance_en` | Checkpoint wording comes from the official MYP Design assessment criteria, Criterion A, first strand. |
| `provenance_teacher_en` | Green ticks go by the official criteria (this tool's judgment). Blue ticks go by your teacher's requirements. |
| `based_on_teacher_en` | Based on the official MYP Design assessment criteria, Criterion A, plus your teacher's requirements. |

Unchanged: `subtitle_en` (the official strand text, verbatim — never rewrite), `based_on_en`.

---

## Batch 3 · integrity box, status labels, "why it matters", all-clear, confirmations

`content/ui.json`:

| key | new text (verbatim) |
|---|---|
| `integrity.body` | This tool doesn't come up with ideas for you, and it doesn't write for you. It finds what's missing in your work and asks you one question at a time, so you work it out yourself. Every line of your assignment has to come from your own answers. |
| `input.genre_note` | A problem statement, a persona or a design brief — any of them is fine, and all of them count as Criterion A work. |

`content/criteria/A1.json`:

| key | new text (verbatim) |
|---|---|
| `internal_states.display_label_en.uncertain` | Partly complete |
| `internal_states.display_label_en.missing` | Not found yet |
| `checkpoints[persona].why_it_matters_en` | Settle who your user is first; then the problem, the context and the evidence all have someone they're about. |
| `checkpoints[problem].why_it_matters_en` | Once the problem is clear, the design knows what it has to solve. |
| `checkpoints[context].why_it_matters_en` | Whatever you make gets tested back in the place where the problem happens, so write down where and when. |
| `checkpoints[justification].why_it_matters_en` | Saying the problem exists isn't enough; it has to be clear why it's worth solving. |
| `checkpoints[evidence].why_it_matters_en` | Saying there's a need and showing evidence of it are two different things to a reader. |

Unchanged: `display_label_en.satisfied` ("Complete"), `integrity.positioning`.

`content/feedback/A1.json` (confirmation = three lines; line 1 keeps the `✅  Name complete` shape — note **"satisfied" → "complete"**, matching the status label; `⏎` = newline):

| key | new text (verbatim) |
|---|---|
| `all_clear.en.lead` | All five checkpoints are confirmed, and each one has words in your draft behind it. |
| `confirmation.en.persona` | ✅  User Persona complete⏎You've written who your user is and what they're like.⏎The criterion wants a specific user because every later design decision has to be made for that person. |
| `confirmation.en.problem` | ✅  Problem Statement complete⏎You've written what's going wrong right now, and that it happens to your user.⏎The criterion wants the problem before the solution, and it has to be your user's problem, not yours. |
| `confirmation.en.context` | ✅  Context complete⏎You've written the setting where the problem happens: where, or when.⏎Whatever you make gets tested back in that setting, which is why the criterion asks for it. |
| `confirmation.en.justification` | ✅  Justification complete⏎You've written what your user pays while the problem stays unsolved, and that those costs really come from this problem.⏎The criterion wants more than “this problem exists” — it wants “this is why it's worth solving”. |
| `confirmation.en.evidence` | ✅  Evidence complete⏎You've given a source other people can check, and it shows the problem happening.⏎Saying there's a need doesn't count; showing evidence does. |

Unchanged: `all_clear.en.close`.

---

## Batch 4 · rationale (47) + Summary perception lines (5)

Rule: only what this scan detected and couldn't confirm; never a claim about what the student wrote; never a question. The 10 unreachable rows (`*.uncertain.anchor_*`, `restates_problem`) stay as they are, per the standing ruling.

`content/feedback/A1.json` › `rationale.en`:

| key | new text (verbatim) |
|---|---|
| `by_cause.justification.anchor_missing` | A reason why it's worth solving was detected, but the problem it argues for wasn't found. |
| `by_cause.justification.anchor_unconfirmed` | A reason why it's worth solving was detected, but the problem it argues for isn't confirmed yet. |
| `by_cause.persona.model_uncertain` | Someone who might be the user was mentioned, but this scan couldn't confirm a specific person or group. |
| `by_cause.problem.model_uncertain` | A difficulty was detected, but this scan couldn't confirm what's going wrong, or for whom. |
| `by_cause.context.model_uncertain` | A setting was detected, but this scan couldn't confirm it's the setting where the problem happens. |
| `by_cause.evidence.model_uncertain` | Something that might be evidence was detected, but this scan couldn't confirm it shows the problem happening. |
| `by_cause.justification.model_uncertain` | A reason why it's worth solving was detected, but this text alone wasn't enough to confirm it. |
| `by_cause.*.span_verification_failed` | The sentence this judgment quoted wasn't found in your text, so this one counts as not confirmed. |
| `by_cause.problem.label_domain` | The difficulty only appears in the persona card's list; no separate problem statement was found outside it. |
| `by_cause.evidence.benefit_source_only` | A source was detected, but it speaks to why the problem is worth solving, not to the problem happening. |
| `by_cause.evidence.artifact_reference` | The text refers to a photo or attachment, but the photo itself isn't in the scanned text, so it can't be checked. |
| `by_cause.context.artifact_reference` | The setting is shown through a photo or attachment, but the photo itself isn't in the scanned text, so it can't be checked. |
| `by_cause.context.coherence_mismatch` | A setting was detected, but it's about a different problem from the one in your text. |
| `by_cause.evidence.coherence_mismatch` | A source was detected, but it's about a different problem from the one in your text. |
| `by_cause.justification.coherence_mismatch` | A consequence was detected, but it doesn't follow from the problem in your text. |
| `by_cause.context.duplicate_span` | The sentence about the setting is the same one that introduces the user; no separate moment of use was written. |
| `by_cause.justification.duplicate_span` | The sentence about the reason is the same one that states the problem; why it's worth solving wasn't written separately. |
| `by_cause.answer.evidence.artifact_reference` | The answer refers to a photo or attachment, and only text can be read here, so it can't be checked. |
| `by_cause.answer.context.artifact_reference` | The answer shows the setting through a photo or attachment, and only text can be read here, so it can't be checked. |
| `by_cause.answer.shared.span_verification_failed` | The sentence this judgment quoted wasn't found in your answer, so this one counts as not confirmed. |
| `by_cause.persona.elements_unlinked` | A person and a detail were each detected, but this scan couldn't confirm they're about the same user. |
| `by_cause.problem.elements_unlinked` | A difficulty and a user were each detected, but this scan couldn't confirm the difficulty is this user's. |
| `by_cause.context.elements_unlinked` | A place and a time were each detected, but this scan couldn't confirm they're the same moment of use. |
| `by_cause.justification.elements_unlinked` | A consequence and the problem were each detected, but this scan couldn't confirm the consequence comes from that problem. |
| `by_cause.evidence.elements_unlinked` | A source and the problem were each detected, but this scan couldn't confirm the source shows that problem happening. |
| `cold_start.persona.default` | No specific user was detected. The text doesn't yet say who this is for. |
| `cold_start.persona.if_solution_as_problem` | No specific user was detected. Something to be made was detected, but not who would use it. |
| `cold_start.problem` | No problem was detected, and nothing about who is running into what right now. |
| `cold_start.context` | No setting for the problem was detected — nothing about where or when. |
| `cold_start.justification` | Nothing about why the problem matters was detected, and nothing about what happens if it stays unsolved. |
| `cold_start.evidence` | No data, observations or other people's words were detected. |
| `persona.missing.anchor_na` | No specific user was detected — no one this is for. |
| `problem.missing.anchor_satisfied` | Who the user is was detected, but not what difficulty they're running into right now. |
| `problem.missing.anchor_unsatisfied` | No problem was detected, and no specific user either. |
| `problem.reason_codes.solution_as_problem` | Something to be made was detected, but not what's going wrong right now, before it exists. |
| `problem.reason_codes.attribute_wish` | A feature the product should have was detected, but not the difficulty that feature would solve. |
| `context.missing.anchor_satisfied` | Who the user is was detected, but not the setting where the problem happens. |
| `context.missing.anchor_unsatisfied` | No setting for the problem was detected, and no specific user either. |
| `context.reason_codes.context_is_persona_attribute` | A place was detected, but it's written as a fact about the user, not as the moment the problem happens. |
| `justification.missing.anchor_satisfied` | The problem was detected, but not what happens if it stays unsolved. |
| `justification.missing.anchor_unsatisfied` | Nothing about why the problem is worth solving was detected, and no clearly stated problem either. |
| `justification.reason_codes.restates_cause` | An explanation of why the problem happens was detected, but this scan couldn't confirm what happens if it stays unsolved. |
| `evidence.missing.anchor_satisfied` | The problem was detected, but no observations, data or other people's words. |
| `evidence.missing.anchor_unsatisfied` | No data or observations were detected, and no clearly stated problem either. |
| `evidence.reason_codes.self_rating` | Numbers were detected, but they say what people like, not how often or how badly the problem happens. |
| `evidence.reason_codes.unsourced_claim.default` | A claim that many people are affected was detected, but not where that number comes from. |
| `evidence.reason_codes.unsourced_claim.quantified` | A claim with numbers in it was detected, but not where the numbers come from. |

`content/feedback/A1.json` › `submit_perception.en`:

| key | new text (verbatim) |
|---|---|
| `persona` | Who this design is for isn't settled in the draft yet. |
| `problem` | What's going wrong right now isn't clear in the draft yet. |
| `context` | Where and when the problem happens isn't clear in the draft yet. |
| `justification` | What happens if this problem stays unsolved isn't clear in the draft yet. |
| `evidence` | Evidence other people can check isn't confirmed in the draft yet. |

Landing note: `test/forbidden_copy_keys.json` may pin old sentences by key — re-pin to the new sentences; never alter a sentence to pass a test.

---

## Batch 5 · question bank E1-1 "what to include"

| key | new text (verbatim) |
|---|---|
| `content/questions/A1.json` › `A1.evidence.q01.in_answer_en` | one thing other people can check — how many people you asked or observed (how many, and how many of them have this problem), a named person's exact words, or facts and data you looked up. |

Not judgment input (the clause never reaches the model); prompt-dump pins must not move.

---

## Batch 6 · rewrites of the held lines, plus the same fault elsewhere — **authorised to land, reviewed after launch**

Source: the builder's independent read held 20 lines (8 zh, 12 en; `docs/fixround2_battles.md`, item 10). One principle: **say only what this tool knows** — what the last scan and the answers confirmed; never where the student's words now are, or whether something was written elsewhere. Also covered: the live English twin of batch 1's all-clear line; the three `coherence_mismatch` lines (on the answer path the flag also fires for a different person or place with the same problem); and `display_label_en.missing` stays **"Not yet"** (unchanged — the held "Not found yet" claims a search the short-draft path never runs). Every line still goes through the independent read before landing.

`content/ui.json`:

| key | new text (verbatim) |
|---|---|
| `fixnext.all_done_answers_note` | Some were confirmed from your answers but not yet from your draft. Open the Summary, press “Insert into draft”, then press “{scan}”. |
| `submit.answers_pending_template` | {names}: confirmed from your answers, not yet from your draft. Insert those answers into your draft, then scan again. |
| `submit.draft_hint` | Edit your draft here, then scan again. “Insert into draft” adds your answer word for word as its own paragraph, below the line your cursor was last on; if you haven't worked in the box yet, it goes at the end. |
| `teacher.all_clear_insert_answers` | All your teacher's requirements are confirmed; some from your answers, not yet from your draft. Insert those answers into your draft and scan again. Dashed boxes are for you to check. |

`content/criteria/A1.json` › `display`:

| key | new text (verbatim) |
|---|---|
| `provenance_en` | The criterion sentence is quoted from the official MYP Design assessment criteria, Criterion A, first strand; the five checkpoints are this tool's breakdown of it. |

`content/feedback/A1.json` › `rationale.en`:

| key | new text (verbatim) |
|---|---|
| `by_cause.evidence.model_uncertain` | Something that might be evidence was detected, but this scan couldn't confirm it as evidence other people can check that shows the problem happening. |
| `by_cause.problem.label_domain` | The difficulty detected sits in a labelled field (“Frustrations:” or “Problems:”); this tool doesn't count that as a problem statement, and this scan couldn't confirm one elsewhere. |
| `by_cause.context.duplicate_span` | The words about the setting are the same words that introduce the user, so a separate moment of use isn't confirmed. |
| `by_cause.justification.duplicate_span` | The words about the reason are the same words that state the problem, so why it's worth solving isn't confirmed on its own. |
| `by_cause.context.coherence_mismatch` | A setting was detected, but it doesn't match the rest of your text. |
| `by_cause.evidence.coherence_mismatch` | A source was detected, but it doesn't match the rest of your text. |
| `by_cause.justification.coherence_mismatch` | A consequence was detected, but it doesn't match the rest of your text. |

`content/feedback/A1.json` › `confirmation.en` (`⏎` = newline):

| key | new text (verbatim) |
|---|---|
| `justification` | ✅  Justification complete⏎You've written what it costs to leave the problem unsolved, and that those costs really come from this problem.⏎The criterion wants more than “this problem exists” — it wants “this is why it's worth solving”. |

Red lines passed (architect's temporary instrument, bait caught, deleted). Not judgment input; prompt-dump pins must not move.

---

## Batch 7 · the three coherence_mismatch lines, rewritten — **authorised to land, reviewed after launch**

Batch 6's "it doesn't match the rest of your text" was held: the host compares only against the one user-and-problem pair the scan settled on (`project_frame`), never the rest of the draft; and the old "a different problem" fails on the answer path, where a different person or place with the same problem also fires. So the line says only that the user or problem it's about isn't the one detected.

`content/feedback/A1.json` › `rationale.en`:

| key | new text (verbatim) |
|---|---|
| `by_cause.context.coherence_mismatch` | A setting was detected, but it's about a different user or problem from the ones detected. |
| `by_cause.evidence.coherence_mismatch` | A source was detected, but it's about a different user or problem from the ones detected. |
| `by_cause.justification.coherence_mismatch` | A consequence was detected, but it's about a different user or problem from the ones detected. |

Not judgment input; prompt-dump pins must not move. Independent read before landing, on both paths and every way the cause can fire.

---

## Batch 7b · the three coherence_mismatch lines, again — **authorised to land, reviewed after launch**

Why batch 7 was held (builder's read, 2026-09-29): prompt rule 10 defines frame_link as whether the material belongs to the same matter as **problem_span** — the FIRST problem statement attached to the user — and "different" only on an obvious change of subject; it compares against the problem, not the user, and on the answer path the model flags more loosely (same person, same problem, another object). Merge only asserts coherence when problem_span is verbatim in the text. So each line states only what that construction guarantees, no user, no "different problem" (the builder's ceiling was "a different matter"). The English justification line changes too, so all three share one shape.

`content/feedback/A1.json` › `rationale.en`:

| key | new text (verbatim) |
|---|---|
| `by_cause.context.coherence_mismatch` | A setting was detected, but it's a different matter from the first problem you wrote. |
| `by_cause.evidence.coherence_mismatch` | A source was detected, but it's a different matter from the first problem you wrote. |
| `by_cause.justification.coherence_mismatch` | A consequence was detected, but it's a different matter from the first problem you wrote. |

Not judgment input. Independent read before landing, both paths.

---

## Batch 7c · the three coherence_mismatch lines — **authorised to land, reviewed after launch**

Batch 7b was held (fix round 3 read, `docs/fixround3_battles.md`): "the first problem you wrote" is a claim about position; prompt rule 10 anchors on the first problem *attached to the user*, and the host only checks the span is verbatim in the text, never where (F7 compared against the draft's last sentence in 18 of 33 archived runs). This batch **takes the builder's checked wording verbatim** — "a different matter from the problem that was detected" — and drafts nothing new. All three share one shape.

`content/feedback/A1.json` › `rationale.en`:

| key | new text (verbatim) |
|---|---|
| `by_cause.context.coherence_mismatch` | A setting was detected, but it's a different matter from the problem that was detected. |
| `by_cause.evidence.coherence_mismatch` | A source was detected, but it's a different matter from the problem that was detected. |
| `by_cause.justification.coherence_mismatch` | A consequence was detected, but it's a different matter from the problem that was detected. |

Not judgment input. Independent read before landing.

---

## Batch 8 · drop "this scan", plus one line per row for short drafts — **authorised to land, reviewed after launch**

These lines also render on the answer path, where no scan ran, so "this scan" is false there. Without it ("wasn't confirmed") each line holds on both paths. The two unreachable rows (`justification.uncertain.anchor_satisfied`, `restates_problem`) stay as they are, per the standing ruling. Plus one new line for fix round 4 item 3: a short draft is never checked, so no row may say "not detected".

`content/feedback/A1.json` › `rationale.en`:

| key | new text (verbatim) |
|---|---|
| `by_cause.persona.model_uncertain` | Someone who might be the user was mentioned, but a specific person or group wasn't confirmed. |
| `by_cause.problem.model_uncertain` | A difficulty was detected, but what's going wrong, or for whom, wasn't confirmed. |
| `by_cause.context.model_uncertain` | A setting was detected, but it wasn't confirmed as the setting where the problem happens. |
| `by_cause.evidence.model_uncertain` | Something that might be evidence was detected, but it wasn't confirmed as evidence other people can check that shows the problem happening. |
| `by_cause.problem.label_domain` | The difficulty detected sits in a labelled field (“Frustrations:” or “Problems:”); this tool doesn't count that as a problem statement, and one elsewhere wasn't confirmed. |
| `by_cause.persona.elements_unlinked` | A person and a detail were each detected, but they weren't confirmed to be about the same user. |
| `by_cause.problem.elements_unlinked` | A difficulty and a user were each detected, but the difficulty wasn't confirmed as this user's. |
| `by_cause.context.elements_unlinked` | A place and a time were each detected, but they weren't confirmed as the same moment of use. |
| `by_cause.justification.elements_unlinked` | A consequence and the problem were each detected, but the consequence wasn't confirmed to come from that problem. |
| `by_cause.evidence.elements_unlinked` | A source and the problem were each detected, but the source wasn't confirmed to show that problem happening. |
| `justification.reason_codes.restates_cause` | An explanation of why the problem happens was detected, but what happens if it stays unsolved wasn't confirmed. |

New key (placement per the existing structure; suggested `rationale.en.low_information_row`):

| key | new text (verbatim) |
|---|---|
| `low_information_row` | Your draft is still too short, so this checkpoint hasn't been checked yet. |

Red lines passed; none of the eleven says "this scan" any more. Not judgment input.

---

## Batch 9 · the all-lit lines, restates_cause, the short-draft banner — **authorised to land, reviewed after launch**

The three items fix round 4's ledger left for the architect; each line claimed more than its trigger guarantees.

1. **All-lit lines (`*.elements_unlinked`)**: for problem, justification and evidence the second half IS the join, and the old line denied it — contradicting two lit dots. The cause fires only when every half is reported present (`lib/merge.ts`: strictly-all-present), and the display now checks every defined half (fix round 4 item 4), so "both parts were confirmed" holds wherever it shows. Next to the dots, the legend's own words. Persona and context were true already; they move to the same shape.
2. **`restates_cause`**: two misfires can't be told apart lexically (a "because" about something else; "X, so Y" where Y is a result). So the line no longer says it explains why the problem happens — only that a sentence giving a reason was detected.
3. **`low_information.body`**: "It found the first gap below" — a short draft is never checked. The threshold is stated as batch 1's `teacher.too_short` does (pin it the same way; if low_information has any other trigger, drop that clause before landing).

`content/feedback/A1.json` › `rationale.en`:

| key | new text (verbatim) |
|---|---|
| `by_cause.persona.elements_unlinked` | Both parts were confirmed from what you have written, but not that they're about the same user. |
| `by_cause.context.elements_unlinked` | Both parts were confirmed from what you have written, but not that they're the same moment of use. |
| `by_cause.problem.elements_unlinked` | Both parts were confirmed from what you have written, but the checkpoint as a whole isn't confirmed yet. |
| `by_cause.justification.elements_unlinked` | Both parts were confirmed from what you have written, but the checkpoint as a whole isn't confirmed yet. |
| `by_cause.evidence.elements_unlinked` | Both parts were confirmed from what you have written, but the checkpoint as a whole isn't confirmed yet. |
| `justification.reason_codes.restates_cause` | A sentence giving a reason was detected, but what happens if the problem stays unsolved wasn't confirmed. |

`content/ui.json`:

| key | new text (verbatim) |
|---|---|
| `low_information.body` | Your draft is under 25 words, so the scan can't say anything useful yet. Answer the question below, then paste a longer draft and scan again. |

Red lines passed. Not judgment input. After landing, update the denial table for item 1 (these five no longer deny a half).

---

## Batch 10 · the answer card's new line, the short-draft banner, restates_cause, the teacher too-short line — **pending the product owner's word-for-word OK (forwarding fix round 5 is his OK)**

From the architect's verification workflow (`docs/fixround5_design_notes.md`). The 2026-09-25 "land now, review after launch" exception covered that round only, so this batch goes to him first. Line 4 changes his batch-1 approved wording.

| key | new text (verbatim) | why |
|---|---|---|
| `ui.revise.whole_unconfirmed` (new key, `content/ui.json`) | Your answer was read, and the checkpoint as a whole isn't confirmed yet. | the answer card over a scan-coherence row with every half lit: confirms no half and denies none (fix round 5 item 2) |
| `ui.low_information.body` | The scan can't say anything useful yet. If any questions are left, answer them first, then write more in your draft and scan again. | "Answer the question below" is false where no question shows (Summary, all done, parked); checked true on every screen |
| `rationale.en.justification.reason_codes.restates_cause` | Not yet confirmed: what happens if the problem stays unsolved. | the trigger can't be made precise (temporal since, schedule "due to be"), so the line only says "not yet confirmed", in the legend's words — true on every trigger |
| `ui.teacher.too_short` | The draft you scanned was under 25 words, so your teacher's requirements weren't checked yet. Write more, then scan again. | after an Insert on the Summary, before a rescan, "your draft is under 25 words" is false; "the draft you scanned" stays true |

Red lines to be re-run on landing. Not judgment input.

---

## Withdrawn · batch 9's context all-lit line (architect, 2026-09-29)

Batch 9's `by_cause.context.elements_unlinked` ("Both parts were confirmed from what you have written, but not that they're the same moment of use.") is **withdrawn; the live line stays for good** (batch 8: "A place and a time were each detected, but they weren't confirmed as the same moment of use."). It was changed only for uniformity; the live line denies no half ("the same moment" is not a half) and doesn't clash with the coherence line, while the new one contradicts the card when an off-frame answer lights where/when itself (fix round 5 read). Nothing left to do here.

---

## Batch 11 · A2 fix round 1 (after the seven AI personas) — **pending the product owner's own typed authorisation in the builder chat (once he types it, the status is "authorised to land, reviewed after launch"; his words and the time go into the builder's ledger and the closing report — this heading and the rows stay as they are)**

From the 2026-10-23 A2 persona test (7 AI personas), two read-only code audits and a three-way adversarial review; see `docs/A2_fixround1_order.md` (version 3) and `docs/A2_fixround1_design_notes.md`. On 2026-10-23 the product owner handed this round's design to the architect in the architect chat; the architect wrote these lines on that basis, landing needs his own typed words in the builder chat, and he reviews them after launch. Chinese first: `docs/copy_batches_zh.md`, 第十一批.

Version 1 of this batch had 16 lines that tripped the site's own ban list ("比如", "for example", "such as", "you can", and "point"), while it claimed the architect had run the red-line check; that claim was untrue — the architect's error. Every line in versions 2 and 3 has been run through the same lists as `lib/redlines.ts`, with 0 hits.

Rows that land with another item (the order says which commit): the five `template_echo` lines with J1; the English "Your answer should include" rows and the one English question stem with J5 (question master v2b is the source; the Chinese rows follow v2a and land with W1). Lines with `{tail}`, `{line}`, `{landed}` or `{parts}` land with the code that fills them. The new `content/criteria/A2.json` › `display` fields show on A2 only; A1 keeps its own lines.

`content/ui.json` (new keys; they land with the shared bug fixes, so A1 shows them too)

| key | new text (verbatim) | why |
|---|---|---|
| `ui.submit.entry_note_answers_only` (new key, `content/ui.json`) | Your answers and your draft as a map. | answers, nothing open (U3) |
| `ui.submit.entry_note_open_only` (new key, `content/ui.json`) | Your draft as a map, and what is still open. | no answers, something open (U3) |
| `ui.submit.entry_note_map_only` (new key, `content/ui.json`) | Your draft as a map. | no answers, nothing open (U3, Sophie) |
| `ui.submit.draft_hint_no_answers` (new key, `content/ui.json`) | Edit your draft here, then scan again. | no insertable answer on the page (U3) |
| `ui.submit.answer_lit_parts` (new key, `content/ui.json`) | When you sent it, this answer confirmed: {landed}. | under an answer that lit dots but didn't complete the checkpoint; says only what happened then (U2, Leo) |
| `ui.submit.answers_note_plain` (new key, `content/ui.json`) | Your own words from this session, exactly as you typed them. | when no listed answer has a highlight (U2) |
| `ui.fixnext.why_line_template` (new key, `content/ui.json`) | {label}: {why} | the colon lives in the copy, not in the component (U6) |
| `ui.fixnext.in_answer_line_template` (new key, `content/ui.json`) | {label} {items} | the space after the label lives in the copy (U6) |
| `ui.selector.chip_not_listed` (new key, `content/ui.json`) | Official criteria \| My school isn't listed | the folded line after "My school isn't listed" (U10) |
| `ui.selector.no_pack_tag` (new key, `content/ui.json`) | this part: official criteria only | under a teacher with no requirements for this part (U12) |

`content/criteria/A2.json` › `display` (new fields, A2 only)

| key | new text (verbatim) | why |
|---|---|---|
| `truncation_notice_en` (new field) | Your paste is longer than 4,000 characters, so only the first 4,000 will be checked, up to “{tail}”. If your research plan comes after that, paste only the research plan. | the shared line says "were scanned" before any scan; this one says where it stops and gives the next step for this part (U14, Kai) |
| `scanned_up_to_en` (new field) | This scan judged only the first 4,000 characters, up to “{tail}”. | results page, when the scanned draft was over 4,000 (U14) |
| `draft_too_long_en` (new field) | Your draft is over 4,000 characters. A scan judges only the first 4,000, up to “{tail}”. | Summary; A2 no longer says "neither are answers inserted at the end" (untrue on A2 after J3) and promises nothing about inserted answers (U14) |
| `pointer_notice_en` (new field) | One line in the draft you scanned refers to something this tool can't open: “{line}”. Only text can be read here; if your plan is in there, copy the plan's text in. | U11 (Sophie's photo line, Omar's line about his mind map) |
| `parts_note_en` (new field) | For now this tool checks only {parts} of Criterion A. | the part picker; `{parts}` from the registry (U13; Kai, Sophie) |
| `zh_in_draft_en` (new field) | Part of your draft is still in Chinese. Write it in English yourself before you hand it in. | the Summary's all-confirmed block (not the dialog, per「1①」) (U15) |
| `limits_note_en` | This tool can't tell whether the research gets done, whether sources are real, whether the ideas are your own, whether each item says enough, whether all the research needed is listed, whether every piece of research has its own order or priority, or whether the plan is laid out the way your teacher asks. It can't read screenshots, attachments or links either. | three personas read "can't tell … order or priority" against the ticked "What Comes First"; Sophie read "can't tell … table" as "it didn't see my table" (W1) |
| `provenance_en` | The criterion sentence at the top of the page is quoted from the official MYP Design guide: the objectives for Criterion A, second strand. The five checkpoints are this tool's breakdown of it. | which sentence "the criterion sentence" is (W1) |

`content/criteria/A2.json` › `task_layer`

| key | new text (verbatim) | why |
|---|---|---|
| `input_guidance_en` | Paste the Research Plan part of your work. If your plan is a table, open the original file it's in (your slides or document) and copy the text in the table. | 小雨, on the Chinese page, couldn't tell what the line meant by "the editable file"; the English line says the same, so it changes too (W1) |

`content/criteria/A2.json` › `checkpoints[primary].sub_elements[sub:primary.method]`

| key | new text (verbatim) | why |
|---|---|---|
| `student_open_note_en` (new field) | Primary research is research you do yourself to get new information first-hand. Looking things up in what others have already put together is secondary research. | its own line on the answer card while this dot is open; the field sits on the sub-element and the client shows it from the pack, with no checkpoint named in code (U17, Omar) |

`content/criteria/A2.json` › `checkpoints[purpose]`

| key | new text (verbatim) | why |
|---|---|---|
| `student_description_en` | What an answer your plan is looking for will be used for in designing your product: something it helps you decide, an option it helps you choose or drop, or a part of the problem it helps you solve. | "rule out" changed with J5's wording; display only — the builder confirms by grep that no prompt reads it (W1) |

`content/feedback/A2.json` › `confirmation.en`

| key | new text (verbatim) | why |
|---|---|---|
| `secondary` | ✅  Secondary Research complete⏎You've written what kind of source you'll look things up in, and what you'll look for.⏎The criterion wants secondary research in the plan: looking things up in what others have already put together. | "also wants" read as "write one more" (Amara); now worded like the primary line; the first two lines are unchanged (W1) |

`content/feedback/A2.json` › `rationale.en`

| key | new text (verbatim) | why |
|---|---|---|
| `questions.reason_codes.template_echo` | Wording from the template, the task sheet or the official criteria doesn't count for this checkpoint. | lands with J1: follows the line that names the real gap, never alone (Amara, Omar) |
| `primary.reason_codes.template_echo` | 同上 | 同上 |
| `secondary.reason_codes.template_echo` | 同上 | 同上 |
| `purpose.reason_codes.template_echo` | 同上 | 同上 |
| `priority.reason_codes.template_echo` | 同上 | 同上 |
| `by_cause.*.span_verification_failed` | The sentence quoted for this checkpoint wasn't found in the draft you scanned, so the checkpoint as a whole isn't confirmed yet. | "this judgment quoted … counts as not confirmed" read like an error and clashed with "Partly complete" (Kai) (W1) |

`content/feedback/A2.json` › `all_clear.en`

| key | new text (verbatim) | why |
|---|---|---|
| `close` | Read it through once more: move any answers you added to where they belong in your plan, and check that each piece of research is one you really plan to do. Then copy your draft back into your own document; once this tab is closed, the draft is gone. | inserted answers sit as loose lines (Leo, Amara); no reminder to copy it back (Omar). `lead` (the dialog's sentence) is unchanged, per「1①」 (W1) |

`content/questions/A2.json` (land with J5; these English rows feed the "still missing" hint call, and the q02 stem feeds the judge; question master v2b is the source)

| key | new text (verbatim) | why |
|---|---|---|
| `A2.secondary.q04.in_answer_en` | what you'll look for (not something you've already found out). | Leo: "Results you've already found don't count" made no sense before he had searched |
| `A2.purpose.q01.in_answer_en` | what the answer will help you decide about your product (a size, an amount or a feature it needs), which option it will help you choose or drop, or which part of the problem it will help you solve. This is about what you'll use the answer for, not why you picked a way to do the research. | Leo and Omar couldn't read "rule out" or the last sentence; Kai, making a video, took "sizes and amounts" as not his (the judge's definition already names a feature, a size or an amount) |
| `A2.purpose.q01.in_answer_parts_en[0]` | what the answer will help you decide about your product (a size, an amount or a feature it needs) | 同上 |
| `A2.purpose.q01.in_answer_parts_en[1]` | which option it will help you choose or drop | 同上 |
| `A2.purpose.q02.en` | Suppose you're halfway through designing your product and can't decide between a few options. If research helps you find something out, which option will that answer help you choose or drop? | the stem used "rule out" too; judge input, so it fires with J5 |
| `A2.purpose.q02.in_answer_en` | which option the answer will help you choose or drop. | 同上 |
| `A2.purpose.q02.in_answer_parts_en[0]` | which option the answer will help you choose or drop | 同上 |
| `A2.purpose.q03.in_answer_en` | what the answer will help you decide about your product (a size, an amount or a feature it needs). | 同上 |
| `A2.purpose.q03.in_answer_parts_en[0]` | what the answer will help you decide about your product (a size, an amount or a feature it needs) | 同上 |

Every line above has been run through the same ban lists as `lib/redlines.ts`, with 0 hits (version 1 skipped that and said otherwise; see the top of this batch). **If any line trips a test, or you find a line that doesn't match what the code really does, stop and report; do not edit the wording yourself.** Each line still gets the per-line truth check before landing; apart from the English question rows (J5), grep the prompt builders to confirm none of it reaches a prompt.

---

## Batch 11b · A2 fix round 1, addendum 1 (after the truth check held five lines of Batch 11) — **pending the product owner's own typed authorisation in the builder chat (once he types it, the status is "authorised to land, reviewed after launch"; his words and the time go into the builder's ledger and the closing report — this heading and the rows stay as they are)**

From the Batch 11 truth check, which held five lines (see `docs/A2_fixround1_battles.md`). Only two of them are rewritten here, each against what the checkers found; the other three (`display.scanned_up_to_*`, `display.draft_too_long_*`, `display.pointer_notice_*`) are registered for the next round with J3 and U11 and are not in this batch. Chinese: `docs/copy_batches_zh.md`, 第十一批之二. Both lines have been run through the same ban lists as `lib/redlines.ts`, with 0 hits.

`content/ui.json`

| key | new text (verbatim) | why |
|---|---|---|
| `ui.submit.answer_lit_parts` | Confirmed when you sent this answer: {landed}. | "this answer confirmed" credited the answer with dots a judge reading all the answers together may have lit from an earlier one; this says only when they were confirmed, as the Chinese line already does |

`content/feedback/A2.json` › `all_clear.en`

| key | new text (verbatim) | why |
|---|---|---|
| `close` | Read it through once more: move any answers you added to where they belong in your plan, and check that each piece of research is one you really plan to do. Then copy your draft back into your own document. | the last clause of the Batch 11 line ("once this tab is closed, the draft is gone") is not guaranteed: the browser's "reopen closed tab" brings the draft back; that clause is removed and nothing else changes |

**If any line trips a test, or you find a line that doesn't match what the code really does, stop and report; do not edit the wording yourself.** Each line still gets the per-line truth check before landing; neither reaches a prompt.

---

## Batch 12 · A2 fix round 2 — **pending the product owner's own typed authorisation in the builder chat (once he types it, the status is "authorised to land, reviewed after launch"; his words and the time go into the builder's ledger and the closing report — this heading and the rows stay as they are)**

From the product owner's rulings of 2026-10-26 in the architect chat (raise the limit to 20,000 characters; point out a "Primary" label on research that isn't first-hand) and from A2 fix round 1's registrations R20–R26 and R30–R32. See `docs/A2_fixround2_order.md`. Chinese: `docs/copy_batches_zh.md`, 第十二批. Every line has been run through the same ban lists as `lib/redlines.ts`, with 0 hits.

Rows marked "shared" also show on A1 (they fix a fault in code both boards use); the rest show on A2 only.

`content/criteria/A2.json` › `display` (A2 only)

| key | new text (verbatim) | why |
|---|---|---|
| `char_limit_note_en` (new field) | A scan reads at most the first 20,000 characters. | A2's limit goes to 20,000; the shared line says 4,000 |
| `truncation_notice_en` | Your paste is longer than 20,000 characters, so a scan will judge at most the first 20,000. If your research plan comes after that, paste only the research plan. | the paste screen, before any scan: future tense, about the scan only (last round's line was held for not saying "scan") |
| `draft_too_long_en` (new field) | Your draft is over 20,000 characters. The next scan will judge at most the first 20,000. | the Summary: about the current draft and the next scan; "at most" covers a degraded or low-information scan, which judges nothing |
| `pointer_notice_en` (new field; Batch 11's line, new trigger) | One line in the draft you scanned refers to something this tool can't open: “{line}”. Only text can be read here; if your plan is in there, copy the plan's text in. | R20: shows only when what the line points at isn't pasted in the text (order item V2) |

`content/criteria/A2.json` › `checkpoints[primary].sub_elements[sub:primary.method]`

| key | new text (verbatim) | why |
|---|---|---|
| `label_only_note_en` (new field) | A label by itself doesn't count as research you'll do yourself. | R13: on the scan's Primary Research row, when a table cell in the plan holds only a Primary label, the row isn't complete and the "what you will do yourself" dot is reported absent; it comes before U17's definition line (order item V1). U17's definition keeps its words and now also shows on this row |

`content/feedback/A2.json` › `rationale.en`

| key | new text (verbatim) | why |
|---|---|---|
| `by_cause.*.span_verification_failed` | No sentence quoted for this checkpoint could be found in the draft you scanned, so the checkpoint as a whole isn't confirmed yet. | R22: a satisfied verdict with no quote lands here too; "The sentence quoted" assumed a quote |
| `by_cause.answer.shared.span_verification_failed` | No sentence quoted for this checkpoint could be found in your answers, so this checkpoint counts as not confirmed. | the same, on the answer path |

`content/feedback/A2.json` › `all_clear.en`

| key | new text (verbatim) | why |
|---|---|---|
| `close_after_answers` (new field) | Read it through once more: move any answers you added to where they belong in your plan, and check that each piece of research is one you really plan to do. Then copy your draft back into your own document. | R25: Batch 11b's line, used only when an answer from this session is still in the draft word for word (the box then holds words the student's file doesn't); otherwise the live closing line stays |

`content/ui.json` (shared, A1 shows them too)

| key | new text (verbatim) | why |
|---|---|---|
| `ui.revise.sub_element_partial` | Confirmed when you sent this answer: {landed}. Still open: {open}. | R23: the judge reads all of a checkpoint's answers together, so a dot it lights may come from an earlier answer; worded by time, as Batch 11b's Summary line is |
| `ui.footer.session_note` | Nothing you paste here is stored on a server. Your session is kept in this browser only. | R24: "reopen closed tab" and "duplicate tab" both bring the session back, so "gone when you close it" isn't true |
| `ui.revise.mock_answer_complete` (new key) | Demo mode: this answer wasn't judged, so it counts as complete. | R21: the `?mock` demo channel completes an answer by its space-separated word count, and its confirmation line claimed what the student wrote; the new lines say nothing about length (a Chinese answer has no spaces) |
| `ui.revise.mock_answer_not_confirmed` (new key) | Demo mode: this answer wasn't judged, so it counts as not confirmed. | the same |
| `ui.checklist.evidence_line_template` (new key) | {label} {quote} | R26: the space after the quote prefix lives in the copy, not in the component |
| `ui.checklist.delta_line_template` (new key) | {label} {items} | the same family: the space after the "newly complete" and "confirmed last time" prefixes |

**If any line trips a test, or you find a line that doesn't match what the code really does, stop and report; do not edit the wording yourself.** Each line still gets the per-line truth check before landing; none of it reaches a prompt (the builder confirms by grep of the prompt builders).

---

## Batch 12b · A2 fix round 2, footer (R41) — **approved (the product owner replied 「1」 in the architect chat on 2026-10-26, choosing exactly the line below, word for word)**

From R41, registered by the Batch 12 truth check. The footer's first clause, "Nothing you paste here is stored on a server", is not true: the draft is sent to an AI to be judged, and while a server instance is warm it keeps the last ~200 verdicts in memory, quotes from the draft included (the caches in `lib/ai/cache.ts` and `lib/ai/teacher.ts`). Removing the cache would not make it true either, so the words change and the code does not. Chinese: `docs/copy_batches_zh.md`, 第十二批之二. Run through the same ban lists as `lib/redlines.ts`, with 0 hits.

`content/ui.json` (shared, A1 shows it too)

| key | new text (verbatim) | why |
|---|---|---|
| `ui.footer.session_note` | What you paste is sent to an AI to be checked; this tool doesn't save it in a database. Your session is kept in this browser only. | R41: say only what's true. The text is sent to an AI; the tool has no database (only a temporary in-memory cache on the server and session storage in the browser); the last sentence is Batch 12's R24 line, unchanged |

**If any line trips a test, or you find a line that doesn't match what the code really does, stop and report; do not edit the wording yourself.** The line still gets the per-line truth check before landing; it reaches no prompt (the builder confirms by grep of the prompt builders).


---

## Batch 13 · A2 fix round 2, the line outside the research plan (R34) — **approved (the product owner chose the first version in the builder's chat on 2026-11-05; both languages)**

From the real-model walk: with an answer inserted at the end of a whole Criterion A, a scan completed a checkpoint on a sentence from A3. The host now checks the quote's position against the draft's own headings; this line shows only in that case. It shows only on the scan path, so "detected" holds, and it says "the draft you scanned" because the student may have edited since. Chinese: `docs/copy_batches_zh.md`, 第十三批.

`content/feedback/A2.json` › `rationale.en`

| key | new text (verbatim) | why |
|---|---|---|
| `by_cause.*.outside_own_section` | Something that might count for this checkpoint was detected, but it's outside the research plan section of the draft you scanned, so this checkpoint isn't confirmed yet. | says only what the host checked: every occurrence of the quote sits under another part's heading, in a draft that names its plan |


---

## Batch 14 · A2 fix round 3, the row with only a research question (R49) — **approved (the product owner chose the first version in the builder's chat on 2026-11-05; both languages)**

The model now and then completes "Why You Need the Answer" on the research question itself. The host now checks: a quote that is only a question, with no use written in it, doesn't complete the row; this line shows only in that case, on the scan path. Chinese: `docs/copy_batches_zh.md`, 第十四批.

`content/feedback/A2.json` › `rationale.en`

| key | new text (verbatim) | why |
|---|---|---|
| `by_cause.purpose.question_without_use` | A research question was detected, but what its answer will be used for in your design wasn't confirmed. | says only what the host checked: the quote ends in a question mark and holds none of the pack's use phrases |


---

## Batch 15 · Fix round R35–R53, the crash screen (R50) and singular slides — **released by the architect's ruling (2026-11-27; the product owner's rule of 2026-11-26), reviewed after go-live**

The crash screen said the draft was still there while its one button cleared every session and the selection (R50). Now the first button only reloads and the session stays; a second button, to clear, appears only when the reloaded page crashes again before it mounts. Truth check: a crash in the subtree QuickCheckScreen returns still lets the session save run, so the draft, answers and choices are there; pasted screenshots are never stored, so the body speaks of text only. Chinese: `docs/copy_batches_zh.md`, 第十五批.

`content/ui.json`

| key | new text (verbatim) | why |
|---|---|---|
| `errors.body` | The page hit an error. The text you wrote and pasted here is still in this browser. Reload to carry on. | a first crash; text only, true on every board |
| `errors.restart_button` | Reload the page | the button only reloads |
| `errors.body_repeat` | The error came back after reloading. Reload once more. If it still breaks, clear this site's records in this browser and start over. That deletes the drafts, answers and choices saved for every part. | the reloaded page crashed again before mounting; says what clearing loses |
| `errors.clear_button` | Clear records and start over | the second button, only in that case |
| `input.pptx.layout.font_item_one` | {font}: slide {slides} | one slide |
| `input.pptx.layout.colour_item_one` | {hex}: slide {slides} | one slide |
| `input.pptx.layout.more_slides_one` | and {n} more slide | exactly one more past the list |
| `checklist.delta_name_separator`, `delta_remaining_line_template` | " · ", " · {remaining}" | R35: out of the component into the copy, characters unchanged |


---

## Batch 16 · Fix round (the 2026-11-27 persona test) — **released by the architect's ruling (2026-11-27), reviewed after go-live**

From seven AI testers on the live site. (1) A teacher layer judged from answers only (G10 on C1 and D1): a scan no longer clears the ticks its answers earned, and the lines that sent the student to the draft are replaced by ones that are true there. (2) All green no longer pops a trophy (the product owner, 2026-11-27); the page shows one line: the board's all-clear lead and the shared line below. (3) The whole-portfolio page names parts as the home page does. Chinese: `docs/copy_batches_zh.md`, 第十六批.

`content/ui.json`

| key | new text (verbatim) | why |
|---|---|---|
| `teacher.answers_only_note` | Your teacher's requirements are checked from your answers only: a pasted draft won't turn them blue, and ones you've answered stay confirmed. | only for a pack with `draft_call: "off"` |
| `teacher.answer_not_confirmed_answers_only` | This one isn't confirmed yet. Answer again. | the draft can't confirm it on these packs |
| `teacher.answer_exhausted_answers_only` | No more questions on this one this round. Scan again to answer it again. | a scan resets each item's tries, so this is true |
| `teacher.hint_template_answers_only` | Still missing: {parts}. Answer again. | the frame only; the parts are the product owner's own words as before |
| `all_green.note` | This tool can't judge how well or how deeply it's written, so read it through once more before you hand it in. | follows the board's all-clear lead; replaces the trophy dialog and `celebrate.title`, `celebrate.close` (both keys removed) |
| `portfolio.not_checked_note` | C2, C3 and C5 are about the product you made and how you made it. Your teacher looks at the product or its photos, so this tool doesn't check them. | only the numbering changed (was C ii, C iii and C v) |
| `content/portfolio.json` `label_en` of C2, C3, C5 | C2 · Technical Skills / C3 · Following the Plan / C5 · Presenting the Solution | prefix only, as on the home page |


---

## Batch 17 · Section 7 close-out (2026-12-04) — **released by the architect's ruling (2026-12-04), reviewed after go-live**

From the entries ROADMAP §7 held for "the next fix round". One new sentence (R22); the rest moves punctuation out of components into copy keys, characters unchanged. Chinese: `docs/copy_batches_zh.md`, 第十七批.

`content/feedback/<every board>.json` › `rationale.en` (the same sentence on all 17)

| key | new text (verbatim) | why |
|---|---|---|
| `by_cause.*.quote_missing` | The check said this is there but didn't quote a sentence from your draft, so it isn't confirmed yet. | only on the scan path, when the verdict is satisfied with no quote at all; the line it used to borrow spoke of a quoted sentence that wasn't found. The architect's first wording ("didn't point to") hit the score-word red line and was replaced |

`content/ui.json`

| key | text | why |
|---|---|---|
| `checklist.quote_template` | “{quote}” | the curly quotes three components used to write themselves |
| `input.pptx.layout.more_join` | ", " | joins a font's or colour's slide list to "and {n} more slides" past five slides |


---

## Batch 18 · D4's "both parts" line (the 2026-12-04 persona test, item 6) — **released by the architect's ruling (2026-12-04), reviewed after go-live**

When both halves of D4's Impact (what changes, who is affected) were each found and the checkpoint as a whole wasn't confirmed, the old line said only that, with no why and no next step. Wording only; the conditions that choose the line are unchanged. Chinese: `docs/copy_batches_zh.md`, 第十八批.

`content/feedback/D4.json` › `rationale.en`

| key | new text (verbatim) | why |
|---|---|---|
| `by_cause.impact.elements_unlinked` | Both parts showed up, but not in the same impact. Say in one sentence who your product changes things for, and what changes. | the checkpoint wants one impact with both the change and the people; with each half reported by its own definition and the whole not confirmed, what is left is that they are not said of the same impact |


---

## Batch 19 · the "both showed up" line on 12 checkpoints of eight boards (2026-12-04) — **released by the architect's ruling (2026-12-04), reviewed after go-live**

A tester could not read "Both parts were confirmed … but the checkpoint as a whole isn't confirmed yet." D4's was replaced in batch 18; this batch does the same for A2, A3, A4, B1, B3, B4, C1 and C4: the line now says what the checkpoint needs, as a restatement of its own definition. Wording only; the conditions that choose the line are unchanged. A1 and the staged C2, C3, C5 are not touched. Chinese: `docs/copy_batches_zh.md`, 第十九批.

`content/feedback/<board>.json` › `rationale.en` › `by_cause.<checkpoint>.elements_unlinked`

| board · checkpoint | new text (verbatim) |
|---|---|
| A2 · `primary` | Both showed up. This one is confirmed when one planned activity says what it will find out or who it will ask, in the same item. |
| A2 · `secondary` | Both showed up. This one is confirmed when one item names a kind of source and what you will look for in it, together. |
| A3 · `analysis` | Both showed up. This one needs a part linked to how it works for two existing products, and a conclusion that says what it rests on. |
| A4 · `findings` | Both showed up. This one needs at least two findings, each with the research it came from. |
| B1 · `criteria` | Both showed up. This one needs at least two criteria that can each be checked with a number, a limit or a test. |
| B3 · `chosen` | Both showed up. This one needs the features written about the one design you chose, not about ideas still left open. |
| B3 · `selection` | Both showed up. This one needs at least two reasons, and one of them has to say what a specification requirement is and how this design meets it. |
| B4 · `requirements` | Both showed up. This one needs the materials and tools for making the design you chose, not a general list. |
| C1 · `steps` | Both showed up. This one needs at least two making steps in an order that works, with more than half of them saying what is done, to what, and with what. |
| C1 · `time_resources` | Both showed up. This one needs a time for more than half of the making steps, and at least two named materials or tools. |
| C4 · `design_change` | Both showed up. This one needs the reason written for that same change to the design. |
| C4 · `plan_change` | Both showed up. This one needs the reason written for that same change to the plan. |


---

## Batch 19b · A3 `analysis` and C1 `steps`, made exact (2026-12-04) — **released by the architect's ruling (2026-12-04), reviewed after go-live**

Two of batch 19's lines said a little less or more than their checkpoints' definitions (the builder's truth check). These replace the two rows of the same name in batch 19. Wording only. Chinese: `docs/copy_batches_zh.md`, 第十九批之二.

| board · checkpoint | new text (verbatim) | why |
|---|---|---|
| A3 · `analysis` | Both showed up. This one needs, for two existing products, a part linked to how it works, what it does or why it is made that way, and a conclusion that says what it rests on. | the definition counts all three links; the first wording named one |
| C1 · `steps` | Both showed up. This one needs at least two making steps in an order that works, with more than half of them saying what is done and to which part or material, plus the tool where one is used. | the definition asks for the tool only where one is used, and "to what" is a part or a material |

---

## Batch 20 · pictures and layout, after the second 2026-12-04 persona run — **released by the architect's ruling (2026-12-04), reviewed after go-live**

The architect's words (order `fixround_persona1204b`, section 7), landed as written except where noted. Chinese: `docs/copy_batches_zh.md`, the batch of the same number.

| where | new text (verbatim) |
|---|---|
| `content/criteria/B2.json` › `display.genre_note` | Pictures you tick are checked along with your text, and words written on them can count. A picture you don't tick isn't read. |
| `content/explain/B2.json` › `intro[3]` | This part is mostly judged on sketches and drawings. This tool doesn't judge how good they are; it checks whether each item is there. |
| `content/explain/B2.json` › `intro[4]` | Words written on a picture you tick can count. If one didn't, type it in as well. |
| `ui` › `checklist.sub_element_legend_images` (B2, B4, D1) | Solid = confirmed from what you've written or a picture you ticked. Outline = not yet confirmed. |
| `ui` › `input.pptx.layout.contrast_unchecked` | Contrast wasn't checked on slide {slides}: the tool couldn't tell the background colour there. |
| `ui` › `input.pptx.layout.slide_item_size_words` | Slide {n}: smallest {size} pt, in "{words}" |
| `ui` › `input.pptx.images_where` | Pictures not read: slide {slides}. |
| `ui` › `portfolio.heading_picture_row` | A heading and a picture only. The picture isn't read, so this part has no words yet. |
| `ui` › `input.pptx.layout.list_join` / `list_last_join` | `, ` / ` and ` |

Notes on what differs from the order's table:
- The legend keeps its approved second half ("Outline = not yet confirmed."); the order gave the first half only.
- Small text: the slot is `{size}`, as in the line it extends, and the ellipsis is part of `{words}` (added only when the paragraph was cut), not of the template.
- The two list joiners are new keys holding separators already in use elsewhere ("4, 6 and 8").
- **Not landed:** B2 `display.coverage_note` and `display.limits_note`. Their Chinese holds a word the red-line table refuses (a praise word); neither language was landed, and the two notes stay as they were until the architect sends new Chinese.


---

## Batch 20b · the other lines that said pictures can't be read (2026-12-04) — **released by the architect's ruling (2026-12-04), reviewed after go-live**

The architect's words. The first two rows are the two B2 notes held back from batch 20 (their Chinese was rewritten). In each entry only the sentence or clause shown was replaced.

| where | new text (verbatim) |
|---|---|
| B2 `display.coverage_note` | A green tick only means that item is there, not that it's done well. This part is mostly judged on sketches and drawings, and this tool doesn't judge how good they are. |
| B2 `display.limits_note` | This tool doesn't judge how good a sketch, rendering or photo is. If a note on a picture didn't count, type its words in and check again. |
| B2 explain `pitfalls[0].body` (from "Why it doesn't count") | Why it doesn't count: a number or a caption alone doesn't say what an idea is, even when it's written on a picture you ticked. |
| B4 `display.genre_note` | A table, a list or steps all work. Words written on a picture you tick can count; the drawing itself isn't judged. |
| B4 `display.coverage_note` (first sentence) | Half of this part is planning drawings, and this tool doesn't judge them: an all-green checklist only means the requirements for making are there, in your text or on a picture you ticked. |
| B4 `display.limits_note` (first part) | This tool doesn't judge planning drawings at all: not the views, the lines, or whether the sizes are right. From a picture you tick, it reads only the words written on it. |
| B4 explain `intro[3]` (first sentence) | This tool doesn't judge planning drawings, so it can't tell whether they're accurate. Words written on a picture you tick can still count. |
| B4 explain `terms[0].def` (last clause) | …the planning drawings, which this tool doesn't judge. |
| B4 explain `pitfalls[0].body` (one clause) | …this tool doesn't judge drawings, so words that only send the reader to a drawing don't name any material or tool. |
| D1 `display.genre_note` (last sentence) | Text in a chart or screenshot counts only if you tick that picture; otherwise type it in. |
| D1 `display.limits_note` (last sentence) | It doesn't judge how a chart is drawn, and it reads words in pictures only when you tick them. |
| D1 explain `intro[4]` | A table or a few paragraphs both work. Text in a chart or screenshot counts only if you tick that picture; otherwise type it in. |


---

## Batch 20c · the portfolio page (2026-12-04) — **released by the architect's ruling (2026-12-04), reviewed after go-live**

| where | new text (verbatim) |
|---|---|
| `ui` › `portfolio.heading_picture_row` (replaces batch 20's) | A heading and a picture only. The picture isn't read, so this part has only its heading so far. |
| `ui` › `portfolio.start_over_note` | Start over clears this sorting. Drafts and answers already in each part stay. |
| `ui` › `portfolio.start_over_note_layout` (while a layout result is kept) | Start over clears this sorting and the layout result. Drafts and answers already in each part stay. |

The second Start over line is the architect's conditional half-sentence: Start over clears the kept layout result too, so the line names it while there is one.
| B2 feedback `features.label_only` (second half) | …a label on its own, typed or written on a picture, doesn't count as a key feature. |

---

## Batch 20d · two small lines (2026-12-04) — **released by the architect's ruling (2026-12-04), reviewed after go-live**

| where | new text (verbatim) |
|---|---|
| `ui` › `input.pptx.layout.contrast_unchecked` (more than one slide; one slide keeps "slide") | Contrast wasn't checked on slides {slides}: the tool couldn't tell the background colour there. |
| B2 feedback `features.label_only` (second half) | …a pointer or a label on its own, typed or written on a picture, doesn't count as a key feature. |


---

## Batch 21 · after the third 2026-12-04 persona run — **released by the architect's ruling (2026-12-04), reviewed after go-live**

| where | new text (verbatim) |
|---|---|
| `ui` › `portfolio.all_done` (only the first word changes; the second half is the approved one) | Checked. Open each part to see its results and answer its questions. |
| `ui` › `all_green.answers_note` (over the checklist: every row confirmed, at least one from an answer not in the draft) | Some ticks came from your answers, not your draft. Put those answers into your draft before you hand it in. |

Also, with no new words: the confirmation's button reads the existing "Answer the next question" when a question is waiting; A1's tab title is written as the other boards' ("EduBridge — A1 Quick Check" / "EduBridge — A1 快速检查").


---

## Batch 21b · the Summary's group of unconfirmed answers (2026-12-04) — **released by the architect's ruling (2026-12-04), reviewed after go-live**

| where | new text (verbatim) |
|---|---|
| `ui` › `submit.unconfirmed_heading` | Answers not confirmed yet |
