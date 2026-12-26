import type { Reel } from "./reel";

/** Frames kept ready to draw, ahead of the reader and behind. The rest stay packed: a few hundred kilobytes, not a few hundred megabytes. */
const AHEAD = 7, BEHIND = 3, AT_ONCE = 3;

/**
 * Plays a film by position. The file is read as it arrives, every twelfth frame first, so the whole order can be followed long before the last
 * frame is here. Whatever frame is asked for, the nearest one that is ready is drawn, and the exact one follows as soon as it is unpacked.
 */
export function open(canvas: HTMLCanvasElement, reel: Reel, on: { ready: () => void; lost: () => void }) {
  const ctx = canvas.getContext("2d", { alpha: false });
  const packed: (Blob | undefined)[] = [], ready = new Map<number, ImageBitmap>(), busy = new Set<number>(), stop = new AbortController();
  let at = 0, way = 1, drawn = -1, dead = false, idle = false;

  const lose = () => { if (dead) return; close(); on.lost(); };

  function draw() {
    let best = -1;
    for (const i of ready.keys()) if (best < 0 || Math.abs(i - at) < Math.abs(best - at)) best = i;
    if (!ctx || best < 0 || best === drawn) return;
    ctx.drawImage(ready.get(best)!, 0, 0);
    drawn = best;
  }

  /** What is worth unpacking now, the most urgent first. */
  function wanted() {
    const out: number[] = [];
    for (let k = 0; k <= AHEAD; k++) {
      out.push(at + k * way);
      if (k && k <= BEHIND) out.push(at - k * way);
    }
    const here = out.filter((i) => i >= 0 && i < reel.frames && packed[i]);
    if (here.includes(at)) return here;
    let near = -1;
    packed.forEach((b, i) => { if (b && (near < 0 || Math.abs(i - at) < Math.abs(near - at))) near = i; });
    return near < 0 ? here : [near, ...here.filter((i) => i !== near)];
  }

  function unpack() {
    if (dead || idle) return;
    const want = wanted();
    for (const [i, b] of ready) if (i !== drawn && !want.includes(i)) { b.close(); ready.delete(i); }
    for (const i of want) {
      if (busy.size >= AT_ONCE) break;
      if (ready.has(i) || busy.has(i)) continue;
      busy.add(i);
      createImageBitmap(packed[i]!).then((b) => {
        busy.delete(i);
        if (dead || idle) return b.close();
        ready.set(i, b);
        const before = drawn;
        draw();
        if (before < 0 && drawn >= 0) on.ready();
        unpack();
      }, lose);
    }
  }

  async function read() {
    const res = await fetch(reel.src, { signal: stop.signal, priority: "low" });
    if (!res.ok || !res.body) throw new Error("no film");
    const from = res.body.getReader();
    let held = new Uint8Array(1 << 18), size = 0, used = 0, list: [number, number][] | null = null;
    for (;;) {
      const { done, value } = await from.read();
      if (done) break;
      if (size + value.length > held.length) { const more = new Uint8Array(Math.max(held.length * 2, size + value.length)); more.set(held.subarray(0, size)); held = more; }
      held.set(value, size);
      size += value.length;
      const view = new DataView(held.buffer);
      if (!list) {
        if (size < 4 || size < 4 + view.getUint32(0, true) * 8) continue;
        list = Array.from({ length: view.getUint32(0, true) }, (_, k) => [view.getUint32(4 + k * 8, true), view.getUint32(8 + k * 8, true)]);
        used = 4 + list.length * 8;
      }
      let came = false;
      while (list.length && used + list[0][1] <= size) {
        const [i, long] = list.shift()!;
        packed[i] = new Blob([held.slice(used, used + long)], { type: "image/avif" });
        used += long;
        came = true;
      }
      if (came) unpack();
    }
    if (list?.length !== 0) throw new Error("the film is cut short");
  }

  function close() {
    dead = true;
    stop.abort();
    ready.forEach((b) => b.close());
    ready.clear();
  }

  canvas.width = reel.width;
  canvas.height = reel.height;
  if (!ctx) queueMicrotask(lose);
  else read().catch(lose);

  return {
    /** Shows this part of the way, 0 to 1. */
    to(p: number) {
      const next = Math.round(p * (reel.frames - 1));
      idle = false;
      if (next === at && drawn === at) return;
      if (next !== at) way = next > at ? 1 : -1;
      at = next;
      draw();
      unpack();
    },
    /** Nobody can see it. What is on the canvas stays, and everything unpacked is let go. */
    rest() {
      if (idle) return;
      idle = true;
      ready.forEach((b) => b.close());
      ready.clear();
    },
    close,
  };
}
