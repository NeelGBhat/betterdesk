"use client";

import { useEffect, useRef } from "react";
import { moves } from "@/lib/moves";

/** x: where the thing stands in the wide picture, xp: in the phone picture, both in percent (printed by scripts/studio.py). */
const ROW: { say: string; code: string; x: number; xp?: number; ask?: boolean; maple?: boolean }[] = [
  { say: "“12x12x12 boxes”", code: "BX-121212", x: 8.6, xp: 13 },
  { say: "“lavender 1 gal”", code: "LAV-01", x: 20, xp: 37.7 },
  { say: "“blue fescue 1 gal”", code: "FES-01", x: 31.3 },
  { say: "“the big Japanese maple”", code: "Which size?", x: 50, xp: 86, ask: true, maple: true },
  { say: "“boxwood 5 gal”", code: "BOX-05", x: 69.2, xp: 62.3 },
  { say: "“the purple stuff”", code: "Ask a person", x: 80.4, xp: 87, ask: true },
  { say: "“large nitrile gloves”", code: "GLV-N-L", x: 91.4 },
];

/**
 * The whole service in one row: what a customer writes turns into your item code. The finished row is in the HTML.
 * With movement allowed, the codes arrive once, when the row is first on screen.
 */
export function Codes() {
  const list = useRef<HTMLUListElement | null>(null);
  useEffect(() => {
    const el = list.current;
    if (!el || !moves() || typeof IntersectionObserver === "undefined") return;
    // Already well on screen, or already passed: leave the finished row alone.
    if (el.getBoundingClientRect().top < innerHeight * 0.75) return;
    el.dataset.play = "wait";
    const io = new IntersectionObserver((es) => {
      const e = es.find((x) => x.isIntersecting);
      if (!e) return;
      io.disconnect();
      // Reached from below, after a jump down the page: simply there.
      if (e.boundingClientRect.top < innerHeight / 2) { delete el.dataset.play; return; }
      requestAnimationFrame(() => { el.dataset.play = "go"; });
    }, { rootMargin: "0px 0px -4% 0px" });
    io.observe(el);
    return () => { io.disconnect(); delete el.dataset.play; };
  }, []);
  return (
    <ul ref={list} className="codes" aria-label="What customers write, and the item code it stands for">
      {ROW.map((r, i) => (
        <li key={r.code} data-ask={r.ask ? "" : undefined} data-maple={r.maple ? "" : undefined} data-wide={r.xp === undefined ? "" : undefined} style={{ "--x": `${r.x}%`, "--xp": `${r.xp ?? r.x}%`, "--i": i } as React.CSSProperties}>
          <span className="code num" translate={r.ask ? undefined : "no"}>{r.code}</span>
          <span className="say">{r.say}</span>
        </li>
      ))}
    </ul>
  );
}
