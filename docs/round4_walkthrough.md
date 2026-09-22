# Round 4 · step 7 walkthrough (§十一.3)

2026-09-22, on `5e5dfa3` (after battle 8). Two instruments:
- **Real session**: the live browser session, with real model calls. The page's `fetch` was instrumented to record every request body and its timing.
- **Stored states**: the headless screenshot tool. It replays stored session states and makes no calls.

Screenshots are in `docs/screenshots/round4-final/`:
- `default-path/` — the seven baseline states;
- `teacher-path/` — the teacher states `r4t_*` (six plus the all-clear Summary).

Each is rendered desktop and phone (390 px), light and dark, at the same density as `docs/screenshots/round4-baseline/`.

## Default path vs the step-1 baseline

The seven baseline states were re-rendered from the current code in all four configurations (28 images).
- Every page grew by the same 46 CSS px: the chip row.
- The all-done pages grew by 69 px: the chip plus C25's longer text.
- Checked side by side (`r4_en_all_done`, desktop light), the only differences are exactly the ones §十一.3 allows:
  - the collapsed selector (the C10 chip "Official criteria" with Change);
  - the footer (C22, official-only version);
  - C25 in place of the old all-done text.
- C20 and C23 sit inside the collapsed "About the standards".
- No error boundary in any of the 28.

## Teacher path (real calls)

| check | result |
|---|---|
| Selector | Collapsed on load (C1 + C2). Expanded: official fixed (C3/C4), school (C5), teacher column showing C7 until a school is chosen, then C8 + the task (C27). Picking the teacher collapses it to the chip (C11) with Change (C9); the choice is stored under `edubridge.selection.v1`. |
| Official first, teacher after | `/api/analyze` 9.2 s → official results render with **C17** → `/api/teacher` sent only then, 4.0 s → marks. Never concurrent. |
| Judgment | Seven items met; characteristics and quote are **blue rings** (the draft has neither); the image is a **dashed box + C14**. Legend C19 shown. Official 3 of 5, unchanged by anything teacher. |
| Change teacher | Off (C8): the block and legend go, chip C10, footer official. Back: the marks return from the client cache. **Zero requests during the switch; official statuses identical; no re-scan.** |
| Failure (`/api/teacher` forced to 503 in the page) | **C15**, no boxes, no legend. The official side is untouched and shows no degraded banner. The `unavailable` reply was not cached. |
| Teacher question (D5) | "Answer this" on characteristics → a correct answer is met in ~2 s → **blue tick + "From your answer: …"**. On quote, three off-topic answers → C31, then **C32** after the third. `failedThisGen` = 3; the official answer log stays empty. |
| Official answer | Justification confirmed (4.2 s). **The blue marks did not change.** The `/api/answer` body has exactly the 16 official fields, with **no `task:` id, no teacher stem and no teacher answer**. |
| Insert + rescan | Summary → the teacher answer's Insert places it verbatim ("Inserted.") → Scan this draft again → `/api/analyze`, then `/api/teacher`. Characteristics is now met **from the draft** (`items: met`, `litByAnswer` empty). The budget reset; the answer log was kept. |
| Too short | A 12-word draft → official too-short state + **C16**, no boxes; the server makes no teacher model call. |
| Language | Switching to 中文: C16, the chip `官方标准｜XCL World Academy｜…` and the teacher footer all switch; **zero requests**. |
| Refresh / Start over | A refresh keeps the selection and the teacher results. Start over removes `edubridge.selection.v1` and returns to C1 + C2. |
| Summary and C24 | Stored state `r4t_en_allclear_summary`: C24 sits between the all-clear lead and its close. The Summary teacher block lists every item with its mark, and teacher answers carry Insert/Copy. The map carries no teacher items. |
| Phone and dark | The teacher states render at 390 px and in dark mode (`teacher-path/mobile-dark`). Blue tick, ring and dashed box are all legible on the dark row. The long chip wraps and Change drops to the next line, as 10.1 allows. |

## No API key (CLAUDE.md)

The dev server was restarted with `ANTHROPIC_API_KEY` overridden in the process environment by an invalid placeholder. The real key was never read or printed; the launch entry was temporary and reverted.
- Full loop: the official scan degrades to rules only, with the banner "AI checking is unavailable right now". The teacher block shows **C15** with no boxes and no legend.
- The server log records `[teacher] call failed: Error: 401 … invalid x-api-key`, with no key and no student text.
