// The ride's own 3D Ray, alone on a clear background, in the stance he takes beside each scroll (or asleep in his ring).
import { CatmullRomCurve3, PerspectiveCamera, Scene, Vector3, WebGLRenderer, type Mesh } from "three";
import { createRay } from "../../../portfolio/src/scenes/ray/inkRay";
import { CORD, CORD_K as K, CORD_LEN as L, CORD_N as N, stancePose, useStyle } from "../../../portfolio/src/ride/RayCord";

/** Where the open eye is: the white that disappears when the eyes are hidden. */
function eyeBox(open: Uint8ClampedArray, shut: Uint8ClampedArray, size: number) {
  let x0 = size, y0 = size, x1 = -1, y1 = -1;
  for (let i = 0; i < open.length; i += 4) if (open[i] - shut[i] > 90) { const x = (i / 4) % size, y = Math.floor(i / 4 / size); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return x1 < 0 ? null : [x0, y0, x1, y1];
}

export function ray3d(size: number, mood: "rest" | "asleep") {
  const sleeps = mood === "asleep"; useStyle("minimal"); if (sleeps) Object.assign(CORD, { column: 1.5, bend: 0.5 });
  const gl = new WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); gl.setSize(size, size); gl.setClearColor(0, 0);
  const out = document.createElement("canvas"); out.width = out.height = size; const ctx = out.getContext("2d", { willReadFrequently: true })!; document.body.replaceChildren(out);
  const C = new Vector3(-CORD.side, CORD.ringY, CORD.forward), scene = new Scene(), camera = new PerspectiveCamera(20, 1, 1, 500), ray = createRay({ seed: 3 });
  const mid = new Vector3(0.2, sleeps ? 2.2 : 4.1, 0); camera.position.copy(mid).add(new Vector3(0, sleeps ? 13 : 9, 40)); camera.lookAt(mid); scene.add(ray.group); ray.group.scale.setScalar(K);
  const curve = new CatmullRomCurve3(stancePose().map((p) => p.sub(C)), false, "centripetal"); curve.arcLengthDivisions = 800; const total = curve.getLength();
  const pts = Array.from({ length: 2000 }, (_, i) => curve.getPointAt(i / 1999)), spine = Array.from({ length: N }, () => new Vector3()), eye = { position: camera.position.clone().divideScalar(K) };
  const paint = () => { gl.render(scene, camera); ctx.clearRect(0, 0, size, size); ctx.drawImage(gl.domElement, 0, 0, size, size); };
  let lid: number[] | null = null;
  return (t: number) => {
    for (let i = 0; i < N; i++) { // the ride's own idle: the ring swirls, the neck breathes
      const f = i / (N - 1), p = spine[i].copy(pts[Math.round((Math.max(0, total - L * f) / total) * 1999)]), a = Math.sin(t * 0.6) * CORD.swirl * f, x = p.x, z = p.z;
      p.x = x * Math.cos(a) + z * Math.sin(a); p.z = -x * Math.sin(a) + z * Math.cos(a); p.y += Math.sin(t * 1.1 - f * 2) * 0.12 * (1 - f) + Math.sin(t * 1.3) * 0.06 * Math.max(0, 1 - f * 6); p.divideScalar(K);
    }
    ray.arms.mode = sleeps ? "flat" : "screen"; ray.arms.out = sleeps ? 0 : 1; ray.gaze.look = sleeps ? 0.2 : 0.75; ray.arms.droop = CORD.droop; ray.setForm(1);
    ray.update(t, eye as never, "swim", 0, spine); paint();
    if (!sleeps) return;
    // asleep: the open eye is painted over and a closed lid drawn in its place
    const open = ctx.getImageData(0, 0, size, size).data; ray.group.traverse((o) => { if ((o as Mesh).renderOrder === 5) o.visible = false; }); paint();
    const box = eyeBox(open, ctx.getImageData(0, 0, size, size).data, size); if (box) lid = lid ? lid.map((v, i) => v + (box[i] - v) * 0.3) : box;
    if (!lid) return;
    const x = (lid[0] + lid[2]) / 2, y = (lid[1] + lid[3]) / 2, w = Math.max(9, (lid[2] - lid[0]) * 0.75);
    ctx.strokeStyle = "#fff"; ctx.lineCap = "round"; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(x - w, y - 1); ctx.quadraticCurveTo(x, y + w * 0.85, x + w, y - 1); ctx.stroke();
  };
}
Object.assign(window, { ray3d });
