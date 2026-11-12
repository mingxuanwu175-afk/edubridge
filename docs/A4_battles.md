# A4 · battles ledger

## Release (the product owner, in the builder's chat, 2026-11-12)

A4 is section 2 of the A3/A4 order v1, released with A3 by the same six consents: start; both boards' student-visible words land first and are reviewed after go-live; both boards' judgment content; four zod changes plus `fflate@0.8.2` (landed with A3; A4 uses the same fields); go live when every gate holds (A4 once); on a broken gate the architect rules by the three-way method. The product owner, 2026-11-13: 「继续跑呀 你自己跟架构师联系 别停下来」.

## Landing

- `57a5469` the A4 content pack, byte for byte the staging build (criteria sha256 c09cbc6e8a38094b…). A4 declares `satisfied_needs_present_dots` on findings, analysis and brief: the architect added it to the staging pack as A4's own judgment content (consent ③); the product owner consented to the rule itself on 2026-11-12 (scan path) and 2026-11-13 (answer path). The key reaches no prompt; A4's three prompt pins equal the staging build's. All four parts of Criterion A are registered, so the "only these parts are live" line leaves every page. Design Brief stays banned on every board but A4. The staged `a4-pack.test.ts` casts through `unknown` at line 40 so `tsc` passes (the architect agreed); it asserts the same thing.
- `a431578` the runway: scan 52, boundary 11, answer 66; the runners are A3's, registered with the metered config; 28 offline gate tests.

**The A4 request builder (the architect agreed, 2026-11-13).** A2's and A3's drafts light no dot, so their builder reads every lit dot on a fixture's board as lit by an earlier answer, and stops when there are more lit dots than earlier answers. Some A4 drafts light dots by themselves (one_finding, unsourced, half_sourced, full, full_analysis), so 42 A4 exams stopped. A4's builder: counts only the answered checkpoint's dots (an attempt on one checkpoint never lit another's; FA53, FA54, FA57, FA58's extra dots are all another checkpoint's); sets aside the dots the draft lights by itself, read off the exams themselves (the board of a fixture with the same draft, the same checkpoint and no earlier answer); and still stops if one draft shows two different boards on one checkpoint, or if more lit dots remain than earlier answers. All 66 exams build. A runner change; judgment untouched.
