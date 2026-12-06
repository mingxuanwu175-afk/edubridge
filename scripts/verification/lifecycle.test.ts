import {expect,it} from "vitest";
import {enableRequiredVerification,verificationSession,setVerificationSession,VerificationSession} from "./session";
it("required mode remains fail closed when the session is missing even if the environment flag is cleared",()=>{
 enableRequiredVerification();setVerificationSession(null);
 const before=process.env.VERIFICATION_REQUIRED;delete process.env.VERIFICATION_REQUIRED;
 try{expect(()=>verificationSession()).toThrow("missing_required_session");}
 finally{if(before!==undefined)process.env.VERIFICATION_REQUIRED=before;}
});
it("a terminal session stays installed and refuses later SDK and HTTP entry",()=>{
 const events:Record<string,unknown>[]=[];
 const s=new VerificationSession("terminal",["one"],e=>events.push(e));
 setVerificationSession(s);s.begin({family:"terminal",run:1,fixtureId:"one"});s.block("framework_cancelled");
 expect(verificationSession()).toBe(s);
 expect(()=>verificationSession()!.sdkRequest({})).toThrow("framework_cancelled");
 expect(()=>verificationSession()!.httpAttempt({})).toThrow("framework_cancelled");
 s.sdkResponse(1,{content:[{type:"text",text:"original late raw"}]});
 expect(()=>s.finish({status:"late"},true)).toThrow("framework_cancelled");
 expect(events.find(e=>e.type==="late_observation")).toMatchObject({completed:false,discarded:true});
 expect(s.progress().completedRuns).toEqual([]);
});

