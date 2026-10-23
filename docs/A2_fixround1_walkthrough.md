# A2 fix round 1 · walkthrough (order section 7)

2026-10-23. Every scene was shot on the production build of `432c931`, after the round's last product change. That includes the three changes the closing review led to: the U9 follow-up (`a6bd65b`), U14's paste line withdrawn (`24af3ce`) and U15's check (`432c931`).

The degraded runs were shot earlier, on the production build of `ee259a6`. Since then, three things touched what a degraded run passes through, and none of them moves what it shows:
- J5 changed the question wording, which the degraded card shows the same way;
- U9 changed where the page scrolls, not what it says;
- U15's line belongs to the all-confirmed Summary, which a degraded scan never reaches.

**How each state was reached.** As the order's section 1 item 2 asks: a reducer-state snapshot injected into the tab's sessionStorage, the way `scripts/screenshots.mjs` does it, and no live model sampling.
- Each snapshot was built by the app's own code. A scan's raw reply, written out per checkpoint, went through the host's rules and merge (`runRules`, `mergeVerdicts`) and the view-model builder, then into the reducer (`SCAN_START`, `SCAN_OK`). That is how the replay test handles a battle's raw replies.
- The J1 scene uses battle JA's own raw reply for `A2-F3c_template_half_filled`, run 1, through the same host side.
- Answer turns (U17, U2a, U2b, U4, J5) went through the real `/api/answer` route, with the judge's reply (and, for J5, the hint's pick) queued in place of the model, and into the reducer.
- The text is exam text or test text written for this walkthrough, never a student's.
- The generator and the headless-Chrome driver (DevTools protocol) are manual tools kept outside the repository.

**Build.** The production build (`next build`, then `next start`), the same kind of build as the live site. The dev server's stylesheet had not picked up this round's new utility classes (`gap-x-2.5`, `gap-y-0.5`, `min-h-[37rem]`); the production build has all of them.

**Configurations.** Four runs, as the A2 walkthrough had: English desktop light, English phone dark, Chinese desktop dark, Chinese phone light. Desktop is 1280 × 900; phone is 390 × 844, with mobile emulation; device scale 1.

**Screenshots.** In `docs/screenshots/a2-fixround1/<run>/`. The four U12 shots show a teacher's display name and are kept outside the repository (`~/edubridge-staging/A2/fixround1/screenshots_local/`). No other shot chooses a teacher.

## Every screenshot (U items, J1, J5)

| image | item | state | conclusion |
|---|---|---|---|
| `01-u9-first-screen.png` | U9 | A2 page opened, nothing saved | First screen only. The title is on it; the page did not scroll (`scrollY` 0) in all four runs. |
| `02-u14-paste-tail.png` | U14, withdrawn | a constructed three-section Criterion A of 4,988 characters typed into the box | The shared line, as before this round: "Your paste went past 4,000 characters, so only the first 4,000 were scanned. Scan one section at a time to get a read on all of it." / 「粘贴内容超过了 4,000 字符，本次只扫描了前 4,000 个。分段扫描，才能把整篇都看一遍。」. The closing review found U14's line false as written: it said the paste "will be checked" only up to the cut, while the answer judge reads the whole draft. Under the architect's ruling (the order's section 9 item 3) it does not land; R19. |
| `03-u13-parts-note.png` | U13 | A2, part picker opened | Under the note: "For now this tool checks only A1, A2 of Criterion A." / 「本工具现在只查 Criterion A 的 A1、A2。」 |
| `04-u1-u16-checklist.png` | U1, U16 | three rows complete; the model reported one dot of Primary and one of Secondary absent | 3 of 5 complete. Every dot of a complete row is solid (U1); every dot carries its name in small text (U16); the open rows' dots are outlines with names. |
| `05-u16-summary-map.png` | U16 | the same state, Summary | The map's solid dots are the checklist's green. |
| `06-u3-open-only.png` | U3 | nothing answered, all five open | Under Summary: "Your draft as a map, and what is still open." / 「草稿的结构图，以及还没完成的部分。」 |
| `07-u3-open-only-summary.png` | U3 | the same, Summary | Under the draft box: "Edit your draft here, then scan again." / 「在这里改草稿，改完重新扫描。」; no Insert button on the page. |
| `08-u3-strong.png` | U3 | all five confirmed from the draft, nothing answered | Under Summary: "Your draft as a map." / 「草稿的结构图。」 |
| `09-u3-strong-summary.png` | U3 | the same, Summary | The all-clear headline, with its closing sentence as it is live (batch 11's and 11b's closing sentences were held, R25), and the no-answers hint. |
| `10-u5-zh-map.png` | U5 | a Chinese draft, one row complete, Summary | The map's Chinese quote is clipped at 24 characters with "…"; no sideways scroll (scroll width = viewport width in all four runs). |
| `11-u6-card.png` | U6 | the answer card | Chinese: 「这个检查点为什么重要：…」 (full-width colon) and 「回答里说清：① …」 (no space); English as before. |
| `12-u2a-summary.png` | U2a | two answers to Secondary Research; the second completed it with a quote from the first | The Summary lists the first answer, with "electronics shops' websites" highlighted; the second answer, which holds no quote and lit no part, is not listed. |
| `13-u15-zh-in-draft.png` | U15 | all five confirmed; a Chinese answer word for word in the English draft | Under the all-clear headline: "Part of your draft is still in Chinese. Write it in English yourself before you hand it in." / 「草稿里还有中文的回答，交之前记得自己把它写成英文。」 |
| `14-u17-miss-card.png` | U17 | Primary Research chosen out of turn, one answer ("Look it up online."), missed; the active checkpoint has moved back to Research Questions | Under the feedback: "Primary research is research you do yourself to get new information first-hand. Looking things up in what others have already put together is secondary research." / 「一手研究是你自己去做、亲自拿到新信息的研究；去查别人已经整理好的资料，算二手研究。」 |
| `15-u10-not-listed.png` | U10 | "My school isn't listed" chosen, panel reopened | Row: "Official criteria \| My school isn't listed", button "Change"; the option's circle is solid. |
| `16-u12-no-pack-tag.png` (outside the repository) | U12 | a school chosen, teacher list open | Under the teacher: "this part: official criteria only" / 「这一部分只按官方标准」; the "no teacher" entry has none. |
| `17-a1-card.png` | U6 on A1 | A1 answer card | 「这个检查点为什么重要：…」 and 「回答里说清：①…」 on A1 too (shared code). |
| `18-a1-summary.png` | U3 on A1 | A1 Summary, nothing answered | "Edit your draft here, then scan again." on A1 too. |
| `19-u4-all-done.png` | U4 | four checkpoints confirmed from the draft, the fifth from an answer | The all-done card: "Nothing left to answer · Every checkpoint is confirmed. Some were confirmed from your answers but not yet from your draft. Open the Summary, press “Insert into draft”, then press “Scan this draft again”." and the button "Go to Summary" / 「去总结」 on the card. |
| `20-u2b-summary.png` | U2b | Leo's path: a first answer ("Google") lit "where you will look it up", a second completed Secondary Research | Both answers are listed, each with Insert into draft and Copy. Under the first: "Confirmed when you sent this answer: where you will look it up." / 「发出这条回答时确认了：去哪类资料里查。」; the second carries the highlight. |
| `21-j1-template-rows.png` | J1 | battle JA's raw reply for the template exam, run 1: purpose and priority missing with `template_echo`, no cause | Each of the two rows says first what was not detected ("Nothing was detected about what the research answers will be used for in your design." / 「没检测到研究的答案拿来在设计里做什么。」; "This tool hasn't yet confirmed which research comes first or matters more." / 「本工具还没确认哪项先做、哪项更要紧。」), then the template line ("Wording from the template, the task sheet or the official criteria doesn't count for this checkpoint." / 「模板、任务单或官方标准里原有的字，不算这一格的内容。」). |
| `22-j5-w1-1-card.png` | J5 (English), W1 (Chinese) | Why You Need the Answer, the only open checkpoint, first question | "Your answer should include: what the answer will help you decide about your product (a size, an amount or a feature it needs), which option it will help you choose or drop, or which part of the problem it will help you solve. This is about what you'll use the answer for, not why you picked a way to do the research." Chinese: 「…（尺寸、数量，或者要有的功能）…」. |
| `23-j5-hint-miss.png` | J5 | the same, after a miss, the hint naming all three parts | "Still missing (any one will do): “what the answer will help you decide about your product (a size, an amount or a feature it needs)”, “which option it will help you choose or drop”, “which part of the problem it will help you solve”. Answer again, or put it in the research plan in your draft." Chinese from the same positions. |
| `24-j5-w1-2-card.png` | J5 | after a second miss, the next question (W1-2) | "Suppose you're halfway through designing your product and can't decide between a few options. If research helps you find something out, which option will that answer help you choose or drop?" and "Your answer should include: which option the answer will help you choose or drop." |
| `25-u15-two-answers.png` | U15, after the closing review | 小雨's path with a short English draft and two Chinese answers of 44 and 45 characters inserted, all five confirmed | The line shows under the all-clear headline in all four runs. Before `432c931` the two answers, counted in, pulled the draft under "mostly English" and the line did not show. |

## The closing review's U9 follow-up, measured

The closing review found that U9 scrolled only when the question changed inside a card that stayed on screen. After an answer, though, the result panel or the Summary takes the card's place, so the next question arrives in a card that has just mounted, and it never scrolled. The fix (`a6bd65b`) lets only the first focus after page load or a restored session stay put.

**How it was measured.** In headless Chrome on the production build, before and after, the page's own `focus` and `scrollIntoView` calls were logged, and the answer box's position was read after the student's click. Three viewports: desktop 1280 × 900, phone 390 × 844 and a short phone 390 × 560, the phones with touch emulation.

| scene | before (`43284be`) | after (`a6bd65b`) |
|---|---|---|
| A2 Summary: pick an open checkpoint on the map | desktop `focus(preventScroll)`; phones no call; short phone: the answer box above the screen (top −110) | desktop `focus()`; phones `scrollIntoView`; short phone: the box in view (top 0) |
| A2 miss card: Answer the next question | the same calls; short phone: the box below the screen (top 727 of 560) | the same as above; short phone: the box in view (465–560) |
| A1 Summary: pick an open checkpoint on the map | the same calls (shared card) | the same as above |
| A2 restored review screen, the card's first focus | — | desktop `focus(preventScroll)`; phones no call; page not scrolled |

**The same driver, clicking "Go to Summary" on the all-done card (U4)**, found the Summary closed before the click and open after it, in all three viewports. The unit test checks only the card's flag (registered, R32).

## No API key (CLAUDE.md; the order's section 1 item 7)

On 2026-10-23, after J1 (`ee259a6`, the production build of that commit), the production server was started with `ANTHROPIC_API_KEY` overridden in the process environment by a placeholder the API refuses, the way the A2 build's walkthrough did it.
- `.env.local` was not touched. The real key was never read or printed.
- The launch entry was temporary and was reverted.
- The server log: every scan call and every answer call came back `401 … invalid x-api-key`, retried once, then degraded (`[pipeline] layer2 failed, degrading to rules-only`; `[answer] adjudication failed, degrading`). There was no hint call: the log has no hint line. The log holds no key and no student text.

**Runs.** Two, as the A2 build had: English desktop light (1280 × 900) and Chinese phone dark (390 × 844, mobile emulation). A headless-Chrome driver kept outside the repository did a student's clicks on each board:
1. paste an exam text (`F4_full_pass` on A1, `A2-F1_ceiling_full_plan` on A2);
2. scan;
3. answer the first question with test text written for this walkthrough;
4. open the Summary.

The shots are in `docs/screenshots/a2-fixround1/deg-en-desktop-light/` and `deg-zh-phone-dark/`.

| image | board · step | conclusion |
|---|---|---|
| `01-a1-degraded-scan.png` | A1 · scan | A1's banner ("AI checking is unavailable right now" / 「AI 检查暂时不可用」). 0 of 5; every row partly complete; no row green. |
| `02-a1-degraded-answer.png` | A1 · answer | "Not confirmed yet: AI checking is unavailable right now, so this answer could not be confirmed either way. The checkpoint stays open; run the scan again later." / 「还没有确认」 and the same sentence in Chinese. No "still missing" line. 0 of 5 unchanged. |
| `03-a1-degraded-summary.png` | A1 · Summary | The banner. No answer listed (the answer was not confirmed). Under the draft box, the no-answers hint (U3). On the map every checkpoint dot is grey, none green; there are no part dots, since the degraded scan reports no parts. |
| `04-a2-degraded-scan.png` | A2 · scan | A2's own banner sentence. Every row: "This checkpoint couldn't be checked this time, so the “Partly complete” on this row isn't a result." / 「这次没能检查这一格；这一行显示的「完成了一部分」不是判断结果。」 0 of 5; no row green. |
| `05-a2-degraded-answer.png` | A2 · answer | The same degraded sentence as A1's. No "still missing" line. 0 of 5 unchanged. |
| `06-a2-degraded-summary.png` | A2 · Summary | The banner. No answer listed; the no-answers hint. The open list uses the Summary's "needs" lines. |

**Also checked by hand in the built-in browser,** on the same server:
- **J1 in degraded mode.** The template exam `A2-F3c_template_half_filled`, scanned from the Summary's draft box, shows A2's "couldn't be checked" sentence on every row and no template line: degraded rows carry the degraded cause, and J1 fires only on rows without one.
- **U6 and U7 in Chinese.** 「这个检查点为什么重要：…」 and 「回答里说清：① …」 on the degraded card; the tab title 「EduBridge — A2 快速检查」.

**Seen on the way, not changed (registered):** on A1 the degraded rows show uncertain sentences that assert absences rules-only mode never detected (R28), and the approved Chinese Summary line 「先补 {name}。」 carries a space between two Chinese words (R29).

## The six testers' paths, walked again

Each tester's path through what they hit, with exam text and test text only; never a sentence of the four real assignments.

**Kai** (English, phone; a video project; pasted his whole Criterion A).
- The paste screen keeps the shared line about the scan: `02-u14-paste-tail`. U14's line, which would have quoted where the scan stops, was withdrawn after the closing review (R19).
- The parts picker says only A1 and A2 are checked: `03-u13-parts-note`.
- The all-done card carries its own "Go to Summary" button: `19-u4-all-done`.
- Why You Need the Answer no longer says "(including sizes and amounts)"; it reads "(a size, an amount or a feature it needs)": `22-j5-w1-1-card`.
- Every dot has its name: `04-u1-u16-checklist`.
- **Not fixed this round:** an answer inserted past the 4,000th character still falls out on a re-scan (J3 withdrawn by addendum 1; R19).

**Leo** (English; answered Secondary Research twice; chose a teacher).
- Both answers are on the Summary, each with Insert into draft; the first says what it confirmed when he sent it: `20-u2b-summary`.
- A complete row no longer shows a hollow dot: `04-u1-u16-checklist`.
- "rule out" is gone from W1-1 and W1-2: `22-j5-w1-1-card`, `24-j5-w1-2-card`.
- The last sentence of W1-1's clause is plain: "This is about what you'll use the answer for, not why you picked a way to do the research.": `22-j5-w1-1-card`.
- Under his teacher's name, before choosing: "this part: official criteria only": `16-u12-no-pack-tag` (outside the repository).

**Amara** (English; inserted an answer and re-scanned; read the template line as an accusation).
- The title is on the first screen: `01-u9-first-screen`.
- A complete row's dot is solid: `04-u1-u16-checklist`.
- "My school isn't listed" now shows in the row and stays chosen: `15-u10-not-listed`.
- A template row says the real gap first, then the template line: `21-j1-template-rows`.
- The dots are named: `04`, `05`.

**Sophie** (English; answered nothing; switched A1 → A2; chose a teacher).
- With nothing answered, the Summary's lines say only what is there: `06`, `07`, and on a strong draft `08`, `09`.
- The switch back to A2 shows a placeholder, not an empty paste screen, until the saved session is read (U8; below).
- Under the teacher: `16-u12-no-pack-tag`. The parts picker: `03-u13-parts-note`.
- **Not fixed this round:** the photo-caption line at the end of her draft gets no word (U11 not done by addendum 1; R20); a strong draft goes all green with no question asked (R7, his to decide).

**小雨** (Chinese interface).
- The map's long Chinese quote is clipped, with no sideways scroll: `10-u5-zh-map`.
- The tab title follows the language (U7; below).
- A Chinese answer inside an English draft is flagged under the all-clear headline: `13-u15-zh-in-draft`. So are two answers in a short draft: `25-u15-two-answers`.
- The dots' Chinese names: `04` in the Chinese runs.
- The Chinese clause rows of W1 (「…（尺寸、数量，或者要有的功能）」): `22-j5-w1-1-card` in the Chinese runs.
- The full-width colon and no space after 「回答里说清：」: `11-u6-card`.

**Omar** (English; answered "look it up on a website", "search, watch videos" under Primary Research; a mind map line).
- The miss card now says what primary and secondary research are: `14-u17-miss-card`.
- A template row says the real gap first: `21-j1-template-rows`.
- "My school isn't listed": `15-u10-not-listed`.
- W1-1's clause without "(including sizes and amounts)": `22-j5-w1-1-card`.
- **Not fixed this round:** the mind-map line gets no word (U11 not done; R20); the primary/secondary labels in his table are not checked against what each row does (R13, his to decide). Why his two answers got no "still missing" hint is in the closing report, section 11.

## Checked outside the screenshots
- **U7**: the tab title follows the language switch on A2 ("EduBridge — A2 Quick Check" / 「EduBridge — A2 快速检查」), logged from `document.title` in each run; A1 keeps its English title (only a board with a Chinese title switches).
- **U8**: the served HTML of `/?board=A2` has the placeholder and no paste box; with nothing saved the paste box appears after mount; a whole-page switch A2 → A1 → A2 restores the saved review screen (dev server, 2026-10-23; `test/first-frame.test.ts`).
