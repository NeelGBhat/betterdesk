"use client";

import { Children, useEffect, useRef } from "react";
import { moves } from "@/lib/moves";
import { follow } from "@/lib/scroll";

/**
 * Sheets laid one on another. Each stays near the top of the window while the next slides over it and presses it back a little.
 * Where there is no room for that, or no script, they are simply under each other. The style sheet decides (.stack).
 */
export function Stack({ children }: { children: React.ReactNode }) {
  const box = useRef<HTMLOListElement | null>(null);

  useEffect(() => {
    const items = [...(box.current?.children ?? [])] as HTMLElement[], sheets = items.map((i) => i.firstElementChild as HTMLElement);
    let back: number[] = [];
    const undo = follow({
      read: () => {
        const stuck = items.length > 0 && getComputedStyle(items[0]).position === "sticky" && moves(), at = items.map((i) => i.getBoundingClientRect());
        back = at.map((r, i) => {
          const next = at[i + 1];
          return stuck && next ? Math.min(1, Math.max(0, (r.bottom - next.top) / r.height)) : 0;
        });
      },
      draw: () => sheets.forEach((s, i) => {
        s.style.scale = back[i] ? String(1 - back[i] * 0.055) : "";
        s.style.setProperty("--under", back[i] ? back[i].toFixed(3) : "0");
      }),
    });
    return () => { undo(); sheets.forEach((s) => s.removeAttribute("style")); };
  }, []);

  return <ol ref={box} className="stack">{Children.map(children, (c, i) => <li style={{ "--i": i } as React.CSSProperties}>{c}</li>)}</ol>;
}
