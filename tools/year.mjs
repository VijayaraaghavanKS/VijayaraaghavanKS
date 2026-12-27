// "A year in ink": Ray swims through my contribution graph and inks every day I worked. Writes art/year.svg.
// Needs GITHUB_TOKEN; .github/workflows/year.yml runs it every day. No packages.
import { readFileSync, writeFileSync } from "node:fs";
const LOGIN = "VijayaraaghavanKS", here = (f) => new URL(f, import.meta.url);
const query = `{user(login:"${LOGIN}"){contributionsCollection{contributionCalendar{totalContributions weeks{firstDay contributionDays{date weekday contributionCount contributionLevel}}}}}}`;
const res = await fetch("https://api.github.com/graphql", { method: "POST", headers: { authorization: `bearer ${process.env.GITHUB_TOKEN}`, "user-agent": LOGIN }, body: JSON.stringify({ query }) });
const cal = (await res.json()).data?.user?.contributionsCollection?.contributionCalendar;
if (!cal) throw new Error(`GitHub gave no calendar (${res.status})`); // keep yesterday's picture

const STEP = 15, X0 = 44, Y0 = 50, W = 880, H = 190, SWIM = 20; // px, px, px, px, px, seconds for one pass
const n = (v) => +v.toFixed(1), at = (w, d) => [X0 + w * STEP + 5, Y0 + d * STEP + 5];
const LEVEL = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };

// his way through the year: towards each week's working days, a slow wave through the empty ones
const aim = cal.weeks.map((w, i) => {
  let sum = 0, k = 0;
  for (const d of w.contributionDays) { sum += d.weekday * d.contributionCount; k += d.contributionCount; }
  return k ? sum / k : 3 + 2 * Math.sin(i * 0.55);
});
const soft = aim.map((_, i) => {
  let s = 0, k = 0;
  for (let j = -2; j <= 2; j++) { const v = aim[i + j]; if (v === undefined) continue; const g = [3, 2, 1][Math.abs(j)]; s += v * g; k += g; }
  return s / k;
});
const mid = at(0, 3)[1], pts = [[-40, mid], ...soft.map((d, i) => at(i, d)), [W + 40, mid]];
// a smooth curve through them; the handles stay short beside a long gap, so he never doubles back
let path = `M${pts[0].map(n)}`;
for (let i = 0; i < pts.length - 1; i++) {
  const a = pts[i - 1] ?? pts[i], b = pts[i], c = pts[i + 1], d = pts[i + 2] ?? c, gap = c[0] - b[0];
  const s1 = (c[1] - a[1]) / (c[0] - a[0]), s2 = (d[1] - b[1]) / (d[0] - b[0]);
  path += `C${n(b[0] + gap / 3)},${n(b[1] + (s1 * gap) / 3)} ${n(c[0] - gap / 3)},${n(c[1] - (s2 * gap) / 3)} ${n(c[0])},${n(c[1])}`;
}
// how far along the way each x is
const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), total = seg.reduce((a, b) => a + b, 0);
const far = (x) => {
  let s = 0;
  for (let i = 0; i < seg.length; i++) { if (x <= pts[i + 1][0]) return (s + seg[i] * ((x - pts[i][0]) / (pts[i + 1][0] - pts[i][0]))) / total; s += seg[i]; }
  return 1;
};

// the days: a faint dot each, and a blot of ink where I worked
const BLOTS = [
  "M0-5C3-5.6 5.6-3 5-.2 5.4 3 2.7 5.2-.2 4.8-3.3 5.3-5.4 2.6-4.9-.3-5.3-3-2.8-4.8 0-5Z",
  "M-.6-5.2C2.4-4.6 5-3.7 4.8-.6 5.7 2 3.6 4.7.7 5-2 5.6-4.6 3.8-5 1-5.8-1.8-3.6-5.2-.6-5.2Z",
  "M.8-4.8C4-4.9 5.2-2 5.2.4 4.6 3.3 2.4 5.6-.8 5-3.6 4.7-5.6 2.3-4.8-.9-4.7-3.8-2-5 .8-4.8Z",
];
let dots = "", ink = "", months = "", seen = "";
cal.weeks.forEach((w, i) => {
  const m = new Date(w.firstDay + "T00:00Z").toLocaleString("en", { month: "short", timeZone: "UTC" });
  if (m !== seen && i < cal.weeks.length - 2) { if (i || +w.firstDay.slice(8) < 15) months += `<text x="${at(i, 0)[0] - 5}" y="36">${m}</text>`; seen = m; }
  for (const d of w.contributionDays) {
    const [x, y] = at(i, d.weekday), v = LEVEL[d.contributionLevel];
    if (!v) { dots += `M${x} ${y}h.01`; continue; }
    ink += `<g transform="translate(${x} ${y}) rotate(${(i * 47 + d.weekday * 101) % 360}) scale(${[0, 0.86, 1.02, 1.2, 1.4][v]})"><use href="#b${(i + d.weekday) % 3}" class="k" style="animation-delay:${n(far(x) * SWIM - 0.3)}s"/></g>`;
  }
});

// Ray, cut into short pieces that follow each other along the way; his head stays whole
const LEN = 250, BH = LEN * 0.1225, HEAD = 0.2, CUTS = 46, piece = (LEN * (1 - HEAD)) / CUTS;
const cut = (from, len, lap) => {
  const late = ((LEN - from - len / 2) / total) * SWIM, w = (len + lap).toFixed(2), h = BH.toFixed(2);
  return `<g class="s" style="animation-delay:${late.toFixed(3)}s"><svg x="${n(-len / 2)}" y="${n(-BH * 0.51)}" width="${w}" height="${h}" viewBox="${from.toFixed(2)} 0 ${w} ${h}"><use href="#ray"/></svg></g>`;
};
let ray = "";
for (let i = 0; i < CUTS; i++) ray += cut(i * piece, piece, 0.5);
ray += cut(LEN * (1 - HEAD), LEN * HEAD, 0);

const art = readFileSync(here("ray.webp")).toString("base64"), days = cal.weeks.flatMap((w) => w.contributionDays).filter((d) => d.contributionCount).length;
writeFileSync(here("../art/year.svg"), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${cal.totalContributions} contributions on ${days} days in the last year, inked by Ray as he swims through them">
<style>
text{font:500 12px -apple-system,"Segoe UI",Helvetica,Arial,sans-serif;fill:#5a4a36}
.k{fill:#17120d;animation:ink ${SWIM}s linear infinite backwards}
.s{offset-path:path("${path}");offset-rotate:auto;animation:swim ${SWIM}s linear infinite backwards}
@keyframes swim{from{offset-distance:0%}to{offset-distance:100%}}
@keyframes ink{0%{opacity:.4;transform:scale(.72)}2.5%{opacity:1;transform:scale(1.12)}5%,80%{opacity:1;transform:none}100%{opacity:.4;transform:scale(.72)}}
@media(prefers-reduced-motion:reduce){.k{animation:none}.s{display:none}}
</style>
<defs><image id="ray" width="${LEN}" height="${BH.toFixed(2)}" href="data:image/webp;base64,${art}"/>${BLOTS.map((d, i) => `<path id="b${i}" d="${d}"/>`).join("")}<clipPath id="c"><rect x="6" y="6" width="${W - 12}" height="${H - 12}"/></clipPath></defs>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" fill="#8a6230"/><rect x="4" y="4" width="${W - 8}" height="${H - 8}" fill="#d9b468"/><rect x="6" y="6" width="${W - 12}" height="${H - 12}" fill="#ece0c8"/>
${months}<path d="${dots}" stroke="#b7a27c" stroke-width="3.2" stroke-linecap="round" opacity=".55"/>
${ink}
<text x="${W - 26}" y="${H - 18}" text-anchor="end">${cal.totalContributions} contributions, ${days} days</text>
<g clip-path="url(#c)">${ray}</g>
</svg>
`);
console.log(`${cal.totalContributions} contributions on ${days} days`);
