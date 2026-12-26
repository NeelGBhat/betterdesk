import { describe, expect, it } from "vitest";
import { cast as phone } from "@/lib/leaves/cast.phone";
import { cast as wide } from "@/lib/leaves/cast.wide";
import { flight, PER, project, type Air, type Cast, type Zone } from "@/lib/leaves/flight";
import { PHONE, WIDE } from "@/lib/leaves/places";

const SCENES: [string, Cast, number, readonly Zone[], Air][] = [["wide", wide, 32, WIDE.keep, WIDE.air], ["phone", phone, 14, PHONE.keep, PHONE.air]];
const at = (f: ReturnType<typeof flight>, p: number) => f.at(p, new Float32Array(f.count * PER));

describe.each(SCENES)("the gust, %s picture", (_, cast, fly, keep, air) => {
  const f = flight(cast, fly, keep, air);
  const place = (o: Float32Array, i: number) => project(cast.view, o[i * PER], o[i * PER + 1], o[i * PER + 2]);

  it("starts from exactly where the leaves hang in the picture", () => {
    const o = at(f, 0);
    cast.leaves.forEach((l, i) => {
      const from = [l[4], l[8], l[12], l[1], l[2], l[3], l[5], l[6], l[7], l[9], l[10], l[11]];
      from.forEach((v, k) => expect(o[i * PER + k]).toBeCloseTo(v, 3));
      expect(o[i * PER + 12]).toBe(0);
    });
  });

  it("gives the same picture for the same place, in any order and on any visit", () => {
    const again = flight(cast, fly, keep, air), there = [0, 0.72, 0.32, 1, 0.48].map((p) => at(f, p)), back = [0.48, 1, 0.32, 0.72, 0].map((p) => at(again, p)).reverse();
    expect(there).toEqual(back);
  });

  it("never jumps: a small step in the scroll is a small step for a leaf", () => {
    let before = at(f, 0);
    for (let s = 1; s <= 600; s++) {
      const now = at(f, s / 600);
      for (let i = 0; i < f.count; i++) {
        const [x0, y0, d0] = place(before, i), [x, y, d] = place(now, i);
        if (Math.min(d0, d) < 0.8 || x < -0.1 || y > 1.1) continue;
        expect(Math.hypot((x - x0) * cast.ratio, y - y0)).toBeLessThan(0.03);
      }
      before = now;
    }
    expect(before.every(Number.isFinite)).toBe(true);
  });

  it("holds every leaf until the gust, and one longer than the rest", () => {
    const o = at(f, 0.09), late = at(f, 0.34);
    for (let i = 0; i < f.count; i++) expect(o[i * PER + 12]).toBeLessThan(0.7);
    expect([...Array(f.count).keys()].filter((i) => late[i * PER + 12] === 0).length).toBe(f.count - fly + 1);
  });

  it("keeps the middle of every leaf off the words", () => {
    for (let s = 0; s <= 200; s++) {
      const o = at(f, s / 200);
      for (let i = 0; i < f.count; i++) {
        const [x, y] = place(o, i);
        for (const [l, t, r, b] of keep) expect(x > l && x < r && y > t && y < b && x > 0 && x < 1 && y > 0 && y < 1, `leaf ${i} at ${s / 200}: ${x.toFixed(2)}, ${y.toFixed(2)}`).toBe(false);
      }
    }
  });

  it("brings three to five leaves close, one after another, and none of them over the plant with the name", () => {
    const rest = at(f, 0), seat = [...Array(f.count).keys()].map((i) => place(rest, i)[2]), best = seat.map(() => ({ near: 0, when: 0 }));
    for (let s = 0; s <= 240; s++) {
      const o = at(f, s / 240);
      for (let i = 0; i < f.count; i++) {
        const [x, y, d] = place(o, i), near = seat[i] / d;
        if (!o[i * PER + 12] || x < 0 || x > 1 || y > 1) continue;
        if (near > best[i].near) best[i] = { near, when: s / 240 };
        const [l, t, r, b] = air.show!;
        if (near > 1.6) expect(x > l && x < r && y > t && y < b, `leaf ${i} at ${s / 240}: ${x.toFixed(2)}, ${y.toFixed(2)}`).toBe(false);
      }
    }
    const close = best.filter((l) => l.near > 2.2), moments = close.map((l) => l.when);
    expect(close.length).toBeGreaterThanOrEqual(3);
    expect(close.length).toBeLessThanOrEqual(5);
    expect(Math.max(...close.map((l) => l.near))).toBeLessThan(4);
    expect(Math.max(...moments) - Math.min(...moments)).toBeGreaterThan(0.2);
  });

  it("ends calm: every leaf that let go has left the picture or lies still", () => {
    const a = at(f, 0.97), b = at(f, 1);
    for (let i = 0; i < f.count; i++) {
      const [x, y] = place(b, i), out = x < 0 || x > 1 || y < 0 || y > 1, [u, v] = place(a, i);
      if (!out) expect(Math.hypot(x - u, y - v), `leaf ${i} at ${x.toFixed(2)}, ${y.toFixed(2)}`).toBeLessThan(0.05);
    }
  });

  it("can send fewer leaves and leave the others hanging", () => {
    const few = flight(cast, 6, keep, air), o = at(few, 1), rest = at(few, 0);
    const moved = [...Array(few.count).keys()].filter((i) => Math.abs(o[i * PER] - rest[i * PER]) + Math.abs(o[i * PER + 2] - rest[i * PER + 2]) > 1e-6);
    expect(moved.length).toBe(6);
  });
});
