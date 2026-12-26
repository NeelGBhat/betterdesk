"use client";

import { useEffect, useRef } from "react";
import { moves } from "@/lib/moves";
import { follow, progress } from "@/lib/scroll";

/** A few plain sentences, large. The ink comes in word by word as they are read past. Every word can be read before that, and all of them are dark without a script. */
export function Lit({ children: text, className = "" }: { children: string; className?: string }) {
  const box = useRef<HTMLParagraphElement | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const words = [...el.querySelectorAll<HTMLElement>("i")];
    let lit = 0, now = -1;
    return follow({
      read: () => {
        const r = el.getBoundingClientRect(); // The last word is lit when the middle of the sentence is in the middle of the window.
        lit = moves() ? Math.round(progress(innerHeight * 0.82 - r.top, r.height / 2 + innerHeight * 0.34) * words.length) : words.length;
      },
      draw: () => {
        if (lit === now) return;
        words.forEach((w, i) => w.toggleAttribute("data-dim", i >= lit));
        now = lit;
      },
    });
  }, []);

  return <p ref={box} className={`lit ${className}`}>{text.split(" ").map((w, i) => <span key={i}><i>{w}</i> </span>)}</p>;
}
