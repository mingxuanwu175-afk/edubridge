import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import net from "node:net";
import {execFileSync,spawn} from "node:child_process";
import {createRequire} from "node:module";
import {decodeArchive} from "./archive.mjs";
export async function runZeroModelRunnerProbe(){
 if(process.env.VERCEL_ENV!=="preview")throw Error("existing_preview_only");
 const require=createRequire(import.meta.url);require("./probe-offline.cjs");
 let guardBites=false;
 try{const socket=net.connect({host:"127.0.0.2",port:9});socket.destroy();}catch{guardBites=true;}
 if(!guardBites)throw Error("probe_network_guard_did_not_bite");
 const index=JSON.parse(fs.readFileSync("scripts/verification/probe-data/b2-inputs.json","utf8"));
 const current=execFileSync("git",["hash-object",index.sourceFile],{encoding:"utf8"}).trim();
 if(current!==index.sourceGitBlob)throw Error("probe_input_index_stale");
 const history=JSON.parse(fs.readFileSync("scripts/verification/probe-data/b2-history.json","utf8"));
 const counts={};let HTTP=0;
 const server=http.createServer(async(req,res)=>{
  try{
   let body="";for await(const chunk of req)body+=chunk;
   const request=JSON.parse(body);HTTP++;
   const content=request.messages[0].content;
   const user=typeof content==="string"?content:content.filter(p=>p.type==="text").map(p=>p.text).join("\n");
   const found=index.fixtures.filter(f=>[f.text,f.text.trim()].some(t=>user.includes('student_text:\n"""\n'+t+'\n"""'))).sort((a,b)=>b.text.length-a.text.length)[0];
   if(!found)throw Error("probe_fixture_not_identified");
   const n=counts[found.id]??0;counts[found.id]=n+1;
   const raw=history.rawVerdicts[n]?.[found.id];if(!raw)throw Error("probe_unexpected_or_extra_request");
   res.writeHead(200,{"content-type":"application/json"});
   res.end(JSON.stringify({id:"msg_zero_probe",type:"message",role:"assistant",model:"claude-sonnet-5",content:[{type:"text",text:JSON.stringify(raw)}],stop_reason:"end_turn",stop_sequence:null,usage:{input_tokens:1,output_tokens:1}}));
  }catch(error){res.writeHead(400,{"content-type":"application/json"});res.end(JSON.stringify({type:"error",error:{type:"invalid_request_error",message:error.message}}));}
 });
 await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
 const env={...process.env};
 for(const key of Object.keys(env))if(/^RUN_|ANTHROPIC|UPSTASH|GH_TOKEN|GITHUB_TOKEN|SMOKE|BATTLE/.test(key))delete env[key];
 const head=execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim();
 const runId="zero-b2-original-"+head.slice(0,12);
 Object.assign(env,{ANTHROPIC_API_KEY:"verification-local-probe-dummy",ANTHROPIC_BASE_URL:"http://127.0.0.1:"+server.address().port,
  ANALYSIS_MODEL:"claude-sonnet-5",ANALYSIS_EFFORT:"low",MOCK_MODE:"0",BATTLE_RUNS:"3",RUN_B2_REGRESSION:"1",
  VERIFICATION_FAMILY:"B2-scan",VERIFICATION_STATE:"C",VERIFICATION_RUNNER_FILE:"test/b2-regression.test.ts",VERIFICATION_RUN_ID:runId,
  VERIFICATION_CALIBRATION:"1",VERIFICATION_ZERO_CALL_PROBE:"1",VERIFICATION_REQUIRED:"1",NEXT_TELEMETRY_DISABLED:"1",
  NODE_OPTIONS:"--require="+path.resolve("scripts/verification/probe-offline.cjs").split(path.sep).join("/"),
 });
 let stdout="",stderr="",code;
 try{
  const child=spawn(process.execPath,["scripts/verification/launch.mjs"],{cwd:process.cwd(),env,windowsHide:true,stdio:["ignore","pipe","pipe"]});
  child.stdout.on("data",d=>{stdout+=d;});child.stderr.on("data",d=>{stderr+=d;});
  code=await new Promise((resolve,reject)=>{child.once("error",reject);child.once("close",resolve);});
 }finally{await new Promise(resolve=>server.close(resolve));}
 const decoded=decodeArchive(stdout.split(/\r?\n/));
 const status=JSON.parse(decoded.files.find(f=>f.path.endsWith("/status.json")).bytes);
 const result={realModelCalls:0,HTTP,networkGuardPositive:true,exitCode:code,complete:status.complete,completedRuns:status.progress.completedRuns,passedRuns:status.progress.passedRuns,originalArchive:decoded.meta};
 const diagnostic=Buffer.from(JSON.stringify(result,null,2));
 const files=[...decoded.files,{path:"test/results/verification/"+runId+"/zero-probe-summary.json",bytes:diagnostic}];
 if(stderr)files.push({path:"test/results/verification/"+runId+"/parent-diagnostic.txt",bytes:Buffer.from(stderr)});
 if(code!==0||!status.complete||HTTP!==111)throw Object.assign(Error("zero_original_runner_probe_failed"),{probeFiles:files,probeResult:result});
 return {files,result};
}

