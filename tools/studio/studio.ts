// The pictures on my profile, drawn with the same pieces as my portfolio. tools/art.mjs opens this page and films it.
import { mountTitle } from "@vijayaraaghavanks/kiseki";
import { strip, JOINTS, type S } from "../../../portfolio/src/lib/ray2d";

const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const out = (t: number) => 1 - (1 - clamp(t)) ** 3;
const W = 880;
export const SECONDS = 7;

function banner() {
  const name = $<HTMLCanvasElement>("#name"), show = mountTitle(name, "Vijayaraaghavan", { size: 86, seed: 7, big: true }), ink = strip(30)!, vk = $("#vk");
  const w = name.getBoundingClientRect().width; Object.assign(name.style, { left: (W - w) / 2 + "px", top: "46px" });
  const L = 520, spine: S[] = Array.from({ length: JOINTS + 1 }, () => ({ x: 0, y: 0 }));
  let last = 0, phase = 0;
  return (t: number) => {
    const open = out((t - 0.1) / 1.5), half = 16 + (W / 2 - 30) * open;
    $(".roll").style.clipPath = `inset(0 ${W / 2 - 14 - half}px)`; $("#ra").style.left = W / 2 - half + "px"; $("#rb").style.left = W / 2 + half + "px";
    show(clamp((t - 1.3) / 2.44)); name.style.visibility = t < 1.3 ? "hidden" : "visible";
    // Ray swims in under the name and settles there, as the line beneath it
    const p = clamp((t - 2.1) / 3.7), nose = -10 + 662 * (1 - (1 - p) ** 2.2), calm = ss(5.2, SECONDS - 0.1, t);
    spine.forEach((q, i) => { const x = nose - (i / JOINTS) * L; q.x = x; q.y = 226 + Math.sin(x / 66 + 0.6) * 13 + Math.sin(x / 31) * 1.2; q.a = x < 24 ? 0 : 1; });
    const dt = Math.max(0, t - last); last = t; phase += dt * (5.5 - 4.5 * calm);
    ink.draw(spine, L, dt || 0.016, phase, 7 - 3.5 * calm, t < 2.1 ? 0 : 1);
    const s = clamp((t - 5.5) / 0.22); vk.style.opacity = String(s); vk.style.transform = `rotate(-5deg) scale(${1.5 - 0.5 * out(s)})`;
  };
}

function card(id: string, title: string, line: string, flip: string) {
  $("#banner").style.display = "none"; $("#card").style.display = "block";
  $("#card .p").style.transform = flip; $<HTMLImageElement>("#card .seal").src = `/seals/${id}.webp`; $("#card p").textContent = line;
  const c = $<HTMLCanvasElement>("#card canvas"), show = mountTitle(c, title, { size: 62, seed: 5, big: true }); show(1);
  c.style.top = 72 - c.getBoundingClientRect().height / 2 + "px";
}
Object.assign(window, { banner, card, SECONDS });
