// Draws Ray as one animated SVG: his painting cut into short pieces, each placed on his spine.
import { readFileSync } from "node:fs";
import { titleSvg } from "@vijayaraaghavanks/kiseki";
const art = readFileSync(new URL("./ray.webp", import.meta.url)).toString("base64");
const W = 880, H = 170, HEAD = 0.2, n = (v, d = 1) => +v.toFixed(d);
const TITLE = { now: "Building something", break: "Taking a break", asleep: "Asleep", unknown: "Ray is resting" };
const LINE = { now: "Ray flies while I'm coding.", unknown: "He flies while I'm coding." };

const brush = (text, size, x, y, max = 999) => { const t = titleSvg(text, { size, seed: 4 }), k = Math.min(1, max / t.width); return `<svg x="${n(x)}" y="${n(y + (t.height * (1 - k)) / 2)}" width="${n(t.width * k)}" height="${n(t.height * k)}" viewBox="${t.viewBox}" fill="#17120d">${t.paths.map((d) => `<path d="${d}"/>`).join("")}</svg>`; };
/** The painting between `from` and `from + len`, starting at x0 (centred if left out). */
const cut = (L, from, len, lap, x0 = -len / 2) => { const h = L * 0.1225, w = n(len + lap, 2); return `<svg x="${n(x0, 2)}" y="${n(-h * 0.51, 2)}" width="${w}" height="${n(h, 2)}" viewBox="${n(from, 2)} 0 ${w} ${n(h, 2)}"><use href="#ray"/></svg>`; };
// his head is one piece, hung from the neck, so it never breaks away from the body
const pieces = (L, cuts, place, lap = 0.7) => { const len = (L * (1 - HEAD)) / cuts; let s = ""; for (let i = 0; i < cuts; i++) s += place((i + 0.5) * len, cut(L, i * len, len, lap)); return s + place(L * (1 - HEAD), cut(L, L * (1 - HEAD), L * HEAD, 0, 0)); };

/** In the air: a wave runs from his neck to his tail. */
function flying(calm) {
  const L = 430, X = 46, Y = 86, time = calm ? 6 : 2.6, amp = calm ? 9 : 15, long = 230;
  const body = pieces(L, 60, (s, piece) => { const a = amp * Math.min(1, 0.3 + ((L - s) / L) * 1.1); return `<g transform="translate(${n(X + s)} ${Y})"><g class="w" style="--a:${n(a, 2)};animation-delay:${n(-time * (((L - s) / long) % 1), 3)}s">${piece}</g></g>`; });
  const steps = Array.from({ length: 17 }, (_, i) => { const p = (i / 16) * 2 * Math.PI; return `${n((i / 16) * 100, 2)}%{transform:translateY(calc(var(--a)*${n(Math.sin(p), 3)}px)) rotate(calc(var(--a)*${n(((Math.cos(p) * 2 * Math.PI) / long) * (-180 / Math.PI), 3)}deg))}`; }).join("");
  const wind = calm ? "" : [[34, 170, 2.1, 0], [58, 90, 1.5, -0.6], [124, 210, 2.4, -1.3], [142, 110, 1.7, -0.2]].map(([y, w, t, d]) => `<path class="v" d="M0 ${y}q${w / 2}-5 ${w} 0" style="animation-duration:${t}s;animation-delay:${d}s"/>`).join("");
  return { L, body: `<g clip-path="url(#c)">${wind}</g>${body}`, css: `.w{animation:w ${time}s linear infinite}@keyframes w{${steps}}.v{fill:none;stroke:#a88d62;stroke-width:1.6;stroke-linecap:round;opacity:.55;animation:v 2s linear infinite}@keyframes v{from{transform:translateX(520px)}to{transform:translateX(-230px)}}` };
}

/** Asleep: coiled up, chin on his own back, breathing. */
function asleep() {
  const L = 520, cx = 200, cy = 93, r0 = 11, gap = 18, rest = 114, dt = 0.01, pts = [];
  // from the head back: along the top of the coil, then round and in
  let end = 0; for (let th = 0, s = 0; s < L - rest; end = th += dt) s += (r0 + (gap * th) / (2 * Math.PI)) * dt;
  const turn = -Math.PI / 2 - end; // the coil ends at the top, going right
  let s = 0; for (let th = 0; th < end; th += dt) { const r = r0 + (gap * th) / (2 * Math.PI), a = th + turn; pts.push([s, cx + Math.cos(a) * r, cy + Math.sin(a) * r, a + Math.PI / 2]); s += r * dt; }
  let [, x, y] = pts.at(-1); for (let u = 0; u <= rest; u++) { const a = 0.22 * Math.min(1, u / 12); x += Math.cos(a); y += Math.sin(a); pts.push([s + u, x, y, a]); }
  const at = (q) => pts.find((p) => p[0] >= q) ?? pts.at(-1);
  const body = pieces(L, 120, (q, piece) => { const [, px, py, a] = at(q); return `<g transform="translate(${n(px)} ${n(py)}) rotate(${n((a * 180) / Math.PI)})">${piece}</g>`; }, 3);
  const k = L / 1600, h = at(L * (1 - HEAD)), ex = (1504 - 1280) * k, ey = (84 - 100) * k;
  const lid = `<g transform="translate(${n(h[1])} ${n(h[2])}) rotate(${n((h[3] * 180) / Math.PI)})"><ellipse cx="${n(ex)}" cy="${n(ey)}" rx="${n(25 * k)}" ry="${n(12 * k)}" fill="#111"/><path d="M${n(ex - 19 * k)} ${n(ey - 1)}q${n(19 * k)} ${n(11 * k)} ${n(38 * k)} 2" fill="none" stroke="#ece0c8" stroke-width="1.3" stroke-linecap="round"/></g>`;
  const zs = [0, 1, 2].map((i) => `<g class="z" style="animation-delay:${-i * 1.6}s">${brush("z", 20 + i * 5, 332 + i * 20, 48 - i * 4)}</g>`).join("");
  return { L, body: `<g class="b">${body}${lid}</g>${zs}`, css: ".b{transform-origin:200px 150px;animation:b 5s ease-in-out infinite}@keyframes b{50%{transform:scale(1.012,1.035)}}.z{animation:z 4.8s linear infinite}@keyframes z{0%{opacity:0;transform:translateY(12px)}25%,60%{opacity:.8}100%{opacity:0;transform:translateY(-14px)}}" };
}

export function picture(mood, line = "") {
  const ray = mood === "asleep" ? asleep() : flying(mood !== "now"), title = TITLE[mood], text = line || LINE[mood] || "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${title}. ${text}">
<style>text{font:500 16px -apple-system,"Segoe UI",Helvetica,Arial,sans-serif;fill:#5a4a36}${ray.css}@media(prefers-reduced-motion:reduce){*{animation-play-state:paused!important}}</style>
<defs><image id="ray" width="${ray.L}" height="${n(ray.L * 0.1225, 2)}" href="data:image/webp;base64,${art}"/><clipPath id="c"><rect x="6" y="6" width="500" height="${H - 12}"/></clipPath></defs>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" fill="#8a6230"/><rect x="4" y="4" width="${W - 8}" height="${H - 8}" fill="#d9b468"/><rect x="6" y="6" width="${W - 12}" height="${H - 12}" fill="#ece0c8"/>
${ray.body}
${brush(title, 46, 522, 38, 328)}<text x="534" y="124">${text}</text>
</svg>`;
}
