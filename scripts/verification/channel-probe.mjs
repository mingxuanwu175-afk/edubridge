import { createHash } from "node:crypto";
import { gzipSync } from "node:zlib";
import { readFileSync, existsSync } from "node:fs";
import assert from "node:assert/strict";

assert.equal(process.env.VERCEL_ENV, "preview", "This engineering probe is preview-only");
assert.equal(existsSync(".env.local"), false, "Local credentials must not enter this build");
const model = (process.env.ANALYSIS_MODEL ?? "claude-sonnet-5").replace(/^\uFEFF/,"").trim();
const effort = (process.env.ANALYSIS_EFFORT ?? "low").trim();
const mock = (process.env.MOCK_MODE ?? "").trim();
const evidence = {
  version: 1,
  purpose: "Engineering channel and byte-preserving artifact retrieval probe. Zero model calls.",
  commit: process.env.VERCEL_GIT_COMMIT_SHA ?? null,
  environment: process.env.VERCEL_ENV,
  modelKeyAvailable: Boolean(process.env.ANTHROPIC_API_KEY),
  operationPointMatches: model === "claude-sonnet-5" && effort === "low" && mock !== "1",
  code: Object.fromEntries(["lib/ai/analyze.ts","lib/pipeline.ts","lib/merge.ts","lib/frame.ts","lib/ai/answer.ts","package-lock.json"].map(file=>[
    file,createHash("sha256").update(readFileSync(file)).digest("hex")
  ])),
  constructedArtifact: Array.from({length:64},(_,i)=>({id:i,text:"Synthetic channel evidence "+i})),
};
assert.ok(evidence.modelKeyAvailable, "Preview has no existing model key");
assert.ok(evidence.operationPointMatches, "Existing preview operation point differs");
const sourceFile="test/results/a2/fixround3/a2-scan-2026-11-12T13-14-07-740Z.json";
const original=readFileSync(sourceFile);
const payload=gzipSync(original);
const digest=createHash("sha256").update(payload).digest("hex");
const encoded=payload.toString("base64");
const chunks=Math.ceil(encoded.length/768);
console.log("EDUBRIDGE_PROBE_BEGIN "+JSON.stringify({sha256:digest,bytes:payload.length,plainBytes:original.length,plainSha256:createHash("sha256").update(original).digest("hex"),chunks,sourceFile,commit:evidence.commit,modelCalls:0}));
for(let i=0;i<encoded.length;i+=768) console.log("EDUBRIDGE_PROBE_DATA "+(i/768+1)+"/"+chunks+" "+encoded.slice(i,i+768));
console.log("EDUBRIDGE_PROBE_END "+digest);

