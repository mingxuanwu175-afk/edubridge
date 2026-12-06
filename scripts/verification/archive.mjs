import {createHash} from "node:crypto";
import {gzipSync,gunzipSync,brotliCompressSync,brotliDecompressSync,constants} from "node:zlib";
const sha=bytes=>createHash("sha256").update(bytes).digest("hex");
export function encodeArchive(meta, files) {
 const entries=files.map(({path,bytes,priorBytes})=>{
  if(!path.startsWith("test/results/")||path.includes("\\")||path.includes(":")||path.split("/").some(p=>!p||p===".."||p==="."))throw Error("archive_path_outside_evidence");
  const text=bytes.toString("utf8"),utf8=Buffer.from(text,"utf8").equals(bytes);
  const compact=bytes.length>16384?brotliCompressSync(bytes,{params:{[constants.BROTLI_PARAM_QUALITY]:4,[constants.BROTLI_PARAM_LGWIN]:24}}):null;
  const useCompact=compact&&compact.length<bytes.length*0.75;
  return {path,bytes:bytes.length,sha256:sha(bytes),encoding:useCompact?"br-base64":utf8?"utf8":"base64",data:useCompact?compact.toString("base64"):utf8?text:bytes.toString("base64"),...(priorBytes?{prior:{sha256:sha(priorBytes),bytes:priorBytes.length,data:priorBytes.toString("base64"),encoding:"base64"}}:{})};
 });
 const plain=Buffer.from(JSON.stringify({version:1,meta,files:entries}));
 const payload=gzipSync(plain);
 const header={purpose:meta.purpose,commit:meta.commit,runId:meta.runId??null,state:meta.state??null,
  sha256:sha(payload),bytes:payload.length,plainBytes:plain.length,plainSha256:sha(plain),chunks:Math.ceil(payload.toString("base64").length/768),
  ...(meta.modelCalls===0?{modelCalls:0}:{})};
 return {plain,payload,header};
}
export function emitArchive(archive,emit=console.log) {
 const {payload,header}=archive,encoded=payload.toString("base64");
 emit("EDUBRIDGE_PROBE_BEGIN "+JSON.stringify(header));
 for(let i=0;i<encoded.length;i+=768)emit("EDUBRIDGE_PROBE_DATA "+(i/768+1)+"/"+header.chunks+" "+encoded.slice(i,i+768));
 emit("EDUBRIDGE_PROBE_END "+header.sha256);
}
export function decodeArchive(lines) {
 const head=lines.filter(l=>l.startsWith("EDUBRIDGE_PROBE_BEGIN ")),tail=lines.filter(l=>l.startsWith("EDUBRIDGE_PROBE_END "));
 if(head.length!==1||tail.length!==1)throw Error("missing_boundary");
 const meta=JSON.parse(head[0].slice("EDUBRIDGE_PROBE_BEGIN ".length));
 const rows=lines.filter(l=>l.startsWith("EDUBRIDGE_PROBE_DATA "));
 if(rows.length!==meta.chunks)throw Error("missing_chunk");
 const chunks=rows.map((line,i)=>{const m=/^EDUBRIDGE_PROBE_DATA (\d+)\/(\d+) (.+)$/.exec(line);if(!m||Number(m[1])!==i+1||Number(m[2])!==rows.length)throw Error("chunk_order_or_count");return m[3];});
 const payload=Buffer.from(chunks.join(""),"base64");
 if(payload.length!==meta.bytes||sha(payload)!==meta.sha256||tail[0]!=="EDUBRIDGE_PROBE_END "+meta.sha256)throw Error("payload_integrity");
 const plain=gunzipSync(payload);
 if(plain.length!==meta.plainBytes||sha(plain)!==meta.plainSha256)throw Error("plain_integrity");
 const archive=JSON.parse(plain);
 const files=archive.files.map(entry=>{
  if(typeof entry.path!=="string"||!entry.path.startsWith("test/results/")||entry.path.includes("\\")||entry.path.includes(":")||entry.path.split("/").some(p=>!p||p===".."||p==="."))throw Error("archive_path_outside_evidence");
  const bytes=entry.encoding==="br-base64"?brotliDecompressSync(Buffer.from(entry.data,"base64")):Buffer.from(entry.data,entry.encoding);
  if(bytes.length!==entry.bytes||sha(bytes)!==entry.sha256)throw Error("file_integrity");
  return {path:entry.path,bytes};
 });
 return {meta,archive,files};
}

