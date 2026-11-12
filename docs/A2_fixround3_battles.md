# A2 fix round 3 · ledger

The architect's instruction of 2026-11-05: three items, no long order. Items R49, R51 and R52 were registered by A2 fix round 2 (`docs/A2_fixround2_battles.md`).

## Release (the product owner, in the builder's chat, 2026-11-05)

Asked, with the three items set out and the battles named, he chose 「开始」. That covers R49's judgment change and R51's and R52's change to A1's behaviour. On the new line he chose the first version, in both languages. On go-live, the option he chose says: when the three items are fixed and both battles hold every gate, ask him once.

## The three items

**R49: a purpose quote that is only a question doesn't complete the row.**
- **The defect, reproduced.** JL's run 1 raw reply for `A2-F29m`, through the merge, gave satisfied, quoting "How heavy does the base need to be so the lamp does not tip over?".
- **The rule** (`lib/question-span.ts`, `lib/merge.ts`, declared in `judgment_rules.question_span_gate`). On the checkpoints the pack names (A2: purpose only), a satisfied quote that ends in a question mark and holds none of the pack's use phrases ("so I can", "to decide", "以便"…) is lowered to uncertain, with the new cause `question_without_use`. Its lit dot becomes unclear. The host only ever lowers.
- **Offline replay.** Across all 9 complete A2 scan records, 816 satisfied purpose verdicts: it lowers 2 (`A2-F29m` once, `A2-F41` once, both expected missing). **False lowers: 0.** No other satisfied purpose quote on record is a question.
- **Copy.** Batch 14, `by_cause.purpose.question_without_use`, the line he chose.
- **What it can't see.** "Which bulb colour should I choose?" is lowered and "…so I can choose the LED?" isn't, by phrase. A use written in words outside the list costs a student one more question, never a false Complete.

**R51: a degraded scan is never stored in the client's cache** (`lib/scan-cache.ts` `mayCacheScan`). Shared with A1. Before, A2's banner told the student to scan again, and an unchanged draft replayed the failure.

**R52: a skipped row reaches the next scan** (`knownStatusesOf`, from the statuses, which is where the skip is written). Shared with A1. The field it used to read had no writer, and is removed. The server already kept a row it was told was skipped, unless the draft now completes it, as the skip dialog says.

## The real path, once, for R51 and R52

Local production build, English, A2-F45, the same tab throughout; the real model; nothing rewritten.
1. **Server with an invalid key:** the scan degraded, the banner showed, and the client's cache held 0 entries.
2. **Server restored, draft unchanged, scan again:** the banner was gone and all five rows were judged, Research Questions complete; the cache held 1 entry.
3. **Secondary Research skipped:** the row reads "Skipped".
4. **Scan again:** the row still reads "Skipped". Before this fix it came back unfinished.

**Tests.** `test/fixround3.test.ts` pins all three, R49 on the model's real reply from the record. Recordings and replays do not change.

## JN · predictions (written before firing; also `test/results/a2/fixround3/prediction-*.json`)

R49 is a merge change, so the battles run on the unchanged exams: A2 scan ×3 and A1 scan ×3 (the merge is shared; an inertness argument does not exempt A1). The boundary family doesn't fire: the change has nothing to do with length. R51 and R52 don't touch the judgment.

- **A2 scan ×3** (75 exams): zero degraded; 219 scan calls; every gate on every run, the line 320 of 355; score 343–351 a run (JM 348, 349, 347).
- **A1 scan ×3:** zero degraded; 48 scan calls; every gate; mean about 82–84, transcribed only; 0–3 of 255 cell-runs outside the control column.
- **The gate is rare by design.** It would fire on 2 of 816 recorded verdicts, so most likely it doesn't fire in these runs, and the battle then says nothing about it. What the battle checks is that nothing else moved. The pin is what proves the gate works.
- **Named risks, none from this fix:** `A2-F27.purpose` (1 of 27 runs); `F10.evidence` on A1 (2 of 48 runs, about one in eight over three runs); a call past 25 s (JM's slowest was 24.2 s; R48). Any of them stops the batch and goes to the product owner, with no re-fire of my own.
- **Attribution.** The prompt, the schema sent to the model, the model and the exams are JM's, so a difference from JM is the model's sampling.

**Commands.** A2 first, then A1 only if it held. Records and meters go to `test/results/a2/fixround3/`.
- `BENCH_COLUMN=fr3-a2-scan BENCH_METER_OUT=test/results/a2/fixround3/a2-scan.meter.jsonl RUN_A2_REGRESSION=1 npx vitest run --config scripts/bench/anthropic.vitest.config.ts test/a2-regression.test.ts`
- `BENCH_COLUMN=fr3-a1-scan BENCH_METER_OUT=test/results/a2/fixround3/a1-scan.meter.jsonl RUN_REGRESSION=1 npx vitest run --config scripts/bench/anthropic.vitest.config.ts test/regression.test.ts`

## JN · A2 scan, fired 2026-11-05 on `8eb1d06`: PARTIAL, the computer went to sleep mid-call; stopped

**What happened.** The battle ran from 22:03:31 (Singapore time). 140 calls went out, 139 of them answered normally; the slowest of those took 19.3 s. Runs 1 and 2 were complete up to `A2-F52_lookups_labelled_primary` in run 2, a 393-character exam that took 9.1–11.6 s in JM. That call sat for 64 s, timed out, failed its retry on the deadline, and the scan degraded, so the runner aborted into a PARTIAL file, as it must. Nothing was judged and no gate was computed.

**Why: the computer slept.** The system log, read afterwards:
- 22:21:06: a user-mode process asked the system to suspend;
- 22:21:12: the system entered sleep, and the Wi-Fi stopped;
- 22:21:18–22:22:17: it resumed, and the clock was corrected by 57 s.

The call was in flight across that sleep. Its 25 s timer could not fire while the machine was suspended, which is why the call ran 64 s. The model, the text and the change under test played no part.

**Files.** The PARTIAL record and the meter moved, bytes unchanged, to `test/results/a2/fixround3/partial-1/`. The record's sha256 starts `a8595b11969d920d`.

**Why stop instead of restarting.** The prediction says a call cut off by the 25 s timeout or the 27 s deadline stops the batch and goes to the product owner. This call was cut off by them, although the cause is now known. So he decides, and nothing is fired again until he does. If he says to fire again, the whole battle restarts under the same prediction, with the computer kept awake.

## JN · re-fire on the product owner's word (2026-11-12, `5953497`): PARTIAL again, a real 25 s timeout; stopped

He typed 「JN 整场重打：先 A2 扫描 ×3，过了接着 A1 ×3；都过了就上线。电脑我开着不睡。」 The computer was kept awake.

**What happened.** 219 calls, 218 answered normally. The last exam of run 3, `A2-F58_whole_a_chinese_answer_at_end` (9,618 characters of Chinese), timed out at 25.1 s. Its retry had 1.9 s left before the 27 s deadline, so it was not sent, and the scan degraded. That was the 225th and last scan of the battle. In JM the same exam took 15.8, 23.6 and 24.2 s; in this re-fire 18.2, 15.1, then the timeout. No gate was computed.

**Cause.** No sleep this time: the call ran to the timeout itself. This is R48 (a call close to 25 s) happening, on the longest Chinese exam, not anything R49 touched. A student pasting a draft like it would get the degraded banner now and then.

**Files.** `test/results/a2/fixround3/partial-2/`, bytes unchanged (record sha256 starts `eb7de84134bdcd19`). Stopped by the prediction's rule; the product owner decides.

**The product owner's word (2026-11-12, in the builder's chat).** Offered a third fire or fixing the timeout first, he chose 「先修超时再打」.

This round stops here, and nothing is pushed. R49, R51 and R52 stay committed locally, unbattled. So do `d48ba2e` (the README), `5f08770` (fix round 2's go-live record) and this ledger. They go live together with the timeout fix (R48), after a full battle of both families on that code.

## R48: the long-draft timeout (the product owner's consent, 2026-11-12)

**The plan.** The architect proposed it, and the product owner chose 「同意，全过就上线」: both battles must hold every gate, with no degraded scan, and then the round goes live.

**What changes.** Only how long the server and browser wait:
- the route cap goes from 30 to 60 s (the analyze and answer routes; the teacher route stays at 30);
- a model attempt goes from 25 to 40 s;
- the rest follow from the pinned relations: the server deadline is 57 s, and the browser waits 63 s.
- Unchanged: the 3 s margin, the 5 s and 1.5 s attempt floors, and the hint's 8 s.

**Why these numbers.** A2-F58 measured 15.8–25.1 s. With a 40 s first attempt, a stuck call still leaves about 16.5 s for a retry. Nothing the model reads changes. A student waits longer only when the model is really slow.

**Tests.** The deadline scenarios in `test/server-deadline.test.ts` and `test/request-timing.test.ts` were re-set to the new values. Each still checks what it was written to check; the relations read the constants. The full suite passes (2,949 tests).

**The prediction's stop rule** now reads "the 40 s attempt timeout or the 57 s deadline", amended in its own commit before the third fire.

## JN · third fire, 2026-11-12 on `986b4bf`

**A2 scan ×3: EVERY GATE HELD.**
- 348, 347, 346 of 355 (line 320); no failure; no disallowed flip.
- 219 calls, none failed or degraded. The slowest was `A2-F58` at 33.6 s, which the old 25 s limit would have cut off; none went over 40 s.
- `A2-F29m.purpose` M M M; `A2-F41.purpose` M M U. The question gate did not fire.

**A1 scan ×3: ONE GATE BROKE; stopped.**
- 82, 82, 84 of 85 (gate 77); no false positive; no hard-gate failure.
- But `F15_long_text.evidence` went satisfied, uncertain, satisfied. F15 must be identical on all three runs, so the flip is fatal.
- **Mechanism.** On run 2 the model said satisfied, but its quote joined two sentences with "..." ("…on a Monday... Nine of the twelve said…"). That is not the student's text word for word, so the host's span check lowered it, as it must (cause `span_verification_failed`).
- **History.** On the A1 records stamped `claude-sonnet-5`: satisfied 50 times, uncertain this once.
- **Attribution.** None of this round's changes touches it: A1 declares no question gate, R51 and R52 are client-side, R48 only waits longer, and the span check is unchanged.

Records, meters and `check.json` are in `test/results/a2/fixround3/`. Nothing pushed; the product owner decides.

**The product owner's ruling (2026-11-12, in the builder's chat).** He chose 「按裁定算过，上线」. A1's F15 flip is recorded as a model-side quote error, 1 in 51 runs; the host's span check caught it as designed. No further battle.

## Go-live (2026-11-12)

**The push.** `9623b3a..bb94037`, a plain fast-forward of 15 commits. Before it: every commit privacy-scanned with zero hits, and the full suite passed (2,949 tests). This record goes out with the next push.

**The live check**, once, on https://edubridge-weld.vercel.app: A2-F45 scanned all five cells in 14.7 s. The answer was confirmed, inserted at the end, and scanned again; the ticks stayed, and Primary Research still reads "Partly complete" with the section-gate line.

**Not driven live:**
- R49 needs a model reply that can't be produced on demand; its pin replays the real one.
- R51 needs a failing model call; it was checked on the local build with an invalid key.
- R52 and the 60 s cap were also checked locally, on the same code. The battles above ran 219 A2 and 48 A1 calls under the new cap.
