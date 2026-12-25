"use client";

import { useEffect, useRef, useState } from "react";
import { Picture, type CropName } from "./Picture";
import { SAMPLES, whole } from "@/lib/demo/fixtures";
import { usd } from "@/lib/pricing";

const d = SAMPLES.nursery;
const SHOTS: { crop: CropName; alt: string }[] = [
  { crop: "lav12", alt: "Twelve pots of lavender in flower." },
  { crop: "box6", alt: "Six round boxwoods in larger pots." },
  { crop: "fes20", alt: "Twenty small pots of blue fescue grass." },
  { crop: "maples", alt: "Two red Japanese maples: one in a black pot, a larger one in a wooden box." },
];

/** Dana's email in four parts, each with the words before it. */
const said = [...d.lines.map((l) => `${l.qty} ${l.phrase}`), `one of ${d.maple.phrase}`];
const parts = said.map((words, i) => {
  const from = i ? d.email.indexOf(said[i - 1]) + said[i - 1].length : 0;
  const at = d.email.indexOf(words);
  return { before: d.email.slice(from, at), words };
});
const last = said[said.length - 1];
const rest = d.email.slice(d.email.indexOf(last) + last.length);

/**
 * One email, read line by line. With movement allowed it stays in place while the page scrolls and the step follows the
 * scroll position, in both directions. Without scripts, with less movement or on a very short window it is a plain list.
 */
export function Story() {
  const run = useRef<HTMLDivElement | null>(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const el = run.current;
    if (!el) return;
    let frame = 0;
    const read = () => {
      frame = 0;
      const r = el.getBoundingClientRect(), length = r.height - innerHeight;
      if (length <= innerHeight) return; // The plain list.
      const at = Math.min(0.999, Math.max(0, -r.top / length));
      setStep(Math.floor(at * SHOTS.length));
    };
    const ask = () => { frame ||= requestAnimationFrame(read); };
    ask();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", ask); window.removeEventListener("resize", ask); };
  }, []);

  return (
    <div ref={run} className="story-run" data-step={step}>
      <div className="story-pin">
        <div className="frame story-in">
          <div>
            <p className="soft mb-2 max-[56rem]:text-[0.9375rem] md:mb-3">An email from {d.from}</p>
            <p className="story-mail">
              {parts.map((p, i) => (
                <span key={p.words}>
                  {p.before}
                  <span className="part" data-ask={i === 3 ? "" : undefined} data-on={i === step ? "" : undefined} data-was={i < step ? "" : undefined}>{whole(p.words).replace(/^(\d+) /, "$1\u00a0")}</span>
                </span>
              ))}
              {rest}
            </p>
          </div>
          <ol className="story-steps">
            {SHOTS.map((s, i) => {
              const line = d.lines[i];
              return (
                <li key={s.crop} className="story-step" data-on={i === step ? "" : undefined} data-ask={line ? undefined : ""}>
                  <div className="story-shot"><Picture crop={s.crop} sizes="(min-width: 56rem) 38rem, 92vw" alt={s.alt} /></div>
                  <div className="story-line">
                    {line ? (
                      <>
                        <p className="code num" translate="no">{line.code}</p>
                        <p>{whole(line.name)}</p>
                        <p className="soft num">{line.qty} × {usd(line.unitCents)} = {usd(line.qty * line.unitCents)}</p>
                      </>
                    ) : (
                      <>
                        <p className="code">Which one is “big”?</p>
                        <p>15 gallon or 24-inch box. Both are on the list.</p>
                        <p className="soft">BetterDesk stops here and asks your team.</p>
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </div>
  );
}
