"use client";

import { useEffect, useEffectEvent, useId, useRef, useState } from "react";
import { track } from "@/lib/analytics";
import { CALC_DEFAULTS, CALC_FIELDS, calculate, hoursText, money, type CalcInputs, type CalcKey, type CalcResult } from "@/lib/calculator";
import { PRICING, usd } from "@/lib/pricing";

const first = calculate(CALC_DEFAULTS);
const BEGIN = { n: 0, was: null, now: first.ok ? first.result : null, says: "" };

export function Calculator() {
  const [inputs, setInputs] = useState<CalcInputs>(CALC_DEFAULTS);
  const [said, setSaid] = useState("");
  const [edited, setEdited] = useState(false);
  /** False while someone is still typing. Errors and advice wait for a pause, and changed results are marked once, after it. */
  const [paused, setPaused] = useState(true);
  const [mark, setMark] = useState<{ n: number; was: CalcResult | null; now: CalcResult | null; says: string }>(BEGIN);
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
  const judged = !r ? "Fix the marked numbers to see a result."
    : r.afterFee < 0 || r.ordersPerDay < 10 ? "At these numbers, BetterDesk probably isn’t worth it." : "";
  const says = paused ? judged : mark.says;
  /** Marks a result that ended up different once the typing stopped. */
  const moved = (k: keyof CalcResult) => (paused && r && mark.n > 0 && mark.was?.[k] !== r[k] ? mark.n : 0);

  const cover = r?.monthsToCover ?? null;
  return (
    <section id="calculator" aria-labelledby={`${uid}-t`} className="scroll-mt-16">
      <div className="head-copy" data-reveal="rise">
        <h2 id={`${uid}-t`} className="h2">What could it save you? <span className="quiet">Use your own numbers.</span></h2>
        <noscript><p className="hint mt-3">Turn on JavaScript to use your own numbers. The results shown are for the starting numbers only.</p></noscript>
      </div>

      <div className="calc mt-10 md:mt-14">
        <div>
          <p className="soft">These starting numbers are our guesses. Change them to match your order desk.</p>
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
          <dl data-testid="calc-result">
            <div className="sheet-net pb-7">
              <dt className="lead text-balance">Time saved each month, minus our fee</dt>
              <dd key={moved("afterFee")} className={`num mt-1 ${moved("afterFee") ? "changed" : ""}`} data-long={r && Math.abs(r.afterFee) >= 1e5 ? "" : undefined} data-testid="calc-after">{r ? (Math.abs(r.afterFee) >= 1e5 ? money(r.afterFee).slice(0, -3) : money(r.afterFee)) : <None />}</dd>
            </div>
            <Out label="Hours spent typing orders" value={r && hoursText(r.hours)} after=" hours" mark={moved("hours")} />
            <Out label="What that time costs now" value={r && money(r.currentCost)} mark={moved("currentCost")} />
            <Out label="Value of the time saved" value={r && money(r.saved)} mark={moved("saved")} />
            <Out label="BetterDesk monthly service" value={`−${usd(PRICING.monthlyCents)}`} />
          </dl>
          <p className="border-t border-rule py-4 font-semibold" data-testid="calc-cover">
            {!r ? "–" : cover && cover > 36 ? `At these numbers, the ${usd(PRICING.setupCents, { whole: true })} setup takes more than three years to cover.` : cover ? `At these numbers, the ${usd(PRICING.setupCents, { whole: true })} setup is covered in about ${cover} ${cover === 1 ? "month" : "months"}.` : "At these numbers, the setup fee is never covered."}
          </p>
          {says && <p className="font-semibold text-ask" data-testid="calc-says">{says}</p>}
          {r?.overIncludedVolume && (
            <p className="note-flag mt-4" data-testid="calc-over">
              <strong className="font-semibold">That is more than 1,000 orders a month.</strong> The $400 here only illustrates the math. Above 1,000 orders a new price has to be agreed, so this is not a quote.
            </p>
          )}
          <p className="soft small mt-auto pt-6">
            This is an estimate using your numbers, not a promise. Saved time only becomes saved money if you avoid overtime, delay a hire or use the time for something valuable.
          </p>
        </div>
      </div>
      <p className="sr-only" role="status" aria-live="polite">{said}</p>
    </section>
  );
}

const None = () => <><span aria-hidden="true">–</span><span className="sr-only">No result yet</span></>;

/** One result. The decimal points line up down the column. Without a valid set of numbers there is no result, only its place. */
function Out({ label, value, after = "", mark = 0 }: { label: string; value: string | null; after?: string; mark?: number }) {
  const [whole, part] = (value ?? "").split(".");
  return (
    <div className="sheet-out">
      <dt>{label}</dt>
      <dd key={mark} className={`num font-semibold ${mark ? "changed" : ""}`}>
        <span className="amount"><span>{value === null ? <None /> : whole}</span><span>{part ? `.${part}` : ""}</span></span>
        {after && value !== null && <span className="sr-only">{after}</span>}
      </dd>
    </div>
  );
}
