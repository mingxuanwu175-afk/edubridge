import { expect, it } from "vitest";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { isDeepStrictEqual } from "node:util";
import ts from "typescript";
import { VerificationSession, setVerificationSession } from "./session";
import { createA1ScanGates, a1RunFailures } from "../../test/helpers/a1-verification-gates";
import { a1AnswerGates } from "../../test/answer-regression.test";
import { getContentPack } from "@/content/registry";
import { observedScanGate, scanGate, scanCrossGate } from "../../test/helpers/verification";
import { btKit, type ShortJudged } from "../../test/helpers/image-battle";
import { disallowedFlips, scanRunGates, scanRunFailures } from "../../test/helpers/bcd-scan-gates";
import { KIT_B2 } from "../../test/kits/b2";
import { KIT_B4 } from "../../test/kits/b4";
import { KIT_D1 } from "../../test/kits/d1";
import type { FixtureRun } from "../../test/helpers/gates";
import type { BoardKit } from "../../test/helpers/bcd-kit";
import type { ScanRunGates } from "../../test/helpers/bcd-scan-gates";
const catalogFile=process.env.VERIFICATION_HISTORY_CATALOG;
const reports:unknown[]=[];
function shortJudged(id:string):ShortJudged{
 const file="test/"+id.toLowerCase()+"-image-regression.test.ts";
 const source=readFileSync(file,"utf8");
 const tree=ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true);
 let literal:string|undefined;
 function visit(node:ts.Node){
  if(ts.isPropertyAssignment(node)&&node.name.getText(tree)==="shortJudged")literal=node.initializer.getText(tree);
  if(ts.isVariableDeclaration(node)&&node.name.getText(tree)==="B2_SHORT_JUDGED")literal=node.initializer?.getText(tree);
  ts.forEachChild(node,visit);
 }
 visit(tree);if(!literal)throw Error("missing_original_short_declaration");
 const compiled=ts.transpileModule("const value="+literal+";",{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.None}}).outputText;
 return new Function(compiled+";return value;")() as ShortJudged;
}
it.runIf(Boolean(catalogFile))("full historic scan inputs give identical fixed-version original and adapted gates; archived definition changes remain disclosed",async()=>{
 const catalog=JSON.parse(readFileSync(catalogFile!,"utf8"));
 try{
  for(const source of catalog.sources){
   const id=source.board,l=id.toLowerCase(),j=source.data;
   if(id==="A1"){
    const {scoreRun,flipAudit}=createA1ScanGates(getContentPack("A1")!.criterion);
    const scores=j.runs.map((r:FixtureRun[],i:number)=>scoreRun(r,i===0));
    for(let i=0;i<scores.length;i++){
     const s=scores[i],old=j.gates.perRun[i];
     expect(old.verdictPoints.startsWith(s.exact+"/85")).toBe(true);
     expect(s.fpSatisfied).toEqual(old.falsePositiveSatisfied);expect(s.hardGateFails).toEqual(old.hardGateFails);
     expect(old.f2).toBe(s.f2+"/5");expect(old.f8).toBe(s.f8+"/5");
     expect(s.prioritySemanticFails).toEqual(old.prioritySemanticFails);
     expect(a1RunFailures(s,true,j.runs[i].map((r:FixtureRun)=>r.fixtureId))).toEqual([]);
    }
    const flips=flipAudit(j.runs);
    expect(flips.disallowedFlips).toEqual(j.gates.disallowedFlips);
    expect(flips.flipLog).toEqual(j.gates.flips);
    expect(flips.reasonFlips).toEqual(j.gates.reasonCodeFlips);
    expect(flips.causeFlips).toEqual(j.gates.causeFlips);
   }else{
    let kit:BoardKit|undefined;
    let original:(n:number,rows:FixtureRun[],called:Record<string,boolean>)=>ScanRunGates;
    let failures:(g:ScanRunGates)=>string[];
    let cross:(runs:FixtureRun[][])=>string[];
    if(id.startsWith("A")){
     const g=await import(path.resolve("test/helpers/"+l+"-scan-gates.ts"));
     original=(n,rows,called)=>g[l+"ScanRunGates"](n,rows,called);failures=g[l+"ScanRunFailures"];cross=g[l+"DisallowedFlips"];
    }else{
     const k=await import(path.resolve("test/kits/"+l+".ts"));const loadedKit:BoardKit=k["KIT_"+id];kit=loadedKit;
     const g=await import("../../test/helpers/bcd-scan-gates");
     original=(n,rows,called)=>g.scanRunGates(loadedKit,n,rows,called);failures=g.scanRunFailures;cross=runs=>g.disallowedFlips(loadedKit,runs);
    }
    for(let i=0;i<j.runs.length;i++){
     const rows=j.runs[i],called=j.modelCalled[i],expected=original(i+1,rows,called);
     const archived = j.gates.perRun[i];
     if (!isDeepStrictEqual(expected, archived)) {
      // This is the already-recorded a21dff2 definition change, not an instrument waiver or a replacement archive.
      expect(id).toBe("D3");expect(i).toBe(0);
      expect(archived.score).toBe(77);
      expect(archived.hardGateFails).toEqual(["D3-F18_how_no_where.change must never be satisfied"]);
      expect(archived.misses).toEqual(["D3-F18_how_no_where.change: expected uncertain|missing, got satisfied"]);
      expect(expected).toEqual({...archived,score:78,hardGateFails:[],misses:[]});
      reports.push({board:id,run:i+1,archivedDefinitionDiffers:true,rulingCommit:"a21dff2",archived,currentFixedVersion:expected,notAnAcceptedCurrentBaseline:true});
     }
     const events:Record<string,unknown>[]=[];const session=new VerificationSession(id+"-scan",rows.map((r:FixtureRun)=>r.fixtureId),e=>events.push(e));setVerificationSession(session);
     const invoke=()=>kit?scanGate(kit,i+1,rows,called):observedScanGate(id,rows.map((r:FixtureRun)=>({id:r.fixtureId})),i+1,rows,called,()=>original(i+1,rows,called),failures);
     if(failures(expected).length)expect(invoke).toThrow("gate_failed");else expect(invoke()).toEqual(expected);
     expect(events.find(e=>e.type==="gate")?.value).toEqual(expected);
     setVerificationSession(null);
    }
    expect(cross(j.runs)).toEqual(j.gates.disallowedFlips);
   }
   reports.push({board:id,sourceFile:source.sourceFile,sourceSHA256:source.sourceSHA256,rounds:j.runs.length,fixedVersionOriginalAndAdaptedGatesEqual:true});
  }
 }finally{setVerificationSession(null);}
 if(process.env.VERIFICATION_CALIBRATION_OUT)writeFileSync(path.join(process.env.VERIFICATION_CALIBRATION_OUT,"instrument-historical-gates.json"),JSON.stringify(reports,null,2));
});
it("the three actual BT kits reach the original whole-set flip function and lock on its known violation",()=>{
 try{
  for(const kit of [KIT_B2,KIT_B4,KIT_D1]){
   const bt=btKit(kit,shortJudged(kit.id));
   const f=bt.scan.fixtures.find(f=>bt.scan.exact.has(f.id))??bt.scan.fixtures.find(f=>f.hardGates?.identicalAcrossRuns);
   expect(f,kit.id).toBeDefined();
   const point=kit.points[0];
   const base=Object.fromEntries(kit.points.map(p=>[p,Array.isArray(f!.expected[p])?f!.expected[p][0]:f!.expected[p]]));
   const row=(v:string)=>({fixtureId:f!.id,statuses:{...base,[point]:v},causes:{},reasonCodes:{},rationaleKeys:{},rationales:{},subElements:{},mode:"full",priority:null,degraded:false});
   const runs=[[row("missing")],[row("satisfied")],[row("uncertain")]] as never;
   const expected=disallowedFlips(bt,runs);expect(expected.length,kit.id).toBeGreaterThan(0);
   const events:Record<string,unknown>[]=[];setVerificationSession(new VerificationSession(kit.id+"-image",["controlled"],e=>events.push(e)));
   expect(()=>scanCrossGate(bt,runs)).toThrow("gate_failed");
   expect(events.find(e=>e.type==="gate")?.value).toEqual(expected);
   setVerificationSession(null);
  }
 }finally{setVerificationSession(null);}
});
it("the moved A1 answer aggregate is byte-equivalent on the complete original observations",()=>{
 const file="test/results/fa-battle-2026-12-04T03-59-35-607Z.json";
 const j=JSON.parse(readFileSync(file,"utf8"));
 expect(a1AnswerGates(j.observations)).toEqual(j.gates);
});
it.runIf(Boolean(catalogFile))("an incomplete prefix never applies the whole-round line but still catches an original hard gate immediately",()=>{
 const catalog=JSON.parse(readFileSync(catalogFile!,"utf8"));
 const source=catalog.sources.find((s:{board:string})=>s.board==="B2").data;
 const rows:FixtureRun[]=structuredClone(source.runs[0]);
 const called:Record<string,boolean>=source.modelCalled[0];
 const events:Record<string,unknown>[]=[];const s=new VerificationSession("B2-scan",KIT_B2.scan.fixtures.map(f=>f.id),e=>events.push(e));
 let evaluations=0;setVerificationSession(s);
 try{
  const prefix=rows.slice(0,1);
  const invoke=(r:FixtureRun[])=>observedScanGate("B2",KIT_B2.scan.fixtures,1,r,called,()=>{evaluations++;return scanRunGates(KIT_B2,1,r,called);},scanRunFailures);
  const first=invoke(prefix);expect(first.scoreLine.length).toBeGreaterThan(0);expect(s.progress().stopped).toBeNull();invoke(prefix);expect(evaluations).toBe(1);
  const second=rows.slice(0,2);second[1].statuses.ideas="missing";
  expect(()=>invoke(second)).toThrow("gate_failed");expect(evaluations).toBe(2);
  expect(()=>s.sdkRequest({})).toThrow("gate_failed");
 }finally{setVerificationSession(null);}
});

