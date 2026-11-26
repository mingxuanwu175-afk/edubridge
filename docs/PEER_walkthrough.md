# Peer review (F18) walkthrough

Order: `peer_review_order.md` v1. Exam material only: A1 used the constructed A1-F2 draft, B2 a
constructed two-idea draft; the "classmate" was a second browser tab (a new tab has its own
sessionStorage, so it holds nothing of the author's session). Local dev server, `?mock=1`.

| step | A1 (English) | B2 (Chinese) |
|---|---|---|
| author makes a link with the draft | `/peer#q1.z…`, 294 characters; query holds nothing | `/peer?lang=zh#q1.z…`; query holds only `lang` |
| classmate opens it | integrity notice in full, day, draft as plain text, each checkpoint with its explain line, no checks | same, in Chinese |
| "I found it" with no words selected, then Make the reply link | `quote_needed` under that checkpoint, no link made | — |
| select words, Use these words, Make the reply link | quote "Many students" (cut from the draft); reply link made | quote 「构想一：一个可以夹在书桌」; reply link made |
| reply link opened directly | picks only, no quotes, `reply_open_in_board` | — |
| reply pasted on the author's board page | picks and the quote | picks and the quote |
| forged reply (a quote not in the draft, made by hand) | that quote not shown: `reply_quote_missing`; a real quote in the same reply shown | — |
| a B2 reply pasted on A1 | `reply_other_board_template` with "B2 · Design Ideas" | — |
| half a link pasted | `link_broken` | — |
| checklist, progress line, segment bar before and after pasting | identical | — |
| network on /peer | no `/api/` request | — |

Link lengths with the draft (exam drafts, compressed): A2-F51 20,000 characters → 10,535;
A2-F46 16,123 → 9,026; A2-F49 15,207 → 8,547. `MAX_LINK_CHARS` is 16,000 for now.

**Not done here: the WeChat test.** The builder cannot send a message in WeChat. The cap stays
provisional until someone sends a short link and a ~10,500-character link in WeChat (desktop,
iOS, Android) and says whether each opens in full; the cap is then set from that.
