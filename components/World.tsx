"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Picture, type CropName } from "./Picture";
import type { SampleId } from "@/lib/demo/fixtures";
import type { MapleChoice } from "@/lib/demo/state";
import { moves } from "@/lib/moves";

const WORLDS: Record<SampleId, { crop: CropName; phone: CropName; alt: string }> = {
  nursery: { crop: "maple", phone: "maple-phone", alt: "A branch of red Japanese maple leaves." },
  packaging: { crop: "box", phone: "box-phone", alt: "An open corrugated box with bubble wrap inside." },
  cleaning: { crop: "gloves", phone: "gloves-phone", alt: "A hand in a rubber glove holding a scrub brush over a tray of water." },
};
/** The same time as --t-photo in globals.css, in milliseconds. */
const PHOTO = 560;
const IDS = Object.keys(WORLDS) as SampleId[];

/**
 * The photograph that goes with the order on the sheet. A new picture is fetched only when someone picks that order,
 * and it takes over only once it is decoded. The last choice wins; if a picture fails, the current one stays.
 * `onShown` says which picture is really up, so anything drawn over it follows the picture and not the button.
 */
export function World({ sample, sizes, focus, first = false, phone = true, onShown }: { sample: SampleId; sizes: string; focus?: MapleChoice | null; first?: boolean; phone?: boolean; onShown?: (id: SampleId) => void }) {
  const [ready, setReady] = useState<ReadonlySet<SampleId>>(() => new Set(["nursery"]));
  /** Pictures that have been up, the current one last. Each lies on top of the ones before it. */
  const [pile, setPile] = useState<SampleId[]>(["nursery"]);
  const box = useRef<HTMLDivElement | null>(null);
  const fades = useRef<Partial<Record<SampleId, Animation>>>({});
  const drawn = useRef(pile);
  const shown = pile[pile.length - 1];
  if (sample !== shown && ready.has(sample)) setPile([...pile.filter((id) => id !== sample), sample]);

  useEffect(() => { onShown?.(shown); }, [shown, onShown]);

  // The new picture fades in over the old one. Changed halfway, it carries on from exactly what is on screen.
  useLayoutEffect(() => {
    const was = drawn.current;
    drawn.current = pile;
    if (was === pile) return;
    const layer = (id: SampleId) => box.current?.querySelector(`[data-photo="${id}"]`);
    const solid = (id: SampleId) => { const el = layer(id); return el ? Number(getComputedStyle(el).opacity) : 0; };
    const below = was.indexOf(shown);
    const from = below < 0 ? 0 : was.slice(below + 1).reduce((left, id) => left * (1 - solid(id)), solid(shown));
    // Turning back: what lay on top goes under, whole. Otherwise the last fade simply carries on underneath.
    (from > 0 ? was.slice(below) : [shown]).forEach((id) => fades.current[id]?.cancel());
    if (from >= 1 || !moves()) return;
    fades.current[shown] = layer(shown)?.animate([{ opacity: from }, { opacity: 1 }], { duration: PHOTO * (1 - from), easing: "cubic-bezier(0.65, 0, 0.35, 1)" });
  }, [pile, shown]);

  const decoded = useCallback((id: SampleId) => (img: HTMLImageElement | null) => {
    if (!img) return;
    let live = true;
    const done = () => { if (live) setReady((r) => (r.has(id) ? r : new Set(r).add(id))); };
    const go = () => img.decode().then(done, () => undefined);
    if (img.complete && img.naturalWidth) go();
    else img.addEventListener("load", go, { once: true });
    return () => { live = false; img.removeEventListener("load", go); };
  }, []);

  return (
    <div ref={box} className="world" data-world={shown} data-focus={focus ?? undefined}>
      {IDS.filter((id) => id === "nursery" || id === sample || ready.has(id)).map((id) => (
        <div key={id} className="world-layer" data-photo={id} data-z={pile.includes(id) ? pile.indexOf(id) + 1 : undefined} aria-hidden={shown !== id}>
          <Picture
            crop={WORLDS[id].crop}
            phone={phone ? WORLDS[id].phone : "none"}
            sizes={sizes}
            alt={shown === id ? WORLDS[id].alt : ""}
            first={first && id === "nursery"}
            eager={id !== "nursery"}
            imgRef={id === "nursery" ? undefined : decoded(id)}
          />
        </div>
      ))}
    </div>
  );
}
