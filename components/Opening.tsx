"use client";

import { useEffect, useRef, useState } from "react";
import { OrderDemo } from "./OrderDemo";
import { Picture } from "./Picture";
import { World } from "./World";
import type { SampleId } from "@/lib/demo/fixtures";
import type { MapleChoice } from "@/lib/demo/state";
import { LEAF } from "@/lib/leaf";

/** The first screen: the words, the photograph and the working order share one plane. */
export function Opening({ heading, words }: { heading: React.ReactNode; words: React.ReactNode }) {
  const [sample, setSample] = useState<SampleId>("nursery");
  const [maple, setMaple] = useState<MapleChoice | null>(null);
  const [shown, setShown] = useState<SampleId>("nursery");
  const [joined, setJoined] = useState(false);
  const photo = useRef<HTMLDivElement>(null);

  // The leaf is cut from the photograph, so it waits for the branch it grows on. No photograph, no leaf.
  useEffect(() => {
    const img = photo.current?.querySelector("img");
    if (!img) return;
    let live = true;
    const join = () => { img.decode().then(() => { if (live) setJoined(true); }, () => undefined); };
    if (img.complete && img.naturalWidth) join();
    else img.addEventListener("load", join, { once: true });
    return () => { live = false; img.removeEventListener("load", join); };
  }, []);

  return (
    <section className="opening night">
      <div className="frame">
        <div className="opening-top opening-words">{heading}</div>
        <div className="opening-photo" ref={photo} data-focus={maple ?? undefined}>
          <World sample={sample} focus={maple} sizes="(min-width: 56rem) calc(41.7vw + 5rem), 100vw" first onShown={setShown} />
          <div className="maple-plane" aria-hidden="true">
            <div className="leaf" data-off={shown === "nursery" ? undefined : ""} data-joined={joined ? "" : undefined} style={{ top: `${LEAF.top * 100}%`, height: `${LEAF.height * 100}%`, aspectRatio: LEAF.ratio }}>
              <Picture crop="maple-leaf" phone="none" unless="(max-width: 75.99rem)" sizes="11vw" alt="" eager />
            </div>
          </div>
        </div>
        <div className="opening-words">{words}</div>
        <div id="demo" className="opening-sheet scroll-mt-4">
          <OrderDemo headingLevel={2} onSample={setSample} onMaple={setMaple} />
        </div>
      </div>
    </section>
  );
}
