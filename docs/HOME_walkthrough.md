# Home page walkthrough (2026-11-22)

Order: the home page work order, v1 plus supplementary ruling 1 (architect). Run on the dev server with the real key; drafts are exam-set fixtures only (A1 F9_real_lowband_A, B1 B1-F1_full_table).

- Fresh tab: no "pick up" card, all squares grey, every checked row says "Start", C ii, C iii and C v are grey rows with the reason and no link, no number anywhere on the page.
- Scanned A1 (3 of 5): the row's squares match the checklist on the board page (green, green, green, yellow, empty box), the count is the board page's own sentence, the row's action word is "Continue". Scanned B1 (2 of 2): "See results" and no card (everything confirmed).
- Last board set to A1 and reloaded: the card shows "A1 · Identify a Need, 2 checkpoints to go" and a Continue button to /?board=A1.
- "All parts" is on every board page (beside "Check a different part") and on /portfolio, and goes to / or /?lang=zh with the language.
- Chinese and English, light and dark; at 390 wide a row is two lines, the action word drops under the squares, scrollWidth equals the viewport (no sideways scroll).
- Routes: / and /?lang=zh are the home page; /?board=XX and /?board=C2 (not a registered board) are the home page; /?board=A1, B2, D4 open their boards with their own tab titles; the home page's tab title is "EduBridge".
- Not run here: a second browser profile (sessions are per tab), the live deploy (after go-live).

Screenshots: docs/home_walkthrough/.
