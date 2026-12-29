// Draws Ray over the salt flat from my portfolio as one animated SVG. Flying, he is his painting cut into short pieces,
// each placed on his spine; at rest he is the ride's own 3D Ray, filmed as a strip of frames (tools/art.mjs ray). sky-*.webp are stills of the real world (/ride?bare) at four times of day; at night he is cream, not ink.
import { readFileSync } from "node:fs";
import { titleSvg } from "@vijayaraaghavanks/kiseki";
const file = (f) => "data:image/webp;base64," + readFileSync(new URL(f, import.meta.url)).toString("base64");
const INK = file("./ray.webp"), CREAM = file("./ray-cream.webp"), FILM = Object.fromEntries(["rest-ink", "rest-cream", "asleep-ink", "asleep-cream"].map((f) => [f, file(`./${f}.webp`)])), SKY = Object.fromEntries(["dawn", "noon", "dusk", "night"].map((t) => [t, file(`./sky-${t}.webp`)]));
const FRAMES = 36, SIZE = { rest: [239, 291], asleep: [222, 155] }; // printed by tools/art.mjs ray
const W = 880, H = 230, HEAD = 0.2, n = (v, d = 1) => +v.toFixed(d);
const TITLE = { now: "Building something", break: "Taking a break", asleep: "Asleep", unknown: "Ray is resting" };
const LINE = { now: "Ray flies while I'm coding.", unknown: "He flies while I'm coding." };

const brush = (text, size, x, y, max = 999) => { const t = titleSvg(text, { size, seed: 4 }), k = Math.min(1, max / t.width); return `<svg x="${n(x)}" y="${n(y + (t.height * (1 - k)) / 2)}" width="${n(t.width * k)}" height="${n(t.height * k)}" viewBox="${t.viewBox}">${t.paths.map((d) => `<path d="${d}"/>`).join("")}</svg>`; };
/** The painting between `from` and `from + len`, starting at x0 (centred if left out). */
const cut = (L, from, len, lap, x0 = -len / 2) => { const h = L * 0.1225, w = n(len + lap, 2); return `<svg x="${n(x0, 2)}" y="${n(-h * 0.51, 2)}" width="${w}" height="${n(h, 2)}" viewBox="${n(from, 2)} 0 ${w} ${n(h, 2)}"><use href="#ray"/></svg>`; };
// his head is one piece, hung from the neck, so it never breaks away from the body
const pieces = (L, cuts, place, lap = 1.2) => { const len = (L * (1 - HEAD)) / cuts; let s = ""; for (let i = 0; i < cuts; i++) s += place((i + 0.5) * len, cut(L, i * len, len, lap)); return s + place(L * (1 - HEAD), cut(L, L * (1 - HEAD), L * HEAD, 0, 0)); };

/** In the air: a wave runs from his neck to his tail, and he drifts a little as he flies. */
function flying() {
  const L = 430, X = 46, Y = 88, time = 2.6, amp = 16, long = 235;
  const body = pieces(L, 60, (s, piece) => { const a = amp * Math.min(1, 0.3 + ((L - s) / L) * 1.1); return `<g transform="translate(${n(X + s)} ${Y})"><g class="w" style="--a:${n(a, 2)};animation-delay:${n(-time * (((L - s) / long) % 1), 3)}s">${piece}</g></g>`; });
  const steps = Array.from({ length: 17 }, (_, i) => { const p = (i / 16) * 2 * Math.PI; return `${n((i / 16) * 100, 2)}%{transform:translateY(calc(var(--a)*${n(Math.sin(p), 3)}px)) rotate(calc(var(--a)*${n(((Math.cos(p) * 2 * Math.PI) / long) * (-180 / Math.PI), 3)}deg))}`; }).join("");
  const wind = [[34, 170, 2.1, 0], [60, 90, 1.5, -0.6], [112, 210, 2.4, -1.3], [150, 110, 1.7, -0.2]].map(([y, w, t, d]) => `<path class="v" d="M0 ${y}q${w / 2}-5 ${w} 0" style="animation-duration:${t}s;animation-delay:${d}s"/>`).join("");
  return { w: L, h: L * 0.1225, water: 146, body: `<g class="d">${body}</g>`, front: `<g clip-path="url(#w)">${wind}</g>`, css: `.w{animation:w ${time}s linear infinite}@keyframes w{${steps}}.d{animation:d 11s ease-in-out infinite}@keyframes d{0%,100%{transform:translate(-18px,5px)}50%{transform:translate(22px,-9px)}}.v{fill:none;stroke:#fff;stroke-width:1.5;stroke-linecap:round;opacity:.4;animation:v 2s linear infinite}@keyframes v{from{transform:translateX(520px)}to{transform:translateX(-230px)}}` };
}

/** At rest: his stance beside the scrolls in the ride, or asleep in his ring. The strip plays there and back. */
function resting(sleeps) {
  const [w, h] = sleeps ? SIZE.asleep : SIZE.rest, k = sleeps ? 0.72 : 0.64, W1 = w * k, H1 = h * k, x = 150 - W1 / 2, y = 204 - H1;
  const zs = sleeps ? [0, 1, 2].map((i) => `<g class="z i" style="animation-delay:${-i * 1.6}s">${brush("z", 20 + i * 5, x + W1 + 2 + i * 19, y + 6 - i * 13)}</g>`).join("") : "";
  return { w: W1 * FRAMES, h: H1, film: sleeps ? "asleep" : "rest", water: 207, body: `<svg x="${n(x)}" y="${n(y)}" width="${n(W1)}" height="${n(H1)}"><g class="r"><use href="#ray"/></g></svg>`, front: zs, css: `.r{animation:r 5.2s steps(${FRAMES},jump-none) infinite alternate}@keyframes r{to{transform:translateX(${n(-W1 * (FRAMES - 1), 2)}px)}}.z{animation:z 4.8s linear infinite}@keyframes z{0%{opacity:0;transform:translateY(12px)}25%,60%{opacity:.85}100%{opacity:0;transform:translateY(-14px)}}` };
}

export function picture(mood, line = "", time = "dusk") {
  const ray = mood === "now" ? flying() : resting(mood === "asleep"), title = TITLE[mood], text = line || LINE[mood] || "", dark = time === "night";
  const stars = dark ? Array.from({ length: 34 }, (_, i) => `<circle cx="${n((i * 263.7) % 868) + 6}" cy="${n(8 + ((i * 47.3) % 88))}" r="${[0.8, 1.2, 0.7, 1.5][i % 4]}" class="s" style="animation-delay:${n(-(i * 0.73) % 5, 2)}s"/>`).join("") : "";
  const ink = dark ? "#f3e6ce" : "#121212";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${title}. ${text}">
<style>.i{fill:${ink}}.s{fill:#fff3dc;animation:s 5s ease-in-out infinite}@keyframes s{0%,100%{opacity:.85}50%{opacity:.25}}text{font:600 16px -apple-system,"Segoe UI",Helvetica,Arial,sans-serif;fill:${ink}}${ray.css}@media(prefers-reduced-motion:reduce){*{animation-play-state:paused!important}}</style>
<defs><image id="ray" width="${n(ray.w, 2)}" height="${n(ray.h, 2)}" preserveAspectRatio="none" href="${ray.film ? FILM[`${ray.film}-${dark ? "cream" : "ink"}`] : dark ? CREAM : INK}"/><clipPath id="c"><rect x="6" y="6" width="${W - 12}" height="${H - 12}"/></clipPath><clipPath id="w"><rect x="6" y="6" width="510" height="${H - 12}"/></clipPath><linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="m" maskUnits="userSpaceOnUse" x="0" y="${ray.water}" width="${W}" height="${H - ray.water}"><rect x="0" y="${ray.water}" width="${W}" height="${H - ray.water}" fill="url(#f)"/></mask></defs>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" fill="#6d4a20"/><rect x="3" y="3" width="${W - 6}" height="${H - 6}" fill="#d9b468"/>
<g clip-path="url(#c)"><image width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice" href="${SKY[time]}"/>${stars}
<g mask="url(#m)"><g transform="matrix(1 0 0 -1 0 ${2 * ray.water})">${ray.body}</g></g>
${ray.body}${ray.front}</g>
<g class="i">${brush(title, 46, 536, 26, 316)}</g><text x="548" y="110">${text}</text>
</svg>`;
}
