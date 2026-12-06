import { describe, expect, it, vi } from "vitest";
import { VerificationSession, VerificationHalt, assertNoCredential } from "./session";
import { KIT_B2 } from "../../test/kits/b2";
import { disallowedFlips } from "../../test/helpers/bcd-scan-gates";
import { toRun } from "../../test/helpers/gates";
const id=(run:number,fixtureId="a")=>({family:"calibration",run,fixtureId});
const make=(roster=["a"])=>{const events:Record<string,unknown>[]=[];return {events,s:new VerificationSession("calibration",roster,e=>{events.push(structuredClone(e));})};};
function finish(s:VerificationSession,run:number,fixtureId="a") {
 s.begin(id(run,fixtureId));s.finish({status:"observed"},true);
}
function gate(s:VerificationSession,run:number,members=["a"],value:string[]=[]){
 return s.evaluate("round:"+run,{run,members},()=>value,v=>v,{run,members,complete:true,finalRunGate:true});
}
describe("engineering session stop and evidence discipline",()=>{
 it("the credential guard bites before a record can be persisted and never echoes the value",()=>{
  const synthetic="constructed-secret-marker-123";
  expect(()=>assertNoCredential(JSON.stringify({raw:synthetic}),[synthetic])).toThrow("credential_in_evidence");
  expect(()=>assertNoCredential(JSON.stringify({raw:"anonymous fixture only"}),[synthetic])).not.toThrow();
 });
 it("locks the next SDK and HTTP attempt after the first persisted original gate failure",()=>{
  const {s,events}=make(["a","b"]);let transport=0;
  s.begin(id(1));const call=s.sdkRequest({anonymous:true});s.httpAttempt({status:null});transport++;s.sdkResponse(call,{content:[{type:"text",text:"original rejected raw"}]});s.finish({verdict:"observed"},true);
  expect(()=>s.evaluate("hard",{a:"bad"},()=>["original-hard-failure"],v=>v,{run:1,complete:false,members:["a"]})).toThrow(VerificationHalt);
  expect(()=>{s.sdkRequest({});transport++;}).toThrow("gate_failed");
  expect(()=>{s.httpAttempt({});transport++;}).toThrow("gate_failed");
  expect(transport).toBe(1);
  expect(events.find(e=>e.type==="sdk_response")).toBeDefined();
  expect(events.find(e=>e.type==="gate")).toMatchObject({failures:["original-hard-failure"],complete:false});
 });
 it("same input version invokes the original function once; a prefix is another explicit incomplete version",()=>{
  const {s}=make(["a","b"]);const original=vi.fn(()=>({failures:[]}));
  const check=(members:string[],complete:boolean)=>s.evaluate("original",{members},original,v=>v.failures,{run:1,members,complete,finalRunGate:complete});
  check(["a"],false);check(["a"],false);check(["a","b"],true);check(["a","b"],true);
  expect(original).toHaveBeenCalledTimes(2);
 });
 it("a half run does not count as complete or passed",()=>{
  const {s}=make(["a","b"]);finish(s,1);
  s.evaluate("prefix",{members:["a"]},()=>[],v=>v,{run:1,members:["a"],complete:false});
  expect(s.progress()).toMatchObject({startedRuns:[1],completedRuns:[],passedRuns:[]});
  expect(()=>s.assertComplete()).toThrow("three_complete_passed_runs_required");
 });
 it("a completed round whose last member fails its gate is complete and not passed",()=>{
  const {s}=make(["a","b"]);finish(s,1);finish(s,1,"b");
  expect(()=>gate(s,1,["a","b"],["fail"])).toThrow();
  expect(s.progress()).toMatchObject({completedRuns:[1],passedRuns:[]});
 });
 it("requires three actual complete member sets and full gate conclusions",()=>{
  const {s}=make();
  for(const run of [1,2,3]){finish(s,run);gate(s,run);}
  expect(()=>s.assertComplete()).not.toThrow();
  expect(s.progress()).toMatchObject({completedRuns:[1,2,3],passedRuns:[1,2,3]});
 });
 it("does not let the next round begin before the previous gate exists",()=>{
  const {s}=make();finish(s,1);expect(()=>s.begin(id(2))).toThrow("previous_run_not_passed");
 });
 it("keeps cache judgment, new SDK call, actual HTTP attempt and received raw separate",()=>{
  const {s,events}=make(["a","b"]);
  s.begin(id(1),true);s.finish({cache:"legal"},true);
  s.begin(id(1,"b"),false);const call=s.sdkRequest({model:"controlled"});s.httpAttempt({status:null});s.sdkResponse(call,{content:[{type:"text",text:"original"}]});s.finish({cache:"not-written"},false);
  const rows=events.filter(e=>e.type==="observation_end");
  expect(rows[0]).toMatchObject({cacheBefore:true,sdkCalls:0,httpAttempts:0,received:0,modelJudgmentAvailable:true});
  expect(rows[1]).toMatchObject({cacheBefore:false,sdkCalls:1,httpAttempts:1,received:1,modelJudgmentAvailable:false});
 });
 it("persists an SDK raw response even when F13 parsing rejects it later",()=>{
  const {s,events}=make();s.begin(id(1));const c=s.sdkRequest({});const raw={content:[{type:"text",text:'{"verdicts":[]}'}]};s.sdkResponse(c,raw);expect(()=>s.finish({degraded:true},false,false)).toThrow("observation_not_finished");
  expect(events.find(e=>e.type==="sdk_response")).toMatchObject({response:raw});
  expect(()=>s.ensureOpen()).toThrow("observation_not_finished");
  expect(s.progress().completedRuns).toEqual([]);
 });
 it("evidence write failure prevents the next transport",()=>{
  let broken=false,calls=0;
  const s=new VerificationSession("calibration",["a"],()=>{if(broken)throw Error("disk-full");});
  s.begin(id(1));broken=true;
  expect(()=>{s.sdkRequest({});calls++;}).toThrow("evidence_write_failed");
  expect(()=>{s.httpAttempt({});calls++;}).toThrow("evidence_write_failed");
  expect(calls).toBe(0);
 });
 it("keeps original multi-run distinct-value logic rather than replacing it with pair comparisons",()=>{
  // A B2 exact fixture leaving its set is a known failure of the original cross-run function.
  const kit=KIT_B2;
  const fixture=kit.scan.fixtures.find(f=>kit.scan.exact.has(f.id))!;
  expect(fixture).toBeDefined();
  const p=kit.points[0];
  const baseline=Object.fromEntries(kit.points.map(k=>[k,Array.isArray(fixture.expected[k])?fixture.expected[k][0]:fixture.expected[k]]));
  const row=(status:string)=>({fixtureId:fixture.id,statuses:{...baseline,[p]:status},causes:{},reasonCodes:{},rationaleKeys:{},rationales:{},subElements:{},priority:null,degraded:false,mode:"full"}) as ReturnType<typeof toRun>;
  const runs=[[row("missing")],[row("satisfied")],[row("uncertain")]];
  const output=disallowedFlips(kit,runs);
  expect(output.some(x=>x.startsWith(fixture.id+"."+p+":"))).toBe(true);
  const {s,events}=make();
  expect(()=>s.evaluate("BT-original-cross",{runs},()=>disallowedFlips(kit,runs),v=>v,{complete:true,members:runs.flat().map(r=>r.fixtureId)})).toThrow("gate_failed");
  expect(events.find(e=>e.type==="gate")).toMatchObject({value:output});
 });
 it("rejects duplicate observations and unregistered fixtures",()=>{
  const {s}=make();finish(s,1);expect(()=>s.begin(id(1))).toThrow("invalid_observation_sequence");
  const t=make().s;expect(()=>t.begin(id(1,"unknown"))).toThrow("invalid_observation_sequence");
 });
 it("does not call completed rounds passed after the stored original cross-run gate fails",()=>{
  const {s}=make();for(const run of [1,2,3]){finish(s,run);gate(s,run);}
  expect(()=>s.evaluate("original-cross",{distinct:["missing","satisfied","uncertain"]},()=>["original cross failure"],v=>v,{complete:true,members:["1:a","2:a","3:a"]})).toThrow("gate_failed");
  expect(s.progress()).toMatchObject({completedRuns:[1,2,3],passedRuns:[]});
 });
});

