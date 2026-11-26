import { registerImageBattle } from "./helpers/image-battle";
import { KIT_B4 } from "./kits/b4";
import { B4_DISTRACTOR, B4_FALSE_ON_PICTURES, B4_IMAGE_FILES, B4_IMAGE_FIXTURES } from "./fixtures/b4-image-samples";

/** B4 picture battle (vision order, supplement 1): see test/helpers/image-battle.ts. */
registerImageBattle({
  kit: KIT_B4,
  files: B4_IMAGE_FILES,
  fixtures: B4_IMAGE_FIXTURES,
  distractor: B4_DISTRACTOR,
  falseOnPictures: B4_FALSE_ON_PICTURES,
  latencySix: ["annotated", "dimsOnly", "materialsOnly", "cuttingList", "template", "harbour"],
});
