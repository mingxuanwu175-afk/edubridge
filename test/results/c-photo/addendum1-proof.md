# C photo addendum 1 (option 甲): proof before commit, nothing fired

Order: `c_photo_addendum1.md` (architect, 2026-11-26), with his rulings of the same day: answer pictures count as evidence (甲); an answer may also cite the scan's pictures still on the page, numbered on (scan img1..imgN, attached from img(N+1)), the two together meeting distinctness and min_images; the 2.4 MB total stays as it is until real photos are measured.

## B2, B4, D1 unchanged, byte for byte

The same probe ran on HEAD (4090231, a clean worktree) and on this change. It hashed the text prompt, the text schema and the answer prompt of B2, B4, D1, A1 and C1, plus the picture prompt and picture schema of B2, B4 and D1. All hashes are identical (run twice: once after the scan path, once after the answer path). The following pins are also green on this change: `test/prompt-dump.test.ts`, `test/recording.test.ts`, `test/vision-switch-off.test.ts` and `test/vision-judge.test.ts` (141 tests). `test/results/model-inputs.txt` and `test/results/lexicon-survey.txt` were regenerated and differ from HEAD in line endings only. With no pictures, the answer body carries no `images` key (`test/c-photo-answer.test.ts`).

## Each check bites: turned off in the real code, its pin goes red

Each check was mutated alone in `lib/merge.ts` (scan) and `lib/answer-merge.ts` (answer), the pin file was run, and the file was then restored.

| check | scan (`test/c-photo-multi.test.ts`) | answer (`test/c-photo-answer.test.ts`) |
|---|---|---|
| id not sent | red: "an id this scan did not send" | red: "an id not sent with this answer" |
| duplicate id | red: "the same picture cited twice" | red: "a picture cited twice" |
| fewer than min_images | red: "fewer pictures than min_images", "a picture without its line" | red: "fewer than min_images", "a picture without its line" |
| missing seen | red: "a picture without its line" | red: "a picture without its line counts as not cited" |
| may not confirm this checkpoint | (shared with the one-picture path) | red: "a checkpoint pictures may not confirm" |

Each pin also has a control case: the same verdict with only that one thing put right stands.

## Per pack

- The wire enum is the board's own img1..img<max_images> (10 and 4 both pinned). The one-picture schema still names exactly img1..img6.
- The route takes up to the board's own max_images (10 on a multi board, 6 on a one-picture board).
- Answer pictures are refused (400) on any board without `answer_images`. The entry is offered only where it is on; B2 gets none.
- The picture causes on the answer path are reachable only with `answer_images`, so the copy guard will require their copy on the C packs.

No board in content has `image_evidence: "multi"` or `answer_images` yet. The C boards stay staged; no battle until the photos arrive.
