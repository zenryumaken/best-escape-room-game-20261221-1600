// Deterministic judge screenshots: serve game/ locally, capture each
// shots.json entry at 1280x800 with headless Chromium, convert to JPEG
// under the 262144-byte dossier cap with ffmpeg.
// Usage: node tools/shots.mjs [extra query, e.g. "?view=desk" -> /tmp/view-desk.jpg]
import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { execFileSync, spawn } from "node:child_process";
const run = (cmd, args) => new Promise((res, rej) => { const p = spawn(cmd, args, { stdio: "ignore" }); const to = setTimeout(() => { p.kill(); rej(new Error(cmd + " timeout")); }, 60000); p.on("exit", code => { clearTimeout(to); code === 0 ? res() : rej(new Error(cmd + " exit " + code)); }); });
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";

const here = fileURLToPath(new URL("..", import.meta.url));
const root = join(here, "game");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };
const server = createServer(async (req, res) => {
  try {
    let path = decodeURIComponent(new URL(req.url || "/", "http://x").pathname);
    if (path === "/") path = "/index.html";
    const body = await readFile(join(root, normalize(path).replace(/^(\.\.[/\\])+/, "")));
    res.writeHead(200, { "content-type": types[extname(path)] || "application/octet-stream", "content-length": body.length, "connection": "close" });
    res.end(body);
  } catch { res.writeHead(404); res.end("not found"); }
});
await new Promise(r => server.listen(0, "127.0.0.1", r));
const port = server.address().port;
const chrome = join(homedir(), ".cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell");

async function capture(query, outJpg) {
  const png = outJpg.replace(/\.jpg$/, ".png");
  await run(chrome, ["--disable-gpu", "--no-sandbox", "--no-proxy-server", "--hide-scrollbars",
    "--window-size=1280,800", "--timeout=15000", `--screenshot=${png}`,
    `http://127.0.0.1:${port}/${query}`]);
  for (const q of [4, 6, 8, 11, 14]) {
    execFileSync("ffmpeg", ["-y", "-v", "error", "-i", png, "-q:v", String(q), outJpg]);
    const { size } = await import("node:fs").then(fs => fs.statSync(outJpg));
    if (size <= 250000) { await import("node:fs").then(fs => fs.rmSync(png, { force: true })); console.log(outJpg, size, "bytes q=" + q); return; }
  }
  throw new Error(outJpg + " still over cap");
}

const extra = process.argv[2];
if (extra) {
  const name = extra.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "");
  await capture(extra, `/tmp/shot-${name}.jpg`);
} else {
  await mkdir(join(here, "screenshots"), { recursive: true });
  const shots = JSON.parse(await readFile(join(here, "shots.json"), "utf8"));
  for (const s of shots) await capture(s.query, join(here, "screenshots", s.name));
}
server.close();
