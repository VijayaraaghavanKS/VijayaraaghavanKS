// Draws the banner and the project cards into art/. Needs my portfolio checked out next to this repo (Ray, the silk, the
// parchment and the seals come from there), and Chrome or Brave:  node tools/art.mjs [banner] [cards]
import { createServer } from "node:http"; import { createRequire } from "node:module"; import { existsSync, readFileSync, realpathSync } from "node:fs"; import { fileURLToPath } from "node:url"; import path from "node:path";
import { build } from "esbuild"; import { chromium } from "playwright-core";
const root = fileURLToPath(new URL("..", import.meta.url)), site = path.join(root, "../portfolio"), what = process.argv.slice(2), want = (w) => !what.length || what.includes(w);
const sharp = createRequire(realpathSync(path.join(site, "node_modules/astro/package.json")))("sharp");
const CARDS = [
  ["kiseki", "Kiseki", "A brush typeface I drew in code, stroke by stroke. Free to use.", "none"],
  ["finpilot", "FinPilot", "The one finance app I'd never have to replace. I use it every day.", "scaleX(-1)"],
  ["cis", "Delphi", "Ask about a case, get the evidence with the answer. Top 20 of 1,100+ teams.", "scaleY(-1)"],
  ["voxa", "Voxa", "Talk instead of typing, in any app. Simiyon's project; I work on the Mac version.", "rotate(180deg)"],
];
const js = (await build({ entryPoints: [path.join(root, "tools/studio/studio.ts")], bundle: true, format: "esm", write: false, nodePaths: [path.join(root, "node_modules")] })).outputFiles[0].text;
const type = { ".html": "text/html", ".js": "text/javascript", ".webp": "image/webp", ".woff2": "font/woff2" };
const server = createServer((q, r) => {
  const u = new URL(q.url, "http://x").pathname, f = u === "/" ? path.join(root, "tools/studio/index.html") : path.join(site, "public", path.normalize(u));
  if (u === "/studio.js") return r.writeHead(200, { "content-type": type[".js"] }).end(js);
  if (!existsSync(f)) return r.writeHead(404).end();
  r.writeHead(200, { "content-type": type[path.extname(f)] ?? "application/octet-stream" }).end(readFileSync(f));
}).listen(0, "127.0.0.1");
await new Promise((ok) => server.once("listening", ok));
const exe = ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser"].filter(existsSync).pop();
const browser = await chromium.launch({ executablePath: exe });
const open = async (width, height, scale) => { const p = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale }); p.on("pageerror", (e) => console.error(e.message)); await p.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: "networkidle" }); await p.evaluate(() => document.fonts.load("500 16px 'General Sans'")); return p; };
const shot = (p) => p.screenshot({ omitBackground: true });

async function banner() {
  const FPS = 20, p = await open(880, 300, 1.6), n = await p.evaluate(() => { window.at = window.banner(); return window.SECONDS; }), frames = [];
  await p.waitForTimeout(500); // Ray's painting loads
  for (let i = 0; i <= n * FPS; i++) { await p.evaluate((t) => new Promise((ok) => { window.at(t); requestAnimationFrame(() => requestAnimationFrame(ok)); }), i / FPS); frames.push(await shot(p)); }
  await sharp(frames, { join: { animated: true } }).webp({ quality: 74, alphaQuality: 80, effort: 5, loop: 1, delay: frames.map(() => 1000 / FPS), minSize: true }).toFile(path.join(root, "art/banner.webp"));
  await sharp(frames.at(-1)).webp({ quality: 86 }).toFile(path.join(root, "art/banner-still.webp"));
}
async function cards() {
  for (const c of CARDS) { const p = await open(412, 236, 2); await p.evaluate((a) => window.card(...a), c); await p.waitForTimeout(500); await sharp(await shot(p)).webp({ quality: 86 }).toFile(path.join(root, `art/${c[0]}.webp`)); await p.close(); }
}
await Promise.all([want("banner") && banner(), want("cards") && cards()]);
await browser.close(); server.close();
