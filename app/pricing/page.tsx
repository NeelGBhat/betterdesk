import { Calculator } from "@/components/Calculator";
import { EstimateLink } from "@/components/EstimateLink";
import { Faq } from "@/components/Faq";
import { ScopeBuilder } from "@/components/ScopeBuilder";
import { Closing, More, PageIntro, Tile } from "@/components/ui";
import { INCLUDED, ORDERS_TERMS, PRICE_ROWS, PRICING, QUOTE_NEEDS } from "@/lib/pricing";
import { meta } from "@/lib/meta";

const [intro, setup, monthly] = PRICE_ROWS;

export const metadata = meta(
  "Pricing",
  `Order entry is ${monthly.price} a month after a ${setup.price} setup. Quotes, supplier bills and payment follow-up are quoted after we check your volume and system.`,
  "/pricing",
);

export default function Page() {
  return (
    <>
      <PageIntro title="What it costs.">
        <p className="price-first"><b>Orders</b> <span className="num">{monthly.price}</span> a month</p>
        <p>For up to {PRICING.includedOrdersPerMonth.toLocaleString("en-US")} orders a month, after a {setup.price} setup. The first two clients pay {intro.price} for setup.</p>
        <p className="soft mt-4">The other three jobs, and any mix of jobs, are quoted after we’ve checked your volume and system.</p>
      </PageIntro>
      <Tile tone="sun" id="scope" aria-labelledby="scope-t" className="tile-short">
        <div className="frame">
          <h2 id="scope-t" className="sr-only">Pick your jobs</h2>
          <ScopeBuilder />
        </div>
      </Tile>

      <Tile aria-labelledby="orders" className="tile-short">
        <div className="frame">
          <h2 id="orders" className="h2 head-copy">Orders on its own.</h2>
          <ul className="fees mt-8 md:mt-10">
            <li>
              <h3 className="h3">{monthly.item}</h3>
              <p className="big-num">{monthly.price}</p>
              <p>a month, for up to {PRICING.includedOrdersPerMonth.toLocaleString("en-US")} orders in that month. Month to month, with 30 days’ notice.</p>
            </li>
            <li>
              <h3 className="h3">{setup.item}</h3>
              <p className="big-num">{setup.price}</p>
              <p>once. Half upfront, half when it goes live.</p>
              <p className="mt-5 flex items-baseline justify-between gap-4 border-t border-rule pt-4"><span>{intro.item}</span><span className="num text-[1.375rem] font-semibold">{intro.price}</span></p>
            </li>
          </ul>
          <div className="halves mt-[clamp(3rem,6vw,5.5rem)]">
            <div>
              <h3 className="h3">What you get</h3>
              <ul className="grid-rows mt-4 border-y border-rule">{INCLUDED.map((t) => <li key={t} className="py-3.5">{t}</li>)}</ul>
            </div>
            <div>
              <h3 className="h3">The terms</h3>
              <ul className="grid-rows mt-4 border-y border-rule">{ORDERS_TERMS.map((t) => <li key={t} className="py-3.5">{t}</li>)}</ul>
            </div>
          </div>
        </div>
      </Tile>

      <Tile tone="dark" aria-labelledby="back" className="tile-short">
        <div className="frame halves">
          <h2 id="back" className="h2" data-reveal="rise">If the Orders trial misses its target, you get your setup fee back.</h2>
          <div>
            <p className="lead">We agree on an accuracy target in writing, then run a trial on your own past orders.</p>
            <p className="soft mt-4">That promise is for Orders. For the other jobs, what counts as passing and what happens if it doesn’t are written into your quote.</p>
          </div>
        </div>
      </Tile>

      <Tile aria-labelledby="quoted" className="tile-short">
        <div className="frame halves">
          <div>
            <h2 id="quoted" className="h2" data-reveal="rise">How we quote the rest.</h2>
            <p className="lead mt-5 max-w-[32rem]">Forty bills with clean slips and forty bills with none are different jobs. So we ask first.</p>
            <p className="mt-4 max-w-[32rem]">We’ll agree on the work and the price before setup starts.</p>
            <p className="mt-2"><More href="/complete-package">What changes when you take all four</More></p>
          </div>
          <dl className="border-b border-rule">{QUOTE_NEEDS.map((n) => <div key={n.t} className="border-t border-rule py-3.5"><dt className="font-semibold">{n.t}</dt><dd className="soft">{n.d}</dd></div>)}</dl>
        </div>
      </Tile>

      <Tile tone="sun" className="tile-short"><div className="frame"><Calculator title="Is Orders worth it at your volume?" foot={<EstimateLink>Estimate the other jobs, or print this</EstimateLink>} /></div></Tile>

      <Tile aria-labelledby="faq" className="tile-short">
        <div className="frame">
          <h2 id="faq" className="h2">Questions you may have.</h2>
          <Faq />
        </div>
      </Tile>
      <Closing who ask="Does the price make sense for you?">Tell us how many you handle in your busiest week and your quietest. We’ll tell you which job is worth paying for, and which one isn’t.</Closing>
    </>
  );
}
