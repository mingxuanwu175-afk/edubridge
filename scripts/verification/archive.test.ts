import {expect,it} from "vitest";
import {encodeArchive,emitArchive,decodeArchive} from "./archive.mjs";
it("round-trips every original byte, including a prior overwritten text, and refuses missing/reordered/truncated chunks",()=>{
 const source=Buffer.from("构造记录\r\n".repeat(5000)+"tail");
 const old=Buffer.from("original prior bytes\r\n");
 const archive=encodeArchive({purpose:"zero-model-channel-calibration",commit:"0".repeat(40),modelCalls:0},[{path:"test/results/verification/case/events.jsonl",bytes:source,priorBytes:old}]);
 const lines:string[]=[];emitArchive(archive,line=>lines.push(line));
 const read=decodeArchive(lines);expect(read.files[0].bytes.equals(source)).toBe(true);
 expect(read.archive.files[0].encoding).toBe("br-base64");
 expect(Buffer.from(read.archive.files[0].prior.data,"base64").equals(old)).toBe(true);
 expect(()=>decodeArchive(lines.filter((_,i)=>i!==1))).toThrow();
 expect(()=>decodeArchive(lines.slice(0,-1))).toThrow("missing_boundary");
 const changed=[...lines];changed[1]=changed[1].slice(0,-4);
 expect(()=>decodeArchive(changed)).toThrow();
 expect(()=>encodeArchive({},[{path:"../.env.local",bytes:Buffer.from("dummy")}])).toThrow("archive_path_outside_evidence");
});

