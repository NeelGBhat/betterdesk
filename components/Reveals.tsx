"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
/** The longest a block may wait once it is on screen. After this it plays by itself, so nothing can be left unseen. */
const HOLD = 400;

type Kind = "mask" | "row" | "step" | "block" | "lift" | "settle";
type Move = [el: Element, frames: Keyframe[], duration: number, delay?: number];

const rise = (y: number): Keyframe[] => [{ opacity: 0, transform: `translateY(${y}px)` }, { opacity: 1, transform: "none" }];

function movesFor(el: HTMLElement): Move[] {
  switch (el.dataset.reveal as Kind) {
    // The mask ends well outside the letters, so no descender or focus ring is ever cut.
    case "mask": return [[el, [{ opacity: 0, transform: "translateY(8px)", clipPath: "inset(-4px -12px 70% -12px)" }, { opacity: 1, transform: "none", clipPath: "inset(-12px -12px -16px -12px)" }], 360]];
    case "row": return [[el, rise(8), 320]];
    case "step": return [
      [el, rise(8), 320],
      // The amber rule under Dana's words is drawn, then runs on under what was noticed about them.
      ...[...el.querySelectorAll(".runs-on")].map((r, i): Move => [r, [{ backgroundSize: "0% 2px" }, { backgroundSize: "100% 2px" }], 240, 160 + i * 240]),
    ];
    case "block": return [[el, rise(8), 360]];
    case "lift": return [[el, rise(10), 460]];
    case "settle": return [...el.children].map((c) => [c, [{ transform: `translateY(${(c as HTMLElement).dataset.layer === "far" ? 4 : 8}px)` }, { transform: "none" }], 560]);
  }
}

/**
 * Text below the fold arrives once, as the reader scrolls to it. The page is complete without this: every block is
 * visible in the HTML, and a block takes its starting frame only while it is still below the window, so nobody ever
 * sees text go away and come back. Anything reached by a jump, by the keyboard, by Back or by a search is simply there.
 */
export function Reveals() {
  const path = usePathname();

  // People who work by keyboard get the result at once. Styles and the demo read this to leave movement out.
  useEffect(() => {
    const root = document.documentElement;
    const keys = (e: KeyboardEvent) => { if (!e.metaKey && !e.ctrlKey && !e.altKey) root.dataset.input = "keys"; };
    const pointer = () => { delete root.dataset.input; };
    window.addEventListener("keydown", keys, true);
    window.addEventListener("pointerdown", pointer, true);
    return () => { window.removeEventListener("keydown", keys, true); window.removeEventListener("pointerdown", pointer, true); };
  }, []);

  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (calm.matches || typeof IntersectionObserver === "undefined" || !("animate" in Element.prototype)) return;

    /** True while the last thing the reader did was scroll by hand. A key or a click means the next move is a jump. */
    let scrolling = false;
    const waiting = new Set<HTMLElement>();
    const held = new Map<HTMLElement, Animation[]>();

    const forget = (el: HTMLElement) => { waiting.delete(el); near.unobserve(el); };
    const show = (el: HTMLElement) => { held.get(el)?.forEach((a) => a.cancel()); held.delete(el); enter.unobserve(el); line.unobserve(el); };

    // First: the block comes within a third of a window below the bottom edge. Hold its starting frame there, unseen.
    const near = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const el = e.target as HTMLElement;
        if (!scrolling) { if (el.getBoundingClientRect().top < innerHeight) forget(el); continue; }
        forget(el);
        if (el.getBoundingClientRect().top < innerHeight || el.contains(document.activeElement)) continue;
        const run = movesFor(el).map(([target, frames, duration, delay = 0]) => {
          const a = target.animate(frames, { duration, delay: HOLD + delay, easing: EASE, fill: "backwards" });
          a.pause();
          return a;
        });
        held.set(el, run);
        Promise.all(run.map((a) => a.finished)).then(() => show(el), () => undefined);
        enter.observe(el);
        line.observe(el);
      }
    }, { rootMargin: "0px 0px 34% 0px" });
    // Then: it is on screen, so its short wait begins. If the reader flew past or jumped, it is simply there.
    const enter = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const el = e.target as HTMLElement;
        enter.unobserve(el);
        if (!scrolling || el.getBoundingClientRect().top < innerHeight * 0.7) show(el);
        else held.get(el)?.forEach((a) => a.play());
      }
    });
    // Last: a little higher up, it plays.
    const line = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const el = e.target as HTMLElement;
        line.unobserve(el);
        held.get(el)?.forEach((a) => { a.play(); if (Number(a.currentTime) < HOLD) a.currentTime = HOLD; });
      }
    }, { rootMargin: "0px 0px -7% 0px" });

    const watch = () => {
      for (const el of waiting) near.unobserve(el);
      for (const el of waiting) near.observe(el);
    };
    document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
      if (el.getBoundingClientRect().top >= innerHeight) waiting.add(el);
    });
    watch();

    // Blocks that were already close by when the reader began to scroll are looked at again.
    const hand = () => { if (!scrolling) { scrolling = true; watch(); } };
    const jump = () => { scrolling = false; };
    const key = () => { scrolling = false; [...held].forEach(([el, run]) => { if (run.every((a) => Number(a.currentTime) < HOLD)) show(el); }); };
    const showAll = () => { [...waiting].forEach(forget); [...held.keys()].forEach(show); };
    const reach = (e: FocusEvent) => {
      for (const el of [...waiting, ...held.keys()]) if (el.contains(e.target as Node)) { forget(el); show(el); }
    };
    window.addEventListener("wheel", hand, { passive: true });
    window.addEventListener("touchmove", hand, { passive: true });
    window.addEventListener("pointerdown", jump, { passive: true });
    window.addEventListener("keydown", key);
    document.addEventListener("focusin", reach);
    window.addEventListener("beforeprint", showAll);
    calm.addEventListener("change", showAll);
    return () => {
      showAll();
      for (const o of [near, enter, line]) o.disconnect();
      window.removeEventListener("wheel", hand);
      window.removeEventListener("touchmove", hand);
      window.removeEventListener("pointerdown", jump);
      window.removeEventListener("keydown", key);
      document.removeEventListener("focusin", reach);
      window.removeEventListener("beforeprint", showAll);
      calm.removeEventListener("change", showAll);
    };
  }, [path]);

  return null;
}
