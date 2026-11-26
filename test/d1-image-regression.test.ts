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
  latencySix: ["table", "blueInk", "oneRow", "empty", "specList", "harbour"],
});
