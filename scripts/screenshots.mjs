// Regenerates the README screenshots from archived session states.
//
// Manual tool. Not wired to CI, and deliberately .mjs so tsconfig's "**/*.ts"
// include never pulls it into `tsc --noEmit` (see scripts/README.md).
//
// It does NOT re-run the product flow. Re-running would cost API calls and
// re-roll a live judgment, so the pictures could drift from the walkthrough
// they illustrate. Instead each shot is a reducer-state snapshot captured from
// a real session, injected into sessionStorage and rendered by the same code
// path a returning student's reload uses.
//
// Zero npm dependencies: Node ships a global WebSocket, Chrome is already
// installed, and CDP is just JSON over that socket.
//
//   node scripts/screenshots.mjs [outDir]
//
// Env: CHROME_PATH overrides browser discovery.
//      APP_URL overrides http://localhost:3000/ (the dev server must be up).
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = dirname(HERE);
const STATES = join(HERE, "screenshot-states");
const OUT = process.argv[2] || join(REPO, "docs", "screenshots");
const APP = process.env.APP_URL || "http://localhost:3000/";
const PORT = 9333;
const PROFILE = join(HERE, ".chrome-profile");
// must track the hook's storage key (sessionKeyFor): this is A1's; a board
// after A1 is "edubridge.quickcheck.v4:<board>", opened at ?board=<board>
const KEY = "edubridge.quickcheck.v4";
const SELECTION_KEY = "edubridge.selection.v1"; // round 4: must track SELECTION_KEY in the hook

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].filter(Boolean);

// The seven states captured on 2026-09-22 from a ?mock=1 session on the current
// code (round 4). The four earlier README states predated S2-J1 — their row view
// models had no subElements and crashed ChecklistRow — and were retired by the
// architect's ruling of the same day. SHOT_STATES=a,b,c renders a subset; each
// file is named after its state.
const DEFAULT_STATES = [
  "r4_en_checklist",
  "r4_en_summary",
  "r4_en_confirmed",
  "r4_en_all_done",
  "r4_zh_checklist",
  "r4_zh_summary",
  "r4_zh_all_done",
];
const SHOTS = (process.env.SHOT_STATES ? process.env.SHOT_STATES.split(",") : DEFAULT_STATES).map((state) => ({
  state,
  out: state + ".png",
}));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const CHROME = CHROME_CANDIDATES.find((p) => existsSync(p));
if (!CHROME) {
  console.error(
    "No Chrome found. Set CHROME_PATH to the executable. Tried:\n  " +
      CHROME_CANDIDATES.join("\n  ")
  );
  process.exit(1);
}

async function waitForDevtools() {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORT}/json/version`);
      if (r.ok) return (await r.json()).webSocketDebuggerUrl;
    } catch {}
    await sleep(500);
  }
  throw new Error("Chrome DevTools endpoint never came up");
}

/** Minimal CDP client: id-matched request/response over one socket. */
function cdp(url) {
  const ws = new WebSocket(url);
  const pending = new Map();
  let id = 0;
  const ready = new Promise((res, rej) => {
    ws.onopen = () => res();
    ws.onerror = (e) => rej(new Error("ws error: " + (e.message || "unknown")));
  });
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    const p = pending.get(msg.id);
    if (!p) return;
    pending.delete(msg.id);
    msg.error ? p.rej(new Error(JSON.stringify(msg.error))) : p.res(msg.result);
  };
  return {
    ready,
    send: (method, params = {}, sessionId) =>
      new Promise((res, rej) => {
        const mid = ++id;
        pending.set(mid, { res, rej });
        ws.send(JSON.stringify({ id: mid, method, params, sessionId }));
      }),
    close: () => ws.close(),
  };
}

/** Poll an expression in the page until it is truthy, or give up. */
async function until(c, sid, expression, label, timeoutMs = 20000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const r = await c.send("Runtime.evaluate", { expression, returnByValue: true }, sid);
    if (r.result?.value) return;
    await sleep(200);
  }
  throw new Error(`timed out waiting for ${label}`);
}

mkdirSync(OUT, { recursive: true });
rmSync(PROFILE, { recursive: true, force: true });

const chrome = spawn(
  CHROME,
  [
    "--headless=new",
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${PROFILE}`,
    "--hide-scrollbars",
    // No --force-device-scale-factor: it fights the Emulation override below
    // and inflates the layout viewport to 2560 CSS px.
    "--window-size=1280,1000",
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-extensions",
    "about:blank",
  ],
  { stdio: "ignore" }
);

const c = cdp(await waitForDevtools());
await c.ready;

const { targetInfos } = await c.send("Target.getTargets");
const page = targetInfos.find((t) => t.type === "page");
const { sessionId } = await c.send("Target.attachToTarget", {
  targetId: page.targetId,
  flatten: true,
});
await c.send("Page.enable", {}, sessionId);
await c.send("Runtime.enable", {}, sessionId);
// SHOT_DPR=1 halves the pixel density (the round-4 baseline archive).
// SHOT_VIEWPORT=390x844 renders at phone width (mobile metrics); SHOT_SCHEME=dark
// emulates prefers-color-scheme. Added for the round-4 baseline (zh, en,
// mobile, dark) so step 7 compares against the same states, same pixels.
const [vw, vh] = (process.env.SHOT_VIEWPORT || "1280x1000").split("x").map(Number);
await c.send(
  "Emulation.setDeviceMetricsOverride",
  { width: vw, height: vh, deviceScaleFactor: Number(process.env.SHOT_DPR || 2), mobile: vw < 768 },
  sessionId
);
if (process.env.SHOT_SCHEME === "dark") {
  await c.send(
    "Emulation.setEmulatedMedia",
    { features: [{ name: "prefers-color-scheme", value: "dark" }] },
    sessionId
  );
}

let priorScript = null;

for (const shot of SHOTS) {
  const blob = readFileSync(join(STATES, `${shot.state}.json`), "utf8");
  // Round 4: a teacher state carries its selection beside it, <state>.selection.json.
  const selPath = join(STATES, `${shot.state}.selection.json`);
  const selection = existsSync(selPath) ? readFileSync(selPath, "utf8").trim() : null;

  // Seed storage BEFORE any page script runs. Setting it on the live document
  // and reloading looks equivalent but races the navigation — when this was
  // written that way the first shot came out right and the rest silently fell
  // back to the empty input screen.
  if (priorScript) {
    await c.send(
      "Page.removeScriptToEvaluateOnNewDocument",
      { identifier: priorScript },
      sessionId
    );
  }
  const seed = `
    sessionStorage.setItem(${JSON.stringify(KEY)}, ${JSON.stringify(blob)});
    ${selection ? `sessionStorage.setItem(${JSON.stringify(SELECTION_KEY)}, ${JSON.stringify(selection)});` : ""}
    // The Next dev-tools badge is not part of the product.
    addEventListener('DOMContentLoaded', () => {
      const s = document.createElement('style');
      s.textContent = 'nextjs-portal{display:none !important}';
      document.head.appendChild(s);
    });
  `;
  priorScript = (
    await c.send("Page.addScriptToEvaluateOnNewDocument", { source: seed }, sessionId)
  ).identifier;

  // A restored session takes the page's language, not the snapshot's (A2 code
  // order, item 2), so a Chinese state has to be opened at ?lang=zh.
  const blobLang = (() => {
    try {
      return JSON.parse(blob).lang;
    } catch {
      return null;
    }
  })();
  const url = blobLang === "zh" ? `${APP}${APP.includes("?") ? "&" : "?"}lang=zh` : APP;
  await c.send("Page.navigate", { url }, sessionId);
  await until(
    c,
    sessionId,
    // Wait for the CHECKLIST, not merely for text. The empty input screen
    // clears any naive length threshold, which is how the bad shots passed.
    // A state the app cannot render lands on the error boundary; say so
    // instead of timing out on it (that is how the stale states hid).
    `(() => { if (document.body.innerText.includes("Something broke on our side")) throw new Error("error boundary"); return !!document.body.innerText.match(/checkpoints complete|个完成，共|个，共|Summary|总结|YOUR DRAFT AS A MAP|Every checkpoint|每个检查点|Back to the checklist|Scan my draft|扫描我的草稿/); })()`,
    `${shot.state} content`
  );
  await sleep(1800); // entrance transitions + webfont swap

  const { contentSize } = await c.send("Page.getLayoutMetrics", {}, sessionId);
  const { data } = await c.send(
    "Page.captureScreenshot",
    {
      format: "png",
      captureBeyondViewport: true,
      clip: {
        x: 0,
        y: 0,
        width: Math.ceil(contentSize.width),
        height: Math.ceil(contentSize.height),
        scale: 1,
      },
    },
    sessionId
  );
  const bytes = Buffer.from(data, "base64");
  writeFileSync(join(OUT, shot.out), bytes);
  console.log(
    `${shot.out}  ${Math.round(bytes.length / 1024)} KB  ` +
      `${Math.ceil(contentSize.width)}x${Math.ceil(contentSize.height)} css px`
  );
}

c.close();
chrome.kill();
await sleep(1200); // Chrome holds the profile directory for a moment after exit
try {
  rmSync(PROFILE, { recursive: true, force: true });
} catch {}
console.log("done");
