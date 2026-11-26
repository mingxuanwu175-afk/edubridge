# Explain walkthrough (F20) walkthrough

The order v1: A1, C2 and D4, English and Chinese, at 1280 and 390 wide. The script
(`walk_anim.mjs`, kept out of the repo) opens each page, presses "Watch the walkthrough",
shoots the first scene, presses Next until a "doesn't count" quote is struck through and
shoots that, then reopens the page under prefers-reduced-motion and waits 7 seconds.

Shots: `<page>__<lang>_<width>_1_first_scene.jpg`, `..._2_doesnt_count.jpg`, and at 390
`..._3_reduced_motion.jpg`. Results per run are in `_checks.json`.

All twelve runs:
- the first scene is "What this part asks you to do";
- a struck-through quote and its stamp appear (C2, unchecked: "Falls short" / 这样不够, with
  the "not checked" tag on the scene);
- no sideways scroll; no checker mark inside the player;
- under reduced motion the scene did not change in 7 seconds, there is no Play button, and the
  scene has no animation.

Length of each page's walkthrough at the design's reading speed (minutes, en / zh), reported
to the architect: A1 4.8/3.9, A2 6.1/4.4, A3 4.7/3.7, A4 4.6/3.3, B1 3.4/2.7, B2 3.4/2.7,
B3 2.9/2.3, B4 2.5/1.9, C1 4.5/3.5, C2 2.3/1.7, C3 2.2/1.7, C4 4.3/3.1, C5 1.7/1.4,
D1 3.5/2.7, D2 3.1/2.4, D3 2.9/2.2, D4 3.3/2.5. Next and Close work at any moment.
