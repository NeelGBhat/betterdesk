"use client";

import { useEffect, useRef } from "react";
import { Picture, type CropName } from "./Picture";
import { moves } from "@/lib/moves";
import { follow } from "@/lib/scroll";

export type Hour = { at: string; what: string; before: string; after: string; crop: CropName; alt: string };

/**
 * A day at the desk. The picture stays while the hours go past it, and its light goes round with them. Every hour has its own picture beside it
 * where there is no room for that, or no script.
 */
export function Day({ hours }: { hours: readonly Hour[] }) {
  const box = useRef<HTMLOListElement | null>(null);

  useEffect(() => {
    const items = [...(box.current?.children ?? [])] as HTMLElement[], arts = items.map((el) => el.querySelector<HTMLElement>(".hour-art")!), words = items.map((el) => el.querySelector<HTMLElement>(".hour-words")!);
    let seen: number[] = [];
    const undo = follow({
      read: () => {
        // Each picture lies over the one before. It comes in between the two hours: while the words of one are in the middle of the window, its picture is the only one.
        const over = getComputedStyle(arts[0]).position === "sticky";
        seen = words.map((el, i) => { const r = el.getBoundingClientRect(); return !over || !i ? 1 : Math.min(1, Math.max(0, (innerHeight * 0.72 - r.top) / (innerHeight * 0.34))); });
        if (over && !moves()) seen = seen.map((v) => Math.round(v));
      },
      draw: () => arts.forEach((el, i) => { el.style.opacity = seen[i] === 1 ? "" : String(seen[i]); }),
    });
    return () => { undo(); arts.forEach((el) => el.removeAttribute("style")); };
  }, []);

  return (
    <ol ref={box} className="day">
      {hours.map((h, i) => (
        <li key={h.at} style={{ "--i": i + 1 } as React.CSSProperties}>
          <div className="hour-art"><Picture crop={h.crop} sizes="(min-width: 60rem) 46vw, 92vw" alt={h.alt} /></div>
          <div className="hour-words">
            <p className="hour-at num">{h.at}</p>
            <h3 className="hour-what">{h.what}</h3>
            <dl>
              <div><dt>Today</dt><dd>{h.before}</dd></div>
              <div><dt>With BetterDesk</dt><dd>{h.after}</dd></div>
            </dl>
          </div>
        </li>
      ))}
    </ol>
  );
}
