# Fix round 3 · ledger

Order: `docs/fixround3_order.md` (architect, 2026-09-29). Product owner, 2026-09-29: 「做修复轮三 docs/fixround3_order.md：第七批之二（coherence 三句中英）照常核查落地；扫描和官方答题加服务器端截止，是架构师定的，照补充令三的做法，跑一场扫描加 FA 验收；你登记的两处老竞态一起修。都过了就上线，评测台和评测结果一起推。」

## Item 1 · copy batch 7b — all six lines held

Batch 7b rewrites the three `coherence_mismatch` lines to "…它和你最先写到的那个问题不是一回事。" / "…it's a different matter from the first problem you wrote." (and replaces batch 7's landed Chinese justification line). Three readers (scan path, answer path, a counterexample hunter) and a referee; counterexamples replayed through the real `mergeVerdicts` / view model / row choice and the real `applyAnswerGates` / `selectAnswerRevise`, and checked against archived battle output. Red lines clean (the throwaway check caught its bait). **The referee held all six.**

**Why.** "最先 / first" is a claim about position, and nothing in the pipeline establishes it:
- the prompt (scan rule 10) defines `problem_span` as the first problem statement **attached to the user** — not the first problem in the text; the architect's own premise says "挂在使用者身上", the line drops it;
- the host checks only that the span is non-null and verbatim (`lib/merge.ts` frame check; `lib/frame.ts` on the answer path), never its position, and the frame is never rendered, so nothing on screen shows the student which problem is meant;
- replayed: a draft that opens with a problem attached to no one (ocean plastic, blocked drains) and then states the user's problem; the setting, source or consequence that belongs to the problem written first is told it is "not the same matter as the first problem you wrote" — on the scan and on the answer path;
- measured: in 18 of 33 archived F7 runs the model framed the draft's **last** sentence, 8 of them with evidence flagged "different" (two in the 2026-09-29 control battle).

The live lines make no positional claim. The live Chinese justification line (batch 7, "…它说的使用者或问题，和检测到的不是同一个。") compares against the **detected** frame and is true in every one of these cases; 7b would replace a true sentence with a false one. Nothing lands.

What stays true of the rewrite, for the architect: "不是一回事 / a different matter" is the prompt's own word and holds on both paths. The claim that breaks is only the pointer. A line that says no more than "a different matter from the problem detected" (batch 7's Chinese justification line already points that way) would keep what 7b fixed without the false pointer.

## Item 2 · the server deadline — acceptance battle, prediction (written before firing)

Code under test: `46d60e1` (the deadline) on HEAD `5e4b618` (item 3 touches only the browser's reducer, which no battle runner reaches). The change moves the SDK's transport retry into `lib/ai/attempts.ts` and bounds every attempt by the deadline; for a normal call — one attempt, answered in under 25 s — the request, its 25 s timeout and the number of attempts are what they were (recording byte-identical; `test/server-deadline.test.ts` "normal" cases against the control battle's recorded results).

**The run.** Scan ×3 (`test/regression.test.ts`) then FA ×3 (`test/answer-regression.test.ts`), production configuration: `claude-sonnet-5`, effort low, `ANALYSIS_MODEL` unset. Both through `scripts/bench/anthropic.vitest.config.ts`, so the meter records each call's latency, HTTP attempts, and now the timeout and retry setting the call was given (`timeoutSent`, `maxRetriesSent`); for Sonnet the meter passes every request through untouched. Outputs under `test/results/fixround3/`.

**Predictions.**
1. **Zero degraded.** The scan runner aborts on any degraded fixture and the FA runner throws on a judgment that failed twice; both complete.
2. **The deadline is never touched.** Every metered call has `timeoutSent` = 25000 and `maxRetriesSent` = 0 (the first attempt starts within milliseconds of the call); no call runs past 25 s; the latency maximum is recorded against the 27 s deadline (the 2026-09-29 control's maxima: scan 15.3 s, answer 7.3 s). Expected call counts 48 and 27, as the control had; a transport retry or repair, if one happens, is reported with the timeout it was given.
3. **FA: every observation inside the control column** (`fa-battle-2026-09-29T07-59-15-444Z.json`; all nine fixtures single-valued there), all FA gates green. Base rate: five consecutive September Sonnet 5 FA battles never left the previous battle's set.
4. **Scan: every cell inside the control column** (`regression-2026-09-29T07-50-48-851Z.json`; the per-cell sets are committed with this prediction in `test/results/fixround3/prediction-sets.json`) — the architect's prediction. **My estimate, from the base rate, before firing: this one is expected to be broken by sampling variance, by roughly 3 to 7 of the 255 cell-runs.** Across eight consecutive September Sonnet 5 scan battles on unchanged code, seven landed 3–7 cell-runs outside the previous battle's sets, and one landed none. **Attribution, declared now:** an out-of-set cell counts against this change only if its call was degraded, shortened (`timeoutSent` < 25000) or retried; a cell whose call was one full, unshortened attempt is sampling variance — the request, its timeout and its attempts were identical to before. The battle's own gates (≥77/85, FP 0, F2/F8, hard gates, priority, ★2 flips) are expected green; two of eight September control battles broke one hard gate each, so a break is reported and never re-run.

### Result (fired 2026-09-29 on `72bd5dc`, after the prediction commit) — transcribed from `test/results/fixround3/check.json`

`claude-sonnet-5`, effort low, both columns on a clean judgment tree, API host `api.anthropic.com`, key from `.env.local`. Records: `test/results/regression-2026-09-29T09-01-44-799Z.json`, `test/results/fa-battle-2026-09-29T09-01-46-538Z.json`, meters and logs in `test/results/fixround3/`.

| prediction | result |
|---|---|
| 1 · zero degraded | **held** — 0 degraded fixtures; the FA runner's six persisted gates all empty |
| 2 · the deadline never touched | **held** — scan 48 calls, FA 27 (as expected); every call given the full 25 s and no retry (`timeoutSent` 25000, `maxRetriesSent` 0), one HTTP attempt each, 0 failed, 0 non-200, 0 answered by another model. Slowest scan call 17.5 s (median 8.6 s): 9.5 s short of the 27 s deadline. Slowest answer 4.7 s. |
| 3 · FA inside the control column | **held** — 27/27 observations inside; every FA gate green |
| 4 · scan inside the control column (the architect's prediction) | **broken by 2 of 255 cell-runs, as estimated (3–7 expected)** — `F3_selfrating_persona.context` satisfied in run 2 and `F13_three_topic_platter.context` satisfied in run 3, both where the control had only uncertain. Each came from one full, unshortened attempt (13.3 s and 9.8 s, `timeoutSent` 25000): **not attributable to the deadline** under the rule declared before firing. |

Scan gates, all green: 83/85, 83/85, 81/85; FP 0; hard gates 0; F2 and F8 5/5; priority (A) clean, (B) no fail; ★2 disallowed flips 0. **Disposition: accepted.** In normal calls the deadline changed nothing measurable; in slow ones it is what `test/server-deadline.test.ts` shows it does.

## Item 3 · two old races — tests first

`test/races.test.ts` was written first and failed on the old reducer in all three behaviours (the answer filed under `A1.problem.q01` instead of `A1.persona.q01`; the teacher block left `pending`; the abandoned scan's late reply applied). The fix (`5e4b618`): ANSWER_START records what the answer was sent for (`answerInFlight`) and ANSWER_OK files it there; Back during a Summary scan abandons the scan — its reply is stale by seq, and the teacher block is settled as a failed scan settles it.

## Go-live · `e593b99`, deployed 2026-09-29, verified on the live site

Pushed with the bench harness and results (`ef3805e`, `c5c12db`) and the architect's docs (`20ee794`); Vercel success.
- **Scan, and batch 7b not landed:** the F13 draft in the Chinese interface scanned normally (not degraded); the Evidence row reads the live line 「检测到了一个来源，但它说的不是文中那个问题。」 and no 7b sentence appears anywhere.
- **Race 1:** with the answer's reply held back 8 s, the student skipped to another checkpoint while it was checked (the card moved to `evidence`, question `A1.evidence.q02`); the answer landed filed under `A1.justification.q01`, the question it was sent for, and only that question was marked asked.
- **Race 2:** a Summary scan held open, then Back: the checklist returned at once, the abandoned scan's seq was retired, the teacher block re-asked and showed its result instead of "checking"; when the browser gave the held scan up 33 s later, its failure was dropped — no error, no pull back into the Summary.
