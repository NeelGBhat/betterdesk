/**
 * How a few leaves leave the tree. Everything here is arithmetic: no clock, no page, no chance. The same place in the scroll always gives
 * the same picture, going down or coming back up, and a jump to any place is as good as having scrolled there.
 *
 * A leaf is a thin plate in moving air. Air pushes hard on its flat side and hardly at all along it, so it slips sideways, swings and
 * turns by itself; nobody drew the paths. The whole gust is worked out once, in small steps, and then only looked up.
 */
export type Cast = {
  /** Width over height of the picture. */
  ratio: number;
  /** The studio camera, so a leaf in flight stands in the same space as the picture (column by column). */
  view: number[];
  eye: number[];
  /** Toward the sun. */
  sun: number[];
  /** Per leaf: the branch it hangs on, its place and turn (three rows of four), its colour on the page. */
  leaves: number[][];
};
/** A part of the picture that has to stay readable: left, top, right, bottom, in shares of the picture. */
export type Zone = readonly [number, number, number, number];

/** The air of one picture. side: how hard the gust pulls to the left. close: how many leaves it carries toward the reader. pull: how fast. show: the plant with a name under it, which no leaf may cover once it is close. */
export type Air = { side: number; close: number; pull: number; show?: Zone };

/** Seconds of air the scroll plays through. */
const TIME = 3.3;
const STEPS = 480;
const SUB = 3;
const G = 9.81;
/** Air on the flat side: a leaf that falls flat settles at about 0.85 m a second. Along the leaf there is a seventh of that. */
const FLAT = G / 0.85 ** 2;
const EDGE = FLAT / 7;
/** From the stem to the middle of the blade, in leaf lengths. */
const MIDDLE = 0.24;
/** Numbers kept per leaf and step: place, turn, how much of the stem shows. */
export const PER = 13;

/** A fixed number between 0 and 1 for a leaf. */
export const lot = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
const smooth = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Where a point in the studio falls on the picture, in shares of it, and how far away it is. */
export function project(view: number[], x: number, y: number, z: number): [number, number, number] {
  const w = view[3] * x + view[7] * y + view[11] * z + view[15];
  return [((view[0] * x + view[4] * y + view[8] * z + view[12]) / w + 1) / 2, (1 - (view[1] * x + view[5] * y + view[9] * z + view[13]) / w) / 2, w];
}

/** The gust: it arrives, pulls to the left and a little toward the reader, and dies away. */
function wind(t: number, x: number, y: number, z: number, side: number, out: Float64Array) {
  const s = t / TIME, gust = smooth(0.03, 0.2, s) * (1 - 0.3 * smooth(0.42, 0.86, s));
  const a = 2.1 * x - 3.1 * t, b = 2.7 * z + 1.9 * y;
  out[0] = gust * side * (-2.3 - 0.6 * Math.sin(a) - 0.4 * Math.sin(b + 2.3 * t));
  out[1] = gust * (-0.6 + 0.4 * Math.sin(b - 1.7 * t));
  out[2] = gust * (0.12 + 0.6 * Math.sin(a + 1.1) + 0.35 * Math.cos(b + 2.9 * t) + 1.1 * (1 - smooth(0.05, 0.55, z)));
}

/** Turns the leaf's three directions (columns of r) by the small turn w·dt. */
function turn(r: Float64Array, wx: number, wy: number, wz: number, dt: number) {
  const n = Math.hypot(wx, wy, wz), a = n * dt;
  if (a < 1e-9) return;
  const x = wx / n, y = wy / n, z = wz / n, c = Math.cos(a), s = Math.sin(a);
  for (let k = 0; k < 3; k++) {
    const p = r[k], q = r[k + 3], u = r[k + 6], d = (x * p + y * q + z * u) * (1 - c);
    r[k] = p * c + (y * u - z * q) * s + x * d;
    r[k + 3] = q * c + (z * p - x * u) * s + y * d;
    r[k + 6] = u * c + (x * q - y * p) * s + z * d;
  }
}

/** Works out the whole gust, one leaf at a time, so that it can be done in small pieces. fly: how many leaves let go; the others stay where they hang. keep: parts of the picture the leaves steer clear of. */
function* paths(cast: Cast, fly = cast.leaves.length, keep: readonly Zone[] = [], { side, close, pull, show }: Air = { side: 1, close: 5, pull: 1 }) {
  const n = cast.leaves.length, table = new Float32Array(n * PER * (STEPS + 1)), dt = TIME / STEPS / SUB, air = new Float64Array(3);
  // A smaller gust takes leaves from every branch, not only from the first.
  const order = cast.leaves.map((_, i) => i).sort((a, b) => lot(a, 9) - lot(b, 9));
  const goes = new Set(order.slice(0, fly)), final = order[0], nearest = new Set(order.slice(1, 1 + close));

  for (let i = 0; i < n; i++) {
    const m = cast.leaves[i], size = Math.hypot(m[1], m[5], m[9]) || 1;
    const stem = [m[4], m[8], m[12]], rest = new Float64Array([m[1], m[2], m[3], m[5], m[6], m[7], m[9], m[10], m[11]].map((v) => v / size)), r = rest.slice();
    // Tips the sun and the wind reach first go first. One leaf holds on the longest.
    const near = nearest.has(i), tries = near ? 20 : 8;
    // A path that would still cross the words is thrown away, and the leaf lets go at another of its own fixed moments.
    // A leaf that is meant to pass close by first looks for a moment that brings it close, but not into the reader's face.
    for (let go = 0, clear = false; go < tries && !clear; go++) {
    clear = true;
    let peak = 0;
    const off = i === final ? TIME * (0.4 + 0.01 * go) : TIME * (0.1 + 0.26 * lot(i + 97 * go, 1)), spin = (lot(i + 97 * go, 6) - 0.5) * 34;
    const look = [lot(i, 7) - 0.75, -1.1, lot(i, 8) * 1.3 - 0.35], long = Math.hypot(...look);
    look.forEach((v, k) => { look[k] = v / long; });
    let seat = 0, x = 0, y = 0, z = 0, vx = 0, vy = 0, vz = 0, wx = 0, wy = 0, wz = 0, loose = false, down = false;

    const keepStep = (s: number, shown: number) => {
      const o = (s * n + i) * PER;
      table[o] = x - r[2] * size * MIDDLE; table[o + 1] = y - r[5] * size * MIDDLE; table[o + 2] = z - r[8] * size * MIDDLE;
      for (let k = 0; k < 9; k++) table[o + 3 + k] = r[k] * size;
      table[o + 12] = shown;
      const at = project(cast.view, table[o], table[o + 1], table[o + 2]);
      const over = (k: Zone) => at[0] > k[0] && at[0] < k[2] && at[1] > k[1] && at[1] < k[3];
      seat ||= at[2];
      if (loose && at[0] > 0.02 && at[0] < 0.98 && at[1] < 0.96) peak = Math.max(peak, seat / at[2]);
      if (loose && at[0] > 0 && at[1] < 1 && (keep.some(over) || (show && seat > 1.6 * at[2] && over(show)))) clear = false;
    };
    const hang = (t: number) => {
      // Still held by its stem: the wind lifts it and shakes it, a little at first.
      const lift = goes.has(i) ? smooth(0.0, off, t) : 0, a = lift * (0.5 + 0.5 * lot(i, 3)), q = 9 + 5 * lot(i, 4);
      r.set(rest);
      turn(r, 0.25 * a * Math.sin(q * t * 0.8), 0.95 * a + 0.22 * a * Math.sin(q * t), 0.5 * a * Math.sin(q * t * 0.63), 1);
      x = stem[0] + r[2] * size * MIDDLE; y = stem[1] + r[5] * size * MIDDLE; z = stem[2] + r[8] * size * MIDDLE;
    };

    hang(0);
    keepStep(0, 0);
    for (let s = 1; s <= STEPS && (clear || go === tries - 1); s++) {
      for (let q = 0; q < SUB; q++) {
        const t = ((s - 1) * SUB + q + 1) * dt;
        if (!goes.has(i) || t < off) { hang(t); continue; }
        if (!loose) {
          loose = true;
          const px = x, py = y, pz = z, was = r.slice();
          hang(t + dt);
          vx = (x - px) / dt; vy = (y - py) / dt; vz = (z - pz) / dt;
          // The turn it already had, read off from two neighbouring moments.
          wx = (was[3] * r[6] + was[4] * r[7] + was[5] * r[8]) / dt; wy = (was[6] * r[0] + was[7] * r[1] + was[8] * r[2]) / dt; wz = (was[0] * r[3] + was[1] * r[4] + was[2] * r[5]) / dt;
          r.set(was); x = px; y = py; z = pz;
        }
        if (down) continue;
        wind(t, x, y, z, side, air);
        if (near) {
          // A few are lifted toward the reader and cross the picture close by, larger and slower than the rest.
          const up = smooth(off, off + 0.3, t);
          air[0] *= 1 - 0.55 * up; air[1] -= pull * (2.4 + 1.2 * lot(i, 5) + 0.12 * go) * up; air[2] += 0.75 * up * (1 - smooth(off + 0.7, off + 1.5, t)) * (1 - smooth(1, 1.5, z));
        }
        // Words come first. Near a part that has to stay readable, the air pushes the leaf below it, or past it.
        const at = project(cast.view, x, y, z);
        const inside = (k: Zone) => smooth(k[0] - 0.1, k[0], at[0]) * (1 - smooth(k[2], k[2] + 0.16, at[0])) * smooth(k[1] - 0.14, k[1], at[1]) * (1 - smooth(k[3], k[3] + 0.1, at[1]));
        for (const k of keep) air[2] += inside(k) * (k[1] < 0.5 ? -6 : 7);
        // A close leaf slows down before the plant with the name and drops beside it.
        if (show && near) air[0] += 3.2 * side * inside(show);
        // Air over the leaf, split into the part that meets its flat side and the part that slips along it.
        const ax = air[0] - vx, ay = air[1] - vy, az = air[2] - vz, nx = r[1], ny = r[4], nz = r[7];
        const flat = ax * nx + ay * ny + az * nz, speed = Math.hypot(ax, ay, az), f = FLAT * speed, e = EDGE * speed;
        vx += (e * ax + (f - e) * flat * nx) * dt;
        vy += (e * ay + (f - e) * flat * ny) * dt;
        vz += (e * az + (f - e) * flat * nz - G) * dt;
        // The same air turns the leaf broadside, always a little too far, and slows every turn down. The heavier stem goes first.
        // Each leaf also has its own twist, as real ones do: a bent edge that keeps it rolling, and shows its face to the reader most of the way.
        const k = 16, c = 1.7 * speed + 0.9, lag = 3, face = 15;
        const tx = r[2], ty = r[5], tz = r[8], turnTo = nx * look[0] + ny * look[1] + nz * look[2] < 0 ? -face : face;
        wx += (k * flat * (ny * az - nz * ay) + lag * (ty * az - tz * ay) + turnTo * (ny * look[2] - nz * look[1]) + spin * nx - c * wx) * dt;
        wy += (k * flat * (nz * ax - nx * az) + lag * (tz * ax - tx * az) + turnTo * (nz * look[0] - nx * look[2]) + spin * ny - c * wy) * dt;
        wz += (k * flat * (nx * ay - ny * ax) + lag * (tx * ay - ty * ax) + turnTo * (nx * look[1] - ny * look[0]) + spin * nz - c * wz) * dt;
        turn(r, wx, wy, wz, dt);
        x += vx * dt; y += vy * dt; z += vz * dt;
        // The floor. The leaf lies down where it lands and stays.
        if (z < 0.02) {
          z = 0.02;
          const up = r[7] < 0 ? -1 : 1, lx = r[4] * up, ly = -r[1] * up, tilt = Math.acos(Math.min(1, r[7] * up)), l = Math.hypot(lx, ly) || 1, go = Math.min(tilt - 0.1, 7 * dt);
          vx *= 1 - 9 * dt; vy *= 1 - 9 * dt; vz = 0; wx = wy = 0; wz *= 1 - 9 * dt;
          if (go > 0) turn(r, lx / l, ly / l, 0, go); else if (Math.hypot(vx, vy) < 0.04) down = true;
        }
      }
      keepStep(s, goes.has(i) ? smooth(off - TIME * 0.05, off + TIME * 0.03, (s / STEPS) * TIME) : 0);
    }
    if (near && go < 16 && (peak < 2.2 || peak > 3.6)) clear = false;
    yield;
    }
  }

  return {
    count: n,
    /** Every leaf at one place in the scroll, 0 to 1. */
    at(p: number, out: Float32Array) {
      const f = Math.min(1, Math.max(0, p)) * STEPS, a = Math.min(STEPS - 1, Math.floor(f)), k = f - a, o = a * n * PER, w = n * PER;
      for (let j = 0; j < w; j++) out[j] = table[o + j] + (table[o + w + j] - table[o + j]) * k;
      return out;
    },
  };
}
export type Flight = ReturnType<typeof flight>;
type Order = Parameters<typeof paths>;

/** The whole gust at once. */
export function flight(...order: Order) {
  const work = paths(...order);
  for (;;) { const r = work.next(); if (r.done) return r.value; }
}

/** The same gust, a few leaves at a time, with a rest in between: a tap or a scroll never has to wait for it. */
export async function flightInPieces(rest: () => Promise<void>, ...order: Order) {
  const work = paths(...order);
  for (;;) {
    const from = performance.now();
    while (performance.now() - from < 6) { const r = work.next(); if (r.done) return r.value; }
    await rest();
  }
}
