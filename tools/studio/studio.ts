// The pictures on my profile, drawn with the same pieces as my portfolio. tools/art.mjs opens this page and films it.
import { mountTitle, prepare, draw, style, type Pt } from "@vijayaraaghavanks/kiseki";

const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const out = (t: number) => 1 - (1 - clamp(t)) ** 3;
const W = 880;
export const SECONDS = 5.6;

function banner() {
  const name = $<HTMLCanvasElement>("#name"), show = mountTitle(name, "Vijayaraaghavan", { size: 86, seed: 7, big: true }), line = $<HTMLCanvasElement>("#line"), vk = $("#vk");
  const w = name.getBoundingClientRect().width; Object.assign(name.style, { left: (W - w) / 2 + "px", top: "40px" });
  // one long dry-brush stroke under the name, as on my home page
  line.width = W * 2; line.height = 300 * 2; const ctx = line.getContext("2d")!; ctx.scale(2, 2);
  const pts: Pt[] = Array.from({ length: 14 }, (_, i) => { const u = i / 13; return [u * 5200, 70 * Math.sin(u * 3.4) + 50 * u, 0.5 + 0.35 * Math.sin(Math.min(1, u * 1.6 + 0.12) * 2.4) - 0.3 * u]; });
  const BRUSH = { ...style, width: 260, drain: 1.15, wash: 0.3 };
  const stroke = prepare({ strokes: [pts], width: 5200, box: [0, -100, 5200, 200] }, BRUSH, 11);
  return (t: number) => {
    const open = out((t - 0.1) / 1.5), half = 16 + (W / 2 - 30) * open;
    $(".roll").style.clipPath = `inset(0 ${W / 2 - 14 - half}px)`; $("#ra").style.left = W / 2 - half + "px"; $("#rb").style.left = W / 2 + half + "px";
    show(clamp((t - 1.3) / 2.44)); name.style.visibility = t < 1.3 ? "hidden" : "visible";
    const p = out((t - 3.75) / 0.8); ctx.clearRect(0, 0, W, 300); if (p > 0.01) draw(ctx, stroke, BRUSH, { x: 142, y: 211, size: 96, ink: "#121212", progress: p });
    const s = clamp((t - 4.8) / 0.22); vk.style.opacity = String(s); vk.style.transform = `rotate(-5deg) scale(${1.5 - 0.5 * out(s)})`;
  };
}

function card(id: string, title: string, line: string, flip: string) {
  $("#banner").style.display = "none"; $("#card").style.display = "block";
  $("#card .p").style.transform = flip; $<HTMLImageElement>("#card .seal").src = `/seals/${id}.webp`; $("#card p").textContent = line;
  const c = $<HTMLCanvasElement>("#card canvas"), show = mountTitle(c, title, { size: 62, seed: 5, big: true }); show(1);
  c.style.top = 72 - c.getBoundingClientRect().height / 2 + "px";
}
Object.assign(window, { banner, card, SECONDS });
