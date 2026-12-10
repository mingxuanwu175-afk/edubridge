# Changelog

## 2026-12-09 · 十Skill复核纯UI收口（本地验收完成，待独立预览）

保原P5五次时整理主蓝，统一指针按压/键盘即时/fine-hover，并以真实锚点原点和可中断退出展示收口菜单、浮层与导览。并修正320英文选择器、长承诺色对、讲解末端重复强调及未改稿重试的误导提示。业务/判断/题文/数据保持；统一验收通道已完成本地离线门和八项实页核验。原consistency的合同冲突/测量边界逐项留FAIL记录，不称全绿；本轮未调用真实模型、未上线。

All notable changes to the EduBridge demo. Dates are 2026, timezone Asia/Singapore.

## Unreleased (post-★2 product-owner rulings)

### Route and workspace refresh (2026-12-07; candidate pending browser acceptance)

- Keep the A–D route and the earlier functional repairs; remove the rejected UI16 shell from this candidate.
- Put the draft at the start of the checking workspace and the current question beside a compact checklist. Keep the integrity promise visible and the complete notice available.
- Let route details take their own height. Associate official and teacher answer fields with their own question and requirements; keep skip-dialog focus and preserve unsent text on cancellation.
- Retain the actual answer feedback next to its checkpoint. Add optional guided practice with separate browser sessions, caches and crash recovery, without reading the normal teacher choice or recording normal usage.
- Name unprocessed picture pages and link to the relevant picture picker. Display picture evidence limits from the scan whitelist; update the six B2/B4/D1 templates and their matching explanations.
- Give each entry accurate bilingual metadata and a real share image. Keep misconception anchors during language changes and peer fragments in the browser.
- Local offline checks, build and interaction evidence are recorded separately. Real candidate model checks, physical-device checks, screen-reader audio and external share-channel behavior are not asserted by this entry. Production remains on the previously restored deployment until the required browser acceptance.

### Fix round after the third 2026-12-04 persona run (D3, A3, A2)

Ledger: docs/fixround_persona1204c_ledger.md

- After a confirmed answer the button says "Answer the next question" when one is waiting; "Start here" stands over the first question only.
- The Summary opens from its top; after "Insert into draft" the scan button is on screen; Start over sits apart from the Summary button.
- When every checkpoint is green and some came from answers, a line over the checklist says to put those answers into the draft before handing it in.
- The whole-portfolio page says "Checked." when its run is finished; A1's tab title follows the page's language.
- A1, "what goes wrong": a draft that says it in plain words ("the sauce leaks into the rice") is no longer ruled out before the check reads it. A second word list can only stop that ruling-out; it confirms nothing by itself.
- A3, analysis: when both parts of the checkpoint are found and it still is not confirmed, the next question now goes to the part asked about least, so the questions about the conclusion are reached instead of three questions about product parts in a row. A3 only.

### Answer-reds round (2026-12-04)

Ledger: docs/fixround_answer_reds_1204_ledger.md

- Answers: on "why this design" (B3), an answer that never writes out what the requirement is no longer gets confirmed; on "efficient use of time and resources" (C1), an answer that names an arrangement and never says what it saves no longer gets confirmed. Both checks can only take a confirmation away.
- Answers: when the check called an answer complete without quoting anything and without finding every part, the card used to say a quoted sentence couldn't be found. It now gives the plain not-confirmed line and the hint.
- Exam set: seven cells whose expectation had two readings are now either-way or recorded; eight new positive controls.
- A3 answers: an answer that names a part of an existing product and says nothing of what the student will do with it no longer gets confirmed (the same kind of check as on B3 and C1).
- A3 answers: the check is now shown only the product-analysis part of a pasted draft, so a product named in another part (the need, the brief) is no longer counted towards the two products.

### Fix round after the second 2026-12-04 persona run (pictures, layout)

Ledger: docs/fixround_persona1204b_ledger.md

- Answers: saying "it's in the picture" once no longer puts the screenshot line on every typed answer after it. The line now needs a picture or attachment word in the answer just written, or in the answer the quote came from.
- B2: the line over the box and the explain page now say that ticked pictures are checked and that words written on them can count; on B2, B4 and D1 the legend says a mark can come from a ticked picture.
- Slide layout: the result stays on the whole-portfolio page after the parts are checked and after the page is opened again.
- Slide layout: the background of a deck made from PowerPoint's own blank template is now worked out, so light text on it is reported; where a background can't be worked out, the result says on which slides contrast wasn't checked.
- Slide layout: a small-text line now shows the first words of the text it is about.
- Whole portfolio: the unread pictures' slides are named; a page with only a heading and a picture, followed by a page with its own heading, is now its part's own section and says why it has no words.

### Copy batches 18 and 19 (2026-12-04)

- When both halves of a checkpoint were found and the checkpoint as a whole wasn't confirmed, the line now says what the checkpoint needs, on D4 and on 12 checkpoints of A2, A3, A4, B1, B3, B4, C1 and C4. Wording only: when the line shows is unchanged.

### Fix round after the 2026-12-04 persona test

Ledger: docs/fixround_persona1204_ledger.md

- Whole portfolio: a heading the tool doesn't know ("Testing") now starts its own section instead of being folded into the one above; the student picks its part if the sort can't.
- Whole portfolio: checking the parts again leaves a part alone when its text hasn't changed, so answers given on that part are kept.
- The walkthrough on each explain page now plays every block of the page, command terms and all the "doesn't count" entries included.
- Phone: no blank bars at the top of a part's page before a scan; Start over sits apart from the main button on the whole-portfolio page.

### Section 7 close-out (2026-12-04)

Ledger: docs/fixround_s7_1204_ledger.md

- An error in the check page itself now shows the "something broke" screen instead of a white page. A crash while a saved session was being restored used to wipe the saved draft; the draft now stays.
- When the check says a checkpoint is there but quotes no sentence, the row says exactly that, instead of saying a quoted sentence wasn't found. The status is the same as before.
- Slide layout: a font or colour used on more than five slides now says how many more.
- Quote marks around excerpts come from the copy files; the characters are unchanged.
- Nine of the order's sixteen items were already fixed and live since 2026-11-05; the register is closed for them.

### Fix round after the 2026-11-27 persona test

Ledger: docs/fixround_persona1127_ledger.md

- With a teacher whose requirements are checked from answers only (the G10 teacher on C1 and D1), scanning again no longer wipes the blue ticks the student's answers earned. A line says so, and the lines that told the student to put it in the draft are replaced there.
- All green no longer pops a trophy and "All confirmed!". The page shows one line: the board's own sentence, then that the tool can't judge how well or how deeply it's written (the product owner's ruling).
- Phone: the whole-portfolio sort result no longer zooms in and cuts off the right edge (its dropdowns were under 16px).
- The whole-portfolio page names C2, C3 and C5 as the home page does. Home nodes show each part's short name. The explain page ends with a Start button.

### Fix round R35-R53 (2026-11-27)

Ledger: docs/fixround_r35_r53_ledger.md

- The crash screen's button now only reloads the page; the draft, answers and choices stay. A second button to clear this browser's records appears only if the reloaded page breaks again straight away (R50).
- A heading on its own line followed by tabs no longer reads as a label written alone in a table (R53).
- On the teacher part of the Summary, the line about a Chinese answer in an English draft no longer disappears once a few Chinese answers have been inserted (R38).
- Slide layout: one slide reads "slide 6", one more past the list reads "1 more slide" (English only).
- The separators in the since-last-scan strip come from the copy files; the characters are unchanged (R35).
- Checked and closed without a change: R49, R51 and R52 were fixed and live since 2026-11-12, R20 since A2 fix round 2; the teacher route's demo branch (R36) is in use and stays. No judgment changed: every live board's prompts and schemas are byte-identical, and the four recordings are byte-identical.

### Several photos as evidence, ready for the C boards (2026-11-26)

- A board can now say that one checkpoint needs several photos: a tick then stands on all the photos it cites. Each photo must be one that was sent, cited once, with a line on what it shows (never shown), and at least the number the board asks for; otherwise the row stays not confirmed. Up to 10 photos on such a board.
- On such a board, an answer can also attach up to 3 photos, and these count as evidence together with the photos already sent with the scan.
- No live board uses this yet: B2, B4 and D1 send exactly what they sent before (checked byte for byte). The C photo boards stay off until real photos arrive.

### G10 teacher requirements on C1 and D1 (2026-11-26)

- For the G10 reverse-engineering teacher, C1 and D1 now show the teacher's requirements. They are confirmed from the student's answers to the teacher questions only; a pasted draft lights no blue tick there (every false blue tick in three earlier battles came from checking drafts). A3 and G9 unchanged.
- Answer battle 5: no false blue tick, every expected answer met (12/12, 6/6). On the answer path a quote that lists several tests counts each one; C1's material requirement names the materials in Chinese too.

### Ask a classmate (2026-11-26)

Walkthrough: docs/PEER_walkthrough.md

- **A link for a classmate (F18):** after a scan, "Send to a classmate" makes a link to this part's checkpoints (and, if the student ticks it, the draft). The classmate picks "I found it" or "I couldn't find it" for each checkpoint; "I found it" with a draft takes words selected in that draft. There is no box to write in, and the classmate never sees this tool's checks. The reply is another link; pasted on the board page, it shows the picks and the quoted words, each found again in the author's current draft (words that are not there are never shown).
- Everything travels in the link after `#`, which never reaches the server: nothing is stored, no request is made, the footer stays true. The checklist, progress and "can I submit" never change. A community wall is not done (no accounts, no one to moderate): registered for V3.
- Judgment unchanged: no prompt, schema of judgment, merge, cache key, route or judgment content moved.

### Explain pages: a walkthrough (2026-11-26)

Screenshots and checks: docs/explain_anim_walkthrough/

- **"Watch the walkthrough"** on every explain page plays that page's own text one scene at a time: what the part asks you to do, each thing to write (the current one marked in the list), and the first three "doesn't count" entries, each in two beats (the quote, then struck through with a stamp and the reason). Nothing is written for it: every word is the page's or a fixed key. No tick, no green, no count, no progress bar; it reads no draft and calls no route.
- Next, Back, Play from the start and Close at any moment. Under reduced motion nothing moves on its own and nothing animates; Next goes on.
- Played in the browser; no video file. Judgment unchanged: no prompt, schema, merge, cache key or judgment content moved.

### A new look for the whole site (2026-11-26)

Screenshots and checks: docs/restyle_walkthrough/

- **One set of design tokens** in `app/globals.css`, light and dark, and components use only them. Thick rounded cards, buttons with a deeper bottom edge that sink 2px when pressed (not under reduced motion), a 3px focus ring on everything focusable.
- **Colour has one job each:** green and yellow mark a checkpoint's status and nothing else; the four parts are blue, purple, rose and teal; the main button is blue. A test checks every text and background pair at 4.5:1 (3:1 for large text), light and dark.
- **Nunito**, self-hosted through next/font: a student's browser sends nothing to Google. Chinese falls back to the system fonts.
- **Home page as a path:** three columns on a wide screen (navigation, the path, the resume and portfolio cards), two and then one as the screen narrows. Each part has a banner that sticks to the top; each board is a round node stepping left and right; pressing a node opens a small pop-up with its progress and its link. The stop to pick up at carries a progress ring and a bubble with its action. Every word is an existing one.
- **Board pages:** a segmented bar at the top, one segment per checkpoint, coloured as its row (hidden from screen readers; the checklist says it). Status marks are 20px.
- Nothing about judging changed: no prompt, schema, merge, cache key, content file, route or storage key moved; recordings and prompt pins are byte for byte the same.

### Slide layout (2026-11-26)

- **Measuring a deck's layout (F15, PRD 4.7):** where a board takes a .pptx, and on /portfolio, a button measures the chosen deck in the browser: text under 12 pt, low contrast (WCAG 2.2), text boxes running off the slide or on top of each other, picture-only slides with no title, many fonts, many text colours, crowded slides, long bullet lists, slides with many text boxes. It says what it measured, on which slide and why it can make reading harder; it never says how to change it. Values the file doesn't state, colours with transforms and text on pictures are not judged. Icons are not done: choosing an icon is choosing content.
- No model, no request, no new route; nothing stored. `lib/pptx.ts`, the judgment code, prompts, recordings and prompt pins are byte for byte unchanged, so no battle (the inertness argument, written down; the next judgment change runs its baseline first).

### Pictures on B4 and D1 (2026-11-26)

- **B4:** a planning drawing, cutting list or materials list with the materials and tools written on it can confirm "What You Need to Make It"; a drawing with only views and dimensions cannot (the drawing itself is still not judged).
- **D1:** a photo or screenshot of a testing table can confirm "How You'll Test" and "What You'll Record"; "What Each Test Checks" still needs the typed text.
- A picture refused because its slide belongs to another part, or because this checkpoint can only be confirmed from typed text, now gets a sentence that is true of a picture. Picture exams 13/13 and 36/36, no false green. With no pictures, both boards send the model exactly what they sent before.

### Pictures on B2; what may be hard to read (2026-11-26)

- **Pictures with the text (F11), B2 first:** a student can tick pictures from their slides, paste a screenshot or add a photo; ticked pictures go to the AI with the text, and a picture alone can confirm "ideas" or "features". The evidence line under such a row is written by the tool ("Evidence: picture 2 on slide 3"); the model returns only a picture number. Pictures stay in page memory, are re-encoded in the browser (no EXIF), and the page says they are sent to an AI. Every other board, and B2 with no pictures, sends the model exactly what it sent before (pinned byte for byte). B2 picture exam 39/39, no false green.
- **What may be hard to read (F14):** a button on the summary page shows where the draft may be hard to read and why (six fixed kinds); it never offers a better sentence. One separate model call that returns only places and categories; every word shown is a fixed line, a checkpoint name or the draft's own words. Evaluation 17 × 3: six gates held, no false positive.

### A short draft gets one question; progress as a picture (2026-11-26)

Screenshots: docs/f8_f10_walkthrough/

- **A draft too short to check (PRD 4.3):** instead of the usual question card, one question: the first question of the board's root checkpoint, the one the view model already picks. The answer goes at the end of the draft, word for word, and the whole draft is scanned again; it never goes to the answer judge. If the draft is still short, no second question, only "revise your draft". The threshold is each board's existing one (25).
- **Save progress as a picture (PRD 4.4):** a board page saves its checklist (checkpoint names, ticks and boxes, its own count line, "green is this tool's judgment, not your teacher's"); the home page saves every part scanned in this browser, each with its own count and never a total. Drawn in the browser, nothing sent. No picture for a short or degraded result.
- A line by the .pptx picker and on the portfolio page: a file handed in on ManageBac can be chosen once downloaded.
- Judgment unchanged: no prompt, schema of judgment, merge or cache key moved; recordings, replays and prompt pins byte for byte the same. The short draft's first answer used to go to the answer judge and now goes through the scan: a flow change, not a judgment change.

### The summary page's teacher view (2026-11-26)

Screenshots: docs/submit_reader_walkthrough/

- **One line per part not complete yet (PRD 4.6):** under each open row of the summary page, what a teacher reading the work may make of that part, always as a condition ("A teacher reading this may …, if …" / 「老师读的时候，要是……，可能会……」). Never on a complete row, never on a degraded scan. 40 checkpoints, both languages, in each board's feedback pack (`submit_reader`).
- The explain pages' resource titles drop the UK stage labels ("KS4, Y11"); links unchanged.

### Explain pages, misconceptions, templates and resources (2026-11-26)

Walkthrough screenshots: docs/explain_walkthrough/

**What changed:**
- **/explain?board=<id>, one page per part (all 17, A1 to D4):** what the part asks, command terms, what to write (what to show, on the three parts this tool doesn't check), why it doesn't count, a closing line; then the misconceptions that name the part, the part's template, and its letter's resources. An unknown board goes home.
- **/explain/misconceptions:** 14 common beliefs, each with why it doesn't hold, how the part really works, and a counts / doesn't-count pair; every card has an anchor.
- **Templates:** 34 one-slide .pptx files (17 parts, Chinese and English) in public/templates, built by scripts/build-templates.mjs (pptxgenjs 4.0.1, a pinned devDependency; the site adds nothing at runtime). Headings and hints only, no example content.
- **Ways in:** a "What it asks" link on every home row (the unchecked three included), "Common misconceptions" under the home title, "What this part asks" in every board page's picker line.
- Content in content/explain (sources not landed), zod schemas, an explain copy block; all of it passes the red lines, round-4 rules and each board's own blocklist. Judgment unchanged.

### Fix round R55-R61 (2026-11-26)

Ledger: docs/CD_battles.md (fix round entry)

**What changed:**
- **A refused quote now says so (R55, display):** when the host refuses a quote whose dots the judge lit, the row and the answer card show the true reason instead of "both parts were confirmed".
- **The still-missing hint after a change of question (R57):** one line tells the hint call that earlier answers under another question count; calls with no change of question are byte for byte as before.
- **A4 analysis (R59):** a findings quote the section gate refused now vetoes a satisfied analysis, and the vetoed row's lit dot goes to unclear.
- **New question stems:** B3 chosen q02 and selection q05, C1 efficiency q01, D4 reason q01 (no longer presuppose half the answer or invite a reply the system must refuse).
- **Tried and withdrawn:** the A4 findings dot rename (R58) and a sentence in B3's answer rule 6.
- Exams: B3 FA48-FA51, A4 FA07b, D2 FA57 added; a few fixtures with a second reading made record only. Runners for A2-A4 take BATTLE_RUNS.

### Anonymous usage statistics (2026-11-26)

Walkthrough: docs/STATS_walkthrough.md

**What changed:**
- **Behaviour only, no text:** six events (visit, scan done, answer sent, summary opened, portfolio run, active minute), each with a random browser id, a session id, a board and one small number, plus the server's time. A strict schema drops any event with another field. No draft, answer, file name, address or browser string is recorded.
- **New:** `POST /api/event` (always 204; 120 a minute per address, the address held in memory only), `GET /api/stats` (key in the Authorization header; 404 otherwise), `UsageEvent` schemas, the pinned dependency `@upstash/redis` 1.41.1. Events are kept 180 days.
- **One random id in localStorage** (`edubridge.anon.v1`), the only thing kept there; the footer says what is recorded (words land now, reviewed after go-live).
- The home page footer carries the same sentence. The database is shared with another project, so the app connects only with `EDUBRIDGE_REDIS_REST_URL`/`_TOKEN`, the token of an ACL user limited to `edubridge:*` keys and RPUSH, EXPIRE, LRANGE.
- Without a store configured nothing is written and the pages behave as before. Judgment recordings, replay and prompt-dump pins unchanged; no battle.

### Home page: every part on one page (2026-11-22)

Walkthrough: docs/HOME_walkthrough.md

**What changed:**
- **`/` is now the home page** (and `/?board=` with an id the registry does not know): one row per part, A to D in four groups, one square per checkpoint (green confirmed, yellow not confirmed yet, empty box not found, grey not checked yet), read from this browser's own sessions. A1's own address is `/?board=A1`; A1's session key is unchanged, so an open A1 tab keeps its draft.
- **"Pick up where you left off":** `saveSession` also stores the id of the board saved last (`edubridge.lastboard.v1`, id only, only once the board holds a scan). The card shows when that board still has checkpoints not confirmed.
- **Only a board's own count is shown, in the board page's own sentence** (architect ruling, DESIGN_LAWS §七): no total across boards, no per-group count, nothing for a board nobody has scanned. C ii, C iii and C v are grey rows with a reason.
- **"All parts" link** on every board page (beside "Check a different part") and on /portfolio. The whole-portfolio card on the home page links to /portfolio.
- `UiCopySchema` gains a `home` block (words land now, reviewed after go-live).
- Tests changed: test/boards.test.ts (pickBoard returns null when no board is named, A1's href carries `board`, new home href), test/board-chrome.test.ts (the metadata for `/` is the home page's), test/sessions.test.ts untouched but the crash restart now also clears the last-board key. Judgment recordings, replay and prompt-dump pins are byte for byte unchanged; no battle (nothing in prompts, merge, schemas of judgment, cache keys, content packs or fixtures moved).

### Check your whole portfolio (2026-11-22)

Walkthrough: docs/PORTFOLIO_walkthrough.md

**What changed:**
- **A new page, /portfolio:** choose a .pptx or paste the whole text; each page is put under the part it belongs to by the student's own headings (a heading decides its page and the pages after it), the few it cannot place go to one small model call (first lines only, current model, effort low), the student checks and changes the table, and one click scans every registered part.
- **A part's scan is the board's own scan:** the same request body (pinned byte for byte), written into that part's session, so opening the part shows its result and questions. At most four scans run at once.
- **New route and schemas:** `/api/portfolio-sort`, `PortfolioSort*` and `PortfolioFile` schemas, a `portfolio` copy block (words land now, reviewed after go-live), and a link "Check your whole portfolio" on every board's page.
- **Refactor, behaviour unchanged:** the scan request body and the cached-or-fetched scan moved out of `useQuickCheck.scan` into `scanRequestBody` and `requestScan`. It touches the scan path, so by the inertness rule this is written down: no judgment, prompt, schema or cache key changed.
- `lib/pptx.ts` now also reads each slide's title placeholder (the single-board picker does not use it).

### B, C and D: ten boards live (2026-11-22)

Ledgers: docs/B_battles.md, docs/CD_battles.md

**What changed:**
- **Ten boards are live:** B1-B4 (specification, ideas, final design, planning drawings), C1 and C4 (plan, changes), D1-D4 (testing, evaluation, improvements, impact); C ii, C iii and C v carry a static "not checked here" note.
- **Host rules:** `satisfied_needs_present_dots` and `anchor_veto` (B1) on the answer path; C1 `missing_needs_absent_dots` (a missing the model contradicts with its own present dot is raised to uncertain); a reason code written as `<checkpoint>:<code>` is accepted when the prefix is its own checkpoint (D2 and A3 replies).
- Each criterion is counted on its own in the "which parts are checked" note.

**Registered:** R60 (dots and status contradict, toward less) and R61 (intermittent false greens the definition already excludes), full lists in docs/CD_battles.md. D4's `anchor_veto` was measured and not declared: it would also veto three positive controls.

### A4 · DESIGN BRIEF: the fourth board, and Criterion A is whole (2026-11-21)

Ledger: docs/A4_battles.md

**Sources.** The architect's A3/A4 order v1, section 2, and the A4 build from the staging area. **Release:** the six consents the product owner ticked in the builder's chat on 2026-11-12, and his typed decision on 2026-11-21: 「A4 那两条规则（没有发现时分析不给完成；没提截图就不给截图原因）我同意；"一条发现当两条"那类偶发假绿先登记，A4 照现状上线。」

**What changed:**
- **A4 is live**: three checkpoints (Research Findings, What It Means for Your Design, How You'll Solve the Problem), four dots, 12 questions, a 20,000-character scan, the .pptx reader and the board's own "still missing" frames (A3's fields, no schema change). All four parts of Criterion A are now registered, so the line saying only some parts are live leaves every page. "Design Brief" is allowed in student-visible words on A4 only.
- **Two host rules, declared by A4 only:** a complete analysis needs findings that hold something (`anchor_veto`; scan path lowers to uncertain, answer path vetoes), and the screenshot reason needs a picture or attachment word in the answers (`answer_artifact_words`). Both were measured on the battle records before landing and change nothing on A1-A3. The findings dot is labelled "a specific finding from research".
- All A4 student-visible words are authorised to land and reviewed after go-live, not approved.

**Battles.** Scan: three fires and a confirmation battle; the last left F9.findings (2 of 9 runs) and F11.analysis (1 of 9) broken, and the product owner ruled go-live with them registered. Boundary: every gate on 33 observations. Answer: fire 1 broke widely; fire 2 held every gate except FA07, the registered known false green, and fixed the false greens the two rules target. The architect's first structural fix (dot notes in the scan prompt) was withdrawn because CLAUDE.md bans it on measured evidence (2026-08-08).

**Registered:** R58 (the findings row can pass one finding as two; scan F9, answer FA07), R59 (a brief's "so …" read as analysis when the section holds no finding; scan F11), and R57 from A3. Next round first: R58 and R59.

### A3 · EXISTING PRODUCTS: the third board, a .pptx reader, and five battles (2026-11-13)

Ledger: docs/A3_battles.md

**Sources.** The architect's A3/A4 order v1; the content pack, exams and .pptx spec from the staging build. **Release:** the product owner ticked all six consents in the builder's chat on 2026-11-12 (start; words land first and are reviewed after go-live; judgment content; four zod changes plus `fflate@0.8.2`; go live when every gate holds; the architect rules on a broken gate). Two further consents, typed by him in that chat: the present-dots rule on the scan path (2026-11-12) and on the answer path (2026-11-13).

**What changed:**
- **A3 is live**: four checkpoints (Existing Products, Main Features, Analysis, Inspiration for Your Design), five dots, 15 questions; a scan reads up to 20,000 characters. Three board lines show under the progress bar and atop the Summary, the third one new: the official criteria ask for more than one product, so a task that asks for one should not read the unlit rows as missed.
- **A .pptx reader on A3 only** (`input_pptx`): the file is read in the browser and never uploaded; the student ticks slides (none ticked at first) and their text goes into the box; tables come out row by row, tab-separated; pictures are counted and named as unread; old .ppt, locked, broken or empty files get a named message.
- **The "still missing" box speaks the board's own words** on A3 (it ends on the product analysis, not the research plan); A1 and A2 keep the shared frames.
- **A new judgment rule, A3 only:** where the model reports one of a row's own dots as not seen, it may not call the row complete (`judgment_rules.satisfied_needs_present_dots`; scan path → uncertain, answer path → missing with no cause). The dots still decide nothing else.
- **Words:** A3's products confirmation and dot label no longer assert a name (an unnamed but real product may pass). All A3 student-visible words are authorised to land and reviewed after go-live, not approved.

**Battles** (all transcribed from persisted gates). Scan: fire 1 broke hard gates (F32, F33, F34, F13b, F26), fire 2 broke F34 and F31, fire 3 broke F31.analysis once; the architect ruled each (a host rule, two definition edits, widened declared sets, the confirmation copy), and a confirmation battle declared in advance held every gate: 195, 195, 195 of 196. Boundary: every gate on 33 observations. Answer: fire 1 broke widely and exposed a defect in the copied tripwire check; fire 2 broke FA44, FA75, FA91; fire 3 held every gate on 282 observations. A1 and A2 recordings, replays and prompt pins never changed.

**Registered:** R55 (A1 F15, from fix round 3), R56 (A3 analysis, one effect plus a value conclusion, 1/9), R57 (the shared hint prompt sometimes forgets an earlier answer after a switch).

### A2 FIX ROUND 2: whole Criterion A pastes, and what the walk found (2026-11-05)

Ledger: docs/A2_fixround2_battles.md

**Sources.** The architect's order `docs/A2_fixround2_order.md` (second version) and V12. Closing report: `docs/A2_fixround2_closing_report.md`.

**Release.** The product owner typed each step in the builder's chat: on 2026-10-26, about 02:07, the release with five consents; on 2026-11-05, 18:36, V12 and his ruling on JL's A2 scan; then 「修」 and 「全过就上线」.

**What changed:**
- **A2's scan limit is now 20,000 characters** (L); A1 stays at 4,000. A board may declare its own cap in its pack. Twelve new scan exams; the 20,001-character boundary input.
- **A quote outside the research plan no longer completes a checkpoint** (JM, R34): a deterministic gate in the merge, declared in the pack (`judgment_rules.section_gate`), new cause `outside_own_section`, new line in batch 13. Found by the one real-model walk: with an answer inserted at the end, a sentence from A3 came back as complete primary research on 7 of 10 scans. Three more exams.
- **V1–V12:** the label-only line, the picture-caption notice, the demo lines, the missing-quote line, the miss card's wording, the footer (twice), the all-confirmed close, stray spaces after Chinese colons, the Summary keeping an earlier answer, the per-answer English reminder, and the all-done card's button test. V3, V5, V6, V8, V9, V10 and V12 reach A1.
- **Correction, fixed before release:** the client's scan cache key now holds a board's own cap, so a tab open across the deploy can't replay a 4,000-character scan. The first attempt (`4a78f40`) also changed A1's key and said it didn't; `5888760` fixed it.

**Battles.** JM on `f008d83`: A2 scan 348, 349, 347 of 355; A2 boundary every gate; A1 scan 83, 83, 82 of 85; every gate held in all three. JL before it: the A2 scan broke ★2 on `A2-F29m.purpose` and counts as passed by his ruling (R49); A1's break on `F10.evidence` was settled by a confirmation battle declared in advance.

**Registered, next round first:** R49, R51, R52. Also R54: a whole draft with no plan heading is not covered by the new gate.

### A2 FIX ROUND 1: what seven AI testers hit on A2, fixed or registered (2026-10-23)

Ledger: docs/A2_fixround1_battles.md

**Sources.** The architect's order `docs/A2_fixround1_order.md` (third version) and its addendum 1. Walkthrough: `docs/A2_fixround1_walkthrough.md`. Closing report: `docs/A2_fixround1_closing_report.md`.

**Release.** The product owner typed each step in the builder's chat on 2026-10-23:
- about 09:12: the release, with five consents;
- 11:49: addendum 1;
- about 13:34: his ruling on batch JA.

**What the testers hit, and what changed** ("shared" means A1 changes too):
- **Hollow dots on complete rows** (Amara, Leo). On A2 every reported dot of a complete row is now solid (U1).
- **The Summary lost an answer** (Leo). An answer that only lit a part was missing from it. The order's own review also found that the highlight could sit on an answer without the quote, so inserting it could lose the tick on the next scan.
  - The highlight now goes on the answer that holds the quote (U2a). Shared.
  - Answers that lit a part are listed, with what they confirmed when sent (U2b). Shared.
- **The Summary spoke of answers no one had given** (Sophie). Its two lines now follow what the Summary holds (U3). Shared.
- **"Open the Summary" with nothing to press** (Jun, Amara, Leo, Kai). The card has a "Go to Summary" button (U4). Shared.
- **A long Chinese quote pushed the map sideways** (小雨). It is clipped at 24 characters (U5). Shared.
- **A half-width colon and a stray space in Chinese.** Both lines are built from copy templates (U6). Shared.
- **The tab title stayed English in Chinese.** On A2 it follows the language (U7).
- **A blank paste screen flashed when switching parts** (Sophie, Jun). A placeholder holds until the saved session is read (U8). Shared.
- **The page opened scrolled to the middle** (Amara). It loads at the top, and a new question after an answer is still brought into view (U9, with the closing review's follow-up). Shared.
- **"My school isn't listed" did nothing visible** (Amara, Omar, Jun, Sophie). It now shows and stays chosen (U10). Shared.
- **A teacher with no notes for this part, found out only after choosing** (Leo, 小雨, Sophie). The teacher is tagged before choosing (U12).
- **Unsure whether A3 and A4 were checked somewhere else** (Kai, Sophie). The part picker says which parts this tool checks (U13).
- **A Chinese answer left in an English draft was mentioned only under each answer, far down the Summary** (小雨); the dialog and the all-confirmed block said nothing. A line in that block now says so (U15), also when the inserted answers make a short draft look mixed (the closing review).
- **Six of seven testers could not read the dots.** On A2 every checklist dot is named beside it, and the Summary map's solid dots turn the checklist's green (U16).
- **"Look it up online" under Primary Research got back only a part's name** (Omar). The miss card shows what primary and secondary research are (U17).
- **"Wording from the template…" read as an accusation** (Amara, Omar). The row now says first what is really missing (J1, a judgment change).
- **Clause words testers stumbled on.**
  - In English (Leo, Omar, Kai, Jun): "rule out", "(including sizes and amounts)", and, for Leo, "Results you've already found don't count". These are now plainer English clauses and one plainer stem (J5, a judgment change).
  - In Chinese (小雨): the rows behind them, now plainer (W1).
  - The question master is at v2b.
- **The copy.** The lines of batches 11 and 11b that passed the truth check landed word for word, authorised to land and reviewed after launch. Not landed:
  - five batch-11 lines and batch 11b's closing line, held by the truth check;
  - U14's paste-screen line, withdrawn after the closing review.

**Not done this round**, each registered:
- J3: an inserted answer past 4,000 characters, kept by carry (R19).
- U11: the pointer line (R20).
- U14's paste-screen line, withdrawn after the closing review found it false as written (R19).
- R1–R32 in the closing report.

**Battles** (transcribed, not recomputed):
- **JA · A2 scan ×3:** 278, 276 and 277 of 285. Every gate held except one ★2 flip: `A2-F43.questions` came back missing, satisfied, missing, on requests byte-identical to the accepted battle 3 and to live. Counted as passed by the product owner's ruling; a model-side finding (R27).
- **JA · A1 scan ×3:** every gate held, 83 of 85 on every run.
- **JC · A2 answer ×3:** every gate held. This was the third fire. The first two ended PARTIAL when "still missing" hint calls slowed past their 8 s limit; judge calls kept their usual speed, and the API status page reported no incident.

**What the walkthrough and the closing review caught:**
- The no-key walkthrough: A1's degraded rows assert absences that rules alone never detected (R28), and an approved Chinese line carries a stray space (R29). Both are registered.
- U9 never scrolled after an answer: fixed.
- U14's line was false as written: withdrawn.
- U15's check hid itself on short drafts: fixed. The shared per-answer reminder has the same flaw: registered (R31).
- Five tests could not catch the regression they named: each now fails on it.
- No unit test reaches U4's button: it was clicked in headless Chrome instead (R32).
- A latent gap on the Summary: registered (R30).

### A2 · Research Plan, the second board: content, five battles, walkthrough, re-read (2026-10-18)

The architect's A2 content order (third version) with its addenda 1 to 9.
- **Release.** Each step was released by the architect's 「开始」 under the product owner's 2026-10-16 10:36 message in the builder's chat.
- **Judgment changes.** These rest on the product owner's consents typed there: 2026-10-16 17:10, three on 2026-10-17 (night, morning, afternoon), and two on 2026-10-18 (addendum 7 section 8, addendum 8 section 5).
- **Records.** Every battle, break, ruling and re-read is in `docs/a2_battles.md`; `test/results/a2/check.json` transcribes the five battles of measure.

**What landed.**
- **The A2 board** (`36a319e`, `3b954f7`). The research-plan criterion's three packs, its question bank and its exam sets are registered beside A1:
  - 59 scan exams;
  - 96 answer exams, 42 of them in the 「19细」 group;
  - 10 boundary inputs.

  Its prompts carry nothing of A1's, and its recording pins every request.
- **The battle instrument** (`6a80ec0`). Three A2 runners whose gates are computed once and persisted with the record. A check script transcribes all five battles. Every battle was metered on the wire.

**The five battles** (transcribed from `check.json`, not recomputed):
- **1 · A1 scan** (`2aabde6`): every gate held. The three-run mean is 82.67 (81, 85, 82), threshold 81.00.
- **2 · A1 answer** (`f9945b4`): every gate held.
- **3 · A2 scan:** counted as passed by the product owner's ruling of 2026-10-17 afternoon (`ce9508d`). The fires before it:
  - the first fire, four gates broken on every run (`b42c7a8`);
  - definitions clarified (`6ff4635`, `5edac7d`), then withdrawn, so the judge reads the first fire's words again (`dd655ed`, `641f978`);
  - five more fires and a confirmation battle. The confirmation battle, re-read through the production gates under the corrected exam files, scored 278, 277 and 278 of 285, with no failure and no disallowed flip.

  Model-side finding: `A2-F30.primary` was satisfied on 7 of 18 runs across six fires. On byte-identical requests it was satisfied 3 of 3 on 2026-10-16 and 1 of 6 on 2026-10-17. The record cannot separate sampling from the model changing over time.
- **4 · A2 answer:** counted as passed by the product owner's ruling of 2026-10-18 (`c6ab4cf`).
  - The first fire broke (`f4c9db6`). Two host gates went in (`0df0d22`, below) and four exams were corrected (`dda378c`).
  - The re-fire broke at three places (`075ebf6`). Three exams then became record only or had their dot recorded (`ebc834f`).
  - Re-read through the production gates under that bank, the re-fire holds: no failure, no false green, no tripwire break on any run.
- **5 · A2 boundary** (`65fd9e5`): every gate held. Recorded only: the Chinese input with no spaces had its priority uncertain on all three runs, against the "satisfied" its prediction declared.

**The branch written before battles 4 and 5** (addendum 6 section 3). For battle 4's re-fire, addendum 7 section 6 widened it under the product owner's consent of 2026-10-18.
- **When it applies.** A battle broke at only one or two places, and each was one notch stricter than expected: only "satisfied" expected, "uncertain" came back. On the answer path it also covers an answer written in full but judged missing, and a dot lit wrongly on a checkpoint judged right.
- **What follows.** One confirmation battle. If that broke again only at those places, they would be relaxed and the confirmation battle re-read through the production gates, with no further fire.
- **Anything else stops.**
- **In the event, neither battle took it.** Battle 4's first fire stopped under reading (甲). Its re-fire broke at three places, more than two, and stopped. Battle 5 held every gate.

**Judgment changes.**
- **The judge's words** are the first fire's: scan system prompt `043a7bc3…` (23,546 characters), answer `c833e78c…` (12,973). Addenda 2 and 3 clarified definitions; addenda 4 and 5 withdrew those clarifications.
- **Two host gates on A2's answer path** (`0df0d22`, addendum 7). Both are host code in `lib/answer-merge.ts`, declared in A2's `judgment_rules`; A1 declares neither.
  - **Column names only** (`answer_column_name_gate`, priority only). If every answer shown to the judge is nothing but the research plan template's column names and rank or order words, satisfied is vetoed with no cause; the student gets the plain-miss sentence and the hint.
    - Why: "Materials: high. Function: medium. User: low." was granted priority three runs out of three.
    - What it does not block: any answer with a word of the student's own left in it, and any other checkpoint.
  - **The only dot of a missed checkpoint** (`answer_miss_clears`). On questions, purpose and priority, a missing verdict cannot light the checkpoint's only dot, so the hint comes and the fuse counts the answer.
    - Why: three exams came back missing with that dot lit, so the hint never came.
    - It leaves alone satisfied answers, the two-dot checkpoints, and any dot the draft already lit.
- **The priority sentence a student sees when that checkpoint is judged missing** is the product owner's own, 2026-10-17 night: "This tool hasn't yet confirmed which research comes first or matters more." / 「本工具还没确认哪项先做、哪项更要紧。」 (`dd655ed`).

**Expectations corrected after seeing results**, each by the product owner's consent:
- **Scan:**
  - `A2-F29.primary` (`dd655ed`), `A2-F2m.secondary` (`641f978`) and `A2-F30.primary` (`52a0dcd`) were "satisfied". Each is now satisfied or uncertain, and never missing.
  - `A2-F20.priority` and `A2-F40.priority` are record only; `A2-F40` left the exact set (`dd655ed`).
- **Answer:**
  - `A2-FA92` is record only (`dda378c`).
  - `A2-FA67` went to satisfied (`dda378c`), then became record only (`ebc834f`).
  - `A2-FA47` is record only and no longer a tripwire (`ebc834f`).
  - `A2-FA28`'s method dot is recorded rather than gated (`ebc834f`).
  - Two exams were added: `A2-FA67b` (first blank only, naming a fact about the user: missing) and `A2-FA92b` (a re-answer adding the kind of source to a plain-words topic: satisfied).

**What a student sees that is new.** The A2 board, at `?board=A2` from the part switcher, has five checkpoints:
- Research Questions, Primary Research, Secondary Research, Why You Need the Answer, What Comes First;
- dots: 1, 2, 2, 1, 1;
- the "still missing" hint on questions with parts, and the A2 all-green popup and Summary lines.

The hint's last sentence names where a missing part goes (`7200002`, addendum 9): "Answer again, or put it in the research plan in your draft." / 「再答一次，或者写进草稿里的研究计划。」. It replaces "Answer again, or put it in your draft." / 「再答一次，或者写进草稿。」, which the re-read found false for a student who had written the missing part in the draft, outside the research plan. It is recorded as authorized to land and reviewed after launch, not approved.

A1's screens are word for word what they were, apart from the part line. The other A2 sentences are in the A2 code base's section below.

**Checked.**
- **Walkthrough** (`9bc536a`, `c4f6744`): every section 9 state in four configurations plus two degraded runs, 92 screenshots, in `docs/a2_walkthrough.md`. One state was simulated. After the architect's ruling, nothing contradicts the code. The hint card was shot again after addendum 9, in English and Chinese, desktop light (`3b39c9c`).
- **Independent re-read** (`3b39c9c`, section 10):
  - Three readers and a judge read every hint battle 4's re-fire showed and the sentences new with A2. Ten findings; one upheld, F1, the hint's last sentence. Addendum 9 changed that sentence.
  - The supplementary re-read (one reader, one judge) raised three findings and upheld none.
- **Replay base** (`d47b8b1`, `06bdf08`): `test/a2-replay.test.ts` feeds the accepted battles' raw replies back through the host side and the real answer route. It writes `test/recording/a2-replay.txt`, and `test/recording/baseline-a2.json` sets the A2 recording and replay base at `d47b8b1`. A1's recording and replay are byte-identical throughout.
- **On the product owner's list for after launch:** `docs/a2_after_launch_list.md`.

### A2 code base: boards side by side, a fuse that counts only new dots, and the "still missing" hint (2026-10-16)

The architect's A2 code order (third version, with its first addendum), released by the architect's 「开始」 under the product owner's two 2026-10-16 messages in the builder's chat: 10:36 (this build's four orders; push once each order's gates pass) and 17:10 (the judgment changes those orders name). Nothing here registers A2 — the next order lands its pack — so A1 is still the only board: its page reads as before, and its recording and replay were byte-identical after every item. Item 11 is a judgment change, for questions with parts only (A1 has none); items 1–10 are not. The A1 regression battle (scan ×3, answers ×3) runs in the next order, after every shared change and before A2's battles. Not pushed: these commits go out with the next order's, once its gate table passes.
- **1 · Shared guards run on every board** (`badac86`). The red lines, content checks, answer copy table and denial table each live once in `test/helpers/pack-guards.ts` and run over every registered board; A1's assertions are unchanged. The FP gate takes the gate set and points as arguments; regate read every historical column again (5/5, the three regate files unchanged apart from line endings).
- **2 · Each board keeps its own session** (`ac604b2`): its own storage key (A1 keeps the old one), a restored session takes the URL's language, and Start over clears only the current board.
- **3 · Board picker and 15 interface keys** (`f22594d`): `?board=` picks the board (an unknown id opens A1); the picker renders only with two or more boards. The 15 keys were landed by the staging merge script, hash-checked before and after.
- **4 · The language switch keeps the board in the URL** (`732d0be`).
- **5 · Per-board tab title and page description** (`bbf17b9`).
- **6 · Per-board genre note, teacher-selector line and degraded banner** (`7bbe157`).
- **7 · A board's two standing lines** — green is not the teacher's mark, and what this tool cannot see — under the progress bar and at the top of the Summary, never in the all-green dialog (`ac174db`).
- **8 · The all-green celebration across two boards**: two walk tests, no product code (`4c8f0ab`).
- **9 · A lit single dot on a row that is not confirmed** says the dot is confirmed and the checkpoint as a whole is not (`f90666a`). Display only.
- **10 · The steps after a judgment move to `lib/answer-continuation.ts`** (`fcc3375`), so the route and the next order's answer runner run the same code. A per-board switch, `orchestration.fuse_newly_lit_only`, counts only a dot the board did not already show as progress, stops a checkpoint after three answers in a row without one, and lets stopped checkpoints step aside from "start here". A1 does not set it.
- **11 · 「19细」甲, the "still missing" hint** (`7473a96`). A question may carry its "what to include" split into parts. After a plain miss on its first answer, while the checkpoint is still asked about and is the next card, its target not yet lit and with time left, a second call (`lib/ai/answer-hint.ts`) names which parts are missing, by id. The host shows those parts word for word in a fixed frame, and the same question comes back once. The judgment call is untouched. **Judgment change** for questions with parts; its battle is the A2 answer family in the next order.
- **Checks:** `npm test` passed (1904; the 6 skipped are the paid battle runners, as before); `npm run typecheck`, `npm run lint` (no new warnings) and `npm run build` passed. Every new test was shown to bite, either red on the code before it or under a deliberate breakage that was then restored. The privacy scan of every line these commits add found 0 hits.

### The all-green dialog's follow-up: one sentence, and focus back to the confirmed requirement (2026-10-16)

Display only: no judgment, prompt, merge, gate or content JSON changed, so no battle ran. The architect sent the order; it went ahead under the product owner's 2026-10-16 authorization, typed in the builder's chat, that the architect's 「开始」 releases this build's orders.
- **The dialog's body is the all-clear line's first sentence only** (the product owner, 2026-10-10: 「1①」): "All five checkpoints are confirmed, and each one has words in your draft behind it." / 「五个检查点都确认了，每一项在草稿里都有对应的话。」 The Summary keeps both sentences; `content/feedback/A1.json` is unchanged. The title and 「关闭」/"Close" stay as they were.
- **Focus on close.** On the teacher-answer path the page turns green on the answer that confirms the last requirement, and that requirement's answer form leaves the page with it. Focus now goes to the requirement itself (its list item takes focus; nothing about how it looks or reads changed). If it is not on the page, focus goes to the checklist's progress line. The scan path keeps the element that had focus when the dialog opened, as before; if that element has left the page, the progress line again. The choice is one pure function, `celebrationFocusTarget` in `hooks/useQuickCheck.ts`; the official answer path cannot turn the page green (confirmed-by-answer rows keep the all-clear line off), so its branch is covered by a unit test only.
- **Checks:**
  - `test/celebrate.test.ts` gains 6 tests (18 in all). Five deliberate breakages each turned it red.
  - The full suite passed: 1711. Type-check, lint (no new warnings) and build passed.
  - In a browser on the local server: the dialog's accessible description is the first sentence only, with "Close"/"关闭"; screenshots at 1280 and 390, light and dark, English and Chinese, plus one under reduced motion.
  - With the G9 teacher chosen and exam draft F4 scanned, the seven teacher requirements were answered with the teacher-answer exam set's should-meet answers; the last one turned the page green, the dialog popped, and after Esc focus was on that requirement.

### Roadmap sync: the decision records catch up to 2026-10-10 (2026-10-10)

Docs only. No code, content JSON, prompt, merge or gate changed, so no battle ran. The architect sent this order straight into the builder's chat, the first one sent that way. The product owner first typed 「开始」 there for an earlier version; this version went ahead under his 2026-10-16 authorization, typed in the builder's chat, that the architect's 「开始」 releases this build's orders. The builder stopped two earlier versions over facts and wording that did not hold up, and each stop was answered with a corrected version.
- **The architect's 2026-09-29 roadmap line was committed first, as written,** in a commit of its own (`4af364b`).
- **ROADMAP §0 is rewritten as one baseline dated 2026-10-10** instead of layered updates: A1 live through the all-green celebration (`4d7023d`, pushed with `3858ded` and checked live with exam draft F4), and the celebration's follow-up order, already sent after the product owner's 2026-10-10 「1①」 (only the first sentence in the dialog; 「关闭」/"Close" approved word for word); P12 paused; the model (Sonnet 5 locked; Haiku 5.5's entrance check closed on 2026-10-09); his rulings of 2026-10-08 to 2026-10-10 in his own words; how orders now reach the builder and what releases them; and the two things that still wait on him. Each fix round is cited by its go-live commit, fix rounds 3 to 5 as their ledgers record them.
- **ROADMAP §6**: round 9 gets its line; where §6 still called student data going to Chinese vendors a blocker, the 2026-10-08 ruling (allowed, the first ruling on it) is marked; the 2026-08-12 line that the P12 link could go out now is corrected. Wording that broke DESIGN_LAWS §9 rule 7 is removed, and §6 lists each edit: two retest triggers that broke that rule are gone; the stability comparison at the end of the "common cause" line is deleted because the repository does not support it (the only same-yardstick comparison is round 8's: one gate-crossing flip each for Sonnet 5.5 and Haiku 4.5, none for the control); three half-reasons are cut; one word in the entrance-check line is replaced; two other phrases are dropped. No measured number changed.
- **ROADMAP §7 is rewritten** (the product owner, 2026-10-08: 「16. 1」): every open item gives a trigger, or says it is kept as ruled, not done, or waiting on a named order; closed items are struck through, with the commit that closed them where there is one and the ruling otherwise. One item that looked closed is only half closed: fix round 4 changed the sentence a short draft shows, while a short draft's cells are still judged missing, except cells the student skipped and confirmed cells carried in. New entries: pasting A1–A4 at once; what a strong draft still learns after the celebration; the celebration's follow-up (focus return, dialog text); the IB design guide's April 2023 update; the next-generation design guide; items that sat only in fix-round orders, ledgers, design notes and closing reports; the host-side fuse registered in §6; and one found in the code (a scan carries the language the page opened in).
- **ROADMAP §2, §3, §4, §8**: the teacher layer's exception to "two pieces of new code"; drafts for a new board stay outside the repo until approved word for word (2026-10-08); the Chinese-vendor ruling in the privacy section.
- **DESIGN_LAWS**: the official layer merges the IB Year 1, 3 and 5 criteria with nothing left out, and teacher material only explains words the IB leaves undefined (§6; that this covers every board is the architect's reading, told to the product owner at the time, and he did not object); on A2, a not-enough answer names the missing parts of "what to include" and the same question is asked again (§6; A3 and A4 are asked when they open); new student-facing Chinese on A2 uses 他/她, 本工具, 使用者 (§5, rule 9); §9 records how orders now arrive, what releases them, and where new-board drafts live. Stale lines corrected: the persona-rulings heading said "four" over seven rulings (§7's reference to it follows), and the quote layer was decided on 2026-09-25.
- **CLAUDE.md**: the repair discipline adds that a general rule written to fix one cell fires elsewhere whatever the model (the fourth attempt, 2026-08-15); a new paragraph says how orders arrive and what releases them (the product owner's own 「开始」 and 「可以上线」, typed in the builder's chat), while approving student-visible wording stays as the Code style section says.
- **The untracked AGENTS.md is deleted** (the product owner, 2026-10-08: 「15. 删」). It was the 2026-08-13 CLAUDE.md with three lines changed: the title line renamed to AGENTS.md, and two lines where Claude's name became "Codex" (a heading, and the model id written as `Codex-sonnet-5`). `next dev` does not recreate AGENTS.md while CLAUDE.md exists; the file came back on 2026-10-18 and 2026-10-24 because the Codex agent in the ChatGPT desktop app copied CLAUDE.md each time it started (A2 fix round 2 corrects this line).
- Checks: the roadmap lint shows FAIL 0 and WARN 3, all three known (two rows of the vote reply table that are not repo rulings, and an older DESIGN_LAWS ruling without the product owner's words); the privacy scan of the lines these commits add found 0 hits.

### The all-green celebration on A1 (2026-10-09)

Display only. No judgment, prompt, merge or gate changed, so no battle ran (architect's order).
- **The page pops a dialog once when it turns all green.** It shows a trophy and under three seconds of confetti.
  - Title: "All confirmed!" / 「全部确认了！」 (product owner, 2026-10-09: 「17可以」).
  - Body: the Summary's all-clear line as it stands. `all_clear` in `content/feedback/A1.json` is unchanged.
  - The × button's screen-reader label: "Close" / 「关闭」.
- **The trigger reuses the all-clear decision**: `buildSubmitReport(...).allClear` must be non-null.
  - The screen now builds that report once. The Summary renders the same object.
  - Under a teacher pack, the teacher layer must also be judged with no blue ring. Answer-lit ticks count as confirmed.
  - While the teacher check is not judged, nothing changes.
  - Every dot lit over a row that is not confirmed does not count, because that row is still open.
- **It pops once per step into green.** `lastAllGreen` lives in the session.
  - Staying green through a re-scan or a reload does not pop it again. Dropping out and coming back does.
  - Start over clears it.
  - A page that stops being green closes an open dialog.
- **Closing works by ×, Esc or a click outside.** Focus moves into the dialog and goes back on close. Under prefers-reduced-motion there is no confetti and the trophy stays still.
- **`teacherAllClearState` is split out of `teacherAllClearInsert`.** The Summary's teacher sentence picks the same line in every state (pinned).
- **Checks:**
  - `test/celebrate.test.ts` has 12 tests. Five deliberate breakages each turned it red.
  - Redlines cover the four new strings: a banned word planted in each language turned them red.
  - The full suite passed: 1705.
- **Live walk with exam draft F4 on Sonnet 5:**
  - Teacher chosen: 5/5 official, six of seven teacher requirements ringed, no pop.
  - No teacher: 5/5, and the dialog popped with focus on Close.

### Model bench, round 9: entrance check of claude-haiku-5-5 (2026-10-09)

The product owner, 2026-10-08: 「你可以去试一下claude新出的haiku5.5」. The model ledger is closed, so only the entrance check ran; the full bench needs both sign-offs. Every rule was written and committed before the first paid call (`docs/model_bench_report.md`, round 9). Production code was not changed. Haiku 5.5 was sent `effort: "low"` like the live model; the meter's rule that drops effort now covers Haiku 4.5 only.
- **① Enum triple ×3: pass.** Nine 200s; the control question answered satisfied all three times; the polite and forceful questions stayed inside the enum all six times.
- **② F9 ×5: fail.** One of the five calls timed out at 25 s and was not judged (no HTTP status, not a 400). The other four were judged with no false satisfied and no gate failure.
- **③ F7 ×5: pass.** All five judged, no false satisfied, no gate failure.
- Sonnet 5 ran ② and ③ alongside as the reference, ungated: ten of ten judged, no gate failure.
- **Closed under the entrance-check rule**: one failed item closes it. It did not go on to the full bench, and the live model, Sonnet 5, does not change.
- Retest condition: a new Haiku snapshot or a new operating point from Anthropic (a higher effort, say). It is not rerun over one shot.

Raw records: `test/results/bench-2610/`. Cost is not reported, per the product owner's standing rule.

### FIX ROUND 5: batch 9's loose ends (2026-09-29)

Ledger: `docs/fixround5_battles.md`. Ten agents checked every line on the round's final tree, through the real code.
- **Copy batch 10 landed word for word** (the product owner approved all four):
  - the card's new "the checkpoint as a whole isn't confirmed yet";
  - a short-draft banner true on every screen ("if any questions are left");
  - restates_cause as "Not yet confirmed: what happens if the problem stays unsolved";
  - the teacher too-short line naming "the draft you scanned".
- **The answer card no longer says "both parts were confirmed" under a row the scan found to be a different matter.** The request carries each checkpoint's scan cause (`boardCauses`); an older client is treated as coherence where it could be. Over such a board with every half lit, the card says the new line, not a sentence that denies the dot the answer just lit.
- **An answer found to be a different matter cannot light "shows the problem happening" or "how the cost comes from this problem"**: the host demotes them to unclear. This is a merge change. The prediction came first: 0 of 81 control observations move. FA ×3 on Sonnet 5 held: 27/27 inside the control column, every gate green, the demotion never fired.
- **Batch 9's justification and evidence all-lit lines landed; context is held again.** Context is exempt from the demotion by design, so an off-frame answer can light "where" and "when" itself, and the row would call confirmed the setting the card calls a different matter. The architect has since withdrawn that line for good: the live line stays.

### Copy batch 9: the all-lit lines, restates_cause, the short-draft banner (2026-09-29)

Ledger: `docs/fixround4_battles.md`, section "Copy batch 9". Ten agents checked every line through the real code.
- **Landed:** the persona and problem all-lit lines ("两部分都已从你写下的内容中确认…"). The problem line no longer denies a lit half. The restates_cause line also landed ("检测到了一段讲原因的话…"); its claim is weaker than the live line's.
- **Held: the context, justification and evidence all-lit lines.** On the answer card, over a checkpoint the scan judged `coherence_mismatch`, a plain-miss answer would show "both parts were confirmed" while the row above says the setting, cost or source belongs to a different matter. This was reproduced with recorded verdicts and is new. The fix is code, and it goes to the architect.
- **The short-draft banner lands without its number.** `?mock` (the production parachute) and `MOCK_MODE=1` count whitespace only, so a long Chinese draft with no spaces is flagged short there. Under the product owner's condition the "25 个字" half-sentence is dropped. The pin checks the reason: the day the two counters agree, a test goes red.
- The denial table follows: the problem all-lit line denies nothing. Recordings re-cut as declared, and the counts are exact.

### FIX ROUND 4: the rationale lines say only what is true (2026-09-29)

Ledger: `docs/fixround4_battles.md`.
- **Copy batches 7c and 8 landed word for word.** 7c: the three coherence lines compare against "the problem that was detected". 8: eleven lines drop "this scan", which was false on the answer path, and add the short-draft line. Three readers and a referee cleared all thirty lines. The faults they found already existed in the live copy; they are registered for the architect, among them the three `elements_unlinked` lines, which deny a half that is lit in every render.
- **A short draft's rows say they were not checked** ("草稿还太短，这一格还没检查。"). They no longer show a "not detected" line beside a draft that names its user.
- **"Each part was detected" needs every half the checkpoint defines lit**, not just the halves a verdict reported.
- **A sentence may not deny a lit half.** The row switches to the approved partial sentence ("已从你写下的内容中确认：{landed}。还没能确认：{open}。"), and the answer card switches to its partial branch. Which sentence denies which half is a table two blind readers built; English and Chinese deny the same halves in every row. A coherence row keeps its sentence (fix round 2, item 1). The recording now records the sentence each row shows, and the re-cut matched a prediction written from the order value for value.
- **Four layer-1 reason codes fire only on what they assert.** This is a judgment change; the product owner agreed. `attribute_wish` needs a wished-for feature, `restates_cause` a causal "so"/"since", `self_rating` a number, and `unsourced_claim` a claim about people. The ten instances the order and the readers named no longer fire; the twelve true firings still do. `content_version` → 2026-09-29.
- **Battle: scan ×3 and FA ×3 on Sonnet 5, prediction committed first. It held.** The prediction was that no cell could move, because the model's input is byte-identical and 480 control cells re-merged identically. Results:
  - FA: 27/27 inside the control column, every gate green.
  - Scan: 84/83/82, every gate green. 1 of 255 cell-runs fell outside the control column, within the 0–3 estimate, and none is attributable to item 6.
  - Display: 50 of 480 row sentences now take the partial sentence.

### FIX ROUND 3 — batch 7b, the server deadline, two races (2026-09-29)

Ledger: `docs/fixround3_battles.md`.
- **Copy batch 7b held, all six lines.** "the first problem you wrote / 你最先写到的那个问题" claims a position nothing in the pipeline establishes (the frame is the first problem attached to the user, only checked as verbatim, never rendered); replayed counterexamples on both paths, and F7's model often frames the draft's last sentence. The live lines stay; the batch-7 Chinese justification line, true in every counterexample, is not replaced.
- **The scan and the official answer answer by a server deadline** (the architect's ruling): 27 s from route entry; every model attempt — first, transport retry (moved out of the SDK under its own rules), repair — gets min(25 s, time left) and none is sent with less than the path's shortest attempt left; a slow model now reaches the rules-only degraded result instead of the platform's cut-off. Request bytes unchanged (recording identical). Ten mutations each turn the new tests red. **Acceptance battle (scan ×3 + FA ×3, Sonnet 5), prediction first:** zero degraded; every call got the full 25 s once (slowest scan 17.5 s); FA 27/27 inside the control column; scan gates all green, 2 of 255 cell-runs outside the control column from full, unshortened calls — sampling variance, as estimated before firing.
- **Two races** a request in flight could lose: an answer is filed under the question it was sent for, not the one on screen when it lands; Back during a Summary scan abandons the scan and settles the teacher block.

### Model bench, round 8: Sonnet 5.5 and Haiku 4.5 against the live Sonnet 5 (2026-09-29)

Order: `docs/model_bench_2026-09.md`; the product owner agreed to restart the ledger for these two, with Sonnet 5 re-run in the same session as the control. Every rule was written and committed before the first paid call (`docs/model_bench_report.md`, round 8). The production battle runners ran unchanged under a per-call meter; production code was not changed (Haiku's unsupported effort parameter is removed on the bench path only). **Neither candidate is switchable**: Sonnet 5.5 passed the entrance checks and every latency ceiling (scan median 4.8 s against 8.4 s) but flipped one scan cell, did not accumulate fragmentary answers on the answer path (FA-6/FA-7 all three runs) and lit one teacher answer it should not; Haiku 4.5 scored 76/77/77 with two hard gates every run, tripped the FA-9 withdraw-and-rewrite wire three times and failed three teacher cases. The control passed all three families. Plain-language conclusion: `docs/model_bench_2026-09_conclusion.md`. Cost is not reported, per the product owner's standing rule.

### Copy batch 7 and two registered defects (2026-09-29)

- **Copy batch 7** — the architect's rewrite of the three `coherence_mismatch` lines. Traced on both paths by three readers (scan, answer, a counterexample hunter) and a referee: the prompt rules define "different" as a different *matter*, wider than "a different user or problem" (a same-user setting about another activity on the scan; a same-user, same-problem place or object on the answer path; the English "the ones detected" presumes a user the frame may not have). Five lines are held unedited; the Chinese justification line lands and fixes the live line's answer-path fault (`docs/fixround2_battles.md`).
- **The browser waits out the route.** The scan and the official answer gave up at 20 s while their routes may run until the 30 s cap, so a scan the server finished at 22 s reached the student as "the scan did not come back". The waits now live in `lib/request-timing.ts` (route cap plus a 3 s margin, 33 s; the teacher's draft check keeps 20 s, its one 15 s call fitting inside), pinned against the route literals and the hook's timers the way T1 addendum 3 pinned the teacher answer. `lib/ai/client.ts` no longer claims that 25 s leaves room for a retry inside 30 s: a slow call still outlasts the cap and the platform ends the request before the pipeline can degrade — reported, not changed (it needs a server-side deadline on the scan path).
- **A failure is worded in the language on screen.** The reducer records which request failed and the screen words it from the current language's copy; before, a student who switched to 中文 after the page loaded saw a failed scan in English.

### T1 ADDENDUM 4 — the hint points at the requirement's own words; copy batch 6 (2026-09-29)

Order: `docs/t1_addendum4.md`. Ledgers: `docs/t1_battles.md` (§1b), `docs/teacher_hint_walkthrough.md` (the hint), `docs/fixround2_battles.md` (batch 6).

- **§1b — a school grade counts for age** (product owner, 2026-09-29): grades 8 and 9 are 13–14, the survey's most common answer; other grades are not. A teacher-layer judgment change: the age and majority criteria, the age item's label and what-to-include in both languages, pack version 4 → 5, prompt pins and cache keys re-pinned. **Both teacher families ×3, prediction first, green exactly as predicted**: the nine existing draft cards and fifteen existing answers identical; the new grade-9 draft card and both grade-9 answers met in every run; Grade 11 never.
- **§1–4 — the hint names parts, the host shows them.** Three rounds of a model writing its own line produced three new kinds of false sentence that no machine check could stop. The hint call now returns only `{"missing": [ids]}` over the product owner's split of each question's "what to include" (`in_answer_parts_en/zh`, pinned to the addendum's table and to being in-order verbatim substrings of the clause); the host drops unknown ids, dedupes, keeps the clause's order and shows the parts word for word in a fixed frame (`还差：「…」。再答一次，或者写进草稿。`). An empty list shows the fixed sentence; a reply naming nothing it was given is logged apart and not cached. The model's output holds no free text again, so the five-check guard is deleted. The answer judgment's prompt, schema and cache key are unchanged.
- **Walkthrough and independent read**: the same 28 answers through the real route — 27 lines, 0 empty lists, 0 unusable replies, one hint call timed out (fixed sentence); every line rebuilt from the frame and the pack matches 27/27. Three blind readers and a referee on the addendum's two questions: **0 violations**; one borderline cell in both languages (majority, "She is 13." — one majority-matching age against a one-part requirement).
- **Copy batch 6** — the architect's rewrites of the 20 held lines plus the same fault elsewhere, both languages, including batch 1's all-clear line (the product owner agreed to change it). Every line traced against the code first: 20 of 26 land word for word, five with a recorded note; **the three `coherence_mismatch` lines in each language are held** — "doesn't match the rest of your text" is false when the material matches a later paragraph the gate never compared. `display_label_en.missing` stays "Not yet".

### FIX ROUND 2 — items 1–9 and copy batch 1 (2026-09-25)

Ledger: `docs/fixround2_battles.md`. Items 1–9 and batch 1 deployed with `d52e7f1`; the rest below with T1 addendum 4.

- **Item 1 — over a coherence mismatch, the sharper truth first.** A row or an answer whose cause is `coherence_mismatch` now says it belongs to a different matter even when every half is lit, instead of "each part was found". Display only.
- **Item 2 — one override rule for every cause.** Every cause write in merge asks `mayOverwrite()`, derived from the priority table alone; the fix-round-1 audit's sites (L251, L289, L293, latent L233) and a fourth transition the adversarial review found (L289 with a coherence finding now ends at `artifact_reference`, as the table ranks it — flagged for the product owner) are pinned, each run against the old code first. The answer path's cause picker is typed and can no longer turn an unknown cause into a silent null. **One battle, prediction first**: scan 80/81/82 with zero hard-gate failures and zero gate-crossing flips, FA 27/27; the instruments moved in exactly the twelve predicted cells; item 2 never fired live, item 1 changed one rendered row.
- **Item 3** — the recording now carries the interaction battle B found (`elements_unlinked` under a different frame), with a coverage marker that fails against the old hand-written coherence list. My declaration of the coverage lines' order was wrong (they are sorted); the content was right, and it is recorded as a miss.
- **Item 4** — the client scan cache is keyed on the content version too, so a deploy that bumps it can never replay a response judged by the old pack. (Corrected the same day: content_version moves only with judgment changes, so a copy-only deploy can still replay old wording for an identical request until the entry ages out; see lib/scan-cache.ts.) **Item 5** — the PX runner writes one result file per firing and refuses to overwrite. **Item 6** — the bench report notes that the Terra/Luna F13 cause failures may be the merge defect, which the bench store cannot tell. **Item 7** — lint errors 4 → 0.
- **Item 8 — approved copy restored.** Sixteen question fields back to the master (E1-1's "should include" left for the product owner) and the whole Chinese pronoun batch in feedback back to its pre-fix-round text (eight fields; the fix round's declared list named six). Every pre-fix-round text equalled the master. The "no 他" guard is retired — it decided the open question of a persona who may be a girl — and the question bank is held to the master word for word instead.
- **Item 9 — the server decides when questioning stops** (product owner, 2026-09-25): the client's three-strikes parking always pre-empted the server's per-half budget and fuse; now only the server's `stopped` parks, a student who lights a half gets a fourth question, and the parked card says what the stopping answer found before saying the questioning has stopped.
- **Copy batch 1** (teacher layer, Chinese; approved 2026-09-25), thirteen lines word for word, each checked against what the code does.
- **Copy batches 2–5 (Chinese) and 1–5 (English)**, authorised by the product owner to land before his review. Every one of 206 lines was first traced against the code by independent readers and a referee; 20 lines whose new wording is false where the old was true are held, unedited, for the architect (the Chinese twin of one of them is already live from batch 1 and is reported, not reverted); the rest land word for word, each batch verified cell by cell against the recordings. Two keys that shared one old sentence needed a new cell-level check in `scripts/recording-cells.mjs`.
- **The teacher pack's English stems** are judgment input: own commit, pack version 3 → 4, stems now pinned; the teacher answer battle was green exactly as predicted. **The hint re-read did not pass** (one Chinese quote line turns the requirement's "or" into "and"), so this part was not deployed pending a ruling; T1 addendum 4 above is the ruling.

### T1 — after a failed teacher answer, one line says what is still missing (2026-09-25)

- **Step 0 — two teacher items withdrawn** (product owner, 2026-09-24/25): "where they study" holds only for student users and, generalised, overlaps the official Context checkpoint; "what they most need" nearly duplicates official P2-4. Both left the pack with everything they reach — display items and criteria (machine items 9 → 7), majority's comparable details (the study place dropped), pack version 2 → 3, the exam set, and the round-4 ledger's TF-3 goals ruling (void). `judge.survey` stays whole: it is the teacher's raw data and enters every answer prompt. **The teacher battle** after the withdrawal was green, and every cell of the six untouched items was identical to round 4's battle 8 in all three runs; the one cell that moved was the one whose tolerance was declared first.
- **The teacher layer's Chinese copy**, verbatim from the addendum: eight labels in the product owner's own words, seven questions he released — mixed brackets, uneven full stops and all, because released copy is not normalised. Display only; the answer judgment's pin stayed green.
- **The hint** — the first student-facing text no person wrote in advance. A second call, made only after the answer call returned a judged not met, that sees only the requirement as the student saw it and the answer (never the criteria, the survey, the written responses or the draft), returns one line and nothing else, fails to null and never throws. The answer judgment's prompt, schema and cache key were pinned by hash **before** the hint was written and are unchanged after it — the basis for not running a battle for the hint. Every line passes a five-check guard or the fixed sentence shows instead: one short line, not a question, none of the build's red-line words (the lists now live in `lib/redlines.ts`, shared with the linter), no echo of the student's words, no digit and no three words of the survey. With the guard disabled, 13 of its 31 tests fail. Two readings the order left open — function words are not echo, a survey segment is three consecutive words — and the masking of student words in the rejection log were approved by the architect.
- **The walkthroughs** (`docs/teacher_hint_walkthrough.md`): English v1 earned two prompt rules (the line is about the persona, never the student; it says only what the requirement asks, never "think about"); English v2 and Chinese, 14 answers each, 0 refused, 0 failed, no line naming what the student wrote, giving an example or a direction. What was found and reported rather than tuned: the characteristics line reads the clause's mention of the IB learner profile as "including traits related to"; the added rule pushed every English line from "your persona" to "the persona"; and one Chinese line tells a student whose quote already has quotation marks to add them, because the Chinese clause carries no link to the survey while the judge requires one.
- **The answer family whole again**: after the withdrawal its majority positive could no longer meet; a new positive with two matching details was declared in the ledger, committed, and then met in all three runs, with the old answer kept as a negative sample and never met.
- **The first independent read stopped the round** (three readers, a referee): two live lines broke the rule — the English characteristics line stated IB traits as required where the clause says "mention", and a Chinese quote line reacted to the student's own sentence and asked for quotation marks it already had. The architect traced both to one blind spot: the hint call sees the requirement as the student saw it, never the judge's criteria, so when the clause lacks a layer the judge checks, it had nothing true to name. **Addendum 2** answered with two structural rules, not two sentences aimed at the lines: `line` may be null ("nothing listed is missing" — the fixed sentence shows, and the walkthrough counts those apart) and the line may not state the requirement above the clause's own strength. Both walkthroughs re-run on the same 28 answers: English 12 lines and 2 refused by the guard (the offending line came back with "such as", a red-line word); Chinese 12 lines and 2 nulls, on exactly the two blind-spot answers. **The second independent read confirmed zero violations** and three borderlines, recorded and not blocking. The quote item's missing survey layer is ruled to be added; its wording lands with copy batch 2 under fix-round 2.

### FIX ROUND — what five persona testers hit (2026-09-23 → 2026-09-24)

- **Step 1 — the interface, and nothing the judgment can see.** The recording and the replay are byte-identical to `05245b1`, with no declared changes at all.
  - **Insert into draft** (four of five testers): it placed the answer at `selectionStart`, which is 0 in a box nobody has clicked, so the answer landed in front of the first sentence — and a caret left inside a word split that word. It now goes after the caret's LINE, or at the end when the student has not worked in the box, always as its own paragraph, and the only characters ever added are newlines (`lib/insert.ts`; the old rule is kept in the test and run through the same scan).
  - **The Summary told students to hand it in** while checkpoints stood on answers nobody had inserted. The all-clear line is now withheld until the draft itself carries them, and those checkpoints are named.
  - **"Nothing left to answer"** appeared while the teacher's own questions were still open, and claimed the draft carried everything. It now says only what is guaranteed.
  - **Two progress bars** (product owner's ruling 3): green for the official checkpoints, blue for the teacher's requirements, counted apart and never merged.
  - **The selector** is a card with a real button that keeps inviting until a teacher is actually chosen, a radio dot per school, a way out for a school this tool does not carry, and a correct `aria-expanded` with focus returning to the button.
  - **The scanning stages** scroll into view, and the results scroll to the top of the page once they land — on a phone a tester pressed scan and saw nothing happen.
  - **Smaller ones**: a completed checkpoint is no longer a target in the map; the confirmation panel steps aside when another checkpoint or a teacher question is taken up; a quoted excerpt is not wrapped in a second layer of quotes; "Start over" keeps the language and, by ruling 6, the school and teacher; "copy all" carries the teacher's answers (ruling 7); the answer button no longer promises a number of minutes; the integrity notice is full text on the entry screen and one expandable line elsewhere (ruling 5 — never removed, only folded); a Chinese answer heading into an English draft says so; a draft over the scan's limit says so; copying reports success or failure beside the button instead of overwriting its label; and the two pre-existing lint errors in the rules engine are gone.
  - **A defect the walkthrough caught that no node test could**: the caret and focus were set before the re-render that carries the new draft, so the student saw neither. Walkthrough and screenshots: `docs/fixround_walkthrough.md`, `docs/screenshots/fixround/`.
- **Step 2 — the copy the recording carries.** 23 declared replacements, each checked by count against the base and then required to match byte for byte.
  - **Provenance and footer** (ruling 1): they said the five checkpoints follow one school's brief and explained at length that Evidence is read more strictly. An outside student read that as the tool checking them against another school's standard. Both are gone; the provenance states only where the wording comes from.
  - **The English "still open" sentences** no longer say what the answer failed to do, and three half-names that only parsed inside the old sentence now stand on their own.
  - **The Evidence question's "what to include"** names what other people can check.
  - **The Chinese persona is no longer a 他**: 36 lines across the question bank, the feedback pack and the teacher pack. 他们 (other people), 他人 and 其他 are a different word and stay — a guard over every student-visible Chinese string proves it, and bites on a planted 他的年龄.
  - Four of the declarations are rendered sentences: their new form is PREDICTED from the old one plus the declared templates and labels, never copied out of the regenerated file.
- **Step 3 — "a quantified claim was detected" fired on any digit.** A tester whose only numbers were an age and a grade was told the tool had found a quantified claim with nothing behind it. The flag now recognises statistical shapes only: a percentage, an N of M, or a fraction. The recording cannot see this fix — no scenario in it changes — so the unit test is the whole evidence, and it is written to fail against the old rule.
- **Battle A — the baseline, before the judgment moves.** Scan 82/83/83, FA 9/9 ×3, and seven new persona-shaped drafts (the PX family) ×3 with every run identical. The "you only named a cause" lock on a draft that names tiredness as the cost is exactly the layer-1 lock the investigation described; a photo line this tool cannot read never carries evidence, so J2 closes as a question of which span gets quoted rather than a false green.
- **Step 5 — the consequence lexicon learns "tired" and "fatigue"**, following the J0 precedent, with `content_version` moved to 2026-09-23 in the same commit so the cache cannot serve pre-change verdicts. Layer 1 only: prompts and request bodies do not move by a byte, and the 17 fixtures' layer-1 output is identical before and after. Every guard was shown failing against the old lexicon first — including one whose first draft was measuring the anchor gate instead of the lexicon, caught and corrected before it counted.
- **Battle B — the PX family moved exactly as predicted, and one scan cell broke the round.** The two tiredness drafts went from the lock to satisfied ×3; the negative control stayed locked; a draft whose tiredness is the problem's cause still never passes. Then run 2 of the scan: F13's context resolved `elements_unlinked`, outside its declared set. The round stopped. The first report called it sampling variance; the architect ruled it a merge defect (below), and the ledger now says plainly where that reasoning stopped short.
- **Step 6 — coherence may overwrite every cause the priority table ranks below it.** The coherence section decided what it could replace from a hand-written list that never gained `elements_unlinked` when that cause joined the table on 2026-08-08, so on F13 a context the model had placed in a different project kept `elements_unlinked` as its cause, and the model's own report reached neither the gate nor question targeting. The set is now derived from the table. **What the student sees**: the question changes (`A1.context.q01` → `q02`, the one that targets `coherence_mismatch`); the row's sentence does not, because with every half lit `ChecklistRow` shows the all-lit sentence whatever the cause — measured on the real component, found by the closing-report fact-check after the step's own commit message had claimed otherwise, and reported for a ruling rather than changed. Reproduced first from battle B's recorded verdict through the real merge and the real scan; pinned with that verdict and with every cause in the enum, each scenario proving it reaches its cause before asserting what coherence does to it; exactly the defect's five cases failed against the old code. Replaying all 288 archived fixture-runs through the old and the fixed merge changes one cell and one gate outcome — battle B's. An audit of every other cause decision in merge found three more places that disagree with the table and can be reached (reproduced, never observed in any archived run); by ruling they are reported, not fixed.
- **Battle C — green.** Scan 82/83/83 with zero hard-gate failures; PX zero failures; the recording and the replay regenerated byte-identical, as predicted before they were regenerated.
- **Re-baseline.** The recording and the replay are now compared against `83543d9`; `05245b1` is void. Across the whole round, against the old base, the prompts, request bodies and layer-1 outputs never moved.
### ROUND 4 — judgment layer parameterised; official and teacher layers (2026-09-22 →, in progress)

- **Step 0 — housekeeping.** The architect's 09-22 doc pass committed as written. The
  two classmate names still present in four tracked docs replaced with descriptive
  labels (working tree only — history is untouched; the full-history cleanse remains
  the precondition for any visibility change). This CHANGELOG backfilled. CLAUDE.md,
  TESTING.md and DEPLOY.md aligned with what the code actually does.
- **Step 1 — instruments first (B0 14ab2ae, B1 4ec2b98, B2 14053bb).** A byte-for-byte
  recording of every model request and judgment output, with synthetic verdicts built
  to fire every merge rule (coverage asserted); two verbatim extractions; the NUL in
  the cache key escaped; a mock-mode guard on the battle runner; raw verdicts
  persisted; the red-line yes/no check that never ran (raw 0x08 bytes) fixed;
  layer-1 golden snapshot; rule membership pinned by probing; baseline screenshots.
- **Step 2 — baseline battle green**: scan 83/82/83, FA 9/9 ×3.
- **Step 3 — judgment layer parameterised (3a–3g).** Layer-1 families, declared
  judgment_rules, a feedback schema that no longer names A1, both system prompts
  assembled from the pack, the periphery (mock, answer copy table, board strings,
  map) reading the pack, and X1 — a synthetic board proving it. Recording and replay
  byte-identical at every commit; the three base prompt hashes unchanged.
- **Confirmation battle: one hard-gate break (F10.evidence, run 2), round stopped for
  the architect.** The model's own raw verdict was uncertain; battle 2's 48 raw verdicts
  replay byte-identical through the pre-refactor code.
- **Battle 3, pre-declared by the architect's ruling — branch A.** Scan 82/84/83, FA 9/9 ×3,
  every gate green on the frozen code: battle 2's miss is sampling variance (1 in 15 runs),
  step 3 accepted. The four pre-S2-J1 screenshot states retired.
- **Step 4 — official and teacher layers.** A task registry (school → teacher task → boards)
  and the first teacher pack, for the G9 lighting task: eleven persona requirements from
  courseware slide 26 for students to see, and a model-only judge block. The teacher
  material left A1's official task_layer (the old checklist had two unsourced items; the
  survey summary merged two answers) — what stays is the cache-key policy and the paste
  hint, under a strict schema. A1's checkpoints carry documentation-only basis labels.
  The client-import guard now follows import chains, so no judge block can reach a
  browser bundle.
- **Step 5 — the teacher call (446e244).** The teacher layer gets its own route, `/api/teacher`:
  - The prompt is assembled only from the pack's judge block.
  - The schema has one required property per machine-judgeable item. The image item is never asked about.
  - It has its own cache, a per-request 15 s timeout and no retry, and never rejects.
  - The official files are untouched since `c12a00a`. The architect corrected the order's baseline for that check from B2 to `c12a00a`: step 3 had to change official files.
  - Server logs carry ids, statuses and counts only — never student text, quotes included. Architect ruling: the order's "quotes kept in the server log" contradicted the footer's "not stored on a server". Quotes travel only in the reply.
- **Teacher battles 4 and 5 (TF-1…9, constructed).**
  - Battle 4 failed one cell: TF-3 goals, not met in 3 of 3 runs.
  - The architect ruled the expectation table wrong, not the judgment: a lamp that plays music is not clearly a need for the light.
  - The cell was moved from must to either, not to forbidden. Because the correction followed the result, battle 4 does not count.
  - Battle 5 re-ran the same cards and the same brief on the corrected table: every gate green.
  - All 80 judged cells gave the same verdict in six runs.
- **Addendum 2.1–2.3.**
  - Frustrations leaves the teacher pack: it overlaps the official problem checkpoint, and overlap belongs to the official layer (ruling 10). A1's context and evidence are relabelled official, with the judgment unchanged.
  - The task's display names take approved copy C27.
  - Each machine-judgeable teacher item carries its own question (C34), schema-enforced and red-line scanned.
  - Battle 6 re-ran the card family on the nine-item pack: green. One either cell moved, the removed item's content landing on a neighbour.
  - D5 backend: `/api/teacher` answer mode — one teacher item, one answer, the stem from the pack, evidence only from the answer, its own cache. It never reaches an official call.
  - Battle 7, 18 answers × 3: every one correct in every run.
- **Step 6 — the teacher layer on screen (D3, D4 front, D5 front, D6).**
  - **Selector**: collapsed by default, so the official scan needs no click. Three columns: the official column is fixed; the teacher column opens once a school is chosen. A chip with Change sits on the paste screen, above the checklist and at the top of the Summary. The choice has its own sessionStorage key: it is validated against the catalog, restored after hydration, and cleared by Start over and by the crash restart.
  - **Blue marks**: shown inside the row they hang on, never counted. Blue tick = confirmed, blue ring = not confirmed, grey dashed box = check it yourself. They are round where the official marks are square. Only a finished judgment draws boxes; every other state is one sentence.
  - **Summary**: a teacher block of its own, with Insert and Copy on confirming teacher answers.
  - **Copy**: the C19 legend, C24 in the all-clear line, the provenance and footer switching by selection (C20–C22), C23, and C25 fixing the all-done text that was false for answer-confirmed and set-aside checkpoints.
  - **Teacher questions (D5)**: "Answer this" on each unconfirmed item. Three tries per scan generation, one answer in flight at a time. The answers are held apart from the official ones: the official request body is built by a function whose input type cannot carry them, and a route-level test shows none reaches the model.
  - **Copy approval**: all of it is approved copy, C1–C35. C35, the question card's button "Check this answer" / "检查这条回答", was approved during the round, because the official card's button text is a template with a minutes estimate.
  - **Review**: a four-lens review found five defects before commit, all fixed with tests. The worst was a second teacher answer silently discarding the first one while it was still in flight.
  - **Recording**: C20 replaced a provenance string that the recorded view models carry. `scripts/recording-compare.mjs --declared` applies that one declared change to the base, with exact counts, and requires byte identity everywhere else. Both the recording and the replay pass.
- **Step 7 — final acceptance.**
  - **Battle 8** on the finished code: scan 82/84/84 (average 83.33); FP 0, hard gates 0, gate-crossing flips 0; F10.evidence satisfied ×3. FA 9/9 ×3. Teacher cards: 0 forbidden hits, every must 3/3. Teacher answers: 18/18 ×3.
  - **Walkthrough** (`docs/round4_walkthrough.md`), with real calls: official first and the teacher after, never concurrent. A teacher switch sends zero requests; failure shows C15, too short C16. An official answer's body carries no teacher content. Insert and rescan move a teacher tick from the answer to the draft. The no-API-key run degrades officially and shows C15 for the teacher.
  - **Screenshots**: 53 renders in `docs/screenshots/round4-final/`. The default path differs from the baseline only where §十一.3 allows.

### 2026-09-22 更正 — three statements in the model-bench entries below are out of date

Written as a new entry; the entries below are left as they were written.

- **The first-choice standby is no longer `gemini-3.6-flash`.** The standby order is now
  `qwen3.8-max-0902` with thinking off, then `glm-5.2`. Its label is "first in the
  standby order, judgment clean but unstable" — **not a certified fallback** — and the
  China-vendor policy block is unchanged. Ledger: ROADMAP_V2 §6.
- **Gemini's 82/82/81 and 3 gate-crossing flips came from a contaminated store**: two
  processes had appended to one log, and which duplicate a dedup kept decided the
  headline. The clean single-process re-measure is 81/82/82 with 2 gate-crossing flips.
- **"Four instrument defects" was not the final count.** More followed — the
  contaminated store, a resume trusted to a "stopped" notice, a bench that never
  computed the FP gate, and a reducer whose hard-gate arithmetic lacked
  `mustBeSatisfied` / `mustCause`. See CLAUDE.md's instrument-discipline entries.

### MODEL BENCH, continued — more columns, a seventh, and the gate the bench never computed (2026-08-13 → 09-04)

- **Terra and GLM-5.2 (fa53cb9).** Terra repeated Luna on F9 (false `satisfied` 3/3): a
  bigger tier bought score, not F9. GLM-5.2 held F9, but its structured output is
  accepted and not enforced — asked point-blank for an out-of-enum value, it returned
  it behind an HTTP 200.
- **Gemini 3.7 (a753f7b)**: 76/81/83, F9 3/3, 8 gate-crossing flips. Newer, and worse
  where it matters.
- **Gemini 3.6 re-measured clean (26b5a09)** — see the correction above. The reducer now
  shouts when a store holds conflicting duplicate keys instead of quietly picking one.
- **Gemini 3.5-flash and 3.1-pro-preview (10063ad).** Across three flash generations F9
  went wrong 9 times in 14 calls — a family property. 3.1-pro looked clean at 0/3;
  twelve more F9 samples, N fixed beforehand, found 3/12. Three runs can condemn a
  model but cannot clear one. GLM-5.2 on the same sampling: 0/12.
- **Prompt adaptation, one authorised exception (8f61c1b).** The failing models split
  one sentence at its causal connective and filed the blocked-activity half as the
  stake. One mechanism-level rule fixed F9 on 3.6 (5/8 wrong → 0/12) and broke F7 (two
  false greens where the baseline had none). Fixing one cell with a general prompt
  rule is now 0 for 4. `lib/` untouched throughout; the experiment file was deleted.
- **The bench never computed the FP gate** — the six FP fixtures carry empty
  `hardGates` in its fixture file. Found while checking that experiment; back-applied.
- **The battle's gate code moved into `test/helpers/gates.ts` (d5b4e57)**, verbatim, so a
  bench calls the production gates instead of copying them. `test/gates.test.ts` shows
  each gate biting on a run it must catch.
- **Qwen 3.8 admission check (bba2b63, 7694f36, 3ec194b).** F9 and F7 ×5 on max-0902 and
  flash: zero false `satisfied`, but 90–195 s per call with thinking on. With
  `enable_thinking:false` both run at about 5–7 s and still hold both cells; the drift
  is conservative. On this line latency is the thinking budget, not model size.
- **Seventh column (617cbf7): qwen3.8-max-0902, thinking off, full 17×3** — 82/80/79,
  7.0 s median, zero false `satisfied` in 255 cells, FP gate 0/0/0, F9 held; hard gate
  0/1/1 (F10.evidence answered uncertain) and 3 gate-crossing flips. Label: judgment
  clean but unstable, level with GLM-5.2.
- **Every store re-gated through the production code** (`scripts/bench/regate.test.ts`):
  the reducer's own gate arithmetic had no `mustBeSatisfied` / `mustCause`. Four of
  six columns changed hard-gate counts, and "GLM-5.2 alone passes both gate families"
  was retracted.
- **Ledger closed (abb2acf)**; CLAUDE.md gains "A gate is computed once".

### MODEL BENCH — three candidates measured, none adopted (2026-08-11 → 08-13)

- **Ruling: no switch.** `claude-sonnet-5` stays. `gemini-3.6-flash` is recorded as the
  first-choice standby, to be re-examined if the vendor's capability changes materially
  or when we next enter an optimisation cycle.
- **Measured, offline, fixtures only** — no production change, no judgment-layer change,
  no battle-runner change, and no real student submission at any point. The bench lives
  in `scripts/bench/` behind its own vitest config so the project suite cannot reach it.
- **What decided it.** Gemini led five of six metrics (82/82/81 — the only candidate
  clearing the bar in all three runs; 3.4s median latency against the incumbent's ~9s;
  the only candidate whose enum constraint was *measured* to be enforced at decode time;
  0/161 span failures). It lost on the two that matter most for trust: a false
  `satisfied` on F9 — the one fixture carrying a real teacher's assessment — in 2 of 3
  runs, and 3 gate-crossing flips where the incumbent's archive has 0.
- **A finding worth keeping.** OpenAI's `strict:true` rejects our production schema, and
  the only shape that would qualify is the v8 one we already measured as collapsing the
  scan battle (83/84/82 → 77/70/64). Constrained decoding there is purchasable only at a
  price we have already paid once.
- **Four instrument defects, all ours, all recorded** (report appendix D): a latency clock
  stopped at the headers; failures written down as "done" so a resume would skip them;
  a rate limiter that counted only its own calls; two processes appending to one log.
  All four, and the sprint's production defects, are the same mistake — mistaking the
  state I assume for the world for the state of the world. That sentence is now the
  heading of CLAUDE.md's instrument discipline.


### V1 SPRINT 2 · post-S2-P — targeting reads the board; five persona-round fixes (2026-08-10 → 08-12, deployed)

Never entered here at the time; backfilled 2026-09-22.

- **The board and the sentence agree (5711f83, a3131a5).** The answer route's copy now
  reads the merged board, and when every half of a checkpoint is lit it says so rather
  than naming a half as still open.
- **Targeting read one answer, not the board (e718122 diagnosis, 6428b32 fix).** The
  orchestrator picked the next question from the current answer's own verdict, so it
  could aim at a half the board already showed lit. Fixed by giving targeting the
  state the dots show: one merge semantics (`mergeStates` / `higherState` in
  `lib/subdisplay.ts`) now serves dots, copy and targeting. Verified in production
  against the product owner's reproduction sequence (c0bf8b5).
- **Two residuals (6828b48, verified 1b3e1c9).** The per-checkpoint fallback sentence
  obeys the same intersection, so a lit half is never named as open; and the question
  shown is always the selector's current output — returning through "switch
  checkpoint" no longer re-shows a question already asked.
- **Five fixes from four simulated students (fd1f16b, verified bf89aff):** every route
  into editing lands on the workbench with the draft present; "nothing to upload" said
  plainly in both languages; scanning stages paced across a real 8–15 s scan so the
  wait does not read as a freeze; inserted marks survive a re-render and reset with
  the generation; structural UI words in Chinese on the Chinese side, with no
  English-style spacing.

### V1 SPRINT 2 · S2-P1 — question bank v1.3.0, two-part questions, parallel angles (2026-08-09, deployed)

- **34 questions replace 40.** Jointly rewritten by the product owner and architect
  after the first draft was overturned wholesale. Every question is two parts — a stem
  plus "your answer should include" — and tests exactly ONE point. Set sizes float
  (8/6/6/7/7); every point has at least three parallel angles.
- **Parallel angles replace the escalation ladder.** A rung index used to floor every
  search, and reuse took the "sharpest" question. Both encoded the premise that an
  unanswered question means the student was not pushed hard enough. The premise was
  wrong — a student stalls because the question was not small enough — so selection
  walks the pool in order and same-point questions are different ways in.
- **Ids inherited on one rule**: a question keeps its id iff its primary target is
  unchanged. 30 inherited, 4 new, 10 retired, never reused. The rule paid for itself —
  the two FA fixture questions landed back on their original ids, so the fixtures
  needed no edit and the new wording was verified automatically.
- **The marks now follow every answer, not only a satisfying one.** A partial answer
  used to print "This answer confirms: X" beside a mark that stayed hollow — the
  orchestrator already believed X had landed; only the display did not know. Marks are
  monotonic within a generation, mirroring the statuses invariant.
- **All S2-P1 copy landed**: ten sub-element labels, the five answer-path refusals
  (verb rule intact, nouns aligned to the new bank), the UI micro-copy pass, and the
  ladder note rewritten for parallel angles — the walkthrough caught it still promising
  a behaviour that had been abolished.
- **Guards**: the "questions are open" check moved from the stem to the structure,
  because openness now lives in the second part; the answer clause is a closed road
  into the judgment input, pinned like the sub-element definitions before it.
- **Battles**: FA 9×3 twice — 8/9 with FA-7 breaking once, then a pre-declared
  confirmation battle passing 9/9, resolving the break as boundary-cell variance
  without becoming rerun-until-green. No scan battle: the bank never reaches the scan
  prompt, and `test/prompt-dump.test.ts` proves it from the real builder.

### V1 SPRINT 2 · S2-P lines B and C — the Summary becomes a workbench, the map becomes a tree (2026-08-09)

- **S2-P2**: the Summary holds an EDITABLE draft, each answer has its own Insert, and
  Final scan reads that box and refreshes the Summary underneath it. Four manual steps
  (copy → switch screen → paste → scan) become one. Insert is mechanical placement —
  measured in the walkthrough as the answer verbatim plus exactly one separating space.
  The old "Final scan jumps back to a prefilled input screen" flow is gone.
- **S2-P3**: the map is a connector tree — root = the criterion display name (增补 H),
  five status-coloured branches, sub-element leaves read from the SAME row data the
  checklist renders so the two can never disagree. The card grid and the unreadable
  "two excerpts joined by a middle dot" centre are gone. Horizontal on desktop,
  vertical on mobile.
- **Type labels without touching judgment**: nodes may carry a word from a closed
  vocabulary (photo / link / survey / quote / observation / count / measurement),
  derived in a pure display function from the pack's existing SOURCE_MARKER lexicon and
  the already-verified quote. Asking the model for a source type would have been a
  change to its output obligation — a judgment change costing a full battle.

### V1 SPRINT 2 · S2-J — sub-elements, three-round orchestration, and one measured retreat (2026-08-08, deployed)

- **Shipped**: the sub-element model (each checkpoint judged as two halves, strictly
  non-gating), three-round orchestration (per-sub-element failure budget with a
  per-checkpoint fuse, coverage-before-retry, cross-generation question freshness),
  triple input with answer accumulation, the persona survey-aggregate boundary, and the
  `elements_unlinked` cause. Answer path armed with the scan path's three defences.
- **The retreat, recorded because it is the finding**: hoisting `sub_elements` to the
  top level and requiring all ten — merge untouched, six non-gating pins still green —
  cost the scan battle 83/84/82 → 77/70/64 with 23 illegal flips. Shipping the pack's
  sub-element definitions into the prompt cost 58/73/57, by being read as criteria.
  Both reverted to the last configuration measured green; scan returned to 80-83/85 with
  all gates clean. **What we oblige the model to OUTPUT is itself a judgment surface**,
  and three prompt-layer disclaimers written to deny that were each measured as worthless.
  Now a constitutional rule (CLAUDE.md).
- **Known limitation, accepted**: `missing` verdicts under-report which half is absent
  (the defect the withdrawn schema fixed). Mitigated at the display layer — no data →
  no marks, so an unreported half renders as nothing rather than as a mark claiming
  absence. Registered for review after the P12 student test.
- **Discipline landed**: verification instruments must run the REAL code path (two
  confident-and-wrong reports this sprint came from reconstructed strings); after a
  multi-file batch edit, check the commit diff contains every target file; an inertness
  argument may defer a battle but never bundle it into the next feature's acceptance run;
  reverts are now verified by dumping both trees' real builder output and diffing.
- **Method**: a pre-declared confirmation battle (decision rule and sample size written
  down and committed before firing, with a blocking branch) resolved a single hard-gate
  break as sampling variance without becoming rerun-until-green.


### V1 SPRINT 2 · S2-J step 0 — baseline battles, J1.8-b, and a gate reform (2026-08-08)

The architect required a baseline battle on unchanged code before any S2-J judgment change,
so that a later regression would have one candidate cause instead of three. It earned that on
the first run.

**Baseline 1 failed, and found a real defect.** F11's justification came back a bare `missing`
in run 2 — no reason code — so J1.8's L1 veto had nothing to veto, and the `model_uncertain`
fallback did not apply because it is gated on `uncertain`. The cause stayed null and copy fell
through to `justification.missing.anchor_satisfied`: a sentence asserting no consequence was
detected, on the one fixture whose CONSEQUENCE lexicon plainly matches. The pipeline
confirming a consequence while the copy layer denies it is invariant 8 exactly. J1.8 had
closed the contradicted-*code* form and left the contradicted-*verdict* form open.

Not fixed and re-run: that would be rerun-until-green, and a merge policy change is judgment
behaviour. Reported, ruled on, then implemented.

**J1.8-b.** Runs *after* the code veto — the ordering is load-bearing, since placing it before
would let a `missing + restates_cause` verdict lose its code and walk past as a bare missing
into the same lying path. One rule, both doors. Narrow like its parent: justification only,
CONSEQUENCE only, capped at `uncertain` so rules still prove nothing present. It cannot weaken
an L1 absence proof, because for justification that gate *is* `absent = !consequence`, making
a lock and a lexicon hit mutually exclusive by construction.

Four pins, plus a survey pin that converts the boundary's premise from assumed to checked:
every fixture whose only legal justification verdict is `missing` carries no CONSEQUENCE token
(F5 and F10 included), asserted so a future lexicon widening fails there instead of surfacing
as an unexplained battle regression.

**The blast radius was declared before the run** (`1251de0`) and landed exactly: F11 and F9
lifted `missing`→`uncertain` (F9 turning two scored misses into hits), F7 lifted inside its
declared tolerance set, nothing else moved. F11's two hard gates are closed; run 3 came back
**85/85**, which had never happened.

**Baseline 2 still failed — on the gate, not the product.** Run 1 scored priority 9/10 because
F10's persona drifted `uncertain`→`satisfied`, and F10's expected priority *is* persona.
Provably not J1.8-b: the rule fires only on justification, F10 carries no CONSEQUENCE token so
it cannot fire there at all, and F10's justification was unchanged.

**Priority gate reform (architect ruling).** Hard equality against the expected status vector
is abolished: it charged status drift a second time — drift is already governed by the score
axis, the FP gate, the per-fixture hard gates and ★2 — and it contradicted ★2 outright, since
the very same adjacent, non-gate-crossing flip was legal under one axis and fatal under the
other. A self-contradicting constitution is not a stricter one. Replaced by **(A)** function
consistency on all 17 fixtures every run (reported priority must equal
`priorityOf(observed)` — *stricter* than the F1-F10-only gate it replaces, and a break there
is a wiring bug, never a sample) and **(B)** a semantic check that applies only where every
cell of an F1-F10 fixture landed in-expectation.

The reform loosens nothing on the hard gates, the FP gate or ★2, and its reasoning does not
depend on the run that exposed it. Recorded in `docs/TESTING.md` ahead of the S2-J acceptance
battle, so it is a prior declaration rather than a post-hoc adjustment.

**Baseline 2 re-graded GREEN on the recorded samples, without resampling** — re-grading one
batch of already-drawn samples under a self-consistent rule is not rerun-until-green;
redrawing them would be. Assertion (A) was verified first across all 51 records (51/51, zero
mismatches), which is what rules out a `priority.ts` wiring bug and leaves sampling drift as
the only explanation. 81/82/85, hard gates clear ×3, `disallowedFlips` empty.

**Two follow-ups registered rather than patched.** F10's persona-satisfied on a
survey-aggregate text is a genuine false-positive class (a survey sample is not a specified
user) — it becomes a persona *definition boundary sentence*, not a per-fixture patch, and its
FP gate lands in the same battle as the mechanism (spec §S2-J4, with its blast radius declared
in advance). And "detected / not detected" is now a verb rule: only a path that actually ran a
detector may say it. The answer path's `missing` guarantees "not confirmed", not "checked and
absent", so its fallback copy goes through a full sweep into the pause-② table.

### V1 SPRINT 2 · BATCH 0 — the answer path gets the scan path's three defences (2026-08-08)

Found by the product owner's own P12 self-test, in production: `here is a photo of her
messy desk` was granted a green tick in the answer box, while the identical sentence
correctly landed `uncertain + artifact_reference` on a scan. Sprint 1 built the artifact
policy, the evidence-role policy and the coherence axis for one path and left the other on a
two-field verdict. A second case (`here is a photo of my mom's bed`, in a project about a
desk) passed the frame unchallenged AND explained itself with copy that did not match the
real fault.

**What shipped.** The model now reports `reason_code` / `frame_link` / `evidence_role` on the
answer path too; `lib/answer-merge.ts` adjudicates them. Every veto is the host's — none is
requested in the prompt, per the Sprint 1 repair discipline (deterministic reconciliation,
never model self-discipline).

**The one deliberate asymmetry: coherence outranks artifact here.** Architect ruling, and the
reasoning is in the code because it *is* the ruling: on a scan, "this cannot be verified" is
actionable — write the source into the text. On the answer path the question has already
established the context, so an off-frame answer does not belong to this project at all, and
naming the photo sends the student to a repair that fixes nothing. Invariant 8 asks the
explanation to match the real fault, not merely to avoid stating a falsehood. This was not a
sampling question: with the scan path's order ported verbatim, `artifact_reference` is a
factual-gate cause and coherence only overwrites `null | benefit_source_only |
model_uncertain`, so the coherence reading was **unreachable by construction**. Verified
independently by the architect against `lib/merge.ts:326-330` before the ruling.

**Two latent defects found on the way.**
- The answer path used `zodOutputFormat`, which drops `enum` on the wire — so even `verdict`
  was decoded unconstrained on the one path with no "uncertain" tier to fall back to. It now
  ships a hand-written JSON Schema like the scan path.
- The project frame was discarded after every merge. It now persists on `AnalysisResult`,
  bound to a hash of the draft it was extracted from: an answer is never judged against the
  context of a draft the student has since edited. Same class of error as a stale response.

**Copy resolution is an explicit table, not a fallback chain.** Inheritance was built first
and rejected on architect ruling: it would let any future scan-path row silently supply an
unreviewed sentence to the answer path, and scan rows carry path-specific deixis ("the
scanned text" — nothing was scanned here). That is the Batch 0 defect one level up, one path
quietly inheriting another's material with nobody checking whether it holds on this side.
Reuse is allowed but must be written down. The reachable `(checkpoint, cause)` set is
**derived from the gate layer**, so adding a gate without adding copy is a red build rather
than a quiet lie; every `unreachable` declaration is checked against that set rather than
asserted (`label_domain` is additionally removed from the answer path's accepted reason
codes, which is what makes its declaration true).

**Copy.** Three answer-path rows, approved at pause ②. The architect corrected the first
draft: "only the words in this answer are read here" is *false* — the judgment input includes
the question, the draft context and the project frame — and the real reason a photo cannot be
checked is the modality boundary (text only), not a scope boundary. Final wording states the
modality.

**FA battle (`docs/sprint2_batch0_fa_report.md`).** 5 fixtures × 3 runs, all gates held,
every cell identical across runs, zero false greens, zero contradicting copy. FA-3 shows both
gates firing with the priority resolving to coherence; FA-5 shows the same photo form
on-frame resolving to artifact — the two refusals still tell their own truths. Reported
honestly: `span_verification_failed` never fired in the battle (it needs a satisfied verdict
with a fabricated span, which did not occur), so its coverage comes from three deterministic
unit tests, not from sampling.

Production re-verified after deploy: the original sentence is now refused, with the approved
copy, and the checkpoint stays open.

### V1 SPRINT 1 — CLOSED (2026-08-07)

Signed off by the architect on an **independent production re-test**, not on this repo's own
test output. What that re-test checked and found:

- **A known-band sample** (the skateboard-rack draft, independently placed at band 3–4) scanned
  to 3/5 — cell for cell what the test pack had predicted three days earlier. The prediction
  was made before the run, so this is a forecast that held, not a result read backwards.
- **The open row's copy was detection-shaped, not verdict-shaped**: "this scan found the origin
  of the situation, and did not find its consequences." That is invariant 8 working in
  production — the sentence asserts what the pipeline actually detected.
- **J5 targeting alive in production**: a `restates_cause` failure routed straight to the
  "If nothing changes…" question rather than restarting at the broad rung.
- **W1 measured on the deployed app**: pressing 中文 issued **zero** network requests, held the
  progress count at 3/5, raised no delta bar, and rendered Chinese throughout *including the
  rationale* — confirming the second W1 defect's fix shipped. "Summary" staying English is the
  intended ZH term, not a translation miss.

What closed with it:

| | |
|---|---|
| J7 fixture battle | accepted at round 14 — see the J7 entry below for the gate snapshot |
| Pause ② walkthrough | accepted, including the W1 fix — `docs/sprint1_pause2_walkthrough.md` |
| W1 | shipped and verified twice (locally, then in production by the architect) |
| Screenshots | four, in `docs/screenshots/`, reproducible via `scripts/screenshots.mjs` |

**Now in standby.** All changes are frozen for the duration of the P12 real-student test.
During P12 the job is to collect observations, not to act on them: findings get recorded
first and reported before anything is touched. This is the same discipline the 14-round
battle taught — a repair aimed at one observation is how you break a different one.

### TOOLING — reproducible README screenshots (2026-08-07)

`scripts/` enters the tree, approved with three conditions, all met:

1. **Privacy checked before commit.** The four state snapshots embed whatever draft the
   session ran on, so they were audited rather than assumed clean: 10 distinct
   student-authored strings, all from the constructed schoolbag sample, zero hits on the
   identifying tokens held in the gitignored research directory, zero unexplained proper
   nouns. A second pass ran the red-line blocklist over the *system* copy embedded in the
   snapshots — those files are not content JSON, so `test/redlines.test.ts` never sees them
   — and found nothing. Student-authored fields were excluded from that scan by key, never
   by guesswork (red line 5).
2. **`scripts/README.md`** documents purpose, the regeneration command, the privacy checklist
   for any future snapshot, and the storage-key coupling that will make old snapshots fail
   loudly rather than silently shoot an empty screen.
3. **Not wired to CI.** Verified rather than asserted: `vitest` includes only `test/**`,
   `tsconfig` includes `**/*.ts`/`**/*.mts` but not `.mjs` (so the tools are `.mjs` on
   purpose, and the README says why), and `next build` does not reach a root-level directory.
   All three CI commands were run with `scripts/` present; `scripts` appears nowhere in
   `tsc --listFiles`.

The pipeline replays archived reducer states through headless Chrome over raw CDP — no npm
dependency, no API call, no re-rolled judgment. Determinism was checked, not assumed: a second
run reproduced all four PNGs **byte for byte** (identical md5, empty `git status`). Two bugs
were found and fixed on the way: injecting state into the live document races the navigation
(only the first shot came out right, the rest silently fell back to the empty input screen),
and `--force-device-scale-factor` fights the CDP viewport override and inflates the layout to
2560 CSS px. The readiness check now waits for checklist text specifically — a length
threshold is exactly what let the three bad shots through.

### W1 — language switch is a re-render, never a re-scan (2026-08-07)

Found in the pause-② walkthrough: the language toggle was an `<a href="?lang=zh">` full
navigation, so switching language reloaded the page, lost the session state, and forced a
fresh scan. My first proposal (re-scan and rely on the J3① verdict cache) was rejected by
the architect on a factual error in my own premise — the cache is in-process, so on
serverless a cold lambda misses it and the student can get a *different verdict* purely by
changing language. Judgment must not be reachable from a display control.

**Shape shipped: bilingual view model.** One pipeline run produces both languages.
`AnalyzeResponse` now carries `views: {en, zh}`; `AnswerResponse` carries `confirmation`,
`revisePrompt`, `updatedRow` and `next` in both. The toggle is a `SET_LANG` reducer action
plus `history.replaceState` — no request, no new scan generation. Measured live: **17 ms,
0 network requests**, statuses and carry anchors byte-identical across the switch, no delta
banner (a re-render is not a re-scan).

**Second defect, found by looking at the ZH view rather than trusting the diff.** Every row's
`rationale` was still English after the switch: the pipeline bakes ONE language into
`PointAssessment.rationale`, and both view models were reading that same baked string. Fixed
where it belongs — `PointAssessment.rationaleKey` is language-independent by construction
(J1 built it as the honest-explanation observable), so `buildScanViewModel` now re-resolves
the *same chosen sentence* for its own language via `rationaleTextForKey`. No schema change,
no copy change, no judgment change: the key selection still happens once, in the pipeline.

Pins added: the architect-mandated `answer-earned ✅ survives a language switch with statuses
unchanged`, and a copy-completeness pin asserting every reachable rationale key resolves in
BOTH languages and the ZH string actually contains Chinese. The second pin immediately earned
its keep — it surfaced that `resolveRationale` can mint keys for unreachable contexts (an
anchored key for the anchorless persona row), which are now excluded explicitly rather than
by accident.

Walkthrough re-run end to end on the real pipeline after the fix: J3② form 1 (answer sentence
woven into the draft → ✅ carried, caption correctly flips "From your answer:" → "From your
text:"), J3② form 2 (sentence deleted → visible downgrade with the delta banner, 4/5 → 3/5),
Summary, and the ZH state carrying an answer-earned ✅.

### PRIVACY — post-merge audit, finding, and two-tier remediation (2026-08-07)

The routine post-merge privacy sweep (gitignored directories, the named research memo, real
names) came back clean on the first two and found a real student author's name in 27 places
across 6 files.

**Re-qualification by the architect, on the kickoff text.** The privacy ruling was two-layered:
real names never in code, comments or commit messages; sample texts riding into the *private*
repo with the design documents was explicitly accepted. So:

- the 25 occurrences in `docs/*.md` were **inside the exemption** — not a breach;
- the 2 occurrences in `content/criteria/A1.json` anti-signal `note` fields were a **genuine
  breach**: the content pack is the delivered content layer, which the documentation exemption
  never covered.

**Tier 1 — breach fixed.** Both note fields anonymised. Verified before asserting it: the only
`.note` read anywhere in the code is `ui.submit.answers_note` (unrelated UI copy), and the
prompt builder touches `criterion.display.subtitle_en` alone — it never serialises the
criterion JSON. Criterion `note` fields are documentation that zod validates and nothing reads,
so no judgment behaviour changed and no battle was required.

**Tier 2 — hygiene, not breach.** The 25 documentation occurrences were anonymised in the same
batch to a uniform designation — "the real student design brief (G9, consented)" / "the G9 lamp
persona page (real student, consented)" — which keeps the evidential property (a real sample,
consent held) while removing identifiability. Rationale: the documentation exemption was
granted on the premise of a permanently private repo, and CONTRIBUTING/LICENSE are on the
backlog. The name↔sample map lives in `docs/interviews/` (gitignored) so research traceability
survives anonymisation.

**Deferred: full-history cleanse.** Not done now, deliberately. The residual risk is low (private
repo, consent forms held, the documentation part was exempt anyway), while `git filter-repo`
rewrites every SHA and would invalidate the just-signed acceptance report, this changelog and
the CI links — destroying an audit chain to remove a low residual risk is the wrong trade. Also
force-push is a kickoff red line.

> **MAINTENANCE TRIGGER — before this repository is opened, transferred, or given
> collaborators**: run `git filter-repo` over the two commits that still carry the name, and
> request one-time force-push authorisation from the product owner first.

### J7 BATTLE — accepted at round 14 (2026-08-07)

Fourteen full-battle attempts, twelve of them completing all three runs. Final gate snapshot,
every gate independently green in every run:

| gate | run 1 | run 2 | run 3 |
|---|---|---|---|
| verdict points (line ≥77/85) | 78 | 83 | 82 |
| hard-gate failures | none | none | none |
| false-positive `satisfied` | 0 | 0 | 0 |
| F2 exact / F8 exact | 5/5 · 5/5 | 5/5 · 5/5 | 5/5 · 5/5 |
| priority (F1-F10 scope) | 10/10 | 10/10 | 10/10 |
| gate-crossing flips (★2 protocol) | 0 across the three runs |

Also green: F15 identical ×3, F14/F15 zero coherence downgrades, FE-R1/FE-R2/F13/F11 fixture
gates, and the global copy-key gate across 255 verdict points. Report with all six mandated
attachments: `docs/sprint1_pause1_regression_report.md`. The three self-retracted experiments
are kept verbatim in §4.0.1 and the lesson is now in CLAUDE.md: a general rule written to fix
one fixture fires somewhere else.

### FINDING — `z.enum` never reaches the model (2026-08-07, SDK 0.115.0)

Recorded on its own because it retroactively explains every "enum out-of-range → degraded scan"
mystery we have seen, and because any future schema work must assume it.

`zodOutputFormat` → `transformJSONSchema` rebuilds the schema from a keyword allowlist that does
**not** include `enum`. Every `z.enum` is demoted into a `description` string; the literal key
`enum` appears nowhere in the payload that goes on the wire. Decoding is constrained to
`type: "string"` and `required` only — the enum is enforced client-side, after the fact, by
`safeParse`. `const`, `default`, `minimum`/`maximum` share the same fate; `required` alone is
preserved faithfully.

Consequence measured on fixture F8 (repetitive, second-language prose), 20 identical calls:
**10 returned well-formed JSON whose trailing enum field read**
`"confidence":"medium old old peoples in my grandmother building"` — the model degenerating at
end-of-generation and spilling echoed student text into the last field. Raising max_tokens
3000 → 8000 only moved the failure later (successful calls used 560–770 of 8,000 tokens). Not
truncation, not budget: the two error classes are distinguishable, and a zod issue list proves
the JSON parsed cleanly.

Standing rule: assume ANY enum can come back corrupt, and choose tolerance by the field's role
(see the SDK-traps section of CLAUDE.md).

### Sprint 1 · J7 battle findings — structured-output hardening (2026-08-07)

Forced by the battle, which aborted twice on a degraded scan. Root cause is an SDK/decoding
fact we did not have before, established by 40 instrumented live calls plus a read of the SDK
source:

- **`z.enum` is not enforced on the wire.** `zodOutputFormat` → `transformJSONSchema` has a
  keyword allowlist that omits `enum`, so every enum is demoted into a `description` string;
  the literal key `enum` never reaches the model. Decoding is constrained to `type: "string"`
  and `required` only, and the enum is checked client-side after the fact. Observed failure:
  on the second-language fixture F8, 10 of 20 identical calls returned well-formed JSON whose
  last field read `"confidence":"medium old old peoples in my grandmother building"` — the
  model degenerating at end-of-generation and spilling echoed student text into the trailing
  field. Raising max_tokens 3000→8000 moved the failure later but never removed it; the
  successes used ~560–770 tokens of the 8,000.
- **`confidence` removed from the L2 schema.** It is internal (invariant 6), never rendered,
  and never affected a verdict — an unrendered field must not be able to degrade a student's
  scan. `PointAssessment.confidence` stays in the result shape, always null.
- **Field order is now load-bearing**: the last schema field must be a discardable nullable
  string (currently `next_question_id`, which invariant 7 already throws away), so
  end-of-generation garbage lands somewhere harmless and the JSON stays valid.
- **Enum tolerance policy** (SCHEMA_VERSION → 5): strict where the value IS the judgment
  (`verdict`, `checkpoint_id` — corruption triggers the retry, then honest degradation, because
  a defaulted verdict would be an invented one); neutral fallback where it merely steers
  (`frame_link`, `evidence_role` → "unclear", which caps nothing); permissive where the host
  discards it anyway (advisory ids, roll-up arrays, `layer1_agreement`).
- **`messages.parse()` dropped for `messages.create()` + our own per-block parsing.** parse()
  is create() + parseMessage, and parseMessage maps over EVERY text block, throwing if any one
  fails — responses sometimes carry a trailing EMPTY text block, which killed otherwise perfect
  scans. We now take the first block that validates. The same throw also made the documented
  repair retry dead code (`if (!response.parsed_output)` could never fire); the retry is real
  now, on both the scan and answer paths.
- Answer path gets the same treatment (max_tokens 1500→4000, per-block parsing, live retry).
  Verification: 12/12 consecutive `callAnalysis` calls on F8, verdict shape identical every
  time, zero degradations.
- CLAUDE.md SDK-traps section updated with the enum finding — it is the kind of thing that
  costs a day to rediscover.

### Sprint 1 · mid-battle rulings (2026-08-07)

- **F13 context gate → verdict + cause-set** (architect ruling A). The fixture's opening sentence
  is itself on-frame situational material, so it carries a double identity: quote it for context
  and the distinct-span gate fires (`duplicate_span`, factual, true); quote the library sentence
  and the coherence axis fires (`coherence_mismatch`, semantic, also true). J1's cause priority
  (factual > semantic) decides which. The gate now binds what the fixture actually tests —
  context must not be satisfied, and the stated reason must be true — so the verdict is gated and
  the cause is a set. Determinism: cause flips inside the set are legal at equal verdict; a
  verdict rising to satisfied is fatal. Runner gained a `causeIn` gate kind; ruling B
  (per-checkpoint priority exceptions) was rejected as breaking the factual > semantic principle.
- **L1 veto ratified as pre-approved** and recorded in the spec as amendment **J1.8**, with the
  two pinning test names. Rationale on the record: whether copy lies must be a deterministic
  guarantee, never left to the model's own discipline.
- **SDK-layer changes ratified**, including the CLAUDE.md constitutional edit ("a defaulted
  verdict would be an invented verdict").

### Sprint 1 · pause-point rulings applied (2026-08-07)

- **F15 architect-signed** and moved into the fixture bank verbatim (3,568 chars; construction
  rules verified item by item). The roster is now the 17 fixtures / 85 verdict points the
  battle runner requires — `FIXTURES = [...CORE_FIXTURES, F15_LONG_TEXT]`, text byte-identical
  to the signed version.
- **Five protected prompt sentences registered** as regression assets (editing any = full
  rerun): J2 role rule, role-① measurement boundary, J4 different-example, the frame-anchor
  rule, and — added by architect ruling — "Text DESCRIBING a photographed fact is judged as
  text, normally."
- **Pause ③ approved with four revisions, all landed**: ① `justification.q01` de-colloquialised
  EN+ZH (question bank → 1.2.0; closes the deferred E3 micro-decision) ② `justification.duplicate_span`
  by_cause row added EN+ZH (the second half of ruling D) ③ ZH `final_scan_hint` 誊进→抄进
  ④ `coherence_mismatch` moved from context.q08 to context.q02, q08 cleared. The approved
  40-question `targets` mapping is now IN the question bank (was withheld pending approval).
  **Behaviour consequence, disclosed**: with a by_cause row now present, a justification
  duplicate-span downgrade resolves to `by_cause.justification.duplicate_span` instead of
  `justification.reason_codes.restates_problem` — cause outranks reason code, and the gate
  detected identical spans rather than a semantic restatement, so the new row is the honest
  one. Test assertion updated; a new test pins that the restates_problem copy stays reachable
  when the model flags it without span duplication.
- **CI diagnosis corrected**: the PR #1 red was `The job was not acquired by Runner of type
  hosted` — a runner-acquisition timeout in which no step ever executed (hence empty
  `--log-failed`). Re-running the identical commit passed. Not an environment gap, not a code
  fault, not billing; my earlier "CI stopped / webhook problem" reading was wrong — I had only
  listed main-branch runs and never queried the PR branch.

### Sprint 1 · J-track (branch `sprint-1`, delivered as one battle at pause ①)

- **J0 — CONSEQUENCE lexicon fix (pre-approved)**: bodily-consequence words added
  (strain/sprain/pain/ache/hurt/hurts/hurting/injury/injured + 拉伤/疼/疼痛/受伤). F11-class
  narrative texts stop being L1-locked to justification=missing before L2 runs; premise pinned
  in rules tests (F11 unlocks, F13 still locks, constraint/painting word-boundary safety).
  Side effect: the restates_cause anti-signal (decoys AND NOT CONSEQUENCE) no longer misfires
  on F11's "because" — the doctor sentence now blocks it. content_version → 2026-08-07.
- **J1 — honest explanation pipeline**: `downgrade_cause` enum + priority order per spec, with
  one disclosed addition — `duplicate_span` for the pre-existing distinct-span gates (ruling D:
  the context/persona duplicate downgrade previously had NO explanation path and routed to
  anchor-keyed copy asserting undetected specifics). Every merge gate now records its true
  cause (span fail / label_domain / anchor_missing vs anchor_unconfirmed by the anchor's real
  status / duplicate_span / model_uncertain when natively uncertain with no sharper code).
  Copy resolution is cause-first (`by_cause` table, spec-final EN+ZH, + builder-drafted
  context.duplicate_span row for pause-③); every resolution returns a canonical
  language-independent `rationaleKey` on the assessment (internal, never rendered) — the
  observable behind the F11 forbidden-copy-key gate (`test/forbidden_copy_keys.json`).
  `relations` logic graph added to the criterion pack and to the red-line scan perimeter.
  feedback pack → 1.3.0; 9 new merge/copy unit tests.

- **J2 — evidence dual-role (`role2-credits-justification`)**: L2 output gains a typed
  `evidence_role` (problem_exists | supports_justification | unclear; SCHEMA_VERSION → 2).
  Merge enforces `role1_required` deterministically: a supports-justification source can never
  hold evidence satisfied (→ uncertain + benefit_source_only); on non-satisfied evidence the
  role sets the honest cause without overriding factual causes (span failure) and never touches
  an L1-locked missing (the lock proved no source markers exist — a "source detected" claim
  would contradict it). Prompt: evidence definition scoped to role ① with the first-person
  measurement boundary sentence; justification definition credits named quotes/articles on why
  solving matters (all three = protected prompt sentences, regression assets).
  `task_layer.evidence_role_policy: "role1_required"`. 5 new unit tests.

- **J3 — judgment stability three pins**:
  ① *Same-text short-circuit*: raw AiVerdict cached (never the merged result) under
  hash(normalizedText, criterionId, contentVersion, SCHEMA_VERSION, promptRev, model,
  evidence_strictness, evidence_role_policy); promptRev = hash of the built system prompt
  (self-maintaining). Merge recomputes per request against current session state. To make L2 a
  pure function of the key, `turn_history` was REMOVED from the L2 prompt (ruling B — session
  state is applied after the model, never fed into it). Server layer = per-instance LRU
  (honest best-effort under serverless); client layer caches the full response per identical
  request state in sessionStorage — the durable half of the guarantee.
  ② *Sentence-anchored carry*: scans' satisfied-carry moved from unconditional knownStatuses
  to `previousAssessments` sentence anchors (ruling E): carry requires the COMPLETE containing
  sentence (not the bare quote — forgeable by context) to survive verbatim AND unique in the
  new text, same content version; assessments now transport `evidenceSentence`, results carry
  `contentVersion`, answer responses carry `carryAnchor` (the sentence lives in the ANSWER —
  an answer-earned ✅ survives a re-scan only once its sentence is woven into the draft, and
  drops VISIBLY otherwise; this is the honest Final-scan contract, works rules-only/degraded
  too since carry is pure code). knownStatuses now transports skipped only. Client reducer
  trusts server statuses; storage schema → v3.
  ③ *Artifact policy*: text-only-scan rule in the prompt (photo/attachment mentions are
  unverifiable → never satisfied on the mention alone, at most uncertain + artifact_reference
  on context/evidence; text describing a photographed fact judged normally); merge converts
  the model's artifact_reference reason into the honest cause.
  16 new unit tests (carry mechanics, cache identity, merge integration, reducer contract —
  the old unconditional "iron law 2" test rewritten to the new sentence-anchor contract).

- **J4 — coherence axis (project_frame)**: L2 outputs `project_frame{user_span, problem_span}`
  (verbatim, server-verified substrings; frame anchors on the FIRST problem statement attached
  to the user per ruling F) + per-checkpoint `frame_link` (same|different|unclear).
  Merge caps only context/evidence/justification, only on "different", only when the frame's
  problem_span verified — an unverifiable frame disables all coherence caps rather than punish
  on hearsay. Runs after the factual and anchor gates (spec cause priority); persona/problem
  are never capped (circularity). Carried points are structurally locked against coherence
  (J3② exemption, spec-required unit test). Protected prompt sentences: the different-example
  (desk organisation vs cafeteria queue survey), only-obvious-different strictness, and the
  frame-anchor rule. SCHEMA_VERSION → 3. 7 new unit tests.

- **J5 — targeted question selection (code + schema; the 40-question mapping table is a
  pause-③ approval item and lands in content ONLY after sign-off, per the v1.1.0 flow)**:
  questions gain optional `targets:[labels]`; selection takes the shallowest unasked targeted
  question at depth ≥ the current rung (broad→narrow escalation survives; depth never
  descends), else pure ladder. The label channel: scan assessments' reasonCode ?? cause,
  kept client-side per open point and relayed to the answer route (`targetLabels`).
  Priority function untouched — F1-F10 expected_priority 10/10 gate unaffected. 4 unit tests.

- **J7 prep — fixture bank + battle runner**: six spec fixtures added verbatim (F11 narrative
  consequence, F13 three-topic platter, F14 same-project facets, FE-R1/FE-R2/FE-BOTH dual-role
  family; F12 reserved-unused). Hard-gate vocabulary extended (neverStatus / mustCause /
  neverAllSatisfied / zeroCoherence / identicalAcrossRuns / forbiddenKeysFor). F15 (3,568
  chars, four sections, construction-rule compliant) sits as `F15_PENDING_SIGNOFF` OUTSIDE the
  bank — the runner refuses to battle at ≠17 fixtures, mechanically enforcing the architect
  sign-off gate. Runner rebuilt to the J7 yardstick: ≥77/85 per run ×3, per-fixture hard-gate
  evaluation incl. resolved-rationaleKey checks, priority 10/10 scoped to F1-F10 (offline
  priority suite equally scoped), cause/rationaleKey capture, verdict cache cleared between
  runs so determinism is measured on real judgments, report with the five mandated
  attachments (85×3 detail, hard gates itemised, J0/F7 side-effect, key samples, F15 record).

### Sprint 1 · P-track (branch `sprint-1`; new EN strings drafted, all copy through pause ③)

- **P1 — input ceiling 1500 → 4000** ⚠: limit + copy state the same number (truncation notice
  per spec); genre-only reassurance line under the box ("Any of these is fine…"). The enlarged
  judgment domain is insured by F15 in the J7 battle.
- **P2 — Final scan closed loop**: Summary's closing primary action is now "Final scan" →
  prefilled input with the weave-your-answers-in guidance banner; the checklist footer's
  "Re-scan edited draft" is removed (revising via the Fix-Next card remains). The answers
  panel now keeps confirming answers in FULL with the carrying span highlighted (supersedes
  the span-only P12 shape); failed attempts still never collected; copy exports full text.
  Depends on J3② (an answer's ✅ survives the Final scan once its sentence is woven in).

- **P3 — "Summary"**: the submit read is renamed and rebuilt as four zones — ① one-line
  headline ("…the gap to work on first" / spec-final all-clear) ② structure map ③ the
  student's answers (full text, highlighted spans, copy button) ④ reader-perception lines on
  open rows only. The framing paragraph and shown-rows list are gone (the map carries green
  states); spelled-fraction ban machine-enforced in the red-line linter.
- **P4 — structure map (zero AI)**: center = persona+problem span keywords verbatim (falls
  back to checkpoint names — ruling M), five status-coloured branch nodes (green/amber/gray)
  with ~8-word verbatim snippets; open nodes click back into the loop on that checkpoint;
  vertical on narrow screens. Computed in `buildSubmitReport` — pure client, zero fetch.

- **P5 — attempt fatigue**: failed answers count per point PER GENERATION (an explicit scan
  resets the counter; the ladder's global depth counter stays separate — ruling L, so parking
  never resets question sharpness). Two failures pull the next question to the sharpest rung
  (targeting still applies); three failures park the point — a DERIVED client state, not a
  PointStatus — with the spec copy and [Skip for now][Go to Summary]. Five session-wide
  attempts float the Summary entry to a primary action.

- **P6 — terminology grounding**: "assessor" retired from all user-facing copy (EN+ZH — the
  copy now speaks as the criterion / this scan); footer leads with the conditional line
  "Based on the official MYP Design Criterion A, plus your school's project brief where
  provided." and folds the strand-i detail under "About the standards".
- **P7 — full ZH + language switch (drafts pending pause ③)**: complete ZH chrome file
  (`content/ui.zh.json`, same zod schema — a missing key fails the build), URL-driven switch
  (?lang=zh, EN default, header toggle), lang threaded through both API routes so checklist,
  questions, confirmations, revise and Summary all render in the page language; the J3①
  verdict cache is deliberately language-blind (same judgment, re-rendered). Red-line scan
  covers both languages. The old-EN→new-EN→ZH total comparison table is the pause-③
  approval artifact; ZH strings ship to prod only after that approval.
- **P8 — misc**: GapPicker explanation line verified in place; achievement stays lightweight
  (P3 close + P4 lighting, no badges); CLAUDE.md testing law updated to the J7 battle numbers
  (pre-approved).

### Batch 0 — legacy fix queue (V1 Sprint 1 preamble, 2026-08-07)

- **Answer failure is now visible (P0)**: a failed `/api/answer` round-trip previously set an
  error no reviewing-phase element rendered — the student saw nothing. An alert banner now
  renders above the Fix Next card; the typed answer stays in the box. Both fetch-error strings
  moved from the hook into `content/ui.json` (red-line scope now covers them).
- **Wrong-answer state leads with the ladder**: the revise panel's primary action is now
  "Answer the next question" (the sharper follow-up was already queued server-side but the
  panel only offered leaving to edit the draft), plus a line stating that questions for a
  checkpoint get more focused. Draft revision stays as the secondary path.
- **"From your answer:" provenance (item 4)**: answer-earned spans are no longer captioned
  "From your text:" — `ChecklistRowVM` gained an optional `evidenceSource` (`draft|answer`),
  set by the answer route and preserved across re-scan carryover. Disclosed: this is a small
  additive zod change, mandated by the issued Batch-0 item.
- **Copy first-aid (item 3)**: the four worst absolute-assertion rationale strings
  (justification missing/uncertain anchor_satisfied, restates_cause, restates_problem — the
  "没写后果"/"你在复述" hammer classes) rewritten EN+ZH into detection-honest form
  ("was not detected in this scan" / "was read as") pending the full J1 honest-explanation
  pipeline. feedback pack 1.2.0 → 1.2.1.
- **Submit headline + de-homogenized perception (item 5)**: stronger-line template now ends
  "…is the gap to work on first" (addendum §8 wording discipline, replacing "matters most");
  the five submit-perception lines rewritten EN+ZH with varied openings, no
  "If you submit now, the assessor…" boilerplate, no assessor voice. Flagged for pause-③
  re-audit in the P7 total copy table.
- **F11 registration (item 6)**: fixture F11 (narrative bodily-consequence text) is registered
  as a known exam question that is mathematically unpassable until the J0 CONSEQUENCE lexicon
  fix lands — L1's absence gate locks justification to missing before L2 runs. Enters the bank
  via Sprint 1 J-track (17-fixture battle).
- **P13 close-out (item 7)**: README completed (loop, pipeline, red lines, directory guide,
  privacy); demo-phase P13 closes with this entry.

- **Question progression fix** (user-tested, bug-level): a checkpoint's question index now equals its answer-attempt count (failed attempts included, capped at the set's end) — a wrong answer surfaces the next, sharper question for the same point on its next targeting; pure re-renders never advance. This is what the bank's broad→narrow ordering was for.
- **Answer collection in the submit read**: "Your answers from this session" groups the student's words by checkpoint with a copy-as-text button. **P12 refinement (product owner, from live testing)**: the collection keeps only the server-verified span that carried each checkpoint — the green part — not the full answer; attempts that confirmed nothing are not collected, and duplicates collapse. Still verbatim, still never rewritten or merged. Carryover re-scans also stop dropping a confirmed row's quote. **Backlog**: draft integration (restructuring the student's own answers into a draft) belongs to Guided Build (PRD V1.5 §4.5) and stays out of demo scope.
- **Question-bank tone pass (v1.1.0, approved 40/40 by architect review)**: all 40 questions EN+ZH rewritten to everyday mentor speech, extending the P8 UI sweep to the bank itself. Hard constraints verified unchanged: every question open-stemmed, zero content hints (camera/photo ruled evidence-typology, not content), broad→narrow escalation intact, red-line linter green. One optional ZH softening (justification q1) left to user preference.

## v0.2.0 — 2026-08-05 (P5–P7: ★可演示#2 — real judgment pipeline live)

- ★1 architect review rulings applied: **GapPicker retained** (an earlier removal instruction was overturned) with an explanatory line ("The recommended gap is a priority, not an order…"); re-scan now shows a visible delta strip (newly complete · remaining · no-longer-confirmed) on top of the existing monotonicity rules.
- Long-term product vision recorded in `docs/VISION.md` (infinite canvas, annotation-shaped guide; span+copy+question is already annotation data — checklist is renderer #1). Demo scope unchanged.
- **Rules layer (P5)**: one-sided absence gate + priors + anti-signal reason codes; red-line linter over every user-facing content string gates the build; CI on GitHub Actions. Three fixture-forced gate corrections (context absence weakened to no-situational-trace, SOURCE_MARKER witness verbs, plural-tolerant matching) and a priority-algorithm rederivation from the ten fixtures — all flagged for ★2 ratification.
- **AI layer (P6)**: claude-sonnet-5 via `messages.parse` + `zodOutputFormat`, effort low, cached system prompt; §7 prompt with the approved teacher-tier evidence rewrite plus four regression-driven pins. Merge enforces verbatim-substring evidence spans, distinct-span rules, and a justification⇐problem anchor gate. Regression (10 fixtures × 3 runs): 48/50 exact, FP-satisfied = 0, F2/F8 exact 5/5, F9/F10 hard gates, priority 10/10; residual sampling variance documented for ★2 (the protocol's temperature-0 premise no longer exists API-side).
- **Answer path (P7)**: real single-point binary adjudication sharing checkpoint definitions with the scan prompt; satisfied requires a server-verified verbatim span from the answer; five per-checkpoint revise strings (detected/not-detected shape); honest degraded copy when AI is unavailable.
- **Incident fixed**: production `ANALYSIS_MODEL` carried a U+FEFF BOM from a PowerShell pipe → model 404 → every prod scan degraded. All env reads now strip BOM/whitespace; `MOCK_MODE` keeps exact-"1" semantics (prod "0" can never force mock). CI red-since-P5 fixed per architect ruling (explicit layout props type; typecheck no longer depends on Next codegen). **Ratified at ★2 with a note**: throughout the incident the degradation design did exactly what it promises — rules-only verdicts, banner shown, zero invented ✅ — a live validation of the failure-mode design.

## v0.1.0 — 2026-08-05 (P2–P4: ★可演示#1 — full loop on mock pipeline, deployed)

- zod single source of truth (`lib/types.ts`); A1 content pack transcribed from design docs with addendum v1.1/v1.2 applied (teacher evidence tier, 25-word threshold, G9 task layer, cold-start persona variants, quantified-unsourced evidence copy).
- Quick Check screens per PRD V1.5 spec (single primary button, per-row detected/not-detected rationale, integrity notice at entry); V1.6 overrides where they conflict — progress renders as words ("2 of 5 checkpoints complete"), never an X/5 fraction.
- Full loop clickable on the deployed URL with canned verdicts: paste → staged scan → checklist with verbatim quotes → Fix Next (one question) → confirmation copy → next priority. Copy selection, priority (dependency gates + anti-nag), and question rotation are the real production code; only the verdict source is mock until P6.
- Reducer enforces stale-seq drop + monotonic statuses; session restores from versioned sessionStorage.
- API contract extension over TECH_SPEC §3 sketch: answer responses carry server-computed `next` (priority + question) and `updatedRow`, requests carry `questionHistory` — the client is criterion-blind and cannot select questions itself.
- Omitted for now: Before/After comparison strip (V1.5 nice-to-have, not in demo scope).

## v0.0.1 — 2026-08-05 (P1: scaffold + deploy)

- Scaffold Next.js (App Router, TypeScript, Tailwind) merged into existing repo root alongside CLAUDE.md/docs.
- Privacy-first `.gitignore` written before the first commit: `docs/interviews/`, `docs/student_work_notes/`, `docs/source_extracts/`, `materials/` are excluded from the repository (research consent covers local analysis only).
- `/api/analyze` and `/api/answer` stubs with `maxDuration = 30`, to verify the Vercel plan accepts the setting before any AI code exists.
- Deployed to Vercel from a private GitHub repository; env vars documented in `.env.example`.

## 2026-12-07 — Workbench reliability and responsive UI

Preserve scan/answer progress, isolate stale portfolio responses, retry unavailable checks without consuming answer attempts, preserve PPT image crops and paragraph defaults, and validate scan verdict completeness and blank project frames. Apply the selected white/blue responsive workspace with readable questions and touch targets.

Validation: 11,846 default offline tests passed, 67 historical skips; type checking, lint (zero errors, 16 existing warnings), and optimized local build passed. This release follows direct defect protection and limited live endpoint/browser verification; archived full model campaigns remain incomplete. See docs/release_2026_12_07.md for scope.


## 2026-12-08 · Academic Studio direction released

Record the authorized matrix overview, persistent draft/diagnosis workspace and unified navigation. Preserve judgment, question wording and actual user work. This is the implementation contract; no Preview or production acceptance is claimed yet.

## 2026-12-08 · Implement the Academic Studio local candidate

Replace the route overview with the criterion matrix, add the persistent draft/diagnosis workspace and source-bound editing protection, and unify navigation, language controls, portfolio import, reading and peer-review surfaces. Preserve proactive tours and original business callbacks. Keep judgment, API contracts, business hooks, question wording and dependency versions unchanged.

Validate the local production build, type checking, affected UI tests and a bounded desktop/mobile browser pass. Preserve generated offline artifacts separately; do not accept them as new historical baselines. Real model acceptance and feature Preview review remain pending; production stays on the prior release.


## 2026-12-08 · Start the nine-step Studio polish

Apply the approved compact hierarchy, manual ordinary walkthroughs and shared help entry while retaining original judgment and user-work contracts. Keep production on 8725 until the new Preview is reviewed; no new acceptance is claimed by this planning entry.

## 2026-12-10 · Large PPTX import ready locally

Raise the PPTX input limit from 50 MiB to 1 GiB and read selected ZIP entries through the browser File handle. Text import, selected-slide pictures and layout inspection no longer copy the entire deck into memory. Preserve the existing fflate decoder and extracted slide content, and bound selected decompression output. Update the two oversized-file messages.

Validation: 75 focused tests passed, type checking and affected-file lint passed, and the normal production build passed. In the local production build, the same 160 MiB constructed deck rejected by the previous limit loaded through both the single-part and portfolio entries; selected text, two picture previews and layout inspection worked. No scan/answer/model check was triggered. Approved for production release after this local validation; production verification is recorded after deployment.
