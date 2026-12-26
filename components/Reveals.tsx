"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
/** The longest a block may wait once it is on screen. After this it plays by itself, so nothing can be left unseen. */
const HOLD = 300;
/** A thing in a picture waits a little longer, for the picture to come up. */
const LINGER = 700;

/** Up out of its own line, a short way. The lower edge of the mask lets go before the end, so no descender is ever cut. */
const RISE: Keyframe[] = [
  { opacity: 0, transform: "translateY(12px)", clipPath: "inset(-10% -5% 30% -5%)" },
  { opacity: 1, transform: "none", clipPath: "inset(-10% -5% -25% -5%)" },
];

/** Two boxes set down beside the rest: out of the shade, a few dots to the left, and still. The count is already in the words next to them. */
const SET: Keyframe[] = [{ opacity: 0, transform: "translateX(10px)" }, { opacity: 1, transform: "none" }];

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

  // A choice made before the scripts were ready is marked on the page, but nothing here knows of it. Press it once more, now that somebody listens.
  useEffect(() => {
    const early = [...document.querySelectorAll<HTMLInputElement>("input[type=radio], input[type=checkbox]")].filter((e) => e.checked !== e.defaultChecked && (e.checked || e.type === "checkbox")).map((e) => [e, e.checked] as const);
    let timer = 0;
    const next = () => {
      const [e, on] = early.shift() ?? [];
      if (!e) return;
      if (e.checked === on) e.checked = !on;
      e.click();
      timer = window.setTimeout(next); // One at a time, so each is counted on top of the last.
    };
    if (early.length) timer = window.setTimeout(next);
    return () => clearTimeout(timer);
  }, []);

  // The router only knows the addresses it wrote itself. A plain link to a place on this page is written by the browser, and Back would
  // then change the address and leave the wrong page standing. Writing the same address again tells the router about it.
  useEffect(() => {
    const own = () => { if (!history.state) history.replaceState(null, "", location.href); };
    window.addEventListener("hashchange", own);
    return () => window.removeEventListener("hashchange", own);
  }, []);

  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (calm.matches || typeof IntersectionObserver === "undefined" || !("animate" in Element.prototype)) return;

    /** True while the last thing the reader did was scroll by hand. A key or a click means the next move is a jump. */
    let scrolling = false;
    const waiting = new Set<HTMLElement>();
    const held = new Map<HTMLElement, Animation>();

    const forget = (el: HTMLElement) => { waiting.delete(el); near.unobserve(el); };
    const show = (el: HTMLElement) => { held.get(el)?.cancel(); held.delete(el); enter.unobserve(el); line.unobserve(el); middle.unobserve(el); };

    // First: the block comes within a third of a window below the bottom edge. Hold its starting frame there, unseen.
    const near = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const el = e.target as HTMLElement;
        if (!scrolling) { if (el.getBoundingClientRect().top < innerHeight) forget(el); continue; }
        forget(el);
        if (el.getBoundingClientRect().top < innerHeight || el.contains(document.activeElement)) continue;
        const set = el.dataset.reveal === "set";
        const rise = el.animate(set ? SET : RISE, set ? { duration: 460, easing: "cubic-bezier(0.2, 0, 0, 1)", fill: "backwards" } : { duration: 500, delay: HOLD, easing: EASE, fill: "backwards" });
        rise.pause();
        held.set(el, rise);
        rise.finished.then(() => show(el), () => undefined);
        enter.observe(el);
        (set ? middle : line).observe(el);
      }
    }, { rootMargin: "0px 0px 34% 0px" });
    // Then: it is on screen, so its short wait begins. If the reader flew past or jumped, it is simply there.
    const enter = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const el = e.target as HTMLElement;
        enter.unobserve(el);
        if (!scrolling || el.getBoundingClientRect().top < innerHeight * 0.7) show(el);
        else if (el.dataset.reveal === "set") setTimeout(() => held.get(el)?.play(), LINGER); // A reader who stops here still sees them all.
        else held.get(el)?.play();
      }
    });
    // Last: a little higher up, it plays.
    const line = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const el = e.target as HTMLElement;
        line.unobserve(el);
        const a = held.get(el);
        a?.play();
        if (a && Number(a.currentTime) < HOLD) a.currentTime = HOLD;
      }
    }, { rootMargin: "0px 0px -7% 0px" });

    // A thing in a picture waits until the picture is in front of the reader.
    const middle = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { middle.unobserve(e.target); held.get(e.target as HTMLElement)?.play(); }
    }, { rootMargin: "0px 0px -28% 0px" });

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
    const key = () => { scrolling = false; [...held].forEach(([el, a]) => { if (Number(a.currentTime) < HOLD) show(el); }); };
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
      for (const o of [near, enter, line, middle]) o.disconnect();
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
