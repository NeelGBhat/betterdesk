"use client";

import { useId, useRef, useState } from "react";
import { UNTOUCHED } from "@/lib/services";

export type Answer<Id extends string> = { id: Id; label: string; /** What a screen reader hears when it is picked. */ said: string; show: React.ReactNode };

/** One customer, one question, one answer at a time. Nothing is picked beforehand, and until something is, the example says what it is waiting for. */
export function AskOne<Id extends string>({ from, email, question, why, legend, answers, waiting, name }: { from: string; email: string; question: string; why: React.ReactNode; legend: string; answers: readonly Answer<Id>[]; waiting: React.ReactNode; name: string }) {
  const [pick, setPick] = useState<Id | null>(null);
  const [said, setSaid] = useState("");
  const uid = useId(), set = useRef<HTMLFieldSetElement | null>(null);
  const choose = (a: Answer<Id>) => { setPick(a.id); setSaid(a.said); };
  return (
    <section aria-labelledby={`${uid}-q`} className="order example" data-testid={name}>
      <div className="order-bar"><p className="example-name">{from}</p><p className="order-label">Example with made-up data.</p></div>
      <div className="order-body">
        <div className="order-ask">
          <p className="letter letter-large !mt-0">“{email}”</p>
          <div className="check">
            <h3 id={`${uid}-q`} className="check-q">{question}</h3>
            <div className="mb-4">{why}</div>
            <fieldset ref={set}>
              <legend className="font-semibold">{legend}</legend>
              <div className="picks picks-one mt-3">
                {answers.map((a) => <label key={a.id} className="pick"><input type="radio" autoComplete="off" name={`${uid}-a`} value={a.id} checked={pick === a.id} onChange={() => choose(a)} /><span>{a.label}</span></label>)}
              </div>
            </fieldset>
          </div>
        </div>
        <div className="order-ready"><div data-testid={`${name}-result`}>{answers.find((a) => a.id === pick)?.show ?? waiting}</div></div>
      </div>
      <div className="example-foot">
        <p className="soft">{UNTOUCHED}</p>
        {pick && <button type="button" className="link again" onClick={() => { setPick(null); setSaid("Started this example again."); set.current?.querySelector("input")?.focus({ preventScroll: true }); }}>Start again</button>}
      </div>
      <p className="sr-only" role="status" aria-live="polite">{said}</p>
    </section>
  );
}
