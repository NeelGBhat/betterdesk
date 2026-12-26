/** Draws the loose leaves on a plain 2D canvas, over the picture and in the same space as it. */
import { flightInPieces, lot, PER, project, type Air, type Cast, type Flight, type Zone } from "./flight";

/** Half a lobe is one flat piece. Seven lobes, folded along their veins, give fourteen pieces that catch the light one by one. */
const LOBES: [number, number][] = [[-118, 0.42], [-78, 0.72], [-39, 0.94], [0, 1], [39, 0.94], [78, 0.72], [118, 0.42]];
/** Along a lobe: how far, how wide, how high. The small steps between are the teeth. */
const SIDE: [number, number][] = [[0.3, 0.105], [0.42, 0.122], [0.45, 0.106], [0.55, 0.115], [0.65, 0.1], [0.67, 0.086], [0.78, 0.062], [0.88, 0.04], [0.9, 0.03]];
type Vec = [number, number, number];

/** The leaf of the studio picture, with its edge drawn finer: side, flat direction, tip direction. */
function shape() {
  const turn = (x: number, y: number, z: number, deg: number): Vec => { const a = (deg * Math.PI) / 180; return [(x * Math.cos(a) + y * Math.sin(a)) / 2, z / 2, (y * Math.cos(a) - x * Math.sin(a)) / 2]; };
  const notch = (i: number): Vec => { const b = ((LOBES[i][0] + LOBES[i + 1][0]) / 2) * (Math.PI / 180); return [Math.sin(b) / 10, 0.0175, Math.cos(b) / 10]; };
  const pieces: { edge: Vec[]; normal: Vec }[] = [], veins: Vec[][] = [], ribs: Vec[][] = [];
  LOBES.forEach(([deg, long], i) => {
    const wide = 0.75 + 0.35 * long, tip = turn(0, long, -0.1 * long, deg);
    for (const s of [-1, 1]) {
      const side = SIDE.map(([t, w]) => turn(s * w * wide, t * long, -0.1 * t * t * long + 0.05 * (t < 0.8 ? 1 : 0.4), deg));
      const near = i + (s < 0 ? -1 : 0), inner: Vec = near < 0 || near > 5 ? side[0] : notch(near);
      const edge: Vec[] = [[0, 0, 0], inner, ...side, tip];
      const a = side[3], b = tip, n: Vec = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = Math.hypot(...n) * (n[1] < 0 ? -1 : 1);
      pieces.push({ edge, normal: [n[0] / l, n[1] / l, n[2] / l] });
    }
    veins.push([[0, 0.002, 0], turn(0, long * 0.94, -0.088 * long, deg)]);
    // Side veins, slanting out toward the teeth. Only a leaf close to the reader shows them.
    for (const [from, to, w] of [[0.2, 0.42, 0.1], [0.36, 0.58, 0.098], [0.52, 0.72, 0.068]]) for (const s of [-1, 1]) ribs.push([turn(0, from * long, -0.1 * from * from * long, deg), turn(s * w * wide, to * long, -0.1 * to * to * long + 0.05, deg)]);
  });
  // Its outline once round, without the teeth: enough for a shadow, whose soft edge hides them.
  const outline: Vec[] = [[0, 0, 0], ...LOBES.flatMap((_, i) => { const l = pieces[2 * i].edge, r = pieces[2 * i + 1].edge; return [l[1], l[3], l[6], l[9], l[11], r[9], r[6], r[3]]; })];
  return { pieces, veins, ribs, outline };
}

/** Light on a thin leaf: the side toward the sun reflects it, the side away glows with what comes through. */
function light(nx: number, ny: number, nz: number, sun: number[], vx: number, vy: number, vz: number) {
  const l = nx * sun[0] + ny * sun[1] + nz * sun[2], v = nx * vx + ny * vy + nz * vz, same = l * v > 0;
  return 0.42 + (same ? 0.95 : 0.8) * Math.abs(l) + 0.12 * Math.max(0, nz * Math.sign(v));
}

/** The canvas reaches this far below the picture, so a leaf that leaves at the bottom fades on the way out and is never cut off. */
const TAIL = 0.16;
type Options = { cast: Cast; fly: number; specks: number; keep: readonly Zone[]; wall: number; out: readonly [number, number]; air: Air };

const rest = () => new Promise<void>((go) => setTimeout(go));

export async function scene(canvas: HTMLCanvasElement, { cast, fly, specks, keep, wall, out, air }: Options) {
  const g = canvas.getContext("2d");
  if (!g) return null;
  const run: Flight = await flightInPieces(rest, cast, fly, keep, air), pose = new Float32Array(run.count * PER), { pieces, veins, ribs, outline } = shape(), { view, eye, sun } = cast;
  let w = 0, h = 0;

  /** Puts a point of the leaf on the canvas. */
  const spot = (o: number, v: Vec): [number, number] => {
    const [a, b, c] = v, [x, y] = project(view, pose[o] + pose[o + 3] * a + pose[o + 4] * b + pose[o + 5] * c, pose[o + 1] + pose[o + 6] * a + pose[o + 7] * b + pose[o + 8] * c, pose[o + 2] + pose[o + 9] * a + pose[o + 10] * b + pose[o + 11] * c);
    return [x * w, y * h];
  };
  const trace = (pts: [number, number][]) => { pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };

  /** How lit each leaf is where it hangs. Its colour was measured there, so later light is judged against this. */
  run.at(0, pose);
  const shade = (o: number, n: Vec) => {
    const s = Math.hypot(pose[o + 3], pose[o + 6], pose[o + 9]) || 1, d = [0, 3, 6].map((r) => (pose[o + 3 + r] * n[0] + pose[o + 4 + r] * n[1] + pose[o + 5 + r] * n[2]) / s);
    const e = [eye[0] - pose[o], eye[1] - pose[o + 1], eye[2] - pose[o + 2]], l = Math.hypot(...e);
    return light(d[0], d[1], d[2], sun, e[0] / l, e[1] / l, e[2] / l);
  };
  /** 1: all the dust. Falls to 0 over a few frames once the device has shown it is short of time. */
  let haze = 1, eased = 0;
  const lit = cast.leaves.map((_, i) => pieces.reduce((t, p) => t + shade(i * PER, p.normal), 0) / pieces.length);
  /** How far from the reader a leaf is, and how far it was on the tree. */
  const depth = (o: number) => project(view, pose[o], pose[o + 1], pose[o + 2])[2], seat = cast.leaves.map((_, i) => depth(i * PER));

  /** The leaf's shadow on the paper wall or floor: soft, and softer the farther the leaf is from it. */
  function shadow(o: number, i: number) {
    const x = pose[o], y = pose[o + 1], z = pose[o + 2], floor = z / sun[2], back = (wall - y) / -sun[1], far = Math.min(floor, back);
    if (far < 0) return;
    const soft = 0.004 + far * 0.022, dark = 0.2 / (1 + far * 1.1);
    const land = ([a, b, c]: Vec, dx = 0, dz = 0): [number, number] => {
      const px = x + pose[o + 3] * a + pose[o + 4] * b + pose[o + 5] * c, py = y + pose[o + 6] * a + pose[o + 7] * b + pose[o + 8] * c, pz = z + pose[o + 9] * a + pose[o + 10] * b + pose[o + 11] * c;
      const t = floor < back ? pz / sun[2] : (wall - py) / -sun[1], [u, v] = project(view, px - sun[0] * t + dx, py - sun[1] * t, Math.max(0, pz - sun[2] * t) + dz);
      return [u * w, v * h];
    };
    // One outline, laid down seven times a little apart: a soft edge for the price of a hard one.
    const at = outline.map((v) => land(v)), mid = land([0, 0, 0]), wide = land([0, 0, 0], soft)[0] - mid[0], high = (land([0, 0, 0], 0, soft)[1] - mid[1]) * (floor < back ? 0.2 : 1);
    g!.fillStyle = `rgb(96 58 24 / ${dark / 5})`;
    for (let k = 0; k < 7; k++) {
      const a = k * 0.898 + i, dx = k ? Math.cos(a) * wide : 0, dy = k ? Math.sin(a) * high : 0;
      g!.beginPath();
      trace(at.map(([u, v]) => [u + dx, v + dy]));
      g!.fill();
    }
  }

  function leaf(o: number, i: number) {
    const rgb = cast.leaves[i], tone = pieces.map((p) => shade(o, p.normal) / lit[i]);
    const ink = (k: number) => `rgb(${[13, 14, 15].map((c) => Math.min(255, Math.round(255 * Math.min(1, rgb[c] * k ** (c === 13 ? 0.7 : 1.25))))).join(" ")})`;
    const lines = pieces.map((p) => p.edge.map((v) => spot(o, v)));
    const stem = pose[o + 12];
    if (stem > 0) {
      g!.beginPath();
      const a = spot(o, [0, 0.004, 0]), b = spot(o, [0.02, 0.035, -0.17 * stem]), c = spot(o, [0.075, 0.03, -0.42 * stem]);
      g!.moveTo(...a); g!.quadraticCurveTo(...b, ...c);
      g!.strokeStyle = "#7a2412"; g!.lineWidth = Math.max(1, Math.hypot(a[0] - lines[6][11][0], a[1] - lines[6][11][1]) * 0.03 + 0.4); g!.stroke();
    }
    // The whole leaf first in its middle tone, so no seam between two pieces lets the paper through.
    const mean = tone.reduce((a, b) => a + b, 0) / tone.length;
    g!.fillStyle = ink(mean);
    g!.beginPath(); lines.forEach(trace); g!.fill();
    // 0 on the tree, where the leaf has to look like the one in the picture. 1 when it is twice as close.
    const near = Math.min(1, Math.max(0, (seat[i] / depth(o) - 1.3) / 0.7));
    lines.forEach((l, k) => {
      if (near) {
        // Close by, a lobe is not one flat colour: it is deeper at the heart of the leaf and dries paler toward its tip.
        const fade = g!.createLinearGradient(...l[0], ...l[11]);
        fade.addColorStop(0.1, ink(tone[k] * (1 - 0.26 * near))); fade.addColorStop(0.55, ink(tone[k])); fade.addColorStop(1, ink(tone[k] * (1 + 0.12 * near)));
        g!.fillStyle = fade;
      } else g!.fillStyle = ink(tone[k]);
      g!.beginPath(); trace(l); g!.fill();
    });
    if (near) {
      const full = g!.globalAlpha;
      g!.globalAlpha = full * near;
      g!.beginPath();
      for (const v of ribs) { g!.moveTo(...spot(o, v[0])); g!.lineTo(...spot(o, v[1])); }
      g!.strokeStyle = ink(mean * 0.8); g!.lineWidth = Math.max(0.5, w / 3400); g!.stroke();
      g!.globalAlpha = full;
    }
    g!.beginPath();
    for (const v of veins) { g!.moveTo(...spot(o, v[0])); g!.lineTo(...spot(o, v[1])); }
    g!.strokeStyle = ink(mean * 0.72); g!.lineWidth = Math.max(0.5, w / 2600); g!.stroke();
  }

  /** Dust and bits of dry leaf that the same gust picks up. They are fainter than anything a person has to read. */
  function dust(p: number) {
    if (eased) haze = Math.max(0, haze - 0.12);
    const on = haze * Math.min(1, p / 0.14) * (1 - Math.max(0, (p - 0.72) / 0.24));
    if (on <= 0) return;
    for (let i = 0; i < specks; i++) {
      const go = 0.35 + 0.85 * lot(i, 21), late = 0.12 * lot(i, 22), s = Math.max(0, p - late);
      const x = 1.06 - lot(i, 23) * 0.62 - go * s * 1.15, y = 0.62 + lot(i, 24) * 0.3 + 0.05 * Math.sin(5 * s * go + i) + 0.1 * s, a = i * 1.7 + 21 * s * go;
      if (keep.some((k) => x > k[0] && x < k[2] && y > k[1] && y < k[3])) continue;
      const r = (0.0009 + 0.0016 * lot(i, 25) ** 3) * w;
      g!.globalAlpha = on * (0.2 + 0.4 * lot(i, 26)) * Math.min(1, s * 14);
      g!.fillStyle = i % 4 ? "#b98236" : "#9c3a1c";
      g!.beginPath(); g!.ellipse(x * w, y * h, r, r * (0.25 + 0.6 * Math.abs(Math.sin(a))), a, 0, 7); g!.fill();
    }
    g!.globalAlpha = 1;
  }

  return {
    size(cssW: number, cssH: number) {
      // Never more than about three million dots: past that nobody sees a difference and every phone feels it.
      const d = Math.min(devicePixelRatio || 1, 2, Math.sqrt((eased > 1 ? 9e5 : 3.2e6) / (cssW * cssH)));
      canvas.width = w = Math.round(cssW * d); h = Math.round(cssH * d); canvas.height = Math.round(h * (1 + TAIL));
    },
    draw(p: number) {
      run.at(p, pose);
      g.clearRect(0, 0, w, canvas.height);
      g.lineCap = "round"; // Set for every frame, so a frame never depends on the one before it.
      const list = cast.leaves.map((_, i) => i * PER).map((o) => ({ o, at: project(view, pose[o], pose[o + 1], pose[o + 2]) })).filter(({ at }) => at[0] > -0.2 && at[0] < 1.2 && at[1] < 1 + TAIL && at[2] > 0.4).sort((a, b) => b.at[2] - a.at[2]);
      if (p > 0) for (const { o } of list) if (pose[o + 12] > 0) shadow(o, o / PER);
      dust(p);
      for (const { o, at } of list) { if (at[1] >= out[1]) continue; g.globalAlpha = Math.min(1, (out[1] - at[1]) / (out[1] - out[0])); leaf(o, o / PER); }
      g.globalAlpha = 1;
    },
    /** The device cannot keep up. First the dust goes, then fine detail. The leaves stay. True when the drawing needs a new size. */
    ease: () => ++eased === 2,
    free() { canvas.width = canvas.height = 0; },
  };
}
