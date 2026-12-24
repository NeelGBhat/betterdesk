"use client";

import Link from "next/link";
import { useId, useReducer, useRef, useState } from "react";
import { track } from "@/lib/analytics";
import { APPROVED_TEXT, DEMO_LABEL_TEXT, SAMPLE_ORDER, SAMPLES, type FixedLine, type SampleId } from "@/lib/demo/fixtures";
import {
  canApprove, fresh, isStopped, parseQty, qtyError, reduce, remainingChecks, total,
  type DemoAction, type DemoState,
} from "@/lib/demo/state";
import { usd } from "@/lib/pricing";

type Mark = { phrase: string; flag: boolean };

function marksFor(s: DemoState): Mark[] {
  if (s.sample === "nursery") {
    const d = SAMPLES.nursery;
    return [...d.lines.map((l) => ({ phrase: l.phrase, flag: false })), { phrase: d.maple.phrase, flag: s.maple === null }];
  }
  if (s.sample === "packaging") {
    const d = SAMPLES.packaging;
    return [{ phrase: d.bundle.phrase, flag: !s.bundlesConfirmed }, ...d.lines.map((l) => ({ phrase: l.phrase, flag: false }))];
  }
  const d = SAMPLES.cleaning;
  return [
    { phrase: d.duplicate.phrase, flag: s.duplicate !== "new" },
    ...d.lines.map((l) => ({ phrase: l.phrase, flag: false })),
    { phrase: d.purple.phrase, flag: s.purple === null || (s.purple === "degreaser" && parseQty(s.qtyInput) === null) },
  ];
}

/** The customer's words, with each phrase BetterDesk used underlined. Flagged phrases also say so in text. */
function Email({ text, marks }: { text: string; marks: Mark[] }) {
  const parts: React.ReactNode[] = [];
  let rest = text;
  let k = 0;
  const ordered = [...marks].sort((a, b) => text.indexOf(a.phrase) - text.indexOf(b.phrase));
  for (const m of ordered) {
    const i = rest.indexOf(m.phrase);
    if (i < 0) continue;
    if (i > 0) parts.push(rest.slice(0, i));
    parts.push(
      <span key={k++} className={m.flag ? "phrase phrase-flag" : "phrase"}>
        {m.phrase}
        {m.flag && <span className="sr-only"> (needs checking)</span>}
      </span>,
    );
    rest = rest.slice(i + m.phrase.length);
  }
  parts.push(rest);
  return <p className="text-[1.05rem] leading-[1.75]" data-testid="demo-email">{parts}</p>;
}

function Line({ phrase, match, qty, price, lineTotal, fresh: isNew = false }: { phrase: string; match: React.ReactNode; qty: string; price: string; lineTotal: string; fresh?: boolean }) {
  return (
    <li className={`rule-t px-4 py-3 sm:px-5 ${isNew ? "line-in" : ""}`}>
      <p className="soft text-sm">
        <span className="sr-only">From the email: </span>“{phrase}”
      </p>
      <p className="mt-0.5 font-medium">{match}</p>
      <dl className="mt-1 grid grid-cols-3 gap-2 text-[0.95rem]">
        <div><dt className="soft text-xs uppercase tracking-wide">Qty</dt><dd className="num">{qty}</dd></div>
        <div><dt className="soft text-xs uppercase tracking-wide">Price</dt><dd className="num">{price}</dd></div>
        <div className="text-right"><dt className="soft text-xs uppercase tracking-wide">Total</dt><dd className="num font-semibold">{lineTotal}</dd></div>
      </dl>
    </li>
  );
}

const fixed = (l: FixedLine) => (
  <Line key={l.code} phrase={l.phrase} match={<><span className="num">{l.code}</span> {l.name}</>} qty={String(l.qty)} price={usd(l.unitCents)} lineTotal={usd(l.qty * l.unitCents)} />
);

function ApprovedMark() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true" className="flex-none">
      <circle cx="14" cy="14" r="13" fill="#124d39" />
      <path className="draw" d="M8 14.5l4.2 4.2L20.5 10" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function OrderDemo({ headingLevel = 2, showLinks = false }: { headingLevel?: 2 | 3; showLinks?: boolean }) {
  const [s, send] = useReducer(reduce, undefined, () => fresh("nursery"));
  const [said, setSaid] = useState("");
  const started = useRef(false);
  const completed = useRef(false);
  const tabs = useRef<Partial<Record<SampleId, HTMLButtonElement | null>>>({});
  const outcome = useRef<HTMLDivElement | null>(null);
  const uid = useId();
  const H = `h${headingLevel}` as "h2" | "h3";
  const Sub = `h${headingLevel + 1}` as "h3" | "h4";

  const locked = s.approved || isStopped(s);
  const checks = remainingChecks(s);
  const sum = total(s);
  const ready = canApprove(s);

  function act(a: DemoAction, announce?: (next: DemoState) => string) {
    if (a.type === "select" || a.type === "reset") {
      started.current = false;
      completed.current = false;
    }
    if (a.type !== "reset" && !started.current) {
      started.current = true;
      track("demo_started");
    }
    const next = reduce(s, a);
    if (a.type === "approve" && next.approved && !completed.current) {
      completed.current = true;
      track("demo_completed");
    }
    send(a);
    if (announce) setSaid(announce(next));
    if (a.type === "reset") requestAnimationFrame(() => tabs.current[s.sample]?.focus());
    if ((a.type === "approve" && next.approved) || (a.type === "duplicate" && a.choice === "stop")) {
      requestAnimationFrame(() => outcome.current?.focus());
    }
  }

  const totalText = (n: DemoState) => {
    const t = total(n);
    return `${t.partial ? "Total so far" : "Total"} ${usd(t.cents)}.`;
  };

  return (
    <section aria-labelledby={`${uid}-title`} className="sheet overflow-hidden">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-rule bg-paper px-4 py-3 sm:px-5">
        <H id={`${uid}-title`} className="mr-auto text-base font-semibold tracking-normal">
          {DEMO_LABEL_TEXT}
        </H>
        <div role="group" aria-label="Sample order" className="flex flex-wrap gap-2">
          {SAMPLE_ORDER.map((id) => (
            <button
              key={id}
              type="button"
              ref={(el) => { tabs.current[id] = el; }}
              aria-pressed={s.sample === id}
              onClick={() => act({ type: "select", sample: id }, () => `${SAMPLES[id].tab} sample order.`)}
              className={`min-h-11 rounded-md border-[1.5px] px-3 text-[0.95rem] font-semibold ${s.sample === id ? "border-brand bg-brand text-white" : "border-rule-strong bg-white text-ink hover:border-brand"}`}
            >
              {SAMPLES[id].tab}
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="border-b border-rule px-4 py-5 sm:px-5 lg:border-b-0 lg:border-r">
          <Sub className="soft text-sm font-semibold uppercase tracking-wide">The email</Sub>
          <p className="soft mt-2 text-sm">From: {SAMPLES[s.sample].from}</p>
          <div className="mt-3">
            <Email text={SAMPLES[s.sample].email} marks={marksFor(s)} />
          </div>
          <p className="soft mt-4 text-sm">
            Underlined words were matched. <span className="phrase phrase-flag">Marked words</span> need a person.
          </p>
        </div>

        <div>
          <div className="px-4 pt-5 sm:px-5">
            <Sub className="soft text-sm font-semibold uppercase tracking-wide">The prepared order</Sub>
          </div>

          {s.sample === "cleaning" && (
            <fieldset disabled={locked} className="flag mx-4 mt-3 rounded-md p-4 sm:mx-5">
              <legend className="float-left mb-3 w-full font-semibold text-check-ink">{SAMPLES.cleaning.duplicate.flag}</legend>
              <div className="clear-both grid gap-2 sm:grid-cols-2">
                <label className="choice">
                  <input type="radio" name={`${uid}-dup`} checked={s.duplicate === "new"} onChange={() => act({ type: "duplicate", choice: "new" }, () => "Marked as a new order.")} />
                  <span>{SAMPLES.cleaning.duplicate.newOrder}</span>
                </label>
                <label className="choice">
                  <input type="radio" name={`${uid}-dup`} checked={s.duplicate === "stop"} onChange={() => act({ type: "duplicate", choice: "stop" }, () => "Stopped as a duplicate. Nothing was approved.")} />
                  <span>{SAMPLES.cleaning.duplicate.stop}</span>
                </label>
              </div>
            </fieldset>
          )}

          <ul className="mt-3">
            {s.sample === "nursery" && (
              <>
                {SAMPLES.nursery.lines.map(fixed)}
                <li className="rule-t">
                  {(() => {
                    const m = SAMPLES.nursery.maple;
                    const opt = m.options.find((o) => o.code === s.maple);
                    return (
                      <>
                        {opt && (
                          <ul>
                            <Line key={opt.code} fresh phrase={m.phrase} match={<><span className="num">{opt.code}</span> {opt.name}</>} qty={String(m.qty)} price={usd(opt.unitCents)} lineTotal={usd(m.qty * opt.unitCents)} />
                          </ul>
                        )}
                        <fieldset disabled={locked} className={`${opt ? "border-l-4 border-rule bg-paper" : "flag"} px-4 py-4 sm:px-5`}>
                          <legend className="float-left mb-1 w-full font-semibold text-check-ink">
                            {opt ? "Maple size (you chose)" : m.flag}
                          </legend>
                          {!opt && (
                            <p className="clear-both mb-3 text-[0.95rem]">
                              <span className="sr-only">From the email: </span>“{m.phrase}” · <span className="num">Qty {m.qty}</span> · Price and total: choose a size
                            </p>
                          )}
                          <div className="clear-both grid gap-2 sm:grid-cols-2">
                            {m.options.map((o) => (
                              <label key={o.code} className="choice">
                                <input
                                  type="radio"
                                  name={`${uid}-maple`}
                                  checked={s.maple === o.code}
                                  onChange={() => act({ type: "maple", choice: o.code }, (n) => `${o.name} chosen at ${usd(o.unitCents)}. ${totalText(n)}`)}
                                />
                                <span>
                                  <span className="num">{o.code}</span> {o.name}
                                  <span className="num block font-semibold">{usd(o.unitCents)}</span>
                                </span>
                              </label>
                            ))}
                          </div>
                        </fieldset>
                      </>
                    );
                  })()}
                </li>
              </>
            )}

            {s.sample === "packaging" && (
              <>
                {(() => {
                  const b = SAMPLES.packaging.bundle;
                  return (
                    <li className="rule-t">
                      <ul>
                        <Line phrase={b.phrase} match={<><span className="num">{b.code}</span>, {b.name}</>} qty={`${b.qty} bundles`} price={usd(b.unitCents)} lineTotal={usd(b.qty * b.unitCents)} />
                      </ul>
                      <fieldset disabled={locked} className={`${s.bundlesConfirmed ? "border-l-4 border-rule bg-paper" : "flag"} px-4 py-4 sm:px-5`}>
                        <legend className="float-left mb-1 w-full font-semibold text-check-ink">{s.bundlesConfirmed ? "12 bundles (you confirmed)" : b.flag}</legend>
                        <p className="clear-both mb-3 text-[0.95rem]">
                          The customer asked for {b.requested} boxes. They are sold in bundles of {b.perBundle}. <span className="num">{b.requested} ÷ {b.perBundle} = {b.qty} bundles</span>
                        </p>
                        <label className="choice">
                          <input type="checkbox" checked={s.bundlesConfirmed} onChange={(e) => act({ type: "bundles", confirmed: e.target.checked }, () => (e.target.checked ? "12 bundles confirmed." : "Confirmation removed."))} />
                          <span>Yes, 12 bundles is right</span>
                        </label>
                      </fieldset>
                    </li>
                  );
                })()}
                {SAMPLES.packaging.lines.map(fixed)}
              </>
            )}

            {s.sample === "cleaning" && (
              <>
                {SAMPLES.cleaning.lines.map(fixed)}
                <li className="rule-t">
                  {(() => {
                    const p = SAMPLES.cleaning.purple;
                    const qty = parseQty(s.qtyInput);
                    const err = s.purple === "degreaser" && s.qtyInput.trim() !== "" ? qtyError(s.qtyInput) : null;
                    const resolved = s.purple === "remove" || (s.purple === "degreaser" && qty !== null);
                    return (
                      <>
                        {s.purple === "degreaser" && qty !== null && (
                          <ul>
                            <Line fresh phrase={p.phrase} match={<><span className="num">{p.option.code}</span> {p.option.name}</>} qty={String(qty)} price={usd(p.option.unitCents)} lineTotal={usd(qty * p.option.unitCents)} />
                          </ul>
                        )}
                        {s.purple === "remove" && (
                          <p className="line-in px-4 pt-3 sm:px-5">
                            <span className="soft text-sm">“{p.phrase}”</span>
                            <span className="block font-medium">Removed from this order. Marked to ask the customer.</span>
                            <span className="soft block text-sm">Nothing is sent from this demo.</span>
                          </p>
                        )}
                        <fieldset disabled={locked} className={`${resolved ? "border-l-4 border-rule bg-paper" : "flag"} mt-3 px-4 py-4 sm:px-5`}>
                          <legend className="float-left mb-1 w-full font-semibold text-check-ink">{resolved ? "“The purple stuff” (you decided)" : p.flag}</legend>
                          {!resolved && (
                            <p className="clear-both mb-3 text-[0.95rem]">
                              <span className="sr-only">From the email: </span>“{p.phrase}” · <span className="num">Qty unknown</span> · Price and total: choose
                            </p>
                          )}
                          <div className="clear-both grid gap-2 sm:grid-cols-2">
                            <label className="choice">
                              <input type="radio" name={`${uid}-purple`} checked={s.purple === "degreaser"} onChange={() => act({ type: "purple", choice: "degreaser" }, () => "Purple Degreaser chosen. Enter a quantity.")} />
                              <span>
                                <span className="num">{p.option.code}</span> {p.option.name}
                                <span className="num block font-semibold">{usd(p.option.unitCents)}</span>
                              </span>
                            </label>
                            <label className="choice">
                              <input type="radio" name={`${uid}-purple`} checked={s.purple === "remove"} onChange={() => act({ type: "purple", choice: "remove" }, (n) => `Line removed and marked to ask the customer. ${totalText(n)}`)} />
                              <span>Remove the line and ask the customer</span>
                            </label>
                          </div>
                          {s.purple === "degreaser" && (
                            <div className="mt-3 max-w-[14rem]">
                              <label htmlFor={`${uid}-qty`} className="field-label">How many?</label>
                              <input
                                id={`${uid}-qty`}
                                className="input num"
                                inputMode="numeric"
                                autoComplete="off"
                                value={s.qtyInput}
                                aria-invalid={err ? true : undefined}
                                aria-describedby={`${uid}-qty-msg`}
                                onChange={(e) => act({ type: "qty", value: e.target.value })}
                                onBlur={() => setSaid(qty !== null ? `Quantity ${qty}. ${totalText(s)}` : "")}
                              />
                              <p id={`${uid}-qty-msg`} className={err ? "err" : "hint"}>
                                {err ?? (qty === null ? "Enter how many to order. The email doesn't say." : "Whole gallons.")}
                              </p>
                            </div>
                          )}
                        </fieldset>
                      </>
                    );
                  })()}
                </li>
              </>
            )}
          </ul>

          <div className="rule-t flex items-baseline justify-between gap-4 px-4 py-4 sm:px-5">
            <p className="font-semibold">
              {sum.partial ? "Total so far" : "Total"}
              {sum.partial && <span className="soft block text-sm font-normal">Before your choice</span>}
            </p>
            <p className="num text-xl font-bold" data-testid="order-total">{usd(sum.cents)}</p>
          </div>

          <div className="border-t border-rule bg-paper px-4 py-5 sm:px-5">
            <div ref={outcome} tabIndex={-1} className="outline-none">
              {s.approved && (
                <p className="flex items-start gap-3 text-lg font-semibold" data-testid="approved">
                  <ApprovedMark />
                  <span>{APPROVED_TEXT}</span>
                </p>
              )}
              {isStopped(s) && (
                <p className="text-lg font-semibold" data-testid="stopped">
                  Stopped as a duplicate. Nothing was approved.
                  <span className="soft block text-base font-normal">Start again or pick another sample to keep exploring.</span>
                </p>
              )}
            </div>
            {!locked && (
              <div id={`${uid}-why`} className="mb-4">
                {checks.length > 0 ? (
                  <>
                    <p className="font-semibold">Before you can approve:</p>
                    <ul className="ml-5 list-disc">
                      {checks.map((c) => <li key={c}>{c}</li>)}
                    </ul>
                  </>
                ) : (
                  <p className="font-semibold">Everything is checked. Approving is your call.</p>
                )}
              </div>
            )}
            <div className="mt-4 flex flex-wrap gap-3">
              {!locked && (
                <button type="button" className="btn btn-primary" disabled={!ready} aria-describedby={`${uid}-why`} onClick={() => act({ type: "approve" }, (n) => (n.approved ? APPROVED_TEXT : ""))}>
                  Approve
                </button>
              )}
              <button type="button" className="btn btn-quiet" onClick={() => act({ type: "reset" }, () => "Started again.")}>
                Start again
              </button>
            </div>
            {showLinks && (
              <p className="mt-5">
                Next: <Link className="link" href="/pricing">see pricing</Link> or <Link className="link" href="/contact">send an inquiry</Link>.
              </p>
            )}
          </div>
        </div>
      </div>
      <p className="sr-only" role="status" aria-live="polite">{said}</p>
    </section>
  );
}
