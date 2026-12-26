"use client";

import { useEffect, useRef } from "react";

const MOMENT = 450;
const NEAR = 32;

/**
 * The second half of a double tap lands where the first button was, and what stands there now is something else. So for a moment a press in
 * the same place is not an answer. A press anywhere else, or by keyboard, is.
 */
export function useSettled() {
  const now = useRef<{ x: number; y: number } | null>(null), then = useRef<{ press: { x: number; y: number } | null; at: number }>({ press: null, at: -MOMENT });
  useEffect(() => {
    const down = (e: PointerEvent) => { now.current = { x: e.clientX, y: e.clientY }; };
    window.addEventListener("pointerdown", down, { capture: true, passive: true });
    return () => window.removeEventListener("pointerdown", down, { capture: true });
  }, []);
  return {
    /** Something new is about to stand where the finger is. */
    turn: () => { then.current = { press: now.current, at: performance.now() }; },
    /** The press that is being answered was meant for what is there now. */
    settled: () => {
      const { press: a, at } = then.current, b = now.current;
      return performance.now() - at >= MOMENT || a === null || b === null || a === b || Math.hypot(a.x - b.x, a.y - b.y) > NEAR;
    },
  };
}
