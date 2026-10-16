// Collects reducer-state snapshots out of a live browser session, so
// screenshots.mjs has something to replay. Only needed when capturing NEW
// moments; regenerating the existing four shots does not need this at all.
//
// Manual tool, localhost only, not wired to CI.
//
//   node scripts/capture-state.mjs
//
// then, in the app's devtools console at each moment worth a picture:
//
//   fetch('http://127.0.0.1:3999/dump/05_my_moment', {
//     method: 'POST',
//     body: sessionStorage.getItem('edubridge.quickcheck.v4'),
//   })
//
// That key is A1's. Every board after A1 keeps its own session under
// 'edubridge.quickcheck.v4:<board>' (e.g. 'edubridge.quickcheck.v4:A2').
//
// Snapshots land in scripts/screenshot-states/. Before committing one, check it
// carries no real student text — see scripts/README.md.
import { createServer } from "node:http";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const DIR = join(dirname(fileURLToPath(import.meta.url)), "screenshot-states");
const ALLOWED_ORIGIN = process.env.APP_ORIGIN || "http://localhost:3000";
mkdirSync(DIR, { recursive: true });

createServer((req, res) => {
  res.setHeader("Access-Control-Allow-Origin", ALLOWED_ORIGIN);
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "content-type");
  if (req.method === "OPTIONS") return res.writeHead(204).end();

  // Strips path separators, so a crafted name cannot escape the directory.
  const name = (req.url || "/").replace(/^\/dump\//, "").replace(/[^\w.-]/g, "");
  if (req.method !== "POST" || !name) return res.writeHead(400).end("bad request");

  const chunks = [];
  req.on("data", (c) => chunks.push(c));
  req.on("end", () => {
    const body = Buffer.concat(chunks);
    writeFileSync(join(DIR, `${name}.json`), body);
    console.log(`wrote ${name}.json (${body.length} bytes)`);
    res.writeHead(200).end("ok");
  });
  // Loopback only: this writes files, and nothing outside this machine has any
  // business reaching it.
}).listen(3999, "127.0.0.1", () =>
  console.log("state collector on http://127.0.0.1:3999 (Ctrl-C to stop)")
);
