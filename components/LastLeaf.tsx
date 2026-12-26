"use client";

import { useEffect, useRef } from "react";
import { Picture } from "./Picture";
import { moves } from "@/lib/moves";

/** One leaf on the service road. It lies there in the page itself; for someone who scrolls down to it, it comes to rest once. */
export function LastLeaf() {
  const leaf = useRef<HTMLSpanElement | null>(null);
  useEffect(() => {
    const el = leaf.current;
    if (!el || !moves() || typeof IntersectionObserver === "undefined") return;
    if (el.getBoundingClientRect().top < innerHeight) return; // Already in view: it has landed.
    let fall: Animation | undefined;
    const io = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting)) return;
      io.disconnect();
      if (!moves()) return;
      fall = el.animate(
        [
          { opacity: 0, transform: "translate(46vw, -15vw) rotate(-150deg) rotateX(20deg)" },
          { opacity: 1, transform: "translate(30vw, -9vw) rotate(-95deg) rotateX(64deg)", offset: 0.3 },
          { opacity: 1, transform: "translate(13vw, -5vw) rotate(-48deg) rotateX(-24deg)", offset: 0.6 },
          { opacity: 1, transform: "translate(3vw, -0.7vw) rotate(-10deg) rotateX(38deg)", offset: 0.86 },
          { opacity: 1, transform: "none" },
        ],
        { duration: 2600, easing: "cubic-bezier(0.3, 0.1, 0.3, 1)" },
      );
    }, { rootMargin: "0px 0px -12% 0px" });
    io.observe(el);
    return () => { io.disconnect(); fall?.cancel(); };
  }, []);
  return <span ref={leaf} className="field-leaf"><Picture crop="leaf" sizes="3.5rem" alt="" /></span>;
}
