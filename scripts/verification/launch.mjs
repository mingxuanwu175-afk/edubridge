import fs from "node:fs";
import path from "node:path";
import {execFileSync,spawn} from "node:child_process";
import {createHash} from "node:crypto";
import {homedir} from "node:os";
import {pathToFileURL} from "node:url";
import {validateLaunch} from "./launch-policy.mjs";
import {encodeArchive,emitArchive} from "./archive.mjs";
const manifest=JSON.parse(fs.readFileSync("docs/verification_1206_formal-family-manifest.json","utf8"));
const file=process.env.VERIFICATION_RUNNER_FILE;
const spec=validateLaunch(process.env,file,manifest);
process.env.VERIFICATION_REQUIRED="1";
process.env.VERIFICATION_LIVE_PROGRESS=process.env.VERIFICATION_CALIBRATION==="1"?"0":"1";
const sha=b=>createHash("sha256").update(b).digest("hex");
const sanitize=text=>text.replaceAll(homedir(),"~").replaceAll(homedir().split(path.sep).join("/"),"~").replaceAll(pathToFileURL(homedir()+path.sep).href,"[home]/");
function collect(root="test/results"){
 const out=new Map();
 function walk(dir){
  if(!fs.existsSync(dir))return;
  for(const e of fs.readdirSync(dir,{withFileTypes:true})){
   const name=path.join(dir,e.name);
   if(e.isSymbolicLink())throw Error("evidence_symlink_not_allowed");
   if(e.isDirectory())walk(name);
   else if(e.isFile()){const bytes=fs.readFileSync(name);out.set(name.split(path.sep).join("/"),{bytes,sha:sha(bytes)});}
  }
 }
 walk(root);return out;
}
const before=collect();
let stdout="",stderr="",code=null,timedOut=false;
let progressBuffer="";
const child=spawn(process.execPath,["node_modules/vitest/vitest.mjs","run","--config","scripts/verification/vitest.config.ts",spec.runner,"--reporter=verbose"],{
 cwd:process.cwd(),env:process.env,stdio:["ignore","pipe","pipe"],windowsHide:true,detached:process.platform!=="win32",
});
child.stdout.on("data",d=>{
 stdout+=d;progressBuffer+=d;
 const lines=progressBuffer.split("\n");progressBuffer=lines.pop()??"";
 for(const line of lines){const start=line.indexOf("EDUBRIDGE_SESSION_PROGRESS ");if(start>=0)console.log(line.slice(start));}
});child.stderr.on("data",d=>{stderr+=d;});
const timer=setTimeout(()=>{
 timedOut=true;
 // Only this freshly spawned runner and its descendants belong to this process group.
 if(process.platform==="win32")execFileSync("taskkill",["/PID",String(child.pid),"/T","/F"],{windowsHide:true,stdio:"ignore"});
 else process.kill(-child.pid,"SIGTERM");
},40*60*1000);
let launchError=null,complete=false;
try{code=await new Promise((resolve,reject)=>{child.once("error",reject);child.once("close",resolve);});}
catch(error){launchError=error instanceof Error?error.name:"Error";}
finally{
 clearTimeout(timer);
 if(process.platform!=="win32"&&child.pid){try{process.kill(-child.pid,"SIGTERM");}catch(error){if(error.code!=="ESRCH")throw error;}}
 const runId=process.env.VERIFICATION_RUN_ID;
 const dir=path.join("test/results/verification",runId);
 fs.mkdirSync(dir,{recursive:true});
 fs.writeFileSync(path.join(dir,"runner-stdout.txt"),sanitize(stdout));
 fs.writeFileSync(path.join(dir,"runner-stderr.txt"),sanitize(stderr));
 const statusFile=path.join(dir,"status.json");
 const status=fs.existsSync(statusFile)?JSON.parse(fs.readFileSync(statusFile,"utf8")):null;
 complete=code===0&&!timedOut&&status?.complete===true;
 fs.writeFileSync(path.join(dir,"launcher.json"),JSON.stringify({exitCode:code,timedOut,launchError,complete,runner:spec.runner},null,2));
 const after=collect();
 const files=[...after].filter(([name,value])=>!before.has(name)||before.get(name).sha!==value.sha).map(([name,value])=>({
  path:name,bytes:value.bytes,...(before.has(name)?{priorBytes:before.get(name).bytes}:{})
 }));
 const commit=execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim();
 const archive=encodeArchive({purpose:process.env.VERIFICATION_CALIBRATION==="1"?"local-controlled-runner-calibration":"original-real-model-runner-evidence",commit,runId,state:process.env.VERIFICATION_STATE,runner:spec.runner,complete,timedOut,
  ...(process.env.VERIFICATION_CALIBRATION==="1"?{modelCalls:0}:{}),
 },files);
 // Raw files remain private build evidence. No public asset or debug endpoint receives them.
 emitArchive(archive);
}
process.exitCode=complete?0:1;

