"use client";

import { useEffect, useRef } from "react";
import { moves } from "@/lib/moves";
import { follow, progress } from "@/lib/scroll";

export type Stop = { job: string; no: React.ReactNode; num: string; say: React.ReactNode; /** It belongs to another order, so the line does not reach it. */ apart?: boolean };

/** The papers of one order, in the order they are written. The line between them is drawn as they are read past. It is there from the start without a script. */
export function Trail({ stops }: { stops: readonly Stop[] }) {
  const box = useRef<HTMLOListElement | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let far = 1;
    const undo = follow({
      read: () => { const r = el.getBoundingClientRect(); far = moves() ? progress(innerHeight * 0.82 - r.top, Math.max(r.height, innerHeight * 0.45)) : 1; },
      draw: () => el.style.setProperty("--far", far.toFixed(4)),
    });
    return () => { undo(); el.style.removeProperty("--far"); };
  }, []);

  return (
    <ol ref={box} className="passes" style={{ "--n": stops.length, "--links": stops.filter((s) => !s.apart).length - 1 } as React.CSSProperties}>
      {stops.map((s, i) => (
        <li key={s.job} style={{ "--i": i } as React.CSSProperties} data-apart={s.apart ? "" : undefined} data-linked={!s.apart && stops[i + 1] && !stops[i + 1].apart ? "" : undefined}>
          <p className="pass-job">{s.job}</p>
          <p className="pass-no">{s.no}</p>
          <p className="pass-num num">{s.num}</p>
          <p className="pass-say">{s.say}</p>
        </li>
      ))}
    </ol>
  );
}
