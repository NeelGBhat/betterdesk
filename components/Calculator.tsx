"use client";

import { useEffect, useId, useRef, useState } from "react";
import { track } from "@/lib/analytics";
import { CALC_DEFAULTS, CALC_FIELDS, calculate, hoursText, money, type CalcInputs, type CalcKey } from "@/lib/calculator";
import { PRICING, usd } from "@/lib/pricing";

const UNIT: Record<CalcKey, string> = { orders: "orders", minutes: "minutes", days: "days", hourly: "dollars", share: "percent" };

export function Calculator() {
  const [inputs, setInputs] = useState<CalcInputs>(CALC_DEFAULTS);
  const [said, setSaid] = useState("");
  const [edited, setEdited] = useState(false);
  const used = useRef(false);
  const uid = useId();
  const out = calculate(inputs);

  // Announce the result once the visitor pauses, not on every keystroke.
  const summary = out.ok ? `After the fee: ${money(out.result.afterFee)} a month.` : "Fix the marked numbers to see a result.";
  useEffect(() => {
    if (!edited) return;
    const t = setTimeout(() => setSaid(summary), 900);
    return () => clearTimeout(t);
  }, [summary, edited]);

  function change(key: CalcKey, value: string) {
    const next = { ...inputs, [key]: value.slice(0, 12) };
    setEdited(true);
    setInputs(next);
    // The event fires once, on the first change that leaves a valid set of numbers.
    if (!used.current && next[key] !== inputs[key] && calculate(next).ok) {
      used.current = true;
      track("calculator_used");
    }
  }

  const isDefault = CALC_FIELDS.every((f) => inputs[f.key] === CALC_DEFAULTS[f.key]);
  const r = out.ok ? out.result : null;

  return (
    <section id="calculator" aria-labelledby={`${uid}-t`} className="split scroll-mt-10">
      <div>
        <h2 id={`${uid}-t`} className="h2">What could it save?</h2>
        <p className="lede mt-5 max-w-[26rem]">These starting numbers are assumptions. Change them to match your order desk.</p>
        <p className="mt-8 max-w-[26rem] font-semibold">This is an estimate using your numbers, not a promise.</p>
        <p className="soft mt-2 max-w-[26rem]">
          Saved time only becomes saved money if you avoid overtime, delay a hire or use the time for something valuable. Setup is a separate one-time fee.
        </p>
      </div>

      <div className="paper px-5 pb-6 pt-4 sm:px-9 sm:pb-8 sm:pt-6">
        <div>
          {CALC_FIELDS.map((f) => {
            const err = out.ok ? undefined : out.errors[f.key];
            return (
              <div key={f.key} className="sheet-row">
                <label htmlFor={`${uid}-${f.key}`} className="font-medium">
                  {f.label} <span className="sr-only">({f.unit})</span>
                  {(f.key === "hourly" || f.key === "share") && <span className="unit sm:hidden" aria-hidden="true">{UNIT[f.key]}</span>}
                </label>
                <span className="unit max-sm:!hidden" aria-hidden="true">{UNIT[f.key]}</span>
                <div className="sheet-input">
                  <input
                    id={`${uid}-${f.key}`}
                    className="input num"
                    inputMode="decimal"
                    autoComplete="off"
                    value={inputs[f.key]}
                    aria-invalid={err ? true : undefined}
                    aria-describedby={err ? `${uid}-${f.key}-e` : undefined}
                    onChange={(e) => change(f.key, e.target.value)}
                  />
                </div>
                {err && <p id={`${uid}-${f.key}-e`} className="err col-span-full !mt-0 text-right">{err}</p>}
              </div>
            );
          })}
        </div>

        <div className="mt-3 border-t-[1.5px] border-ink pt-3">
          <div className="flex flex-wrap items-center justify-between gap-x-4">
            <h3 className="h3">Each month</h3>
            <button type="button" className="link min-h-11 disabled:cursor-default disabled:text-soft disabled:no-underline" disabled={isDefault} onClick={() => { setInputs(CALC_DEFAULTS); setEdited(false); setSaid("Back to the starting numbers."); }}>
              Reset to starting numbers
            </button>
          </div>
          {r ? (
            <dl data-testid="calc-result">
              <Out label="Hours spent typing orders" value={hoursText(r.hours)} after=" hours" edited={edited} />
              <Out label="What that time costs now" value={money(r.currentCost)} edited={edited} />
              <Out label="Time value saved" value={money(r.saved)} edited={edited} />
              <Out label="BetterDesk monthly service" value={`−${usd(PRICING.monthlyCents)}`} />
              <div className="sheet-net">
                <dt className="h3">After the fee</dt>
                <dd className="num" data-testid="calc-after">{money(r.afterFee)}</dd>
              </div>
            </dl>
          ) : (
            <p className="py-6 font-semibold" data-testid="calc-invalid">Fix the marked numbers to see a result.</p>
          )}
          {r && r.afterFee < 0 && <p className="mt-3 font-semibold">At this volume, BetterDesk probably isn&apos;t worth it yet.</p>}
          {r?.overIncludedVolume && (
            <p className="note-flag mt-4" data-testid="calc-over">
              <strong className="font-semibold">That is more than 1,000 orders a month.</strong> The $400 here only illustrates the math. Above 1,000 orders a new price has to be agreed, so this is not a quote.
            </p>
          )}
        </div>
      </div>
      <p className="sr-only" role="status" aria-live="polite">{said}</p>
    </section>
  );
}

/** One result. The decimal points line up down the column. */
function Out({ label, value, after = "", edited = false }: { label: string; value: string; after?: string; edited?: boolean }) {
  const [whole, part] = value.split(".");
  return (
    <div className="sheet-out">
      <dt>{label}</dt>
      <dd key={value} className={`num font-semibold ${edited ? "changed" : ""}`}>
        <span className="amount"><span>{whole}</span><span>{part ? `.${part}` : ""}</span></span>
        {after && <span className="sr-only">{after}</span>}
      </dd>
    </div>
  );
}
