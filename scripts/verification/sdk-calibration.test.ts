import { beforeAll, afterAll, beforeEach, afterEach, expect, it } from "vitest";
import { createServer } from "node:http";
import { mkdtempSync, unlinkSync, rmdirSync, writeFileSync, copyFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, sep } from "node:path";
import { VerificationSession, setVerificationSession } from "./session";
import { getContentPack } from "@/content/registry";
import { A3_FIXTURES } from "@/test/fixtures/a3-student-samples";
import { A3_BOUNDARY_INPUTS } from "@/test/fixtures/a3-boundary-inputs";
import { inputCharLimit, truncateInput } from "@/lib/limits";
import { a3ScanRunGates, a3ScanRunFailures } from "@/test/helpers/a3-scan-gates";
import { toRun } from "@/test/helpers/gates";
const dir=mkdtempSync(join(tmpdir(),"verification-calibration-"));
const received:unknown[]=[];
let mode="good", broken=false;
const events:Record<string,unknown>[]=[];
const reports:unknown[]=[];
let server:ReturnType<typeof createServer>;
let client:ReturnType<(typeof import("@/lib/ai/client"))["getAnthropicClient"]>;
let pipeline:typeof import("@/lib/pipeline");
let cache:typeof import("@/lib/ai/cache");
let session:VerificationSession;
const originalFetch=globalThis.fetch;
const envBefore={...process.env};
const pack=getContentPack("A3")!;
const text=A3_FIXTURES[1].text;
beforeAll(async()=>{
 server=createServer(async(req,res)=>{
  let body="";for await(const part of req)body+=part;
  const request=JSON.parse(body);received.push(request);
  const ids=request.output_config.format.schema.properties.verdicts.items.properties.checkpoint_id.enum;
  const raw={criterion_id:"A3",verdicts:mode==="invalid"?[]:ids.map((id:string)=>({checkpoint_id:id,verdict:"missing",evidence_span:null,reason_code:null,layer1_agreement:true,frame_link:"unclear",sub_elements:{}})),
   project_frame:{user_span:null,problem_span:null},satisfied:[],uncertain:[],missing:[],evidence_role:"unclear",priority_checkpoint_id:null,next_question_id:null};
  res.writeHead(200,{"content-type":"application/json"});
  res.end(JSON.stringify({id:"msg_controlled",type:"message",role:"assistant",model:"claude-sonnet-5",content:[{type:"text",text:JSON.stringify(raw)}],stop_reason:"end_turn",stop_sequence:null,usage:{input_tokens:1,output_tokens:1}}));
 });
 await new Promise<void>(resolve=>server.listen(0,"127.0.0.1",resolve));
 const address=server.address();if(!address||typeof address==="string")throw Error("no_local_listener");
 process.env.ANTHROPIC_API_KEY="local-calibration-dummy";
 process.env.ANTHROPIC_BASE_URL="http://127.0.0.1:"+address.port;
 process.env.ANALYSIS_MODEL="claude-sonnet-5";process.env.ANALYSIS_EFFORT="low";process.env.MOCK_MODE="0";
 process.env.BENCH_COLUMN="verification-local-sdk-calibration";
 process.env.BENCH_METER_OUT=join(dir,"meter.jsonl");
 await import("../bench/anthropic-meter");
 client=(await import("@/lib/ai/client")).getAnthropicClient();
 pipeline=await import("@/lib/pipeline");cache=await import("@/lib/ai/cache");
});
beforeEach(()=>{
 mode="good";broken=false;received.length=0;events.length=0;cache.clearVerdictCache();
 session=new VerificationSession("local-calibration",["first","cached"],event=>{if(broken)throw Error("controlled-disk-failure");events.push(structuredClone(event));});
 setVerificationSession(session);
});
afterEach(()=>{reports.push({test:expect.getState().currentTestName,requests:structuredClone(received),events:structuredClone(events),progress:session.progress()});});
afterAll(async()=>{
 setVerificationSession(null);globalThis.fetch=originalFetch;
 delete (client.messages as unknown as Record<string,unknown>).create;
 for(const k of Object.keys(process.env))if(!(k in envBefore))delete process.env[k];
 for(const [k,v] of Object.entries(envBefore))process.env[k]=v;
 await new Promise<void>((resolve,reject)=>server.close(err=>err?reject(err):resolve()));
 const out=envBefore.VERIFICATION_CALIBRATION_OUT;
 if(out){writeFileSync(join(out,"instrument-sdk-calibration.json"),JSON.stringify(reports,null,2));copyFileSync(join(dir,"meter.jsonl"),join(out,"instrument-sdk-calibration-meter.jsonl"));}
 if(!resolve(dir).startsWith(resolve(tmpdir())+sep+"verification-calibration-"))throw Error("unexpected_calibration_directory");
 unlinkSync(join(dir,"meter.jsonl"));rmdirSync(dir);
});
it("retains both actual HTTP raw responses rejected by F13, even though no success cache is written",async()=>{
 mode="invalid";session.begin({family:"local-calibration",run:1,fixtureId:"first"});
 const result=await pipeline.runQuickScan({pack,text});
 expect(result.degraded).toBe(true);expect(received).toHaveLength(2);
 expect(cache.getCachedVerdict(cache.verdictCacheKey(pack.criterion,text))).toBeUndefined();
 const rawEvents=events.filter(e=>e.type==="sdk_response");
 expect(rawEvents).toHaveLength(2);
 expect(JSON.parse((rawEvents[0].response as {content:Array<{text:string}>}).content[0].text).verdicts).toEqual([]);
 expect(()=>session.finish({result},false,false)).toThrow("observation_not_finished");
 const count=received.length;
 expect(()=>client.messages.create({model:"claude-sonnet-5",max_tokens:1,messages:[]})).toThrow("observation_not_finished");
 expect(received).toHaveLength(count);
 expect(session.progress().completedRuns).toEqual([]);
});
it("records a legitimate second scan cache hit as zero new SDK and HTTP calls",async()=>{
 const key=cache.verdictCacheKey(pack.criterion,text);
 session.begin({family:"local-calibration",run:1,fixtureId:"first"},cache.getCachedVerdict(key)!==undefined);
 const first=await pipeline.runQuickScan({pack,text});expect(first.degraded).toBe(false);
 session.finish({result:first},cache.getCachedVerdict(key)!==undefined);
 session.begin({family:"local-calibration",run:1,fixtureId:"cached"},cache.getCachedVerdict(key)!==undefined);
 const second=await pipeline.runQuickScan({pack,text});expect(second.degraded).toBe(false);
 session.finish({result:second},cache.getCachedVerdict(key)!==undefined);
 expect(received).toHaveLength(1);
 const rows=events.filter(e=>e.type==="observation_end");
 expect(rows[0]).toMatchObject({cacheBefore:false,sdkCalls:1,httpAttempts:1,received:1,modelJudgmentAvailable:true});
 expect(rows[1]).toMatchObject({cacheBefore:true,sdkCalls:0,httpAttempts:0,received:0,modelJudgmentAvailable:true});
});
it("an actual original A3 hard gate failure locks the next real SDK transport",async()=>{
 session.begin({family:"local-calibration",run:1,fixtureId:"first"});
 const result=await pipeline.runQuickScan({pack,text});session.finish({result},true);
 const row=toRun(A3_FIXTURES[1].id,result),called={[row.fixtureId]:true};
 expect(()=>session.evaluate("original-a3-hard",{row,called},()=>a3ScanRunGates(1,[row],called),
  g=>a3ScanRunFailures({...g,scoreLine:[]}),{run:1,members:[row.fixtureId],complete:false})).toThrow("gate_failed");
 const count=received.length;
 expect(()=>client.messages.create({model:"claude-sonnet-5",max_tokens:1,messages:[]})).toThrow("gate_failed");
 expect(received).toHaveLength(count);
});
it("an evidence write failure stops before the SDK can issue HTTP",()=>{
 session.begin({family:"local-calibration",run:1,fixtureId:"first"});
 broken=true;
 expect(()=>client.messages.create({model:"claude-sonnet-5",max_tokens:1,messages:[]})).toThrow("evidence_write_failed");
 expect(received).toHaveLength(0);
});
it("the actual A3 20000/20001 route pair records one new request and one legitimate cache reuse",async()=>{
 const first=A3_BOUNDARY_INPUTS.find(f=>f.id==="B-A3-20000-chars")!;
 const second=A3_BOUNDARY_INPUTS.find(f=>f.id==="B-A3-20001-chars")!;
 const cut=truncateInput(second.text,inputCharLimit(pack.criterion)).text;expect(cut).toBe(first.text);
 const key=cache.verdictCacheKey(pack.criterion,cut);
 const {POST}=await import("@/app/api/analyze/route");
 for(const [id,fixture] of [["first",first],["cached",second]] as const){
  session.begin({family:"local-calibration",run:1,fixtureId:id},cache.getCachedVerdict(key)!==undefined);
  const response=await POST(new Request("http://localhost/api/analyze",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({criterionId:"A3",text:fixture.text})}));
  expect(response.status).toBe(200);const body=await response.json();expect(body.result.degraded).toBe(false);
  session.finish({result:body.result},cache.getCachedVerdict(key)!==undefined);
 }
 expect(received).toHaveLength(1);
 const rows=events.filter(e=>e.type==="observation_end");
 expect(rows[0]).toMatchObject({cacheBefore:false,sdkCalls:1,httpAttempts:1,modelJudgmentAvailable:true});
 expect(rows[1]).toMatchObject({cacheBefore:true,sdkCalls:0,httpAttempts:0,modelJudgmentAvailable:true});
});

