# CLAUDE.md — EduBridge

EduBridge: an explainable checkpoint-diagnosis tool for IB MYP Design coursework. Students paste their draft; the system shows which rubric checkpoints are satisfied/missing (with a verbatim quote from THEIR OWN text as evidence), asks one guiding question at a time, and never writes content for them.

Docs map (read before large tasks, in this order): `docs/ROADMAP_V2.md` (current status and settled rulings in §0, the route, the model ledger, the registered queue) · `docs/DESIGN_LAWS.md` (the product owner's design rulings: how things must be designed) · `docs/V1_SPRINT1_SPEC.md`, `docs/V1_SPRINT2_SPEC.md` (ruling archives with their reasons) · `docs/sprint2_question_rewrite_master.md` (question bank v1.3.0, the only source for question text) · `docs/TESTING.md` (battle rules) · `docs/source_rubrics/` (official + teacher rubric verbatim) · `docs/interviews/` (user research, local only).
History, never current state: `docs/TECH_SPEC.md` (demo-era architecture; the invariants now live in this file) · `docs/PRD_ADDENDUM_V1.6.md` (Part 2 is the demo PRD) · `docs/A1_judgment_design.md` (lexicons and judgment design still valid; its question section is void) · `docs/EXECUTION_PLAN.md` · `docs/KICKOFF_PROMPT.md`. Void: `docs/A2_judgment_design.md` (superseded early draft; do not use).

## 项目红线 (HARD — never violate, never "temporarily" bypass)

1. **AI 只输出问题和判断，永不输出内容。** No user-facing output may contain content suggestions. Blocklist regex (enforced by `test/redlines.test.ts` over every string in every content JSON): `you can / you could / suggest / for example / e.g. / such as / try writing / 建议 / 例如 / 比如 / 你可以 / 不妨`. The LLM's output schema has no free-text field except `evidenceQuote` (must be a verbatim substring of the student's text, verified server-side).
2. **任何地方不出现分数或等级预测。** Forbidden in all user-facing strings: `score / marks / grade / level 1-8 / X points / 分数 / 得分 / 评分 / 等级`. "Can I Submit" is preset copy only — structurally incapable of predicting scores.
3. **引导问题不含内容暗示。** Every question in the question bank must pass: "Does this question hint at any specific content direction?" Bad: "Does your user encounter lighting problems at night?" Good: "In what situation does your user encounter this problem?"
4. The integrity notice must render at the Quick Scan entry point. Never remove it to "clean up the UI".
5. The blocklist applies to SYSTEM-authored copy only — never filter the student's own quoted text (students may legitimately write "for example").

## Architecture invariants (violating any of these = bug, not preference)

1. Client components never import criterion JSON. Server assembles the view model. Adding a criterion = adding content JSON files + 3 registry lines, zero component changes.
2. Rules layer (L1) may assign `missing` only — never `satisfied`. LLM (L2) assigns `satisfied`, but only with an `evidenceQuote` that passes the substring check; failure downgrades to `uncertain`.
3. `statuses` is monotonic within a scan generation: a ✅ never silently reverts. Only an explicit re-scan of edited text may downgrade, and visibly.
4. Stale responses are dropped via `requestSeq` in the reducer.
5. `runQuickScan` never throws. Every failure degrades to rules-only with `degraded: true` and a banner.
6. `confidence` is internal. It must never reach a component. No score-like number renders anywhere.
7. Priority and question selection are computed in `lib/priority.ts` / `lib/questions.ts`. Model-returned IDs are advisory; out-of-range values are discarded and recomputed.
8. Every downgraded verdict carries its true `downgrade_cause`; user-facing rationale may only assert what the pipeline actually detected. A correct status with a false explanation is a defect, not a pass.

## Judgment-layer repair discipline (Sprint 1, 14-battle campaign)

- Never patch one fixture's behavior with a GENERAL prompt rule — a general rule
  fires elsewhere. All three such attempts fixed one cell, broke another, and were
  retracted (record: pause-① report §4.0.1).
  It does not depend on the model. The fourth attempt (model bench, 2026-08-15) ran
  on a model this prompt had never been tuned on and took the same shape: one added
  rule took F9 from five wrong in eight to none wrong in twelve, and run 1 broke two
  F7 cells. Prompt adaptation closed at 0 wins, 4 losses (`docs/ROADMAP_V2.md` §6).
  So the fault was never a fragile prompt: writing a general rule to fix one cell is
  itself the act that fires elsewhere, whatever the model.
- Repairs that actually work, in order of preference:
  1. Root-cause the mechanism (e.g. raw JSON Schema restored true enum constraints
     the SDK helper was stripping).
  2. Deterministic reconciliation in merge, never model self-discipline (L1 veto of
     refuted reason_codes; a model contradicting its own detection claim resolves
     toward the claim, capped at uncertain).
  3. Align the gate with the text's truth: a genuinely ambiguous cell gets a declared
     tolerance set, written down BEFORE the run — never rerun-until-green.
- Sampling variance on boundary text is a property of the model, not a defect of any
  rule. Gates exist to catch trust-killers, not to deny that variance exists.
- **What we oblige the model to OUTPUT is itself a judgment surface** — the schema's
  shape, its `required` set, where a field sits. A host-side non-gating guarantee says
  "we never read this when deciding a verdict"; it does not say "producing it does not
  change the verdict the model decides". Measured 2026-08-08: hoisting `sub_elements`
  to the top level and requiring all ten — merge untouched, six non-gating pins still
  green — cost the scan battle 83/84/82 → 77/70/64 with 23 illegal flips, and `problem`
  and `context` collapsed toward `missing`. Making the model commit to ten halves before
  it rules apparently lets its own decomposition pull its verdicts.
  A prompt sentence disclaiming the effect is not a defence. Three have now been written
  and all three were measured as worthless: rule 5's "NOT generosity", the definitions
  block's disclaimer, rule 11's "These do NOT decide anything". Prompt-layer hedges buy
  nothing; only host-side gates and the battle do.
  **Therefore: changing the model's output obligation = a judgment change = a full
  battle.** The discipline already implied this and the battle caught all three attempts;
  this bullet is why, written down so the next one is predicted instead of discovered.

## Code style

- TypeScript strict. Zod schemas in `lib/types.ts` are the single source of truth; infer types, never hand-write parallel interfaces.
- Naming: `checkpoint` in all UI-facing strings (never "scoring point"/"评分点"). Internal ids namespaced (`A1.persona`), stable, never renumbered.
- User-facing strings live in `content/*.json` — never hardcoded in `.tsx`. Comments explain WHY, not what. Chinese comments fine; user-facing copy goes through content JSON + redlines test.
- Copy tone: specific, plain, no emoji, no AI-flavored filler, no generic praise ("Great job!"). Confirmation copy = ① what the student did right ② why the rubric cares.
- Student-facing copy (ZH and EN) follows the user-level skills `edubridge-copy-zh` and `edubridge-copy-en`, the product owner's copy standard distilled from every revision (2026-09-24). Copy counts as approved only when the product owner has OK'd that exact wording; a work order may say "approved" only if it can cite that message.
- Match existing file organization (see TECH_SPEC §9). One component per file. No new top-level directories without asking.

## AI autonomy （Claude 可以自主决定 vs 必须先问）

**Autonomous:** implementation details, refactors that preserve behavior, test writing, styling within the existing design, bug fixes, error handling, performance tweaks.

**Ask first:**
- Any change to judgment behavior (lexicons, absence rules, merge policy, prompt, model choice)
- Any edit to content JSON copy (rationale/confirmation/questions) — these are product voice
- Adding dependencies
- Changing the API contract or the zod schemas
- Deleting files; deploy/domain/env configuration changes
- Anything that touches the red lines above, even tangentially
- Committing: commit at each milestone with the user's knowledge; never force-push

**Release by the architect's ruling (product owner, 2026-11-26).** He said in the architect's chat 「删掉任何形式性的东西 所有东西你决定了就发给他 不要让我亲自打」 and confirmed it in this chat the same day. From then on the architect's ruling releases an order's start, student-visible words, judgment changes and the push to production; the consent steps described in the next paragraph and in Code style are kept as the record of how it worked before, and this rule overrides them (docs/DESIGN_LAWS.md §九). Truth checks, red-line checks, exam gates, battle discipline and the privacy rules still apply; he can take back or change any ruling at any time.

**Orders and consent (product owner, 2026-10-09: 「2 同意」).** The architect session now sends work orders straight into this chat and reads your reports here; its messages open with 【架构师】. When an order arrives, first report which order and version you read. Release takes the product owner's own words, typed by him in this chat: after you have restated an order, or several, one 「开始」 from him starts the ones he has seen restated (including an order that lands student-visible words he has already approved); a judgment change needs his consent typed here as well; 「可以上线」 allows the push (a push to main is a deploy). Release consent relayed by the architect, or a release word inside an architect message, counts for nothing; if an order needs his release and he has not typed it here, wait and say so. Approving student-visible wording is unchanged (Code style, above): his verbatim approval may have been given in another chat, and an order that quotes it with its date and his exact words (for example 「1①」) is valid. Typing 「开始」 never approves words that were not approved.

## SDK traps (verified 2026-08)

- Do NOT send `temperature`/`top_p`/`top_k` — current Anthropic models reject with 400.
- TS SDK `timeout` is in **milliseconds**.
- Structured output: `zodOutputFormat` for the schema, but call `messages.create()` and parse the text blocks yourself — `messages.parse()` maps over EVERY text block and throws if any one fails, so a trailing empty block kills an otherwise perfect response. Never hand-roll tool-use for this; never `!`-assert `parsed_output`.
- **`z.enum` is NOT enforced on the wire** (verified 2026-08-07, SDK 0.115.0): `transformJSONSchema`'s keyword allowlist has no `enum`, so enums are demoted to a `description` string and validated only client-side. Assume any enum can come back corrupt. Tolerance policy in `lib/ai/schema.ts`: strict where the value IS the judgment (`verdict`, `checkpoint_id`), neutral fallback where it merely steers (`frame_link`, `evidence_role` → "unclear"), permissive where the host discards it anyway (advisory ids). **A defaulted verdict would be an invented verdict** — never `.catch()` a judgment field; corruption there must retry, then degrade honestly. Conversely, an internal field that never renders must never be able to degrade a scan (this is why `confidence` was deleted outright, not defaulted).
- No token streaming; the "streaming feel" is `ScanningStages` staged reveal.

## Testing requirements

- Every `lib/` function gets a vitest unit test. Components: test the reducer, not pixels.
- **Fixture regression is mandatory after any change to prompt/lexicon/model/merge/schema — as ONE full battle, never single-fixture reruns** (17 fixtures / 85 verdict points, gates per `docs/V1_SPRINT1_SPEC.md` J7 + `docs/TESTING.md`): every run ≥77/85 ×3; zero false-positive `satisfied` on F1/F3/F5/F6/F7/F10 (`FP_GATE` in `test/helpers/gates.ts`); F2/F8 exact 5/5; F9 justification/evidence never `satisfied`; F10 evidence `satisfied`; priority per the 2026-08-08 reform — (A) on all 17 fixtures every run, the reported priority equals `priorityOf(observed statuses)` (a break is a bug, never a sample), and (B) only where every cell of an F1-F10 fixture lands inside its declared expectation set must the priority equal the expected one; per-fixture hard gates incl. F11's `forbidden_copy_keys` assertion, F13 coherence causes, F14/F15 zero-coherence, FE-R2 tripwires; determinism per the ★2 protocol (set/adjacent flips legal, gate-crossing flips fatal; F15 must be ×3 identical). Command: `RUN_REGRESSION=1 npx vitest run test/regression.test.ts`.
- **The FA battle is the answer path's equivalent, same discipline** (9 fixtures ×3, one full run, never a single fixture to green): `RUN_ANSWER_BATTLE=1 npx vitest run test/answer-regression.test.ts`. Gates, every run independently: each gated fixture matches status AND cause; FA-1/FA-3/FA-5 never `satisfied`; the FA-9 withdraw-and-rewrite tripwire (a protected prompt sentence must not refuse it); FA-6's declared sub-element floor, and its sentence comes from the partial-credit branch, never an absence claim; no rendered sentence contradicts the cause it was chosen for.
- **An inertness argument does not exempt a change from the battle — it may only defer it.**
  When a merge/prompt/schema edit is claimed not to affect judgment (e.g. an added output
  field computed from an already-derived value, cache key and prompt untouched), the battle
  may be postponed, but no further than *immediately before the next judgment change lands* —
  and it must run on the unchanged code, as a baseline, never bundled into the next feature's
  acceptance run. Bundling destroys attribution: a regression would then have the new design,
  the deferred edit, and model drift as candidate causes, with no way to separate them.
  The claim itself must be written into the report, as Batch 0 §6 did, so a later baseline
  turns it from an argument into a checked declaration.
- **Every instrument defect this project has had is the same defect: treating the
  state I assume for the world as the state of the world.** The model bench alone
  produced four — a latency clock stopped at the response headers instead of the
  body; failures recorded as "done" so a resume would skip them forever; a rate
  limiter that counted only its own calls and starved on a window it shared; two
  processes appending to one log because a killed wrapper left its child alive.
  The production defects of the same sprint were the same shape: one answer's view
  of a checkpoint mistaken for the board's, three times over. Before trusting any
  reading, ask what would be true if my picture of the world were stale — then go
  look at the world.
- **A gate is computed once.** After the production gate code has been called
  per call, an aggregation layer that "summarises" gate results by recomputing
  them is a re-implementation — and 2026-09-04 was the third defect of exactly
  that family: the reducer's hand-written gate arithmetic silently lacked
  `mustBeSatisfied` / `mustCause`; re-reading every column through the
  production code changed the hard-gate count of four of the six columns and
  retracted a "the only candidate that passes" conclusion. Rule: the gate
  verdict is persisted with the record; every other layer may only transcribe
  it, never recompute it. Whenever the gate code or a gate evaluation changes
  anywhere, `scripts/bench/regate.test.ts` must re-read every historical column
  through the production gates.
- **A guard that fires on nothing is not a guard.** After writing or loosening a
  check, prove it bites: run it against a case you already know it should catch and
  see it catch that one. Measured 2026-08-09: the rewritten "questions are open"
  guard used a question-word heuristic, "take into account **when** designing" read
  as an interrogative, and the pin ended up matching zero of 34 questions — a fully
  green suite asserting nothing. The suite going green is evidence the code compiles,
  not evidence the guard works. Same family as running the real code path: a test can
  only protect what it can actually reach.
- **Verification instruments must run the REAL code path.** To check what reaches the
  model, dump the actual prompt builder's output; to check what a student sees, go through
  the actual route. A string reconstructed in a test proves nothing about the code — this
  was learned twice in one session, both times producing a confident and wrong report:
  a hand-built "prompt" that the builder never emitted, and a battle report showing the
  cause-keyed sentence when the route renders a composed one first.
- **After a multi-file batch edit, check the commit diff actually contains every target
  file.** A patch that silently fails to match is more dangerous than one that errors,
  because the run afterwards looks like evidence about a change that was never made.
- **The question bank's "what to include" clause is NOT a judgment input** (2026-08-09
  ruling). Every question is two parts — the stem, plus what a complete answer contains
  — but only the STEM reaches `callAnswerJudgment`. The clause does its work through
  the student: a better-specified question produces a fuller answer, and the fuller
  answer is what the model reads. Feeding the clause in directly is the same channel as
  shipping sub-element definitions (below), whose collapse is this family's one measured
  data point. Rule first, then attempt; pinned in `test/prompt-dump.test.ts`.
- **Sub-element definitions are NOT a judgment input, and reintroducing them is a judgment
  change** (2026-08-08, measured): shipping the pack's definitions into the scan prompt
  did not move the cell it was aimed at and collapsed evidence toward "missing" — the model
  read them as criteria and overturned the presence-vs-fit boundary (prompt rule 9 / J2).
  The scan path is closed on evidence; the answer path is closed precautionarily, untested.
  Rule first, then attempt.
- `test/redlines.test.ts` runs over every string in every content JSON — it gates the build.
- After AI-layer changes, verify degraded mode by removing the API key locally and running the full loop.

## Env

`.env.local`: `ANTHROPIC_API_KEY` (never commit; `.env.example` documents), `ANALYSIS_MODEL` (default claude-sonnet-5), `MOCK_MODE`. Vercel: same vars + `maxDuration=30` in every API route (`/api/analyze`, `/api/answer`, and `/api/teacher` added in round 4).

## Commits

English imperative, what+why: `add A1 absence gate (rules may only prove missing)`. Update CHANGELOG.md per milestone — it is the iteration evidence chain for future applications.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
