"use client";

import { useCallback, useState } from "react";
import { Picture, type CropName } from "./Picture";
import type { SampleId } from "@/lib/demo/fixtures";
import type { MapleChoice } from "@/lib/demo/state";

const WORLDS: Record<SampleId, { crop: CropName; phone: CropName; alt: string }> = {
  nursery: { crop: "maple", phone: "maple-phone", alt: "A branch of red Japanese maple leaves." },
  packaging: { crop: "box", phone: "box-phone", alt: "An open corrugated box with bubble wrap inside." },
  cleaning: { crop: "gloves", phone: "gloves-phone", alt: "A hand in a rubber glove holding a scrub brush over a tray of water." },
};
const IDS = Object.keys(WORLDS) as SampleId[];

/**
 * The photograph that goes with the order on the sheet. A new picture is fetched only when someone picks that order,
 * and it takes over only once it is decoded. The last choice wins; if a picture fails, the current one stays.
 */
export function World({ sample, sizes, focus, first = false, phone = true }: { sample: SampleId; sizes: string; focus?: MapleChoice | null; first?: boolean; phone?: boolean }) {
  const [ready, setReady] = useState<ReadonlySet<SampleId>>(() => new Set(["nursery"]));
  const [shown, setShown] = useState<SampleId>("nursery");
  const [was, setWas] = useState<SampleId | null>(null);
  const [moved, setMoved] = useState(false);
  if (sample !== shown && ready.has(sample)) {
    setWas(shown);
    setShown(sample);
    setMoved(true);
  }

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
    <div className="world" data-world={shown} data-focus={focus ?? undefined}>
      {IDS.filter((id) => id === "nursery" || id === sample || ready.has(id)).map((id) => (
        <div key={id} className="world-layer" data-on={shown === id ? "" : undefined} data-was={was === id ? "" : undefined} data-late={shown === id && moved ? "" : undefined} aria-hidden={shown !== id}>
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
