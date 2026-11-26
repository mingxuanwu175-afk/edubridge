# Site restyle walkthrough (restyle order v1, addendum 2)

Exam material only: the archived A1 states in `scripts/screenshot-states/` (constructed drafts) and an empty session. Shots are JPEG, full page up to 3,200 px (the pop-up shots are one screen). File names: `<view>__<lang>_<width>_<scheme>.jpg`.

## Views

| view | what it shows | widths |
|---|---|---|
| home_no_record | home path, no record: the pick-up stop is the first part not all confirmed (A1), ring empty | 1280, 390, 900 |
| home_record | home path after an A1 scan, last board A1: ring and bubble on A1, the resume card shown | 1280, 390, 900 |
| home_a1_all_confirmed | A1 all confirmed: tick badge on A1, the pick-up stop moves to A2, no resume card | 1280, 390, 900 |
| home_popup_open | A1's pop-up opened by a click (one screen) | 1280, 390, 900 |
| a1_before_scan | A1 board before a scan: grey segment bar | 1280, 390 |
| a1_after_scan | A1 after a scan: segments coloured as the rows | 1280, 390 |
| a1_answered | A1 after one answer was confirmed (the confirmation card) | 1280, 390 |
| a1_all_confirmed | A1 all confirmed (the all-done card) | 1280, 390 |
| a3_g10_teacher | A3 with the G10 teacher task chosen | 1280, 390 |
| portfolio | /portfolio entry | 1280, 390 |
| explain_a1 | /explain?board=A1 | 1280, 390 |

Every view in en and zh, light and dark: 104 shots.

## Checks (from `_checks.json`, read by the script, not by eye)

- Sideways scroll or error page: none.
- Keyboard, Tab only: every stop on the home page (23), A1 after a scan (15) and /portfolio (5) shows a focus ring. The one exception listed is Next's development badge (`NEXTJS-PORTAL`), which is not in a production build.
- Home path, keyboard only: Tab reaches the A1 node; Enter opens it (`aria-expanded` true); Tab goes to the pop-up's link (`/?board=A1`), then its explain link (`/explain?board=A1`); Esc closes it (`aria-expanded` false) and focus returns to A1; the next Tab goes to A2.
- A pressed button: `transform` matrix(1, 0, 0, 1, 0, 2) normally, `none` under prefers-reduced-motion.
- Sticky banners: scrolled into part B at 1280, B's banner sits at top 0 and A's has gone up out of view (checked in the browser).
- Fonts: the page loads Nunito from `/_next/static/media/`; no request goes to fonts.googleapis.com or fonts.gstatic.com.
- Reading order: every page keeps its DOM order. Additions are `aria-hidden` (the segment bar, the ring, the bubble, the tick badge) or a `lang` attribute on the page root. The home page's blocks are written once for each layout they appear in; the copies a layout does not use are `display: none`, so a screen reader meets each once.
