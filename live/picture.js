// Draws Ray over the salt flat from my portfolio as one animated SVG: a strip of frames of the ride's own 3D Ray, stepped
// through behind a window. sky-*.webp are stills of the real world (/ride?bare) at four times of day; at night he is cream, not ink.
import { readFileSync } from "node:fs";
import { titleSvg } from "@vijayaraaghavanks/kiseki";
const file = (f) => "data:image/webp;base64," + readFileSync(new URL(f, import.meta.url)).toString("base64");
const FILM = Object.fromEntries(["fly-ink", "fly-cream", "rest-ink", "rest-cream", "asleep-ink", "asleep-cream"].map((f) => [f, file(`./${f}.webp`)])), SKY = Object.fromEntries(["dawn", "noon", "dusk", "night"].map((t) => [t, file(`./sky-${t}.webp`)]));
const FRAMES = 36, SIZE = { fly: [250, 275], rest: [246, 291], asleep: [222, 155] }; // printed by tools/art.mjs ray
const W = 880, H = 230, WATER = 207, n = (v, d = 1) => +v.toFixed(d);
const TITLE = { now: "Building something", break: "Taking a break", asleep: "Asleep", unknown: "Ray is resting" };
const LINE = { now: "Ray flies while I'm coding.", unknown: "He flies while I'm coding." };

const brush = (text, size, x, y, max = 999) => { const t = titleSvg(text, { size, seed: 4 }), k = Math.min(1, max / t.width); return `<svg x="${n(x)}" y="${n(y + (t.height * (1 - k)) / 2)}" width="${n(t.width * k)}" height="${n(t.height * k)}" viewBox="${t.viewBox}">${t.paths.map((d) => `<path d="${d}"/>`).join("")}</svg>`; };
/** The ride's own 3D Ray, filmed by `tools/art.mjs ray`: climbing a helix, in his stance beside the scrolls, or asleep in his ring. */
function ray(mood) {
  const film = mood === "now" ? "fly" : mood === "asleep" ? "asleep" : "rest", loops = film === "fly", k = { fly: 0.7, rest: 0.64, asleep: 0.72 }[film];
  const [w, h] = SIZE[film].map((v) => v * k), x = 150 - w / 2, y = 204 - h, run = loops ? `3.2s steps(${FRAMES}) infinite` : `5.2s steps(${FRAMES},jump-none) infinite alternate`;
  const zs = film === "asleep" ? [0, 1, 2].map((i) => `<g class="z i" style="animation-delay:${-i * 1.6}s">${brush("z", 20 + i * 5, x + w + 2 + i * 19, y + 6 - i * 13)}</g>`).join("") : "";
  return { film, w: w * FRAMES, h, body: `<svg x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"><g class="r"><use href="#ray"/></g></svg>`, front: zs, css: `.r{animation:r ${run}}@keyframes r{to{transform:translateX(${n(-w * (loops ? FRAMES : FRAMES - 1), 2)}px)}}.z{animation:z 4.8s linear infinite}@keyframes z{0%{opacity:0;transform:translateY(12px)}25%,60%{opacity:.85}100%{opacity:0;transform:translateY(-14px)}}` };
}

export function picture(mood, line = "", time = "dusk") {
  const him = ray(mood), title = TITLE[mood], text = line || LINE[mood] || "", dark = time === "night";
  const stars = dark ? Array.from({ length: 34 }, (_, i) => `<circle cx="${n((i * 263.7) % 868) + 6}" cy="${n(8 + ((i * 47.3) % 88))}" r="${[0.8, 1.2, 0.7, 1.5][i % 4]}" class="s" style="animation-delay:${n(-(i * 0.73) % 5, 2)}s"/>`).join("") : "";
  const ink = dark ? "#f3e6ce" : "#121212";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${title}. ${text}">
<style>.i{fill:${ink}}.s{fill:#fff3dc;animation:s 5s ease-in-out infinite}@keyframes s{0%,100%{opacity:.85}50%{opacity:.25}}text{font:600 16px -apple-system,"Segoe UI",Helvetica,Arial,sans-serif;fill:${ink}}${him.css}@media(prefers-reduced-motion:reduce){*{animation-play-state:paused!important}}</style>
<defs><image id="ray" width="${n(him.w, 2)}" height="${n(him.h, 2)}" preserveAspectRatio="none" href="${FILM[`${him.film}-${dark ? "cream" : "ink"}`]}"/><clipPath id="c"><rect x="6" y="6" width="${W - 12}" height="${H - 12}"/></clipPath><linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="m" maskUnits="userSpaceOnUse" x="0" y="${WATER}" width="${W}" height="${H - WATER}"><rect x="0" y="${WATER}" width="${W}" height="${H - WATER}" fill="url(#f)"/></mask></defs>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" fill="#6d4a20"/><rect x="3" y="3" width="${W - 6}" height="${H - 6}" fill="#d9b468"/>
<g clip-path="url(#c)"><image width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice" href="${SKY[time]}"/>${stars}
<g mask="url(#m)"><g transform="matrix(1 0 0 -1 0 ${2 * WATER})">${him.body}</g></g>
${him.body}${him.front}</g>
<g class="i">${brush(title, 46, 536, 26, 316)}</g><text x="548" y="110">${text}</text>
</svg>`;
}
