import { registerImageBattle } from "./helpers/image-battle";
import { KIT_D1 } from "./kits/d1";
import { D1_DISTRACTOR, D1_FALSE_ON_PICTURES, D1_IMAGE_FILES, D1_IMAGE_FIXTURES } from "./fixtures/d1-image-samples";

/** D1 picture battle (vision order, supplement 1): see test/helpers/image-battle.ts. */
registerImageBattle({
  kit: KIT_D1,
  files: D1_IMAGE_FILES,
  fixtures: D1_IMAGE_FIXTURES,
  distractor: D1_DISTRACTOR,
  falseOnPictures: D1_FALSE_ON_PICTURES,
  // declared 2026-11-26 under the architect's F32 ruling: what each short draft's words get by D1's definition
  shortJudged: {
    // column headings and an empty row only
    "D1-F6a_template_table_headings": { target: "missing", method: "missing", data: "missing" },
    // one test (the dog on the bed for a week), no specification item, "see if he likes it": fewer than two of each
    "D1-F34_short_under_threshold": { target: "uncertain", method: "uncertain", data: "uncertain" },
  },
  latencySix: ["table", "blueInk", "oneRow", "empty", "specList", "harbour"],
});
