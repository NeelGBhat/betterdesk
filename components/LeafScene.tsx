"use client";

import { useEffect, useRef } from "react";
import { ask, follow, progress } from "@/lib/scroll";
import { moves } from "@/lib/moves";
import { PHONE, WIDE } from "@/lib/leaves/places";

/** Fewer leaves where the device has less to spare, and none at all for someone who is saving data. */
function budget(small: boolean) {
  const n = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  if (n.connection?.saveData) return null;
  if ((n.hardwareConcurrency || 8) <= 2 || (n.deviceMemory ?? 8) <= 2) return { fly: 6, specks: 0 };
  return small ? { fly: 14, specks: 24 } : { fly: 32, specks: 80 };
}

/**
 * The gust in the opening. The page stands without it: until the pictures are there and a first frame is drawn, and whenever anything goes
 * wrong, the resting picture shows. After that the leaves follow the scroll, both ways, and only when it changes. There is no loop.
 */
export function LeafScene() {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current, stage = canvas?.parentElement;
    if (!canvas || !stage) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)"), narrow = matchMedia("(max-width: 63.99rem)");
    let stop: (() => void) | undefined;

    const start = () => {
      stop?.();
      stop = undefined;
      const plan = budget(narrow.matches);
      if (calm.matches || !plan) return;
      const place = narrow.matches ? PHONE : WIDE;
      let gone = false, made: Awaited<ReturnType<typeof import("@/lib/leaves/scene").scene>> = null, unfollow: (() => void) | undefined, wide = 0, high = 0, live = false, last = -1, p = 0, seen = true, slow = 0;
      const still = () => { if (live) { live = false; last = -1; delete stage.dataset.leaves; } };
      const size = new ResizeObserver(([e]) => { wide = e.contentRect.width; high = e.contentRect.height; last = -2; ask(); });
      stop = () => { gone = true; still(); size.disconnect(); unfollow?.(); made?.free(); made = null; };

      /** How long the frame after a drawing took. Six slow ones, not made up for by quick ones, and the scene gets lighter. */
      const clock = () => Number(document.timeline.currentTime);
      const judge = () => {
        const from = clock();
        requestAnimationFrame(() => {
          const took = clock() - from;
          slow = took > 25 && took < 400 ? slow + 1 : Math.max(0, slow - 0.25);
          if (slow < 6) return;
          slow = 0;
          if (made?.ease()) last = -2;
        });
      };

      const begin = async () => {
        await Promise.all([...stage.querySelectorAll("img")].map((i) => i.decode()));
        const [{ scene }, { cast }] = await Promise.all([import("@/lib/leaves/scene"), narrow.matches ? import("@/lib/leaves/cast.phone") : import("@/lib/leaves/cast.wide")]);
        if (gone) return;
        const ready = await scene(canvas, { cast, ...plan, keep: place.keep, wall: place.wall, out: place.out, air: place.air });
        if (gone || !ready) return;
        made = ready;
        size.observe(stage);
        unfollow = follow({
          read: () => {
            const r = stage.getBoundingClientRect();
            seen = r.bottom > 0 && r.top < innerHeight;
            p = moves() ? progress(scrollY, r.top + scrollY + r.height * place.crown) : 0;
          },
          draw: () => {
            if (!made || document.hidden) return;
            // At the very top the picture itself is showing. That is also the way back from any jump.
            if (p === 0) return still();
            if (!seen || !wide || p === last) return;
            if (last < 0) made.size(wide, high);
            made.draw(p);
            last = p;
            judge();
            if (!live) { live = true; stage.dataset.leaves = "live"; }
          },
        });
      };
      begin().catch(still); // A picture or a file that did not come: the resting picture stays.
    };

    start();
    calm.addEventListener("change", start);
    narrow.addEventListener("change", start);
    return () => {
      calm.removeEventListener("change", start);
      narrow.removeEventListener("change", start);
      stop?.();
    };
  }, []);

  return <canvas ref={ref} className="leaves" aria-hidden="true" />;
}
