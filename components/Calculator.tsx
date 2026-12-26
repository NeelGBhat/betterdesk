"use client";

import Link from "next/link";
import { useEffect, useEffectEvent, useId, useRef, useState } from "react";
import { track } from "@/lib/analytics";
import { advice, CALC_DEFAULTS, CALC_FIELDS, calculate, feeText, hoursText, money, setupText, type CalcInputs, type CalcKey, type CalcResult } from "@/lib/calculator";
import { ESTIMATE_NOTE, STARTING_NOTE, TIME_NOTE } from "@/lib/estimate";
import { PRICING, usd } from "@/lib/pricing";
import { contactAbout } from "@/lib/topics";

const first = calculate(CALC_DEFAULTS);
const BEGIN = { n: 0, was: null, now: first.ok ? first.result : null, says: "" };

type Props = { /** Each page asks it in its own words. */ title: string; lead?: React.ReactNode; foot?: React.ReactNode; /** Told what is in the boxes, so a longer estimate can start from the same orders. */ onInputs?: (inputs: CalcInputs) => void };

export function Calculator({ title, lead, foot, onInputs }: Props) {
  const [inputs, setInputs] = useState<CalcInputs>(CALC_DEFAULTS);
  const [said, setSaid] = useState("");
  const [edited, setEdited] = useState(false);
  /** False while someone is still typing. Errors and advice wait for a pause, and changed results are marked once, after it. */
  const [paused, setPaused] = useState(true);
  const [mark, setMark] = useState<{ n: number; was: CalcResult | null; now: CalcResult | null; says: string }>(BEGIN);
  const used = useRef(false);
  const uid = useId();
  const out = calculate(inputs);

  const tell = useEffectEvent(() => onInputs?.(inputs));
  useEffect(() => tell(), [inputs]);

  // Announce the result once the visitor pauses, not on every keystroke.
  const summary = !out.ok ? FIX
    : `${hoursText(out.result.timeBack)} hours saved each month. ${out.result.afterFee === null ? "Above 1,000 orders a month we agree on a new price." : `${money(out.result.afterFee)} a month after the fee, before setup.`}`;
  useEffect(() => {
    if (!edited) return;
    const t = setTimeout(() => setSaid(summary), 900);
    return () => clearTimeout(t);
  }, [summary, edited]);

  function rest() {
    if (paused) return;
    setPaused(true);
    setMark((m) => ({ ...m, n: m.n + 1, was: m.now, now: r }));
  }

  useEffect(() => {
    if (paused) return;
    const t = setTimeout(rest, 700);
    return () => clearTimeout(t);
  });

  function change(key: CalcKey, value: string) {
    const next = { ...inputs, [key]: value.slice(0, 12) };
    setEdited(true);
    setPaused(false);
    setMark((m) => ({ ...m, says }));
    setInputs(next);
    // The event fires once, on the first change that leaves a valid set of numbers.
    if (!used.current && next[key] !== inputs[key] && calculate(next).ok) {
      used.current = true;
      track("calculator_used");
    }
  }

  // A number typed before the scripts were ready is on the page but not in the sums yet.
  const sheet = useRef<HTMLDivElement | null>(null);
  const early = useEffectEvent(() => {
    const boxes = [...(sheet.current?.querySelectorAll("input") ?? [])];
    const typed = CALC_FIELDS.filter((f, i) => boxes[i] && boxes[i].value !== inputs[f.key]).map((f) => [f.key, boxes[CALC_FIELDS.indexOf(f)].value.slice(0, 12)]);
    if (!typed.length) return;
    setEdited(true);
    setInputs({ ...inputs, ...Object.fromEntries(typed) });
  });
  useEffect(() => early(), []);

  const isDefault = CALC_FIELDS.every((f) => inputs[f.key] === CALC_DEFAULTS[f.key]);
  const r = out.ok ? out.result : null;
  const judged = r ? advice(r) : FIX;
  const says = paused ? judged : mark.says;
  /** Marks a result that ended up different once the typing stopped. */
  const moved = (k: keyof CalcResult) => (paused && r && mark.n > 0 && mark.was?.[k] !== r[k] ? mark.n : 0);
  const over = r?.overIncludedVolume ?? false;
  return (
    <section id="calculator" aria-labelledby={`${uid}-t`} className="scroll-mt-16">
      <div className="head-copy" data-reveal="rise">
        <h2 id={`${uid}-t`} className="h2">{title}</h2>
        {lead && <div className="lead mt-4 max-w-[40rem]">{lead}</div>}
        <noscript><p className="hint mt-3">Turn on JavaScript to use your own numbers. The results shown are for the starting numbers only.</p></noscript>
      </div>

      <div className="calc mt-8 md:mt-10">
        <div>
          <h3 className="cell-name">Your orders</h3>
          <p className="soft mt-1">We’ve filled in some numbers to start from. Change them to yours. For the share saved, count only what’s left after checking and corrections.</p>
          <div ref={sheet} className="mt-3">
            {CALC_FIELDS.map((f) => {
              const err = out.ok || !paused ? undefined : out.errors[f.key];
              return (
                <div key={f.key} className="sheet-row">
                  <div>
                    <label htmlFor={`${uid}-${f.key}`} className="block">
                      {f.label} <span className="sr-only">({f.unit})</span>
                    </label>
                    {err && <p id={`${uid}-${f.key}-e`} className="err">{err}</p>}
                  </div>
                  <div className="sheet-input" data-unit={f.key === "hourly" || f.key === "share" ? f.key : undefined}>
                    <input
                      id={`${uid}-${f.key}`}
                      className="input num"
                      inputMode="decimal"
                      autoComplete="off"
                      value={inputs[f.key]}
                      aria-invalid={err ? true : undefined}
                      aria-describedby={err ? `${uid}-${f.key}-e` : undefined}
                      onChange={(e) => change(f.key, e.target.value)}
                      onBlur={rest}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <button type="button" className="link mt-2 min-h-11 cursor-pointer aria-disabled:cursor-default aria-disabled:text-soft aria-disabled:no-underline" aria-disabled={isDefault} onClick={() => { if (isDefault) return; setInputs(CALC_DEFAULTS); setEdited(false); setPaused(true); setMark(BEGIN); setSaid("Back to the starting numbers."); }}>
            Reset to starting numbers
          </button>
        </div>

        <div className="dark flex flex-col">
          <h3 className="cell-name">Order entry</h3>
          <dl data-testid="calc-result" className="results">
            <div>
              <dt>Estimated time saved each month</dt>
              <dd key={`t${moved("timeBack")}`} className={`num ${moved("timeBack") ? "changed" : ""}`} data-long={r && r.timeBack >= 1e5 ? "" : undefined} data-testid="calc-time">{r ? <>{hoursText(r.timeBack)} <small>{hoursText(r.timeBack) === "1" ? "hour" : "hours"}</small></> : <None />}</dd>
            </div>
            {!over && (
              <div>
                <dt>Estimated monthly value after the {usd(PRICING.monthlyCents, { whole: true })} fee</dt>
                <dd key={`v${moved("afterFee")}`} className={`num ${moved("afterFee") ? "changed" : ""}`} data-long={r && Math.abs(r.afterFee ?? 0) >= 1e5 ? "" : undefined} data-testid="calc-after">{r && r.afterFee !== null ? (Math.abs(r.afterFee) >= 1e5 ? money(r.afterFee).slice(0, -3) : money(r.afterFee)) : <None />}</dd>
                <dd className="soft">Before the one-time setup fee.</dd>
              </div>
            )}
          </dl>
          {over && (
            <div className="calc-over" data-testid="calc-over">
              <p><b>That is more than {PRICING.includedOrdersPerMonth.toLocaleString("en-US")} orders a month.</b> Above that we agree on a new price, so there is no after-fee number to show you here.</p>
              <p className="mt-2"><Link className="link inline-flex min-h-11 items-center" href={contactAbout({ services: ["orders"], volume: true })}>Talk to us about your volume</Link></p>
            </div>
          )}
          {/* One reserved place for both sentences, so the lines below stay put while somebody types. */}
          {!over && (
            <div className="calc-talk">
              {says && <p className="font-semibold text-ask" data-testid="calc-says">{says}</p>}
              {/* With too few orders to count on, a month for setup would say the opposite of the sentence above it. */}
              {(says === "" || !r || r.monthsToCover === null) && <p data-testid="calc-cover">{r ? setupText(r) : "–"}</p>}
            </div>
          )}
          <details className="fold matched mt-6 border-b border-rule">
            <summary>How we got there {chevron}</summary>
            <dl>
              <Out label="Orders a month" value={r && r.ordersPerMonth.toLocaleString("en-US", { maximumFractionDigits: 1 })} mark={moved("ordersPerMonth")} />
              <Out label="Hours of entry now" value={r && hoursText(r.hours)} mark={moved("hours")} />
              <Out label="Hours still spent checking" value={r && hoursText(r.remaining)} mark={moved("remaining")} />
              <Out label="What entry costs now" value={r && money(r.currentCost)} mark={moved("currentCost")} />
              <Out label="Value of the time saved" value={r && money(r.saved)} mark={moved("saved")} />
              {!over && <Out label="Our monthly fee" value={`−${usd(PRICING.monthlyCents)}`} />}
              {!over && <Out label="Left after the fee" value={r && r.afterFee !== null ? money(r.afterFee) : null} mark={moved("afterFee")} />}
            </dl>
            {r && !over && feeText(r) && <p className="soft border-t border-rule py-4" data-testid="calc-hours">{feeText(r)}</p>}
          </details>
          <p className="soft small mt-auto pt-5">
            {isDefault && <>{STARTING_NOTE} </>}{ESTIMATE_NOTE} {TIME_NOTE}
          </p>
        </div>
      </div>
      {foot && <div className="mt-6">{foot}</div>}
      <p className="sr-only" role="status" aria-live="polite">{said}</p>
    </section>
  );
}

const FIX = "Fix the marked numbers to see a result.";
const chevron = <svg viewBox="0 0 14 14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 5 7 9.5 11.5 5" /></svg>;

const None = () => <><span aria-hidden="true">–</span><span className="sr-only">No result yet</span></>;

/** One result, at the right-hand measure. Without a valid set of numbers there is no result, only its place. */
function Out({ label, value, mark = 0 }: { label: string; value: string | null; mark?: number }) {
  return (
    <div className="sheet-out">
      <dt>{label}</dt>
      <dd key={mark} className={`num font-semibold whitespace-nowrap ${mark ? "changed" : ""}`}>{value ?? <None />}</dd>
    </div>
  );
}
