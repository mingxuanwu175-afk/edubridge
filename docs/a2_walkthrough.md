# A2 walkthrough (A2 content order, section 9)

2026-10-18, on `65fd9e5`, after all five battles.

**Setup.** The local dev server ran with real routes and the real model (`claude-sonnet-5`, effort low, key from `.env.local`). Only exam text was used:
- scans: `test/fixtures/a2-student-samples.ts`, `test/fixtures/student-samples.ts` and, for the too-short screen, `test/fixtures/a2-boundary-inputs.ts`;
- answers: `test/fixtures/a2-answer-samples.ts` and `test/fixtures/answer-samples.ts`.

**How each state was reached.** A headless Chrome, driven over the DevTools protocol, did what a student does: it pasted into the draft box, clicked the page's own buttons, typed into the answer box and waited for the reply. Every step started from a cleared session. After each step it saved a full-page screenshot and logged the page's own text, which is what the conclusions below quote. The driver is a manual tool kept outside the repository.

**Configurations.** Four runs: English desktop light, English phone dark, Chinese desktop dark and Chinese phone light. Desktop is 1280 × 900; phone is 390 × 844, with mobile emulation. Two more runs cover the degraded state (§9.9): English desktop light and Chinese phone dark, against a server started with a key the API refuses, so every model call failed with 401. `.env.local` was not touched; the temporary launch entry was removed afterwards.

**Screenshots.** In `docs/screenshots/a2/<run>/`, 92 in all. In the state with a teacher chosen (§9.8), the selection chip, which carries the teacher's display name, is blacked out. No other state chooses a teacher, so the name appears in none of them.

**Simulated.** Only one state: the row with its only dot lit while the checkpoint is not confirmed (§9.6, the `06*` shots). Across the six A2 scan records of battle 3 (18 runs), the real model produced that row once (`A2-F26`'s questions cell, `model_uncertain`). In the real `/api/analyze` reply for `A2-F32_one_thing_to_find_out`:
- the questions cell came back uncertain, cause `model_uncertain`, dot absent;
- the server had already sent that row's whole-unconfirmed sentence;
- the browser's fetch was intercepted once to set that dot to present, and nothing else was changed;
- every later request, answers included, went to the real routes;
- the interception was removed after the one reply, and each step started from a cleared session.

## Result against the gate table's row 5

Every state section 9 lists, including the degraded A1 and A2 runs, has screenshots and a one-line conclusion below. No screen shows words that contradict what the code does, and no screen contradicts itself, after the ruling below.

**Ruling on the one candidate** (the architect, 2026-10-18: not a same-screen conflict; the walkthrough continued). On the scan path, a checkpoint lowered by a reason code keeps the dots the model reported lit beside the reason-code sentence. Example: `A2-F4`'s "Why You Need the Answer", a solid dot beside "A use that rests on a result already found was detected; a use like that doesn't count for this checkpoint."
- The code follows the `rationale_denies` declarations. A reason-code sentence is an assessment and does not deny the dot: fix round 4 item 5's reading, and A1's `label_domain` works the same way.
- Registered as the first item of the product owner's list after launch. The legend says solid = "confirmed from what you have written"; beside "that doesn't count", a student may not follow it.
  - Three examples:
    - questions, `findings_not_plan`, with the "two things to find out" dot lit;
    - purpose, `findings_not_plan`, with the "what the answer is for" dot lit;
    - priority, `template_echo`, with the "which comes first or matters more" dot lit.
  - The counts in battle 3's six records:
    - primary·`findings_not_plan` 37;
    - secondary·`template_echo` 9;
    - secondary·`findings_not_plan` 7;
    - purpose·`findings_not_plan` 7;
    - questions·`findings_not_plan` 5;
    - priority·`template_echo` 4;
    - primary·`not_research` 1.
  - The optional fix needs his consent: on the scan path, a reason code clears the dots it rules out. It must be checked against the replay with nothing else changing, and A1 has the same shape, to be looked at together.

## Observations (recorded, not breaks)

1. **A real verdict that differs from an exam's expectation, recorded as section 9 asks.** In §9.6, the filler answer `A2-FA84_f1-2_one_item` ("The shadow test.") was given to the priority question with `A2-F32`'s draft behind it. In two of the four runs (English desktop light, Chinese desktop dark), the model judged What Comes First complete on that first answer. In the bank, that answer with its own draft is expected missing, and battle 4 judged it missing on all six runs. The draft here is a different one (one research question, "Priority: High"). **Checked by the architect, 2026-10-18: the draft differs, and satisfied fits the definition.** `A2-F32`'s draft already has one piece of research, the answer adds a second, and the question asks which comes first. Under the answer-path definition the answer counts as part of the plan, so two pieces of research and an order are written. With its own draft the answer has nothing to order, hence missing.
2. **The parked card has no way back to the other open checkpoints, short of skipping.** This was checked on every run. After a checkpoint has stopped, choosing it again from "Work on a different checkpoint" shows the parked card. Its two buttons are "Skip for now", a confirm dialog that marks the checkpoint skipped, and "Go to Summary". Going to Summary and back, or reloading the page, keeps the parked card. The other open checkpoints, still answerable, are not reachable without skipping this one or scanning again. The words on the card are true of what it does. **The architect, 2026-10-18: does not hold up the launch; it goes on the product owner's list after launch.**
3. **A1's tab title stays English on Chinese pages** ("EduBridge — A1 Quick Check"). It is the same on the live site, so nothing changed in this build; A2's Chinese title is Chinese, as §9.3 asks. **The architect, 2026-10-18: it goes on the product owner's list after launch, as an A1 matter; A1 is not touched this round.**

**A1 unchanged outside the part line** (§9.1, and §9.9's "the A1 page, apart from the part line, is word for word as before this build").
- The A1 paste screen's text was compared, in English and in Chinese, with the live site (production, `3858ded`). The only difference is the added line naming the part being checked, with its link.
- The tab title and the placeholder are identical.
- A1's packs (`content/criteria/A1.json`, `content/feedback/A1.json`, `content/questions/A1.json`) are byte-identical to `3858ded`.
- The shared UI copy (`content/ui.json`, `content/ui.zh.json`) has no key changed or removed; 15 keys were added, under `board`, `checklist` and `revise`.

## Every screenshot

| image | state (§9 item) | exam text | simulated | conclusion |
|---|---|---|---|---|
| `en-desktop-light/01-a1-paste.png` | §9.1 A1 paste screen | — | — | Word for word the live site's A1 paste screen (production, `3858ded`, page text compared in the same language) plus one line: the part now being checked and the link to change it. |
| `en-desktop-light/02-board-switcher-open.png` | §9.2 part switcher open | — | — | Heading, the two parts (the current one marked `aria-current=page`), the note, and "stay on this part": five items. |
| `en-desktop-light/03-a2-paste.png` | §9.3 A2 paste screen (`?board=A2`) | — | — | Part name, subtitle, placeholder and the A2 note on what to paste; tab title "EduBridge — A2 Quick Check". |
| `en-desktop-light/11-a2-too-short.png` | §9.11 too short | `B-A2-24-words` (boundary inputs) | — | "Not much to read yet", and all five rows say the scanned draft is still too short. |
| `en-desktop-light/07b-a2-celebration.png` | §9.7 all-green popup | `A2-F1_ceiling_full_plan` | — | All five checkpoints confirmed from the draft. The popup: the title "All confirmed!" and one sentence, the first of A2's all-green sentences: "All five checkpoints for your research plan are confirmed, and each one has words in your draft behind it." |
| `en-desktop-light/04-a2-f1-checklist.png` | §9.4 A2 scan, checklist (popup closed) | `A2-F1_ceiling_full_plan` | — | Five rows, status words and dots; the two sentences under the progress bar are there after the popup closes. |
| `en-desktop-light/07-a2-summary.png` | §9.7 A2 Summary | `A2-F1_ceiling_full_plan` | — | The two sentences at the top, then the all-green box. |
| `en-desktop-light/05a-a2-f32-checklist.png` | §9.5 A2 scan | `A2-F32_one_thing_to_find_out` | — | Row 1 "partly complete", its dot outline; start here: Research Questions. |
| `en-desktop-light/05b-a2-still-missing.png` | §9.5 first answer | `A2-FA09_q1-1_draft_one_answer_same` | — | Card: "Still missing: …", the note "Next, the same question comes up again.", the button "Answer this question again". |
| `en-desktop-light/05c-a2-same-question.png` | §9.5 answer again | — | — | Same question: yes; answer box empty: yes. |
| `en-desktop-light/05d-a2-second-answer.png` | §9.5 second answer | `A2-FA04_q1-1_one_thing` | — | No "Still missing"; the note "Next comes a different question about this checkpoint.", the button "Answer the next question". |
| `en-desktop-light/05e-a2-next-question.png` | §9.5 next card | — | — | A question not asked before: yes. |
| `en-desktop-light/06a-a2-one-dot-lit-row.png` | §9.6 one dot lit, row not confirmed | `A2-F32_one_thing_to_find_out` | Yes: in the real `/api/analyze` reply, the questions dot set to present (it came back uncertain, cause `model_uncertain`, dot absent, and the server had already sent the row's whole-unconfirmed sentence) | Row: "Research Questions Partly complete Confirmed from what you have written: two things to find out. The checkpoint as a whole isn't confirmed yet." |
| `en-desktop-light/06b-a2-third-answer.png` | §9.6 third answer with nothing new | `A2-FA09`, `A2-FA04`, `A2-FA10` (each the same one thing) | (state from 06a) | After the third answer the card no longer announces another question on this checkpoint. |
| `en-desktop-light/06c-a2-start-here-moved.png` | §9.6 start here moves | — | (state from 06a) | Start here: Secondary Research. |
| `en-desktop-light/06e-a2-all-parked.png` | §9.6 every open checkpoint stopped | `A2-FA55` (secondary) ×3, `A2-FA84` (priority) ×1 | (state from 06a) | The parked card comes up by itself. Priority was judged complete on its first answer here (see the observations), so secondary was the last open checkpoint to stop. |
| `en-desktop-light/06d-a2-parked-card.png` | §9.6 back to the stopped row | `A2-FA09`, `A2-FA04`, `A2-FA10` again, after a fresh scan | the same as 06a | Choosing the stopped row again shows the parked card ("Skip for now", "Go to Summary"). |
| `en-desktop-light/08-a2-teacher-chosen.png` | §9.8 a teacher chosen on A2 | — | — | Under the selector: "For this part, the check uses the official criteria only for now; this tool doesn't have teachers' requirements for this part yet." The selection chip, which carries the teacher's display name, is blacked out. |
| `en-desktop-light/10a-a2-after-lang-refresh.png` | §9.10 language switched, then reload | `F4_full_pass` (A1 draft), `A2-F1_ceiling_full_plan` (A2 draft) | — | Still on A2 (`?board=A2&lang=zh`), in Chinese; A2 draft kept: yes. |
| `en-desktop-light/10b-a1-draft-kept-zh.png` | §9.10 back to A1 from Chinese A2 | as 10a | — | A1 draft (saved in English) kept: yes; page in Chinese: yes. |
| `en-desktop-light/10c-a1-after-a2-start-over.png` | §9.10 Start over on A2 | as 10a | — | A2 draft was kept on the way back: yes; after Start over on A2, A1 draft kept: yes. |
| `en-phone-dark/01-a1-paste.png` | §9.1 A1 paste screen | — | — | Word for word the live site's A1 paste screen (production, `3858ded`, page text compared in the same language) plus one line: the part now being checked and the link to change it. |
| `en-phone-dark/02-board-switcher-open.png` | §9.2 part switcher open | — | — | Heading, the two parts (the current one marked `aria-current=page`), the note, and "stay on this part": five items. |
| `en-phone-dark/03-a2-paste.png` | §9.3 A2 paste screen (`?board=A2`) | — | — | Part name, subtitle, placeholder and the A2 note on what to paste; tab title "EduBridge — A2 Quick Check". |
| `en-phone-dark/11-a2-too-short.png` | §9.11 too short | `B-A2-24-words` (boundary inputs) | — | "Not much to read yet", and all five rows say the scanned draft is still too short. |
| `en-phone-dark/07b-a2-celebration.png` | §9.7 all-green popup | `A2-F1_ceiling_full_plan` | — | All five checkpoints confirmed from the draft. The popup: the title "All confirmed!" and one sentence, the first of A2's all-green sentences: "All five checkpoints for your research plan are confirmed, and each one has words in your draft behind it." |
| `en-phone-dark/04-a2-f1-checklist.png` | §9.4 A2 scan, checklist (popup closed) | `A2-F1_ceiling_full_plan` | — | Five rows, status words and dots; the two sentences under the progress bar are there after the popup closes. |
| `en-phone-dark/07-a2-summary.png` | §9.7 A2 Summary | `A2-F1_ceiling_full_plan` | — | The two sentences at the top, then the all-green box. |
| `en-phone-dark/05a-a2-f32-checklist.png` | §9.5 A2 scan | `A2-F32_one_thing_to_find_out` | — | Row 1 "partly complete", its dot outline; start here: Research Questions. |
| `en-phone-dark/05b-a2-still-missing.png` | §9.5 first answer | `A2-FA09_q1-1_draft_one_answer_same` | — | Card: "Still missing: …", the note "Next, the same question comes up again.", the button "Answer this question again". |
| `en-phone-dark/05c-a2-same-question.png` | §9.5 answer again | — | — | Same question: yes; answer box empty: yes. |
| `en-phone-dark/05d-a2-second-answer.png` | §9.5 second answer | `A2-FA04_q1-1_one_thing` | — | No "Still missing"; the note "Next comes a different question about this checkpoint.", the button "Answer the next question". |
| `en-phone-dark/05e-a2-next-question.png` | §9.5 next card | — | — | A question not asked before: yes. |
| `en-phone-dark/06a-a2-one-dot-lit-row.png` | §9.6 one dot lit, row not confirmed | `A2-F32_one_thing_to_find_out` | Yes: in the real `/api/analyze` reply, the questions dot set to present (it came back uncertain, cause `model_uncertain`, dot absent, and the server had already sent the row's whole-unconfirmed sentence) | Row: "Research Questions Partly complete Confirmed from what you have written: two things to find out. The checkpoint as a whole isn't confirmed yet." |
| `en-phone-dark/06b-a2-third-answer.png` | §9.6 third answer with nothing new | `A2-FA09`, `A2-FA04`, `A2-FA10` (each the same one thing) | (state from 06a) | After the third answer the card no longer announces another question on this checkpoint. |
| `en-phone-dark/06c-a2-start-here-moved.png` | §9.6 start here moves | — | (state from 06a) | Start here: Secondary Research. |
| `en-phone-dark/06e-a2-all-parked.png` | §9.6 every open checkpoint stopped | `A2-FA55` (secondary) ×3, `A2-FA84` (priority) ×3 | (state from 06a) | The parked card comes up by itself once secondary and priority have each stopped too. |
| `en-phone-dark/06d-a2-parked-card.png` | §9.6 back to the stopped row | `A2-FA09`, `A2-FA04`, `A2-FA10` again, after a fresh scan | the same as 06a | Choosing the stopped row again shows the parked card ("Skip for now", "Go to Summary"). |
| `en-phone-dark/08-a2-teacher-chosen.png` | §9.8 a teacher chosen on A2 | — | — | Under the selector: "For this part, the check uses the official criteria only for now; this tool doesn't have teachers' requirements for this part yet." The selection chip, which carries the teacher's display name, is blacked out. |
| `en-phone-dark/10a-a2-after-lang-refresh.png` | §9.10 language switched, then reload | `F4_full_pass` (A1 draft), `A2-F1_ceiling_full_plan` (A2 draft) | — | Still on A2 (`?board=A2&lang=zh`), in Chinese; A2 draft kept: yes. |
| `en-phone-dark/10b-a1-draft-kept-zh.png` | §9.10 back to A1 from Chinese A2 | as 10a | — | A1 draft (saved in English) kept: yes; page in Chinese: yes. |
| `en-phone-dark/10c-a1-after-a2-start-over.png` | §9.10 Start over on A2 | as 10a | — | A2 draft was kept on the way back: yes; after Start over on A2, A1 draft kept: yes. |
| `zh-desktop-dark/01-a1-paste.png` | §9.1 A1 paste screen | — | — | Word for word the live site's A1 paste screen (production, `3858ded`, page text compared in the same language) plus one line: the part now being checked and the link to change it. |
| `zh-desktop-dark/02-board-switcher-open.png` | §9.2 part switcher open | — | — | Heading, the two parts (the current one marked `aria-current=page`), the note, and "stay on this part": five items. |
| `zh-desktop-dark/03-a2-paste.png` | §9.3 A2 paste screen (`?board=A2`) | — | — | Part name, subtitle, placeholder and the A2 note on what to paste; tab title "EduBridge — A2 快速检查". |
| `zh-desktop-dark/11-a2-too-short.png` | §9.11 too short | `B-A2-24-words` (boundary inputs) | — | 「内容还不够读」, and all five rows say the scanned draft is still too short. |
| `zh-desktop-dark/07b-a2-celebration.png` | §9.7 all-green popup | `A2-F1_ceiling_full_plan` | — | All five checkpoints confirmed from the draft. The popup: the title "全部确认了！" and one sentence, the first of A2's all-green sentences: "研究计划的五个检查点都确认了，每一项在草稿里都有对应的话。" |
| `zh-desktop-dark/04-a2-f1-checklist.png` | §9.4 A2 scan, checklist (popup closed) | `A2-F1_ceiling_full_plan` | — | Five rows, status words and dots; the two sentences under the progress bar are there after the popup closes. |
| `zh-desktop-dark/07-a2-summary.png` | §9.7 A2 Summary | `A2-F1_ceiling_full_plan` | — | The two sentences at the top, then the all-green box. |
| `zh-desktop-dark/05a-a2-f32-checklist.png` | §9.5 A2 scan | `A2-F32_one_thing_to_find_out` | — | Row 1 "partly complete", its dot outline; start here: 要弄清什么问题. |
| `zh-desktop-dark/05b-a2-still-missing.png` | §9.5 first answer | `A2-FA111_zh_q1-1_one_thing` | — | Card: 「还差：……」, the note 「接下来还是这一题。」, the button 「再答这一题」. |
| `zh-desktop-dark/05c-a2-same-question.png` | §9.5 answer again | — | — | Same question: yes; answer box empty: yes. |
| `zh-desktop-dark/05d-a2-second-answer.png` | §9.5 second answer | `A2-FA04_q1-1_one_thing` | — | No 「还差」; the note 「接下来换一道这一格的题。」, the button 「回答下一个问题」. |
| `zh-desktop-dark/05e-a2-next-question.png` | §9.5 next card | — | — | A question not asked before: yes. |
| `zh-desktop-dark/06a-a2-one-dot-lit-row.png` | §9.6 one dot lit, row not confirmed | `A2-F32_one_thing_to_find_out` | Yes: in the real `/api/analyze` reply, the questions dot set to present (it came back uncertain, cause `model_uncertain`, dot absent, and the server had already sent the row's whole-unconfirmed sentence) | Row: "要弄清什么问题 完成了一部分 已从你写下的内容中确认：两件要弄清的事。这一格整体还没能确认。" |
| `zh-desktop-dark/06b-a2-third-answer.png` | §9.6 third answer with nothing new | `A2-FA09`, `A2-FA04`, `A2-FA10` (each the same one thing) | (state from 06a) | After the third answer the card no longer announces another question on this checkpoint. |
| `zh-desktop-dark/06c-a2-start-here-moved.png` | §9.6 start here moves | — | (state from 06a) | Start here: 查资料. |
| `zh-desktop-dark/06e-a2-all-parked.png` | §9.6 every open checkpoint stopped | `A2-FA55` (secondary) ×3, `A2-FA84` (priority) ×1 | (state from 06a) | The parked card comes up by itself. Priority was judged complete on its first answer here (see the observations), so secondary was the last open checkpoint to stop. |
| `zh-desktop-dark/06d-a2-parked-card.png` | §9.6 back to the stopped row | `A2-FA09`, `A2-FA04`, `A2-FA10` again, after a fresh scan | the same as 06a | Choosing the stopped row again shows the parked card ("Skip for now", "Go to Summary"). |
| `zh-desktop-dark/08-a2-teacher-chosen.png` | §9.8 a teacher chosen on A2 | — | — | Under the selector: 「这一部分暂时只按官方标准检查，本工具还没有收录老师在这一部分的要求。」 The selection chip, which carries the teacher's display name, is blacked out. |
| `zh-desktop-dark/10a-a2-after-lang-refresh.png` | §9.10 language switched, then reload | `F4_full_pass` (A1 draft), `A2-F1_ceiling_full_plan` (A2 draft) | — | Still on A2 (`?board=A2&lang=zh`), in Chinese; A2 draft kept: yes. |
| `zh-desktop-dark/10b-a1-draft-kept-zh.png` | §9.10 back to A1 from Chinese A2 | as 10a | — | A1 draft (saved in English) kept: yes; page in Chinese: yes. |
| `zh-desktop-dark/10c-a1-after-a2-start-over.png` | §9.10 Start over on A2 | as 10a | — | A2 draft was kept on the way back: yes; after Start over on A2, A1 draft kept: yes. |
| `zh-phone-light/01-a1-paste.png` | §9.1 A1 paste screen | — | — | Word for word the live site's A1 paste screen (production, `3858ded`, page text compared in the same language) plus one line: the part now being checked and the link to change it. |
| `zh-phone-light/02-board-switcher-open.png` | §9.2 part switcher open | — | — | Heading, the two parts (the current one marked `aria-current=page`), the note, and "stay on this part": five items. |
| `zh-phone-light/03-a2-paste.png` | §9.3 A2 paste screen (`?board=A2`) | — | — | Part name, subtitle, placeholder and the A2 note on what to paste; tab title "EduBridge — A2 快速检查". |
| `zh-phone-light/11-a2-too-short.png` | §9.11 too short | `B-A2-24-words` (boundary inputs) | — | 「内容还不够读」, and all five rows say the scanned draft is still too short. |
| `zh-phone-light/07b-a2-celebration.png` | §9.7 all-green popup | `A2-F1_ceiling_full_plan` | — | All five checkpoints confirmed from the draft. The popup: the title "全部确认了！" and one sentence, the first of A2's all-green sentences: "研究计划的五个检查点都确认了，每一项在草稿里都有对应的话。" |
| `zh-phone-light/04-a2-f1-checklist.png` | §9.4 A2 scan, checklist (popup closed) | `A2-F1_ceiling_full_plan` | — | Five rows, status words and dots; the two sentences under the progress bar are there after the popup closes. |
| `zh-phone-light/07-a2-summary.png` | §9.7 A2 Summary | `A2-F1_ceiling_full_plan` | — | The two sentences at the top, then the all-green box. |
| `zh-phone-light/05a-a2-f32-checklist.png` | §9.5 A2 scan | `A2-F32_one_thing_to_find_out` | — | Row 1 "partly complete", its dot outline; start here: 要弄清什么问题. |
| `zh-phone-light/05b-a2-still-missing.png` | §9.5 first answer | `A2-FA111_zh_q1-1_one_thing` | — | Card: 「还差：……」, the note 「接下来还是这一题。」, the button 「再答这一题」. |
| `zh-phone-light/05c-a2-same-question.png` | §9.5 answer again | — | — | Same question: yes; answer box empty: yes. |
| `zh-phone-light/05d-a2-second-answer.png` | §9.5 second answer | `A2-FA04_q1-1_one_thing` | — | No 「还差」; the note 「接下来换一道这一格的题。」, the button 「回答下一个问题」. |
| `zh-phone-light/05e-a2-next-question.png` | §9.5 next card | — | — | A question not asked before: yes. |
| `zh-phone-light/06a-a2-one-dot-lit-row.png` | §9.6 one dot lit, row not confirmed | `A2-F32_one_thing_to_find_out` | Yes: in the real `/api/analyze` reply, the questions dot set to present (it came back uncertain, cause `model_uncertain`, dot absent, and the server had already sent the row's whole-unconfirmed sentence) | Row: "要弄清什么问题 完成了一部分 已从你写下的内容中确认：两件要弄清的事。这一格整体还没能确认。" |
| `zh-phone-light/06b-a2-third-answer.png` | §9.6 third answer with nothing new | `A2-FA09`, `A2-FA04`, `A2-FA10` (each the same one thing) | (state from 06a) | After the third answer the card no longer announces another question on this checkpoint. |
| `zh-phone-light/06c-a2-start-here-moved.png` | §9.6 start here moves | — | (state from 06a) | Start here: 查资料. |
| `zh-phone-light/06e-a2-all-parked.png` | §9.6 every open checkpoint stopped | `A2-FA55` (secondary) ×3, `A2-FA84` (priority) ×3 | (state from 06a) | The parked card comes up by itself once secondary and priority have each stopped too. |
| `zh-phone-light/06d-a2-parked-card.png` | §9.6 back to the stopped row | `A2-FA09`, `A2-FA04`, `A2-FA10` again, after a fresh scan | the same as 06a | Choosing the stopped row again shows the parked card ("Skip for now", "Go to Summary"). |
| `zh-phone-light/08-a2-teacher-chosen.png` | §9.8 a teacher chosen on A2 | — | — | Under the selector: 「这一部分暂时只按官方标准检查，本工具还没有收录老师在这一部分的要求。」 The selection chip, which carries the teacher's display name, is blacked out. |
| `zh-phone-light/10a-a2-after-lang-refresh.png` | §9.10 language switched, then reload | `F4_full_pass` (A1 draft), `A2-F1_ceiling_full_plan` (A2 draft) | — | Still on A2 (`?board=A2&lang=zh`), in Chinese; A2 draft kept: yes. |
| `zh-phone-light/10b-a1-draft-kept-zh.png` | §9.10 back to A1 from Chinese A2 | as 10a | — | A1 draft (saved in English) kept: yes; page in Chinese: yes. |
| `zh-phone-light/10c-a1-after-a2-start-over.png` | §9.10 Start over on A2 | as 10a | — | A2 draft was kept on the way back: yes; after Start over on A2, A1 draft kept: yes. |
| `deg-en-desktop-light/09a-a1-degraded-scan.png` | §9.9 degraded: A1 scan | `F4_full_pass` | Server started with a key the API refuses (401 on every model call) | The site-wide banner; no row green (0 of 5). |
| `deg-en-desktop-light/09b-a1-degraded-answer.png` | §9.9 degraded: A1 answer | `FA-9_named_person_with_attribute` (A1 answer bank) | as 09a | The degraded sentence (`ui.revise.degraded_body`); no "still missing"; no hint call in the server log. |
| `deg-en-desktop-light/09c-a2-degraded-scan.png` | §9.9 degraded: A2 scan | `A2-F1_ceiling_full_plan` | as 09a | A2's own banner sentence; every row "This checkpoint couldn't be checked this time, so the 'Partly complete' on this row isn't a result."; no row green. |
| `deg-en-desktop-light/09d-a2-degraded-answer.png` | §9.9 degraded: A2 answer | `A2-FA04_q1-1_one_thing` | as 09a | The degraded sentence; no "still missing"; no hint call in the server log; dots unchanged. |
| `deg-zh-phone-dark/09a-a1-degraded-scan.png` | §9.9 degraded: A1 scan | `F4_full_pass` | Server started with a key the API refuses (401 on every model call) | The site-wide banner; no row green (0 of 5). |
| `deg-zh-phone-dark/09b-a1-degraded-answer.png` | §9.9 degraded: A1 answer | `FA-9_named_person_with_attribute` (A1 answer bank) | as 09a | The degraded sentence (`ui.revise.degraded_body`); no "still missing"; no hint call in the server log. |
| `deg-zh-phone-dark/09c-a2-degraded-scan.png` | §9.9 degraded: A2 scan | `A2-F1_ceiling_full_plan` | as 09a | A2's own banner sentence; every row 「这次没能检查这一格；这一行显示的「完成了一部分」不是判断结果。」; no row green. |
| `deg-zh-phone-dark/09d-a2-degraded-answer.png` | §9.9 degraded: A2 answer | `A2-FA04_q1-1_one_thing` | as 09a | The degraded sentence; no "still missing"; no hint call in the server log; dots unchanged. |

## Addendum 9 · the hint card, shot again

2026-10-18, on `7200002`. Addendum 9 changed the last sentence of the three "still missing" hint frames:
- **Was:** "Answer again, or put it in your draft." / 「再答一次，或者写进草稿。」
- **Now:** "Answer again, or put it in the research plan in your draft." / 「再答一次，或者写进草稿里的研究计划。」

Why it changed, where the change came from and its status are in `docs/a2_battles.md`, "Independent re-read (the content order's section 10) and addendum 9". In short:
- **Why.** The re-read's F1: the old sentence was false for a student who had already written the missing thing in the draft, outside the research plan.
- **Status.** Authorized to land, to be reviewed with the rest after launch (已授权落地、上线后统一审), not approved.

The `05b` shots in the four runs above were taken before the change and show the old sentence. As addendum 9 asks, only that state was shot again:
- §9.5's first answer, desktop 1280 × 900, light, in English and in Chinese;
- the same driver, exam texts and steps, from a cleared session, with real routes and the real model, on a dev server restarted after the change.

| image | state (§9 item) | exam text | simulated | conclusion |
|---|---|---|---|---|
| `addendum9/en-desktop-light-05b-a2-still-missing.png` | §9.5 first answer | `A2-FA09_q1-1_draft_one_answer_same` | — | Card: "Still missing: “another thing related to your product that you need to find out through research”. Answer again, or put it in the research plan in your draft.", the note "Next, the same question comes up again.", the button "Answer this question again". |
| `addendum9/zh-desktop-light-05b-a2-still-missing.png` | §9.5 first answer | `A2-FA111_zh_q1-1_one_thing` | — | Card: 「还差：「另一件和你的产品有关、要通过研究去弄清楚的事」。再答一次，或者写进草稿里的研究计划。」, the note 「接下来还是这一题。」, the button 「再答这一题」. |

**Conclusion.** In both languages the card ends with the new sentence. Nothing else on it moved, and nothing on the screen contradicts it: the draft has a research plan, which the checklist below quotes. The rest of §9.5 ran as before in both runs:
- the same question came back with an empty answer box;
- `A2-FA04_q1-1_one_thing`'s answer brought no hint and offered the next question;
- the next question was one not asked before.

Those screenshots were not kept.
