import { registerScanBattle } from "./helpers/bcd-battle";
import { KIT_C2 } from "./kits/c2";

/** C2 scan battle: see test/helpers/bcd-battle.ts. Staged board, text part only; runs only with its RUN flag. */
registerScanBattle(KIT_C2);
