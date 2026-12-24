"use client";

import { useEffect, useId, useRef, useState } from "react";
import { track } from "@/lib/analytics";
import { CALC_DEFAULTS, CALC_FIELDS, calculate, hoursText, money, type CalcInputs, type CalcKey } from "@/lib/calculator";
import { PRICING, usd } from "@/lib/pricing";

export function Calculator({ headingLevel = 2 }: { headingLevel?: 2 | 3 }) {
  const [inputs, setInputs] = useState<CalcInputs>(CALC_DEFAULTS);
  const [said, setSaid] = useState("");
  const used = useRef(false);
  const uid = useId();
  const H = `h${headingLevel}` as "h2" | "h3";
  const out = calculate(inputs);

  // Announce the result once the visitor pauses, not on every keystroke.
  const summary = out.ok ? `After the fee: ${money(out.result.afterFee)} a month.` : "Fix the marked fields to see a result.";
  const touched = useRef(false);
  useEffect(() => {
    if (!touched.current) return;
    const t = setTimeout(() => setSaid(summary), 900);
    return () => clearTimeout(t);
  }, [summary]);

  function change(key: CalcKey, value: string) {
    const next = { ...inputs, [key]: value.slice(0, 12) };
    touched.current = true;
    setInputs(next);
    // The event fires once, on the first change that leaves a valid set of numbers.
    if (!used.current && next[key] !== inputs[key] && calculate(next).ok) {
      used.current = true;
      track("calculator_used");
    }
  }

  const isDefault = CALC_FIELDS.every((f) => inputs[f.key] === CALC_DEFAULTS[f.key]);

  return (
    <section id="calculator" aria-labelledby={`${uid}-t`} className="sheet scroll-mt-6 overflow-hidden">
      <div className="grid lg:grid-cols-2">
        <div className="px-4 py-6 sm:px-6">
          <H id={`${uid}-t`} className="h2">What could it save?</H>
          <p className="soft mt-2">These starting numbers are assumptions. Change them to match your order desk.</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {CALC_FIELDS.map((f) => {
              const err = out.ok ? undefined : out.errors[f.key];
              return (
                <div key={f.key} className={f.key === "share" ? "sm:col-span-2" : ""}>
                  <label htmlFor={`${uid}-${f.key}`} className="field-label">
                    {f.label} <span className="soft font-normal">({f.unit})</span>
                  </label>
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
                  {err && <p id={`${uid}-${f.key}-e`} className="err">{err}</p>}
                </div>
              );
            })}
          </div>
          <button type="button" className="btn btn-quiet btn-small mt-5" disabled={isDefault} onClick={() => { setInputs(CALC_DEFAULTS); setSaid("Reset to the starting numbers."); }}>
            Reset to starting numbers
          </button>
        </div>

        <div className="border-t border-rule bg-paper px-4 py-6 sm:px-6 lg:border-l lg:border-t-0">
          <p className="soft text-sm font-semibold uppercase tracking-wide">Each month</p>
          {out.ok ? (
            <>
              <dl className="mt-3" data-testid="calc-result">
                <Row label="Hours spent typing orders" value={`${hoursText(out.result.hours)} hours`} />
                <Row label="What that time costs now" value={money(out.result.currentCost)} />
                <Row label="Time value saved" value={money(out.result.saved)} />
                <Row label="BetterDesk monthly service" value={`−${usd(PRICING.monthlyCents)}`} />
                <div className="mt-2 flex items-baseline justify-between gap-4 border-t-2 border-ink pt-3">
                  <dt className="text-lg font-bold">After the fee</dt>
                  <dd className="num text-2xl font-bold" data-testid="calc-after">{money(out.result.afterFee)}</dd>
                </div>
              </dl>
              {out.result.afterFee < 0 && (
                <p className="flag mt-4 rounded-md p-3 font-semibold text-check-ink">At this volume, BetterDesk probably isn&apos;t worth it yet.</p>
              )}
              {out.result.overIncludedVolume && (
                <p className="flag mt-4 rounded-md p-3 text-check-ink" data-testid="calc-over">
                  That is more than 1,000 orders a month. The $400 here only illustrates the math. Above 1,000 orders a new price has to be agreed, so this is not a quote.
                </p>
              )}
            </>
          ) : (
            <p className="mt-3 font-semibold" data-testid="calc-invalid">Fix the marked fields to see a result.</p>
          )}
          <p className="mt-4 font-semibold">This is an estimate using your numbers, not a promise.</p>
          <p className="soft mt-2 text-[0.95rem]">
            Saved time only becomes saved money if you avoid overtime, delay a hire or use the time for something valuable. Setup is a separate one-time fee.
          </p>
        </div>
      </div>
      <p className="sr-only" role="status" aria-live="polite">{said}</p>
    </section>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-rule py-2">
      <dt>{label}</dt>
      <dd className="num whitespace-nowrap font-semibold">{value}</dd>
    </div>
  );
}
