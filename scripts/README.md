# scripts/

Manual developer tools. **Nothing here runs in CI**, and nothing here is part of
the deployed app. The tools are `.mjs` on purpose: `tsconfig.json` includes
`**/*.ts`, so a `.ts` file dropped in this directory *would* be pulled into
`tsc --noEmit`. Keep tools as `.mjs` unless you want them typechecked.

## Regenerating the screenshots

Screenshots are rendered from archived session states, not hand-captured. The
current states are the seven `screenshot-states/r4_*.json`, captured on
2026-09-22 from a `?mock=1` session on the current code; they are also the
round-4 baseline in `docs/screenshots/round4-baseline/`. Start the dev server,
then:

```bash
node scripts/screenshots.mjs <outDir>
```

`SHOT_STATES=a,b` renders a subset, `SHOT_VIEWPORT=390x844` a phone width,
`SHOT_SCHEME=dark` dark mode, `SHOT_DPR=1` half the pixel density.

Round 4 teacher states are `screenshot-states/r4t_*.json`. A teacher state carries its
selection beside it, in `<state>.selection.json`, which the tool seeds under
`edubridge.selection.v1`. They are built from the real reducer, a mock scan and a mock
teacher check (constructed text only). The step-7 renders are in
`docs/screenshots/round4-final/`.

## Comparing the recording

`node scripts/recording-compare.mjs <base> [path]` byte-compares the regenerated recording
(or the replay) with its base. `--declared test/recording/declared-changes.json` first
applies approved COPY changes that a recorded view model carries (round 4: C20). Each
entry must match the base exactly its declared count; then every section hash is
recomputed, and the result must be byte-identical. Only a copy string may ever be declared.

The four README images still in `docs/screenshots/` came from states that were
retired on 2026-09-22: they predated S2-J1, and their row view models (no
`subElements`) crashed ChecklistRow into the error boundary. Those images can
no longer be regenerated as they were.

Each shot loads `screenshot-states/*.json` into `sessionStorage` before any page
script runs, so the app hydrates it exactly as it would for a student who
reloaded the tab. Full page, 1280 CSS px, 2× pixel density, Next dev badge
suppressed. `CHROME_PATH` overrides browser discovery; `APP_URL` overrides
`http://localhost:3000/`.

**Why replay rather than re-run the flow.** Driving the real loop would spend
API calls and re-roll a live judgment, so the pictures could quietly stop
matching the walkthrough they illustrate. Replaying a fixed state means the same
inputs always produce the same image — the screenshots are reproducible the way
the fixture battle is reproducible.

## Capturing new moments

Only needed for a *new* picture; the existing four regenerate without it.

```bash
node scripts/capture-state.mjs
```

Then, at the moment worth a picture, from the app's devtools console:

```js
fetch('http://127.0.0.1:3999/dump/05_my_moment', {
  method: 'POST',
  body: sessionStorage.getItem('edubridge.quickcheck.v4'),
})
```

Add the new state to the `SHOTS` list in `screenshots.mjs`.

## Privacy check before committing a state

A snapshot embeds **whatever draft the session was run on**. Real classmate
coursework must never enter the tracked tree (CLAUDE.md red lines; the
name↔sample map lives in the gitignored `docs/interviews/`). Before committing
any `screenshot-states/*.json`, confirm:

1. `draft`, `answers[].text`, every `evidenceQuote`/`evidenceSentence` and every
   `carryAnchors[].*` is **constructed** text, not a real student's;
2. no personal names anywhere in the file;
3. the embedded system copy still passes the red-line blocklist — these files
   are not content JSON, so `test/redlines.test.ts` does not scan them.

The seven committed snapshots were checked on 2026-09-22: 2 distinct
student-authored strings (one invented draft, one invented answer), zero name
hits.

## Storage-key coupling

`screenshots.mjs` writes to `edubridge.quickcheck.v4`. That key is versioned in
`hooks/useQuickCheck.ts` and bumps whenever the persisted shape changes — when
it does, old snapshots stop hydrating and the run fails loudly at the content
wait rather than silently shooting an empty input screen. Recapture the states
at that point. A shape change WITHOUT a key bump is worse: the retired states
hydrated and then crashed into the error boundary, so the tool now stops the
moment it sees that boundary instead of waiting out its timeout.
