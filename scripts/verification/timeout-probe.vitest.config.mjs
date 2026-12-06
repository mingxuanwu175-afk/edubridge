import {defineConfig} from "vitest/config";
import {BaseSequencer} from "vitest/node";
import path from "node:path";
class OriginalThenObserver extends BaseSequencer {
 async sort(files){return files.sort((a,b)=>Number(a.moduleId.includes("timeout-observer"))-Number(b.moduleId.includes("timeout-observer")));}
}
export default defineConfig({
 resolve:{alias:{"@":path.resolve(import.meta.dirname,"../..")}},
 plugins:[{name:"local-framework-timeout-only",enforce:"pre",transform(source,id){
  if(!id.endsWith("/test/helpers/bcd-battle.ts"))return;
  if(process.env.VERIFICATION_CALIBRATION!=="1")throw Error("local_timeout_probe_only");
  const ms=Number(process.env.VERIFICATION_TIMEOUT_PROBE_MS);
  if(!Number.isInteger(ms)||ms<100||ms>2000)throw Error("invalid_local_timeout");
  if(source.split("3_600_000").length!==2)throw Error("original_scan_timeout_not_unique");
  return source.replace("3_600_000",String(ms));
 }}],
 test:{root:path.resolve(import.meta.dirname,"../.."),environment:"node",
  include:["test/b2-regression.test.ts","scripts/verification/timeout-observer.test.ts"],
  setupFiles:["scripts/verification/timeout-setup.ts"],fileParallelism:false,maxWorkers:1,isolate:false,
  sequence:{sequencer:OriginalThenObserver},reporters:["verbose","json"],outputFile:{json:process.env.VERIFICATION_TIMEOUT_REPORT}},
});

