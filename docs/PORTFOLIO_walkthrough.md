# Check your whole portfolio: walkthrough record (2026-11-22)

A synthetic 21-slide .pptx (Criteria A to D; pages with and without headings; a title placeholder; a slide with two headings; a bare "Criterion B" page; a blank slide; a cover) was built with fflate, read in the browser against a local server with the production key. No real student file; the deck is not in the repository.

- Read 21 slides. By heading or carry: 18 pages placed (A1 2-3, A2 4-5, A3 6-7, A4 8, B1 8 and 10, B3 13, B4 14, C1 15-16, C4 17, D1 18, D2 19, D3 20, D4 21). The slide with two headings was cut into two units (A4, B1). One blank slide skipped.
- Sent to the model: 3 pages (cover, a bare "Criterion B" opener, an untitled page under it). It placed the untitled page in B2 (correct, the criterion hint held), left the cover and the opener unplaced (yellow rows). With no API key the same step fell back to manual choice with the failure line, and the table stayed usable.
- Ran 14 parts at four at a time: 27 s to finish. Each part's row read "N of M checkpoints complete" from its own session. D4's own page opened with the result and its question waiting.
- Navigating away and back restored the sort and the run list. Not run in this walkthrough: answering a question on a part page (the part page is the unchanged single-board page).
- The scan request body is pinned equal, byte for byte, to what the board's own page builds for the same state (test/portfolio-run.test.ts, shown to bite).
- Layout read at 375 wide.
