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
  // declared 2026-11-26 under the architect's F32 ruling, before the BT rerun: what each short draft's words get by B4's definition
  shortJudged: {
    // headings and an empty table only: template wording, nothing of the student's
    "B4-F6a_template_headings_only": { requirements: "missing" },
    // "Materials: MDF and acrylic. Tools: laser cutter and glue gun.": at least one of each, named
    "B4-F32_short_under_threshold": { requirements: "satisfied" },
  },
  latencySix: ["annotated", "dimsOnly", "materialsOnly", "cuttingList", "template", "harbour"],
});
