"use client";

import { useEffect, useRef, useState } from "react";
import { Picture, type CropName } from "./Picture";
import { SAMPLES, whole } from "@/lib/demo/fixtures";
import { follow, progress } from "@/lib/scroll";
import { usd } from "@/lib/pricing";

const d = SAMPLES.nursery;
const [lavender, boxwood, fescue] = d.lines;

/** Dana's email in three parts. Each part starts where the one before it ends. */
const BEATS: { words: string[]; crop: CropName; alt: string; lines: typeof d.lines }[] = [
  { words: [`${lavender.qty} ${lavender.phrase}`], crop: "lav12", alt: "Twelve pots of lavender in flower.", lines: [lavender] },
  { words: [`${boxwood.qty} ${boxwood.phrase}`, `${fescue.qty} ${fescue.phrase}`], crop: "shrubs", alt: "Six round boxwoods and twenty small pots of blue fescue grass.", lines: [boxwood, fescue] },
  { words: [d.maple.phrase], crop: "both", alt: "Two red Japanese maples: a smaller one in a black pot, a larger one in a wooden box.", lines: [] },
];
const cuts = BEATS.flatMap((b, i) => b.words.map((words) => ({ words, i, at: d.email.indexOf(words) })));
/** Where each part ends. The question mark after the last one belongs to it, so it never starts a line by itself. */
const ends = cuts.map((c) => c.at + c.words.length + (c.i === 2 ? 1 : 0));

/**
 * One email becoming one prepared order. On a wide window it stays in place for a short stretch while the page scrolls, and the
 * step follows the scroll position both ways. Everywhere else, and without scripts, the three steps are simply one after the other.
 */
export function Story() {
  const run = useRef<HTMLDivElement | null>(null);
  const pin = useRef<HTMLDivElement | null>(null);
  /** null: not pinned, so every step is shown. */
  const [step, setStep] = useState<number | null>(null);

  useEffect(() => {
    let next: number | null = null;
    return follow({
      read: () => {
        const outer = run.current, inner = pin.current;
        if (!outer || !inner) return;
        // The style sheet decides whether the block is pinned. Asking it means the step and the pin can never disagree.
        if (getComputedStyle(inner).position !== "sticky") { next = null; return; }
        const o = outer.getBoundingClientRect(), travel = o.height - inner.offsetHeight;
        next = Math.min(BEATS.length - 1, Math.floor(progress(-o.top + inner.offsetHeight * 0.12, travel) * BEATS.length));
      },
      draw: () => setStep(next),
    });
  }, []);

  const state = (i: number) => (step === null ? undefined : i === step ? "now" : i < step ? "done" : "next");
  return (
    <div ref={run} className="story-run" data-step={step ?? "all"}>
      <div ref={pin} className="story-pin">
        <div className="frame story-in">
          <div className="story-letter">
            <p className="soft">{d.from}, by email</p>
            <blockquote className="story-mail">
              {cuts.map((c, k) => {
                const from = k ? ends[k - 1] : 0;
                return (
                  <span key={c.words}>
                    {d.email.slice(from, c.at)}
                    <span className={c.i === 2 ? "part-end" : undefined}><span className="part" data-ask={c.i === 2 ? "" : undefined} data-state={state(c.i)}>
                      {whole(c.words).replace(/^(\d+) /, "$1\u00a0")}
                      {c.i === 2 && (
                        <svg className="stroke" viewBox="0 0 300 13" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round">
                          <path pathLength={1} d="M2 4.5C38 11 96 11.6 158 8.4 210 5.7 262 5.2 298 7.6" />
                        </svg>
                      )}
                    </span>{d.email.slice(c.at + c.words.length, ends[k])}</span>
                  </span>
                );
              })}
              {d.email.slice(ends[ends.length - 1])}
            </blockquote>
            <a href="#demo" className="more story-skip"><span>Skip to the question</span><svg viewBox="0 0 11 6" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M1 1l4.5 4L10 1" /></svg></a>
          </div>
          <ol className="story-steps">
            {BEATS.map((b, i) => (
              <li key={b.crop} className="story-step" data-state={state(i)}>
                <div className="story-shot"><Picture crop={b.crop} sizes="(min-width: 64rem) 40rem, (min-width: 40rem) 34rem, 92vw" alt={b.alt} /></div>
                {b.lines.map((l) => (
                  <div key={l.code} className="story-line">
                    <p><b className="num" translate="no">{l.code}</b> <span>{whole(l.name)}</span></p>
                    <p className="num"><span className="soft">{l.qty} × {usd(l.unitCents)} =</span> <b>{usd(l.qty * l.unitCents)}</b></p>
                  </div>
                ))}
                {!b.lines.length && (
                  <div className="story-line" data-ask="">
                    <p><b>Two sizes match.</b> <span>BetterDesk stops and asks.</span></p>
                  </div>
                )}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
