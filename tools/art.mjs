// Draws the banner and the project cards into art/, and the resting Ray for the live card into live/. Needs my portfolio checked out next to this repo (the silk, the
// parchment and the seals come from there), and Chrome or Brave:  node tools/art.mjs [banner] [cards] [ray]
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
  await p.waitForTimeout(500);
  for (let i = 0; i <= n * FPS; i++) { await p.evaluate((t) => new Promise((ok) => { window.at(t); requestAnimationFrame(() => requestAnimationFrame(ok)); }), i / FPS); frames.push(await shot(p)); }
  await sharp(frames, { join: { animated: true } }).webp({ quality: 74, alphaQuality: 80, effort: 5, loop: 1, delay: frames.map(() => 1000 / FPS), minSize: true }).toFile(path.join(root, "art/banner.webp"));
  await sharp(frames.at(-1)).webp({ quality: 86 }).toFile(path.join(root, "art/banner-still.webp"));
}
async function cards() {
  for (const c of CARDS) { const p = await open(412, 236, 2); await p.evaluate((a) => window.card(...a), c); await p.waitForTimeout(500); await sharp(await shot(p)).webp({ quality: 86 }).toFile(path.join(root, `art/${c[0]}.webp`)); await p.close(); }
}
/** The ride's 3D Ray, filmed as a strip of frames, in ink for the day and cream for the night. Flying is a loop; at rest the strip plays there and back. */
async function ray(mood) {
  const code = (await build({ entryPoints: [path.join(root, "tools/studio/ray3d.ts")], bundle: true, format: "esm", write: false, jsx: "automatic", nodePaths: [path.join(site, "node_modules")], define: { "import.meta.env": "{}" } })).outputFiles[0].text;
  const fly = mood === "fly", FRAMES = 36, FADE = 8, S = 300, p = await open(S, S, 1); let raw = [];
  await p.addScriptTag({ content: code, type: "module" }); await p.waitForFunction(() => window.ray3d);
  const from = Math.PI / 1.2, step = fly ? (await p.evaluate(() => window.LOOP)) / FRAMES : (2 * from) / (FRAMES - 1), first = fly ? 6 - FADE * step : from;
  await p.evaluate(([s, m, t]) => { window.at = ray3d(s, m); for (let u = 0; u < t; u += 1 / 30) window.at(u); }, [S, mood, first]); // his whiskers and mane settle first
  for (let i = 0; i < FRAMES + (fly ? FADE : 0); i++) { const url = await p.evaluate(([t, d]) => { window.at(t - d / 2); window.at(t); return document.querySelector("canvas").toDataURL(); }, [first + i * step, step]); raw.push(await sharp(Buffer.from(url.split(",")[1], "base64")).ensureAlpha().raw().toBuffer()); }
  if (fly) { const lead = raw.splice(0, FADE); lead.forEach((d, i) => { const e = raw[FRAMES - FADE + i], k = (i + 1) / (FADE + 1); for (let q = 0; q < e.length; q += 4) { const a = e[q + 3] * (1 - k), b = d[q + 3] * k, n = a + b || 1; for (let c = 0; c < 3; c++) e[q + c] = (e[q + c] * a + d[q + c] * b) / n; e[q + 3] = a + b; } }); } // the end melts into the start (whiskers and ink specks never repeat exactly)
  let x0 = S, y0 = S, x1 = 0, y1 = 0; for (const d of raw) for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (d[(y * S + x) * 4 + 3] > 24) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const width = x1 - x0 + 1, height = y1 - y0 + 1, strip = Buffer.alloc(width * FRAMES * height * 4), cream = Buffer.alloc(strip.length), info = { raw: { width: width * FRAMES, height, channels: 4 } };
  raw.forEach((d, k) => { for (let y = 0; y < height; y++) d.copy(strip, (y * FRAMES + k) * width * 4, ((y + y0) * S + x0) * 4, ((y + y0) * S + x0 + width) * 4); });
  for (let i = 0; i < strip.length; i += 4) { const v = strip[i] / 255; cream[i] = 243 - v * 205; cream[i + 1] = 230 - v * 205; cream[i + 2] = 206 - v * 185; cream[i + 3] = strip[i + 3]; }
  for (const [k, d] of [["ink", strip], ["cream", cream]]) console.log(mood, k, width, height, (await sharp(d, info).webp({ quality: 60, alphaQuality: 60, effort: 6 }).toFile(path.join(root, `live/${mood}-${k}.webp`))).size);
}
await Promise.all([...["fly", "rest", "asleep"].map((m) => want("ray") && ray(m)), want("banner") && banner(), want("cards") && cards()]);
await browser.close(); server.close();
