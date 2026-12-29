// Ray on my GitHub profile: he flies while I'm coding, chills beside me when I've stopped, and sleeps when I've been away.
// WakaTime is only asked when it last heard from me. Nothing about the project, file or language is read or shown.
import { picture } from "../picture.js";
const MIN = 60_000, HOUR = 60 * MIN;

const hourOf = (now) => new Date(now + 5.5 * HOUR).getUTCHours(); // Chennai
export const sky = (now = Date.now()) => { const h = hourOf(now); return h < 5 || h >= 19 ? "night" : h < 8 ? "dawn" : h < 16 ? "noon" : "dusk"; };

export function mood(last, now = Date.now()) {
  if (!last) return "chill";
  const gone = now - last, hour = hourOf(now);
  if (gone < 15 * MIN) return "now";
  return gone > 8 * HOUR || (gone > HOUR && (hour >= 23 || hour < 7)) ? "asleep" : gone > 2 * HOUR ? "break" : "chill";
}

export const ago = (ms) => {
  const say = (n, w) => `Last coded ${n} ${w}${n === 1 ? "" : "s"} ago`;
  if (ms < HOUR) return say(Math.max(1, Math.round(ms / MIN)), "minute");
  return ms < 24 * HOUR ? say(Math.round(ms / HOUR), "hour") : say(Math.round(ms / (24 * HOUR)), "day");
};

async function lastSeen() {
  const token = process.env.WAKATIME_TOKEN; if (!token) return 0;
  try {
    const r = await fetch("https://wakatime.com/api/v1/users/current", { headers: { authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(4000) });
    if (!r.ok) { console.error("WakaTime said", r.status); return 0; }
    return Date.parse((await r.json()).data?.last_heartbeat_at) || 0;
  } catch (e) { console.error("WakaTime didn't answer:", e.name); return 0; }
}

export async function GET() {
  const last = await lastSeen(), m = mood(last);
  return new Response(picture(m, m === "break" || m === "asleep" ? ago(Date.now() - last) : "", sky()), { headers: {
    "content-type": "image/svg+xml; charset=utf-8",
    "cache-control": "no-cache, max-age=0, must-revalidate", // GitHub's image proxy keeps a copy for 20 minutes or more unless max-age=0 is spelled out
    "vercel-cdn-cache-control": "max-age=60", // and WakaTime hears from us once a minute at most
  } });
}
