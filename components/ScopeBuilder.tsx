"use client";

import Link from "next/link";
import { useJobs } from "./Address";
import { JobPicker } from "./JobPicker";
import { More } from "./ui";
import { PRICING, priceFor, QUOTE_LINE, usd } from "@/lib/pricing";
import { contactFor, estimateFor, listed } from "@/lib/selection";
import { SERVICES, SERVICE_ORDER, type ServiceId } from "@/lib/services";
import { contactAbout } from "@/lib/topics";

const whole = (c: number) => usd(c, { whole: true });
const most = PRICING.includedOrdersPerMonth.toLocaleString("en-US");

/**
 * Pick jobs and see what happens next. What is picked is kept in the address, so a reload, Back and a copied link all show the same thing.
 * Without scripts it is a plain form that leads to the contact page.
 */
export function ScopeBuilder({ initial = [], onPackage = false }: { initial?: readonly ServiceId[]; onPackage?: boolean }) {
  const { ids, volume: many, pick, address } = useJobs(initial);
  const price = priceFor(ids, many ? PRICING.includedOrdersPerMonth + 1 : 0);
  const all = ids.length === SERVICE_ORDER.length;

  return (
    <form action="/contact" method="get" className="scope light" onSubmit={(e) => e.preventDefault()}>
      {address}
      <div className="scope-pick">
        <JobPicker ids={ids} onChange={pick} legend="Which jobs would you like help with?" />
        {ids.includes("orders") && (
          <label className="scope-many"><input type="checkbox" autoComplete="off" checked={many} onChange={(e) => pick(ids, e.target.checked)} /><span>We get more than {most} orders a month</span></label>
        )}
        <noscript><button type="submit" className="btn btn-primary mt-5">Talk about these jobs</button></noscript>
      </div>
      <div className="scope-says" data-testid="scope" data-price={price.kind}>
        {price.kind === "none" && <>
          <p className="h3">Choose the jobs you want a price for.</p>
          <p className="mt-2">You can choose more than one.</p>
          <ul className="scope-list">{SERVICE_ORDER.map((id) => <li key={id}><b>{SERVICES[id].name}</b> <span>{id === "orders" ? `${whole(PRICING.monthlyCents)} a month, after a ${whole(PRICING.setupCents)} setup` : "Quoted after we check your volume and system"}</span></li>)}</ul>
          <p className="mt-4"><More href={contactFor([])}>Not sure? Tell us what takes the longest</More></p>
        </>}
        {price.kind === "published" && <>
          <p className="scope-name">Orders</p>
          <p className="scope-price"><span className="num">{whole(PRICING.monthlyCents)}</span> a month</p>
          <p>For up to {most} orders a month. Setup is {whole(PRICING.setupCents)}, once. The first two clients pay {whole(PRICING.introSetupCents)}.</p>
          <p className="soft mt-3">Half of the setup fee is due upfront and half at go-live. The monthly fee starts the month after. If the trial misses the accuracy target we agreed on in writing, you get back everything you paid for setup.</p>
          <p className="mt-5"><Link className="btn btn-primary btn-large" href={contactFor(ids)}>{SERVICES.orders.ask}</Link></p>
          <p className="mt-2"><More href={estimateFor(ids)}>Try it with your own numbers</More></p>
        </>}
        {price.kind === "quote" && <>
          <p className="scope-name">{many && ids.length === 1 ? `Orders, above ${most} a month` : listed(ids)}</p>
          <p className="h3 mt-1">{QUOTE_LINE}</p>
          <ul className="scope-list">{ids.map((id) => <li key={id}><b>{SERVICES[id].name}</b> <span>{SERVICES[id].prepares}</span></li>)}</ul>
          {price.withOrders && !many && ids.length > 1 && <p className="soft mt-4" data-testid="orders-alone">Orders on its own is {whole(PRICING.monthlyCents)} a month for up to {most} orders a month, after a {whole(PRICING.setupCents)} setup. Your quote will have its own price for the jobs together.</p>}
          <p className="soft mt-3">We’ll agree on the work and the price before setup starts.</p>
          <p className="mt-5"><Link className="btn btn-primary btn-large" href={contactAbout({ services: ids, volume: many })}>{ids.length === 1 && !many ? SERVICES[ids[0]].ask : "Ask for a quote"}</Link></p>
          <p className="mt-2">{all && !onPackage ? <More href="/complete-package">How all four are set up</More> : <More href={estimateFor(ids)}>Estimate the time</More>}</p>
        </>}
      </div>
      <p className="sr-only" role="status" aria-live="polite">{ids.length === 0 ? "Nothing picked." : price.kind === "published" ? `Orders. ${whole(PRICING.monthlyCents)} a month, after setup.` : `${listed(ids)}. ${QUOTE_LINE}`}</p>
    </form>
  );
}
