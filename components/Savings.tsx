"use client";

import { useId, useRef, useState } from "react";
import { useJobs } from "./Address";
import { Calculator } from "./Calculator";
import { JobPicker } from "./JobPicker";
import { More } from "./ui";
import { track } from "@/lib/analytics";
import { CALC_DEFAULTS, CALC_FIELDS, calculate, hoursText, money, type CalcInputs } from "@/lib/calculator";
import { EMPTY_ROW, ESTIMATE_NOTE, STARTING_NOTE, estimate, fromOrders, JOB_FIELDS, timeText, TIME_NOTE, type JobInputs, type JobKey } from "@/lib/estimate";
import { PRICING, priceFor, QUOTE_LINE, usd } from "@/lib/pricing";
import { listed } from "@/lib/selection";
import { SERVICES, type ServiceId } from "@/lib/services";
import { contactAbout } from "@/lib/topics";

/** What is counted for each job. An invoice you follow up is not a bill you received. */
const COUNTED: Record<ServiceId, { label: string; about: string }> = {
  quotes: { label: "Price requests a month", about: "Reading the request, looking up prices, writing the reply and following it up." },
  orders: { label: "Orders a month", about: "Typing the order in. If you count looking up prices under Quotes, leave it out here." },
  bills: { label: "Supplier bills a month", about: "Finding the purchase order and the slips, comparing them and asking about differences." },
  collections: { label: "Invoices followed up a month", about: "Checking what’s been paid and writing the reminder." },
};
/** Made-up numbers, filled in only when somebody asks to see how it works. */
const MADE_UP: Record<ServiceId, JobInputs> = {
  quotes: { count: "60", now: "10", after: "5", hourly: "28" },
  orders: { count: "315", now: "10", after: "4", hourly: "27" },
  bills: { count: "80", now: "9", after: "5", hourly: "28" },
  collections: { count: "25", now: "8", after: "5", hourly: "28" },
};
const BLANK: Record<ServiceId, JobInputs> = { quotes: EMPTY_ROW, orders: EMPTY_ROW, bills: EMPTY_ROW, collections: EMPTY_ROW };
type Mode = "short" | "each";
/** More orders a month than the published price covers. */
const past = (orders: JobInputs | null) => Number(orders?.count) > PRICING.includedOrdersPerMonth;

/** Two ways to do the same sum. Whatever is typed stays when you change between them, and none of it leaves the browser. */
export function Savings() {
  const { ids, pick, address } = useJobs(["orders"]);
  const [chosen, setChosen] = useState<Mode | null>(null);
  const [short, setShort] = useState<CalcInputs>(CALC_DEFAULTS);
  const [rows, setRows] = useState(BLANK);
  /** Once somebody has typed in the Orders line it is theirs. Until then it follows the short estimate. */
  const [own, setOwn] = useState(false);
  const [fee, setFee] = useState("");
  const [said, setSaid] = useState("");
  const used = useRef(false);
  const uid = useId();

  // A link that names other jobs asks for the longer estimate. Pressing a button settles it.
  const mode: Mode = chosen ?? (ids.length === 1 && ids[0] === "orders" ? "short" : "each");
  const all = { ...rows, orders: own ? rows.orders : fromOrders(short) ?? rows.orders };
  const e = estimate(ids, all, fee), filled = e.jobs.length - e.waiting.length;

  /** Orders on its own, within what the published price covers. */
  const published = priceFor(ids, past(all.orders) ? Number(all.orders.count) : 0).kind === "published";

  function type(id: ServiceId, key: JobKey, value: string) {
    if (id === "orders") setOwn(true);
    const next = { ...all, [id]: { ...all[id], [key]: value.slice(0, 12) } };
    setRows(next);
    if (!used.current && estimate(ids, next, "").jobs.some((j) => j.state === "ok")) { used.current = true; track("calculator_used"); }
  }

  return (
    <div className="savings" id="estimate" data-mode={mode}>
      {address}
      <div className="samples savings-mode needs-js" role="group" aria-label="Which estimate">
        {([["short", "Orders only"], ["each", "Any of the four"]] as const).map(([m, label]) => (
          <button key={m} type="button" className="sample" aria-pressed={mode === m} onClick={() => { setChosen(m); setSaid(m === "short" ? "Orders only, with our fee." : "Any of the four jobs, with your own numbers."); }}><span data-label={label}>{label}</span></button>
        ))}
      </div>

      <div hidden={mode !== "short"}>
        <Calculator
          title="Order entry, with our fee."
          onInputs={setShort}
          foot={<div className="flex flex-wrap items-center gap-x-6 gap-y-2"><Print /><More href={contactAbout({ services: ["orders"], volume: past(fromOrders(short)) })}>Talk about orders</More></div>}
        />
      </div>

      <section hidden={mode !== "each"} aria-labelledby={`${uid}-t`}>
        <h2 id={`${uid}-t`} className="h2 head-copy">Each job, with your own numbers.</h2>
        <p className="lead mt-4 max-w-[42rem]">We don’t know how long yours take, so most boxes start empty. Time a few this week if you can.</p>
        <div className="each">
          <div className="each-in light">
            <JobPicker plain ids={ids} onChange={(next) => { setChosen("each"); pick(next); }} legend="Which jobs should it count?" />
            {ids.length === 0 && <p className="mt-6">Pick at least one job to estimate.</p>}
            {ids.map((id) => {
              const j = e.jobs.find((x) => x.id === id)!;
              return (
                <fieldset key={id} className="each-job">
                  <legend className="h3">{SERVICES[id].name}</legend>
                  <p className="soft small">{COUNTED[id].about}</p>
                  <div className="each-row">
                    {JOB_FIELDS.map((f) => {
                      const bad = j.state === "bad" ? j.errors[f.key] : undefined, at = `${uid}-${id}-${f.key}`;
                      // An empty box in a line somebody has begun is not a mistake yet: the result says it is waiting.
                      const err = bad && all[id][f.key].trim() !== "" ? bad : undefined;
                      return (
                        <div key={f.key}>
                          <label htmlFor={at}>{f.key === "count" ? COUNTED[id].label : f.label}</label>
                          <div className="sheet-input" data-unit={f.key === "hourly" ? "hourly" : undefined}>
                            <input id={at} className="input num" inputMode="decimal" autoComplete="off" value={all[id][f.key]} aria-invalid={err ? true : undefined} aria-describedby={err ? `${at}-e` : undefined} onChange={(x) => type(id, f.key, x.target.value)} />
                          </div>
                          {err && <p id={`${at}-e`} className="err">{err}</p>}
                        </div>
                      );
                    })}
                  </div>
                  {id === "orders" && !own && <p className="hint">Taken from the “Orders only” estimate. Change anything here and it keeps your version.</p>}
                </fieldset>
              );
            })}
            {ids.length > 0 && (
              <div className="each-do">
                <button type="button" className="btn btn-quiet" onClick={() => { setRows({ ...all, ...Object.fromEntries(ids.map((id) => [id, MADE_UP[id]])) }); setOwn(true); setSaid("Filled in with made-up numbers."); }}>Fill in made-up numbers</button>
                <button type="button" className="btn btn-quiet" onClick={() => { setRows(BLANK); setOwn(false); setFee(""); setSaid("Your numbers are cleared."); }}>Clear my numbers</button>
              </div>
            )}
          </div>

          <div className="each-out dark">
            <div className="each-stay">
            <h3 className="cell-name">{filled === 0 ? "Your estimate" : e.complete ? listed(ids) : `So far, without ${listed(e.waiting)}`}</h3>
            <dl className="results" data-testid="each-result">
              <div><dt>Time saved each month</dt><dd className="num" data-long="">{filled ? timeText(e.minutes) : <None />}</dd></div>
              <div><dt>What that time costs you now</dt><dd className="num">{filled ? usd(e.valueCents) : <None />}</dd><dd className="soft">Before any fee, and before setup.</dd></div>
            </dl>
            {e.jobs.length > 1 && filled > 0 && (
              <dl className="mt-5" data-testid="each-jobs">{e.jobs.map((j) => <div key={j.id} className="sheet-out"><dt>{SERVICES[j.id].name}</dt><dd className="num font-semibold">{j.state === "ok" ? usd(j.valueCents) : <span className="soft font-normal">{j.state === "bad" ? "Check the numbers" : "Not filled in"}</span>}</dd></div>)}</dl>
            )}
            <div className="each-says">
              {filled === 0 ? <p>Fill in one job to see a result.</p>
                : e.minutes <= 0 ? <p className="font-semibold text-ask" data-testid="each-says">On these numbers it wouldn’t save any time, so it isn’t worth paying for.</p>
                : e.valueCents <= 0 ? <p className="font-semibold text-ask" data-testid="each-says">On these numbers the time you’d save isn’t worth paying for.</p>
                : published && e.valueCents < PRICING.monthlyCents ? <p className="font-semibold text-ask" data-testid="each-says">That’s less than the {usd(PRICING.monthlyCents, { whole: true })} a month we charge for Orders, so on these numbers it isn’t worth the fee.</p>
                : <p data-testid="each-says">{usd(e.valueCents)} a month is the most this could be worth to you{e.complete ? "" : " on the jobs filled in"}, before setup. A price has to be well below that.</p>}
              {e.jobs.filter((j) => j.state === "ok" && j.minutes < 0).map((j) => <p key={j.id} className="mt-3 text-ask" data-testid="each-slower">{SERVICES[j.id].name} would take longer than it does now, so leave it out.</p>)}
            </div>
            <div className="each-fee">
              <label htmlFor={`${uid}-fee`}>Try a monthly fee <span className="soft">(optional)</span></label>
              <div className="sheet-input" data-unit="hourly"><input id={`${uid}-fee`} className="input num" inputMode="decimal" autoComplete="off" value={fee} aria-invalid={e.fee.state === "bad" ? true : undefined} aria-describedby={`${uid}-fee-h`} onChange={(x) => setFee(x.target.value.slice(0, 12))} /></div>
              <p id={`${uid}-fee-h`} className={e.fee.state === "bad" ? "err" : "small soft"}>{e.fee.state === "bad" ? e.fee.error : "A number of your own. It isn’t a quote, and it isn’t sent to us."}</p>
            </div>
            {e.fee.state === "ok" && (
              <p className="each-net" data-testid="each-net">{e.netCents === null ? "Fill in every job you picked to see what’s left after it." : <><b className="num">{usd(e.netCents)}</b> a month left after that fee, before setup.</>}</p>
            )}
            <p className="mt-5">{published ? <>Orders on its own is {usd(PRICING.monthlyCents, { whole: true })} a month for up to {PRICING.includedOrdersPerMonth.toLocaleString("en-US")} orders a month. “Orders only” takes that off for you.</> : QUOTE_LINE}</p>
            </div>
            <p className="soft small mt-auto pt-5">{ESTIMATE_NOTE} {TIME_NOTE}</p>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2"><Print />{ids.length > 0 && <More href={contactAbout({ services: ids, volume: past(all.orders) && ids.includes("orders") })}>{ids.length === 1 ? SERVICES[ids[0]].ask : "Ask for a quote"}</More>}</div>
      </section>

      <PrintedPage mode={mode} short={short} ids={ids} rows={all} fee={fee} />
      <p className="sr-only" role="status" aria-live="polite">{said}</p>
    </div>
  );
}

const None = () => <><span aria-hidden="true">–</span><span className="sr-only">No result yet</span></>;
const Print = () => <button type="button" className="btn btn-quiet needs-js" onClick={() => window.print()}>Print this estimate</button>;

/** One page to leave on somebody's desk: what was counted, the numbers behind it, the result and what it doesn't promise. Only paper shows it. */
function PrintedPage({ mode, short, ids, rows, fee }: { mode: Mode; short: CalcInputs; ids: readonly ServiceId[]; rows: Record<ServiceId, JobInputs>; fee: string }) {
  const out = calculate(short), e = estimate(ids, rows, fee);
  return (
    <div className="printed" aria-hidden="true">
      <p className="h3">BetterDesk estimate{mode === "short" ? ": Orders" : ids.length ? `: ${listed(ids)}` : ""}</p>
      {mode === "short" ? (out.ok ? (
        <table>
          <tbody>
            <tr><th>Orders a day</th><td>{short.orders}</td></tr>
            <tr><th>Minutes for each order now</th><td>{short.minutes}</td></tr>
            <tr><th>Working days a month</th><td>{short.days}</td></tr>
            <tr><th>Hourly cost, with payroll taxes</th><td>${short.hourly}</td></tr>
            <tr><th>Share of entry time saved, after checking and corrections</th><td>{short.share}%</td></tr>
            <tr><th>Time saved each month</th><td>{hoursText(out.result.timeBack)} hours</td></tr>
            <tr><th>What that time costs now</th><td>{money(out.result.saved)}</td></tr>
            {out.result.afterFee === null
              ? <tr><th>Our fee</th><td>Above {PRICING.includedOrdersPerMonth.toLocaleString("en-US")} orders a month we agree on a new price</td></tr>
              : <><tr><th>Our monthly fee</th><td>{usd(PRICING.monthlyCents)}</td></tr><tr><th>Left after the fee, before setup</th><td>{money(out.result.afterFee)}</td></tr></>}
            <tr><th>Setup, once</th><td>{usd(PRICING.setupCents)} ({usd(PRICING.introSetupCents)} for the first two clients)</td></tr>
          </tbody>
        </table>
      ) : <p>Some numbers need fixing before this can be worked out.</p>) : (
        <>
          <table>
            <thead><tr><th>Job</th><th>A month</th><th>Minutes now</th><th>Minutes with checking</th><th>Hourly cost</th><th>What the saved time costs now</th></tr></thead>
            <tbody>{e.jobs.map((j) => { const r = rows[j.id]; return <tr key={j.id}><th>{SERVICES[j.id].name}</th><td>{r.count}</td><td>{r.now}</td><td>{r.after}</td><td>{r.hourly && `$${r.hourly}`}</td><td>{j.state === "ok" ? usd(j.valueCents) : "Not filled in"}</td></tr>; })}</tbody>
          </table>
          <p><b>{e.complete ? "All together" : "So far"}: {timeText(e.minutes)} a month, {usd(e.valueCents)}.</b> Before any fee, and before setup.</p>
          {e.netCents !== null && e.fee.state === "ok" && <p>With a fee of {usd(e.fee.cents)} a month that we made up to try it: {usd(e.netCents)} left. That fee isn’t a quote.</p>}
          {priceFor(ids, Number(rows.orders.count) || 0).kind === "quote" && <p>{QUOTE_LINE}</p>}
        </>
      )}
      <p>{mode === "short" && CALC_FIELDS.every((f) => short[f.key] === CALC_DEFAULTS[f.key]) && <>{STARTING_NOTE} </>}{ESTIMATE_NOTE} {TIME_NOTE}</p>
    </div>
  );
}
