# C and D · battles ledger

## Release (the product owner, in the builder's chat, 2026-11-21)

As for B (docs/B_battles.md): the ten boards' words and judgment content (each declares the same `answer_artifact_words` as A4 and no `anchor_veto`, except where he consents otherwise), test tier 乙, batched go-live (C and D together), a break ruled by the architect.

## Landing

- `15fb111` the C1, C4 and D1–D4 packs, registered (byte for byte the staging build; C1, D1 and D2 to be replaced when their point ids are renamed). C1 and C4's parts note says C2, C3 and C5 are not judged here; the parts-note test pins that Criterion C names C1 and C4 in both languages and that A, B and D boards carry no line.
- `3c2ad79` the scan and boundary runway for the six boards on the shared gates and runners. **Their answer exams are the earlier generator's format** (no `draftStatuses`), which the shared request builder requires, so the answer battle waits for re-issued exams.

## Predictions, first part (written before firing; `test/results/cd/prediction-cd-fire1.json`)

C4, D3 and D4's scan and boundary, once each (tier 乙): their point ids need no rename and the architect's coming answer-prompt change leaves the scan prompt alone, so these results stand if the scan pins are unchanged when the new packs land. Numbers and the stop rule are in the file.

## Reason-code prefix normalization (2026-11-21, the product owner's consent typed in chat)

D2 fire 2 FA49 and FA51 lost their screenshot cause because the model wrote the code as `evidence:artifact_reference` / `spec:artifact_reference` (rule 7's "checkpoint: code" layout). `lib/reason-code.ts` strips the prefix when, and only when, it is the checkpoint being judged; what is left is still checked against that checkpoint's own list, and any other shape fails as before. Wired into `applyAnswerGates` and the scan merge's reason-code entry. Pinned in `test/reason-code.test.ts` with the two real D2 replies (red on the old code, green now; another checkpoint's prefix and an unlisted code still drop).

Replay of all 148 recorded answer replies (20 record files, A1-D2): exactly 4 carry a prefix and change, no other reply changes. D2 FA49 and FA51 (cause null to artifact_reference, the expected cause). A3 FA18 and FA107 from the 2026-11-12 record (`products:artifact_reference`, status missing, cause null to artifact_reference, the expected cause on those photo fixtures). No scan record is affected. Inertness argument for the battle rule: the change only fires on a prefixed code; D2 answer battle re-fires with the rest of the fire-2 re-run.

## Fire 3, 2026-11-22 (tier 乙, one run per battle; B3 and C1 scan, eight answer battles), predictions 48e485d

Zero degraded. Scan: B3 78/78, C1 125/126, no gate broken (C1 F33 time_resources no longer missing). Answer: B1, C4, D3 no false green and no tripwire break; D1, D2 no false green. Registered and recurring: B3 FA07, C1 FA35, C1 FA60, D4 FA15 (false greens, R61); B3 FA29 and D2 FA41 (R60). Fixed: C1 FA07, FA52, D2 FA49 and FA51 (prefix), C4 FA21 and FA44, D3 FA03 and FA06, B1 FA24 and FA25. Not registered, sent to the architect: B3 FA35 and C1 FA45 (false greens; the quoted span states a criterion number, or lesson numbers with no resource, while the judge reported the dots present) and D1 FA33 (tripwire: record dot data.two_records unlit, status missing, span_verification_failed). Stopped; no push.

## Go-live, 2026-11-22: B, C and D (ten boards) live at fe95e49

One push (the registry is one file and the suite needs every board registered, so the B and the C+D batches went together; the architect's two-batch plan was an option). Consents typed by the product owner in the builder's chat, 2026-11-21 and 2026-11-22: start; the ten boards' words and judgment content; tier 乙 and go-live when the blocking gates hold; the C1 `missing_needs_absent_dots` rule; D4 without the anchor veto; the reason-code prefix normalisation; R60 and R61 registered without blocking; and, once for all, intermittent false greens whose definition already rules them out go to R61 and do not block (new types still go to the architect).

Live check, production, each board: page 200, one scan of a fixed test paragraph, not degraded (B1, B2, B3, B4, C1 content_version 2, C4, D1, D2, D3, D4); A1-A4 pages 200.

**R60 (the judge's dots and status contradict each other, always toward giving less):** B2 FA42, B3 FA29, FA34, D2 FA41.
**R61 (intermittent false greens, the definition already rules them out):** B3 FA07, FA35; C1 FA35, FA45, FA60; D4 FA15.
Recorded, not blocking: hint floors and refused positive controls listed in the fire 2 and fire 3 entries; C4's record-only positive controls; D1 FA33 and D2 FA41 span-verification causes.

## Correction, 2026-11-26 (fix round R55-R61, section 7; the entries above stand as written)

- Fire 3 and the R61 line: B3 FA07 (3 of 3), C1 FA35 (2 of 2), C1 FA60 (2 of 2) and D4 FA15 (2 of 2) were wrong every time, not intermittent. B3 FA35 is 1 of 2 on the current point ids. C1 FA45 counted the actual column's lessons into the plan (status 1 of 2, dot floor 2 of 2); it is not "lesson numbers with no resource".
- "Recorded, not blocking" above: the span-verification cause belongs to D1 FA33 only. D2 FA41 never carried it (cause null in both records); its fire-3 tripwire break came from the dot the host clears on a miss.
- R57 (still-missing hint lists a part an earlier answer under another question already gave) has a wider record than registered: A3 FA91 5 of 9, B1 FA42 3 of 3, B2 FA47 2 of 2. A4 FA27 is a different shape (one answer, no change of question) and is marked apart.
- Registered: A4 findings and D1 target may be the R60 shape (a definition that asks for a half that can sit only in the draft); A4's section list lacks "problem statement"; R56 stays record only (its standby fix, like R58's, would rename the id and leave the label alone).

## Fix round R55-R61, 2026-11-26 (order v1 and the architect's rulings 1-4; tier 乙, one run per battle)

Predictions 280f125 and c79ce10, written before firing. Fire 1: thirteen answer battles (A2 rerun after a hint-call timeout), A4 scan and boundary. Refire after ruling 2: A4 scan, boundary and answer, B3 and D4 answer; D4 answer once more on ruling 3's stem.

- Landed and kept: R55 display (the refused-quote line over the all-lit line, row and card); R57 (one line in the hint prompt after a change of question; A3 FA91 listed only its open part; B1 FA42, B2 FA47 not improved, registered; the reverse-direction stop rule on eleven cells did not trigger, A2's seven cells listed exactly their baseline parts); R59 (A4 `when_anchor_outside_section`; A4 scan 155 of 156 twice, no gate broken); three new stems (B3 chosen q02, selection q05, C1 efficiency q01: B3 FA07, B3 FA35, C1 FA35 now missing) and D4 reason q01 at its second stem (FA15 missing).
- Withdrawn (ruling 2): the R58 rename (A4 FA07b went green, FA52 was refused; R58 stays registered, FA07b is a record-only known false green); B3 rule 6's sentence (FA29 not fixed, FA31 green, refused quotes on FA12, FA16, FA39; after withdrawal FA31 and those three returned to their earlier shape).
- D4 reason q01 (rulings 3 and 4): across the old stem and three new ones FA15 and FA36 always moved together (one right, the other wrong); the second stem is kept because a false green weighs more than an under-credit.

**R60 (under-credit) adds:** D4 FA36 (tied to FA15 through the stem), A3 FA29, B1 FA20, B2 FA06 (sampling, judgment unchanged on those boards), B1 FA42 and B2 FA47 (R57 not improved). B3 FA29 stays registered.
**R61 (known false greens) adds:** C1 FA60 (every time; the product owner's own consent in the builder's chat, 2026-11-26), D2 FA24 (once, judgment unchanged), A4 FA07b (R58).
Recorded once, not blocking: B3 FA14 refused quote, A4 FA48 hint lists [1, 2], D4 FA50 cause null.

## F11 reading pictures, B2 (the architect's vision order, 2026-11-26)

Text baseline on the switch-off code (423dbfe, ×1; the claim of no effect: a scan with no pictures sends the model what it sent before, byte for byte, pinned by test/vision-switch-off.test.ts): scan 115/116 (`b2-scan-2026-11-25T21-10-26-723Z.json`), boundary clean (`b2-boundary-2026-11-25T21-13-48-877Z.json`).
**R60 (under-credit) adds:** B2 scan F24_zh_one_idea, ideas `missing` (hard gate: missing is banned there), once in three records; the request was identical to before the picture code, so sampling (the architect's ruling ①, 2026-11-26: registered, not blocking the picture order; whether `missing_needs_absent_dots` can take it is for the next fix round).
Known limit (the architect, 2026-11-26): a .pptx with no text on any slide gives the no-text error and lists no slides, so its pictures can only be added as screenshots.
Picture battle ×1 (tier 乙, `b2-image-2026-11-25T21-21-46-086Z.json`): picture exam 39/39, no false green, no hard gate. Text exam with a picture beside every draft: 114/116, no false green, exact and tripwires held; F24 ideas `missing` again (R60 above, not blocking); F27 judged `uncertain` instead of `missing` because a draft with a picture is never a short draft (a score miss, no gate). Every cell that moved against the text baseline moved toward less credit. Latency, six pictures at 1,568: p50 5.0 s, p95 6.6 s, none degraded (`b2-image-latency-2026-11-25T21-21-34-227Z.json`).

## F11 reading pictures, B4 and D1 (vision order, supplement 1, 2026-11-26)

Switched on: B4 `requirements` (a planning drawing, cutting list or materials list whose written words name a material and a tool; the drawing itself is still not judged), D1 `method` and `data` (a photographed or screenshot testing table; `target` takes a picture as background only).
Text baselines on the switch-off code (3f26ec6, ×1): B4 scan 40/40 (`b4-scan-2026-11-26T00-10-09-161Z.json`), boundary clean; D1 scan 117/120, no gate (`d1-scan-2026-11-26T00-12-25-067Z.json`), boundary clean.
Latency, six pictures: B4 p50 3.4 s, p95 5.0 s, max 5.2 s; D1 p50 4.8 s, p95 6.7 s, max 6.8 s; none degraded.
Picture battle ×1 (tier 乙): B4 picture exam 13/13, D1 picture exam 36/36, no false green, no hard gate. D1 text with a picture 115/120, every gate held (`d1-image-2026-11-26T00-26-00-586Z.json`). B4 text with a picture first 39/40 with the FP gate on F32 (`b4-image-2026-11-26T00-23-27-333Z.json`): a 10-word draft naming MDF, acrylic, a laser cutter and a glue gun, judged satisfied only because a picture came with it (a draft with a picture skips the short-draft path, by design). The architect's ruling: an expectation built wrong, not a false green; in the text-with-a-picture family every short-draft fixture's cells take the original expectation united with the verdict its own words get by the board's definition, declared per board before the rerun (test/helpers/image-battle.ts `btKit`; B2, B4, D1); text unchanged; that run not counted; B4's family rerun ×1: 40/40, every gate held (`b4-image-2026-11-26T00-32-45-197Z.json`).
Lines added so no sentence is false of a picture (architect accepted, for the after-go-live review): `*.outside_own_section_image` (B2, B4, D1: "This image sits outside the … section, so it doesn't count here"), `*.image_ref_not_allowed` (a picture sent, on a checkpoint a picture may not confirm), B4 `requirements.reason_codes_images_sent.drawing_reference_only`, and each board's picture cold-start line.
