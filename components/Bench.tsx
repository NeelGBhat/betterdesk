"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { Picture } from "./Picture";
import { SAMPLES } from "@/lib/demo/fixtures";
import { PACE, SHOTS } from "@/lib/film/bench";
import { REELS } from "@/lib/film/reel";
import { matrix, seen, sheetAt, sheetToward, type Frame } from "@/lib/film/camera";
import { moves } from "@/lib/moves";
import { usd } from "@/lib/pricing";
import { ask, follow, progress } from "@/lib/scroll";

const { packaging } = SAMPLES, { bundle, lines: [tape] } = packaging;

/** The order told in four steps, and how far down the way each one starts. */
const STEPS = [
  { from: 0.09, say: "A customer emails an order.", tell: "They write it the way they always have." },
  { from: 0.28, say: "BetterDesk looks up the item.", tell: `“${tape.phrase}” is ${tape.code} on your list, at ${usd(tape.unitCents, { whole: true })} a case.` },
  { from: 0.46, say: "It asks when something needs checking.", tell: `They want ${bundle.requested} boxes and you sell bundles of ${bundle.perBundle}. That’s ${bundle.qty} bundles, if your team agrees.` },
  { from: 0.7, say: "Someone on your team approves it.", tell: "Nothing goes into your system before that." },
] as const;
/** The email comes off the clipboard, a line leads from its words to the goods, the label goes up, from and to. */
const LIFT = [0.03, 0.15], TAPE = [0.27, 0.36], BOXES = [0.46, 0.55];
/** From here on the order is approved, and the label that was waiting says so. The last bundles come after this and never before: see PACE in scripts/bench.py. */
const APPROVED = 0.76;

const PORTRAIT = "(max-aspect-ratio: 4/5)";
/** Upright, the front edge of the bench stays under the window, so there is more wall for the words. A share of the picture’s height; the style sheet has the same one. */
const UNDER = 0.055;
const ease = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
const within = (p: number, [a, b]: readonly number[]) => (p - a) / (b - a);
/** For a place on the page: what the scene’s own clock says there, and which share of the frames belongs to it. */
const scene = (p: number) => {
  const i = Math.max(1, PACE.findIndex(([a]) => p <= a)), [a, c, x] = PACE[i - 1], [b, d, y] = PACE[i], t = (p - a) / (b - a);
  return { clock: c + t * (d - c), share: x + t * (y - x) };
};

const calm = "(prefers-reduced-motion: reduce)";
function watchRoom(changed: () => void) {
  const m = window.matchMedia(calm);
  window.addEventListener("resize", changed);
  m.addEventListener("change", changed);
  return () => { window.removeEventListener("resize", changed); m.removeEventListener("change", changed); };
}
/** The style sheet says whether there is room for the scene, and whether movement is welcome. */
const room = () => getComputedStyle(document.documentElement).getPropertyValue("--film").trim() === "1";
/** People who asked for less data, or whose machine has little memory, get the scene over the still picture. */
function frugal() {
  const n = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  return Boolean(n.connection?.saveData) || (n.deviceMemory ?? 8) <= 2 || !("createImageBitmap" in window);
}

/**
 * The opening: a packing bench by a window, with a customer's email on a clipboard. As the page scrolls the email comes toward the reader, and each line of it is
 * matched to the goods it asks for. Forward and back, at the reader's own speed. The film behind it is an extra: until it is here, or if it never comes, the same
 * scene plays over the still picture. Without scripts, movement or room, the email and the order it becomes are simply under the picture.
 */
export function Bench({ children, alt }: { children: React.ReactNode; alt: string }) {
  const run = useRef<HTMLDivElement | null>(null), pin = useRef<HTMLDivElement | null>(null), words = useRef<HTMLDivElement | null>(null), art = useRef<HTMLDivElement | null>(null), canvas = useRef<HTMLCanvasElement | null>(null);
  const story = useRef<HTMLDivElement | null>(null), place = useRef<HTMLDivElement | null>(null), mail = useRef<HTMLDivElement | null>(null), wires = useRef<SVGSVGElement | null>(null);
  const says = useRef<(HTMLLIElement | null)[]>([]), tags = useRef<(HTMLLIElement | null)[]>([]), said = useRef<(HTMLElement | null)[]>([]);
  const on = useSyncExternalStore(watchRoom, room, () => false);

  useEffect(() => {
    const outer = run.current, inner = pin.current, open = words.current, shot = art.current, sheet = canvas.current, paper = mail.current, spot = place.current, svg = wires.current, tale = story.current;
    const [first, second] = tags.current, [toTape, toBoxes] = svg?.querySelectorAll("path") ?? [], steps = says.current, phrases = said.current;
    if (!on || !outer || !inner || !open || !shot || !sheet || !paper || !spot || !svg || !tale || !first || !second || !toTape || !toBoxes) return;
    type Film = { to(p: number): void; rest(): void; close(): void };
    let goal = 0, now = -1, last = 0, frame = 0, film: Film | null = null, reel: keyof typeof REELS | null = null, drawn = false, gone = false, wanted = false, away = false, stale = true;
    let view: Frame = { left: 0, top: 0, width: 1, shot: SHOTS.wide }, rise = 0, upright = false, top = 0, size = { x: 0, y: 0, w: 1, h: 1 }, win = { w: 1, h: 1 }, from: { x: number; y: number }[] = [], label: { w: number; h: number }[] = [];

    /** Where everything is. Only looked at again when the window, the type or the words have changed. */
    const measure = () => {
      stale = false;
      upright = window.matchMedia(PORTRAIT).matches;
      // Upright, the email starts under the longest of the four steps, however its words break.
      tale.style.setProperty("--words", `${Math.max(...steps.map((el) => el?.offsetHeight ?? 0)) + 14}px`);
      win = { w: inner.offsetWidth, h: inner.offsetHeight };
      top = (document.querySelector<HTMLElement>(".site-header")?.offsetHeight ?? 60) + 12;
      view = { left: shot.offsetLeft, top: shot.offsetTop, width: shot.offsetWidth, shot: upright ? SHOTS.phone : SHOTS.wide };
      rise = Math.max(0, shot.offsetTop + shot.offsetHeight * (upright ? 1 - UNDER : 1) - win.h);
      size = { x: spot.offsetLeft, y: spot.offsetTop, w: spot.offsetWidth, h: spot.offsetHeight };
      paper.style.width = `${size.w}px`; paper.style.height = `${size.h}px`;
      label = [first, second].map((el) => ({ w: el.offsetWidth, h: el.offsetHeight }));
      // Where the lines leave the two phrases once the email is in its place: at the end of the words, or under them where the goods are below.
      from = phrases.map((el, k) => {
        let x = 0, y = 0;
        for (let n = el; n && n !== paper; n = n.offsetParent as HTMLElement | null) { x += n.offsetLeft; y += n.offsetTop; }
        const w = el?.offsetWidth ?? 0, h = el?.offsetHeight ?? 0;
        return upright && !k ? { x: size.x + x + w * 0.4, y: size.y + y + h } : { x: size.x + x + w + 5, y: size.y + y + h * 0.5 };
      });
      svg.setAttribute("viewBox", `0 0 ${win.w} ${win.h}`);
      // Turned on its side, a tablet needs the other film. The still picture has changed already.
      if (reel && reel !== (upright ? "phone" : "wide")) load();
    };

    /** Everything that depends on how far the reader is, from one number. */
    const show = (p: number) => {
      now = p;
      const { clock, share } = scene(p), t0 = drawn ? clock : 0, out = ease((p - 0.01) / 0.07), up = rise * ease(p / 0.12);
      open.style.opacity = String(1 - out);
      open.style.translate = `0 ${-out * (upright ? 0.75 : 2.5)}rem`;
      open.style.pointerEvents = out > 0.5 ? "none" : ""; // Seen or not, it stays in the page for the keyboard and for a screen reader, like the steps and the email.
      shot.style.translate = `0 ${-up}px`;
      const here = { ...view, top: view.top - up };
      sheet.style.visibility = p > 0 && drawn ? "visible" : "hidden"; // At the very top the sharper still is what people look at. The email is already printed on it.

      const lift = ease(within(p, LIFT));
      paper.style.opacity = p > 0 ? "1" : "0";
      paper.style.transform = matrix(lift === 1 ? [[size.x, size.y], [size.x + size.w, size.y], [size.x + size.w, size.y + size.h], [size.x, size.y + size.h]] : sheetAt(here, t0, lift, sheetToward(here, t0, size)), size.w, size.h);
      paper.style.setProperty("--off", Math.min(1, lift * 4).toFixed(3));
      paper.style.setProperty("--up", lift.toFixed(3));

      // The place on the page picks the step. The change itself takes its own short time, so wherever somebody stops there is a whole sentence to read.
      const step = STEPS.findLastIndex((s) => p >= s.from);
      steps.forEach((el, i) => el?.toggleAttribute("data-now", i === step));

      let below = 0;
      for (const [k, [tag, wire, when, at]] of ([[first, toTape, TAPE, here.shot.tape], [second, toBoxes, BOXES, here.shot.boxes]] as const).entries()) {
        const t = within(p, when), mark = ease(t / 0.4), line = ease((t - 0.2) / 0.55), there = ease((t - 0.6) / 0.4), end = seen(here, t0, at), a = from[k];
        phrases[k]?.style.setProperty("--mark", mark.toFixed(3));
        const { w: wide, h: high } = label[k], x = Math.min(win.w - wide - 12, Math.max(12, end.x - wide * 0.5)), y = Math.max(top, !k || !upright ? end.y - high : Math.min(end.y + 10, below - high - 8));
        if (!k) below = y; // On a small phone the second label stays above the first.
        tag.style.transform = `translate(${x.toFixed(1)}px, ${(y + (1 - there) * 14).toFixed(1)}px)`;
        tag.style.opacity = String(there);
        // Beside the email the line runs level and then onto the side of the label. Upright the goods are under it, so it goes down onto the top.
        const down = k ? Math.min(x + wide - 16, Math.max(x + 16, a.x + 30)) : x + wide * 0.5, mid = a.x + (x - a.x) * 0.5;
        wire.setAttribute("d", !upright ? `M${a.x} ${a.y} C${mid} ${a.y} ${mid} ${y + high / 2} ${x} ${y + high / 2}` : k ? `M${a.x} ${a.y} Q${down} ${a.y} ${down} ${y}` : `M${a.x} ${a.y} C${a.x} ${a.y + 40} ${down} ${y - 50} ${down} ${y}`);
        wire.style.strokeDashoffset = String(1 - line);
        wire.style.opacity = line > 0 ? "1" : "0";
      }
      for (const el of [second, toBoxes, phrases[1]]) el?.toggleAttribute("data-ok", p >= APPROVED);
      if (away) film?.rest(); else film?.to(share);
    };

    /** The picture runs after the page and catches up within a few frames, so one click of a wheel is a movement and not a jump. */
    const step = (t: number) => {
      const far = goal - now, dt = Math.min(64, t - last || 16);
      last = t;
      if (Math.abs(far) < 0.0006) { frame = 0; show(goal); return; }
      show(now + far * (1 - Math.exp(-dt / 85)));
      frame = requestAnimationFrame(step);
    };

    function load() {
      film?.close();
      film = null;
      drawn = false;
      reel = null;
      if (gone || !wanted || frugal()) return;
      const which = window.matchMedia(PORTRAIT).matches ? "phone" : "wide";
      reel = which;
      void import("@/lib/film/player").then(({ open: play }) => {
        if (gone || film || reel !== which) return;
        const mine: Film = play(sheet!, REELS[which], { ready: () => { if (film !== mine) return; drawn = true; show(now); }, lost: () => { if (film !== mine) return; film = null; drawn = false; show(now); } });
        film = mine;
        mine.to(scene(Math.max(0, now)).share);
      }, () => {});
    }

    const unfollow = follow({
      read: () => {
        if (stale) measure();
        const o = outer.getBoundingClientRect();
        away = o.bottom < 0;
        goal = progress(-o.top, o.height - win.h);
      },
      draw: () => {
        // A jump, the keyboard and the first look find the picture already there. So does somebody who is nowhere near it.
        if (now < 0 || !moves() || Math.abs(goal - now) > 0.4) { cancelAnimationFrame(frame); frame = 0; show(goal); }
        else if (!frame && goal !== now) { last = 0; frame = requestAnimationFrame(step); }
        else if (!frame) show(goal);
      },
    });
    const sizes = new ResizeObserver(() => { stale = true; ask(); });
    for (const el of [inner, first, second, ...steps]) if (el) sizes.observe(el);

    // The frames are fetched once the page has everything it needs for reading, or at the first sign that somebody is about to scroll.
    const start = () => { unhand(); if (!wanted) { wanted = true; load(); } };
    let timer = 0;
    const settle = () => { timer = window.setTimeout(start, 1200); };
    const unhand = () => { clearTimeout(timer); for (const e of ["wheel", "touchstart", "keydown", "scroll"]) window.removeEventListener(e, start); window.removeEventListener("load", settle); };
    for (const e of ["wheel", "touchstart", "keydown", "scroll"]) window.addEventListener(e, start, { passive: true });
    if (document.readyState === "complete") settle(); else window.addEventListener("load", settle);

    // A keyboard that comes back to the first buttons brings the first picture back with it. A press on one of them must not: the button would move away under the finger.
    const back = () => { if (now > 0.02 && document.documentElement.dataset.input === "keys") window.scrollTo({ top: outer.getBoundingClientRect().top + scrollY, behavior: "instant" }); };
    open.addEventListener("focusin", back);

    return () => {
      gone = true;
      unhand();
      unfollow();
      sizes.disconnect();
      cancelAnimationFrame(frame);
      film?.close();
      open.removeEventListener("focusin", back);
      for (const el of [open, shot, sheet, paper, tale, first, second, toTape, toBoxes, ...steps, ...phrases]) for (const a of ["style", "data-ok", "data-now"]) el?.removeAttribute(a);
    };
  }, [on]);

  return (
    <section className="bench light" data-tone="wall" data-on={on ? "" : undefined}>
      <div ref={run} className="bench-run">
        <div ref={pin} className="bench-pin">
          <div className="bench-open">
            <div ref={art} className="bench-art">
              <Picture crop="bench" phone="bench_phone" narrow={PORTRAIT} sizes="max(100vw, 170svh)" phoneSizes="max(100vw, 56svh)" alt={alt} first />
              <canvas ref={canvas} aria-hidden="true" />
            </div>
            <div ref={words} className="bench-words">{children}</div>
          </div>
          <div ref={story} className="bench-story">
            <div ref={place} className="bench-place" aria-hidden="true" />
            <div ref={mail} className="bench-mail">
              <p className="bench-head"><span>From</span> {packaging.from}</p>
              <p className="bench-head"><span>Subject</span> PO <b>{packaging.po}</b></p>
              <p className="bench-text">Please send <br /><mark ref={(el) => { said.current[1] = el; }} data-ask="">{bundle.phrase}</mark> <br />and <mark ref={(el) => { said.current[0] = el; }}>{tape.phrase}</mark>.</p>
              <p className="bench-head">{packaging.from}</p>
            </div>
            <ol className="bench-says">
              {STEPS.map((s, i) => (
                <li key={s.say} ref={(el) => { says.current[i] = el; }}>
                  <h2 className="bench-say">{s.say}</h2>
                  <p className="bench-tell">{s.tell}</p>
                </li>
              ))}
            </ol>
            <svg ref={wires} className="bench-wires" aria-hidden="true"><path pathLength="1" /><path pathLength="1" data-ask="" /></svg>
            <ul className="bench-tags" aria-label="The order BetterDesk prepares">
              <li ref={(el) => { tags.current[0] = el; }} className="bench-tag">
                <b translate="no">{tape.code}</b>
                <span className="num">{tape.qty} cases</span>
                <span className="num bench-sum">{usd(tape.qty * tape.unitCents)}</span>
                <i>Matched</i>
              </li>
              <li ref={(el) => { tags.current[1] = el; }} className="bench-tag" data-ask="">
                <b translate="no">{bundle.code}</b>
                <span className="num">{bundle.qty} bundles of {bundle.perBundle}</span>
                <span className="num bench-sum">{usd((bundle.qty ?? 0) * bundle.unitCents)}</span>
                <i><span>Needs your OK</span><span aria-hidden="true">Approved</span></i>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
