import fs from "node:fs";
import {execFileSync} from "node:child_process";
import {encodeArchive,emitArchive} from "./archive.mjs";
import {runZeroModelRunnerProbe} from "./probe-runner.mjs";
if(process.env.VERCEL_ENV!=="preview")throw Error("existing_preview_only");
if(fs.existsSync(".env.local")||fs.existsSync(".env"))throw Error("local_environment_not_allowed");
const live=new Set(["A1","A2","A3","A4","B1","B2","B3","B4","C1","C4","D1","D2","D3","D4"]);
const candidates=execFileSync("git",["ls-files","-z","--","test/results"],{encoding:"utf8"}).split("\0").filter(p=>p.endsWith(".json")&&!p.includes("PARTIAL")).sort();
const probe=await runZeroModelRunnerProbe();
const files=[...probe.files];
const commit=execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim();
let archive;
for(const file of candidates){
 const bytes=execFileSync("git",["show","HEAD:"+file],{maxBuffer:64*1024*1024});
 let j;try{j=JSON.parse(bytes.toString("utf8"));}catch{continue;}
 if(!Array.isArray(j.rawVerdicts))continue;
 const raw=j.rawVerdicts.flatMap(r=>r&&typeof r==="object"?Object.values(r):[]).find(r=>r&&typeof r==="object"&&"criterion_id" in r);
 if(!raw||!live.has(raw.criterion_id))continue;
 files.push({path:file,bytes});
 archive=encodeArchive({purpose:"zero-call-original-runner-and-large-private-channel",commit,runId:"zero-channel-512k",modelCalls:0,runnerProbe:probe.result,source:"Original runner uses a dummy key and loopback responses only. Additional payload is existing committed anonymous scan records."},files);
 if(archive.payload.length>=512000)break;
}
if(!archive||archive.payload.length<512000)throw Error("insufficient_original_record_probe_size");
emitArchive(archive);

