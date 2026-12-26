import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PACE, SHOTS } from "@/lib/film/bench";
import { matrix, sheetAt, sheetToward, type Frame } from "@/lib/film/camera";
import { REELS } from "@/lib/film/reel";

/** Where the corners of the paper on the clipboard are in the two first pictures, read off the pictures themselves, as parts of their width and height. */
const PAPER = { wide: [[0.4655, 0.701], [0.5325, 0.697], [0.5355, 0.813], [0.4665, 0.818]], phone: [[0.213, 0.829], [0.347, 0.8255], [0.35, 0.899], [0.216, 0.902]] } as const;

/** Lays a point of a flat box through a CSS matrix3d. */
const through = (css: string, x: number, y: number) => {
  const m = css.slice(9, -1).split(",").map(Number), w = m[3] * x + m[7] * y + m[15];
  return [(m[0] * x + m[4] * y + m[12]) / w, (m[1] * x + m[5] * y + m[13]) / w];
};

describe("the film of the opening", () => {
  for (const kind of ["wide", "phone"] as const) {
    const shot = SHOTS[kind], frame: Frame = { left: 40, top: 20, width: 1000, shot }, box = { x: 100, y: 200, w: 324, h: 309 }, to = sheetToward(frame, 0.2, box);
    it(`lays the email of the page on the email in the ${kind} picture before it lifts it off`, () => {
      sheetAt(frame, 0, 0, to).forEach(([x, y], i) => {
        expect(Math.abs((x - 40) / 1000 - PAPER[kind][i][0]), `corner ${i}, across`).toBeLessThan(0.008);
        expect(Math.abs(((y - 20) / 1000) * shot.ratio - PAPER[kind][i][1]), `corner ${i}, down`).toBeLessThan(0.008);
      });
    });
    it(`brings it to its place on the page, upright and facing the reader (${kind})`, () => {
      const at = sheetAt(frame, 0.2, 1, to), css = matrix(at, box.w, box.h);
      expect(at[0][0]).toBeCloseTo(box.x, 3);
      expect(at[1][0]).toBeCloseTo(box.x + box.w, 3);
      expect(at[0][1]).toBeCloseTo(at[1][1], 3);
      [[0, 0], [box.w, 0], [box.w, box.h], [0, box.h]].forEach(([x, y], i) => through(css, x, y).forEach((v, k) => expect(v).toBeCloseTo(at[i][k], 1)));
    });
    it(`has a file with as many frames as the page asks for (${kind})`, () => {
      const file = readFileSync(`public${REELS[kind].src}`);
      expect(file.readUInt32LE(0)).toBe(REELS[kind].frames);
    });
  }
  it("shows nothing landing before somebody has approved", () => {
    // The first of the last four bundles starts to fall at .50 of the scene's own clock (FALL in scripts/bench.py). Approval is at .76 of the way.
    const [, [way, clock]] = PACE;
    expect(way).toBeGreaterThanOrEqual(0.76);
    expect(clock).toBeLessThan(0.5);
  });
});
