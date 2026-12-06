import { expect } from "vitest";
import path from "node:path";
if(process.env.VERIFICATION_CALIBRATION!=="1"||!process.env.VERIFICATION_TIMEOUT_PROBE_MS)throw Error("local_timeout_probe_only");
const file=path.relative(process.cwd(),expect.getState().testPath!).split(path.sep).join("/");
if(file==="test/b2-regression.test.ts")await import("./bootstrap");
else if(file!=="scripts/verification/timeout-observer.test.ts")throw Error("unexpected_timeout_probe_file");

