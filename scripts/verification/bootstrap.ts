import { afterAll, afterEach, beforeEach, expect } from "vitest";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { VerificationSession, VerificationHalt, setVerificationSession, enableRequiredVerification, jsonlSink } from "./session";
import { validateLaunch } from "./launch-policy.mjs";
const manifest=JSON.parse(readFileSync("docs/verification_1206_formal-family-manifest.json","utf8"));
const runner=path.relative(process.cwd(),expect.getState().testPath!).split(path.sep).join("/");
const spec=validateLaunch(process.env,runner,manifest);
const product=JSON.parse(readFileSync("docs/verification_1206_product-files.json","utf8"));
const selected=product.states[process.env.VERIFICATION_STATE!];
const git=(args:string[],input?:string)=>execFileSync("git",args,{encoding:"utf8",input}).trim();
const actualFiles=git(["ls-files","--cached","--others","--exclude-standard","-z"]).split("\0").filter(Boolean).filter(name=>
 (product.protectedPrefixes.some((p:string)=>name.startsWith(p))||product.protectedRootFiles.includes(name))&&!product.overlayHelperPaths.includes(name));
if(JSON.stringify([...actualFiles].sort())!==JSON.stringify(Object.keys(selected.files).sort()))throw Error("product_file_set_changed");
const hashes=git(["hash-object","--stdin-paths"],actualFiles.map(p=>JSON.stringify(p)).join("\n")+"\n").split("\n");
for(let i=0;i<actualFiles.length;i++)if(hashes[i]!==selected.files[actualFiles[i]])throw Error("product_state_fingerprint_changed");
const instrument=JSON.parse(readFileSync("docs/verification_1206_instrument-files.json","utf8"));
const instrumentPaths=Object.keys(instrument.files);
const instrumentHashes=git(["hash-object","--stdin-paths"],instrumentPaths.map(p=>JSON.stringify(p)).join("\n")+"\n").split("\n");
for(let i=0;i<instrumentPaths.length;i++)if(instrumentHashes[i]!==instrument.files[instrumentPaths[i]])throw Error("instrument_fingerprint_changed");
if(existsSync(".env.local")||existsSync(".env"))throw Error("local_environment_file_not_allowed");
const calibration=process.env.VERIFICATION_CALIBRATION==="1";
const dirty=git(["status","--porcelain=v1","--untracked-files=all","--","app","components","content","hooks","lib","public","docs","test/fixtures","test/helpers","test/kits","scripts/verification","scripts/bench/anthropic-meter.ts",runner]);
if(dirty&&!calibration)throw Error("uncommitted_verification_source");
const rosters=JSON.parse(readFileSync("docs/verification_1206_formal-rosters.json","utf8"));
const board=rosters.boards.find((r:{id:string})=>r.id===spec.board);
const roster:string[]=spec.kind==="image-BI-BT"
 ? [...rosters.images.find((r:{id:string})=>r.id===spec.board).BI.map((f:{id:string})=>f.id),...board.scan.map((f:{id:string})=>"BT:"+f.id)]
 : board[spec.kind].map((f:{id:string})=>f.id);
const dir=path.join("test","results","verification",process.env.VERIFICATION_RUN_ID!);
if(existsSync(dir))throw Error("verification_run_id_already_exists");
mkdirSync(dir,{recursive:true});
const eventFile=path.join(dir,"events.jsonl");
writeFileSync(eventFile,"",{flag:"wx"});
const sink=jsonlSink(eventFile);
const session=new VerificationSession(spec.id,roster,sink);
process.env.VERIFICATION_REQUIRED="1";
setVerificationSession(session);
enableRequiredVerification();
process.env.BENCH_COLUMN=process.env.VERIFICATION_RUN_ID;
process.env.BENCH_METER_OUT=path.join(dir,"meter.jsonl");
sink({type:"preflight",runId:process.env.VERIFICATION_RUN_ID,state:process.env.VERIFICATION_STATE,sourceCommit:selected.sourceCommit,engineeringCommit:git(["rev-parse","HEAD"]),instrumentVersion:instrument.version,instrumentFingerprint:instrument.fingerprint,runner,runs:3,roster,calibration,legacyModelCalledMeaning:"A model judgment is available, including legal cache reuse; SDK and HTTP attempts are recorded separately.",productFiles:actualFiles.length,productFileTableSHA256:createHash("sha256").update(JSON.stringify(selected.files)).digest("hex")});
await import("../bench/anthropic-meter");
beforeEach(context=>{
 const stop=()=>{try{session.block("framework_cancelled");}catch{/* The write failure already latched the session. */}};
 if(context.signal.aborted)stop();else context.signal.addEventListener("abort",stop,{once:true});
});
afterEach(context=>{if(context.task.result?.state==="fail")session.block("framework_test_failed");});
afterAll(()=>{
 try {
  session.assertComplete();
  writeFileSync(path.join(dir,"status.json"),JSON.stringify({complete:true,runner,progress:session.progress()},null,2),{flag:"wx"});
 }catch(error){
  const category=error instanceof VerificationHalt?error.category:"afterall_not_finished";
  session.block(category);
  writeFileSync(path.join(dir,"status.json"),JSON.stringify({complete:false,runner,category,progress:session.progress()},null,2),{flag:"wx"});
  throw error;
 }finally{session.seal("worker_completed");}
});

