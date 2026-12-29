import { test } from "node:test"; import assert from "node:assert"; import { picture } from "./picture.js";
import { mood, ago, sky } from "./api/ray.js";
const M = 60_000, H = 60 * M, noon = Date.UTC(2026, 0, 1, 6, 30), night = Date.UTC(2026, 0, 1, 20, 0); // 12:00 and 1:30 am in Chennai
test("mood", () => { assert.equal(mood(noon - 5 * M, noon), "now"); assert.equal(mood(night - 5 * M, night), "now"); assert.equal(mood(noon - H, noon), "chill"); assert.equal(mood(noon - 3 * H, noon), "break"); assert.equal(mood(night - 2 * H, night), "asleep"); assert.equal(mood(noon - 9 * H, noon), "asleep"); assert.equal(mood(0, noon), "chill"); });
test("ago", () => { assert.equal(ago(16 * M), "Last coded 16 minutes ago"); assert.equal(ago(70 * M), "Last coded 1 hour ago"); assert.equal(ago(50 * H), "Last coded 2 days ago"); });
test("sky", () => { const at = (h) => sky(noon + (h - 12) * H); assert.deepEqual([4, 6, 12, 17, 21].map(at), ["night", "dawn", "noon", "dusk", "night"]); });
test("every mood draws at every hour", () => { for (const m of ["now", "break", "asleep", "chill"]) for (const t of ["dawn", "noon", "dusk", "night"]) { const svg = picture(m, "", t); assert.ok(svg.endsWith("</svg>\n") || svg.endsWith("</svg>")); assert.doesNotMatch(svg.replace(/base64,[^"]+/g, ""), /undefined|NaN/); } });
