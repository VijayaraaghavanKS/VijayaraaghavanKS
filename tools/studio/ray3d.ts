// The ride's own 3D Ray, alone on a clear background, in the stance he takes beside each scroll (or asleep in his ring).
import { CatmullRomCurve3, PerspectiveCamera, Scene, Vector3, WebGLRenderer, type Mesh } from "three";
import { createRay } from "../../../portfolio/src/scenes/ray/inkRay";
import { CORD, CORD_K as K, CORD_LEN as L, CORD_N as N, stancePose, useStyle } from "../../../portfolio/src/ride/RayCord";

export type Mood = "fly" | "rest" | "asleep";
export const LOOP = 3.2; // seconds for one turn of the flying helix

/** Flying: he climbs a helix for ever, his body narrowing into a neck that comes round to face you. Head first. */
function helix(height: number, r: number, turns: number) {
  const up = new Vector3(0, 1, 0.5).normalize(), a = new Vector3(0, 0, 1).cross(up).normalize(), b = up.clone().cross(a), pts = Array.from({ length: 90 }, () => new Vector3()), curve = new CatmullRomCurve3(pts, false, "centripetal"); curve.arcLengthDivisions = 600;
  return (t: number, spine: Vector3[]) => {
    pts.forEach((p, i) => { const f = i / 89, k = Math.min(1, f / 0.42), w = r * k * k * (3 - 2 * k) * (1 - 0.25 * Math.max(0, f - 0.6)), th = f * turns * 2 * Math.PI - (t / LOOP) * 2 * Math.PI, q = Math.max(0, 1 - f / 0.16); p.copy(up).multiplyScalar(height * (0.5 - f)).addScaledVector(a, w * Math.cos(th)).addScaledVector(b, w * Math.sin(th)); p.x += q * q * 1.1; p.z += q * q * 1.6; p.y -= q * q * 0.5; });
    curve.updateArcLengths(); const total = curve.getLength(); for (let i = 0; i < N; i++) curve.getPointAt(Math.min(1, ((i / (N - 1)) * L) / total), spine[i]);
  };
}

export function ray3d(size: number, mood: Mood) {
  const sleeps = mood === "asleep", flies = mood === "fly";
  useStyle("minimal"); if (sleeps) Object.assign(CORD, { column: 1.5, bend: 0.5 });
  const gl = new WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); gl.setSize(size, size); gl.setClearColor(0, 0); document.body.replaceChildren(gl.domElement);
  const C = new Vector3(-CORD.side, CORD.ringY, CORD.forward), scene = new Scene(), camera = new PerspectiveCamera(flies ? 23 : 20, 1, 1, 500), ray = createRay({ seed: 3 });
  const mid = flies ? new Vector3() : new Vector3(0.2, sleeps ? 2.2 : 4.1, 0); camera.position.copy(mid).add(new Vector3(0, sleeps ? 13 : flies ? 12 : 9, 40)); camera.lookAt(mid); scene.add(ray.group); ray.group.scale.setScalar(K);
  const curve = new CatmullRomCurve3(stancePose().map((p) => p.sub(C)), false, "centripetal"); curve.arcLengthDivisions = 800; const total = curve.getLength();
  const pts = Array.from({ length: 2000 }, (_, i) => curve.getPointAt(i / 1999)), spine = Array.from({ length: N }, () => new Vector3()), eye = { position: camera.position.clone().divideScalar(K) };
  const wind = flies ? helix(14, 4.1, 1.5) : null;
  return (t: number) => {
    if (wind) { wind(t, spine); spine.forEach((p) => p.divideScalar(K)); }
    else for (let i = 0; i < N; i++) { // the ride's own idle: the ring swirls, the neck breathes
      const f = i / (N - 1), p = spine[i].copy(pts[Math.round((Math.max(0, total - L * f) / total) * 1999)]), a = Math.sin(t * 0.6) * CORD.swirl * f, x = p.x, z = p.z;
      p.x = x * Math.cos(a) + z * Math.sin(a); p.z = -x * Math.sin(a) + z * Math.cos(a); p.y += Math.sin(t * 1.1 - f * 2) * 0.12 * (1 - f) + Math.sin(t * 1.3) * 0.06 * Math.max(0, 1 - f * 6); p.divideScalar(K);
    }
    ray.arms.mode = sleeps ? "flat" : "screen"; ray.arms.out = sleeps ? 0 : flies ? 0.6 : 1; ray.gaze.look = sleeps ? 0.2 : 0.75; ray.arms.droop = CORD.droop; ray.setForm(1);
    ray.update(t, eye as never, "swim", 0, spine);
    if (sleeps) ray.group.traverse((o) => { if ((o as Mesh).renderOrder === 5) o.visible = false; });
    gl.render(scene, camera);
  };
}
Object.assign(window, { ray3d, LOOP });
