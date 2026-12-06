import {expect,it} from "vitest";
import fs from "node:fs";
import path from "node:path";
import {verificationSession} from "./session";
const enabled=process.env.VERIFICATION_CALIBRATION==="1"&&Boolean(process.env.VERIFICATION_TIMEOUT_PROBE_MS);
it.runIf(enabled)("after the original file's afterAll, a released old response cannot start another observation, SDK or HTTP",async()=>{
 const dir=path.join("test/results/verification",process.env.VERIFICATION_RUN_ID!);
 const sourceStatus=JSON.parse(fs.readFileSync(path.join(dir,"status.json"),"utf8"));
 expect(sourceStatus.complete).toBe(false);
 expect(verificationSession()).not.toBeNull();
 expect(verificationSession()!.progress().stopped).toBe("framework_cancelled");
 fs.writeFileSync(path.join(dir,"observer-ready.json"),JSON.stringify({sourceAfterAllFinished:true,status:sourceStatus}));
 let events:Array<Record<string,unknown>>=[];
 for(let i=0;i<150;i++){
  events=fs.readFileSync(path.join(dir,"events.jsonl"),"utf8").trim().split("\n").map(l=>JSON.parse(l));
  if(events.some(e=>e.type==="late_observation"))break;
  await new Promise(resolve=>setTimeout(resolve,20));
 }
 const halted=events.findIndex(e=>e.type==="halt"&&e.category==="framework_cancelled");
 expect(halted).toBeGreaterThan(-1);
 expect(events.filter(e=>e.type==="sdk_response")).toHaveLength(1);
 expect(events.filter(e=>e.type==="http_response")).toHaveLength(1);
 expect(events.filter(e=>e.type==="late_observation")).toHaveLength(1);
 const after=events.slice(halted+1);
 expect(after.filter(e=>["sdk_request","http_attempt","observation_begin"].includes(String(e.type)))).toEqual([]);
 expect(after.find(e=>e.type==="late_observation")).toMatchObject({completed:false,discarded:true});
 const live=verificationSession()!.progress();
 expect(live.completedRuns).toEqual([]);expect(live.passedRuns).toEqual([]);
 const report={sourceAfterAllFinished:true,originalResponseRetained:true,newSDKAfterFailure:0,newHTTPAfterFailure:0,newObservationAfterFailure:0,sourceStatus,liveProgress:live};
 fs.writeFileSync(path.join(dir,"timeout-afterall-proof.json"),JSON.stringify(report,null,2));
},5000);

