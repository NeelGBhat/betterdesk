import type { Shot } from "./bench";

/** The picture on the page, in pixels of the pinned window, and the camera it was taken with. */
export type Frame = { left: number; top: number; width: number; shot: Shot };
export type Point = readonly [number, number];

const smooth = (t: number) => { const u = Math.min(1, Math.max(0, t)); return u * u * (3 - 2 * u); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const eyeAt = (s: Shot, p: number) => s.eye[0].map((v, i) => mix(v, s.eye[1][i], smooth(p)));

/** Where a point of the scene is in the window when the scene’s clock says p. The camera is level, so this is one division. */
export function seen(f: Frame, p: number, [x, y, z]: readonly number[]) {
  const e = eyeAt(f.shot, p), far = y - e[1];
  return { x: f.left + f.width * (0.5 + (f.shot.lens * (x - e[0])) / far), y: f.top + f.width * (0.5 / f.shot.ratio + f.shot.shift - (f.shot.lens * (z - e[2])) / far) };
}

type Pose = { at: number[]; lean: number; turn: number };
/** The place in the scene from which the paper fills a box in the window and faces the reader. */
export function sheetToward(f: Frame, p: number, box: { x: number; y: number; w: number; h: number }): Pose {
  const { shot: s, width: w } = f, e = eyeAt(s, p), far = (s.lens * s.paper.size[0] * w) / box.w;
  const x = e[0] + (((box.x + box.w / 2 - f.left) / w - 0.5) * far) / s.lens, z = e[2] - (((box.y + box.h / 2 - f.top) / w - 0.5 / s.ratio - s.shift) * far) / s.lens;
  return { at: [x, e[1] + far, z - s.paper.low - s.paper.size[1] / 2], lean: Math.PI / 2, turn: 0 };
}
/** The four corners of the paper on its way from the clipboard to that place: top left, top right, bottom right, bottom left. */
export function sheetAt(f: Frame, p: number, t: number, to: Pose): Point[] {
  const { paper: q } = f.shot, [w, h] = q.size, at = q.at.map((v, i) => mix(v, to.at[i], t) + (i === 2 ? Math.sin(Math.PI * t) * 0.06 : 0));
  const lean = mix(q.lean, to.lean, t) - Math.sin(Math.PI * t) * 0.16, turn = mix(q.turn, to.turn, t) + Math.sin(Math.PI * t) * 0.22;
  return ([[-w / 2, q.low + h], [w / 2, q.low + h], [w / 2, q.low], [-w / 2, q.low]] as const).map(([x, up]) => {
    const back = up * Math.cos(lean), s = seen(f, p, [at[0] + x * Math.cos(turn) - back * Math.sin(turn), at[1] + x * Math.sin(turn) + back * Math.cos(turn), at[2] + up * Math.sin(lean)]);
    return [s.x, s.y];
  });
}

/** The CSS transform that lays a box of w by h pixels, standing at 0 0, on four corners. */
export function matrix(c: readonly Point[], w: number, h: number) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = c, dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3, d = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / d, k = (dx1 * sy - sx * dy1) / d, a = x1 - x0 + g * x1, b = x3 - x0 + k * x3, e = y1 - y0 + g * y1, r = y3 - y0 + k * y3;
  return `matrix3d(${[a / w, e / w, 0, g / w, b / h, r / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1].map((v) => v.toFixed(8)).join(",")})`;
}
